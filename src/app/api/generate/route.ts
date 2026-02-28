import { NextRequest, NextResponse } from 'next/server';
import path from 'node:path';
import {
  CHARACTERS_DIR, SETTINGS_DIR, PLOTS_DIR, SYNOPSES_DIR,
  DETAILED_PLOTS_DIR, NOVELS_DIR, OPENAI_MODEL, DEFAULT_CHAR_COUNT,
} from '@/lib/constants';
import { readFile, readAllFiles, writeFile, nameToSlug, saveHistory } from '@/lib/file-storage';
import { getOpenAIClient } from '@/lib/openai-client';
import { buildNovelSystemPrompt, buildNovelUserPrompt } from '@/lib/prompt-builder';
import type { HistoryEntry } from '@/types';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    plotSlugs, synopsisSlug, detailedPlotSlug,
    characterSlugs, settingSlugs, episodeTitle,
    targetChars, folder,
  } = body;

  if (!detailedPlotSlug) {
    return NextResponse.json({ error: 'detailedPlotSlug is required' }, { status: 400 });
  }
  if (!folder) {
    return NextResponse.json({ error: 'folder is required' }, { status: 400 });
  }

  try {
    const folderPath = path.join(NOVELS_DIR, nameToSlug(folder));
    const charTarget = targetChars || DEFAULT_CHAR_COUNT;

    const [detailedPlot, characters, settings, plots, existingEpisodes] =
      await Promise.all([
        readFile(DETAILED_PLOTS_DIR, detailedPlotSlug),
        characterSlugs
          ? Promise.all((characterSlugs as string[]).map((s) => readFile(CHARACTERS_DIR, s)))
          : readAllFiles(CHARACTERS_DIR),
        settingSlugs
          ? Promise.all((settingSlugs as string[]).map((s) => readFile(SETTINGS_DIR, s)))
          : readAllFiles(SETTINGS_DIR),
        plotSlugs
          ? Promise.all((plotSlugs as string[]).map((s) => readFile(PLOTS_DIR, s)))
          : readAllFiles(PLOTS_DIR),
        readAllFiles(folderPath).catch(() => []),
      ]);

    const synopsis = synopsisSlug
      ? await readFile(SYNOPSES_DIR, synopsisSlug)
      : undefined;

    const sortedEpisodes = existingEpisodes.sort(
      (a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
    );

    const systemPrompt = buildNovelSystemPrompt(charTarget);
    const userPrompt = buildNovelUserPrompt({
      characters, settings, plots, synopsis, detailedPlot,
      previousEpisodes: sortedEpisodes, targetChars: charTarget,
    });

    const openai = getOpenAIClient();
    const maxTokens = Math.max(4096, Math.round(charTarget * 2));
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: maxTokens,
    });

    const generatedText = completion.choices[0]?.message?.content;
    if (!generatedText) {
      return NextResponse.json({ error: 'No content generated from OpenAI' }, { status: 502 });
    }

    const charCount = generatedText.replace(/\s/g, '').length;

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const outputSlug = episodeTitle
      ? `${timestamp}_${nameToSlug(episodeTitle)}`
      : `${timestamp}_${detailedPlotSlug}`;

    const savedFile = await writeFile(folderPath, outputSlug, generatedText);

    const tokenUsage = {
      promptTokens: completion.usage?.prompt_tokens ?? 0,
      completionTokens: completion.usage?.completion_tokens ?? 0,
      totalTokens: completion.usage?.total_tokens ?? 0,
    };

    const historyEntry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      type: 'novel',
      title: episodeTitle || detailedPlotSlug,
      folder: nameToSlug(folder),
      tokenUsage,
      characterCount: charCount,
      model: OPENAI_MODEL,
    };
    await saveHistory(historyEntry);

    return NextResponse.json({
      result: savedFile,
      characterCount: charCount,
      tokenUsage,
    });
  } catch (error) {
    console.error('Generation failed:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

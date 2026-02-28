import { NextRequest, NextResponse } from 'next/server';
import {
  CHARACTERS_DIR, SETTINGS_DIR, PLOTS_DIR, SYNOPSES_DIR, DETAILED_PLOTS_DIR, OPENAI_MODEL,
} from '@/lib/constants';
import { readFile, readAllFiles, writeFile, nameToSlug, saveHistory } from '@/lib/file-storage';
import { getOpenAIClient } from '@/lib/openai-client';
import { buildSynopsisPrompt, buildDetailedPlotPrompt, buildCharacterPrompt } from '@/lib/prompt-builder';
import type { HistoryEntry } from '@/types';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { type, plotSlugs, synopsisSlug, detailedPlotSlugs, characterSlugs, settingSlugs, title, instructions, briefDescription, autoTitle } = body;

  if (!type) {
    return NextResponse.json({ error: 'type is required' }, { status: 400 });
  }

  // For character type, title can be extracted from generated content
  // For other types with autoTitle, title will be generated
  if (!autoTitle && !title && type !== 'character') {
    return NextResponse.json({ error: 'title is required when autoTitle is false' }, { status: 400 });
  }

  try {
    const [characters, settings] = await Promise.all([
      characterSlugs
        ? Promise.all((characterSlugs as string[]).map((s) => readFile(CHARACTERS_DIR, s)))
        : (type === 'character' ? [] : readAllFiles(CHARACTERS_DIR)),
      settingSlugs
        ? Promise.all((settingSlugs as string[]).map((s) => readFile(SETTINGS_DIR, s)))
        : (type === 'character' ? [] : readAllFiles(SETTINGS_DIR)),
    ]);

    const plots = plotSlugs
      ? await Promise.all((plotSlugs as string[]).map((s) => readFile(PLOTS_DIR, s)))
      : (type === 'character' ? [] : await readAllFiles(PLOTS_DIR));

    let systemPrompt: string;
    let userPrompt: string;
    let targetDir: string;

    if (type === 'synopsis') {
      const result = buildSynopsisPrompt({ characters, settings, plots, instructions });
      systemPrompt = result.system;
      userPrompt = result.user;
      targetDir = SYNOPSES_DIR;
    } else if (type === 'detailed-plot') {
      const existingDetailedPlots = detailedPlotSlugs
        ? await Promise.all((detailedPlotSlugs as string[]).map((s) => readFile(DETAILED_PLOTS_DIR, s)))
        : [];
      const result = buildDetailedPlotPrompt({
        characters, settings, plots, existingDetailedPlots, instructions,
      });
      systemPrompt = result.system;
      userPrompt = result.user;
      targetDir = DETAILED_PLOTS_DIR;
    } else if (type === 'character') {
      if (!briefDescription) {
        return NextResponse.json({ error: 'briefDescription is required for character generation' }, { status: 400 });
      }
      const detailedPlots = detailedPlotSlugs
        ? await Promise.all((detailedPlotSlugs as string[]).map((s) => readFile(DETAILED_PLOTS_DIR, s)))
        : [];
      const result = buildCharacterPrompt({ plots, detailedPlots, briefDescription });
      systemPrompt = result.system;
      userPrompt = result.user;
      targetDir = CHARACTERS_DIR;
    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    });

    const generatedText = completion.choices[0]?.message?.content;
    if (!generatedText) {
      return NextResponse.json({ error: 'No content generated' }, { status: 502 });
    }

    const charCount = generatedText.replace(/\s/g, '').length;

    // Determine title
    let finalTitle = title;
    if (type === 'character') {
      // Extract character name from generated content
      const nameMatch = generatedText.match(/名前[:：]\s*(.+)/);
      finalTitle = nameMatch ? nameMatch[1].trim() : `キャラクター_${Date.now()}`;
    } else if (autoTitle) {
      // Generate title using AI
      const titleCompletion = await openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages: [
          { role: 'system', content: 'あなたは小説のタイトルを考えるアシスタントです。与えられた内容に対して、簡潔で魅力的なタイトルを1つだけ出力してください。タイトルのみを出力し、他の説明は不要です。' },
          { role: 'user', content: `以下の${type === 'detailed-plot' ? '詳細プロット' : 'あらすじ'}にふさわしいタイトルを考えてください:\n\n${generatedText.slice(0, 1000)}` },
        ],
        temperature: 0.7,
        max_tokens: 100,
      });
      finalTitle = titleCompletion.choices[0]?.message?.content?.trim() || `${type}_${Date.now()}`;
    }

    const slug = nameToSlug(finalTitle);
    const savedFile = await writeFile(targetDir, slug, generatedText);

    const tokenUsage = {
      promptTokens: completion.usage?.prompt_tokens ?? 0,
      completionTokens: completion.usage?.completion_tokens ?? 0,
      totalTokens: completion.usage?.total_tokens ?? 0,
    };

    const historyEntry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      type: type as 'synopsis' | 'detailed-plot',
      title: finalTitle,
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
    console.error('Content generation failed:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

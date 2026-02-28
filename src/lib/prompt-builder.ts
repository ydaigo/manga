import { FileEntry } from './file-storage';
import { DEFAULT_CHAR_COUNT } from './constants';

// --- Novel generation ---

export interface NovelContext {
  characters: FileEntry[];
  settings: FileEntry[];
  plots: FileEntry[];
  synopsis?: FileEntry;
  detailedPlot: FileEntry;
  previousEpisodes: FileEntry[];
  targetChars: number;
}

export function buildNovelSystemPrompt(targetChars: number): string {
  const min = Math.round(targetChars * 0.9);
  const max = Math.round(targetChars * 1.1);
  return `あなたはプロの日本語小説家です。与えられたキャラクター設定、世界観設定、プロットに基づいて、小説のエピソードを執筆してください。

## 執筆ルール
- 文字数はおよそ${min}〜${max}文字（日本語文字数）で書くこと
- 三人称視点で書くこと
- 地の文と会話文をバランス良く混ぜること
- キャラクターの性格・口調を設定に忠実に再現すること
- 情景描写を豊かにすること
- エピソードは起承転結の構造を持たせること
- 詳細プロットの内容を忠実に展開すること
- 前回のエピソードがある場合は、自然に続くように書くこと
- 出力は小説本文のみとし、タイトルやメタ情報は含めないこと`;
}

export function buildNovelUserPrompt(ctx: NovelContext): string {
  const sections: string[] = [];

  if (ctx.characters.length > 0) {
    sections.push('## キャラクター設定');
    for (const c of ctx.characters) {
      sections.push(`### ${c.slug.replace(/_/g, ' ')}`);
      sections.push(c.content);
      sections.push('');
    }
  }

  if (ctx.settings.length > 0) {
    sections.push('## 世界観・舞台設定');
    for (const s of ctx.settings) {
      sections.push(`### ${s.slug.replace(/_/g, ' ')}`);
      sections.push(s.content);
      sections.push('');
    }
  }

  if (ctx.plots.length > 0) {
    sections.push('## 全体プロット');
    for (const p of ctx.plots) {
      sections.push(`### ${p.slug.replace(/_/g, ' ')}`);
      sections.push(p.content);
      sections.push('');
    }
  }

  if (ctx.synopsis) {
    sections.push('## あらすじ設定');
    sections.push(ctx.synopsis.content);
    sections.push('');
  }

  if (ctx.previousEpisodes.length > 0) {
    const recent = ctx.previousEpisodes.slice(-2);
    sections.push('## これまでのエピソード（直近）');
    for (const ep of recent) {
      sections.push(`### ${ep.slug.replace(/_/g, ' ')}`);
      sections.push(ep.content);
      sections.push('');
    }
  }

  sections.push('## 今回の詳細プロット');
  sections.push(ctx.detailedPlot.content);
  sections.push('');

  const min = Math.round(ctx.targetChars * 0.9);
  const max = Math.round(ctx.targetChars * 1.1);
  sections.push(
    `上記の設定と詳細プロットに基づいて、およそ${min}〜${max}文字の小説エピソードを執筆してください。`
  );

  return sections.join('\n');
}

// --- Synopsis generation ---

export interface SynopsisContext {
  characters: FileEntry[];
  settings: FileEntry[];
  plots: FileEntry[];
  instructions?: string;
}

export function buildSynopsisPrompt(ctx: SynopsisContext): {
  system: string;
  user: string;
} {
  const system = `あなたはプロの小説プランナーです。与えられた全体プロット、キャラクター設定、世界観設定に基づいて、大まかなあらすじ設定を作成してください。

## ルール
- 物語全体の流れが分かるように書くこと
- 各話・各章の概要を含めること
- キャラクターの成長や関係性の変化を織り込むこと
- 伏線や重要なイベントを明記すること
- 出力はあらすじ本文のみとすること`;

  const sections: string[] = [];

  if (ctx.characters.length > 0) {
    sections.push('## キャラクター設定');
    for (const c of ctx.characters) {
      sections.push(`### ${c.slug.replace(/_/g, ' ')}`);
      sections.push(c.content);
      sections.push('');
    }
  }

  if (ctx.settings.length > 0) {
    sections.push('## 世界観・舞台設定');
    for (const s of ctx.settings) {
      sections.push(`### ${s.slug.replace(/_/g, ' ')}`);
      sections.push(s.content);
      sections.push('');
    }
  }

  if (ctx.plots.length > 0) {
    sections.push('## 全体プロット');
    for (const p of ctx.plots) {
      sections.push(`### ${p.slug.replace(/_/g, ' ')}`);
      sections.push(p.content);
      sections.push('');
    }
  }

  if (ctx.instructions) {
    sections.push('## 追加指示');
    sections.push(ctx.instructions);
    sections.push('');
  }

  sections.push('上記に基づいて、大まかなあらすじ設定を作成してください。');

  return { system, user: sections.join('\n') };
}

// --- Detailed plot generation ---

export interface DetailedPlotContext {
  characters: FileEntry[];
  settings: FileEntry[];
  plots: FileEntry[];
  existingDetailedPlots: FileEntry[];
  instructions?: string;
}

export function buildDetailedPlotPrompt(ctx: DetailedPlotContext): {
  system: string;
  user: string;
} {
  const system = `あなたはプロの小説プランナーです。与えられた情報に基づいて、一話分の詳細プロットを作成してください。

## ルール
- 具体的なシーン構成を含めること
- 各シーンの描写ポイントを明記すること
- 登場キャラクターとその役割を指定すること
- 感情の起伏やテンションの流れを記述すること
- 会話の要点や重要なセリフの方向性を示すこと
- 出力は詳細プロット本文のみとすること`;

  const sections: string[] = [];

  if (ctx.characters.length > 0) {
    sections.push('## キャラクター設定');
    for (const c of ctx.characters) {
      sections.push(`### ${c.slug.replace(/_/g, ' ')}`);
      sections.push(c.content);
      sections.push('');
    }
  }

  if (ctx.settings.length > 0) {
    sections.push('## 世界観・舞台設定');
    for (const s of ctx.settings) {
      sections.push(`### ${s.slug.replace(/_/g, ' ')}`);
      sections.push(s.content);
      sections.push('');
    }
  }

  if (ctx.plots.length > 0) {
    sections.push('## 全体プロット');
    for (const p of ctx.plots) {
      sections.push(`### ${p.slug.replace(/_/g, ' ')}`);
      sections.push(p.content);
      sections.push('');
    }
  }

  if (ctx.existingDetailedPlots.length > 0) {
    sections.push('## 既存の詳細プロット（参考）');
    for (const dp of ctx.existingDetailedPlots) {
      sections.push(`### ${dp.slug.replace(/_/g, ' ')}`);
      sections.push(dp.content);
      sections.push('');
    }
  }

  if (ctx.instructions) {
    sections.push('## 追加指示');
    sections.push(ctx.instructions);
    sections.push('');
  }

  sections.push('上記に基づいて、一話分の詳細プロットを作成してください。');

  return { system, user: sections.join('\n') };
}

// --- Character generation ---

export interface CharacterContext {
  plots: FileEntry[];
  detailedPlots: FileEntry[];
  briefDescription: string;
}

export function buildCharacterPrompt(ctx: CharacterContext): {
  system: string;
  user: string;
} {
  const system = `あなたはプロの小説キャラクターデザイナーです。与えられた情報に基づいて、魅力的で立体的なキャラクター設定を作成してください。

## ルール
- キャラクターの外見を具体的に描写すること
- 性格は長所と短所の両方を含めること
- 口調や話し方のパターンを具体例とともに示すこと
- 背景や過去を物語と整合させること
- 他キャラクターとの関係性を考慮すること
- 特殊能力やスキルがある場合は具体的に記述すること
- 以下の形式で出力すること:

名前: [名前]
年齢: [年齢]
性別: [性別]

【外見】
[外見の詳細]

【性格】
[性格の詳細]

【口調・話し方】
[口調の詳細と具体例]

【背景】
[背景・過去の詳細]

【人間関係】
[他キャラとの関係]

【特殊能力・スキル】
[能力やスキルの詳細]`;

  const sections: string[] = [];

  if (ctx.plots.length > 0) {
    sections.push('## 全体プロット');
    for (const p of ctx.plots) {
      sections.push(`### ${p.slug.replace(/_/g, ' ')}`);
      sections.push(p.content);
      sections.push('');
    }
  }

  if (ctx.detailedPlots.length > 0) {
    sections.push('## 詳細プロット');
    for (const dp of ctx.detailedPlots) {
      sections.push(`### ${dp.slug.replace(/_/g, ' ')}`);
      sections.push(dp.content);
      sections.push('');
    }
  }

  sections.push('## キャラクターの概要（ユーザーからの要望）');
  sections.push(ctx.briefDescription);
  sections.push('');

  sections.push('上記の情報に基づいて、詳細なキャラクター設定を作成してください。');

  return { system, user: sections.join('\n') };
}

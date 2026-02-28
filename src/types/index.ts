export interface FileListItem {
  slug: string;
  filename: string;
  updatedAt: string;
}

export interface FileDetail {
  slug: string;
  filename: string;
  content: string;
  updatedAt: string;
}

export interface FileCreateRequest {
  name: string;
  content: string;
}

export interface FileUpdateRequest {
  content: string;
}

// Novel generation request
export interface GenerateNovelRequest {
  plotSlugs?: string[];
  synopsisSlug?: string;
  detailedPlotSlug?: string;
  characterSlugs?: string[];
  settingSlugs?: string[];
  episodeTitle?: string;
  targetChars?: number;
  folder: string;
}

// AI content generation (synopsis, detailed plot, character)
export interface GenerateContentRequest {
  type: 'synopsis' | 'detailed-plot' | 'character';
  plotSlugs?: string[];
  synopsisSlug?: string;
  detailedPlotSlugs?: string[];
  characterSlugs?: string[];
  settingSlugs?: string[];
  title: string;
  instructions?: string;
  briefDescription?: string;
  autoTitle?: boolean;
}

export interface GenerateResponse {
  result: FileDetail;
  characterCount: number;
  tokenUsage: TokenUsage;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

// History
export interface HistoryEntry {
  id: string;
  timestamp: string;
  type: 'novel' | 'synopsis' | 'detailed-plot';
  title: string;
  folder?: string;
  tokenUsage: TokenUsage;
  characterCount: number;
  model: string;
}

// Folder management
export interface FolderInfo {
  name: string;
  fileCount: number;
  updatedAt: string;
}

import path from 'node:path';

export const DATA_ROOT = path.join(process.cwd(), 'data');
export const CHARACTERS_DIR = path.join(DATA_ROOT, 'characters');
export const SETTINGS_DIR = path.join(DATA_ROOT, 'settings');
export const PLOTS_DIR = path.join(DATA_ROOT, 'plots');
export const SYNOPSES_DIR = path.join(DATA_ROOT, 'synopses');
export const DETAILED_PLOTS_DIR = path.join(DATA_ROOT, 'detailed-plots');
export const NOVELS_DIR = path.join(DATA_ROOT, 'novels');
export const HISTORY_DIR = path.join(DATA_ROOT, 'history');

// Legacy - kept for migration
export const OUTPUT_DIR = path.join(DATA_ROOT, 'output');

export const DEFAULT_CHAR_COUNT = 2500;
export const OPENAI_MODEL = 'gpt-4o';
export const FILE_EXTENSION = '.txt';

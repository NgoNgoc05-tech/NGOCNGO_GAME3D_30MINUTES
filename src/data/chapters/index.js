import { chapter1 } from './chapter1.js';
import { chapter2 } from './chapter2.js';
import { chapter3 } from './chapter3.js';
import { chapter4 } from './chapter4.js';
import { chapter5 } from './chapter5.js';

export const DEFAULT_CHAPTER_ID = chapter1.id;

export const CHAPTERS = Object.freeze([chapter1, chapter2, chapter3, chapter4, chapter5]);

export const CHAPTER_MAP = Object.freeze(
  CHAPTERS.reduce((acc, chapter) => {
    acc[chapter.id] = chapter;
    return acc;
  }, {})
);

export function getChapterById(chapterId) {
  return CHAPTER_MAP[chapterId] || null;
}

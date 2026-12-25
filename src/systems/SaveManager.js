import { MOOD_PRESETS } from '../engine/constants.js';

export const SAVE_KEY = '30minutes_game_save';
export const SAVE_VERSION = 1;

const DEFAULT_STATS = Object.freeze({
  study: 50,
  finance: 50,
  health: 70,
  relationship: 50,
  safety: 65,
});

const DEFAULT_PLAYER_POSITION = Object.freeze({
  x: 0,
  y: 0.12,
  z: 9.0,
});

const STAT_KEYS = Object.keys(DEFAULT_STATS);

function getDefaultStorage() {
  try {
    return typeof globalThis !== 'undefined' && globalThis.localStorage
      ? globalThis.localStorage
      : null;
  } catch {
    return null;
  }
}

function toFiniteNumber(value, fallback) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clampStat(value, fallback) {
  return Math.max(0, Math.min(100, toFiniteNumber(value, fallback)));
}

function sanitizeStringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return Array.from(new Set(value.filter((item) => typeof item === 'string' && item.length > 0)));
}

function sanitizeStats(rawStats) {
  const source = rawStats && typeof rawStats === 'object' ? rawStats : {};
  const result = {};
  for (const key of STAT_KEYS) {
    result[key] = clampStat(source[key], DEFAULT_STATS[key]);
  }
  return result;
}

function sanitizeChoiceHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) {
    return [];
  }
  const clean = [];
  for (const entry of rawHistory) {
    if (
      entry &&
      typeof entry === 'object' &&
      typeof entry.npcId === 'string' &&
      typeof entry.nodeId === 'string' &&
      typeof entry.type === 'string' &&
      typeof entry.text === 'string'
    ) {
      clean.push({
        npcId: entry.npcId,
        nodeId: entry.nodeId,
        type: entry.type,
        text: entry.text,
      });
    }
  }
  return clean;
}

function sanitizePlayerPosition(rawPos) {
  const source = rawPos && typeof rawPos === 'object' ? rawPos : {};
  return {
    x: toFiniteNumber(source.x, DEFAULT_PLAYER_POSITION.x),
    y: toFiniteNumber(source.y, DEFAULT_PLAYER_POSITION.y),
    z: toFiniteNumber(source.z, DEFAULT_PLAYER_POSITION.z),
  };
}

function sanitizeMood(rawMood) {
  return typeof rawMood === 'string' && MOOD_PRESETS[rawMood]
    ? rawMood
    : 'morningCampus';
}

/**
 * Manages versioned LocalStorage save/load for game progress.
 * All storage and parsing errors are caught safely so corrupt data never crashes the game.
 */
export class SaveManager {
  constructor(options = {}) {
    this.storageKey = options.storageKey || SAVE_KEY;
    this.version = options.version || SAVE_VERSION;
    this._storage = options.storage !== undefined ? options.storage : getDefaultStorage();
  }

  hasSave() {
    return this.load() !== null;
  }

  save(payload = {}) {
    if (!this._storage) {
      return false;
    }

    const record = {
      version: this.version,
      savedAt: new Date().toISOString(),
      chapterId: typeof payload.chapterId === 'string' && payload.chapterId.length > 0
        ? payload.chapterId
        : 'chapter_1',
      currentChapter: sanitizeMood(payload.currentChapter),
      playerPosition: sanitizePlayerPosition(payload.playerPosition),
      facingYaw: toFiniteNumber(payload.facingYaw, 0),
      flags: sanitizeStringArray(payload.flags),
      resolvedChoiceNodes: sanitizeStringArray(payload.resolvedChoiceNodes),
      stats: sanitizeStats(payload.stats),
      choiceHistory: sanitizeChoiceHistory(payload.choiceHistory),
    };

    try {
      this._storage.setItem(this.storageKey, JSON.stringify(record));
      return true;
    } catch {
      return false;
    }
  }

  load() {
    if (!this._storage) {
      return null;
    }

    let raw = null;
    try {
      raw = this._storage.getItem(this.storageKey);
    } catch {
      return null;
    }

    if (typeof raw !== 'string' || raw.trim().length === 0) {
      return null;
    }

    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }

    if (parsed.version !== this.version) {
      return null;
    }

    if (!parsed.playerPosition || typeof parsed.playerPosition !== 'object') {
      return null;
    }

    if (!Number.isFinite(parsed.playerPosition.x) || !Number.isFinite(parsed.playerPosition.z)) {
      return null;
    }

    return {
      version: parsed.version,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : null,
      chapterId: typeof parsed.chapterId === 'string' && parsed.chapterId.length > 0
        ? parsed.chapterId
        : 'chapter_1',
      currentChapter: sanitizeMood(parsed.currentChapter),
      playerPosition: sanitizePlayerPosition(parsed.playerPosition),
      facingYaw: toFiniteNumber(parsed.facingYaw, 0),
      flags: sanitizeStringArray(parsed.flags),
      resolvedChoiceNodes: sanitizeStringArray(parsed.resolvedChoiceNodes),
      stats: sanitizeStats(parsed.stats),
      choiceHistory: sanitizeChoiceHistory(parsed.choiceHistory),
    };
  }

  clear() {
    if (!this._storage) {
      return false;
    }
    try {
      this._storage.removeItem(this.storageKey);
      return true;
    } catch {
      return false;
    }
  }
}

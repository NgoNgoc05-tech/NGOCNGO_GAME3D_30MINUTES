import { CHAPTERS } from '../data/chapters/index.js';
import { MOOD_PRESETS } from '../engine/constants.js';
import { matchesConditions } from './conditionUtils.js';

/**
 * Loads and unloads chapters (NPC placements, dialogue packs, mood, quests,
 * and completion checks) while preserving DialogueRunner flags, stats, and history.
 */
export class ChapterManager {
  constructor(options = {}) {
    this.chapters = Array.isArray(options.chapters) && options.chapters.length > 0
      ? options.chapters
      : CHAPTERS;
    this.chapterMap = Object.create(null);
    for (const chapter of this.chapters) {
      this.chapterMap[chapter.id] = chapter;
    }

    this.npcManager = options.npcManager || null;
    this.dialogueRunner = options.dialogueRunner || null;
    this.lightingMood = options.lightingMood || null;
    this.onChapterChange = options.onChapterChange || null;
    this.onQuestsChange = options.onQuestsChange || null;
    this.onChapterTransition = options.onChapterTransition || null;

    this.currentChapter = null;
    this.completedChapterIds = new Set();
  }

  get currentChapterId() {
    return this.currentChapter ? this.currentChapter.id : null;
  }

  loadChapter(chapterId, options = {}) {
    const targetChapter = this.chapterMap[chapterId] || this.chapters[0];
    if (!targetChapter) {
      return null;
    }

    // 1. Unload previous chapter's NPCs & colliders while keeping flags/stats intact
    this.unloadCurrentChapter();

    this.currentChapter = targetChapter;

    // 2. Apply chapter mood using MOOD_PRESETS
    const moodKey = MOOD_PRESETS[targetChapter.mood] ? targetChapter.mood : 'morningCampus';
    if (this.lightingMood && typeof this.lightingMood.setMood === 'function') {
      this.lightingMood.setMood(moodKey, options.immediateMood !== false);
    }

    // 3. Load chapter NPCs
    if (this.npcManager && typeof this.npcManager.loadNpcs === 'function') {
      this.npcManager.loadNpcs(targetChapter.npcs || []);
    }

    // 4. Load chapter dialogue pack without clearing flags, stats, or choiceHistory
    if (this.dialogueRunner && typeof this.dialogueRunner.setDialogues === 'function') {
      this.dialogueRunner.setDialogues(targetChapter.dialogues || { entryNodes: {}, nodes: {} });
    }

    // 5. Notify UI of active chapter and evaluate current quest state
    if (typeof this.onChapterChange === 'function') {
      this.onChapterChange(this._buildChapterSnapshot(targetChapter));
    }

    const questState = this.evaluateProgress({
      emitCompletion: false,
    });

    if (options.showCompletionIfComplete && questState?.isChapterComplete) {
      this.evaluateProgress({ emitCompletion: true });
    } else if (options.emitCompletion === true && questState?.isChapterComplete) {
      this.evaluateProgress({ emitCompletion: true });
    } else if (options.showTransition && typeof this.onChapterTransition === 'function') {
      this.onChapterTransition({
        mode: 'intro',
        chapter: this._buildChapterSnapshot(targetChapter),
        nextChapterId: null,
        summary: '',
      });
    }

    return {
      chapter: targetChapter,
      moodKey,
      questState,
    };
  }

  unloadCurrentChapter() {
    if (this.dialogueRunner && typeof this.dialogueRunner.close === 'function') {
      this.dialogueRunner.close();
    }
    if (this.npcManager && typeof this.npcManager.clearNpcs === 'function') {
      this.npcManager.clearNpcs();
    }
    this.currentChapter = null;
  }

  evaluateProgress(options = {}) {
    if (!this.currentChapter) {
      return null;
    }

    const flags = this.dialogueRunner ? this.dialogueRunner.flags : new Set();
    const resolvedNodes = this.dialogueRunner
      ? this.dialogueRunner.resolvedChoiceNodes
      : new Set();
    const stats = this.dialogueRunner ? this.dialogueRunner.stats : {};
    const choiceHistory = this.dialogueRunner ? this.dialogueRunner.choiceHistory : [];
    const conditionState = { flags, resolvedChoiceNodes: resolvedNodes, stats, choiceHistory };

    const quests = (this.currentChapter.quests || []).map((quest) => {
      let resolvedTitle = quest.title;
      if (Array.isArray(quest.titleVariants)) {
        for (const variant of quest.titleVariants) {
          if (matchesConditions(variant, conditionState)) {
            resolvedTitle = variant.title;
            break;
          }
        }
      }

      return {
        id: quest.id,
        title: resolvedTitle,
        completed: matchesConditions(quest, conditionState),
      };
    });

    const completedCount = quests.filter((q) => q.completed).length;
    const totalCount = quests.length;

    const completion = this.currentChapter.completion || {};
    const allQuestsOk = !completion.requireAllQuests || completedCount === totalCount;
    const compRulesOk = matchesConditions(completion, conditionState);

    const isChapterComplete = allQuestsOk && compRulesOk;

    const snapshot = {
      chapterId: this.currentChapter.id,
      items: quests,
      completedCount,
      totalCount,
      isChapterComplete,
    };

    if (typeof this.onQuestsChange === 'function') {
      this.onQuestsChange(snapshot);
    }

    const alreadyCompleted = this.completedChapterIds.has(this.currentChapter.id);
    if (isChapterComplete && !alreadyCompleted && options.emitCompletion !== false) {
      this.completedChapterIds.add(this.currentChapter.id);
      if (typeof this.onChapterTransition === 'function') {
        const isFinal = Boolean(completion.isFinalChapter || completion.endingTrigger);
        this.onChapterTransition({
          mode: isFinal ? 'ending_ready' : 'complete',
          chapter: this._buildChapterSnapshot(this.currentChapter),
          nextChapterId: completion.nextChapterId || null,
          summary: completion.summary || '',
          endingTrigger: completion.endingTrigger || null,
          endingInput: isFinal
            ? {
                flags: Array.from(flags),
                stats: { ...stats },
                choiceHistory: choiceHistory.map((item) => ({ ...item })),
              }
            : null,
        });
      }
    }

    return snapshot;
  }

  getNextChapterId() {
    return this.currentChapter?.completion?.nextChapterId || null;
  }

  goToNextChapter(options = {}) {
    const nextId = this.getNextChapterId();
    if (!nextId || !this.chapterMap[nextId]) {
      return null;
    }
    return this.loadChapter(nextId, {
      immediateMood: options.immediateMood !== false,
      showTransition: options.showTransition !== false,
      emitCompletion: false,
    });
  }

  resetProgress() {
    this.completedChapterIds.clear();
  }

  _buildChapterSnapshot(chapter) {
    return {
      id: chapter.id,
      number: chapter.number,
      title: chapter.title,
      label: `Chương ${chapter.number} – ${chapter.title}`,
      locationName: chapter.locationName,
      mood: chapter.mood,
      nextChapterId: chapter.completion?.nextChapterId || null,
    };
  }

  dispose() {
    this.unloadCurrentChapter();
    this.completedChapterIds.clear();
  }
}

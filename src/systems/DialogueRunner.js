import { CHARACTERS, CHOICE_TYPES, STAT_LABELS } from '../data/characters.js';
import { DIALOGUE_NODES, NPC_ENTRY_NODES } from '../data/dialogues/campusIntroDialogues.js';

function hasAllFlags(flagSet, required = []) {
  return required.every((flag) => flagSet.has(flag));
}

function hasNoExcludedFlags(flagSet, excluded = []) {
  return excluded.every((flag) => !flagSet.has(flag));
}

/**
 * Pure JavaScript dialogue & choice state machine.
 * Evaluates reactive variants, applies storyFlags, logs choice history,
 * and tracks preview stat deltas ready for Milestone 4 & 5 expansion.
 */
export class DialogueRunner {
  constructor(options = {}) {
    this.onDialogueChange = options.onDialogueChange || null;
    this.onChoiceFeedback = options.onChoiceFeedback || null;

    this.activeNpcId = null;
    this.currentNodeId = null;
    this.flags = new Set();
    this.choiceHistory = [];
    this.stats = {
      study: 50,
      finance: 50,
      health: 70,
      relationship: 50,
      safety: 65,
    };
  }

  get isActive() {
    return this.currentNodeId !== null;
  }

  startDialogue(npcId) {
    const entryNodeId = NPC_ENTRY_NODES[npcId];
    if (!entryNodeId || !DIALOGUE_NODES[entryNodeId]) {
      return false;
    }

    this.activeNpcId = npcId;
    this.currentNodeId = entryNodeId;
    this._emitSnapshot();
    return true;
  }

  advance() {
    if (!this.currentNodeId) {
      return false;
    }
    const node = DIALOGUE_NODES[this.currentNodeId];
    if (!node) {
      this.close();
      return false;
    }

    // Nodes with choices require picking one explicitly
    if (Array.isArray(node.choices) && node.choices.length > 0) {
      return true;
    }

    if (node.next && DIALOGUE_NODES[node.next]) {
      this.currentNodeId = node.next;
      this._emitSnapshot();
      return true;
    }

    this.close();
    return false;
  }

  chooseOption(choiceIndex) {
    if (!this.currentNodeId) {
      return false;
    }
    const node = DIALOGUE_NODES[this.currentNodeId];
    if (!node || !Array.isArray(node.choices)) {
      return false;
    }

    const availableChoices = this._getAvailableChoices(node);
    const selected = availableChoices[choiceIndex];
    if (!selected) {
      return false;
    }

    if (Array.isArray(selected.clearFlags)) {
      for (const flag of selected.clearFlags) {
        this.flags.delete(flag);
      }
    }
    if (Array.isArray(selected.setFlags)) {
      for (const flag of selected.setFlags) {
        this.flags.add(flag);
      }
    }

    const statChanges = [];
    if (selected.effects && typeof selected.effects === 'object') {
      for (const [key, delta] of Object.entries(selected.effects)) {
        if (typeof this.stats[key] === 'number' && delta !== 0) {
          this.stats[key] = Math.max(0, Math.min(100, this.stats[key] + delta));
          statChanges.push({
            key,
            label: STAT_LABELS[key] || key,
            delta,
          });
        }
      }
    }

    this.choiceHistory.push({
      npcId: this.activeNpcId,
      nodeId: this.currentNodeId,
      type: selected.type,
      text: selected.text,
    });

    if (statChanges.length > 0 && typeof this.onChoiceFeedback === 'function') {
      this.onChoiceFeedback({
        choiceType: CHOICE_TYPES[selected.type] || null,
        changes: statChanges,
      });
    }

    if (selected.next && DIALOGUE_NODES[selected.next]) {
      this.currentNodeId = selected.next;
      this._emitSnapshot();
      return true;
    }

    this.close();
    return false;
  }

  close() {
    this.activeNpcId = null;
    this.currentNodeId = null;
    if (typeof this.onDialogueChange === 'function') {
      this.onDialogueChange(null);
    }
  }

  _getResolvedText(node) {
    if (Array.isArray(node.variants)) {
      for (const variant of node.variants) {
        const reqOk = !variant.requireFlags || hasAllFlags(this.flags, variant.requireFlags);
        const excOk = !variant.excludeFlags || hasNoExcludedFlags(this.flags, variant.excludeFlags);
        if (reqOk && excOk) {
          return variant.text;
        }
      }
    }
    return node.text;
  }

  _getAvailableChoices(node) {
    if (!Array.isArray(node.choices)) {
      return [];
    }
    return node.choices.filter((choice) => {
      const reqOk = !choice.requireFlags || hasAllFlags(this.flags, choice.requireFlags);
      const excOk = !choice.excludeFlags || hasNoExcludedFlags(this.flags, choice.excludeFlags);
      return reqOk && excOk;
    });
  }

  _emitSnapshot() {
    if (typeof this.onDialogueChange !== 'function') {
      return;
    }
    const node = DIALOGUE_NODES[this.currentNodeId];
    if (!node) {
      this.onDialogueChange(null);
      return;
    }

    const speaker = CHARACTERS[node.speaker] || {
      id: node.speaker,
      name: node.speaker,
      role: '',
      accentColor: '#e7b96b',
    };

    const availableChoices = this._getAvailableChoices(node).map((choice, idx) => ({
      index: idx,
      type: choice.type,
      typeMeta: CHOICE_TYPES[choice.type] || { id: choice.type, label: choice.type, color: '#9aa7b8' },
      text: choice.text,
    }));

    this.onDialogueChange({
      npcId: this.activeNpcId,
      nodeId: node.id,
      speaker: {
        id: speaker.id,
        name: speaker.name,
        role: speaker.role,
        accentColor: speaker.accentColor,
      },
      text: this._getResolvedText(node),
      choices: availableChoices,
      canAdvance: availableChoices.length === 0,
      isLastNode: availableChoices.length === 0 && !node.next,
    });
  }

  dispose() {
    this.close();
    this.flags.clear();
    this.choiceHistory = [];
  }
}

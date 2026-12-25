import { CHARACTERS, CHOICE_TYPES, STAT_LABELS } from '../data/characters.js';
import { matchesConditions } from './conditionUtils.js';

/**
 * Pure JavaScript dialogue & choice state machine.
 * Receives chapter dialogue data via constructor or setDialogues() so it stays
 * decoupled from specific chapters while keeping flags, stats, and history intact.
 */
export class DialogueRunner {
  constructor(options = {}) {
    this.onDialogueChange = options.onDialogueChange || null;
    this.onChoiceFeedback = options.onChoiceFeedback || null;
    this.onStateChange = options.onStateChange || null;

    this.entryNodes = {};
    this.nodes = {};
    if (options.dialogues) {
      this.setDialogues(options.dialogues);
    }

    this.activeNpcId = null;
    this.currentNodeId = null;
    this.flags = new Set();
    this.resolvedChoiceNodes = new Set();
    this.choiceHistory = [];
    this.stats = this._createDefaultStats();
  }

  _createDefaultStats() {
    return {
      study: 50,
      finance: 50,
      health: 70,
      relationship: 50,
      safety: 65,
    };
  }

  /**
   * Swap active dialogue pack for the current chapter without clearing flags/stats.
   */
  setDialogues(dialogues = {}) {
    this.close();
    this.entryNodes = dialogues && dialogues.entryNodes && typeof dialogues.entryNodes === 'object'
      ? dialogues.entryNodes
      : {};
    this.nodes = dialogues && dialogues.nodes && typeof dialogues.nodes === 'object'
      ? dialogues.nodes
      : {};
  }

  get isActive() {
    return this.currentNodeId !== null;
  }

  startDialogue(npcId) {
    let entryNodeId = this.entryNodes[npcId];
    if (!entryNodeId || !this.nodes[entryNodeId]) {
      return false;
    }

    const baseNode = this.nodes[entryNodeId];
    if (Array.isArray(baseNode.entryOverrides)) {
      const conditionState = this._getConditionState();
      for (const rule of baseNode.entryOverrides) {
        if (matchesConditions(rule, conditionState) && this.nodes[rule.nodeId]) {
          entryNodeId = rule.nodeId;
          break;
        }
      }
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
    const node = this.nodes[this.currentNodeId];
    if (!node) {
      this.close();
      return false;
    }

    // Nodes with unresolved choices require picking one explicitly
    const availableChoices = this._getAvailableChoices(node);
    if (availableChoices.length > 0) {
      return true;
    }

    if (!this.resolvedChoiceNodes.has(node.id) && node.next && this.nodes[node.next]) {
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
    const node = this.nodes[this.currentNodeId];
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

    // "LEAVE" keeps the situation open so the player can return and choose later
    const isLeave = selected.type === 'LEAVE';
    if (!isLeave) {
      this.resolvedChoiceNodes.add(this.currentNodeId);
    }

    const statChanges = [];
    if (!isLeave && selected.effects && typeof selected.effects === 'object') {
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

    if (typeof this.onStateChange === 'function') {
      this.onStateChange(this.getSaveState());
    }

    if (selected.next && this.nodes[selected.next]) {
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

  _getConditionState() {
    return {
      flags: this.flags,
      resolvedChoiceNodes: this.resolvedChoiceNodes,
      stats: this.stats,
      choiceHistory: this.choiceHistory,
    };
  }

  _getResolvedText(node) {
    if (Array.isArray(node.variants)) {
      const conditionState = this._getConditionState();
      for (const variant of node.variants) {
        if (matchesConditions(variant, conditionState)) {
          return variant.text;
        }
      }
    }
    return node.text;
  }

  _getAvailableChoices(node) {
    if (!Array.isArray(node.choices) || this.resolvedChoiceNodes.has(node.id)) {
      return [];
    }
    const conditionState = this._getConditionState();
    return node.choices.filter((choice) => matchesConditions(choice, conditionState));
  }

  _emitSnapshot() {
    if (typeof this.onDialogueChange !== 'function') {
      return;
    }
    const node = this.nodes[this.currentNodeId];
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

    const isResolved = this.resolvedChoiceNodes.has(node.id);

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
      isLastNode: availableChoices.length === 0 && (isResolved || !node.next),
    });
  }

  getSaveState() {
    return {
      flags: Array.from(this.flags),
      resolvedChoiceNodes: Array.from(this.resolvedChoiceNodes),
      stats: { ...this.stats },
      choiceHistory: this.choiceHistory.map((item) => ({ ...item })),
    };
  }

  restoreState(saved) {
    this.close();
    this.flags = new Set(
      Array.isArray(saved?.flags) ? saved.flags.filter((item) => typeof item === 'string') : []
    );
    this.resolvedChoiceNodes = new Set(
      Array.isArray(saved?.resolvedChoiceNodes)
        ? saved.resolvedChoiceNodes.filter((item) => typeof item === 'string')
        : []
    );

    const defaults = this._createDefaultStats();
    const rawStats = saved?.stats && typeof saved.stats === 'object' ? saved.stats : {};
    this.stats = {};
    for (const key of Object.keys(defaults)) {
      const value = rawStats[key];
      this.stats[key] =
        typeof value === 'number' && Number.isFinite(value)
          ? Math.max(0, Math.min(100, value))
          : defaults[key];
    }

    this.choiceHistory = Array.isArray(saved?.choiceHistory)
      ? saved.choiceHistory
          .filter(
            (entry) =>
              entry &&
              typeof entry === 'object' &&
              typeof entry.npcId === 'string' &&
              typeof entry.nodeId === 'string' &&
              typeof entry.type === 'string' &&
              typeof entry.text === 'string'
          )
          .map((entry) => ({
            npcId: entry.npcId,
            nodeId: entry.nodeId,
            type: entry.type,
            text: entry.text,
          }))
      : [];
  }

  resetState() {
    this.close();
    this.flags.clear();
    this.resolvedChoiceNodes.clear();
    this.choiceHistory = [];
    this.stats = this._createDefaultStats();
  }

  dispose() {
    this.close();
    this.flags.clear();
    this.resolvedChoiceNodes.clear();
    this.choiceHistory = [];
    this.entryNodes = {};
    this.nodes = {};
  }
}

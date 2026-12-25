/**
 * Shared condition evaluator used by DialogueRunner and ChapterManager
 * to adapt dialogue variants, choices, and quest titles to flags, stats, and choiceHistory.
 */
export function matchesConditions(rule, state = {}) {
  if (!rule || typeof rule !== 'object') {
    return true;
  }

  const flags = state.flags instanceof Set ? state.flags : new Set(state.flags || []);
  const resolvedNodes =
    state.resolvedChoiceNodes instanceof Set
      ? state.resolvedChoiceNodes
      : new Set(state.resolvedChoiceNodes || []);
  const stats = state.stats && typeof state.stats === 'object' ? state.stats : {};
  const choiceHistory = Array.isArray(state.choiceHistory) ? state.choiceHistory : [];

  if (Array.isArray(rule.requireFlags)) {
    if (!rule.requireFlags.every((flag) => flags.has(flag))) {
      return false;
    }
  }

  if (Array.isArray(rule.requireAnyFlags) && rule.requireAnyFlags.length > 0) {
    if (!rule.requireAnyFlags.some((flag) => flags.has(flag))) {
      return false;
    }
  }

  if (Array.isArray(rule.excludeFlags)) {
    if (!rule.excludeFlags.every((flag) => !flags.has(flag))) {
      return false;
    }
  }

  if (Array.isArray(rule.requireResolvedNodes)) {
    if (!rule.requireResolvedNodes.every((id) => resolvedNodes.has(id))) {
      return false;
    }
  }

  if (Array.isArray(rule.excludeResolvedNodes)) {
    if (!rule.excludeResolvedNodes.every((id) => !resolvedNodes.has(id))) {
      return false;
    }
  }

  if (rule.requireStats && typeof rule.requireStats === 'object') {
    for (const [key, bounds] of Object.entries(rule.requireStats)) {
      const value = stats[key];
      if (typeof value !== 'number') {
        return false;
      }
      if (typeof bounds === 'number') {
        if (value < bounds) {
          return false;
        }
      } else if (bounds && typeof bounds === 'object') {
        if (typeof bounds.min === 'number' && value < bounds.min) {
          return false;
        }
        if (typeof bounds.max === 'number' && value > bounds.max) {
          return false;
        }
      }
    }
  }

  if (rule.requireChoiceTypeCount && typeof rule.requireChoiceTypeCount === 'object') {
    for (const [type, minCount] of Object.entries(rule.requireChoiceTypeCount)) {
      const count = choiceHistory.filter((entry) => entry && entry.type === type).length;
      if (count < minCount) {
        return false;
      }
    }
  }

  return true;
}

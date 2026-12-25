<template>
  <section v-if="dialogue" class="dialogue-overlay" aria-live="polite">
    <div class="dialogue-box" :style="{ '--speaker-accent': dialogue.speaker.accentColor }">
      <header class="dialogue-header">
        <div class="speaker-identity">
          <span class="speaker-dot" />
          <span class="speaker-name">{{ dialogue.speaker.name }}</span>
          <span v-if="dialogue.speaker.role" class="speaker-role">{{ dialogue.speaker.role }}</span>
        </div>

        <button
          type="button"
          class="close-btn"
          title="Đóng hội thoại (ESC)"
          @click="$emit('close')"
        >
          Đóng <kbd>ESC</kbd>
        </button>
      </header>

      <p class="dialogue-text" @click="handleTextClick">
        {{ visibleText }}
      </p>

      <!-- Choices list (all 5 GDD action types) -->
      <div v-if="showChoices" class="choices-list">
        <button
          v-for="choice in dialogue.choices"
          :key="`${dialogue.nodeId}-${choice.index}`"
          type="button"
          class="choice-item"
          @click="$emit('select-choice', choice.index)"
        >
          <span class="choice-key">{{ choice.index + 1 }}</span>
          <span class="choice-tag" :style="{ '--tag-color': choice.typeMeta.color }">
            {{ choice.typeMeta.label }}
          </span>
          <span class="choice-copy">{{ choice.text }}</span>
        </button>
      </div>

      <!-- Continue / End button when node has no choices -->
      <div v-else class="advance-row">
        <button
          type="button"
          class="advance-btn"
          @click="handleAdvanceClick"
        >
          {{ !isTypingComplete ? 'Hiện toàn bộ' : (dialogue.isLastNode ? 'Kết thúc' : 'Tiếp tục') }}
          <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
  dialogue: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['advance', 'select-choice', 'close']);

const visibleCharCount = ref(0);
let typewriterTimer = null;

function stopTypewriter() {
  if (typewriterTimer !== null) {
    window.clearInterval(typewriterTimer);
    typewriterTimer = null;
  }
}

function startTypewriter(fullText) {
  stopTypewriter();
  visibleCharCount.value = 0;

  if (!fullText) {
    return;
  }

  typewriterTimer = window.setInterval(() => {
    visibleCharCount.value += 2;
    if (visibleCharCount.value >= fullText.length) {
      visibleCharCount.value = fullText.length;
      stopTypewriter();
    }
  }, 24);
}

watch(
  () => [props.dialogue?.nodeId, props.dialogue?.text],
  () => {
    if (props.dialogue?.text) {
      startTypewriter(props.dialogue.text);
    } else {
      stopTypewriter();
      visibleCharCount.value = 0;
    }
  },
  { immediate: true }
);

const isTypingComplete = computed(() => {
  if (!props.dialogue?.text) {
    return true;
  }
  return visibleCharCount.value >= props.dialogue.text.length;
});

const visibleText = computed(() => {
  if (!props.dialogue?.text) {
    return '';
  }
  return props.dialogue.text.slice(0, visibleCharCount.value);
});

const showChoices = computed(() => {
  return Boolean(
    props.dialogue &&
      props.dialogue.choices &&
      props.dialogue.choices.length > 0 &&
      isTypingComplete.value
  );
});

function revealAll() {
  if (!props.dialogue?.text) {
    return;
  }
  stopTypewriter();
  visibleCharCount.value = props.dialogue.text.length;
}

function handleTextClick() {
  if (!isTypingComplete.value) {
    revealAll();
  } else if (props.dialogue?.canAdvance) {
    emit('advance');
  }
}

function handleAdvanceClick() {
  if (!isTypingComplete.value) {
    revealAll();
    return;
  }
  emit('advance');
}

function handleKeyDown(event) {
  if (!props.dialogue) {
    return;
  }

  if (event.code === 'Space' || event.code === 'Enter') {
    event.preventDefault();
    if (!isTypingComplete.value) {
      revealAll();
    } else if (props.dialogue.canAdvance) {
      emit('advance');
    }
    return;
  }

  if (showChoices.value) {
    const num = Number(event.key);
    if (Number.isInteger(num) && num >= 1 && num <= props.dialogue.choices.length) {
      event.preventDefault();
      emit('select-choice', num - 1);
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
});

onBeforeUnmount(() => {
  stopTypewriter();
  window.removeEventListener('keydown', handleKeyDown);
});
</script>

<style scoped>
.dialogue-overlay {
  position: absolute;
  inset: auto 0 18px 0;
  display: flex;
  justify-content: center;
  padding: 0 24px;
  pointer-events: none;
  z-index: 20;
}

.dialogue-box {
  pointer-events: auto;
  width: min(860px, 100%);
  background: rgba(14, 21, 32, 0.9);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 248, 232, 0.16);
  border-top: 3px solid var(--speaker-accent, #e7b96b);
  border-radius: 14px;
  padding: 14px 18px 14px;
  box-shadow: 0 18px 42px rgba(5, 9, 16, 0.55);
}

.dialogue-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.speaker-identity {
  display: flex;
  align-items: center;
  gap: 8px;
}

.speaker-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--speaker-accent, #e7b96b);
}

.speaker-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #faf6ee;
}

.speaker-role {
  font-size: 11.5px;
  color: #a9b8cb;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
}

.close-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  color: #cbd5e2;
  border-radius: 7px;
  padding: 3px 9px;
  font-size: 11px;
  cursor: pointer;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}

.dialogue-text {
  margin: 0 0 12px;
  font-size: 14.5px;
  line-height: 1.55;
  color: #f3f0e9;
  min-height: 44px;
  cursor: pointer;
}

.choices-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.choice-item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  text-align: left;
  border: 1px solid rgba(255, 248, 232, 0.12);
  background: rgba(28, 39, 56, 0.72);
  color: #f4f6f9;
  border-radius: 9px;
  padding: 7px 12px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
}

.choice-item:hover {
  background: rgba(45, 63, 89, 0.9);
  border-color: rgba(231, 185, 107, 0.5);
  transform: translateX(2px);
}

.choice-key {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: #141c27;
  background: #e7dfd0;
}

.choice-tag {
  flex-shrink: 0;
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 5px;
  color: #ffffff;
  background: var(--tag-color, #64748b);
  background: color-mix(in srgb, var(--tag-color) 78%, #101722);
  letter-spacing: 0.02em;
}

.choice-copy {
  line-height: 1.35;
}

.advance-row {
  display: flex;
  justify-content: flex-end;
}

.advance-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(145, 238, 214, 0.4);
  background: linear-gradient(135deg, #3da58a, #2c7e6c);
  color: #ffffff;
  border-radius: 9px;
  padding: 7px 16px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.advance-btn:hover {
  background: linear-gradient(135deg, #47b89a, #338f7b);
}

kbd {
  font-family: inherit;
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #f3ecdd;
}
</style>

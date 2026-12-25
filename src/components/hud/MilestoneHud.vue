<template>
  <div class="hud-layer">
    <!-- Top bar: compact left chapter pill & compact right telemetry + quick actions -->
    <header class="hud-top">
      <div class="top-left-stack">
        <div class="glass-pill chapter-pill">
          <div class="chapter-meta">
            <span class="game-eyebrow">30 Phút – Ngã Rẽ Cuộc Đời</span>
            <span class="dot-sep">•</span>
            <span class="location-tag">{{ displayLocationName }}</span>
          </div>
          <h1 class="chapter-title">{{ displayChapterLabel }}</h1>
        </div>

        <QuestPanel
          v-if="!isInDialogue && !isPaused && quests"
          :quests="quests"
        />
      </div>

      <div class="top-right-group">
        <div v-if="showDebugHud" class="glass-pill telemetry-pill" title="Thông số hiệu năng thực tế (F3 để ẩn)">
          <span class="fps-chip">
            <span :class="['status-dot', fpsHealthClass]" />
            <strong>{{ stats.fps }}</strong> FPS
          </span>
          <span class="divider" />
          <span>{{ stats.renderWidth }}×{{ stats.renderHeight }}</span>
          <span class="divider" />
          <span>DC {{ stats.drawCalls }}</span>
          <span class="divider" />
          <span>{{ formattedTriangles }} tris</span>
        </div>

        <div class="glass-pill quick-actions">
          <button
            v-if="showDebugHud"
            type="button"
            class="icon-btn"
            :title="`Chuyển giới hạn FPS (hiện tại ${targetFps} FPS)`"
            @click="$emit('toggle-fps')"
          >
            {{ targetFps }} FPS
          </button>
          <button
            type="button"
            class="icon-btn pause-btn"
            @click="$emit('toggle-pause')"
          >
            {{ isPaused ? 'Tiếp tục' : 'Tạm dừng' }}
            <kbd>ESC</kbd>
          </button>
        </div>
      </div>
    </header>

    <!-- Stat delta feedback pill after making a dialogue choice -->
    <div v-if="choiceFeedback" class="feedback-banner">
      <div class="glass-pill feedback-pill">
        <span
          v-for="item in choiceFeedback.changes"
          :key="item.key"
          :class="['delta-chip', item.delta > 0 ? 'pos' : 'neg']"
        >
          {{ item.label }} {{ item.delta > 0 ? `+${item.delta}` : item.delta }}
        </span>
      </div>
    </div>

    <!-- Subtle reticle dot only when exploring with locked mouse -->
    <div v-if="isPointerLocked && !isPaused && !isInDialogue" class="center-reticle" />

    <!-- Interaction prompt & landmark toast -->
    <div v-if="!isPaused && !isInDialogue" class="center-prompts">
      <div v-if="interactionNotice" class="glass-pill notice-toast">
        <strong>{{ interactionNotice.label }}</strong>
        <p>{{ interactionNotice.description }}</p>
      </div>

      <div v-else-if="nearbyInteractable" class="glass-pill interact-prompt">
        <kbd>E</kbd>
        <span>{{ nearbyInteractable.label }}</span>
      </div>
    </div>

    <!-- Slim floating bottom controls & mood dock (hidden during dialogue) -->
    <footer v-if="!isInDialogue" class="hud-bottom">
      <button
        v-if="!isPointerLocked && !isPaused"
        type="button"
        class="glass-pill controls-hint"
        @click="$emit('lock-pointer')"
      >
        <span>Nhấp vào cảnh để khóa chuột xoay góc nhìn</span>
        <span class="divider" />
        <span><kbd>WASD</kbd> Đi</span>
        <span><kbd>Shift</kbd> Chạy</span>
        <span><kbd>E</kbd> Trò chuyện / Tương tác</span>
      </button>

      <nav v-if="showDebugHud" class="glass-pill mood-dock" aria-label="Chọn bối cảnh chương">
        <button
          v-for="(preset, key) in moodPresets"
          :key="key"
          type="button"
          :title="preset.label"
          :class="['mood-chip', { active: currentMood === key }]"
          @click="$emit('change-mood', key)"
        >
          {{ preset.shortLabel }}
        </button>
      </nav>
    </footer>

    <!-- Pause Modal -->
    <div v-if="isPaused" class="pause-backdrop" @click.self="$emit('toggle-pause')">
      <div class="pause-card">
        <span class="pause-badge">Tạm dừng</span>
        <h2>30 Phút – Ngã Rẽ Cuộc Đời</h2>
        <p class="pause-sub">
          {{ activePreset.label }} — {{ activePreset.locationName }}
        </p>

        <div class="pause-specs">
          <div><span>Độ phân giải</span><strong>{{ stats.renderWidth }}×{{ stats.renderHeight }} (PR {{ stats.pixelRatio }})</strong></div>
          <div><span>Giới hạn khung hình</span><strong>{{ targetFps }} FPS (MSI GF63)</strong></div>
          <div><span>Draw Calls / Geometry</span><strong>{{ stats.drawCalls }} / {{ stats.geometries }}</strong></div>
        </div>

        <div class="pause-controls-grid">
          <span><kbd>W A S D</kbd> Di chuyển</span>
          <span><kbd>Shift</kbd> Chạy nhanh</span>
          <span><kbd>Chuột</kbd> Xoay camera</span>
          <span><kbd>E</kbd> Nói chuyện / Tương tác</span>
        </div>

        <div class="pause-actions">
          <button type="button" class="primary-btn" @click="$emit('toggle-pause')">
            Tiếp tục khám phá
          </button>
          <button type="button" class="secondary-btn" @click="$emit('toggle-fps')">
            Đổi FPS Cap ({{ targetFps === 30 ? '60 FPS' : '30 FPS' }})
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import QuestPanel from './QuestPanel.vue';

const props = defineProps({
  stats: {
    type: Object,
    required: true,
  },
  moodPresets: {
    type: Object,
    required: true,
  },
  currentMood: {
    type: String,
    required: true,
  },
  currentChapter: {
    type: Object,
    default: null,
  },
  quests: {
    type: Object,
    default: null,
  },
  targetFps: {
    type: Number,
    required: true,
  },
  isPaused: {
    type: Boolean,
    required: true,
  },
  isPointerLocked: {
    type: Boolean,
    default: false,
  },
  isInDialogue: {
    type: Boolean,
    default: false,
  },
  showDebugHud: {
    type: Boolean,
    default: false,
  },
  nearbyInteractable: {
    type: Object,
    default: null,
  },
  interactionNotice: {
    type: Object,
    default: null,
  },
  choiceFeedback: {
    type: Object,
    default: null,
  },
});

defineEmits(['change-mood', 'toggle-fps', 'toggle-pause', 'lock-pointer']);

const activePreset = computed(() => {
  return props.moodPresets[props.currentMood] || Object.values(props.moodPresets)[0];
});

const displayChapterLabel = computed(() => {
  return props.currentChapter?.label || activePreset.value.label;
});

const displayLocationName = computed(() => {
  return props.currentChapter?.locationName || activePreset.value.locationName;
});

const fpsHealthClass = computed(() => {
  if (props.stats.fps >= 27) {
    return 'good';
  }
  if (props.stats.fps >= 20) {
    return 'warn';
  }
  return 'low';
});

const formattedTriangles = computed(() => {
  const tris = props.stats.triangles || 0;
  if (tris >= 1000) {
    return `${(tris / 1000).toFixed(1)}k`;
  }
  return String(tris);
});
</script>

<style scoped>
.hud-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 14px 18px;
}

.glass-pill {
  background: rgba(15, 22, 33, 0.7);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 248, 232, 0.14);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(8, 12, 20, 0.28);
}

.hud-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.top-left-stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.chapter-pill {
  padding: 8px 14px;
  border-left: 3px solid #e7b96b;
}

.chapter-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #b9c7d8;
  letter-spacing: 0.02em;
}

.game-eyebrow {
  color: #7ee0c6;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.dot-sep {
  opacity: 0.5;
}

.chapter-title {
  margin: 2px 0 0;
  font-size: 14px;
  font-weight: 600;
  color: #faf6ee;
}

.top-right-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.telemetry-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  font-size: 11.5px;
  color: #dce4ee;
  font-variant-numeric: tabular-nums;
}

.fps-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #ffffff;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.status-dot.good {
  background-color: #5ee0a8;
  box-shadow: 0 0 6px rgba(94, 224, 168, 0.7);
}

.status-dot.warn {
  background-color: #f0b65b;
}

.status-dot.low {
  background-color: #e86b6b;
}

.divider {
  width: 1px;
  height: 11px;
  background: rgba(255, 255, 255, 0.16);
}

.quick-actions {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.06);
  color: #f3f5f8;
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.icon-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.18);
}

kbd {
  font-family: inherit;
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #f0e8d8;
}

.feedback-banner {
  position: absolute;
  top: 72px;
  left: 50%;
  transform: translateX(-50%);
}

.feedback-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-color: rgba(145, 238, 214, 0.3);
}

.delta-chip {
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.delta-chip.pos {
  color: #6ee0b0;
}

.delta-chip.neg {
  color: #f29285;
}

.center-reticle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background: rgba(255, 250, 240, 0.72);
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.6);
}

.center-prompts {
  position: absolute;
  bottom: 92px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.interact-prompt {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  font-size: 12.5px;
  font-weight: 500;
  color: #faf6ee;
  border-color: rgba(231, 185, 107, 0.45);
}

.interact-prompt kbd {
  background: #e7b96b;
  color: #141c27;
  border-color: transparent;
  font-weight: 700;
}

.notice-toast {
  max-width: 440px;
  padding: 10px 16px;
  text-align: center;
  border-color: rgba(126, 224, 198, 0.4);
}

.notice-toast strong {
  display: block;
  font-size: 13px;
  color: #8be0c8;
  margin-bottom: 3px;
}

.notice-toast p {
  margin: 0;
  font-size: 12px;
  color: #e4ebf4;
  line-height: 1.4;
}

.hud-bottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.controls-hint {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  font-size: 11.5px;
  color: #d6e0ec;
  cursor: pointer;
  border-color: rgba(255, 248, 232, 0.16);
}

.controls-hint:hover {
  background: rgba(22, 32, 48, 0.85);
}

.mood-dock {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px;
}

.mood-chip {
  border: 1px solid transparent;
  background: transparent;
  color: #ced8e5;
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.mood-chip:hover {
  background: rgba(255, 255, 255, 0.09);
  color: #ffffff;
}

.mood-chip.active {
  background: linear-gradient(135deg, rgba(61, 165, 138, 0.85), rgba(45, 122, 110, 0.9));
  border-color: rgba(145, 238, 214, 0.45);
  color: #ffffff;
  font-weight: 600;
}

.pause-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: auto;
  background: rgba(10, 15, 24, 0.62);
  -webkit-backdrop-filter: blur(5px);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.pause-card {
  width: min(390px, 90vw);
  background: rgba(18, 26, 38, 0.94);
  border: 1px solid rgba(255, 248, 232, 0.16);
  border-radius: 16px;
  padding: 22px 24px;
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.55);
  text-align: center;
}

.pause-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #e7b96b;
  background: rgba(231, 185, 107, 0.14);
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 10px;
}

.pause-card h2 {
  margin: 0;
  font-size: 18px;
  color: #faf6ee;
}

.pause-sub {
  margin: 6px 0 14px;
  font-size: 12.5px;
  color: #b7c5d6;
}

.pause-specs {
  background: rgba(10, 15, 23, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
}

.pause-specs > div {
  display: flex;
  justify-content: space-between;
  color: #b8c5d6;
}

.pause-specs strong {
  color: #f4f7fb;
  font-variant-numeric: tabular-nums;
}

.pause-controls-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  font-size: 11.5px;
  color: #cbd6e4;
  margin-bottom: 16px;
  text-align: left;
  background: rgba(255, 255, 255, 0.04);
  padding: 9px 12px;
  border-radius: 10px;
}

.pause-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.primary-btn,
.secondary-btn {
  border-radius: 10px;
  padding: 9px 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: transform 0.12s ease, background-color 0.15s ease;
}

.primary-btn {
  background: linear-gradient(135deg, #3da58a, #2c7e6c);
  border-color: rgba(145, 238, 214, 0.4);
  color: #ffffff;
}

.primary-btn:hover {
  background: linear-gradient(135deg, #47b89a, #338f7b);
}

.secondary-btn {
  background: rgba(255, 255, 255, 0.07);
  border-color: rgba(255, 255, 255, 0.14);
  color: #dce5f0;
}

.secondary-btn:hover {
  background: rgba(255, 255, 255, 0.13);
}
</style>

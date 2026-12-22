<template>
  <div class="game-viewport">
    <div class="game-frame">
      <canvas ref="canvasRef" class="game-canvas" />
      <MilestoneHud
        :stats="perfStats"
        :mood-presets="MOOD_PRESETS"
        :current-mood="currentMood"
        :target-fps="targetFps"
        :is-paused="isPaused"
        :is-pointer-locked="isPointerLocked"
        :nearby-interactable="nearbyInteractable"
        :interaction-notice="interactionNotice"
        @change-mood="handleMoodChange"
        @toggle-fps="handleToggleFps"
        @toggle-pause="handleTogglePause"
        @lock-pointer="handleLockPointer"
      />
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import MilestoneHud from '../components/hud/MilestoneHud.vue';
import { GameEngine } from '../engine/GameEngine.js';
import { MOOD_PRESETS, RENDER_CONFIG } from '../engine/constants.js';

// Keep GameEngine completely outside Vue reactivity proxies
let engineInstance = null;
let noticeTimerId = null;

const canvasRef = ref(null);
const currentMood = ref('morningCampus');
const targetFps = ref(RENDER_CONFIG.targetFps);
const isPaused = ref(false);
const isPointerLocked = ref(false);
const nearbyInteractable = ref(null);
const interactionNotice = ref(null);

const perfStats = ref({
  fps: 0,
  frameTimeMs: 0,
  drawCalls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
  renderWidth: RENDER_CONFIG.width,
  renderHeight: RENDER_CONFIG.height,
  pixelRatio: RENDER_CONFIG.maxPixelRatio,
});

function handleMoodChange(moodKey) {
  currentMood.value = moodKey;
  if (engineInstance) {
    engineInstance.setMood(moodKey);
  }
}

function handleToggleFps() {
  targetFps.value = targetFps.value === 30 ? 60 : 30;
  if (engineInstance) {
    engineInstance.setTargetFps(targetFps.value);
  }
}

function handleTogglePause() {
  if (!engineInstance) {
    return;
  }
  if (isPaused.value) {
    engineInstance.resume(true);
  } else {
    engineInstance.pause();
  }
}

function handleLockPointer() {
  if (engineInstance && !isPaused.value) {
    engineInstance.requestPointerLock();
  }
}

function showInteractionNotice(item) {
  interactionNotice.value = item;
  if (noticeTimerId !== null) {
    window.clearTimeout(noticeTimerId);
  }
  noticeTimerId = window.setTimeout(() => {
    interactionNotice.value = null;
    noticeTimerId = null;
  }, 3600);
}

onMounted(() => {
  if (!canvasRef.value) {
    return;
  }

  engineInstance = new GameEngine(canvasRef.value, {
    targetFps: targetFps.value,
    initialMood: currentMood.value,
    onPerfUpdate: (snapshot) => {
      perfStats.value = snapshot;
    },
    onPauseChange: (paused) => {
      isPaused.value = paused;
    },
    onPointerLockChange: (locked) => {
      isPointerLocked.value = locked;
    },
    onInteractableChange: (item) => {
      nearbyInteractable.value = item;
    },
    onInteract: (item) => {
      showInteractionNotice(item);
    },
  });
  engineInstance.start();
});

onBeforeUnmount(() => {
  if (noticeTimerId !== null) {
    window.clearTimeout(noticeTimerId);
    noticeTimerId = null;
  }
  if (engineInstance) {
    engineInstance.destroy();
    engineInstance = null;
  }
});
</script>

<style scoped>
.game-viewport {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #0b0e14;
}

.game-frame {
  position: relative;
  width: min(100vw, calc(100vh * 16 / 9));
  height: min(100vh, calc(100vw * 9 / 16));
  background: #000;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
}

.game-canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.game-canvas:active {
  cursor: grabbing;
}
</style>

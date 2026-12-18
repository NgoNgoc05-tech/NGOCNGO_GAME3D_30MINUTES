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
        @change-mood="handleMoodChange"
        @toggle-fps="handleToggleFps"
        @toggle-pause="handleTogglePause"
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

const canvasRef = ref(null);
const currentMood = ref('morningCampus');
const targetFps = ref(RENDER_CONFIG.targetFps);
const isPaused = ref(false);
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
  isPaused.value = !isPaused.value;
  if (isPaused.value) {
    engineInstance.pause();
  } else {
    engineInstance.resume();
  }
}

function handleKeyDown(event) {
  if (event.key === 'Escape') {
    handleTogglePause();
  }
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
  });
  engineInstance.start();

  window.addEventListener('keydown', handleKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeyDown);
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
}
</style>

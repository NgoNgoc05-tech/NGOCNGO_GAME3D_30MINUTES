<template>
  <div class="game-viewport">
    <div class="game-frame">
      <canvas ref="canvasRef" class="game-canvas" />

      <StartScreen
        v-if="isOnTitleScreen"
        :save-info="saveInfo"
        :mood-presets="MOOD_PRESETS"
        @new-game="handleNewGame"
        @continue-game="handleContinueGame"
      />

      <MilestoneHud
        v-if="!isOnTitleScreen"
        :stats="perfStats"
        :mood-presets="MOOD_PRESETS"
        :current-mood="currentMood"
        :current-chapter="currentChapter"
        :quests="questState"
        :target-fps="targetFps"
        :is-paused="isPaused"
        :is-pointer-locked="isPointerLocked"
        :is-in-dialogue="Boolean(activeDialogue)"
        :show-debug-hud="showDebugHud"
        :nearby-interactable="nearbyInteractable"
        :interaction-notice="interactionNotice"
        :choice-feedback="choiceFeedback"
        @change-mood="handleMoodChange"
        @toggle-fps="handleToggleFps"
        @toggle-pause="handleTogglePause"
        @lock-pointer="handleLockPointer"
      />

      <DialogueOverlay
        v-if="!isOnTitleScreen && !isPaused && activeDialogue"
        :dialogue="activeDialogue"
        @advance="handleAdvanceDialogue"
        @select-choice="handleSelectChoice"
        @close="handleCloseDialogue"
      />

      <ChapterTransition
        v-if="!isOnTitleScreen && !endingResult"
        :transition="chapterTransition"
        @dismiss="handleDismissTransition"
        @next-chapter="handleNextChapter"
      />

      <EndingScreen
        v-if="!isOnTitleScreen && endingResult"
        :ending="endingResult"
        @new-game="handleNewGame"
        @explore="handleExploreAfterEnding"
      />
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import DialogueOverlay from '../components/dialogue/DialogueOverlay.vue';
import MilestoneHud from '../components/hud/MilestoneHud.vue';
import ChapterTransition from '../components/menus/ChapterTransition.vue';
import EndingScreen from '../components/menus/EndingScreen.vue';
import StartScreen from '../components/menus/StartScreen.vue';
import { GameEngine } from '../engine/GameEngine.js';
import { MOOD_PRESETS, RENDER_CONFIG } from '../engine/constants.js';
import { evaluateEnding } from '../systems/EndingSystem.js';

// Keep GameEngine completely outside Vue reactivity proxies
let engineInstance = null;
let noticeTimerId = null;
let feedbackTimerId = null;
let transitionTimerId = null;

const canvasRef = ref(null);
const currentMood = ref('morningCampus');
const currentChapter = ref(null);
const questState = ref(null);
const chapterTransition = ref(null);
const endingResult = ref(null);
const targetFps = ref(RENDER_CONFIG.targetFps);
const isOnTitleScreen = ref(true);
const isPaused = ref(false);
const isPointerLocked = ref(false);
const showDebugHud = ref(false);
const nearbyInteractable = ref(null);
const interactionNotice = ref(null);
const activeDialogue = ref(null);
const choiceFeedback = ref(null);
const saveInfo = ref({
  hasSave: false,
  savedAt: null,
  currentChapter: null,
  choiceCount: 0,
});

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

function handleNewGame() {
  handleDismissTransition();
  endingResult.value = null;
  interactionNotice.value = null;
  choiceFeedback.value = null;
  nearbyInteractable.value = null;
  if (engineInstance) {
    engineInstance.startNewGame();
  }
}

function handleContinueGame() {
  handleDismissTransition();
  endingResult.value = null;
  interactionNotice.value = null;
  choiceFeedback.value = null;
  nearbyInteractable.value = null;
  if (engineInstance) {
    engineInstance.continueGame();
  }
}

function handleExploreAfterEnding() {
  endingResult.value = null;
  if (engineInstance) {
    engineInstance.dismissEndingScreen();
  }
}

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
    engineInstance.resume(!activeDialogue.value);
  } else {
    engineInstance.pause();
  }
}

function handleLockPointer() {
  if (engineInstance && !isOnTitleScreen.value && !isPaused.value && !activeDialogue.value) {
    engineInstance.requestPointerLock();
  }
}

function handleAdvanceDialogue() {
  if (engineInstance) {
    engineInstance.advanceDialogue();
  }
}

function handleSelectChoice(index) {
  if (engineInstance) {
    engineInstance.selectDialogueChoice(index);
  }
}

function handleCloseDialogue() {
  if (engineInstance) {
    engineInstance.closeDialogue();
  }
}

function handleDismissTransition() {
  if (transitionTimerId !== null) {
    window.clearTimeout(transitionTimerId);
    transitionTimerId = null;
  }
  chapterTransition.value = null;
}

function handleNextChapter() {
  handleDismissTransition();
  interactionNotice.value = null;
  choiceFeedback.value = null;
  nearbyInteractable.value = null;
  if (engineInstance) {
    engineInstance.goToNextChapter();
  }
}

function showChapterTransition(transition) {
  handleDismissTransition();
  chapterTransition.value = transition;
  if (transition && transition.mode === 'intro') {
    transitionTimerId = window.setTimeout(() => {
      chapterTransition.value = null;
      transitionTimerId = null;
    }, 2200);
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

function showChoiceFeedback(feedback) {
  choiceFeedback.value = feedback;
  if (feedbackTimerId !== null) {
    window.clearTimeout(feedbackTimerId);
  }
  feedbackTimerId = window.setTimeout(() => {
    choiceFeedback.value = null;
    feedbackTimerId = null;
  }, 3200);
}

function handleGlobalKeyDown(event) {
  if (event.code === 'F3' && !event.repeat && !isOnTitleScreen.value) {
    event.preventDefault();
    showDebugHud.value = !showDebugHud.value;
  }
}

onMounted(() => {
  if (!canvasRef.value) {
    return;
  }

  window.addEventListener('keydown', handleGlobalKeyDown);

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
    onDialogueChange: (snapshot) => {
      activeDialogue.value = snapshot;
      if (snapshot) {
        interactionNotice.value = null;
      }
    },
    onChoiceFeedback: (feedback) => {
      showChoiceFeedback(feedback);
    },
    onMoodChange: (moodKey) => {
      currentMood.value = moodKey;
    },
    onTitleScreenChange: (onTitle) => {
      isOnTitleScreen.value = onTitle;
    },
    onSaveInfoChange: (info) => {
      saveInfo.value = info;
    },
    onChapterChange: (chapter) => {
      currentChapter.value = chapter;
    },
    onQuestsChange: (snapshot) => {
      questState.value = snapshot;
    },
    onChapterTransition: (transition) => {
      showChapterTransition(transition);
    },
    onEndingReady: (endingInput) => {
      handleDismissTransition();
      endingResult.value = evaluateEnding(endingInput);
    },
  });
  engineInstance.start();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeyDown);
  if (noticeTimerId !== null) {
    window.clearTimeout(noticeTimerId);
    noticeTimerId = null;
  }
  if (feedbackTimerId !== null) {
    window.clearTimeout(feedbackTimerId);
    feedbackTimerId = null;
  }
  if (transitionTimerId !== null) {
    window.clearTimeout(transitionTimerId);
    transitionTimerId = null;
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

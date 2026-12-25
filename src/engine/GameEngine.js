import * as THREE from 'three';
import { DEFAULT_CHAPTER_ID } from '../data/chapters/index.js';
import { InputManager } from '../game/InputManager.js';
import { PlayerController } from '../game/PlayerController.js';
import { ThirdPersonCamera } from '../game/ThirdPersonCamera.js';
import { ChapterManager } from '../systems/ChapterManager.js';
import { DialogueRunner } from '../systems/DialogueRunner.js';
import { SaveManager } from '../systems/SaveManager.js';
import { RENDER_CONFIG } from './constants.js';
import { LightingMood } from './LightingMood.js';
import { LowPolyDemoScene } from './LowPolyDemoScene.js';
import { PerformanceMonitor } from './PerformanceMonitor.js';

const DEFAULT_SPAWN = Object.freeze({ x: 0, y: 0.12, z: 9.0 });
const AUTO_SAVE_INTERVAL_SECONDS = 5.0;

/**
 * Pure JavaScript Three.js GameEngine isolated from Vue Reactivity.
 * Configured for Stylized Low Poly 3D on MSI GF63 (1280x720, pixelRatio <= 1, 30 FPS target, no post-processing).
 */
export class GameEngine {
  constructor(canvas, options = {}) {
    if (!canvas) {
      throw new Error('GameEngine requires a valid HTMLCanvasElement.');
    }

    this.canvas = canvas;
    this.targetFps = options.targetFps || RENDER_CONFIG.targetFps;
    this.currentMood = options.initialMood || 'morningCampus';
    this.isRunning = false;
    this.isPaused = false;
    this.isInDialogue = false;
    this.isOnTitleScreen = true;
    this.isShowingEnding = false;
    this.isDestroyed = false;
    this._activeNpcId = null;
    this._titleOrbitAngle = 0;
    this._autoSaveAccum = 0;

    this._onPauseChange = options.onPauseChange || null;
    this._onPointerLockChange = options.onPointerLockChange || null;
    this._onInteractableChange = options.onInteractableChange || null;
    this._onInteract = options.onInteract || null;
    this._onDialogueChange = options.onDialogueChange || null;
    this._onChoiceFeedback = options.onChoiceFeedback || null;
    this._onMoodChange = options.onMoodChange || null;
    this._onTitleScreenChange = options.onTitleScreenChange || null;
    this._onSaveInfoChange = options.onSaveInfoChange || null;
    this._onChapterChange = options.onChapterChange || null;
    this._onQuestsChange = options.onQuestsChange || null;
    this._onChapterTransition = options.onChapterTransition || null;
    this._onEndingReady = options.onEndingReady || null;
    this._pendingCompletionCheck = false;

    this._rafId = null;
    this._lastRenderMs = 0;

    this.saveManager = new SaveManager();

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: RENDER_CONFIG.antialias,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.shadowMap.enabled = RENDER_CONFIG.shadows;
    if (RENDER_CONFIG.shadows) {
      this.renderer.shadowMap.type = THREE.BasicShadowMap;
    }
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, RENDER_CONFIG.maxPixelRatio));
    this.renderer.setSize(RENDER_CONFIG.width, RENDER_CONFIG.height, false);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      50,
      RENDER_CONFIG.width / RENDER_CONFIG.height,
      0.2,
      165
    );

    this.lightingMood = new LightingMood(this.scene, this.currentMood);
    this.demoScene = new LowPolyDemoScene(this.scene);
    this.demoScene.updateMoodVisuals(this.lightingMood.lampGlow);

    this.dialogueRunner = new DialogueRunner({
      onDialogueChange: (snapshot) => {
        if (!snapshot && this.isInDialogue) {
          this._finishDialogueCleanup();
        }
        if (typeof this._onDialogueChange === 'function') {
          this._onDialogueChange(snapshot);
        }
      },
      onChoiceFeedback: this._onChoiceFeedback,
      onStateChange: () => {
        this.saveProgress();
        if (this.chapterManager) {
          // Update checklist immediately; defer completion transition until dialogue closes
          this.chapterManager.evaluateProgress({ emitCompletion: false });
          this._pendingCompletionCheck = true;
        }
      },
    });

    this.chapterManager = new ChapterManager({
      npcManager: this.demoScene.npcManager,
      dialogueRunner: this.dialogueRunner,
      lightingMood: this.lightingMood,
      onChapterChange: this._onChapterChange,
      onQuestsChange: this._onQuestsChange,
      onChapterTransition: (transition) => {
        if (transition && transition.mode === 'ending_ready') {
          this.isShowingEnding = true;
          this.inputManager.setEnabled(false);
          this.inputManager.exitPointerLock();
          if (typeof this._onEndingReady === 'function') {
            this._onEndingReady(transition.endingInput, transition);
          }
          return;
        }
        if (transition && typeof this._onChapterTransition === 'function') {
          this._onChapterTransition(transition);
        }
      },
    });

    // Load Chapter 1 visually behind the title screen without popping transition overlay
    this.chapterManager.loadChapter(DEFAULT_CHAPTER_ID, {
      immediateMood: true,
      showTransition: false,
      emitCompletion: false,
    });

    this.inputManager = new InputManager(this.canvas, {
      onPointerLockChange: (locked) => {
        if (typeof this._onPointerLockChange === 'function') {
          this._onPointerLockChange(locked);
        }
        if (
          !locked &&
          !this.isPaused &&
          !this.isInDialogue &&
          !this.isOnTitleScreen &&
          !this.isShowingEnding &&
          !this.isDestroyed
        ) {
          this.pause();
        }
      },
      onEscapeKey: () => {
        if (this.isDestroyed || this.isOnTitleScreen || this.isShowingEnding) {
          return;
        }
        if (this.isInDialogue) {
          this.closeDialogue();
          return;
        }
        if (this.isPaused) {
          this.resume(false);
        } else if (!this.inputManager.isPointerLocked) {
          this.pause();
        }
      },
    });
    // Keep input disabled while on the start screen
    this.inputManager.setEnabled(false);

    this.thirdPersonCamera = new ThirdPersonCamera(
      this.camera,
      this.demoScene.collisionWorld
    );
    this.thirdPersonCamera.snapToTarget(this.demoScene.character.root.position);

    this.playerController = new PlayerController(
      this.demoScene.character,
      this.inputManager,
      this.demoScene.collisionWorld,
      this.thirdPersonCamera,
      {
        onInteractableChange: this._onInteractableChange,
        onInteract: (item) => {
          if (item && item.type === 'npc' && item.npcId) {
            this.startDialogue(item.npcId);
          } else if (typeof this._onInteract === 'function') {
            this._onInteract(item);
          }
        },
      }
    );

    this.perfMonitor = new PerformanceMonitor(options.onPerfUpdate, 500);

    this._onResizeBound = this.handleResize.bind(this);
    this._onBeforeUnloadBound = () => {
      this.saveProgress();
    };
    window.addEventListener('resize', this._onResizeBound);
    window.addEventListener('beforeunload', this._onBeforeUnloadBound);
    window.addEventListener('pagehide', this._onBeforeUnloadBound);
    this.handleResize();

    this._emitSaveInfo();
  }

  getSaveInfo() {
    const saved = this.saveManager.load();
    if (!saved) {
      return { hasSave: false, savedAt: null, currentChapter: null, choiceCount: 0 };
    }
    return {
      hasSave: true,
      savedAt: saved.savedAt,
      currentChapter: saved.currentChapter,
      choiceCount: saved.choiceHistory.length,
    };
  }

  _emitSaveInfo() {
    if (typeof this._onSaveInfoChange === 'function') {
      this._onSaveInfoChange(this.getSaveInfo());
    }
  }

  saveProgress() {
    if (this.isDestroyed || this.isOnTitleScreen) {
      return false;
    }

    const pos = this.demoScene.character.root.position;
    const saved = this.saveManager.save({
      chapterId: this.chapterManager.currentChapterId || DEFAULT_CHAPTER_ID,
      currentChapter: this.currentMood,
      playerPosition: { x: pos.x, y: pos.y, z: pos.z },
      facingYaw: this.playerController.facingYaw,
      ...this.dialogueRunner.getSaveState(),
    });
    if (saved) {
      this._emitSaveInfo();
    }
    return saved;
  }

  startNewGame() {
    if (this.isDestroyed) {
      return;
    }

    this.saveManager.clear();
    this.dialogueRunner.resetState();
    this.chapterManager.resetProgress();
    this.isInDialogue = false;
    this.isShowingEnding = false;
    this._activeNpcId = null;
    this._pendingCompletionCheck = false;

    const loaded = this.chapterManager.loadChapter(DEFAULT_CHAPTER_ID, {
      immediateMood: true,
      showTransition: true,
      emitCompletion: false,
    });
    this.currentMood = loaded ? loaded.moodKey : 'morningCampus';
    this.demoScene.updateMoodVisuals(this.lightingMood.lampGlow);
    if (typeof this._onMoodChange === 'function') {
      this._onMoodChange(this.currentMood);
    }

    const spawn = loaded?.chapter?.spawn || DEFAULT_SPAWN;
    const charRoot = this.demoScene.character.root;
    charRoot.position.set(spawn.x, spawn.y, spawn.z);
    charRoot.rotation.y = spawn.facingYaw || 0;
    this.playerController.facingYaw = spawn.facingYaw || 0;
    this.demoScene.character.setAnimState('idle');

    this.thirdPersonCamera.exitDialogueMode();
    this.thirdPersonCamera.yaw = 0;
    this.thirdPersonCamera.pitch = 0.22;
    this.thirdPersonCamera.currentDistance = this.thirdPersonCamera.baseDistance;
    this.thirdPersonCamera.snapToTarget(charRoot.position);

    this.isOnTitleScreen = false;
    this.isPaused = false;
    this._autoSaveAccum = 0;
    this.inputManager.setEnabled(true);

    if (typeof this._onTitleScreenChange === 'function') {
      this._onTitleScreenChange(false);
    }
    if (typeof this._onPauseChange === 'function') {
      this._onPauseChange(false);
    }

    this.saveProgress();
  }

  continueGame() {
    if (this.isDestroyed) {
      return false;
    }

    const saved = this.saveManager.load();
    if (!saved) {
      this.startNewGame();
      return false;
    }

    this.dialogueRunner.restoreState(saved);
    this.chapterManager.resetProgress();
    this.isInDialogue = false;
    this.isShowingEnding = false;
    this._activeNpcId = null;
    this._pendingCompletionCheck = false;

    // Position and mood first so if Chapter 5 is complete and emits ending_ready, state stays consistent
    this.currentMood = saved.currentChapter || 'morningCampus';
    this.lightingMood.setMood(this.currentMood, true);
    this.demoScene.updateMoodVisuals(this.lightingMood.lampGlow);
    if (typeof this._onMoodChange === 'function') {
      this._onMoodChange(this.currentMood);
    }

    const resolved = this.demoScene.collisionWorld.resolvePlayerMovement(
      saved.playerPosition.x,
      saved.playerPosition.z,
      this.playerController.playerRadius
    );
    const charRoot = this.demoScene.character.root;
    charRoot.position.set(resolved.x, resolved.y, resolved.z);
    charRoot.rotation.y = saved.facingYaw;
    this.playerController.facingYaw = saved.facingYaw;
    this.demoScene.character.setAnimState('idle');

    this.thirdPersonCamera.exitDialogueMode();
    this.thirdPersonCamera.yaw = saved.facingYaw;
    this.thirdPersonCamera.pitch = 0.22;
    this.thirdPersonCamera.currentDistance = this.thirdPersonCamera.baseDistance;
    this.thirdPersonCamera.snapToTarget(charRoot.position);

    this.isOnTitleScreen = false;
    this.isPaused = false;
    this._autoSaveAccum = 0;
    this.inputManager.setEnabled(true);

    if (typeof this._onTitleScreenChange === 'function') {
      this._onTitleScreenChange(false);
    }
    if (typeof this._onPauseChange === 'function') {
      this._onPauseChange(false);
    }

    this.chapterManager.loadChapter(saved.chapterId || DEFAULT_CHAPTER_ID, {
      immediateMood: true,
      showTransition: true,
      emitCompletion: false,
      showCompletionIfComplete: true,
    });
    // Preserve saved lighting mood if player changed it with F3
    this.lightingMood.setMood(this.currentMood, true);
    this.demoScene.updateMoodVisuals(this.lightingMood.lampGlow);

    return true;
  }

  start() {
    if (this.isDestroyed || this.isRunning) {
      return;
    }
    this.isRunning = true;
    const now = performance.now();
    this._lastRenderMs = now;
    this.perfMonitor.reset(now);

    const loop = (timestamp) => {
      if (!this.isRunning || this.isDestroyed) {
        return;
      }

      this._rafId = window.requestAnimationFrame(loop);

      if (this.isPaused) {
        this._lastRenderMs = timestamp;
        return;
      }

      const frameIntervalMs = this.targetFps > 0 ? 1000 / this.targetFps : 0;
      if (frameIntervalMs > 0 && timestamp - this._lastRenderMs < frameIntervalMs - 1) {
        return;
      }

      const rawDelta = (timestamp - this._lastRenderMs) / 1000;
      const delta = Math.min(Math.max(rawDelta, 0.001), RENDER_CONFIG.maxDeltaSeconds);
      this._lastRenderMs = timestamp;

      this._update(delta);
      this.renderer.render(this.scene, this.camera);
      this.perfMonitor.recordFrame(timestamp, this.renderer);
    };

    this.renderer.render(this.scene, this.camera);
    this._rafId = window.requestAnimationFrame(loop);
  }

  _update(delta) {
    this.lightingMood.update(delta);
    this.demoScene.updateMoodVisuals(this.lightingMood.lampGlow);

    if (this.isOnTitleScreen) {
      this._titleOrbitAngle += delta * 0.16;
      const offsetX = 2.6 + Math.sin(this._titleOrbitAngle) * 2.2;
      const offsetZ = 12.8 + Math.cos(this._titleOrbitAngle) * 0.9;
      this.camera.position.set(offsetX, 3.1, offsetZ);
      this.camera.lookAt(0, 1.85, -3.5);
      this.demoScene.character.setAnimState('idle');
      this.demoScene.character.update(delta);
      this.demoScene.updateNpcs(delta);
      return;
    }

    if (this.isInDialogue) {
      const npc = this._activeNpcId ? this.demoScene.npcManager.getNpc(this._activeNpcId) : null;
      this.playerController.updateDialogueIdle(delta, npc ? npc.root.position : null);
    } else {
      this.playerController.update(delta);
      this._autoSaveAccum += delta;
      if (this._autoSaveAccum >= AUTO_SAVE_INTERVAL_SECONDS) {
        this._autoSaveAccum = 0;
        this.saveProgress();
      }
    }

    this.demoScene.updateNpcs(delta);
  }

  startDialogue(npcId) {
    if (this.isDestroyed || this.isPaused || this.isInDialogue || this.isOnTitleScreen) {
      return false;
    }
    const npc = this.demoScene.npcManager.getNpc(npcId);
    if (!npc) {
      return false;
    }

    this.isInDialogue = true;
    this._activeNpcId = npcId;
    this.inputManager.setEnabled(false);
    this.inputManager.exitPointerLock();

    this.demoScene.npcManager.setTalkingNpc(npcId);
    this.thirdPersonCamera.enterDialogueMode(
      this.demoScene.character.root.position,
      npc.root.position
    );

    const started = this.dialogueRunner.startDialogue(npcId);
    if (!started) {
      this._finishDialogueCleanup();
      return false;
    }
    return true;
  }

  advanceDialogue() {
    if (!this.isInDialogue) {
      return;
    }
    this.dialogueRunner.advance();
  }

  selectDialogueChoice(index) {
    if (!this.isInDialogue) {
      return;
    }
    this.dialogueRunner.chooseOption(index);
  }

  closeDialogue() {
    if (!this.isInDialogue) {
      return;
    }
    this.dialogueRunner.close();
  }

  goToNextChapter() {
    if (this.isDestroyed || !this.chapterManager) {
      return false;
    }

    const loaded = this.chapterManager.goToNextChapter({
      immediateMood: true,
      showTransition: true,
    });
    if (!loaded) {
      return false;
    }

    this.isInDialogue = false;
    this._activeNpcId = null;
    this._pendingCompletionCheck = false;
    this.currentMood = loaded.moodKey;
    this.demoScene.updateMoodVisuals(this.lightingMood.lampGlow);
    if (typeof this._onMoodChange === 'function') {
      this._onMoodChange(this.currentMood);
    }

    const spawn = loaded.chapter.spawn || DEFAULT_SPAWN;
    const charRoot = this.demoScene.character.root;
    charRoot.position.set(spawn.x, spawn.y, spawn.z);
    charRoot.rotation.y = spawn.facingYaw || 0;
    this.playerController.facingYaw = spawn.facingYaw || 0;
    this.demoScene.character.setAnimState('idle');

    this.thirdPersonCamera.exitDialogueMode();
    this.thirdPersonCamera.yaw = spawn.facingYaw || 0;
    this.thirdPersonCamera.pitch = 0.22;
    this.thirdPersonCamera.currentDistance = this.thirdPersonCamera.baseDistance;
    this.thirdPersonCamera.snapToTarget(charRoot.position);

    this.isPaused = false;
    this.inputManager.setEnabled(true);
    this.saveProgress();
    return true;
  }

  _finishDialogueCleanup() {
    this.isInDialogue = false;
    this._activeNpcId = null;
    this.demoScene.npcManager.setTalkingNpc(null);
    this.thirdPersonCamera.exitDialogueMode();
    if (!this.isPaused && !this.isOnTitleScreen) {
      this.inputManager.setEnabled(true);
    }
    if (this._pendingCompletionCheck && this.chapterManager) {
      this._pendingCompletionCheck = false;
      this.chapterManager.evaluateProgress({ emitCompletion: true });
    }
  }

  dismissEndingScreen() {
    if (this.isDestroyed) {
      return;
    }
    this.isShowingEnding = false;
    if (!this.isPaused && !this.isOnTitleScreen && !this.isInDialogue) {
      this.inputManager.setEnabled(true);
    }
  }

  requestPointerLock() {
    if (
      !this.isDestroyed &&
      !this.isPaused &&
      !this.isInDialogue &&
      !this.isOnTitleScreen &&
      !this.isShowingEnding
    ) {
      this.inputManager.requestPointerLock();
    }
  }

  setMood(moodKey) {
    if (this.isDestroyed) {
      return;
    }
    this.currentMood = moodKey;
    this.lightingMood.setMood(moodKey);
    if (this.isPaused) {
      this.lightingMood.update(0.5);
      this.demoScene.updateMoodVisuals(this.lightingMood.lampGlow);
      this.renderer.render(this.scene, this.camera);
    }
    this.saveProgress();
  }

  setTargetFps(fps) {
    this.targetFps = fps;
    this.perfMonitor.reset(performance.now());
  }

  pause() {
    if (this.isDestroyed || this.isPaused || this.isOnTitleScreen) {
      return;
    }
    this.isPaused = true;
    this.inputManager.setEnabled(false);
    this.inputManager.exitPointerLock();
    this.saveProgress();
    if (typeof this._onPauseChange === 'function') {
      this._onPauseChange(true);
    }
  }

  resume(lockPointer = true) {
    if (this.isDestroyed || this.isOnTitleScreen) {
      return;
    }
    this.isPaused = false;
    if (!this.isInDialogue) {
      this.inputManager.setEnabled(true);
    }
    const now = performance.now();
    this._lastRenderMs = now;
    this.perfMonitor.reset(now);

    if (lockPointer && !this.isInDialogue) {
      this.inputManager.requestPointerLock();
    }
    if (typeof this._onPauseChange === 'function') {
      this._onPauseChange(false);
    }
  }

  handleResize() {
    if (this.isDestroyed) {
      return;
    }
    const safePixelRatio = Math.min(window.devicePixelRatio || 1, RENDER_CONFIG.maxPixelRatio);
    if (this.renderer.getPixelRatio() !== safePixelRatio) {
      this.renderer.setPixelRatio(safePixelRatio);
    }

    if (
      this.canvas.width !== RENDER_CONFIG.width ||
      this.canvas.height !== RENDER_CONFIG.height
    ) {
      this.renderer.setSize(RENDER_CONFIG.width, RENDER_CONFIG.height, false);
    }

    this.camera.aspect = RENDER_CONFIG.width / RENDER_CONFIG.height;
    this.camera.updateProjectionMatrix();

    if (this.isPaused) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  destroy() {
    if (this.isDestroyed) {
      return;
    }

    if (!this.isOnTitleScreen) {
      this.saveProgress();
    }

    this.isDestroyed = true;
    this.isRunning = false;

    if (this._rafId !== null) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    window.removeEventListener('resize', this._onResizeBound);
    window.removeEventListener('beforeunload', this._onBeforeUnloadBound);
    window.removeEventListener('pagehide', this._onBeforeUnloadBound);

    this.chapterManager.dispose();
    this.dialogueRunner.dispose();
    this.inputManager.dispose();
    this.demoScene.dispose();
    this.lightingMood.dispose();
    this.scene.clear();

    this.renderer.dispose();
    this.canvas = null;
  }
}

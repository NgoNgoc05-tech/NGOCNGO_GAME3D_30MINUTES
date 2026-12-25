import * as THREE from 'three';
import { InputManager } from '../game/InputManager.js';
import { PlayerController } from '../game/PlayerController.js';
import { ThirdPersonCamera } from '../game/ThirdPersonCamera.js';
import { DialogueRunner } from '../systems/DialogueRunner.js';
import { RENDER_CONFIG } from './constants.js';
import { LightingMood } from './LightingMood.js';
import { LowPolyDemoScene } from './LowPolyDemoScene.js';
import { PerformanceMonitor } from './PerformanceMonitor.js';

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
    this.isRunning = false;
    this.isPaused = false;
    this.isInDialogue = false;
    this.isDestroyed = false;
    this._activeNpcId = null;

    this._onPauseChange = options.onPauseChange || null;
    this._onPointerLockChange = options.onPointerLockChange || null;
    this._onInteractableChange = options.onInteractableChange || null;
    this._onInteract = options.onInteract || null;
    this._onDialogueChange = options.onDialogueChange || null;
    this._onChoiceFeedback = options.onChoiceFeedback || null;

    this._rafId = null;
    this._lastRenderMs = 0;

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

    this.lightingMood = new LightingMood(this.scene, options.initialMood || 'morningCampus');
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
    });

    this.inputManager = new InputManager(this.canvas, {
      onPointerLockChange: (locked) => {
        if (typeof this._onPointerLockChange === 'function') {
          this._onPointerLockChange(locked);
        }
        // Only auto-pause on unlock when exploring (not when entering dialogue)
        if (!locked && !this.isPaused && !this.isInDialogue && !this.isDestroyed) {
          this.pause();
        }
      },
      onEscapeKey: () => {
        if (this.isDestroyed) {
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
    window.addEventListener('resize', this._onResizeBound);
    this.handleResize();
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

    if (this.isInDialogue) {
      const npc = this._activeNpcId ? this.demoScene.npcManager.getNpc(this._activeNpcId) : null;
      this.playerController.updateDialogueIdle(delta, npc ? npc.root.position : null);
    } else {
      this.playerController.update(delta);
    }

    this.demoScene.updateNpcs(delta);
  }

  startDialogue(npcId) {
    if (this.isDestroyed || this.isPaused || this.isInDialogue) {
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

  _finishDialogueCleanup() {
    this.isInDialogue = false;
    this._activeNpcId = null;
    this.demoScene.npcManager.setTalkingNpc(null);
    this.thirdPersonCamera.exitDialogueMode();
    if (!this.isPaused) {
      this.inputManager.setEnabled(true);
    }
  }

  requestPointerLock() {
    if (!this.isDestroyed && !this.isPaused && !this.isInDialogue) {
      this.inputManager.requestPointerLock();
    }
  }

  setMood(moodKey) {
    if (this.isDestroyed) {
      return;
    }
    this.lightingMood.setMood(moodKey);
    if (this.isPaused) {
      this.lightingMood.update(0.5);
      this.demoScene.updateMoodVisuals(this.lightingMood.lampGlow);
      this.renderer.render(this.scene, this.camera);
    }
  }

  setTargetFps(fps) {
    this.targetFps = fps;
    this.perfMonitor.reset(performance.now());
  }

  pause() {
    if (this.isDestroyed || this.isPaused) {
      return;
    }
    this.isPaused = true;
    this.inputManager.setEnabled(false);
    this.inputManager.exitPointerLock();
    if (typeof this._onPauseChange === 'function') {
      this._onPauseChange(true);
    }
  }

  resume(lockPointer = true) {
    if (this.isDestroyed) {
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
    this.isDestroyed = true;
    this.isRunning = false;

    if (this._rafId !== null) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    window.removeEventListener('resize', this._onResizeBound);

    this.dialogueRunner.dispose();
    this.inputManager.dispose();
    this.demoScene.dispose();
    this.lightingMood.dispose();
    this.scene.clear();

    this.renderer.dispose();
    this.canvas = null;
  }
}

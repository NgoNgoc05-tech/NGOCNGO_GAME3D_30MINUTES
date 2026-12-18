import * as THREE from 'three';
import { RENDER_CONFIG } from './constants.js';
import { LightingMood } from './LightingMood.js';
import { LowPolyDemoScene } from './LowPolyDemoScene.js';
import { PerformanceMonitor } from './PerformanceMonitor.js';

/**
 * Pure JavaScript Three.js GameEngine isolated from Vue Reactivity.
 * Configured for Low Poly 3D on MSI GF63 (1280x720, pixelRatio <= 1, 30 FPS target, no post-processing).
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
    this.isDestroyed = false;

    this._rafId = null;
    this._lastTickMs = 0;
    this._lastRenderMs = 0;
    this._cameraAngle = 0;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: RENDER_CONFIG.antialias,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.shadowMap.enabled = RENDER_CONFIG.shadows;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, RENDER_CONFIG.maxPixelRatio));
    this.renderer.setSize(RENDER_CONFIG.width, RENDER_CONFIG.height, false);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      52,
      RENDER_CONFIG.width / RENDER_CONFIG.height,
      0.2,
      140
    );
    this.camera.position.set(1.4, 2.6, 9.6);
    this.camera.lookAt(0, 1.35, 3);

    this.lightingMood = new LightingMood(this.scene, options.initialMood || 'morningCampus');
    this.demoScene = new LowPolyDemoScene(this.scene);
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
    this._lastTickMs = now;
    this._lastRenderMs = now;
    this.perfMonitor.reset(now);

    const loop = (timestamp) => {
      if (!this.isRunning || this.isDestroyed) {
        return;
      }

      this._rafId = window.requestAnimationFrame(loop);

      if (this.isPaused) {
        this._lastTickMs = timestamp;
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
      this._lastTickMs = timestamp;

      this._update(delta);
      this.renderer.render(this.scene, this.camera);
      this.perfMonitor.recordFrame(timestamp, this.renderer);
    };

    // Render one initial frame immediately
    this.renderer.render(this.scene, this.camera);
    this._rafId = window.requestAnimationFrame(loop);
  }

  _update(delta) {
    this.lightingMood.update(delta);
    this.demoScene.update(delta);

    // Gentle showcase sway over-the-shoulder until Milestone 2 adds ThirdPersonCamera
    this._cameraAngle += delta * 0.22;
    const offsetX = 1.2 + Math.sin(this._cameraAngle) * 0.9;
    const offsetZ = 9.4 + Math.cos(this._cameraAngle) * 0.45;
    this.camera.position.set(offsetX, 2.45, offsetZ);
    this.camera.lookAt(0, 1.4, 2.5);
  }

  setMood(moodKey) {
    if (this.isDestroyed) {
      return;
    }
    this.lightingMood.setMood(moodKey);
    if (this.isPaused) {
      this.lightingMood.update(0.5);
      this.renderer.render(this.scene, this.camera);
    }
  }

  setTargetFps(fps) {
    this.targetFps = fps;
    this.perfMonitor.reset(performance.now());
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    if (this.isDestroyed) {
      return;
    }
    this.isPaused = false;
    const now = performance.now();
    this._lastTickMs = now;
    this._lastRenderMs = now;
    this.perfMonitor.reset(now);
  }

  handleResize() {
    if (this.isDestroyed) {
      return;
    }
    // Enforce pixelRatio <= 1 and internal resolution strictly at 1280x720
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

    this.demoScene.dispose();
    this.lightingMood.dispose();
    this.scene.clear();

    this.renderer.dispose();
    this.canvas = null;
  }
}

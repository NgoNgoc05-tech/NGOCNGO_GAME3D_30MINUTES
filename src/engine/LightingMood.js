import * as THREE from 'three';
import { MOOD_PRESETS } from './constants.js';

/**
 * Lightweight atmosphere and lighting controller using only 2 lights and Fog.
 * Avoids heavy post-processing shaders for MSI GF63 performance.
 */
export class LightingMood {
  constructor(scene, initialMood = 'morningCampus') {
    this.scene = scene;
    this.currentMoodKey = MOOD_PRESETS[initialMood] ? initialMood : 'morningCampus';

    const preset = MOOD_PRESETS[this.currentMoodKey];

    this.bgColor = new THREE.Color(preset.backgroundColor);
    this.targetBgColor = new THREE.Color(preset.backgroundColor);

    this.fog = new THREE.Fog(preset.fogColor, preset.fogNear, preset.fogFar);
    this.targetFogColor = new THREE.Color(preset.fogColor);
    this.targetFogNear = preset.fogNear;
    this.targetFogFar = preset.fogFar;

    this.scene.background = this.bgColor;
    this.scene.fog = this.fog;

    this.hemiLight = new THREE.HemisphereLight(
      preset.hemiSkyColor,
      preset.hemiGroundColor,
      preset.hemiIntensity
    );
    this.targetHemiSky = new THREE.Color(preset.hemiSkyColor);
    this.targetHemiGround = new THREE.Color(preset.hemiGroundColor);
    this.targetHemiIntensity = preset.hemiIntensity;

    this.dirLight = new THREE.DirectionalLight(preset.dirColor, preset.dirIntensity);
    this.dirLight.position.set(18, 28, 14);
    this.dirLight.castShadow = false;
    this.targetDirColor = new THREE.Color(preset.dirColor);
    this.targetDirIntensity = preset.dirIntensity;

    this.scene.add(this.hemiLight);
    this.scene.add(this.dirLight);
    this._isTransitioning = false;
  }

  setMood(moodKey) {
    const preset = MOOD_PRESETS[moodKey];
    if (!preset) {
      return;
    }
    this.currentMoodKey = moodKey;
    this.targetBgColor.setHex(preset.backgroundColor);
    this.targetFogColor.setHex(preset.fogColor);
    this.targetFogNear = preset.fogNear;
    this.targetFogFar = preset.fogFar;
    this.targetHemiSky.setHex(preset.hemiSkyColor);
    this.targetHemiGround.setHex(preset.hemiGroundColor);
    this.targetHemiIntensity = preset.hemiIntensity;
    this.targetDirColor.setHex(preset.dirColor);
    this.targetDirIntensity = preset.dirIntensity;
    this._isTransitioning = true;
  }

  update(delta) {
    if (!this._isTransitioning) {
      return;
    }

    const alpha = Math.min(1, delta * 3.0);

    this.bgColor.lerp(this.targetBgColor, alpha);
    this.fog.color.lerp(this.targetFogColor, alpha);
    this.fog.near += (this.targetFogNear - this.fog.near) * alpha;
    this.fog.far += (this.targetFogFar - this.fog.far) * alpha;

    this.hemiLight.color.lerp(this.targetHemiSky, alpha);
    this.hemiLight.groundColor.lerp(this.targetHemiGround, alpha);
    this.hemiLight.intensity += (this.targetHemiIntensity - this.hemiLight.intensity) * alpha;

    this.dirLight.color.lerp(this.targetDirColor, alpha);
    this.dirLight.intensity += (this.targetDirIntensity - this.dirLight.intensity) * alpha;

    const bgDiff =
      Math.abs(this.bgColor.r - this.targetBgColor.r) +
      Math.abs(this.bgColor.g - this.targetBgColor.g) +
      Math.abs(this.bgColor.b - this.targetBgColor.b);

    if (bgDiff < 0.002 && Math.abs(this.fog.far - this.targetFogFar) < 0.05) {
      this._isTransitioning = false;
    }
  }

  dispose() {
    this.scene.remove(this.hemiLight);
    this.scene.remove(this.dirLight);
    this.hemiLight.dispose();
    this.dirLight.dispose();
    this.scene.fog = null;
    this.scene.background = null;
  }
}

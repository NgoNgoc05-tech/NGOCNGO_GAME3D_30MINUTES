import * as THREE from 'three';
import { MOOD_PRESETS, RENDER_CONFIG } from './constants.js';

/**
 * Lightweight atmosphere, gradient Sky Dome, 2-light setup, and Fog controller.
 * Keeps draw calls and GPU shader cost minimal for MSI GF63 performance.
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

    // Stylized gradient Sky Dome (1 draw call, vertex colors, no shader pass)
    this.skyHorizonColor = new THREE.Color(preset.skyHorizonColor);
    this.targetSkyHorizon = new THREE.Color(preset.skyHorizonColor);
    this.skyZenithColor = new THREE.Color(preset.skyZenithColor);
    this.targetSkyZenith = new THREE.Color(preset.skyZenithColor);
    this.skyDome = this._createSkyDome();
    this._updateSkyColors();
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight(
      preset.hemiSkyColor,
      preset.hemiGroundColor,
      preset.hemiIntensity
    );
    this.targetHemiSky = new THREE.Color(preset.hemiSkyColor);
    this.targetHemiGround = new THREE.Color(preset.hemiGroundColor);
    this.targetHemiIntensity = preset.hemiIntensity;

    this.dirLight = new THREE.DirectionalLight(preset.dirColor, preset.dirIntensity);
    this.dirLight.position.set(22, 32, 18);
    this.dirLight.castShadow = RENDER_CONFIG.shadows;
    if (RENDER_CONFIG.shadows) {
      this.dirLight.shadow.mapSize.set(RENDER_CONFIG.shadowMapSize, RENDER_CONFIG.shadowMapSize);
      this.dirLight.shadow.camera.near = 6;
      this.dirLight.shadow.camera.far = 78;
      const d = 26;
      this.dirLight.shadow.camera.left = -d;
      this.dirLight.shadow.camera.right = d;
      this.dirLight.shadow.camera.top = d;
      this.dirLight.shadow.camera.bottom = -d;
      this.dirLight.shadow.bias = -0.0012;
      this.dirLight.shadow.normalBias = 0.025;
    }

    this.targetDirColor = new THREE.Color(preset.dirColor);
    this.targetDirIntensity = preset.dirIntensity;

    this.lampGlow = preset.lampGlow;
    this.targetLampGlow = preset.lampGlow;

    this.scene.add(this.hemiLight);
    this.scene.add(this.dirLight);
    this._isTransitioning = false;
  }

  _createSkyDome() {
    const geo = new THREE.SphereGeometry(125, 18, 12);
    const posAttr = geo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'StylizedSkyDome';
    mesh.renderOrder = -1;
    return mesh;
  }

  _updateSkyColors() {
    const posAttr = this.skyDome.geometry.attributes.position;
    const colorAttr = this.skyDome.geometry.attributes.color;
    const tempColor = new THREE.Color();

    for (let i = 0; i < posAttr.count; i += 1) {
      const y = posAttr.getY(i);
      const t = THREE.MathUtils.clamp((y + 10) / 110, 0, 1);
      const eased = Math.pow(t, 0.72);
      tempColor.copy(this.skyHorizonColor).lerp(this.skyZenithColor, eased);
      colorAttr.setXYZ(i, tempColor.r, tempColor.g, tempColor.b);
    }

    colorAttr.needsUpdate = true;
  }

  setMood(moodKey, immediate = false) {
    const preset = MOOD_PRESETS[moodKey];
    if (!preset) {
      return;
    }
    this.currentMoodKey = moodKey;
    this.targetBgColor.setHex(preset.backgroundColor);
    this.targetSkyHorizon.setHex(preset.skyHorizonColor);
    this.targetSkyZenith.setHex(preset.skyZenithColor);
    this.targetFogColor.setHex(preset.fogColor);
    this.targetFogNear = preset.fogNear;
    this.targetFogFar = preset.fogFar;
    this.targetHemiSky.setHex(preset.hemiSkyColor);
    this.targetHemiGround.setHex(preset.hemiGroundColor);
    this.targetHemiIntensity = preset.hemiIntensity;
    this.targetDirColor.setHex(preset.dirColor);
    this.targetDirIntensity = preset.dirIntensity;
    this.targetLampGlow = preset.lampGlow;

    if (immediate) {
      this.bgColor.copy(this.targetBgColor);
      this.skyHorizonColor.copy(this.targetSkyHorizon);
      this.skyZenithColor.copy(this.targetSkyZenith);
      this._updateSkyColors();
      this.fog.color.copy(this.targetFogColor);
      this.fog.near = this.targetFogNear;
      this.fog.far = this.targetFogFar;
      this.hemiLight.color.copy(this.targetHemiSky);
      this.hemiLight.groundColor.copy(this.targetHemiGround);
      this.hemiLight.intensity = this.targetHemiIntensity;
      this.dirLight.color.copy(this.targetDirColor);
      this.dirLight.intensity = this.targetDirIntensity;
      this.lampGlow = this.targetLampGlow;
      this._isTransitioning = false;
      return;
    }

    this._isTransitioning = true;
  }

  update(delta) {
    if (!this._isTransitioning) {
      return;
    }

    const alpha = Math.min(1, delta * 3.2);

    this.bgColor.lerp(this.targetBgColor, alpha);
    this.skyHorizonColor.lerp(this.targetSkyHorizon, alpha);
    this.skyZenithColor.lerp(this.targetSkyZenith, alpha);
    this._updateSkyColors();

    this.fog.color.lerp(this.targetFogColor, alpha);
    this.fog.near += (this.targetFogNear - this.fog.near) * alpha;
    this.fog.far += (this.targetFogFar - this.fog.far) * alpha;

    this.hemiLight.color.lerp(this.targetHemiSky, alpha);
    this.hemiLight.groundColor.lerp(this.targetHemiGround, alpha);
    this.hemiLight.intensity += (this.targetHemiIntensity - this.hemiLight.intensity) * alpha;

    this.dirLight.color.lerp(this.targetDirColor, alpha);
    this.dirLight.intensity += (this.targetDirIntensity - this.dirLight.intensity) * alpha;
    this.lampGlow += (this.targetLampGlow - this.lampGlow) * alpha;

    const skyDiff =
      Math.abs(this.skyHorizonColor.r - this.targetSkyHorizon.r) +
      Math.abs(this.skyHorizonColor.g - this.targetSkyHorizon.g) +
      Math.abs(this.skyHorizonColor.b - this.targetSkyHorizon.b);

    if (
      skyDiff < 0.002 &&
      Math.abs(this.fog.far - this.targetFogFar) < 0.05 &&
      Math.abs(this.lampGlow - this.targetLampGlow) < 0.005
    ) {
      this._isTransitioning = false;
    }
  }

  dispose() {
    this.scene.remove(this.skyDome);
    this.skyDome.geometry.dispose();
    this.skyDome.material.dispose();

    this.scene.remove(this.hemiLight);
    this.scene.remove(this.dirLight);
    this.hemiLight.dispose();
    this.dirLight.dispose();
    this.scene.fog = null;
    this.scene.background = null;
  }
}

import * as THREE from 'three';
import { disposeObject3D } from '../ResourceDisposer.js';
import { createRadialDiscTexture, mergePartList, preparePart } from './geometryHelpers.js';

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Creates a compact floating nameplate texture (256x64) drawn onto a Sprite
 * so NPCs are clearly identifiable without per-frame DOM projection overhead.
 */
function createNameplateTexture(name, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 256, 64);

  // Rounded dark pill background
  const x = 16;
  const y = 10;
  const w = 224;
  const h = 44;
  const r = 22;
  ctx.fillStyle = 'rgba(15, 22, 33, 0.82)';
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Accent dot
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(44, 32, 7, 0, Math.PI * 2);
  ctx.fill();

  // Name text
  ctx.fillStyle = '#faf6ee';
  ctx.font = 'bold 24px Segoe UI, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(name, 62, 33);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Stylized Low Poly NPC built with the same proportion language as Minh.
 * Supports distinct hairstyles, accessories, idle/talk gestures, and smooth look-at.
 */
export class NPCCharacter {
  constructor(parentGroup, config) {
    this.id = config.id;
    this.name = config.name;
    this.role = config.role;
    this.accentColor = config.accentColor || '#e7b96b';
    this.homeYaw = config.facingYaw ?? 0;
    this.currentYaw = this.homeYaw;

    this.root = new THREE.Group();
    this.root.name = `NPC_${this.id}`;
    const spawn = config.spawn || { x: 0, y: 0.14, z: 0 };
    this.root.position.set(spawn.x, spawn.y, spawn.z);
    this.root.rotation.y = this.currentYaw;

    this.upperBody = new THREE.Group();
    this.headGroup = new THREE.Group();
    this.leftArm = new THREE.Group();
    this.rightArm = new THREE.Group();
    this.nameSprite = null;

    this.isTalking = false;
    this._time = Math.random() * 5;
    this._talkBlend = 0;

    this._buildMesh(config.appearance || {});
    this._buildNameplate();
    parentGroup.add(this.root);
  }

  _buildMesh(look) {
    const skinMat = new THREE.MeshLambertMaterial({ color: look.skinColor ?? 0xf1c29b, flatShading: true });
    const hairMat = new THREE.MeshLambertMaterial({ color: look.hairColor ?? 0x221d1a, flatShading: true });
    const outerMat = new THREE.MeshLambertMaterial({ color: look.outerColor ?? 0x4c6f91 });
    const innerMat = new THREE.MeshLambertMaterial({ color: look.innerColor ?? 0xf2f0eb });
    const pantsMat = new THREE.MeshLambertMaterial({ color: look.pantsColor ?? 0x2f3640 });
    const shoeMat = new THREE.MeshLambertMaterial({ color: look.shoeColor ?? 0xe2e6ec });

    // Static lower body (merged per material for low draw calls)
    const pantsGeo = mergePartList([
      preparePart(new THREE.BoxGeometry(0.4, 0.16, 0.24), { x: 0, y: 0.84, z: 0 }),
      preparePart(new THREE.CylinderGeometry(0.092, 0.078, 0.68, 7), { x: -0.105, y: 0.46, z: 0 }),
      preparePart(new THREE.CylinderGeometry(0.092, 0.078, 0.68, 7), { x: 0.105, y: 0.46, z: 0 }),
    ]);
    const pantsMesh = new THREE.Mesh(pantsGeo, pantsMat);
    pantsMesh.castShadow = true;
    this.root.add(pantsMesh);

    const shoesMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.BoxGeometry(0.135, 0.11, 0.25), { x: -0.105, y: 0.055, z: -0.04 }),
        preparePart(new THREE.BoxGeometry(0.135, 0.11, 0.25), { x: 0.105, y: 0.055, z: -0.04 }),
      ]),
      shoeMat
    );
    shoesMesh.castShadow = true;
    this.root.add(shoesMesh);

    // Upper body pivot
    this.upperBody.position.set(0, 0.9, 0);

    const innerMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.BoxGeometry(0.38, 0.48, 0.23), { x: 0, y: 0.24, z: 0 }),
        preparePart(new THREE.CylinderGeometry(0.068, 0.076, 0.12, 7), { x: 0, y: 0.52, z: 0 }),
      ]),
      innerMat
    );
    innerMesh.castShadow = true;
    this.upperBody.add(innerMesh);

    const outerMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.BoxGeometry(0.42, 0.49, 0.14), { x: 0, y: 0.245, z: 0.062 }),
        preparePart(new THREE.BoxGeometry(0.135, 0.48, 0.13), { x: -0.145, y: 0.24, z: -0.062 }),
        preparePart(new THREE.BoxGeometry(0.135, 0.48, 0.13), { x: 0.145, y: 0.24, z: -0.062 }),
        preparePart(new THREE.BoxGeometry(0.46, 0.1, 0.25), { x: 0, y: 0.44, z: 0 }),
      ]),
      outerMat
    );
    outerMesh.castShadow = true;
    this.upperBody.add(outerMesh);

    this._buildArm(this.leftArm, -0.27, outerMat, skinMat, look.accessory === 'notebook');
    this._buildArm(this.rightArm, 0.27, outerMat, skinMat, false);
    this.upperBody.add(this.leftArm, this.rightArm);

    // Head
    this.headGroup.position.set(0, 0.56, 0);
    const headMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.IcosahedronGeometry(0.168, 1), {
          x: 0,
          y: 0.14,
          z: 0,
          sx: 0.94,
          sy: 1.06,
          sz: 0.95,
        }),
        preparePart(new THREE.BoxGeometry(0.038, 0.065, 0.048), { x: -0.155, y: 0.14, z: 0.01 }),
        preparePart(new THREE.BoxGeometry(0.038, 0.065, 0.048), { x: 0.155, y: 0.14, z: 0.01 }),
      ]),
      skinMat
    );
    headMesh.castShadow = true;
    this.headGroup.add(headMesh);

    // Hairstyle variations
    const hairParts = [
      preparePart(new THREE.IcosahedronGeometry(0.175, 1), {
        x: 0,
        y: 0.18,
        z: 0.018,
        sx: 0.98,
        sy: 0.95,
        sz: 1.0,
      }),
    ];
    if (look.hairStyle === 'spiky') {
      hairParts.push(
        preparePart(new THREE.ConeGeometry(0.1, 0.16, 5), { x: 0, y: 0.31, z: -0.06, rx: -0.5 }),
        preparePart(new THREE.ConeGeometry(0.085, 0.13, 5), { x: -0.07, y: 0.28, z: -0.09, rx: -0.9, rz: 0.3 }),
        preparePart(new THREE.ConeGeometry(0.085, 0.13, 5), { x: 0.07, y: 0.28, z: -0.09, rx: -0.9, rz: -0.3 })
      );
    } else if (look.hairStyle === 'long') {
      hairParts.push(
        preparePart(new THREE.BoxGeometry(0.32, 0.34, 0.13), { x: 0, y: 0.06, z: 0.11 }),
        preparePart(new THREE.BoxGeometry(0.08, 0.28, 0.12), { x: -0.14, y: 0.08, z: 0.0 }),
        preparePart(new THREE.BoxGeometry(0.08, 0.28, 0.12), { x: 0.14, y: 0.08, z: 0.0 })
      );
    } else if (look.hairStyle === 'bun') {
      hairParts.push(
        preparePart(new THREE.IcosahedronGeometry(0.095, 1), { x: 0, y: 0.16, z: 0.19 }),
        preparePart(new THREE.BoxGeometry(0.28, 0.13, 0.12), { x: 0, y: 0.16, z: 0.1 })
      );
    }
    const hairMesh = new THREE.Mesh(mergePartList(hairParts), hairMat);
    hairMesh.castShadow = true;
    this.headGroup.add(hairMesh);

    // Eyes facing -Z
    const eyesMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.BoxGeometry(0.032, 0.034, 0.02), { x: -0.055, y: 0.145, z: -0.152 }),
        preparePart(new THREE.BoxGeometry(0.032, 0.034, 0.02), { x: 0.055, y: 0.145, z: -0.152 }),
      ]),
      hairMat
    );
    this.headGroup.add(eyesMesh);

    // Subtle glasses for advisor Co Huong
    if (look.accessory === 'glasses') {
      const glassFrameMat = new THREE.MeshLambertMaterial({ color: 0x3a2f2f });
      const glasses = new THREE.Mesh(
        mergePartList([
          preparePart(new THREE.BoxGeometry(0.068, 0.048, 0.015), { x: -0.055, y: 0.148, z: -0.165 }),
          preparePart(new THREE.BoxGeometry(0.068, 0.048, 0.015), { x: 0.055, y: 0.148, z: -0.165 }),
          preparePart(new THREE.BoxGeometry(0.04, 0.012, 0.015), { x: 0, y: 0.152, z: -0.165 }),
        ]),
        glassFrameMat
      );
      this.headGroup.add(glasses);
    }

    this.upperBody.add(this.headGroup);
    this.root.add(this.upperBody);

    // Lightweight blob shadow under shoes
    const shadowTex = createRadialDiscTexture('rgba(0, 0, 0, 0.42)', 'rgba(0, 0, 0, 0.16)');
    const blobShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 1.02),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    blobShadow.rotation.x = -Math.PI / 2;
    blobShadow.position.y = 0.02;
    this.root.add(blobShadow);
  }

  _buildArm(armGroup, shoulderX, sleeveMat, skinMat, holdNotebook) {
    armGroup.position.set(shoulderX, 0.44, 0);
    armGroup.rotation.z = shoulderX < 0 ? 0.08 : -0.08;

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.056, 0.24, 6),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    sleeve.castShadow = true;

    const forearm = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.CylinderGeometry(0.052, 0.044, 0.24, 6), { x: 0, y: -0.34, z: 0 }),
        preparePart(new THREE.BoxGeometry(0.078, 0.095, 0.085), { x: 0, y: -0.49, z: -0.01 }),
      ]),
      skinMat
    );
    forearm.castShadow = true;

    armGroup.add(sleeve, forearm);

    if (holdNotebook) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.24, 0.18),
        new THREE.MeshLambertMaterial({ color: 0xe8b96a })
      );
      book.position.set(-0.04, -0.46, -0.08);
      book.castShadow = true;
      armGroup.add(book);
    }
  }

  _buildNameplate() {
    const tex = createNameplateTexture(this.name, this.accentColor);
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    });
    this.nameSprite = new THREE.Sprite(mat);
    this.nameSprite.position.set(0, 2.15, 0);
    this.nameSprite.scale.set(1.45, 0.36, 1);
    this.root.add(this.nameSprite);
  }

  setTalking(talking) {
    this.isTalking = talking;
    if (this.nameSprite) {
      this.nameSprite.visible = !talking;
    }
  }

  update(delta, playerPos) {
    this._time += delta;

    // Smooth look-at Minh when player is nearby or conversing
    let targetYaw = this.homeYaw;
    if (playerPos) {
      const dx = playerPos.x - this.root.position.x;
      const dz = playerPos.z - this.root.position.z;
      const distSq = dx * dx + dz * dz;
      if (this.isTalking || distSq <= 6.2 * 6.2) {
        targetYaw = Math.atan2(-dx, -dz);
      }
    }

    const diff = normalizeAngle(targetYaw - this.currentYaw);
    this.currentYaw = normalizeAngle(this.currentYaw + diff * (1 - Math.exp(-5.5 * delta)));
    this.root.rotation.y = this.currentYaw;

    // Gentle idle breathing + animated talking gestures
    const breath = Math.sin(this._time * 2.0);
    this.upperBody.position.y = 0.9 + breath * 0.012;

    const talkAlpha = 1 - Math.exp(-9 * delta);
    this._talkBlend += ((this.isTalking ? 1 : 0) - this._talkBlend) * talkAlpha;

    const talkWave = Math.sin(this._time * 6.2);
    this.rightArm.rotation.x = THREE.MathUtils.lerp(
      Math.sin(this._time * 1.3) * 0.03,
      0.48 + talkWave * 0.22,
      this._talkBlend
    );
    this.leftArm.rotation.x = THREE.MathUtils.lerp(
      -Math.sin(this._time * 1.3) * 0.03,
      0.24 - talkWave * 0.14,
      this._talkBlend
    );
    this.headGroup.rotation.x =
      breath * 0.02 + Math.sin(this._time * 4.5) * 0.04 * this._talkBlend;
    this.headGroup.rotation.y =
      Math.sin(this._time * 0.65) * 0.08 * (1 - this._talkBlend);

    // Subtle bob on nameplate
    if (this.nameSprite && this.nameSprite.visible) {
      this.nameSprite.position.y = 2.15 + Math.sin(this._time * 2.2) * 0.04;
    }
  }

  dispose() {
    disposeObject3D(this.root);
    this.nameSprite = null;
  }
}

import * as THREE from 'three';
import { disposeObject3D } from '../ResourceDisposer.js';
import { createRadialDiscTexture, mergePartList, preparePart } from './geometryHelpers.js';

/**
 * Stylized Low Poly university freshman character (Minh).
 * Articulated hips, shoulders, torso, and head with smooth procedural
 * Idle / Walk / Run / Interact animation blending.
 */
export class StudentCharacter {
  constructor(parentGroup, position = { x: 0, y: 0.12, z: 7.5 }) {
    this.root = new THREE.Group();
    this.root.name = 'MinhStudentCharacter';
    this.root.position.set(position.x, position.y, position.z);

    this.pelvisGroup = new THREE.Group();
    this.upperBody = new THREE.Group();
    this.headGroup = new THREE.Group();
    this.leftArm = new THREE.Group();
    this.rightArm = new THREE.Group();
    this.leftLeg = new THREE.Group();
    this.rightLeg = new THREE.Group();

    this.animState = 'idle';
    this._idleTime = 0;
    this._stridePhase = 0;
    this._interactTimer = 0;
    this._moveBlend = 0;
    this._runBlend = 0;

    this._buildCharacter();
    parentGroup.add(this.root);
  }

  _buildCharacter() {
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xf1c29b, flatShading: true });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x1e242e, flatShading: true });
    const jacketMat = new THREE.MeshLambertMaterial({ color: 0x2d6aa8 });
    const shirtMat = new THREE.MeshLambertMaterial({ color: 0xf2f4f7 });
    const pantsMat = new THREE.MeshLambertMaterial({ color: 0x2c3645 });
    const shoeMat = new THREE.MeshLambertMaterial({ color: 0xe6eaf0 });
    const packMat = new THREE.MeshLambertMaterial({ color: 0x3b4859 });
    const packAccentMat = new THREE.MeshLambertMaterial({ color: 0xd97c43 });

    // Articulated Left & Right Legs pivoted at hip height (y = 0.82)
    this._buildLeg(this.leftLeg, -0.11, pantsMat, shoeMat);
    this._buildLeg(this.rightLeg, 0.11, pantsMat, shoeMat);

    // Pelvis / hips block
    const hipsMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.16, 0.24),
      pantsMat
    );
    hipsMesh.position.y = 0.84;
    hipsMesh.castShadow = true;

    this.pelvisGroup.add(this.leftLeg, this.rightLeg, hipsMesh);
    this.root.add(this.pelvisGroup);

    // Upper body pivot at waist (y = 0.90)
    this.upperBody.position.set(0, 0.9, 0);

    const shirtMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.BoxGeometry(0.4, 0.48, 0.24), { x: 0, y: 0.24, z: 0 }),
        preparePart(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 7), { x: 0, y: 0.52, z: 0 }),
      ]),
      shirtMat
    );
    shirtMesh.castShadow = true;
    this.upperBody.add(shirtMesh);

    const jacketMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.BoxGeometry(0.44, 0.49, 0.14), { x: 0, y: 0.245, z: 0.065 }),
        preparePart(new THREE.BoxGeometry(0.14, 0.48, 0.14), { x: -0.15, y: 0.24, z: -0.065 }),
        preparePart(new THREE.BoxGeometry(0.14, 0.48, 0.14), { x: 0.15, y: 0.24, z: -0.065 }),
        preparePart(new THREE.BoxGeometry(0.48, 0.1, 0.26), { x: 0, y: 0.44, z: 0 }),
      ]),
      jacketMat
    );
    jacketMesh.castShadow = true;
    this.upperBody.add(jacketMesh);

    const packMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.BoxGeometry(0.36, 0.44, 0.18), { x: 0, y: 0.25, z: 0.21 }),
        preparePart(new THREE.BoxGeometry(0.32, 0.12, 0.16), { x: 0, y: 0.48, z: 0.2 }),
        preparePart(new THREE.BoxGeometry(0.06, 0.44, 0.28), { x: -0.12, y: 0.27, z: 0.03 }),
        preparePart(new THREE.BoxGeometry(0.06, 0.44, 0.28), { x: 0.12, y: 0.27, z: 0.03 }),
      ]),
      packMat
    );
    packMesh.castShadow = true;
    this.upperBody.add(packMesh);

    const packPocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.18, 0.06),
      packAccentMat
    );
    packPocket.position.set(0, 0.18, 0.31);
    packPocket.castShadow = true;
    this.upperBody.add(packPocket);

    this._buildArm(this.leftArm, -0.28, jacketMat, skinMat);
    this._buildArm(this.rightArm, 0.28, jacketMat, skinMat);
    this.upperBody.add(this.leftArm, this.rightArm);

    this.headGroup.position.set(0, 0.57, 0);

    const headMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.IcosahedronGeometry(0.17, 1), {
          x: 0,
          y: 0.14,
          z: 0,
          sx: 0.94,
          sy: 1.06,
          sz: 0.96,
        }),
        preparePart(new THREE.BoxGeometry(0.04, 0.07, 0.05), { x: -0.16, y: 0.14, z: 0.01 }),
        preparePart(new THREE.BoxGeometry(0.04, 0.07, 0.05), { x: 0.16, y: 0.14, z: 0.01 }),
      ]),
      skinMat
    );
    headMesh.castShadow = true;
    this.headGroup.add(headMesh);

    const hairMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.IcosahedronGeometry(0.178, 1), {
          x: 0,
          y: 0.18,
          z: 0.018,
          sx: 0.98,
          sy: 0.95,
          sz: 1.0,
        }),
        preparePart(new THREE.BoxGeometry(0.28, 0.14, 0.12), { x: 0, y: 0.15, z: 0.12 }),
        preparePart(new THREE.ConeGeometry(0.12, 0.14, 5), {
          x: -0.04,
          y: 0.27,
          z: -0.11,
          rx: -1.1,
          rz: 0.2,
        }),
        preparePart(new THREE.ConeGeometry(0.1, 0.12, 5), {
          x: 0.07,
          y: 0.26,
          z: -0.11,
          rx: -1.05,
          rz: -0.2,
        }),
      ]),
      hairMat
    );
    hairMesh.castShadow = true;
    this.headGroup.add(hairMesh);

    const eyesMesh = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.BoxGeometry(0.032, 0.036, 0.02), { x: -0.055, y: 0.145, z: -0.155 }),
        preparePart(new THREE.BoxGeometry(0.032, 0.036, 0.02), { x: 0.055, y: 0.145, z: -0.155 }),
      ]),
      hairMat
    );
    this.headGroup.add(eyesMesh);

    this.upperBody.add(this.headGroup);
    this.root.add(this.upperBody);

    // Soft grounding blob shadow directly under feet
    const shadowTex = createRadialDiscTexture('rgba(0, 0, 0, 0.42)', 'rgba(0, 0, 0, 0.16)');
    const blobShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 1.05),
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

  _buildLeg(legGroup, hipX, pantsMat, shoeMat) {
    legGroup.position.set(hipX, 0.82, 0);

    const trouser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.08, 0.68, 7),
      pantsMat
    );
    trouser.position.y = -0.36;
    trouser.castShadow = true;

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.11, 0.26),
      shoeMat
    );
    shoe.position.set(0, -0.76, -0.04);
    shoe.castShadow = true;

    legGroup.add(trouser, shoe);
  }

  _buildArm(armGroup, shoulderX, sleeveMat, skinMat) {
    armGroup.position.set(shoulderX, 0.44, 0);
    armGroup.rotation.z = shoulderX < 0 ? 0.08 : -0.08;

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.06, 0.25, 6),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    sleeve.castShadow = true;

    const forearmAndHand = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.CylinderGeometry(0.054, 0.045, 0.24, 6), { x: 0, y: -0.34, z: 0 }),
        preparePart(new THREE.BoxGeometry(0.08, 0.1, 0.09), { x: 0, y: -0.49, z: -0.01 }),
      ]),
      skinMat
    );
    forearmAndHand.castShadow = true;

    armGroup.add(sleeve, forearmAndHand);
  }

  setAnimState(state) {
    this.animState = state;
  }

  triggerInteract() {
    this._interactTimer = 0.6;
  }

  update(delta) {
    this._idleTime += delta;
    if (this._interactTimer > 0) {
      this._interactTimer = Math.max(0, this._interactTimer - delta);
    }

    const isMoving = this.animState === 'walk' || this.animState === 'run';
    const isRunning = this.animState === 'run';

    const blendAlpha = 1 - Math.exp(-12 * delta);
    this._moveBlend += ((isMoving ? 1 : 0) - this._moveBlend) * blendAlpha;
    this._runBlend += ((isRunning ? 1 : 0) - this._runBlend) * blendAlpha;

    // Stride cadence increases smoothly from walk to run
    const strideFreq = THREE.MathUtils.lerp(7.5, 11.8, this._runBlend);
    if (this._moveBlend > 0.02) {
      this._stridePhase += delta * strideFreq;
    }

    const swingAmp = THREE.MathUtils.lerp(0.48, 0.82, this._runBlend) * this._moveBlend;
    const armAmp = THREE.MathUtils.lerp(0.42, 0.78, this._runBlend) * this._moveBlend;
    const strideSin = Math.sin(this._stridePhase);
    const bounceAbs = Math.abs(Math.sin(this._stridePhase));

    // Legs swing opposite each other around hip pivot
    this.leftLeg.rotation.x = strideSin * swingAmp;
    this.rightLeg.rotation.x = -strideSin * swingAmp;

    // Pelvis vertical stride bob
    const pelvisBob = bounceAbs * THREE.MathUtils.lerp(0.03, 0.065, this._runBlend) * this._moveBlend;
    this.pelvisGroup.position.y = pelvisBob;

    // Upper body breath + subtle forward lean when moving/running
    const idleBreath = Math.sin(this._idleTime * 2.1) * 0.012 * (1 - this._moveBlend);
    this.upperBody.position.y = 0.9 + pelvisBob + idleBreath;
    this.upperBody.rotation.x = THREE.MathUtils.lerp(0.04, 0.16, this._runBlend) * -this._moveBlend;
    this.upperBody.rotation.y = strideSin * 0.06 * this._moveBlend;

    // Arms swing opposite legs; right arm overrides cleanly during interact gesture
    const leftArmMove = -strideSin * armAmp;
    const rightArmMove = strideSin * armAmp;
    const idleArmSway = Math.sin(this._idleTime * 1.4) * 0.03 * (1 - this._moveBlend);

    this.leftArm.rotation.x = leftArmMove + idleArmSway;

    if (this._interactTimer > 0) {
      const interactCurve = Math.sin((this._interactTimer / 0.6) * Math.PI);
      this.rightArm.rotation.x = THREE.MathUtils.lerp(rightArmMove - idleArmSway, 1.05, interactCurve);
      this.rightArm.rotation.z = THREE.MathUtils.lerp(-0.08, -0.22, interactCurve);
    } else {
      this.rightArm.rotation.x = rightArmMove - idleArmSway;
      this.rightArm.rotation.z = -0.08;
    }

    // Head subtle look & counter-stabilization
    this.headGroup.rotation.x =
      Math.sin(this._idleTime * 2.1) * 0.025 * (1 - this._moveBlend) -
      this.upperBody.rotation.x * 0.5;
    this.headGroup.rotation.y = Math.sin(this._idleTime * 0.7) * 0.08 * (1 - this._moveBlend);
  }

  dispose() {
    disposeObject3D(this.root);
  }
}

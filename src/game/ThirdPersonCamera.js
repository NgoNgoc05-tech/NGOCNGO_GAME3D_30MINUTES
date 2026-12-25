import * as THREE from 'three';

/**
 * Over-the-shoulder Third-Person Camera with smooth damping, sprint FOV shift,
 * and Raycaster anti-clipping against campus geometry.
 */
export class ThirdPersonCamera {
  constructor(camera, collisionWorld) {
    this.camera = camera;
    this.collisionWorld = collisionWorld;

    this.yaw = 0; // 0 faces -Z (toward main academic hall)
    this.pitch = 0.22;
    this.sensitivity = 0.0024;

    this.minPitch = -0.35;
    this.maxPitch = 0.92;

    this.baseDistance = 3.8;
    this.sprintDistance = 4.35;
    this.currentDistance = 3.8;
    this.minDistance = 0.85;

    this.baseFov = 50;
    this.sprintFov = 56;
    this.shoulderRight = 0.56;
    this.pivotHeight = 1.52;

    this.smoothedTarget = new THREE.Vector3(0, 1.64, 7.5);
    this.raycaster = new THREE.Raycaster();

    this._desiredCamPos = new THREE.Vector3();
    this._rayDir = new THREE.Vector3();
    this._rayOrigin = new THREE.Vector3();
    this._directDir = new THREE.Vector3();
    this._lookTarget = new THREE.Vector3();
    this._rightVec = new THREE.Vector3();
    this._dialogueCamPos = new THREE.Vector3();
    this._dialogueLookAt = new THREE.Vector3();
    this._isInDialogue = false;
    this._dialogueFov = 44;
    this._initialized = false;
  }

  enterDialogueMode(playerPos, npcPos) {
    this._isInDialogue = true;

    // Position camera slightly over Minh's right shoulder looking smoothly toward NPC
    const toNpcX = npcPos.x - playerPos.x;
    const toNpcZ = npcPos.z - playerPos.z;
    const dist = Math.hypot(toNpcX, toNpcZ) || 1;
    const dirX = toNpcX / dist;
    const dirZ = toNpcZ / dist;

    // Right perpendicular vector on XZ
    const rightX = -dirZ;
    const rightZ = dirX;

    this._dialogueCamPos.set(
      playerPos.x - dirX * 1.45 + rightX * 1.15,
      Math.max(playerPos.y, npcPos.y) + 1.68,
      playerPos.z - dirZ * 1.45 + rightZ * 1.15
    );
    this._dialogueLookAt.set(
      (playerPos.x * 0.25 + npcPos.x * 0.75),
      Math.max(playerPos.y, npcPos.y) + 1.38,
      (playerPos.z * 0.25 + npcPos.z * 0.75)
    );

    // Pull dialogue camera inward if a wall, pillar, tree, or bystander NPC blocks the view
    const occluders = this.collisionWorld ? this.collisionWorld.getCameraOccluders() : [];
    if (occluders.length > 0) {
      this._rayOrigin.set(playerPos.x, playerPos.y + this.pivotHeight, playerPos.z);
      this._directDir.subVectors(this._dialogueCamPos, this._rayOrigin);
      const maxDist = this._directDir.length();
      if (maxDist > 0.05) {
        this._directDir.divideScalar(maxDist);
        this.raycaster.set(this._rayOrigin, this._directDir);
        this.raycaster.near = 0.08;
        this.raycaster.far = maxDist + 0.15;
        const hits = this.raycaster.intersectObjects(occluders, false);
        if (hits.length > 0) {
          const safeDist = Math.max(this.minDistance, hits[0].distance - 0.25);
          this._dialogueCamPos.copy(this._rayOrigin).addScaledVector(this._directDir, safeDist);
        }
      }
    }
  }

  exitDialogueMode() {
    this._isInDialogue = false;
  }

  snapToTarget(playerPos) {
    this.smoothedTarget.set(playerPos.x, playerPos.y + this.pivotHeight, playerPos.z);
    this._initialized = true;
    this.update(0.016, playerPos, { dx: 0, dy: 0 }, false);
  }

  update(delta, playerPos, mouseDelta, isSprinting = false) {
    if (!this._initialized) {
      this.smoothedTarget.set(playerPos.x, playerPos.y + this.pivotHeight, playerPos.z);
      this._initialized = true;
    }

    if (this._isInDialogue) {
      const alpha = 1 - Math.exp(-5.5 * delta);
      this.camera.position.lerp(this._dialogueCamPos, alpha);
      this._lookTarget.lerp(this._dialogueLookAt, alpha);
      this.camera.lookAt(this._lookTarget);

      if (Math.abs(this.camera.fov - this._dialogueFov) > 0.05) {
        this.camera.fov += (this._dialogueFov - this.camera.fov) * alpha;
        this.camera.updateProjectionMatrix();
      }
      return;
    }

    // 1. Update orbit angles from mouse movement
    this.yaw -= mouseDelta.dx * this.sensitivity;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + mouseDelta.dy * this.sensitivity,
      this.minPitch,
      this.maxPitch
    );

    // 2. Smoothly follow character pivot (faster horizontally, softer vertically on stairs)
    const targetX = playerPos.x;
    const targetY = playerPos.y + this.pivotHeight;
    const targetZ = playerPos.z;

    const horizAlpha = 1 - Math.exp(-16 * delta);
    const vertAlpha = 1 - Math.exp(-12 * delta);
    this.smoothedTarget.x += (targetX - this.smoothedTarget.x) * horizAlpha;
    this.smoothedTarget.y += (targetY - this.smoothedTarget.y) * vertAlpha;
    this.smoothedTarget.z += (targetZ - this.smoothedTarget.z) * horizAlpha;

    // 3. Smooth FOV & distance shift when sprinting
    const targetFov = isSprinting ? this.sprintFov : this.baseFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-8 * delta));
      this.camera.updateProjectionMatrix();
    }

    const desiredArmLength = isSprinting ? this.sprintDistance : this.baseDistance;

    // 4. Compute camera right-shoulder offset & orbit vector
    const cosPitch = Math.cos(this.pitch);
    const sinPitch = Math.sin(this.pitch);
    const sinYaw = Math.sin(this.yaw);
    const cosYaw = Math.cos(this.yaw);

    // Camera right vector on XZ plane
    this._rightVec.set(cosYaw, 0, -sinYaw);

    // Direction from pivot backward to camera
    this._rayDir.set(
      sinYaw * cosPitch,
      sinPitch,
      cosYaw * cosPitch
    ).normalize();

    const occluders = this.collisionWorld ? this.collisionWorld.getCameraOccluders() : [];

    // 4a. Check shoulder offset raycast so right-shoulder pivot never slips inside walls/NPCs
    let safeShoulderRight = this.shoulderRight;
    if (occluders.length > 0 && this.shoulderRight > 0) {
      this._rayOrigin.copy(this.smoothedTarget);
      this.raycaster.set(this._rayOrigin, this._rightVec);
      this.raycaster.near = 0.05;
      this.raycaster.far = this.shoulderRight + 0.2;
      const shoulderHits = this.raycaster.intersectObjects(occluders, false);
      if (shoulderHits.length > 0) {
        safeShoulderRight = Math.max(0, shoulderHits[0].distance - 0.22);
      }
    }

    const shoulderPivotX = this.smoothedTarget.x + this._rightVec.x * safeShoulderRight;
    const shoulderPivotY = this.smoothedTarget.y;
    const shoulderPivotZ = this.smoothedTarget.z + this._rightVec.z * safeShoulderRight;

    // 5. Anti-clipping raycasts: from shoulder pivot backward AND directly from center pivot
    let safeDistance = desiredArmLength;
    if (occluders.length > 0) {
      this._rayOrigin.set(shoulderPivotX, shoulderPivotY, shoulderPivotZ);
      this.raycaster.set(this._rayOrigin, this._rayDir);
      this.raycaster.near = 0.08;
      this.raycaster.far = desiredArmLength + 0.3;
      const armHits = this.raycaster.intersectObjects(occluders, false);
      if (armHits.length > 0) {
        safeDistance = Math.min(safeDistance, Math.max(this.minDistance, armHits[0].distance - 0.28));
      }

      // Direct line-of-sight check from character center to desired camera position
      this._desiredCamPos.set(
        shoulderPivotX + this._rayDir.x * desiredArmLength,
        shoulderPivotY + this._rayDir.y * desiredArmLength,
        shoulderPivotZ + this._rayDir.z * desiredArmLength
      );
      this._directDir.subVectors(this._desiredCamPos, this.smoothedTarget);
      const directLen = this._directDir.length();
      if (directLen > 0.05) {
        this._directDir.divideScalar(directLen);
        this.raycaster.set(this.smoothedTarget, this._directDir);
        this.raycaster.near = 0.08;
        this.raycaster.far = directLen + 0.15;
        const directHits = this.raycaster.intersectObjects(occluders, false);
        if (directHits.length > 0) {
          const hitRatio = Math.max(0, (directHits[0].distance - 0.28) / directLen);
          safeDistance = Math.min(
            safeDistance,
            Math.max(this.minDistance, desiredArmLength * hitRatio)
          );
        }
      }
    }

    // Snap inward immediately when blocked to avoid clipping frames; ease out smoothly when clear
    if (safeDistance < this.currentDistance) {
      this.currentDistance = safeDistance;
    } else {
      this.currentDistance += (safeDistance - this.currentDistance) * (1 - Math.exp(-7 * delta));
    }

    // Also clamp camera height above ground to prevent dipping under grass
    const rawCamX = shoulderPivotX + this._rayDir.x * this.currentDistance;
    const rawCamY = shoulderPivotY + this._rayDir.y * this.currentDistance;
    const rawCamZ = shoulderPivotZ + this._rayDir.z * this.currentDistance;
    const minGroundY = (this.collisionWorld ? this.collisionWorld.getGroundHeight(rawCamX, rawCamZ) : 0) + 0.35;

    this._desiredCamPos.set(rawCamX, Math.max(minGroundY, rawCamY), rawCamZ);
    this.camera.position.copy(this._desiredCamPos);

    // Look slightly ahead of Minh along camera forward vector
    this._lookTarget.set(
      shoulderPivotX - sinYaw * 3.0,
      shoulderPivotY - sinPitch * 1.1,
      shoulderPivotZ - cosYaw * 3.0
    );
    this.camera.lookAt(this._lookTarget);
  }
}

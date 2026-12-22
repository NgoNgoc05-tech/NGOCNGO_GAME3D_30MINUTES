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
    this._lookTarget = new THREE.Vector3();
    this._rightVec = new THREE.Vector3();
    this._initialized = false;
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

    // Pivot shifted slightly right for over-the-shoulder framing
    const shoulderPivotX = this.smoothedTarget.x + this._rightVec.x * this.shoulderRight;
    const shoulderPivotY = this.smoothedTarget.y;
    const shoulderPivotZ = this.smoothedTarget.z + this._rightVec.z * this.shoulderRight;

    // Direction from pivot backward to camera
    this._rayDir.set(
      sinYaw * cosPitch,
      sinPitch,
      cosYaw * cosPitch
    ).normalize();

    // 5. Anti-clipping raycast against occluders (buildings, pillars, trees)
    let safeDistance = desiredArmLength;
    const occluders = this.collisionWorld ? this.collisionWorld.getCameraOccluders() : [];
    if (occluders.length > 0) {
      const origin = new THREE.Vector3(shoulderPivotX, shoulderPivotY, shoulderPivotZ);
      this.raycaster.set(origin, this._rayDir);
      this.raycaster.near = 0.1;
      this.raycaster.far = desiredArmLength + 0.35;
      const hits = this.raycaster.intersectObjects(occluders, false);
      if (hits.length > 0) {
        safeDistance = Math.max(this.minDistance, hits[0].distance - 0.3);
      }
    }

    // Pull in rapidly when obstructed, ease out smoothly when clear
    const distSpeed = safeDistance < this.currentDistance ? 24 : 8;
    this.currentDistance += (safeDistance - this.currentDistance) * (1 - Math.exp(-distSpeed * delta));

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

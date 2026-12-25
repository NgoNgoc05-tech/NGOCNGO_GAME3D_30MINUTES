import * as THREE from 'three';

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Drives Minh's third-person locomotion (WASD + Shift), smooth facing rotation,
 * collision sliding, ground elevation, and E-key campus landmark interaction.
 */
export class PlayerController {
  constructor(character, inputManager, collisionWorld, thirdPersonCamera, options = {}) {
    this.character = character;
    this.input = inputManager;
    this.collisionWorld = collisionWorld;
    this.thirdPersonCamera = thirdPersonCamera;
    this.onInteractableChange = options.onInteractableChange || null;
    this.onInteract = options.onInteract || null;

    this.walkSpeed = 3.5;
    this.runSpeed = 6.2;
    this.turnSpeed = 12.0;
    this.playerRadius = 0.38;

    // 0 means facing -Z (matches StudentCharacter forward direction)
    this.facingYaw = 0;
    this._currentInteractable = null;
    this._moveDir = new THREE.Vector3();
  }

  update(delta) {
    const move = this.input.getMoveInput();
    const mouseDelta = this.input.consumeMouseDelta();
    const hasMoveInput = move.forward !== 0 || move.right !== 0;
    const isSprinting = hasMoveInput && move.sprint;

    // 1. Update camera orbit first so movement aligns with current camera view
    const charPos = this.character.root.position;
    this.thirdPersonCamera.update(delta, charPos, mouseDelta, isSprinting);

    // 2. Compute movement vector on XZ plane relative to camera yaw
    if (hasMoveInput) {
      const yaw = this.thirdPersonCamera.yaw;
      // Camera forward on XZ is (-sin(yaw), -cos(yaw)); right is (cos(yaw), -sin(yaw))
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      this._moveDir.set(
        fwdX * move.forward + rightX * move.right,
        0,
        fwdZ * move.forward + rightZ * move.right
      );

      if (this._moveDir.lengthSq() > 0.0001) {
        this._moveDir.normalize();
      }

      const speed = isSprinting ? this.runSpeed : this.walkSpeed;
      const desiredX = charPos.x + this._moveDir.x * speed * delta;
      const desiredZ = charPos.z + this._moveDir.z * speed * delta;

      const resolved = this.collisionWorld.resolvePlayerMovement(
        desiredX,
        desiredZ,
        this.playerRadius
      );

      charPos.x = resolved.x;
      charPos.z = resolved.z;

      // Smooth vertical transition over steps and curbs
      const groundAlpha = 1 - Math.exp(-18 * delta);
      charPos.y += (resolved.y - charPos.y) * groundAlpha;

      // Rotate character smoothly toward movement direction (-Z is 0 yaw)
      const targetYaw = Math.atan2(-this._moveDir.x, -this._moveDir.z);
      const deltaYaw = normalizeAngle(targetYaw - this.facingYaw);
      const turnAlpha = 1 - Math.exp(-this.turnSpeed * delta);
      this.facingYaw = normalizeAngle(this.facingYaw + deltaYaw * turnAlpha);
      this.character.root.rotation.y = this.facingYaw;

      this.character.setAnimState(isSprinting ? 'run' : 'walk');
    } else {
      const resolvedY = this.collisionWorld.getGroundHeight(charPos.x, charPos.z);
      const groundAlpha = 1 - Math.exp(-18 * delta);
      charPos.y += (resolvedY - charPos.y) * groundAlpha;
      this.character.setAnimState('idle');
    }

    // 3. Check nearby interactable landmark and E-key trigger
    const nearest = this.collisionWorld.findNearestInteractable(charPos.x, charPos.z);
    const nearestId = nearest ? nearest.id : null;
    const prevId = this._currentInteractable ? this._currentInteractable.id : null;

    if (nearestId !== prevId) {
      this._currentInteractable = nearest;
      if (typeof this.onInteractableChange === 'function') {
        this.onInteractableChange(nearest ? { ...nearest } : null);
      }
    }

    if (this.input.consumeInteractPressed()) {
      this.character.triggerInteract();
      if (this._currentInteractable && typeof this.onInteract === 'function') {
        this.onInteract({ ...this._currentInteractable });
      }
    }

    // 4. Advance character procedural animation
    this.character.update(delta);
  }

  /**
   * Keeps Minh gently idle and oriented toward the active NPC during dialogue.
   */
  updateDialogueIdle(delta, npcPos) {
    const charPos = this.character.root.position;
    if (npcPos) {
      const targetYaw = Math.atan2(-(npcPos.x - charPos.x), -(npcPos.z - charPos.z));
      const deltaYaw = normalizeAngle(targetYaw - this.facingYaw);
      const turnAlpha = 1 - Math.exp(-8 * delta);
      this.facingYaw = normalizeAngle(this.facingYaw + deltaYaw * turnAlpha);
      this.character.root.rotation.y = this.facingYaw;
    }

    this.character.setAnimState('idle');
    this.character.update(delta);
    this.thirdPersonCamera.update(delta, charPos, { dx: 0, dy: 0 }, false);
  }
}

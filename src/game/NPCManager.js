import { CHARACTERS } from '../data/characters.js';
import { NPCCharacter } from '../engine/scene/NPCCharacter.js';

const COLLISION_OWNER = 'npc_manager';

/**
 * Manages NPCs dynamically from chapter definitions.
 * Supports loading and cleanly unloading NPC meshes, colliders, and trigger points.
 */
export class NPCManager {
  constructor(parentGroup, collisionWorld) {
    this.parentGroup = parentGroup;
    this.collisionWorld = collisionWorld;
    this.npcs = new Map();
    this.activeTalkingId = null;
  }

  loadNpcs(npcPlacements = []) {
    this.clearNpcs();

    if (!Array.isArray(npcPlacements)) {
      return;
    }

    for (const placement of npcPlacements) {
      if (!placement || typeof placement.id !== 'string') {
        continue;
      }
      const baseConfig = CHARACTERS[placement.id];
      if (!baseConfig) {
        continue;
      }

      const mergedConfig = {
        ...baseConfig,
        spawn: placement.spawn || baseConfig.spawn,
        facingYaw:
          typeof placement.facingYaw === 'number'
            ? placement.facingYaw
            : baseConfig.facingYaw,
      };

      const npc = new NPCCharacter(this.parentGroup, mergedConfig);
      this.npcs.set(mergedConfig.id, npc);

      if (this.collisionWorld && mergedConfig.spawn) {
        this.collisionWorld.addCenteredBox(
          mergedConfig.spawn.x,
          mergedConfig.spawn.z,
          0.62,
          0.62,
          1.75,
          true,
          COLLISION_OWNER
        );
        this.collisionWorld.addInteractable({
          id: `npc_${mergedConfig.id}`,
          type: 'npc',
          npcId: mergedConfig.id,
          label: `Trò chuyện với ${mergedConfig.name}`,
          description: mergedConfig.role,
          x: mergedConfig.spawn.x,
          y: mergedConfig.spawn.y,
          z: mergedConfig.spawn.z,
          radius: 3.1,
          owner: COLLISION_OWNER,
        });
      }
    }
  }

  clearNpcs() {
    for (const npc of this.npcs.values()) {
      this.parentGroup.remove(npc.root);
      npc.dispose();
    }
    this.npcs.clear();
    this.activeTalkingId = null;

    if (this.collisionWorld && typeof this.collisionWorld.removeByOwner === 'function') {
      this.collisionWorld.removeByOwner(COLLISION_OWNER);
    }
  }

  getNpc(npcId) {
    return this.npcs.get(npcId) || null;
  }

  setTalkingNpc(npcId) {
    this.activeTalkingId = npcId;
    for (const [id, npc] of this.npcs.entries()) {
      npc.setTalking(id === npcId);
    }
  }

  update(delta, playerPos) {
    for (const npc of this.npcs.values()) {
      npc.update(delta, playerPos);
    }
  }

  dispose() {
    this.clearNpcs();
  }
}

import { CHARACTERS } from '../data/characters.js';
import { NPCCharacter } from '../engine/scene/NPCCharacter.js';

const CAMPUS_NPC_IDS = ['tuan', 'lan', 'co_huong'];

/**
 * Manages active campus NPCs (Tuấn, Lan, Cô Hương), their colliders,
 * interactable trigger zones, and talking/look-at updates.
 */
export class NPCManager {
  constructor(parentGroup, collisionWorld) {
    this.npcs = new Map();
    this.activeTalkingId = null;

    for (const id of CAMPUS_NPC_IDS) {
      const config = CHARACTERS[id];
      if (!config) {
        continue;
      }
      const npc = new NPCCharacter(parentGroup, config);
      this.npcs.set(id, npc);

      if (collisionWorld) {
        collisionWorld.addCenteredBox(
          config.spawn.x,
          config.spawn.z,
          0.62,
          0.62,
          1.75,
          true
        );
        collisionWorld.addInteractable({
          id: `npc_${id}`,
          type: 'npc',
          npcId: id,
          label: `Trò chuyện với ${config.name}`,
          description: config.role,
          x: config.spawn.x,
          y: config.spawn.y,
          z: config.spawn.z,
          radius: 3.1,
        });
      }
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
    for (const npc of this.npcs.values()) {
      npc.dispose();
    }
    this.npcs.clear();
    this.activeTalkingId = null;
  }
}

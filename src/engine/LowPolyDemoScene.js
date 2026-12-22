import * as THREE from 'three';
import { CollisionWorld } from '../game/CollisionWorld.js';
import { CampusEnvironment } from './scene/CampusEnvironment.js';
import { StudentCharacter } from './scene/StudentCharacter.js';

/**
 * Coordinates the stylized Low Poly Vietnamese campus environment,
 * collision world, and Minh character.
 */
export class LowPolyDemoScene {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'LowPolyCampusDemo';

    this.collisionWorld = new CollisionWorld();
    this.environment = new CampusEnvironment(this.root, this.collisionWorld);
    this.character = new StudentCharacter(this.root, { x: 0, y: 0.12, z: 9.0 });

    this.scene.add(this.root);
  }

  updateMoodVisuals(lampGlow = 0.08) {
    this.environment.updateMoodVisuals(lampGlow);
  }

  dispose() {
    this.scene.remove(this.root);
    this.character.dispose();
    this.environment.dispose();
    this.collisionWorld.dispose();
  }
}

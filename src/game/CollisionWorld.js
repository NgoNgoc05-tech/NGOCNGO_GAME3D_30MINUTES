import * as THREE from 'three';

/**
 * Lightweight AABB collision, walkable elevation zones, and off-render camera occluders.
 * Runs cleanly on CPU without heavy physics engines for MSI GF63.
 */
export class CollisionWorld {
  constructor() {
    this.obstacles = [];
    this.elevationZones = [];
    this.interactables = [];
    this.cameraOccluders = [];
    this.bounds = {
      minX: -27,
      maxX: 27,
      minZ: -25,
      maxZ: 23.8,
    };
  }

  setBounds(bounds) {
    this.bounds = { ...this.bounds, ...bounds };
  }

  /**
   * Register a solid XZ obstacle box (buildings, planters, benches, trees, pillars).
   */
  addObstacleBox({ minX, maxX, minZ, maxZ, maxY = 10, blockCamera = true, owner = null }) {
    this.obstacles.push({ minX, maxX, minZ, maxZ, maxY, owner });

    if (blockCamera) {
      const width = Math.max(0.2, maxX - minX);
      const depth = Math.max(0.2, maxZ - minZ);
      const height = Math.max(0.5, maxY);
      const geo = new THREE.BoxGeometry(width, height, depth);
      const mat = new THREE.MeshBasicMaterial();
      const occluder = new THREE.Mesh(geo, mat);
      occluder.position.set((minX + maxX) / 2, height / 2, (minZ + maxZ) / 2);
      occluder.userData.owner = owner;
      occluder.updateMatrixWorld(true);
      this.cameraOccluders.push(occluder);
    }
  }

  /**
   * Helper to add a box obstacle centered at (x, z) with size (width, depth, height).
   */
  addCenteredBox(x, z, width, depth, height = 4, blockCamera = true, owner = null) {
    this.addObstacleBox({
      minX: x - width / 2,
      maxX: x + width / 2,
      minZ: z - depth / 2,
      maxZ: z + depth / 2,
      maxY: height,
      blockCamera,
      owner,
    });
  }

  /**
   * Register a walkable surface elevation zone (e.g. plaza, steps, porch).
   */
  addElevationZone({ minX, maxX, minZ, maxZ, y }) {
    this.elevationZones.push({ minX, maxX, minZ, maxZ, y });
  }

  /**
   * Register an interactable world point for E-key interaction.
   */
  addInteractable({ id, type = 'landmark', npcId = null, label, description, x, y = 0, z, radius = 2.6, owner = null }) {
    this.interactables.push({ id, type, npcId, label, description, x, y, z, radius, owner });
  }

  /**
   * Remove all obstacles, camera occluders, and interactables registered by an owner
   * (used when unloading a chapter's NPCs).
   */
  removeByOwner(owner) {
    if (!owner) {
      return;
    }

    this.obstacles = this.obstacles.filter((box) => box.owner !== owner);
    this.interactables = this.interactables.filter((item) => item.owner !== owner);

    const remainingOccluders = [];
    for (const mesh of this.cameraOccluders) {
      if (mesh.userData && mesh.userData.owner === owner) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      } else {
        remainingOccluders.push(mesh);
      }
    }
    this.cameraOccluders = remainingOccluders;
  }

  getGroundHeight(x, z) {
    let highest = 0;
    for (const zone of this.elevationZones) {
      if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
        if (zone.y > highest) {
          highest = zone.y;
        }
      }
    }
    return highest;
  }

  /**
   * Circle-vs-AABB sliding resolution on XZ plane with 2 passes for corner stability.
   */
  resolvePlayerMovement(targetX, targetZ, radius = 0.38) {
    let x = THREE.MathUtils.clamp(targetX, this.bounds.minX + radius, this.bounds.maxX - radius);
    let z = THREE.MathUtils.clamp(targetZ, this.bounds.minZ + radius, this.bounds.maxZ - radius);

    for (let pass = 0; pass < 2; pass += 1) {
      for (const box of this.obstacles) {
        const closestX = THREE.MathUtils.clamp(x, box.minX, box.maxX);
        const closestZ = THREE.MathUtils.clamp(z, box.minZ, box.maxZ);
        const dx = x - closestX;
        const dz = z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const push = radius - dist;
            x += (dx / dist) * push;
            z += (dz / dist) * push;
          } else {
            // Inside box fallback: push out along shallowest axis
            const leftPen = Math.abs(x - box.minX);
            const rightPen = Math.abs(box.maxX - x);
            const topPen = Math.abs(z - box.minZ);
            const bottomPen = Math.abs(box.maxZ - z);
            const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
            if (minPen === leftPen) x = box.minX - radius;
            else if (minPen === rightPen) x = box.maxX + radius;
            else if (minPen === topPen) z = box.minZ - radius;
            else z = box.maxZ + radius;
          }
        }
      }

      x = THREE.MathUtils.clamp(x, this.bounds.minX + radius, this.bounds.maxX - radius);
      z = THREE.MathUtils.clamp(z, this.bounds.minZ + radius, this.bounds.maxZ - radius);
    }

    const groundY = this.getGroundHeight(x, z);
    return { x, y: groundY, z };
  }

  findNearestInteractable(x, z) {
    let best = null;
    let bestDistSq = Infinity;

    for (const item of this.interactables) {
      const dx = x - item.x;
      const dz = z - item.z;
      const distSq = dx * dx + dz * dz;
      if (distSq <= item.radius * item.radius && distSq < bestDistSq) {
        best = item;
        bestDistSq = distSq;
      }
    }

    return best;
  }

  getCameraOccluders() {
    return this.cameraOccluders;
  }

  dispose() {
    for (const mesh of this.cameraOccluders) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.cameraOccluders = [];
    this.obstacles = [];
    this.elevationZones = [];
    this.interactables = [];
  }
}

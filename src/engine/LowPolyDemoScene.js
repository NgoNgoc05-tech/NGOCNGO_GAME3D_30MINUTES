import * as THREE from 'three';
import { disposeObject3D } from './ResourceDisposer.js';

/**
 * Creates a soft circular blob shadow texture (64x64) to replace expensive shadow maps.
 */
function createBlobShadowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
  gradient.addColorStop(0.65, 'rgba(0, 0, 0, 0.18)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Low Poly 3D placeholder campus scene to verify rendering, draw calls,
 * instancing, and performance budget in Milestone 1.
 */
export class LowPolyDemoScene {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'LowPolyCampusDemo';
    this.playerPlaceholder = null;
    this.elapsed = 0;

    this._buildEnvironment();
    this._buildInstancedProps();
    this._buildCharacterPlaceholder();

    this.scene.add(this.root);
  }

  _buildEnvironment() {
    const groundGeo = new THREE.PlaneGeometry(90, 90, 1, 1);
    const groundMat = new THREE.MeshLambertMaterial({ color: 0x567d46 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    this.root.add(ground);

    const pathGeo = new THREE.BoxGeometry(6, 0.08, 48);
    const pathMat = new THREE.MeshLambertMaterial({ color: 0x8c8f94 });
    const mainPath = new THREE.Mesh(pathGeo, pathMat);
    mainPath.position.set(0, 0.04, 0);
    this.root.add(mainPath);

    const crossPathGeo = new THREE.BoxGeometry(34, 0.08, 5);
    const crossPath = new THREE.Mesh(crossPathGeo, pathMat);
    crossPath.position.set(0, 0.04, -4);
    this.root.add(crossPath);

    // Main university hall block (low-poly geometric massing)
    const hallMat = new THREE.MeshLambertMaterial({ color: 0xebd9b4 });
    const roofMat = new THREE.MeshLambertMaterial({ color: 0xb84b39 });
    const windowMat = new THREE.MeshLambertMaterial({ color: 0x3f657d });

    const hallBody = new THREE.Mesh(new THREE.BoxGeometry(20, 7, 9), hallMat);
    hallBody.position.set(0, 3.5, -18);
    this.root.add(hallBody);

    const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(14.5, 2.8, 4), roofMat);
    hallRoof.position.set(0, 8.4, -18);
    hallRoof.rotation.y = Math.PI / 4;
    this.root.add(hallRoof);

    const hallSign = new THREE.Mesh(new THREE.BoxGeometry(8, 1.4, 0.4), windowMat);
    hallSign.position.set(0, 5.2, -13.4);
    this.root.add(hallSign);

    const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 0.4), windowMat);
    door.position.set(0, 1.4, -13.4);
    this.root.add(door);

    // Surrounding city/dorm blocks via InstancedMesh (1 draw call)
    const buildingGeo = new THREE.BoxGeometry(8, 1, 8);
    const buildingMat = new THREE.MeshLambertMaterial({ color: 0xc2c7cf });
    const blockSpecs = [
      [-22, 10, -24, 1.0, 10, 1.0],
      [-24, 7, -8, 0.9, 7, 1.2],
      [-22, 12, 10, 1.1, 12, 0.9],
      [22, 9, -22, 1.0, 9, 1.0],
      [24, 13, -6, 1.1, 13, 1.1],
      [22, 8, 12, 0.9, 8, 1.0],
    ];
    const buildingInstanced = new THREE.InstancedMesh(
      buildingGeo,
      buildingMat,
      blockSpecs.length
    );
    const dummy = new THREE.Object3D();
    blockSpecs.forEach(([x, h, z, sx, sy, sz], index) => {
      dummy.position.set(x, h / 2, z);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      buildingInstanced.setMatrixAt(index, dummy.matrix);
    });
    buildingInstanced.instanceMatrix.needsUpdate = true;
    this.root.add(buildingInstanced);
  }

  _buildInstancedProps() {
    const treePositions = [
      [-7.5, -10],
      [7.5, -10],
      [-7.5, 2],
      [7.5, 2],
      [-7.5, 12],
      [7.5, 12],
      [-14, -16],
      [14, -16],
    ];

    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 2.0, 6);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b4b35 });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);

    const foliageGeo = new THREE.ConeGeometry(1.5, 3.2, 6);
    const foliageMat = new THREE.MeshLambertMaterial({
      color: 0x3b7a42,
      flatShading: true,
    });
    const foliages = new THREE.InstancedMesh(foliageGeo, foliageMat, treePositions.length);

    const dummy = new THREE.Object3D();
    treePositions.forEach(([x, z], index) => {
      dummy.position.set(x, 1.0, z);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, index * 0.7, 0);
      dummy.updateMatrix();
      trunks.setMatrixAt(index, dummy.matrix);

      dummy.position.set(x, 3.1, z);
      dummy.updateMatrix();
      foliages.setMatrixAt(index, dummy.matrix);
    });

    trunks.instanceMatrix.needsUpdate = true;
    foliages.instanceMatrix.needsUpdate = true;
    this.root.add(trunks, foliages);

    // Campus benches (1 draw call)
    const benchGeo = new THREE.BoxGeometry(2.2, 0.45, 0.7);
    const benchMat = new THREE.MeshLambertMaterial({ color: 0x8f5b38 });
    const benchPositions = [
      [-4.6, -1.5, Math.PI / 2],
      [4.6, -1.5, -Math.PI / 2],
      [-4.6, 8.5, Math.PI / 2],
      [4.6, 8.5, -Math.PI / 2],
    ];
    const benches = new THREE.InstancedMesh(benchGeo, benchMat, benchPositions.length);
    benchPositions.forEach(([x, z, rotY], index) => {
      dummy.position.set(x, 0.35, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      benches.setMatrixAt(index, dummy.matrix);
    });
    benches.instanceMatrix.needsUpdate = true;
    this.root.add(benches);
  }

  _buildCharacterPlaceholder() {
    const group = new THREE.Group();
    group.position.set(0, 0, 5);

    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.9, 0.36),
      new THREE.MeshLambertMaterial({ color: 0x2f6fb3 })
    );
    torso.position.y = 1.05;

    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.65, 0.32),
      new THREE.MeshLambertMaterial({ color: 0x2c3440 })
    );
    legs.position.y = 0.35;

    const head = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.26, 0),
      new THREE.MeshLambertMaterial({ color: 0xf1c29b, flatShading: true })
    );
    head.position.y = 1.78;

    const backpack = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.58, 0.2),
      new THREE.MeshLambertMaterial({ color: 0x38424d })
    );
    backpack.position.set(0, 1.08, 0.26);

    // Lightweight blob shadow on the ground instead of real-time shadow maps
    const shadowTex = createBlobShadowTexture();
    const blobShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 1.3),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    blobShadow.rotation.x = -Math.PI / 2;
    blobShadow.position.y = 0.09;

    group.add(torso, legs, head, backpack, blobShadow);
    this.playerPlaceholder = group;
    this.root.add(group);
  }

  update(delta) {
    this.elapsed += delta;
    if (this.playerPlaceholder) {
      // Subtle idle breathing bob to confirm live animation loop
      this.playerPlaceholder.position.y = Math.sin(this.elapsed * 2.2) * 0.025;
      this.playerPlaceholder.rotation.y = Math.sin(this.elapsed * 0.45) * 0.12;
    }
  }

  dispose() {
    this.scene.remove(this.root);
    disposeObject3D(this.root);
    this.playerPlaceholder = null;
  }
}

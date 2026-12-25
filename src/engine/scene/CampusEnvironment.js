import * as THREE from 'three';
import { disposeObject3D } from '../ResourceDisposer.js';
import {
  createGrassTexture,
  createHallSignTexture,
  createPlazaTileTexture,
  createRadialDiscTexture,
  createSignpostTexture,
  mergePartList,
  preparePart,
} from './geometryHelpers.js';

/**
 * Stylized Low Poly Vietnamese University Campus built with merged static geometry
 * and InstancedMesh props to keep draw calls minimal for MSI GF63.
 */
export class CampusEnvironment {
  constructor(parentGroup, collisionWorld = null) {
    this.root = new THREE.Group();
    this.root.name = 'StylizedCampusEnvironment';
    this.lampGlassMat = null;
    this.lampPoolMat = null;

    this._buildTerrainAndZones();
    this._buildAcademicHall();
    this._buildPlantersAndCurbs();
    this._buildInstancedTreesAndShrubs();
    this._buildCampusProps();
    this._buildSkyline();

    if (collisionWorld) {
      this._registerCollisions(collisionWorld);
    }

    parentGroup.add(this.root);
  }

  _buildTerrainAndZones() {
    const grassTex = createGrassTexture();
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(116, 116),
      new THREE.MeshLambertMaterial({ map: grassTex })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.root.add(ground);

    // Subtle low-poly perimeter grass mounds so the horizon looks grounded
    const moundParts = [
      preparePart(new THREE.CylinderGeometry(8, 12, 2.6, 7), { x: -34, y: 1.1, z: -30 }),
      preparePart(new THREE.CylinderGeometry(10, 14, 3.2, 7), { x: 34, y: 1.3, z: -32 }),
      preparePart(new THREE.CylinderGeometry(7, 11, 2.2, 6), { x: -36, y: 0.9, z: 16 }),
      preparePart(new THREE.CylinderGeometry(9, 13, 2.8, 6), { x: 36, y: 1.1, z: 14 }),
    ];
    const mounds = new THREE.Mesh(
      mergePartList(moundParts),
      new THREE.MeshLambertMaterial({ color: 0x4f8448, flatShading: true })
    );
    mounds.receiveShadow = true;
    this.root.add(mounds);

    // Central paved courtyard plaza
    const plazaTex = createPlazaTileTexture();
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.14, 17),
      new THREE.MeshLambertMaterial({ map: plazaTex })
    );
    plaza.position.set(0, 0.07, -3.5);
    plaza.receiveShadow = true;
    this.root.add(plaza);

    // Decorative center medallion in courtyard
    const medallion = new THREE.Mesh(
      new THREE.CylinderGeometry(3.1, 3.3, 0.17, 8),
      new THREE.MeshLambertMaterial({ color: 0xc8b498 })
    );
    medallion.position.set(0, 0.085, -3.5);
    medallion.receiveShadow = true;
    this.root.add(medallion);

    // Main front walkway & side pathways
    const walkwayMat = new THREE.MeshLambertMaterial({ color: 0xaab2bc });
    const pathParts = [
      preparePart(new THREE.BoxGeometry(6.2, 0.12, 24), { x: 0, y: 0.06, z: 16.5 }),
      preparePart(new THREE.BoxGeometry(50, 0.12, 4.4), { x: 0, y: 0.06, z: -3.5 }),
      preparePart(new THREE.BoxGeometry(4.2, 0.12, 16), { x: -16, y: 0.06, z: -12 }),
      preparePart(new THREE.BoxGeometry(4.2, 0.12, 16), { x: 16, y: 0.06, z: -12 }),
    ];
    const paths = new THREE.Mesh(mergePartList(pathParts), walkwayMat);
    paths.receiveShadow = true;
    this.root.add(paths);

    // Tactile stone crosswalk strips along main entrance avenue
    const stripParts = [];
    for (let z = 6.5; z <= 25; z += 2.2) {
      stripParts.push(preparePart(new THREE.BoxGeometry(3.6, 0.14, 0.45), { x: 0, y: 0.075, z }));
    }
    const strips = new THREE.Mesh(
      mergePartList(stripParts),
      new THREE.MeshLambertMaterial({ color: 0xd9d4c7 })
    );
    strips.receiveShadow = true;
    this.root.add(strips);
  }

  _buildAcademicHall() {
    // 1. Cream sandstone walls + wing walls + portico pillars
    const wallParts = [
      // Central hall body
      preparePart(new THREE.BoxGeometry(20, 7.6, 9.6), { x: 0, y: 4.1, z: -20 }),
      // Left & right classroom wings (U-shaped campus feel)
      preparePart(new THREE.BoxGeometry(9, 6.2, 11.5), { x: -14.2, y: 3.4, z: -18.5 }),
      preparePart(new THREE.BoxGeometry(9, 6.2, 11.5), { x: 14.2, y: 3.4, z: -18.5 }),
      // Front entrance portico pillars
      preparePart(new THREE.BoxGeometry(0.65, 3.6, 0.65), { x: -3.2, y: 2.3, z: -13.4 }),
      preparePart(new THREE.BoxGeometry(0.65, 3.6, 0.65), { x: 3.2, y: 2.3, z: -13.4 }),
    ];
    const walls = new THREE.Mesh(
      mergePartList(wallParts),
      new THREE.MeshLambertMaterial({ color: 0xf2e6cf })
    );
    walls.castShadow = true;
    walls.receiveShadow = true;
    this.root.add(walls);

    // 2. Concrete plinth, stairs, horizontal facade trim & window frames
    const trimParts = [
      // Plinth base
      preparePart(new THREE.BoxGeometry(21, 0.55, 10.6), { x: 0, y: 0.28, z: -20 }),
      preparePart(new THREE.BoxGeometry(9.6, 0.5, 12.2), { x: -14.2, y: 0.25, z: -18.5 }),
      preparePart(new THREE.BoxGeometry(9.6, 0.5, 12.2), { x: 14.2, y: 0.25, z: -18.5 }),
      // 3 Entrance steps
      preparePart(new THREE.BoxGeometry(7.6, 0.2, 2.8), { x: 0, y: 0.1, z: -14.0 }),
      preparePart(new THREE.BoxGeometry(7.0, 0.2, 2.0), { x: 0, y: 0.3, z: -14.4 }),
      preparePart(new THREE.BoxGeometry(6.4, 0.2, 1.3), { x: 0, y: 0.5, z: -14.7 }),
      // Portico balcony/canopy slab
      preparePart(new THREE.BoxGeometry(8.2, 0.5, 3.0), { x: 0, y: 4.15, z: -14.0 }),
      // Horizontal floor belt & roof cornice
      preparePart(new THREE.BoxGeometry(20.5, 0.32, 10.0), { x: 0, y: 4.2, z: -20 }),
      preparePart(new THREE.BoxGeometry(20.8, 0.35, 10.3), { x: 0, y: 7.85, z: -20 }),
      preparePart(new THREE.BoxGeometry(9.5, 0.3, 12.0), { x: -14.2, y: 6.45, z: -18.5 }),
      preparePart(new THREE.BoxGeometry(9.5, 0.3, 12.0), { x: 14.2, y: 6.45, z: -18.5 }),
    ];

    // Window white frames (2 floors central + side wings)
    const centerWindowXs = [-7.2, -4.6, 4.6, 7.2];
    for (const wx of centerWindowXs) {
      trimParts.push(preparePart(new THREE.BoxGeometry(1.7, 1.9, 0.22), { x: wx, y: 2.4, z: -15.18 }));
      trimParts.push(preparePart(new THREE.BoxGeometry(1.7, 1.9, 0.22), { x: wx, y: 5.9, z: -15.18 }));
    }
    // Second floor center windows above portico
    for (const wx of [-1.8, 0, 1.8]) {
      trimParts.push(preparePart(new THREE.BoxGeometry(1.35, 1.75, 0.22), { x: wx, y: 5.9, z: -15.18 }));
    }
    // Wing front windows
    for (const sideX of [-14.2, 14.2]) {
      for (const offset of [-2.1, 2.1]) {
        trimParts.push(preparePart(new THREE.BoxGeometry(1.7, 1.85, 0.22), { x: sideX + offset, y: 2.2, z: -12.72 }));
        trimParts.push(preparePart(new THREE.BoxGeometry(1.7, 1.85, 0.22), { x: sideX + offset, y: 4.9, z: -12.72 }));
      }
    }

    const trim = new THREE.Mesh(
      mergePartList(trimParts),
      new THREE.MeshLambertMaterial({ color: 0xd9cfc0 })
    );
    trim.castShadow = true;
    trim.receiveShadow = true;
    this.root.add(trim);

    // 3. Tinted glass windows & main double entrance doors
    const glassParts = [
      preparePart(new THREE.BoxGeometry(2.8, 2.7, 0.24), { x: 0, y: 1.95, z: -15.14 }),
    ];
    for (const wx of centerWindowXs) {
      glassParts.push(preparePart(new THREE.BoxGeometry(1.36, 1.56, 0.26), { x: wx, y: 2.4, z: -15.14 }));
      glassParts.push(preparePart(new THREE.BoxGeometry(1.36, 1.56, 0.26), { x: wx, y: 5.9, z: -15.14 }));
    }
    for (const wx of [-1.8, 0, 1.8]) {
      glassParts.push(preparePart(new THREE.BoxGeometry(1.05, 1.45, 0.26), { x: wx, y: 5.9, z: -15.14 }));
    }
    for (const sideX of [-14.2, 14.2]) {
      for (const offset of [-2.1, 2.1]) {
        glassParts.push(preparePart(new THREE.BoxGeometry(1.36, 1.5, 0.26), { x: sideX + offset, y: 2.2, z: -12.68 }));
        glassParts.push(preparePart(new THREE.BoxGeometry(1.36, 1.5, 0.26), { x: sideX + offset, y: 4.9, z: -12.68 }));
      }
    }
    const glass = new THREE.Mesh(
      mergePartList(glassParts),
      new THREE.MeshLambertMaterial({ color: 0x3b6d88 })
    );
    this.root.add(glass);

    // 4. Stylized Terracotta Pitched Roofs
    const roofParts = [
      preparePart(new THREE.ConeGeometry(16.2, 3.2, 4), {
        x: 0,
        y: 9.6,
        z: -20,
        ry: Math.PI / 4,
        sx: 1.0,
        sy: 1.0,
        sz: 0.62,
      }),
      preparePart(new THREE.ConeGeometry(9.2, 2.4, 4), {
        x: -14.2,
        y: 7.75,
        z: -18.5,
        ry: Math.PI / 4,
        sx: 0.85,
        sy: 1.0,
        sz: 1.05,
      }),
      preparePart(new THREE.ConeGeometry(9.2, 2.4, 4), {
        x: 14.2,
        y: 7.75,
        z: -18.5,
        ry: Math.PI / 4,
        sx: 0.85,
        sy: 1.0,
        sz: 1.05,
      }),
      // Small portico roof pediment
      preparePart(new THREE.ConeGeometry(5.6, 1.35, 4), {
        x: 0,
        y: 5.05,
        z: -14.0,
        ry: Math.PI / 4,
        sx: 1.1,
        sy: 1.0,
        sz: 0.55,
      }),
    ];
    const roofs = new THREE.Mesh(
      mergePartList(roofParts),
      new THREE.MeshLambertMaterial({ color: 0xc2563f, flatShading: true })
    );
    roofs.castShadow = true;
    this.root.add(roofs);

    // 5. Vietnamese University Title Plaque above portico
    const signTex = createHallSignTexture();
    const hallSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.25, 0.25),
      [
        new THREE.MeshLambertMaterial({ color: 0x243b53 }),
        new THREE.MeshLambertMaterial({ color: 0x243b53 }),
        new THREE.MeshLambertMaterial({ color: 0x243b53 }),
        new THREE.MeshLambertMaterial({ color: 0x243b53 }),
        new THREE.MeshLambertMaterial({ map: signTex }),
        new THREE.MeshLambertMaterial({ color: 0x243b53 }),
      ]
    );
    hallSign.position.set(0, 4.5, -12.52);
    this.root.add(hallSign);
  }

  _buildPlantersAndCurbs() {
    // Raised stone planter boxes & plaza curbs (1 draw call)
    const curbParts = [
      // Left & right plaza planter frames
      preparePart(new THREE.BoxGeometry(4.4, 0.48, 4.4), { x: -8.6, y: 0.24, z: -8.8 }),
      preparePart(new THREE.BoxGeometry(4.4, 0.48, 4.4), { x: 8.6, y: 0.24, z: -8.8 }),
      preparePart(new THREE.BoxGeometry(4.4, 0.48, 4.4), { x: -8.6, y: 0.24, z: 2.0 }),
      preparePart(new THREE.BoxGeometry(4.4, 0.48, 4.4), { x: 8.6, y: 0.24, z: 2.0 }),
      // Walkway side curb borders
      preparePart(new THREE.BoxGeometry(0.42, 0.24, 21), { x: -3.2, y: 0.12, z: 15.5 }),
      preparePart(new THREE.BoxGeometry(0.42, 0.24, 21), { x: 3.2, y: 0.12, z: 15.5 }),
      // Entrance stone gate pillars in the foreground flanks
      preparePart(new THREE.BoxGeometry(1.1, 2.8, 1.1), { x: -4.4, y: 1.4, z: 24.5 }),
      preparePart(new THREE.BoxGeometry(1.1, 2.8, 1.1), { x: 4.4, y: 1.4, z: 24.5 }),
      // Low campus perimeter fence walls
      preparePart(new THREE.BoxGeometry(20, 0.85, 0.45), { x: -15, y: 0.42, z: 24.5 }),
      preparePart(new THREE.BoxGeometry(20, 0.85, 0.45), { x: 15, y: 0.42, z: 24.5 }),
    ];
    const curbs = new THREE.Mesh(
      mergePartList(curbParts),
      new THREE.MeshLambertMaterial({ color: 0xcfc5b6 })
    );
    curbs.castShadow = true;
    curbs.receiveShadow = true;
    this.root.add(curbs);

    // Rich dark soil inside the 4 courtyard planter boxes (1 draw call)
    const soilParts = [
      preparePart(new THREE.BoxGeometry(3.8, 0.42, 3.8), { x: -8.6, y: 0.28, z: -8.8 }),
      preparePart(new THREE.BoxGeometry(3.8, 0.42, 3.8), { x: 8.6, y: 0.28, z: -8.8 }),
      preparePart(new THREE.BoxGeometry(3.8, 0.42, 3.8), { x: -8.6, y: 0.28, z: 2.0 }),
      preparePart(new THREE.BoxGeometry(3.8, 0.42, 3.8), { x: 8.6, y: 0.28, z: 2.0 }),
    ];
    const soil = new THREE.Mesh(
      mergePartList(soilParts),
      new THREE.MeshLambertMaterial({ color: 0x5c4636 })
    );
    soil.receiveShadow = true;
    this.root.add(soil);
  }

  _buildInstancedTreesAndShrubs() {
    const dummy = new THREE.Object3D();

    // Archetype 1: Layered Round Canopy Campus Trees (multi-lobe crown + branch trunk)
    const roundTreeSpecs = [
      [-8.6, -8.8, 1.05, 0.2],
      [8.6, -8.8, 1.0, 1.4],
      [-8.6, 2.0, 0.95, 2.3],
      [8.6, 2.0, 1.08, 0.8],
      [-6.8, 11.5, 1.12, 1.9],
      [6.8, 11.5, 0.98, 2.8],
      [-19.5, 6.5, 1.25, 0.5],
      [19.5, 6.5, 1.2, 1.7],
      [-21, -7.5, 1.15, 2.1],
      [21, -7.5, 1.18, 0.9],
    ];

    const trunkGeo = mergePartList([
      preparePart(new THREE.CylinderGeometry(0.18, 0.3, 2.3, 6), { x: 0, y: 1.15, z: 0 }),
      preparePart(new THREE.CylinderGeometry(0.1, 0.14, 1.1, 5), { x: 0.32, y: 2.1, z: 0.1, rz: -0.55 }),
      preparePart(new THREE.CylinderGeometry(0.09, 0.13, 1.0, 5), { x: -0.28, y: 2.0, z: -0.15, rz: 0.5 }),
    ]);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6f4d36 });
    const roundTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, roundTreeSpecs.length);
    roundTrunks.castShadow = true;

    const canopyGeo = mergePartList([
      preparePart(new THREE.IcosahedronGeometry(1.35, 1), { x: 0, y: 3.3, z: 0 }),
      preparePart(new THREE.IcosahedronGeometry(0.95, 1), { x: 0.85, y: 2.95, z: 0.35 }),
      preparePart(new THREE.IcosahedronGeometry(0.9, 1), { x: -0.78, y: 2.9, z: -0.3 }),
      preparePart(new THREE.IcosahedronGeometry(0.85, 1), { x: 0.1, y: 3.95, z: -0.25 }),
    ]);
    const canopyMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      flatShading: true,
    });
    const roundCanopies = new THREE.InstancedMesh(canopyGeo, canopyMat, roundTreeSpecs.length);
    roundCanopies.castShadow = true;

    const greens = [new THREE.Color(0x4a8f49), new THREE.Color(0x5da14f), new THREE.Color(0x3f7e47)];
    roundTreeSpecs.forEach(([x, z, scale, rotY], idx) => {
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      roundTrunks.setMatrixAt(idx, dummy.matrix);
      roundCanopies.setMatrixAt(idx, dummy.matrix);
      roundCanopies.setColorAt(idx, greens[idx % greens.length]);
    });
    roundTrunks.instanceMatrix.needsUpdate = true;
    roundCanopies.instanceMatrix.needsUpdate = true;
    roundCanopies.instanceColor.needsUpdate = true;
    this.root.add(roundTrunks, roundCanopies);

    // Archetype 2: Tall Tapered Stylized Cypress/Pine Trees along avenues & corners
    const tallTreeSpecs = [
      [-6.8, 19.5, 1.1],
      [6.8, 19.5, 1.0],
      [-23, -17, 1.25],
      [23, -17, 1.2],
      [-24, 15, 1.15],
      [24, 15, 1.15],
      [-12, -28, 1.3],
      [12, -28, 1.3],
    ];
    const tallTrunkGeo = new THREE.CylinderGeometry(0.16, 0.25, 1.8, 6);
    const tallTrunks = new THREE.InstancedMesh(tallTrunkGeo, trunkMat, tallTreeSpecs.length);
    tallTrunks.castShadow = true;

    const pineGeo = mergePartList([
      preparePart(new THREE.ConeGeometry(1.35, 2.5, 7), { x: 0, y: 2.3, z: 0 }),
      preparePart(new THREE.ConeGeometry(1.05, 2.2, 7), { x: 0, y: 3.55, z: 0, ry: 0.4 }),
      preparePart(new THREE.ConeGeometry(0.7, 1.8, 7), { x: 0, y: 4.65, z: 0, ry: 0.8 }),
    ]);
    const pineMat = new THREE.MeshLambertMaterial({ color: 0x2f6b47, flatShading: true });
    const tallCanopies = new THREE.InstancedMesh(pineGeo, pineMat, tallTreeSpecs.length);
    tallCanopies.castShadow = true;

    tallTreeSpecs.forEach(([x, z, scale], idx) => {
      dummy.position.set(x, 0.9 * scale, z);
      dummy.rotation.set(0, idx * 0.6, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      tallTrunks.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 0, z);
      dummy.updateMatrix();
      tallCanopies.setMatrixAt(idx, dummy.matrix);
    });
    tallTrunks.instanceMatrix.needsUpdate = true;
    tallCanopies.instanceMatrix.needsUpdate = true;
    this.root.add(tallTrunks, tallCanopies);

    // Archetype 3: Planter Shrubs & Flower Clusters inside planters and beside stairs
    const shrubPositions = [
      [-9.7, 0.55, -9.8, 0.9],
      [-7.5, 0.55, -7.8, 0.8],
      [9.7, 0.55, -9.8, 0.85],
      [7.5, 0.55, -7.8, 0.9],
      [-9.7, 0.55, 1.0, 0.85],
      [-7.5, 0.55, 3.0, 0.8],
      [9.7, 0.55, 1.0, 0.9],
      [7.5, 0.55, 3.0, 0.85],
      [-4.6, 0.35, -13.6, 1.0],
      [4.6, 0.35, -13.6, 1.0],
      [-10.2, 0.35, -12.6, 0.95],
      [10.2, 0.35, -12.6, 0.95],
    ];
    const shrubGeo = mergePartList([
      preparePart(new THREE.IcosahedronGeometry(0.55, 0), { x: 0, y: 0.32, z: 0 }),
      preparePart(new THREE.IcosahedronGeometry(0.38, 0), { x: 0.38, y: 0.24, z: 0.2 }),
      preparePart(new THREE.IcosahedronGeometry(0.35, 0), { x: -0.35, y: 0.22, z: -0.18 }),
    ]);
    const shrubMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
    const shrubs = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubPositions.length);
    const shrubColors = [
      new THREE.Color(0x63a64b),
      new THREE.Color(0x4f9147),
      new THREE.Color(0xd9738c),
      new THREE.Color(0xe6ad4c),
    ];

    shrubPositions.forEach(([x, y, z, scale], idx) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, idx * 0.9, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      shrubs.setMatrixAt(idx, dummy.matrix);
      shrubs.setColorAt(idx, shrubColors[idx % shrubColors.length]);
    });
    shrubs.instanceMatrix.needsUpdate = true;
    shrubs.instanceColor.needsUpdate = true;
    this.root.add(shrubs);
  }

  _buildCampusProps() {
    const dummy = new THREE.Object3D();

    // 1. Slatted Campus Benches (wood + stone leg frame)
    const benchWoodGeo = mergePartList([
      preparePart(new THREE.BoxGeometry(2.3, 0.1, 0.58), { x: 0, y: 0.48, z: 0 }),
      preparePart(new THREE.BoxGeometry(2.3, 0.42, 0.1), { x: 0, y: 0.78, z: -0.25, rx: -0.15 }),
    ]);
    const benchLegGeo = mergePartList([
      preparePart(new THREE.BoxGeometry(0.16, 0.45, 0.52), { x: -0.9, y: 0.225, z: 0 }),
      preparePart(new THREE.BoxGeometry(0.16, 0.45, 0.52), { x: 0.9, y: 0.225, z: 0 }),
    ]);

    const benchPlacements = [
      [-5.6, 0.14, -8.8, Math.PI / 2],
      [5.6, 0.14, -8.8, -Math.PI / 2],
      [-5.6, 0.14, 2.0, Math.PI / 2],
      [5.6, 0.14, 2.0, -Math.PI / 2],
      [-4.2, 0.12, 11.5, Math.PI / 2],
      [4.2, 0.12, 11.5, -Math.PI / 2],
    ];
    const benchWoods = new THREE.InstancedMesh(
      benchWoodGeo,
      new THREE.MeshLambertMaterial({ color: 0xa66b41 }),
      benchPlacements.length
    );
    const benchLegs = new THREE.InstancedMesh(
      benchLegGeo,
      new THREE.MeshLambertMaterial({ color: 0x454d59 }),
      benchPlacements.length
    );
    benchWoods.castShadow = true;
    benchLegs.castShadow = true;

    benchPlacements.forEach(([x, y, z, rotY], idx) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      benchWoods.setMatrixAt(idx, dummy.matrix);
      benchLegs.setMatrixAt(idx, dummy.matrix);
    });
    benchWoods.instanceMatrix.needsUpdate = true;
    benchLegs.instanceMatrix.needsUpdate = true;
    this.root.add(benchWoods, benchLegs);

    // 2. Stylized Campus Street Lamps (poles + glowing lantern heads + warm ground pool)
    const lampSpecs = [
      [-3.8, 7.0, 0],
      [3.8, 7.0, Math.PI],
      [-3.8, 17.5, 0],
      [3.8, 17.5, Math.PI],
      [-10.2, -5.6, -Math.PI / 2],
      [10.2, -5.6, Math.PI / 2],
    ];
    const poleGeo = mergePartList([
      preparePart(new THREE.CylinderGeometry(0.14, 0.2, 0.4, 6), { x: 0, y: 0.2, z: 0 }),
      preparePart(new THREE.CylinderGeometry(0.07, 0.1, 3.8, 6), { x: 0, y: 2.1, z: 0 }),
      preparePart(new THREE.BoxGeometry(0.95, 0.08, 0.08), { x: 0.42, y: 3.92, z: 0 }),
      preparePart(new THREE.ConeGeometry(0.28, 0.2, 6), { x: 0.85, y: 3.82, z: 0 }),
    ]);
    const poles = new THREE.InstancedMesh(
      poleGeo,
      new THREE.MeshLambertMaterial({ color: 0x2e3742 }),
      lampSpecs.length
    );
    poles.castShadow = true;

    const lanternGeo = new THREE.CylinderGeometry(0.18, 0.14, 0.26, 6);
    this.lampGlassMat = new THREE.MeshBasicMaterial({ color: 0xffdf9e });
    const lanterns = new THREE.InstancedMesh(lanternGeo, this.lampGlassMat, lampSpecs.length);

    const poolTex = createRadialDiscTexture('rgba(255, 224, 150, 0.45)', 'rgba(255, 200, 110, 0.12)');
    this.lampPoolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.08,
    });
    const poolGeo = new THREE.PlaneGeometry(5.2, 5.2);
    const lampPools = new THREE.InstancedMesh(poolGeo, this.lampPoolMat, lampSpecs.length);

    lampSpecs.forEach(([x, z, rotY], idx) => {
      dummy.position.set(x, 0.12, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      poles.setMatrixAt(idx, dummy.matrix);

      // Lantern bulb offset matches arm tip (0.85m along local +X)
      const lx = x + Math.cos(rotY) * 0.85;
      const lz = z - Math.sin(rotY) * 0.85;
      dummy.position.set(lx, 3.72, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      lanterns.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(lx, 0.15, lz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      lampPools.setMatrixAt(idx, dummy.matrix);
    });
    poles.instanceMatrix.needsUpdate = true;
    lanterns.instanceMatrix.needsUpdate = true;
    lampPools.instanceMatrix.needsUpdate = true;
    this.root.add(poles, lanterns, lampPools);

    // 3. Vietnamese Directional Campus Signpost near main plaza entrance
    const signGroup = new THREE.Group();
    signGroup.position.set(-4.3, 0, 4.3);
    signGroup.rotation.y = 0.35;

    const signFrame = new THREE.Mesh(
      mergePartList([
        preparePart(new THREE.CylinderGeometry(0.06, 0.07, 2.25, 6), { x: -0.95, y: 1.12, z: 0 }),
        preparePart(new THREE.CylinderGeometry(0.06, 0.07, 2.25, 6), { x: 0.95, y: 1.12, z: 0 }),
        preparePart(new THREE.BoxGeometry(2.15, 0.12, 0.12), { x: 0, y: 2.2, z: 0 }),
      ]),
      new THREE.MeshLambertMaterial({ color: 0x3b4856 })
    );
    signFrame.castShadow = true;

    const signTex = createSignpostTexture();
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.95, 1.0, 0.08),
      [
        new THREE.MeshLambertMaterial({ color: 0x1e3547 }),
        new THREE.MeshLambertMaterial({ color: 0x1e3547 }),
        new THREE.MeshLambertMaterial({ color: 0x1e3547 }),
        new THREE.MeshLambertMaterial({ color: 0x1e3547 }),
        new THREE.MeshLambertMaterial({ map: signTex }),
        new THREE.MeshLambertMaterial({ color: 0x1e3547 }),
      ]
    );
    signBoard.position.set(0, 1.62, 0);
    signBoard.castShadow = true;

    signGroup.add(signFrame, signBoard);
    this.root.add(signGroup);
  }

  _buildSkyline() {
    // Low-poly surrounding dorms & city buildings with subtle color diversity
    const buildingSpecs = [
      [-34, 11, -34, 9, 9, 0xd4cbc2],
      [-38, 15, -18, 8, 10, 0xbec9d6],
      [-35, 9, -2, 8, 8, 0xd9c2ad],
      [-36, 13, 16, 9, 9, 0xc3cdd6],
      [34, 12, -34, 9, 9, 0xc9d3dc],
      [38, 16, -16, 9, 10, 0xd8c6b8],
      [35, 10, 2, 8, 8, 0xbfd0d4],
      [36, 14, 18, 9, 9, 0xd6cec4],
      [-18, 14, -40, 11, 8, 0xc3ccd6],
      [18, 17, -40, 11, 8, 0xd2c4b4],
    ];

    const bodyGeo = new THREE.BoxGeometry(1, 1, 1);
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const buildings = new THREE.InstancedMesh(bodyGeo, bodyMat, buildingSpecs.length);

    const roofCapGeo = new THREE.BoxGeometry(1.06, 0.45, 1.06);
    const roofCapMat = new THREE.MeshLambertMaterial({ color: 0x738294 });
    const roofCaps = new THREE.InstancedMesh(roofCapGeo, roofCapMat, buildingSpecs.length);

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    buildingSpecs.forEach(([x, h, z, w, d, hex], idx) => {
      dummy.position.set(x, h / 2, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      buildings.setMatrixAt(idx, dummy.matrix);
      buildings.setColorAt(idx, color.setHex(hex));

      dummy.position.set(x, h + 0.22, z);
      dummy.scale.set(w, 1, d);
      dummy.updateMatrix();
      roofCaps.setMatrixAt(idx, dummy.matrix);
    });

    buildings.instanceMatrix.needsUpdate = true;
    buildings.instanceColor.needsUpdate = true;
    roofCaps.instanceMatrix.needsUpdate = true;
    this.root.add(buildings, roofCaps);
  }

  updateMoodVisuals(lampGlow) {
    if (this.lampPoolMat) {
      this.lampPoolMat.opacity = lampGlow * 0.85;
    }
    if (this.lampGlassMat) {
      // Shift lantern brightness subtly from soft warm ivory in daytime to bright warm amber at night
      const brightness = 0.7 + lampGlow * 0.3;
      this.lampGlassMat.color.setRGB(brightness, brightness * 0.88, brightness * 0.62);
    }
  }

  _registerCollisions(world) {
    world.setBounds({ minX: -27, maxX: 27, minZ: -24, maxZ: 23.6 });

    // Walkable paved surfaces & entrance steps
    world.addElevationZone({ minX: -3.2, maxX: 3.2, minZ: 4.5, maxZ: 26, y: 0.12 });
    world.addElevationZone({ minX: -25, maxX: 25, minZ: -5.7, maxZ: -1.3, y: 0.12 });
    world.addElevationZone({ minX: -11, maxX: 11, minZ: -12.0, maxZ: 5.0, y: 0.14 });
    world.addElevationZone({ minX: -3.8, maxX: 3.8, minZ: -15.4, maxZ: -12.6, y: 0.2 });
    world.addElevationZone({ minX: -3.5, maxX: 3.5, minZ: -15.4, maxZ: -13.4, y: 0.4 });
    world.addElevationZone({ minX: -3.2, maxX: 3.2, minZ: -15.4, maxZ: -14.05, y: 0.6 });

    // Main Academic Hall & wings (block both player and camera)
    world.addCenteredBox(0, -20, 20.8, 10.4, 9.5, true);
    world.addCenteredBox(-14.2, -18.5, 9.6, 12.2, 7.5, true);
    world.addCenteredBox(14.2, -18.5, 9.6, 12.2, 7.5, true);
    world.addCenteredBox(-3.2, -13.4, 0.72, 0.72, 4.2, true);
    world.addCenteredBox(3.2, -13.4, 0.72, 0.72, 4.2, true);

    // Entrance gate pillars
    world.addCenteredBox(-4.4, 24.5, 1.2, 1.2, 3.0, true);
    world.addCenteredBox(4.4, 24.5, 1.2, 1.2, 3.0, true);

    // Planter boxes (block player & low camera angles)
    world.addCenteredBox(-8.6, -8.8, 4.4, 4.4, 0.8, true);
    world.addCenteredBox(8.6, -8.8, 4.4, 4.4, 0.8, true);
    world.addCenteredBox(-8.6, 2.0, 4.4, 4.4, 0.8, true);
    world.addCenteredBox(8.6, 2.0, 4.4, 4.4, 0.8, true);

    // Campus benches
    const benchBoxes = [
      [-5.6, -8.8, 0.7, 2.3],
      [5.6, -8.8, 0.7, 2.3],
      [-5.6, 2.0, 0.7, 2.3],
      [5.6, 2.0, 0.7, 2.3],
      [-4.2, 11.5, 0.7, 2.3],
      [4.2, 11.5, 0.7, 2.3],
    ];
    for (const [bx, bz, bw, bd] of benchBoxes) {
      world.addCenteredBox(bx, bz, bw, bd, 0.9, true);
    }

    // Street lamp poles & signpost
    const poleCoords = [
      [-3.8, 7.0],
      [3.8, 7.0],
      [-3.8, 17.5],
      [3.8, 17.5],
      [-10.2, -5.6],
      [10.2, -5.6],
    ];
    for (const [px, pz] of poleCoords) {
      world.addCenteredBox(px, pz, 0.45, 0.45, 4.0, true);
    }
    world.addCenteredBox(-4.3, 4.3, 2.1, 0.45, 2.3, true);

    // Tree trunks (only trunks block player/camera, including the 4 courtyard planter trees)
    const treeTrunks = [
      [-8.6, -8.8],
      [8.6, -8.8],
      [-8.6, 2.0],
      [8.6, 2.0],
      [-6.8, 11.5],
      [6.8, 11.5],
      [-19.5, 6.5],
      [19.5, 6.5],
      [-21, -7.5],
      [21, -7.5],
      [-6.8, 19.5],
      [6.8, 19.5],
      [-23, -17],
      [23, -17],
      [-24, 15],
      [24, 15],
    ];
    for (const [tx, tz] of treeTrunks) {
      world.addCenteredBox(tx, tz, 0.75, 0.75, 4.0, true);
    }

    // Campus interactable landmarks
    world.addInteractable({
      id: 'signpost',
      label: 'Xem Biển chỉ dẫn khuôn viên',
      description: '↑ Giảng đường A (đi thẳng kẻo lạc). ← Khu tự học (nơi vở sạch hơn giấc mơ). → Phòng Cố vấn (cứu cánh hợp pháp). Minh nghĩ: "Lúc đi lạc mới thấy tấm biển này đáng giá hơn Google Maps!"',
      x: -4.3,
      z: 4.3,
      radius: 2.7,
    });
    world.addInteractable({
      id: 'hall_entrance',
      label: 'Kiểm tra cửa Giảng đường Trung tâm',
      description: 'Khu giảng đường chính nơi diễn ra các buổi học năm nhất. Cô Hương đang đứng ngay trước sảnh. (Sáng nay ngủ quên, Minh đã lập kỷ lục chạy từ ký túc xá tới đây trong 4 phút rưỡi.)',
      x: 0,
      z: -13.6,
      radius: 2.8,
    });
    world.addInteractable({
      id: 'plaza_bench',
      label: 'Nghỉ chân bên Ghế đá sân trường',
      description: 'Góc hóng gió chuẩn sinh viên. Minh vừa mở ví thấy còn đúng 12 nghìn lẻ — thì mẹ gọi tới hỏi: "Con ăn uống đầy đủ chưa?". Minh: "Dạ rồi mẹ… no bằng niềm tin ạ!"',
      x: 5.6,
      z: 2.0,
      radius: 2.5,
    });
  }

  dispose() {
    disposeObject3D(this.root);
    this.lampGlassMat = null;
    this.lampPoolMat = null;
  }
}

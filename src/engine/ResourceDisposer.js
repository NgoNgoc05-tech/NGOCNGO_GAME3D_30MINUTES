const TEXTURE_MAP_KEYS = [
  'map',
  'alphaMap',
  'aoMap',
  'bumpMap',
  'displacementMap',
  'emissiveMap',
  'envMap',
  'lightMap',
  'metalnessMap',
  'normalMap',
  'roughnessMap',
  'specularMap',
];

/**
 * Dispose a single Three.js material and any textures attached to it.
 */
function disposeMaterial(material, disposedMaterials, disposedTextures) {
  if (!material || disposedMaterials.has(material)) {
    return;
  }
  disposedMaterials.add(material);

  for (const key of TEXTURE_MAP_KEYS) {
    const texture = material[key];
    if (texture && typeof texture.dispose === 'function' && !disposedTextures.has(texture)) {
      disposedTextures.add(texture);
      texture.dispose();
    }
  }

  if (typeof material.dispose === 'function') {
    material.dispose();
  }
}

/**
 * Recursively dispose geometries, materials, and textures under an Object3D.
 */
export function disposeObject3D(root) {
  if (!root) {
    return;
  }

  const disposedGeometries = new Set();
  const disposedMaterials = new Set();
  const disposedTextures = new Set();

  root.traverse((node) => {
    if (node.geometry && typeof node.geometry.dispose === 'function') {
      if (!disposedGeometries.has(node.geometry)) {
        disposedGeometries.add(node.geometry);
        node.geometry.dispose();
      }
    }

    if (Array.isArray(node.material)) {
      for (const mat of node.material) {
        disposeMaterial(mat, disposedMaterials, disposedTextures);
      }
    } else if (node.material) {
      disposeMaterial(node.material, disposedMaterials, disposedTextures);
    }

    if (typeof node.dispose === 'function' && node !== root) {
      node.dispose();
    }
  });
}

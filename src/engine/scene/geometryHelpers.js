import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Transform and normalize a BufferGeometry to non-indexed form so multiple
 * primitives can be safely merged into a single draw call.
 */
export function preparePart(geometry, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const mat4 = new THREE.Matrix4();
  const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  mat4.compose(new THREE.Vector3(x, y, z), quat, new THREE.Vector3(sx, sy, sz));
  geometry.applyMatrix4(mat4);

  const nonIndexed = geometry.index ? geometry.toNonIndexed() : geometry;
  if (nonIndexed !== geometry) {
    geometry.dispose();
  }
  return nonIndexed;
}

/**
 * Merge an array of prepared non-indexed geometries and dispose the source parts.
 */
export function mergePartList(parts) {
  const validParts = parts.filter(Boolean);
  if (validParts.length === 0) {
    return null;
  }
  const merged = mergeGeometries(validParts, false);
  for (const part of validParts) {
    part.dispose();
  }
  return merged;
}

/**
 * Soft circular radial texture (64x64) for ground blob shadows or lamp pools.
 */
export function createRadialDiscTexture(innerColor, midColor) {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    3,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, innerColor);
  gradient.addColorStop(0.55, midColor);
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Subtle stylized courtyard stone tile texture (512x512).
 */
export function createPlazaTileTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ddd4c4';
  ctx.fillRect(0, 0, size, size);

  const step = 64;
  for (let row = 0; row < size / step; row += 1) {
    for (let col = 0; col < size / step; col += 1) {
      const shade = ((row + col) % 2 === 0 ? 4 : -5) + ((row * 7 + col * 13) % 7) - 3;
      const r = 221 + shade;
      const g = 212 + shade;
      const b = 196 + shade;
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(col * step + 2, row * step + 2, step - 4, step - 4);
    }
  }

  ctx.strokeStyle = 'rgba(130, 118, 102, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 3.5);
  return texture;
}

/**
 * Subtle stylized grass texture (512x512) so lawns feel organic rather than flat plastic.
 */
export function createGrassTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#5d9652';
  ctx.fillRect(0, 0, size, size);

  const patches = 140;
  for (let i = 0; i < patches; i += 1) {
    const px = ((i * 73) % 500) + 6;
    const py = ((i * 139) % 500) + 6;
    const rw = 18 + (i % 4) * 10;
    const rh = 12 + (i % 3) * 8;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(112, 173, 88, 0.28)' : 'rgba(72, 126, 62, 0.22)';
    ctx.fillRect(px, py, rw, rh);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  return texture;
}

/**
 * Crisp Vietnamese campus directional signboard texture (512x256).
 */
export function createSignpostTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e3547';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#e7c17a';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = '#f6efe2';
  ctx.font = 'bold 26px Segoe UI, sans-serif';
  ctx.fillText('KHUÔN VIÊN ĐẠI HỌC', 34, 56);

  ctx.fillStyle = '#8be0c8';
  ctx.font = '600 22px Segoe UI, sans-serif';
  ctx.fillText('↑  GIẢNG ĐƯỜNG A', 34, 112);

  ctx.fillStyle = '#f4d38a';
  ctx.fillText('←  KHU TỰ HỌC & THƯ VIỆN', 34, 158);

  ctx.fillStyle = '#d7e6f5';
  ctx.fillText('→  PHÒNG CỐ VẤN SINH VIÊN', 34, 204);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Main university facade title plaque texture (512x128).
 */
export function createHallSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#243b53';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#e8c474';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#f8f3e8';
  ctx.font = 'bold 34px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GIẢNG ĐƯỜNG TRUNG TÂM', 256, 66);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

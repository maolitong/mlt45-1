import * as THREE from 'three';

export const COLORS = {
  accent: 0x00e5ff,
  accentDim: 0x00a5b8,
  warning: 0xff9800,
  danger: 0xff3366,
  success: 0x00e676,
  terrain: 0x1a3050,
  terrainWire: 0x2a5080,
  droneBody: 0x405060,
  droneAccent: 0x00e5ff,
  pathGlow: 0x00e5ff,
  noflyForbidden: 0xff3366,
  noflyWarning: 0xff9800,
  grid: 0x2a4a7a,
};

export function createGlowMaterial(color: number, intensity = 2): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    metalness: 0.2,
    roughness: 0.3,
    transparent: true,
    opacity: 0.95,
  });
}

export function createLineMaterial(color: number, opacity = 1): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({ color, transparent: true, opacity });
}

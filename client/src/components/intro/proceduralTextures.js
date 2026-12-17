import * as THREE from 'three';

/**
 * Generates a tileable pebble-leather normal/bump texture for the camera handgrip and focus rubber.
 */
export function createGripBumpTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random pebbles for consistent tactile leather look
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 1800; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.6 + rand() * 2.6;
    const shade = Math.floor(140 + rand() * 110);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgb(${shade},${shade},${shade})`);
    grad.addColorStop(1, 'rgba(60,60,60,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/**
 * Generates subtle micro-brushed metal roughness streaks for magnesium-alloy surfaces.
 */
export function createBrushedMetalTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let y = 0; y < size; y += 1) {
    const val = Math.floor(105 + rand() * 55);
    ctx.fillStyle = `rgb(${val},${val},${val})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Generates a realistic 35mm perforated celluloid strip alpha + frame mask texture.
 */
export function createFilmStripBaseTexture() {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep warm amber-black film base
  ctx.fillStyle = '#18110c';
  ctx.fillRect(0, 0, w, h);

  // Subtle golden edge border lines
  ctx.strokeStyle = 'rgba(201, 155, 99, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 34, w - 8, h - 68);

  // Punch clear sprocket holes along top and bottom tracks
  ctx.globalCompositeOperation = 'destination-out';
  const holeW = 14;
  const holeH = 18;
  for (let x = 14; x < w - 14; x += 32) {
    // Top sprocket row
    ctx.beginPath();
    ctx.roundRect(x, 10, holeW, holeH, 3);
    ctx.fill();
    // Bottom sprocket row
    ctx.beginPath();
    ctx.roundRect(x, h - 10 - holeH, holeW, holeH, 3);
    ctx.fill();
  }

  // Frame numbers & subtle film edge markings
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(218, 173, 110, 0.72)';
  ctx.font = '600 11px sans-serif';
  for (let f = 0; f < 4; f += 1) {
    const fx = 28 + f * 248;
    ctx.fillText(`DELIGHT 35MM  ·  0${f + 1}A`, fx, 248);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

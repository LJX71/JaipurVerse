import * as THREE from 'three';

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Generates a seamless tileable tangent-space normal map for Man Sagar Lake waves.
 */
export function createWaterNormalTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const height = new Float32Array(size * size);

  const twoPi = Math.PI * 2;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let h = 0;
      h += Math.sin(twoPi * (u * 2 + v * 1) + 0.4) * 0.35;
      h += Math.cos(twoPi * (u * 3 - v * 2) + 1.1) * 0.25;
      h += Math.sin(twoPi * (u * 5 + v * 4) + 2.3) * 0.16;
      h += Math.cos(twoPi * (u * 7 - v * 6) + 0.7) * 0.1;
      h += Math.sin(twoPi * (u * 11 + v * 9) + 1.9) * 0.06;
      h += Math.cos(twoPi * (u * 14 - v * 13) + 3.1) * 0.04;
      height[y * size + x] = h;
    }
  }

  const strength = 2.8;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dX = (height[y * size + xp] - height[y * size + xm]) * strength;
      const dY = (height[yp * size + x] - height[ym * size + x]) * strength;

      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx /= len;
      ny /= len;
      nz /= len;

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Jaipur sandstone ashlar blocks with natural mineral variation and mortar joints.
 */
export function createSandstoneTexture(
  baseHex = '#dda06b',
  altHex = '#d18d58',
  mortarHex = '#b37547',
  repeatX = 4,
  repeatY = 2,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = mortarHex;
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const jitter = hash2D(c + 13, r + 7);
      ctx.fillStyle = jitter > 0.45 ? baseHex : altHex;
      ctx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

      ctx.fillStyle = jitter > 0.5 ? 'rgba(255, 240, 220, 0.08)' : 'rgba(90, 45, 20, 0.08)';
      ctx.fillRect(bx + 4, by + 4 + jitter * 14, colW - 8, rowH * 0.35);
    }
  }

  for (let i = 0; i < 3800; i++) {
    const gx = hash2D(i, 1) * size;
    const gy = hash2D(i, 2) * size;
    const light = hash2D(i, 3) > 0.5;
    ctx.fillStyle = light ? 'rgba(255,245,230,0.06)' : 'rgba(65,30,15,0.06)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Jaipur Pink City Bazaar terracotta-pink lime plaster texture with delicate white chunam stone borders.
 * Note: Windows and arches are modelled as genuine 3D recessed architectural elements rather than flat painted boxes.
 */
export function createPinkCityFacadeTexture(repeatX = 2, repeatY = 1): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Authentic Jaipur terracotta pink lime plaster
  ctx.fillStyle = '#d47c6d';
  ctx.fillRect(0, 0, size, size);

  // Subtle mineral plaster variation & weathering
  for (let i = 0; i < 3600; i++) {
    const x = hash2D(i, 101) * size;
    const y = hash2D(i, 102) * size;
    ctx.fillStyle = hash2D(i, 103) > 0.5 ? 'rgba(255,238,224,0.07)' : 'rgba(115,46,36,0.065)';
    ctx.fillRect(x, y, 4, 4);
  }

  // Subtle coursed ashlar mortar striations
  ctx.strokeStyle = 'rgba(145, 65, 52, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 32; y < size; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Crisp white lime-mortar heritage framing bands & horizontal cornice trim
  ctx.strokeStyle = '#f6ede2';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 10, size - 16, size - 20);

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.46);
  ctx.lineTo(size, size * 0.46);
  ctx.stroke();

  // Delicate Rajput geometric chevron/lotus frieze along cornice band
  ctx.strokeStyle = 'rgba(246, 237, 226, 0.55)';
  ctx.lineWidth = 2.5;
  for (let x = 24; x < size; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x - 10, size * 0.46 + 14);
    ctx.lineTo(x, size * 0.46 + 4);
    ctx.lineTo(x + 10, size * 0.46 + 14);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Diagonal sandstone & dark slate geometric paving seen on the Jal Mahal viewpoint terrace.
 */
export function createDiagonalTerraceTexture(repeatX = 4, repeatY = 3): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d7be9b';
  ctx.fillRect(0, 0, size, size);

  const half = size / 2;
  ctx.fillStyle = '#465463';
  ctx.beginPath();
  ctx.moveTo(half, 0);
  ctx.lineTo(size, half);
  ctx.lineTo(half, size);
  ctx.lineTo(0, half);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#cbb08a';
  ctx.beginPath();
  ctx.moveTo(half, half - half * 0.55);
  ctx.lineTo(half + half * 0.55, half);
  ctx.lineTo(half, half + half * 0.55);
  ctx.lineTo(half - half * 0.55, half);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(70, 58, 46, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, size);
  ctx.moveTo(size, 0);
  ctx.lineTo(0, size);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Pink-sandstone promenade & city sidewalk paver texture.
 */
export function createPromenadeStoneTexture(repeatX = 32, repeatY = 5): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b98972';
  ctx.fillRect(0, 0, size, size);

  const tiles = 8;
  const step = size / tiles;
  const tones = ['#d7a68d', '#cf9c82', '#c89177', '#dcb097'];

  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const idx = Math.floor(hash2D(x * 3 + 1, y * 5 + 2) * tones.length);
      ctx.fillStyle = tones[idx];
      ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Asphalt road texture with fine mineral aggregate and subtle lane wear.
 */
export function createAsphaltTexture(repeatX = 28, repeatY = 3): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2d3138';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4800; i++) {
    const x = hash2D(i, 71) * size;
    const y = hash2D(i, 72) * size;
    const v = 34 + Math.floor(hash2D(i, 73) * 44);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tyre wear tracks
  ctx.fillStyle = 'rgba(20, 22, 26, 0.16)';
  ctx.fillRect(0, size * 0.22, size, size * 0.12);
  ctx.fillRect(0, size * 0.66, size, size * 0.12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Carved Rajasthani pink-sandstone Jaali lattice balustrade texture with alpha cutouts.
 */
export function createJaaliBalustradeTexture(): {
  map: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
} {
  const w = 256;
  const h = 128;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cctx = colorCanvas.getContext('2d')!;

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const actx = alphaCanvas.getContext('2d')!;

  cctx.fillStyle = '#d38a7c';
  cctx.fillRect(0, 0, w, h);
  cctx.strokeStyle = '#e5a496';
  cctx.lineWidth = 6;
  cctx.strokeRect(6, 6, w - 12, h - 12);

  actx.fillStyle = '#ffffff';
  actx.fillRect(0, 0, w, h);

  const padX = 20;
  const padY = 18;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;
  const cols = 6;
  const rows = 3;
  const cw = innerW / cols;
  const ch = innerH / rows;

  actx.fillStyle = '#000000';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = padX + (c + 0.5) * cw;
      const cy = padY + (r + 0.5) * ch;
      const rx = cw * 0.28;
      const ry = ch * 0.28;
      actx.beginPath();
      actx.moveTo(cx, cy - ry);
      actx.lineTo(cx + rx, cy);
      actx.lineTo(cx, cy + ry);
      actx.lineTo(cx - rx, cy);
      actx.closePath();
      actx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.anisotropy = 4;
  alphaMap.needsUpdate = true;

  return { map, alphaMap };
}

/**
 * Hand-painted Rajasthani stall / shop signboard texture.
 */
export function createSignTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  borderColor: string,
  textColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(title, 256, 84);

  ctx.fillStyle = borderColor;
  ctx.font = 'bold 22px Inter, sans-serif';
  ctx.fillText(subtitle, 256, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Colorful Rajasthani Bandhani textile banner texture for Bapu Bazaar shops.
 */
export function createBandhaniFabricTexture(
  primaryHex: string,
  secondaryHex: string,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = secondaryHex;
  ctx.lineWidth = 4;
  for (let y = 24; y < size; y += 48) {
    for (let x = 24; x < size; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, y - 14);
      ctx.lineTo(x + 14, y);
      ctx.lineTo(x, y + 14);
      ctx.lineTo(x - 14, y);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#fff3d1';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Patrika Gate hand-painted Rajasthani floral & geometric fresco texture.
 */
export function createPatrikaFrescoTexture(
  baseHex: string,
  accentHex: string,
  trimHex: string,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8f0e3';
  ctx.fillRect(0, 0, size, size);

  // Outer painted Rajput border
  ctx.strokeStyle = baseHex;
  ctx.lineWidth = 16;
  ctx.strokeRect(10, 10, size - 20, size - 20);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 5;
  ctx.strokeRect(26, 26, size - 52, size - 52);

  // Central Jaipur lotus & peacock mandala motif
  const cx = size / 2;
  const cy = size / 2;
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    const px = cx + Math.cos(ang) * 52;
    const py = cy + Math.sin(ang) * 52;
    ctx.fillStyle = a % 2 === 0 ? baseHex : accentHex;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = trimHex;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = baseHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * World Trade Park reflective sapphire-teal architectural glass curtain-wall texture.
 */
export function createModernGlassGridTexture(repeatX = 4, repeatY = 6): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#07365c');
  grad.addColorStop(0.38, '#105c8e');
  grad.addColorStop(0.68, '#187ab0');
  grad.addColorStop(1, '#062845');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle individual glass pane tint variation (matches real curtain wall reflections)
  const cells = 4;
  const cell = size / cells;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const h = hash2D(c * 7 + 3, r * 11 + 5);
      if (h > 0.45) {
        ctx.fillStyle = `rgba(125, 211, 252, ${(h - 0.45) * 0.28})`;
        ctx.fillRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
      } else {
        ctx.fillStyle = `rgba(4, 22, 42, ${(0.45 - h) * 0.35})`;
        ctx.fillRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
      }
    }
  }

  // Soft sky reflection band across curtain glass
  ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
  ctx.beginPath();
  ctx.moveTo(0, size * 0.25);
  ctx.lineTo(size * 0.72, 0);
  ctx.lineTo(size, 0);
  ctx.lineTo(0, size * 0.52);
  ctx.closePath();
  ctx.fill();

  // Crisp metallic aluminum curtain-wall mullions
  ctx.strokeStyle = '#9fb3c8';
  ctx.lineWidth = 4;
  for (let i = 0; i <= cells; i++) {
    const p = i * cell;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Uniform Pink City heritage bazaar signboard:
 * Authentic white signboard with bold black Devanagari Hindi + English lettering
 * and a thin terracotta pink border trim (real Johari / Bapu / Tripolia Bazaar code).
 */
export function createPinkCityBazaarSignTexture(
  hindiText: string,
  englishText: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#faf8f4';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#c46458';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.strokeStyle = '#171717';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 128);

  ctx.fillStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px "Noto Sans Devanagari", "Kohinoor Devanagari", sans-serif';
  ctx.fillText(hindiText, 256, 70);

  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(englishText, 256, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Auto-Rickshaw / E-Rickshaw rear slogan placard texture ("Padharo Mhare Desh" / "Horn OK Please").
 */
export function createRickshawSloganTexture(
  topLine: string,
  bottomLine: string,
  bgColor = '#14532d',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(topLine, 128, 52);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.fillText(bottomLine, 128, 94);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Glowing Art Moderne marquee sign for Raj Mandir Cinema, Panch Batti.
 */
export function createRajMandirMarqueeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 144);
  grad.addColorStop(0, '#701a37');
  grad.addColorStop(0.5, '#9d174d');
  grad.addColorStop(1, '#701a37');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 144);

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 128);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('RAJ MANDIR', 256, 76);

  ctx.fillStyle = '#f9a8d4';
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.fillText('PANCH BATTI · JAIPUR · EST. 1976', 256, 116);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Overhead cafe menu chalkboard / sandstone hanging sign texture with item prices.
 */
export function createCafeMenuBoardTexture(
  heading: string,
  items: Array<{ label: string; price: string }>,
  accentHex = '#f59e0b',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.textAlign = 'center';
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(heading, 256, 48);

  ctx.strokeStyle = 'rgba(242, 184, 102, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 62);
  ctx.lineTo(480, 62);
  ctx.stroke();

  ctx.font = '600 22px Inter, sans-serif';
  items.slice(0, 4).forEach((row, idx) => {
    const y = 102 + idx * 36;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#faf6f0';
    ctx.fillText(row.label, 38, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fde047';
    ctx.fillText(row.price, 474, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Framed Rajasthani miniature folk art wall painting (peacock / palace / camel motifs).
 */
export function createRajasthaniWallArtTexture(variant: 0 | 1 | 2): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const bgColors = ['#fef3c7', '#ffedd5', '#e0f2fe'];
  const frameColors = ['#92400e', '#7c2d12', '#b45309'];
  ctx.fillStyle = bgColors[variant];
  ctx.fillRect(0, 0, 256, 320);

  // Ornate gold outer wood frame + scalloped Rajasthani jharokha border
  ctx.strokeStyle = frameColors[variant];
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 238, 302);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 216, 280);

  // Central arch dome motif
  ctx.fillStyle = variant === 0 ? '#be123c' : variant === 1 ? '#0369a1' : '#b45309';
  ctx.beginPath();
  ctx.arc(128, 128, 56, Math.PI, 0);
  ctx.lineTo(184, 240);
  ctx.lineTo(72, 240);
  ctx.closePath();
  ctx.fill();

  // Inner folk medallion
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(128, 168, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(128, 168, 13, 0, Math.PI * 2);
  ctx.fill();

  // Base terrace band
  ctx.fillStyle = '#78350f';
  ctx.fillRect(42, 240, 172, 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Illuminated JCTSL Jaipur City Bus LED route board texture.
 */
export function createBusDestinationTexture(
  routeCode: string,
  routeText: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090d12';
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = '#d97706';
  ctx.fillRect(10, 12, 108, 104);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#090d12';
  ctx.font = 'bold 42px Inter, sans-serif';
  ctx.fillText(routeCode, 64, 78);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 30px Inter, sans-serif';
  ctx.fillText(routeText, 314, 62);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.fillText('JCTSL · JAIPUR CITY BUS', 314, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Weathered warm ochre lime-plaster texture matching Jantar Mantar's stone masonry.
 */
export function createJantarMantarOchreTexture(
  repeatX = 4,
  repeatY = 2,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#ead092');
  grad.addColorStop(0.55, '#dfc07c');
  grad.addColorStop(1, '#cba964');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle weathered lime-plaster mottling
  for (let i = 0; i < 1600; i++) {
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    const r = 2 + (i % 6);
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(138, 102, 48, 0.08)'
        : i % 3 === 1
          ? 'rgba(255, 246, 214, 0.09)'
          : 'rgba(176, 134, 68, 0.06)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle ashlar stone block joints
  ctx.strokeStyle = 'rgba(122, 92, 46, 0.14)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (y / 64) % 2 === 0 ? 0 : 64;
    for (let x = offset; x < 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 64);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Red-pink Agra sandstone / terracotta courtyard paving for Jantar Mantar walkways & City Palace courts.
 */
export function createTerracottaCourtyardTexture(
  repeatX = 12,
  repeatY = 12,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b96959';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const shade = ((row * 7 + col * 11) % 5) - 2;
      ctx.fillStyle = `rgb(${184 + shade * 4}, ${105 + shade * 3}, ${92 + shade * 3})`;
      ctx.fillRect(col * step + 2, row * step + 2, step - 4, step - 4);
    }
  }

  ctx.strokeStyle = 'rgba(244, 224, 212, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Engraved white Makrana marble sundial graduation scale for Samrat & Narivalaya quadrants.
 */
export function createSundialScaleTexture(circular = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (circular) {
    ctx.fillStyle = '#a83c30';
    ctx.fillRect(0, 0, 512, 512);

    // Outer cream limestone rim
    ctx.strokeStyle = '#efe2c8';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(256, 256, 232, 0, Math.PI * 2);
    ctx.stroke();

    // Inner terracotta circle + fine degree & hour rays
    ctx.strokeStyle = 'rgba(255, 244, 220, 0.72)';
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const rIn = i % 3 === 0 ? 110 : 185;
      ctx.lineWidth = i % 6 === 0 ? 3 : 1.4;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * rIn, 256 + Math.sin(a) * rIn);
      ctx.lineTo(256 + Math.cos(a) * 218, 256 + Math.sin(a) * 218);
      ctx.stroke();
    }

    // Center white marble hub
    ctx.fillStyle = '#f3ebd8';
    ctx.beginPath();
    ctx.arc(256, 256, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8e2d24';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#2b241d';
    for (let x = 0; x <= 512; x += 8) {
      const major = x % 64 === 0;
      const mid = x % 32 === 0;
      ctx.lineWidth = major ? 3.5 : mid ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, major ? 150 : mid ? 95 : 52);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, 512);
      ctx.lineTo(x, 512 - (major ? 150 : mid ? 95 : 52));
      ctx.stroke();
    }

    ctx.strokeStyle = '#993326';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Jaipur City Palace terracotta-pink facade with vertical white lime-stencil masonry accents.
 */
export function createCityPalaceArcadeTexture(
  repeatX = 4,
  repeatY = 1,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b95950';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal cornice & white vertical masonry grid matching Mubarak Mahal courtyard
  ctx.strokeStyle = 'rgba(255, 245, 236, 0.72)';
  ctx.lineWidth = 3;
  for (let x = 32; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x, 482);
    ctx.stroke();
  }

  // Cusped ornamental arch outlines
  for (let x = 0; x < 512; x += 128) {
    ctx.strokeStyle = 'rgba(255, 242, 232, 0.85)';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 12, 34, 104, 444);
    ctx.beginPath();
    ctx.arc(x + 64, 148, 38, Math.PI, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Pritam Niwas Chowk floral terracotta-and-ivory dado wall panels.
 */
export function createPalaceFloralDadoTexture(
  repeatX = 4,
  repeatY = 1,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f2e0ba';
  ctx.fillRect(0, 0, 512, 512);

  // Border framing + red floral paisley medallions
  for (let x = 0; x < 512; x += 128) {
    ctx.strokeStyle = '#c8834b';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, 48, 104, 416);

    ctx.fillStyle = '#b44842';
    ctx.beginPath();
    ctx.ellipse(x + 64, 256, 22, 54, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f5e6c8';
    ctx.beginPath();
    ctx.ellipse(x + 64, 256, 8, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Polychrome Peacock Gate (Mor Gate) decorative tympanum & feathered spandrel texture.
 */
export function createPeacockGateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm cream marble outer panel
  ctx.fillStyle = '#f6ead2';
  ctx.fillRect(0, 0, 512, 512);

  // Turquoise & Cobalt decorative spandrels
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(24, 24, 464, 464);

  // Golden border frame
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 10;
  ctx.strokeRect(30, 30, 452, 452);

  // Fanning Peacock plumage arcs (Autumn / Mor Gate)
  const colors = ['#0284c7', '#10b981', '#facc15', '#1d4ed8', '#0f766e'];
  for (let ring = 0; ring < 5; ring++) {
    ctx.fillStyle = colors[ring];
    const radius = 195 - ring * 26;
    ctx.beginPath();
    ctx.arc(256, 260, radius, Math.PI * 1.05, Math.PI * -0.05, false);
    ctx.lineTo(256, 260);
    ctx.closePath();
    ctx.fill();
  }

  // Peacock feather eyes
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    const fx = 256 + Math.cos(a) * 165;
    const fy = 260 + Math.sin(a) * 165;
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(fx, fy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.arc(fx, fy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized royal blue peacock center silhouette
  ctx.fillStyle = '#1e40af';
  ctx.beginPath();
  ctx.ellipse(256, 248, 22, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 195, 14, 0, Math.PI * 2);
  ctx.fill();

  // Lower arched doorway cutout illusion (dark teak recessed niche)
  ctx.fillStyle = '#1a110b';
  ctx.beginPath();
  ctx.arc(256, 360, 88, Math.PI, 0);
  ctx.lineTo(344, 490);
  ctx.lineTo(168, 490);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}



import { BufferGeometry, Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { createTreePoints, seededRandom } from './geometry.js';

const PALETTES = {
  classic: { needle: '#83c298', garland: '#eac278', ornament: ['#f0c781', '#d77d70', '#e4e9cb'], star: '#ffe0a2', ground: '#6b8b75' },
  golden: { needle: '#d0af73', garland: '#ffe2a3', ornament: ['#ffedb4', '#dba967', '#f4dbc2'], star: '#ffe8b4', ground: '#938260' },
  frost: { needle: '#93cdd3', garland: '#d6e8ed', ornament: ['#d2c0ed', '#ade0e6', '#f3e7e2'], star: '#e1f5ff', ground: '#7299a2' },
};

function shades(hex) {
  const rgb = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
  return Array.from({ length: 8 }, (_, i) => {
    const factor = 0.27 + (i / 7) * 0.73;
    return `rgb(${rgb.map((value) => Math.round(value * factor)).join(',')})`;
  });
}

const COLORS = Object.fromEntries(Object.entries(PALETTES).map(([name, palette]) => [name, {
  ...palette,
  needle: shades(palette.needle),
  garland: shades(palette.garland),
  ground: shades(palette.ground),
}]));

export function createScene(canvas, state) {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('이 브라우저에서는 트리를 그릴 수 없어요. 최신 브라우저로 다시 열어주세요.');

  const points = createTreePoints();
  const geometry = new BufferGeometry().setFromPoints(points.map((point) => new Vector3(point.x, point.y, point.z)));
  const positions = geometry.getAttribute('position');
  const camera = new PerspectiveCamera(41, 1, 0.1, 30);
  camera.position.set(0, 0.3, 8.9);
  camera.lookAt(0, 0.1, 0);
  camera.updateMatrixWorld();
  const viewProjection = new Matrix4();
  const treeProjection = new Matrix4();
  const rotation = new Matrix4();
  const projected = new Vector3();
  const random = seededRandom(2512);
  const snowflakes = Array.from({ length: 84 }, () => ({
    x: random(), y: random(), speed: 0.4 + random() * 0.9,
    phase: random() * Math.PI * 2, size: random() > 0.85 ? 13 : 8,
    glyph: random() > 0.7 ? '+' : '.',
  }));

  let width = 0;
  let height = 0;
  let columns = 0;
  let cellWidth = 6.6;
  let cellHeight = 9;
  let cells = new Int32Array();
  let depths = new Float32Array();
  let brightness = new Uint8Array();

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(bounds.width));
    height = Math.max(1, Math.round(bounds.height));
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    cellWidth = width < 500 ? 5.5 : 6.6;
    cellHeight = width < 500 ? 7.7 : 9;
    columns = Math.ceil(width / cellWidth);
    const count = columns * Math.ceil(height / cellHeight);
    cells = new Int32Array(count);
    depths = new Float32Array(count);
    brightness = new Uint8Array(count);
    camera.aspect = width / height;
    // Keep the full silhouette inside portrait screens as well as desktop.
    camera.position.z = Math.max(8.9, 5.1 / camera.aspect);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    render();
  }

  function drawSnow() {
    if (!state.snowing) return;
    context.fillStyle = '#d6e7dc';
    for (const flake of snowflakes) {
      const y = ((flake.y + state.time * 0.025 * flake.speed) % 1) * height;
      const drift = Math.sin(state.time * 0.22 + flake.phase) * 16;
      context.globalAlpha = flake.size === 13 ? 0.36 : 0.2;
      context.font = `${flake.size}px monospace`;
      context.fillText(flake.glyph, flake.x * width + drift, y);
    }
    context.globalAlpha = 1;
  }

  function render() {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    drawSnow();
    const palette = COLORS[state.theme] || COLORS.classic;
    cells.fill(-1);
    depths.fill(Infinity);
    rotation.makeRotationY(state.angle);
    treeProjection.multiplyMatrices(viewProjection, rotation);
    const sine = Math.sin(state.angle);
    const cosine = Math.cos(state.angle);

    for (let i = 0; i < points.length; i++) {
      const point = points[i];
      const fixed = point.kind === 'star' || point.kind === 'ground';
      projected.fromBufferAttribute(positions, i).applyMatrix4(fixed ? viewProjection : treeProjection);
      const x = Math.floor(((projected.x + 1) * width * 0.5) / cellWidth);
      const y = Math.floor(((1 - projected.y) * height * 0.5) / cellHeight);
      if (x < 0 || x >= columns || y < 0 || y >= Math.ceil(height / cellHeight) || projected.z > 1) continue;
      const index = y * columns + x;
      if (projected.z >= depths[index]) continue;
      depths[index] = projected.z;
      cells[index] = i;
      const worldZ = fixed ? point.z : -point.x * sine + point.z * cosine;
      brightness[index] = Math.max(0, Math.min(7, Math.round(3.5 + worldZ * 1.65 + Math.sin(point.phase) * 0.8)));
    }

    const fontSize = width < 500 ? 9 : 11;
    context.font = `${fontSize}px 'SFMono-Regular', Consolas, 'Liberation Mono', monospace`;
    for (let index = 0; index < cells.length; index++) {
      const pointIndex = cells[index];
      if (pointIndex < 0) continue;
      const point = points[pointIndex];
      const x = (index % columns) * cellWidth + cellWidth * 0.5;
      const y = Math.floor(index / columns) * cellHeight + cellHeight * 0.5;
      let glyph = point.glyph;
      let glowing = false;
      switch (point.kind) {
        case 'needle':
          context.fillStyle = palette.needle[brightness[index]];
          break;
        case 'garland': {
          const shimmer = Math.sin(state.time * 1.3 + point.phase);
          context.fillStyle = palette.garland[Math.min(7, Math.max(3, Math.round(5 + shimmer * 2)))];
          break;
        }
        case 'ornament':
          context.fillStyle = palette.ornament[pointIndex % palette.ornament.length];
          context.globalAlpha = 0.65 + Math.sin(state.time * 1.5 + point.phase) * 0.3;
          glowing = true;
          if (Math.sin(state.time * 1.5 + point.phase) > 0.8) glyph = '*';
          break;
        case 'star':
          context.fillStyle = palette.star;
          context.globalAlpha = 0.8 + Math.sin(state.time * 1.1) * 0.2;
          glowing = true;
          break;
        case 'trunk':
          context.fillStyle = '#9b8560';
          context.globalAlpha = 0.55;
          break;
        default:
          context.fillStyle = palette.ground[2];
      }
      if (glowing) {
        context.shadowColor = context.fillStyle;
        context.shadowBlur = point.kind === 'star' ? 11 : 7;
      }
      context.fillText(glyph, x, y);
      if (glowing) context.shadowBlur = 0;
      context.globalAlpha = 1;
    }
  }

  async function save() {
    const output = document.createElement('canvas');
    const scale = 1400 / (width + 96);
    output.width = 1400;
    output.height = Math.round((height + 164) * scale);
    const image = output.getContext('2d');
    image.fillStyle = '#081411';
    // Fill physical pixels before scaling so rounded dimensions have no alpha seam.
    image.fillRect(0, 0, output.width, output.height);
    image.scale(scale, scale);
    image.fillStyle = '#e7c587';
    image.textAlign = 'center';
    image.font = '20px Georgia, serif';
    image.fillText('Christmas, in characters.', (width + 96) / 2, 45);
    image.drawImage(canvas, 48, 65, width, height);
    image.fillStyle = '#9ca9a0';
    image.font = '11px monospace';
    image.fillText('a little Christmas magic / 2026', (width + 96) / 2, height + 130);
    const blob = await new Promise((resolve) => output.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('장면을 저장하지 못했어요. 다시 시도해 주세요.');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'christmas-2026.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { render, resize, save, dispose: () => geometry.dispose() };
}

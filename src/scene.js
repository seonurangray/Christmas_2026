import { createRoomArt } from './room-art.js';
import { createRoomMotion } from './room-motion.js';
import { getRoomFrame, ROOM_WIDTH, ROOM_HEIGHT } from './room-layout.js';
import { getClockDisplay, getAsciiClockRows } from './room-clock.js';
import { createRoomSurroundings } from './room-surroundings.js';

const GLYPHS = '.,:+*x%#@';
const LEVELS = [0, 16, 28, 44, 68, 100, 148, 208, 255];
const TILE_WIDTH = 12;
const TILE_HEIGHT = 16;
const ATLAS_COLUMNS = 64;

function createGlyphAtlas() {
  const atlas = document.createElement('canvas');
  const count = LEVELS.length ** 3 * GLYPHS.length;
  atlas.width = ATLAS_COLUMNS * TILE_WIDTH;
  atlas.height = Math.ceil(count / ATLAS_COLUMNS) * TILE_HEIGHT;
  const ctx = atlas.getContext('2d');
  ctx.font = "bold 16px 'SFMono-Regular', Consolas, 'Liberation Mono', monospace";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  let index = 0;
  for (const r of LEVELS) for (const g of LEVELS) for (const b of LEVELS) {
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    for (const glyph of GLYPHS) {
      // A faint cell tint keeps the room readable at phone sizes while the glyphs carry the texture.
      ctx.globalAlpha = 0.14;
      ctx.fillRect(index % ATLAS_COLUMNS * TILE_WIDTH, Math.floor(index / ATLAS_COLUMNS) * TILE_HEIGHT, TILE_WIDTH, TILE_HEIGHT);
      ctx.globalAlpha = 1;
      ctx.fillText(glyph, index % ATLAS_COLUMNS * TILE_WIDTH + TILE_WIDTH / 2, Math.floor(index / ATLAS_COLUMNS) * TILE_HEIGHT - 1);
      index++;
    }
  }
  const quantize = new Uint8Array(256);
  for (let value = 0; value < 256; value++) {
    let nearest = 0;
    for (let i = 1; i < LEVELS.length; i++) if (Math.abs(LEVELS[i] - value) < Math.abs(LEVELS[nearest] - value)) nearest = i;
    quantize[value] = nearest;
  }
  return { atlas, quantize };
}

export function createScene(canvas, state) {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('이 브라우저에서는 장면을 그릴 수 없어요. 최신 브라우저로 다시 열어주세요.');
  const base = createRoomArt();
  const motion = createRoomMotion();
  const frameCanvas = document.createElement('canvas');
  // The final image is a character grid; a half-resolution software surface avoids GPU readbacks.
  frameCanvas.width = ROOM_WIDTH / 2; frameCanvas.height = ROOM_HEIGHT / 2;
  const frameContext = frameCanvas.getContext('2d', { willReadFrequently: true });
  frameContext.scale(0.5, 0.5);
  const samples = document.createElement('canvas');
  const sampleContext = samples.getContext('2d', { willReadFrequently: true });
  const { atlas, quantize } = createGlyphAtlas();
  let width = 1;
  let height = 1;
  let frame;
  let surroundings;
  let columns = 1;
  let rows = 1;
  let clockLabel = '';

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(bounds.width));
    height = Math.max(1, Math.round(bounds.height));
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    frame = getRoomFrame(width, height);
    const baseColumns = width / (frame.width / frame.columns);
    const baseRows = height / (frame.height / frame.rows);
    const density = Math.max(1, Math.sqrt(baseColumns * baseRows / 28000));
    columns = Math.max(1, Math.ceil(baseColumns / density));
    rows = Math.max(1, Math.ceil(baseRows / density));
    samples.width = columns; samples.height = rows;
    if (surroundings) { surroundings.width = 0; surroundings.height = 0; }
    surroundings = createRoomSurroundings(width, height, frame);
    render();
  }

  function render() {
    if (!frame) return;
    const now = new Date();
    const currentClock = getClockDisplay(now).label;
    if (currentClock !== clockLabel) {
      clockLabel = currentClock;
      canvas.setAttribute('aria-description', `현재 시각 ${currentClock}`);
    }
    frameContext.drawImage(base, 0, 0);
    motion(frameContext, state, now);
    sampleContext.drawImage(surroundings, 0, 0, columns, rows);
    sampleContext.drawImage(frameCanvas, frame.x / width * columns, frame.y / height * rows, frame.width / width * columns, frame.height / height * rows);
    const pixels = sampleContext.getImageData(0, 0, columns, rows).data;
    context.fillStyle = '#000'; context.fillRect(0, 0, width, height);
    context.imageSmoothingEnabled = true;
    const cellWidth = width / columns;
    const cellHeight = height / rows;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const offset = (row * columns + column) * 4;
        const r = pixels[offset]; const g = pixels[offset + 1]; const b = pixels[offset + 2];
        const light = r * 0.2126 + g * 0.7152 + b * 0.0722;
        if (light < 5) continue;
        const color = quantize[Math.min(255, Math.round(r * 1.75))] * 81 + quantize[Math.min(255, Math.round(g * 1.75))] * 9 + quantize[Math.min(255, Math.round(b * 1.75))];
        const grain = ((row * 7 + column * 13) % 3) - 1;
        const glyph = Math.max(0, Math.min(GLYPHS.length - 1, Math.floor(Math.pow(light / 230, 0.55) * 8) + grain));
        const index = color * GLYPHS.length + glyph;
        context.drawImage(atlas,
          index % ATLAS_COLUMNS * TILE_WIDTH, Math.floor(index / ATLAS_COLUMNS) * TILE_HEIGHT, TILE_WIDTH, TILE_HEIGHT,
          column * cellWidth, row * cellHeight, cellWidth, cellHeight);
      }
    }
    // Form each time digit from a five-row pattern of ASCII # marks.
    context.save();
    const scaleX = frame.width / ROOM_WIDTH;
    const scaleY = frame.height / ROOM_HEIGHT;
    context.fillStyle = '#101b10';
    context.fillRect(frame.x + 365 * scaleX, frame.y + 729 * scaleY, 242 * scaleX, 52 * scaleY);
    const lineHeight = 52 * scaleY / 5;
    context.font = `${lineHeight * 1.25}px 'SFMono-Regular', Consolas, monospace`;
    context.textAlign = 'center'; context.textBaseline = 'middle';
    context.fillStyle = '#85d66f';
    getAsciiClockRows(currentClock).forEach((row, index) => {
      context.fillText(row, frame.x + 486 * scaleX, frame.y + 729 * scaleY + (index + 0.5) * lineHeight);
    });
    context.restore();
  }

  async function save() {
    render();
    const output = document.createElement('canvas');
    output.width = 1400; output.height = Math.round(height * (1400 / width));
    const image = output.getContext('2d');
    image.fillStyle = '#000'; image.fillRect(0, 0, output.width, output.height);
    image.drawImage(canvas, 0, 0, output.width, output.height);
    const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('장면을 저장하지 못했어요. 다시 시도해 주세요.');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'christmas-2026.png';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function dispose() {
    for (const surface of [base, frameCanvas, samples, atlas, surroundings]) if (surface) { surface.width = 0; surface.height = 0; }
  }

  return { render, resize, save, dispose };
}

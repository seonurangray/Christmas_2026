export function seededRandom(seed = 2026) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let mixed = Math.imul(value ^ (value >>> 15), value | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const LAYERS = 7;
const layerTop = (layer) => 2.24 - layer * 0.55;
const layerWidth = (layer) => 0.37 + layer * 0.24;

function radiusAt(y) {
  let radius = 0;
  for (let layer = 0; layer < LAYERS; layer++) {
    const fraction = (layerTop(layer) - y) / 1.02;
    if (fraction >= 0 && fraction <= 1) radius = Math.max(radius, layerWidth(layer) * fraction);
  }
  return radius;
}

export function createTreePoints(seed = 2026) {
  const random = seededRandom(seed);
  const points = [];
  const add = (x, y, z, glyph, kind) => points.push({ x, y, z, glyph, kind, phase: random() * Math.PI * 2 });
  const needles = ['+', '*', ':', "'", '.', ',', '+'];

  // Overlapping conical whorls give the silhouette real evergreen branches.
  for (let layer = 0; layer < LAYERS; layer++) {
    for (let row = 1; row <= 17; row++) {
      const fraction = row / 17;
      const radius = layerWidth(layer) * fraction;
      const count = Math.ceil(18 + radius * 48);
      for (let column = 0; column < count; column++) {
        const theta = (column / count) * Math.PI * 2 + row * 0.34;
        const branch = 0.83 + random() * 0.2 + Math.sin(theta * 9 + layer) * 0.05;
        const r = radius * branch;
        const y = layerTop(layer) - fraction * 1.02 + (random() - 0.5) * 0.065;
        add(Math.cos(theta) * r, y, Math.sin(theta) * r, needles[Math.floor(random() * needles.length)], 'needle');
      }
    }
  }

  // A continuous garland wraps around the outside of the branches.
  for (let i = 0; i < 420; i++) {
    const fraction = i / 419;
    const y = 1.98 - fraction * 3.97;
    const theta = fraction * Math.PI * 2 * 4.4;
    const radius = radiusAt(y) + 0.045;
    add(Math.cos(theta) * radius, y, Math.sin(theta) * radius, i % 7 === 0 ? '*' : '.', 'garland');
  }

  for (let i = 0; i < 64; i++) {
    const y = 1.85 - random() * 3.8;
    const theta = i * 2.39996;
    const radius = radiusAt(y) + 0.07;
    add(Math.cos(theta) * radius, y, Math.sin(theta) * radius, i % 3 === 0 ? 'O' : 'o', 'ornament');
  }

  for (let row = 0; row < 9; row++) {
    for (let column = 0; column < 13; column++) {
      const theta = (column / 13) * Math.PI * 2;
      add(Math.cos(theta) * 0.12, -2.1 - row * 0.047, Math.sin(theta) * 0.12, '|', 'trunk');
    }
  }

  // This crown faces the viewer so the star stays legible through a full turn.
  for (let edge = 0; edge < 10; edge++) {
    const angle = edge * Math.PI / 5 - Math.PI / 2;
    const nextAngle = (edge + 1) * Math.PI / 5 - Math.PI / 2;
    const radius = edge % 2 === 0 ? 0.29 : 0.13;
    const nextRadius = edge % 2 === 0 ? 0.13 : 0.29;
    for (let step = 0; step < 8; step++) {
      const t = step / 8;
      const x = Math.cos(angle) * radius * (1 - t) + Math.cos(nextAngle) * nextRadius * t;
      const y = Math.sin(angle) * radius * (1 - t) + Math.sin(nextAngle) * nextRadius * t;
      add(x, 2.61 - y, 0, step % 3 === 0 ? '*' : '+', 'star');
    }
  }
  add(0, 2.61, 0, '*', 'star');

  for (let i = 0; i < 370; i++) {
    const theta = random() * Math.PI * 2;
    const radius = 0.45 + random() * 2.05;
    add(Math.cos(theta) * radius, -2.53, Math.sin(theta) * radius * 0.65, random() > 0.8 ? '+' : '.', 'ground');
  }
  return points;
}

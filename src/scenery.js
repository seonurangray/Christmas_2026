import { seededRandom } from './geometry.js';

// Every visible mark, including the moon and gifts, is a printable ASCII glyph.
export function createScenery(context, state) {
  const random = seededRandom(1225);
  const stars = Array.from({ length: 125 }, () => ({
    x: random(), y: random(), phase: random() * Math.PI * 2,
    glyph: random() > 0.9 ? '+' : '.',
  }));
  const specks = Array.from({ length: 250 }, () => ({ x: random(), y: random(), phase: random() * 6 }));
  const font = (size) => { context.font = `${size}px 'SFMono-Regular', Consolas, monospace`; };

  function pine(x, floor, size, shade, seed) {
    const step = size / 18;
    font(Math.max(7, step * 1.8));
    context.fillStyle = shade;
    for (let row = 0; row < 17; row++) {
      const spread = Math.floor(row * 0.52 * (0.7 + (row % 5) * 0.075));
      for (let col = -spread; col <= spread; col++) {
        const glyph = (row * 19 + col * 7 + seed) % 5 === 0 ? '.' : '+';
        context.fillText(glyph, x + col * step, floor - size + row * step);
      }
    }
    context.fillText('|', x, floor);
  }

  function background(width, height, floor) {
    context.save();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    font(10);
    for (const star of stars) {
      context.fillStyle = star.glyph === '+' ? '#d9c593' : '#9bbdb0';
      context.globalAlpha = 0.13 + (Math.sin(state.time * 0.6 + star.phase) + 1) * 0.14;
      context.fillText(star.glyph, star.x * width, star.y * Math.max(1, floor - 50));
    }

    // A softly glowing crescent made from a circular field of tiny characters.
    const moonX = width * 0.8;
    const moonY = height * (width < 500 ? 0.13 : 0.17);
    const moonStep = width < 500 ? 4.2 : 6.3;
    font(width < 500 ? 8 : 10);
    context.fillStyle = '#d9cc9f';
    context.globalAlpha = 0.65;
    context.shadowColor = '#e7dca1';
    context.shadowBlur = 9;
    for (let y = -5; y <= 5; y++) {
      for (let x = -5; x <= 5; x++) {
        if (x * x + y * y > 25 || (x - 2.8) ** 2 + (y + 1) ** 2 < 23) continue;
        context.fillText((x + y) % 3 === 0 ? '+' : '.', moonX + x * moonStep, moonY + y * moonStep * 1.25);
      }
    }
    context.shadowBlur = 0;

    // Forest silhouettes sit behind the main tree, on the same snow line.
    context.globalAlpha = 0.48;
    const size = Math.min(height * 0.2, width * 0.19, 175);
    pine(width * 0.09, floor - 18, size * 0.92, '#527160', 1);
    pine(width * 0.2, floor - 31, size * 0.64, '#456853', 3);
    pine(width * 0.86, floor - 25, size * 1.12, '#557a62', 7);
    pine(width * 0.96, floor - 35, size * 0.7, '#405e4e', 11);

    // Low snowdrifts and scattered crystals continue to the edge of the scene.
    font(9);
    context.fillStyle = '#91b6a9';
    for (let row = 0; row < 4; row++) {
      context.globalAlpha = 0.14 - row * 0.025;
      for (let x = 0; x < width; x += 9) {
        const y = floor + 15 + row * 18 + Math.sin(x * 0.008 + row * 0.9) * 8;
        context.fillText(row === 0 && Math.floor(x / 9) % 4 === 0 ? '_' : '.', x, y);
      }
    }
    for (const speck of specks) {
      const y = floor + 10 + speck.y * Math.max(0, height - floor - 45);
      context.globalAlpha = 0.06 + (Math.sin(state.time * 0.8 + speck.phase) + 1) * 0.07;
      context.fillText('.', speck.x * width, y);
    }

    // An occasional shooting star crosses the sky; pausing freezes it too.
    const pass = state.time % 18;
    if (pass > 1 && pass < 3.2) {
      const progress = (pass - 1) / 2.2;
      const x = width * (0.05 + progress * 0.6);
      const y = height * (0.07 + progress * 0.13);
      for (let i = 0; i < 9; i++) {
        context.globalAlpha = (1 - i / 9) * 0.6 * Math.sin(progress * Math.PI);
        context.fillStyle = '#f2dba3';
        context.fillText(i === 0 ? '*' : '.', x - i * 9, y - i * 2);
      }
    }
    context.restore();
  }

  function gift(x, floor, size, color, columns = 9, rows = 5) {
    const step = size / columns;
    const top = floor - rows * step * 1.3;
    font(step * 1.6);
    context.fillStyle = color;
    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col <= columns; col++) {
        const edge = col === 0 || col === columns || row === 0 || row === rows;
        if (!edge && col !== Math.floor(columns / 2)) continue;
        const corner = (col === 0 || col === columns) && (row === 0 || row === rows);
        context.fillStyle = col === Math.floor(columns / 2) ? '#e7c587' : color;
        context.fillText(corner ? '+' : row === 0 || row === rows ? '-' : '|', x + col * step, top + row * step * 1.3);
      }
    }
    context.fillStyle = '#e7c587';
    context.fillText('>', x + size * 0.5 - step, top - step * 1.4);
    context.fillText('o', x + size * 0.5, top - step * 1.4);
    context.fillText('<', x + size * 0.5 + step, top - step * 1.4);
  }

  function foreground(width, height, floor) {
    context.save();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const small = width < 600;
    const unit = Math.min(width / 700, height / 750, 1.4);
    context.globalAlpha = 0.85;
    const center = width / 2;
    gift(center - 148 * unit, floor + 19 * unit, 62 * unit, '#be7f72', 9, 6);
    gift(center - 82 * unit, floor + 27 * unit, 46 * unit, '#8db6aa', 7, 5);
    gift(center + 57 * unit, floor + 24 * unit, 55 * unit, '#c7a574', 8, 5);

    const snowman = ['    ___    ', '   |___|   ', '   (o.o)   ', '   ( >)    ', '  /===/>   ', '  ( : )    ', ' (  :  )   ', "  '---'    "];
    const step = Math.min(small ? 5.1 : 7.6, height / 115);
    const x = Math.min(width - step * 6, center + (small ? width * 0.3 : Math.min(width * 0.29, 320)));
    const y = floor + 8 - snowman.length * step * 1.4;
    font(step * 1.65);
    for (let row = 0; row < snowman.length; row++) {
      for (let col = 0; col < snowman[row].length; col++) {
        const glyph = snowman[row][col];
        if (glyph === ' ') continue;
        context.fillStyle = row < 2 ? '#8d9fb4' : row === 4 ? '#b76f65' : glyph === '>' ? '#d4a16a' : '#bed6d1';
        context.fillText(glyph, x + (col - 5) * step, y + row * step * 1.4);
      }
    }
    context.restore();
  }

  return { background, foreground };
}

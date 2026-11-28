import { Matrix4, Vector3 } from 'three';
import { createTreePoints, seededRandom } from './geometry.js';
import { ellipse, gift, line, polygon } from './room-art.js';

const THEMES = {
  classic: { needles: ['#10391d', '#19542b', '#286b36', '#3b8542'], lights: ['#f3b94d', '#f4d779', '#bd3425', '#3f87d2', '#38984d'] },
  golden: { needles: ['#3a361b', '#555127', '#77703a', '#9b8e48'], lights: ['#ffc358', '#ffe4a2', '#c97d2d', '#f9d486'] },
  frost: { needles: ['#193739', '#275354', '#397478', '#5b989b'], lights: ['#d4f0ff', '#94cbdc', '#c9a5e8', '#ede3d1'] },
};

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function pine(ctx, x, base, height, width, color) {
  for (let i = 0; i < 4; i++) {
    const y = base - height + i * height * 0.19;
    const spread = width * (0.3 + i * 0.23);
    polygon(ctx, [[x, y], [x - spread, y + height * 0.43], [x + spread, y + height * 0.43]], color);
  }
}

export function createRoomMotion() {
  const random = seededRandom(25122000);
  const snow = Array.from({ length: 90 }, () => ({ x: random(), y: random(), speed: 0.5 + random(), size: 1.5 + random() * 3 }));
  const points = createTreePoints();
  const rotation = new Matrix4();
  const point = new Vector3();

  function windowScene(ctx, state) {
    ctx.save(); ctx.beginPath(); ctx.rect(363, 137, 246, 360); ctx.clip();
    const sky = ctx.createLinearGradient(0, 137, 0, 497);
    sky.addColorStop(0, '#10192d'); sky.addColorStop(0.75, '#29456b'); sky.addColorStop(1, '#8ab4d1');
    ctx.fillStyle = sky; ctx.fillRect(363, 137, 246, 360);
    glow(ctx, 558, 194, 52, '#b8d4eb55');
    ellipse(ctx, 558, 194, 17, 20, '#e0e8d7');
    ellipse(ctx, 553, 190, 3, 5, '#b8c7c1');
    for (const [x, y, h] of [[376, 457, 142], [431, 461, 106], [590, 476, 167]]) pine(ctx, x, y, h, 23, '#263d54');
    polygon(ctx, [[374, 448], [401, 404], [430, 443], [430, 474], [374, 474]], '#4b4e5d');
    polygon(ctx, [[367, 440], [400, 399], [439, 442], [425, 440], [400, 415], [380, 443]], '#c1d3db');
    ctx.fillStyle = '#f8d787'; ctx.fillRect(392, 436, 12, 15);
    ellipse(ctx, 395, 496, 102, 28, '#bbd1dd');
    ellipse(ctx, 584, 501, 100, 21, '#d7e5e5');
    line(ctx, [[518, 500], [517, 418], [499, 385], [517, 418], [537, 389], [517, 431], [546, 424]], '#6c7182', 4);
    if (state.snowing) {
      for (const flake of snow) {
        const x = 363 + flake.x * 246 + Math.sin(state.time * 0.35 + flake.y * 20) * 8;
        const y = 137 + ((flake.y + state.time * flake.speed * 0.04) % 1) * 360;
        ctx.fillStyle = '#d8e8ef'; ctx.fillRect(x, y, flake.size, flake.size + 1);
      }
    }
    ctx.restore();
    ctx.fillStyle = '#a18a63'; ctx.fillRect(482, 137, 9, 360); ctx.fillRect(363, 306, 246, 9);
    ctx.fillStyle = '#d0bd882b'; ctx.fillRect(365, 139, 4, 356); ctx.fillRect(493, 139, 3, 165);
  }

  function tree(ctx, state) {
    const colors = THEMES[state.theme] || THEMES.classic;
    ctx.fillStyle = '#4a301b'; ctx.fillRect(156, 708, 21, 95);
    for (let layer = 6; layer >= 0; layer--) {
      const top = 465 - (2.24 - layer * 0.55) * 135;
      const spread = (0.37 + layer * 0.24) * 85;
      polygon(ctx, [[165, top], [165 - spread, top + 138], [165 - spread * 0.7, top + 132], [165, top + 150], [165 + spread, top + 138]], colors.needles[layer % 2]);
    }
    rotation.makeRotationY(state.angle);
    for (const source of points) {
      if (source.kind === 'star' || source.kind === 'trunk' || source.kind === 'ground') continue;
      point.set(source.x, source.y, source.z).applyMatrix4(rotation);
      if (point.z < -0.08 && source.kind !== 'needle') continue;
      const x = 165 + point.x * 85;
      const y = 465 - point.y * 135;
      if (source.kind === 'needle') {
        ctx.fillStyle = colors.needles[Math.max(0, Math.min(3, Math.floor(1.5 + point.z)))];
        ctx.fillRect(x, y, 3, 4);
      } else {
        const color = source.kind === 'garland' ? '#dbab4f' : colors.lights[Math.floor(source.phase * 11) % colors.lights.length];
        const pulse = 0.6 + (Math.sin(state.time * 1.6 + source.phase) + 1) * 0.2;
        if (source.kind === 'ornament') glow(ctx, x, y, 18, `${color}66`);
        ctx.globalAlpha = pulse;
        ellipse(ctx, x, y, source.kind === 'ornament' ? 5 : 2.2, source.kind === 'ornament' ? 5 : 2.2, color);
        ctx.globalAlpha = 1;
      }
    }
    glow(ctx, 165, 111, 57, '#edc14344');
    const star = Array.from({ length: 10 }, (_, i) => {
      const angle = i * Math.PI / 5 - Math.PI / 2;
      const radius = i % 2 ? 12 : 31;
      return [165 + Math.cos(angle) * radius, 111 + Math.sin(angle) * radius];
    });
    polygon(ctx, star, '#ffdc6d');
    ellipse(ctx, 165, 111, 6, 6, '#fff0a9');
    gift(ctx, 55, 779, 98, 79, '#273e67');
    gift(ctx, 158, 799, 70, 65, '#6d8a60');
    gift(ctx, 237, 771, 84, 95, '#a3432b');
  }

  function fire(ctx, time) {
    const flicker = 0.8 + Math.sin(time * 7.1) * 0.08 + Math.sin(time * 11.8) * 0.05;
    ctx.save(); ctx.globalAlpha = flicker;
    glow(ctx, 804, 705, 210, '#da6d1e24');
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(729, 562, 150, 212); ctx.clip();
    ctx.fillStyle = '#140d08'; ctx.fillRect(729, 562, 150, 212);
    glow(ctx, 805, 742, 120, '#d94d0caa');
    for (let i = 0; i < 22; i++) {
      const phase = i * 1.78;
      const x = 738 + i * 6.4;
      const height = 58 + (Math.sin(time * 4.7 + phase) + 1) * 49 + Math.sin(time * 8 + phase) * 13;
      const sway = Math.sin(time * 3.1 + phase) * 13;
      ctx.fillStyle = i % 3 === 0 ? '#f1a124' : '#d3580f';
      ctx.beginPath(); ctx.moveTo(x - 7, 767); ctx.quadraticCurveTo(x - 15, 725, x + sway, 767 - height); ctx.quadraticCurveTo(x + 20, 721, x + 9, 767); ctx.fill();
      ctx.fillStyle = '#ffc648';
      ctx.beginPath(); ctx.moveTo(x - 4, 767); ctx.quadraticCurveTo(x - 4, 734, x + sway * 0.5, 767 - height * 0.6); ctx.quadraticCurveTo(x + 13, 740, x + 6, 767); ctx.fill();
    }
    glow(ctx, 804, 752, 60, '#ffe49577');
    ellipse(ctx, 804 + Math.sin(time * 4) * 7, 749, 25, 20, '#ffe39a');
    for (let i = 0; i < 11; i++) {
      const age = (time * 0.55 + i * 0.137) % 1;
      ctx.fillStyle = `rgba(255,192,58,${1 - age})`;
      ctx.fillRect(744 + i * 11 + Math.sin(age * 6 + i) * 9, 760 - age * 176, 2, 5);
    }
    line(ctx, [[741, 770], [858, 754]], '#4b2e17', 15);
    line(ctx, [[748, 753], [859, 771]], '#6a3816', 13);
    line(ctx, [[750, 751], [859, 770]], '#d08428', 3);
    ctx.restore();
  }

  function television(ctx, time) {
    ctx.save(); ctx.beginPath(); ctx.rect(401, 562, 163, 113); ctx.clip();
    const channel = Math.floor(time / 5) % 3;
    ctx.fillStyle = ['#47798a', '#342450', '#7e3228'][channel]; ctx.fillRect(401, 562, 163, 113);
    if (channel === 0) {
      ctx.fillStyle = '#8cbda2'; ctx.fillRect(401, 643, 163, 32);
      pine(ctx, 481, 646, 63, 28, '#4b9856');
      ctx.fillStyle = '#fff2a5'; ctx.fillRect(477, 576, 8, 9);
      for (let i = 0; i < 5; i++) ellipse(ctx, 469 + Math.sin(i * 2.2) * 14, 609 + i * 6, 2, 2, '#f8e7a3');
    } else if (channel === 1) {
      ctx.fillStyle = '#dcc7b1'; ctx.fillRect(468, 611, 25, 50);
      glow(ctx, 480, 601, 30, '#f4c47d99'); ellipse(ctx, 480, 603, 5, 13, '#ffdb8a');
    } else {
      ctx.fillStyle = '#e09744'; ctx.fillRect(401, 575, 163, 12);
      gift(ctx, 456, 609, 54, 47, '#d8b15c');
    }
    for (let y = 563; y < 675; y += 4) { ctx.fillStyle = '#07101226'; ctx.fillRect(401, y, 163, 1); }
    ctx.restore();
    glow(ctx, 482, 620, 105, '#6395a50c');
  }

  function clock(ctx, time) {
    const digits = ['0110000', '1101101', '1111110', '1111110'];
    const segments = [[3, 0, 17, 4], [20, 4, 4, 15], [20, 23, 4, 15], [3, 38, 17, 4], [0, 23, 4, 15], [0, 4, 4, 15], [3, 19, 17, 4]];
    for (let i = 0; i < 4; i++) {
      const x = 421 + i * 34 + (i > 1 ? 13 : 0);
      segments.forEach(([sx, sy, w, h], index) => {
        ctx.fillStyle = digits[i][index] === '1' ? '#8aec80' : '#1b3120';
        ctx.fillRect(x + sx, 735 + sy, w, h);
      });
    }
    ctx.fillStyle = Math.sin(time * Math.PI * 2) > -0.1 ? '#6fc666' : '#24442a';
    ctx.fillRect(486, 746, 4, 4); ctx.fillRect(486, 763, 4, 4);
  }

  function finishingLights(ctx, time) {
    const colors = ['#df6b38', '#6c9b53', '#d4b468', '#4e82b6'];
    const wire = [];
    for (let i = 0; i <= 48; i++) wire.push([i * 20, 46 + Math.sin(i * Math.PI / 12) * 16]);
    line(ctx, wire, '#211a12', 5);
    for (let i = 0; i < 38; i++) {
      const x = 13 + i * 25;
      const y = 46 + Math.sin(x * Math.PI / 240) * 16;
      line(ctx, [[x, y], [x, y + 12]], '#2a2718', 2);
      const color = colors[i % colors.length];
      glow(ctx, x, y + 17, 16, `${color}33`);
      ctx.globalAlpha = 0.65 + (Math.sin(time * 1.1 + i) + 1) * 0.17;
      ctx.fillStyle = color; ctx.fillRect(x - 2, y + 12, 5, 10);
      ctx.globalAlpha = 1;
    }
    for (const x of [663, 925]) {
      ctx.fillStyle = '#cfad70'; ctx.fillRect(x, 378, 10, 37);
      const y = 365 + Math.sin(time * 6 + x) * 2;
      glow(ctx, x + 5, y, 38, '#eab24b33'); ellipse(ctx, x + 5, y, 4, 10, '#f9cd6c');
    }
    for (let i = 0; i < 3; i++) {
      const progress = (time * 0.19 + i / 3) % 1;
      const x = 581 + Math.sin(progress * 7 + i) * 6;
      ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.45;
      line(ctx, [[x, 915 - progress * 55], [x + 5, 902 - progress * 55], [x - 3, 890 - progress * 55]], '#f1d9ae', 2);
      ctx.globalAlpha = 1;
    }
  }

  return (ctx, state) => {
    windowScene(ctx, state);
    tree(ctx, state);
    fire(ctx, state.time);
    television(ctx, state.time);
    clock(ctx, state.time);
    finishingLights(ctx, state.time);
  };
}

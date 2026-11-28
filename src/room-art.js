import { seededRandom } from './geometry.js';
import { ROOM_WIDTH, ROOM_HEIGHT } from './room-layout.js';

export function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function line(ctx, points, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
}

export function gift(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = '#be9b55';
  ctx.fillRect(x + width * 0.43, y, width * 0.13, height);
  ctx.fillRect(x, y + height * 0.37, width, 8);
  ctx.strokeStyle = '#e4c47c';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);
  line(ctx, [[x + width / 2, y], [x + width * 0.25, y - 15], [x + width * 0.2, y - 3], [x + width / 2, y], [x + width * 0.75, y - 15], [x + width * 0.8, y - 2]], '#ccab65', 5);
}

function wreath(ctx) {
  const random = seededRandom(25);
  for (let i = 0; i < 100; i++) {
    const angle = random() * Math.PI * 2;
    const radius = 53 + random() * 23;
    ellipse(ctx, 803 + Math.cos(angle) * radius, 280 + Math.sin(angle) * radius, 9, 11, ['#24432d', '#315d38', '#3c633b'][i % 3]);
  }
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI * 0.2;
    ellipse(ctx, 803 + Math.cos(angle) * 65, 280 + Math.sin(angle) * 65, 4, 4, i % 2 ? '#d5b360' : '#a73f31');
  }
  polygon(ctx, [[802, 344], [771, 327], [770, 358], [800, 350], [832, 328], [834, 359]], '#9b3025');
  polygon(ctx, [[796, 350], [784, 391], [803, 380], [813, 391], [810, 350]], '#ab3729');
}

function windowFrame(ctx) {
  ctx.fillStyle = '#1b1512'; ctx.fillRect(341, 111, 292, 413);
  ctx.fillStyle = '#86704e'; ctx.fillRect(350, 122, 272, 390);
  ctx.fillStyle = '#111d35'; ctx.fillRect(363, 137, 246, 360);
  for (const x of [299, 628]) {
    ctx.fillStyle = '#65251f'; ctx.fillRect(x, 111, 48, 428);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#7e2c24' : '#491d1a';
      ctx.fillRect(x + i * 9, 112, 5, 427);
    }
    ctx.fillStyle = '#c49b55'; ctx.fillRect(x - 2, 421, 52, 12);
  }
  ctx.fillStyle = '#a28b60'; ctx.fillRect(358, 496, 255, 12);
  ctx.fillStyle = '#4c3726'; ctx.fillRect(347, 510, 278, 18);
  ctx.fillStyle = '#ae9466'; ctx.fillRect(482, 137, 9, 360); ctx.fillRect(363, 306, 246, 9);
  ctx.fillStyle = '#594b37'; ctx.fillRect(493, 290, 6, 15);
}

function fireplace(ctx) {
  ctx.fillStyle = '#453225'; ctx.fillRect(650, 450, 293, 354);
  const colors = ['#8e452c', '#a45231', '#7b3d2a', '#965132', '#84402b'];
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 6; col++) {
      const x = 653 + col * 54 - (row % 2 ? 25 : 0);
      const y = 455 + row * 30;
      const left = Math.max(652, x);
      const right = Math.min(942, x + 50);
      if (right > left) {
        ctx.fillStyle = colors[(row * 3 + col) % colors.length];
        ctx.fillRect(left, y, right - left, 25);
        ctx.fillStyle = '#bd795039'; ctx.fillRect(left, y, right - left, 3);
      }
    }
  }
  ctx.fillStyle = '#120d09'; ctx.fillRect(714, 548, 181, 232);
  ctx.fillStyle = '#3d2417'; ctx.fillRect(718, 554, 172, 220);
  ctx.fillStyle = '#100c09'; ctx.fillRect(729, 562, 150, 206);
  ctx.fillStyle = '#8d7350'; ctx.fillRect(641, 786, 310, 27);
  ctx.fillStyle = '#af9466'; ctx.fillRect(651, 782, 295, 9);
  ctx.fillStyle = '#392519'; ctx.fillRect(638, 423, 312, 31);
  ctx.fillStyle = '#97653b'; ctx.fillRect(633, 415, 322, 14);
  ctx.fillStyle = '#c2945a'; ctx.fillRect(637, 415, 312, 5);
  for (let i = 0; i < 28; i++) {
    ellipse(ctx, 648 + i * 10.5, 450 + Math.sin(i * 0.7) * 8, 11, 9, i % 2 ? '#315331' : '#253e27');
  }
  for (let i = 0; i < 3; i++) {
    const x = 673 + i * 88;
    polygon(ctx, [[x, 463], [x + 33, 463], [x + 33, 510], [x + 15, 528], [x - 10, 528], [x - 10, 514], [x + 8, 501], [x + 8, 463]], i === 1 ? '#b8a27a' : '#ab3023');
    ctx.fillStyle = '#dfcca1'; ctx.fillRect(x - 2, 459, 37, 12);
  }
}

function cabinet(ctx) {
  ctx.fillStyle = '#332217'; ctx.fillRect(348, 716, 277, 136);
  ctx.fillStyle = '#8c6035'; ctx.fillRect(340, 705, 294, 14);
  ctx.fillStyle = '#171711'; ctx.fillRect(365, 729, 242, 52);
  ctx.fillStyle = '#241b15'; ctx.fillRect(365, 789, 242, 45);
  const colors = ['#9c3f2e', '#c09b4d', '#4d6e62', '#695c88', '#9d6838', '#a99365'];
  for (let i = 0; i < 15; i++) {
    ctx.fillStyle = colors[i % colors.length]; ctx.fillRect(371 + i * 15, 795 + (i % 3) * 3, 10, 34 - (i % 3) * 3);
  }
  ctx.fillStyle = '#5c4028'; ctx.fillRect(355, 848, 13, 22); ctx.fillRect(604, 848, 13, 22);
  ctx.fillStyle = '#493e2c'; ctx.fillRect(383, 544, 206, 155);
  ctx.fillStyle = '#85755b'; ctx.fillRect(389, 550, 195, 140);
  ctx.fillStyle = '#141c21'; ctx.fillRect(401, 562, 163, 113);
  ctx.fillStyle = '#3b3429'; ctx.fillRect(571, 565, 8, 11);
  for (let y = 597; y < 660; y += 10) { ctx.fillStyle = '#4a4536'; ctx.fillRect(571, y, 8, 3); }
  line(ctx, [[420, 542], [443, 519], [454, 542], [499, 516]], '#6d6756', 3);
}

function rugAndTable(ctx) {
  ellipse(ctx, 467, 1040, 322, 134, '#49311f');
  ellipse(ctx, 467, 1035, 312, 124, '#b18a47');
  ellipse(ctx, 467, 1033, 301, 115, '#7d2922');
  ellipse(ctx, 467, 1033, 252, 87, '#b59151');
  ellipse(ctx, 467, 1033, 234, 77, '#63271e');
  ellipse(ctx, 467, 1033, 135, 59, '#c3a465');
  ellipse(ctx, 467, 1033, 120, 49, '#253d4a');
  for (let i = 0; i < 24; i++) {
    const angle = i / 24 * Math.PI * 2;
    const x = 467 + Math.cos(angle) * 274;
    const y = 1033 + Math.sin(angle) * 99;
    polygon(ctx, [[x, y - 6], [x + 8, y], [x, y + 6], [x - 8, y]], '#c8a76a');
  }
  ctx.fillStyle = '#452717'; ctx.fillRect(539, 999, 18, 78); ctx.fillRect(735, 999, 18, 68);
  polygon(ctx, [[515, 963], [727, 958], [772, 1003], [526, 1010]], '#613d21');
  polygon(ctx, [[514, 950], [724, 947], [772, 989], [526, 996]], '#c4823e');
  line(ctx, [[527, 963], [723, 960], [750, 982], [539, 986], [527, 963]], '#edbc74', 4);
  ellipse(ctx, 583, 966, 24, 10, '#4b2c1c');
  ctx.fillStyle = '#e4c293'; ctx.fillRect(565, 926, 33, 37);
  ellipse(ctx, 581, 926, 17, 7, '#edc58c');
  ellipse(ctx, 581, 926, 12, 4, '#3c2319');
  ctx.strokeStyle = '#c99b64'; ctx.lineWidth = 6; ctx.strokeRect(598, 934, 13, 17);
  gift(ctx, 55, 779, 98, 79, '#273e67');
  gift(ctx, 158, 799, 70, 65, '#6d8a60');
  gift(ctx, 237, 771, 84, 95, '#a3432b');
}

export function createRoomArt() {
  const canvas = document.createElement('canvas');
  canvas.width = ROOM_WIDTH; canvas.height = ROOM_HEIGHT;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const wall = ctx.createLinearGradient(0, 0, 0, 820);
  wall.addColorStop(0, '#3d2d20'); wall.addColorStop(0.5, '#62432c'); wall.addColorStop(1, '#715031');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, 960, 1240);
  for (let x = 0; x < 960; x += 37) {
    ctx.fillStyle = '#291b1439'; ctx.fillRect(x, 0, 12, 820);
    for (let y = 50; y < 820; y += 29) {
      polygon(ctx, [[x + 23, y - 4], [x + 26, y], [x + 23, y + 4], [x + 20, y]], '#b08b4b29');
    }
  }
  ctx.fillStyle = '#432a18'; ctx.fillRect(0, 673, 960, 148);
  for (let x = 0; x < 960; x += 110) {
    ctx.strokeStyle = '#8e623c'; ctx.lineWidth = 3; ctx.strokeRect(x + 8, 689, 94, 111);
  }
  ctx.fillStyle = '#251b13'; ctx.fillRect(0, 811, 960, 18);
  ctx.fillStyle = '#93603a'; ctx.fillRect(0, 671, 960, 10);
  const floor = ctx.createLinearGradient(0, 820, 0, 1240);
  floor.addColorStop(0, '#634027'); floor.addColorStop(1, '#301c13');
  ctx.fillStyle = floor; ctx.fillRect(0, 829, 960, 411);
  for (let x = -1600; x < 2600; x += 160) line(ctx, [[480 + (x - 480) * 0.16, 829], [x, 1240]], '#1f130e', 5);
  for (const y of [881, 952, 1047, 1180]) line(ctx, [[0, y], [960, y]], '#362014', 2);
  const random = seededRandom(1999);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 ? '#e1b86b0a' : '#0b09070b';
    ctx.fillRect(random() * 960, random() * 1240, 2 + random() * 7, 1 + random() * 3);
  }
  ctx.fillStyle = '#21170f'; ctx.fillRect(0, 0, 960, 26);
  ctx.fillStyle = '#8b623a'; ctx.fillRect(0, 28, 960, 8);
  windowFrame(ctx); wreath(ctx); fireplace(ctx); cabinet(ctx); rugAndTable(ctx);
  return canvas;
}

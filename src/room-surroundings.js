import { ellipse, gift, line, polygon } from './room-art.js';
import { ROOM_WIDTH, ROOM_HEIGHT } from './room-layout.js';

export function createRoomSurroundings(width, height, frame) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width / 2));
  canvas.height = Math.max(1, Math.ceil(height / 2));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.scale(0.5, 0.5);
  ctx.translate(frame.x, frame.y);
  const sx = frame.width / ROOM_WIDTH;
  const sy = frame.height / ROOM_HEIGHT;
  ctx.scale(sx, sy);
  const left = -frame.x / sx;
  const right = (width - frame.x) / sx;
  const top = -frame.y / sy;
  const bottom = (height - frame.y) / sy;

  const wall = ctx.createLinearGradient(0, 0, 0, 820);
  wall.addColorStop(0, '#3d2d20'); wall.addColorStop(0.5, '#62432c'); wall.addColorStop(1, '#715031');
  ctx.fillStyle = wall; ctx.fillRect(left, top, right - left, bottom - top);
  for (let x = Math.floor(left / 37) * 37; x < right; x += 37) {
    ctx.fillStyle = '#291b1439'; ctx.fillRect(x, top, 12, 829 - top);
    for (let y = Math.floor((top - 50) / 29) * 29 + 50; y < 820; y += 29) {
      polygon(ctx, [[x + 23, y - 4], [x + 26, y], [x + 23, y + 4], [x + 20, y]], '#b08b4b29');
    }
  }
  ctx.fillStyle = '#432a18'; ctx.fillRect(left, 673, right - left, 148);
  ctx.strokeStyle = '#8e623c'; ctx.lineWidth = 3;
  for (let x = Math.floor(left / 110) * 110; x < right; x += 110) ctx.strokeRect(x + 8, 689, 94, 111);
  ctx.fillStyle = '#93603a'; ctx.fillRect(left, 671, right - left, 10);
  ctx.fillStyle = '#251b13'; ctx.fillRect(left, 811, right - left, 18);

  if (bottom > 829) {
    const floor = ctx.createLinearGradient(0, 820, 0, 1240);
    floor.addColorStop(0, '#634027'); floor.addColorStop(1, '#301c13');
    ctx.fillStyle = floor; ctx.fillRect(left, 829, right - left, bottom - 829);
    for (let x = Math.floor((left - 1200) / 160) * 160; x < right + 1200; x += 160) {
      const startX = 480 + (x - 480) * 0.16;
      const endX = startX + (x - startX) * ((bottom - 829) / 411);
      line(ctx, [[startX, 829], [endX, bottom]], '#1f130e', 5);
    }
    for (const y of [881, 952, 1047, 1180, 1340, 1540, 1780, 2060]) line(ctx, [[left, y], [right, y]], '#362014', 2);
  }

  // The side walls gain furniture only when there is enough space beside the main room.
  if (left < -250) {
    const x = Math.max(left + 50, -430);
    const w = Math.min(285, -x - 40);
    ctx.fillStyle = '#382519'; ctx.fillRect(x, 425, w, 402);
    ctx.fillStyle = '#91623a'; ctx.fillRect(x - 8, 412, w + 16, 17);
    const colors = ['#a65c42', '#8c9868', '#c3a56b', '#586b83', '#9c716b'];
    for (let row = 0; row < 3; row++) {
      ctx.fillStyle = '#241b14'; ctx.fillRect(x + 13, 444 + row * 114, w - 26, 92);
      for (let i = 0; i < Math.floor((w - 30) / 19); i++) {
        ctx.fillStyle = colors[(i + row * 2) % colors.length];
        const h = 56 + (i * 13 + row * 7) % 27;
        ctx.fillRect(x + 18 + i * 19, 530 + row * 114 - h, 13, h);
        ctx.fillStyle = '#d4b77c66'; ctx.fillRect(x + 20 + i * 19, 539 + row * 114 - h, 9, 3);
      }
      ctx.fillStyle = '#9c6a3d'; ctx.fillRect(x, 537 + row * 114, w, 9);
    }
    ctx.fillStyle = '#6b472c'; ctx.fillRect(x, 816, w, 16);
    ctx.strokeStyle = '#b28c50'; ctx.lineWidth = 9; ctx.strokeRect(x + w * 0.22, 180, w * 0.56, 155);
    ctx.fillStyle = '#1a2d2c'; ctx.fillRect(x + w * 0.22 + 5, 185, w * 0.56 - 10, 145);
    polygon(ctx, [[x + w / 2, 211], [x + w * 0.3, 304], [x + w * 0.7, 304]], '#4f7452');
    ellipse(ctx, x + w / 2, 209, 7, 7, '#e3be67');
  }
  if (right > 1210) {
    const x = 1018;
    const w = Math.min(286, right - x - 45);
    ellipse(ctx, x + w / 2, 870, w * 0.65, 32, '#21170f');
    ctx.fillStyle = '#682d25'; ctx.fillRect(x + 15, 561, w - 30, 210);
    ctx.fillStyle = '#8e4837'; ctx.fillRect(x + 24, 576, w - 48, 165);
    ctx.fillStyle = '#a16348'; ctx.fillRect(x + 20, 742, w - 40, 66);
    ctx.fillStyle = '#74372c'; ctx.fillRect(x, 684, 34, 153); ctx.fillRect(x + w - 34, 684, 34, 153);
    ctx.fillStyle = '#452b1c'; ctx.fillRect(x + 10, 833, 15, 32); ctx.fillRect(x + w - 25, 833, 15, 32);
    ctx.fillStyle = '#a39a75'; ctx.fillRect(x + w * 0.38, 639, w * 0.35, 88);
    line(ctx, [[x + w * 0.4, 657], [x + w * 0.71, 657], [x + w * 0.71, 709]], '#763d31', 6);
    const lamp = Math.min(right - 35, x + w + 90);
    line(ctx, [[lamp, 365], [lamp, 835]], '#ad8951', 7);
    ellipse(ctx, lamp, 843, 38, 10, '#80613c');
    polygon(ctx, [[lamp - 30, 309], [lamp + 30, 309], [lamp + 56, 385], [lamp - 56, 385]], '#d4b378');
    ellipse(ctx, lamp, 386, 55, 8, '#e6c88a');
  }

  // Tall phone screens gain ceiling lights and floor decorations rather than black bands.
  const wireY = Math.min(top + 65, 15);
  const wire = [];
  for (let x = left; x <= right + 20; x += 20) wire.push([x, wireY + Math.sin(x * 0.012) * 18]);
  line(ctx, wire, '#272018', 5);
  const lights = ['#db9251', '#849e60', '#d9bc76', '#7898b2'];
  let bulb = 0;
  for (let x = left + 18; x < right; x += 50) {
    const y = wireY + Math.sin(x * 0.012) * 18;
    line(ctx, [[x, y], [x, y + 16]], '#312719', 3);
    ellipse(ctx, x, y + 21, 5, 8, lights[bulb++ % lights.length]);
  }
  if (top < -180) {
    for (const x of [190, 480, 770]) {
      const y = top + 200 + Math.sin(x) * 30;
      line(ctx, [[x, wireY], [x, y]], '#9b77454d', 2);
      const star = Array.from({ length: 10 }, (_, i) => {
        const angle = i * Math.PI / 5 - Math.PI / 2;
        const radius = i % 2 ? 11 : 25;
        return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
      });
      polygon(ctx, star, '#c2a461');
    }
  }
  if (bottom > 1450) {
    gift(ctx, 80, bottom - 160, 105, 85, '#793c32');
    gift(ctx, 199, bottom - 132, 74, 60, '#526e54');
    gift(ctx, 728, bottom - 155, 112, 83, '#9d7942');
  }
  return canvas;
}

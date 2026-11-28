export const ROOM_WIDTH = 960;
export const ROOM_HEIGHT = 1240;

export function getRoomFrame(viewportWidth, viewportHeight) {
  const width = Math.max(1, Number.isFinite(viewportWidth) ? viewportWidth : 1);
  const height = Math.max(1, Number.isFinite(viewportHeight) ? viewportHeight : 1);
  const scale = Math.min(width / ROOM_WIDTH, Math.max(1, height - 92) / ROOM_HEIGHT);
  const roomWidth = Math.max(1, Math.floor(ROOM_WIDTH * scale));
  const roomHeight = Math.max(1, Math.floor(ROOM_HEIGHT * scale));
  return {
    x: Math.max(0, Math.floor((width - roomWidth) / 2)),
    y: Math.max(0, Math.floor((height - roomHeight) / 2) - 12),
    width: roomWidth,
    height: roomHeight,
    columns: Math.max(1, Math.floor(roomWidth / (width < 600 ? 3.3 : 5.3))),
    rows: Math.max(1, Math.floor(roomHeight / (width < 600 ? 4.8 : 7.6))),
  };
}

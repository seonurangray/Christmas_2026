import './style.css';
import { createAnimationState, advanceAnimation } from './animation.js';
import { createScene } from './scene.js';

document.querySelector('#app').innerHTML = `
  <main class="winter-scene" aria-label="따뜻한 ASCII 크리스마스 방">
    <canvas id="tree-canvas" role="img" tabindex="0" aria-keyshortcuts="Space ArrowLeft ArrowRight S R D 1 2 3" aria-label="벽난로가 타오르는 ASCII 크리스마스 방. 트리 전구, 창밖의 눈, TV와 실제 시각을 표시하는 ASCII 시계가 있습니다. 스페이스 키로 재생과 정지, 방향키나 드래그로 트리 회전, S로 눈, 1~3으로 색상, R로 초기화, D로 이미지 저장을 할 수 있습니다."></canvas>
    <div id="notice" class="notice" role="status" aria-live="polite"></div>
  </main>
`;

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const state = createAnimationState({ reducedMotion: motionPreference.matches });
const canvas = document.querySelector('#tree-canvas');
const notice = document.querySelector('#notice');
const events = new AbortController();
const listen = (target, name, listener) => target.addEventListener(name, listener, { signal: events.signal });
let noticeTimeout;
let frameId = null;
let lastFrame = null;
let pointerId = null;
let pointerX = 0;
let saving = false;
let scene;

function announce(message, visible = false) {
  clearTimeout(noticeTimeout);
  notice.textContent = message;
  notice.classList.toggle('visible', visible);
  noticeTimeout = setTimeout(() => notice.classList.remove('visible'), 3500);
}

function tick(timestamp) {
  frameId = null;
  if (!state.playing || document.hidden) { lastFrame = null; return; }
  if (lastFrame === null) lastFrame = timestamp;
  if (timestamp - lastFrame >= 1000 / 30 - 1) {
    advanceAnimation(state, (timestamp - lastFrame) / 1000);
    lastFrame = timestamp;
    scene.render();
  }
  frameId = requestAnimationFrame(tick);
}

function syncPlayback() {
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null; lastFrame = null;
  scene.render();
  if (state.playing && !document.hidden) frameId = requestAnimationFrame(tick);
}

function endDrag() {
  const releasedPointer = pointerId;
  pointerId = null;
  state.dragging = false;
  canvas.classList.remove('is-dragging');
  if (releasedPointer !== null && canvas.hasPointerCapture(releasedPointer)) canvas.releasePointerCapture(releasedPointer);
}

async function saveScene() {
  if (saving) return;
  saving = true;
  try { await scene.save(); announce('현재 장면을 PNG로 저장했어요.'); }
  catch (error) { announce(error.message, true); }
  finally { saving = false; }
}

try {
  scene = createScene(canvas, state);
  const observer = new ResizeObserver(() => scene.resize());
  observer.observe(canvas);
  scene.resize();
  syncPlayback();

  let clockMinute = Math.floor(Date.now() / 60000);
  const clockTimer = setInterval(() => {
    if (document.hidden) return;
    const minute = Math.floor(Date.now() / 60000);
    if (minute !== clockMinute) {
      clockMinute = minute;
      if (!state.playing) scene.render();
    }
  }, 1000);

  listen(canvas, 'pointerdown', event => {
    if (pointerId !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    pointerId = event.pointerId; pointerX = event.clientX;
    state.dragging = true;
    canvas.setPointerCapture(pointerId);
    canvas.classList.add('is-dragging');
  });
  listen(canvas, 'pointermove', event => {
    if (event.pointerId !== pointerId) return;
    state.angle += (event.clientX - pointerX) * 0.009;
    pointerX = event.clientX;
    scene.render();
  });
  listen(canvas, 'pointerup', endDrag);
  listen(canvas, 'pointercancel', endDrag);
  listen(canvas, 'lostpointercapture', endDrag);
  listen(window, 'blur', endDrag);
  listen(canvas, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (![' ', 'arrowleft', 'arrowright', 's', 'r', 'd', '1', '2', '3'].includes(key)) return;
    event.preventDefault();
    if (event.repeat && !key.startsWith('arrow')) return;
    if (key === ' ') { state.playing = !state.playing; syncPlayback(); return; }
    if (key === 'd') { void saveScene(); return; }
    if (key === 'r') {
      endDrag(); Object.assign(state, createAnimationState({ reducedMotion: motionPreference.matches }));
      syncPlayback(); return;
    }
    if (key === 's') state.snowing = !state.snowing;
    if (['1', '2', '3'].includes(key)) state.theme = ['classic', 'golden', 'frost'][Number(key) - 1];
    if (key.startsWith('arrow')) state.angle += key === 'arrowright' ? 0.12 : -0.12;
    scene.render();
  });
  listen(document, 'visibilitychange', () => { endDrag(); syncPlayback(); });
  listen(motionPreference, 'change', event => {
    if (event.matches) { state.playing = false; syncPlayback(); }
  });
  if (import.meta.hot) import.meta.hot.dispose(() => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    clearInterval(clockTimer); clearTimeout(noticeTimeout);
    events.abort(); observer.disconnect(); scene.dispose();
  });
} catch (error) {
  state.playing = false;
  announce(error.message, true);
}

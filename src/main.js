import './style.css';
import { createAnimationState, advanceAnimation } from './animation.js';
import { createScene } from './scene.js';

const icons = {
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/>',
  rotate: '<path d="M20 7a9 9 0 0 0-15-2L3 7m0-5v5h5M4 17a9 9 0 0 0 15 2l2-2m0 5v-5h-5"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M7 19l1-4-4-1M17 5l-1 4 4 1"/>',
  settings: '<path d="M4 7h16M4 17h16M8 4v6M16 14v6"/>',
  sparkle: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
};

const icon = (name, className = '') => `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

document.querySelector('#app').innerHTML = `
  <main class="winter-scene" aria-label="따뜻한 ASCII 크리스마스 방">
    <canvas id="tree-canvas" role="img" tabindex="0" aria-keyshortcuts="ArrowLeft ArrowRight" aria-label="벽난로가 타오르는 ASCII 크리스마스 방. 트리 전구가 반짝이고 창밖에는 눈이 내립니다. 작은 TV, 러그와 찻잔이 있는 테이블, 선물상자가 있습니다. 드래그하거나 방향키로 트리를 돌릴 수 있습니다."></canvas>
    <div class="scene-tools" role="toolbar" aria-label="장면 조작">
      <button id="playback" class="icon-button" aria-label="움직임 멈추기" title="움직임 멈추기">${icon('pause')}</button>
      <span class="tool-divider" aria-hidden="true"></span>
      <button class="theme-button" data-theme="classic" aria-label="클래식" title="클래식" aria-pressed="true"><span class="swatch swatch-classic" aria-hidden="true"></span></button>
      <button class="theme-button" data-theme="golden" aria-label="골든" title="골든" aria-pressed="false"><span class="swatch swatch-golden" aria-hidden="true"></span></button>
      <button class="theme-button" data-theme="frost" aria-label="프로스트" title="프로스트" aria-pressed="false"><span class="swatch swatch-frost" aria-hidden="true"></span></button>
      <span class="tool-divider" aria-hidden="true"></span>
      <button id="snow" class="icon-button" role="switch" aria-checked="true" aria-label="눈 내리기" title="눈 내리기">${icon('snow')}</button>
      <button id="save" class="icon-button" aria-label="장면 저장" title="장면 저장">${icon('download')}</button>
      <details class="settings" id="settings">
        <summary class="icon-button" role="button" aria-label="장면 설정" title="장면 설정">${icon('settings')}</summary>
        <div class="settings-popover">
          <div class="setting-row">
            <span id="rotation-label">자동 회전</span>
            <button id="rotation" class="switch" role="switch" aria-checked="true" aria-labelledby="rotation-label"><span></span></button>
          </div>
          <div class="setting-row">
            <label for="speed">회전 속도</label>
            <input id="speed" type="range" min="0.25" max="2" step="0.25" value="1" />
            <output id="speed-value" for="speed">1×</output>
          </div>
          <button id="reset" class="reset-button" aria-label="처음으로">${icon('reset')}처음으로</button>
        </div>
      </details>
    </div>
    <div id="notice" class="notice" role="status" aria-live="polite"></div>
  </main>
`;

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const state = createAnimationState({ reducedMotion: motionPreference.matches });
const canvas = document.querySelector('#tree-canvas');
const playback = document.querySelector('#playback');
const speed = document.querySelector('#speed');
const notice = document.querySelector('#notice');
let noticeTimeout;
let frameId = null;
let lastFrame = null;
let pointerId = null;
let pointerX = 0;
let scene;

function announce(message) {
  clearTimeout(noticeTimeout);
  notice.textContent = message;
  // Routine confirmations are announced without adding copy over the scenery.
  noticeTimeout = setTimeout(() => notice.classList.remove('visible'), 3500);
}

function updateControls() {
  playback.setAttribute('aria-label', state.playing ? '움직임 멈추기' : '움직임 재생하기');
  playback.title = playback.getAttribute('aria-label');
  playback.innerHTML = icon(state.playing ? 'pause' : 'play');
  document.querySelector('#rotation').setAttribute('aria-checked', String(state.rotating));
  document.querySelector('#snow').setAttribute('aria-checked', String(state.snowing));
  speed.value = state.speed;
  document.querySelector('#speed-value').value = `${state.speed}×`;
  for (const button of document.querySelectorAll('[data-theme]')) {
    button.setAttribute('aria-pressed', String(button.dataset.theme === state.theme));
  }
  document.documentElement.dataset.theme = state.theme;
}

function tick(timestamp) {
  frameId = null;
  if (!state.playing || document.hidden) { lastFrame = null; return; }
  if (lastFrame === null) lastFrame = timestamp;
  // A 30 fps composition keeps thousands of actual text glyphs inexpensive.
  // Allow clock jitter so a 30 Hz display does not skip alternate frames.
  if (timestamp - lastFrame >= 1000 / 30 - 1) {
    advanceAnimation(state, (timestamp - lastFrame) / 1000);
    lastFrame = timestamp;
    scene.render();
  }
  frameId = requestAnimationFrame(tick);
}

function syncPlayback() {
  if (frameId !== null) cancelAnimationFrame(frameId);
  frameId = null;
  lastFrame = null;
  updateControls();
  scene.render();
  if (state.playing && !document.hidden) frameId = requestAnimationFrame(tick);
}

try {
  scene = createScene(canvas, state);
  const observer = new ResizeObserver(() => scene.resize());
  observer.observe(canvas);
  scene.resize();
  syncPlayback();

  // The room may be paused, but its real clock still needs to roll over each minute.
  let clockMinute = Math.floor(Date.now() / 60000);
  const clockTimer = setInterval(() => {
    if (document.hidden) return;
    const minute = Math.floor(Date.now() / 60000);
    if (minute !== clockMinute) {
      clockMinute = minute;
      if (!state.playing) scene.render();
    }
  }, 1000);

  playback.addEventListener('click', () => {
    state.playing = !state.playing;
    syncPlayback();
  });

  document.querySelector('#rotation').addEventListener('click', () => {
    state.rotating = !state.rotating;
    updateControls();
    scene.render();
  });
  document.querySelector('#snow').addEventListener('click', () => {
    state.snowing = !state.snowing;
    updateControls();
    scene.render();
  });
  speed.addEventListener('input', () => { state.speed = Number(speed.value); updateControls(); });
  for (const button of document.querySelectorAll('[data-theme]')) {
    button.addEventListener('click', () => {
      state.theme = button.dataset.theme;
      updateControls();
      scene.render();
    });
  }

  document.addEventListener('pointerdown', (event) => {
    const settings = document.querySelector('#settings');
    if (!settings.contains(event.target)) settings.open = false;
  });
  document.addEventListener('keydown', (event) => {
    const settings = document.querySelector('#settings');
    if (event.key === 'Escape' && settings.open) {
      settings.open = false;
      settings.querySelector('summary').focus();
    }
  });

  document.querySelector('#reset').addEventListener('click', () => {
    endDrag();
    Object.assign(state, createAnimationState({ reducedMotion: motionPreference.matches }));
    syncPlayback();
    announce('처음의 크리스마스로 돌아왔어요.');
  });

  document.querySelector('#save').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await scene.save();
      announce('지금의 크리스마스를 PNG로 저장했어요.');
    } catch (error) {
      announce(error.message);
      notice.classList.add('visible');
    } finally {
      button.disabled = false;
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (pointerId !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    pointerId = event.pointerId;
    pointerX = event.clientX;
    state.dragging = true;
    canvas.setPointerCapture(pointerId);
    canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    state.angle += (event.clientX - pointerX) * 0.009;
    pointerX = event.clientX;
    scene.render();
  });
  canvas.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    state.angle += event.key === 'ArrowRight' ? 0.12 : -0.12;
    scene.render();
  });
  function endDrag() {
    const releasedPointer = pointerId;
    pointerId = null;
    state.dragging = false;
    canvas.classList.remove('is-dragging');
    if (releasedPointer !== null && canvas.hasPointerCapture(releasedPointer)) canvas.releasePointerCapture(releasedPointer);
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);
  window.addEventListener('blur', endDrag);
  document.addEventListener('visibilitychange', () => {
    endDrag();
    syncPlayback();
  });
  motionPreference.addEventListener('change', (event) => {
    if (event.matches) { state.playing = false; syncPlayback(); }
  });
  if (import.meta.hot) import.meta.hot.dispose(() => {
    clearInterval(clockTimer);
    if (frameId !== null) cancelAnimationFrame(frameId);
    observer.disconnect();
    scene.dispose();
  });
} catch (error) {
  state.playing = false;
  updateControls();
  announce(error.message);
  notice.classList.add('visible');
  for (const control of document.querySelectorAll('button, input')) control.disabled = true;
}

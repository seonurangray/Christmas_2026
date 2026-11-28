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
  drag: '<path d="m4 8-3 4 3 4m16-8 3 4-3 4M1 12h22"/>',
  sparkle: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
};

const icon = (name, className = '') => `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

document.querySelector('#app').innerHTML = `
  <header class="site-header">
    <a class="wordmark" href="./" aria-label="Christmas, in characters. 처음으로">
      <span class="brand-star" aria-hidden="true">*</span>
      <span>Christmas, <span class="wordmark-sub">in characters.</span></span>
    </a>
    <div class="header-right">
      <span class="edition">겨울, 2026</span>
      <span class="header-divider" aria-hidden="true"></span>
      <button class="save-button" id="save" aria-label="장면 저장">${icon('download')}<span>장면 저장</span></button>
    </div>
  </header>

  <main class="experience">
    <section class="introduction" aria-labelledby="title">
      <div class="intro-star" aria-hidden="true">${icon('sparkle')}<span>올겨울의 작은 반짝임</span></div>
      <h1 id="title">문자로 피어난<br />크리스마스.</h1>
      <p class="description">작은 문자들이 모여, 커다란 겨울이 됩니다.<br />당신만의 크리스마스를 천천히 감상해 보세요.</p>

      <fieldset class="theme-picker">
        <legend>트리의 빛</legend>
        <div class="theme-options">
          <button class="theme-button" data-theme="classic" aria-pressed="true"><span class="swatch swatch-classic" aria-hidden="true"></span>클래식</button>
          <button class="theme-button" data-theme="golden" aria-pressed="false"><span class="swatch swatch-golden" aria-hidden="true"></span>골든</button>
          <button class="theme-button" data-theme="frost" aria-pressed="false"><span class="swatch swatch-frost" aria-hidden="true"></span>프로스트</button>
        </div>
      </fieldset>

      <div class="playback-controls">
        <button id="playback" class="playback-button" aria-label="움직임 멈추기">${icon('pause')}<span>잠시 멈추기</span></button>
        <button id="reset" class="reset-button" aria-label="처음으로" title="처음으로">${icon('reset')}</button>
      </div>
      <p class="little-note">바쁘게 흐른 하루에, 잠깐의 크리스마스.</p>
    </section>

    <section class="scene-panel" aria-label="나만의 크리스마스 트리">
      <div class="tree-viewport">
        <div class="tree-glow" aria-hidden="true"></div>
        <div class="scene-status"><span class="status-dot"></span><span id="playback-status">반짝이는 중</span></div>
        <canvas id="tree-canvas" role="img" tabindex="0" aria-keyshortcuts="ArrowLeft ArrowRight" aria-label="ASCII 문자로 이루어진 입체 크리스마스 트리. 반짝이는 별과 장식, 내리는 눈을 표현합니다. 드래그하거나 좌우 방향키로 트리를 돌릴 수 있습니다.">
          별표와 점, 더하기 기호로 만든 초록빛 크리스마스 트리입니다. 아래 설정으로 움직임과 색을 바꿀 수 있습니다.
        </canvas>
      </div>
      <p class="drag-hint">${icon('drag')}<span>드래그 또는 방향키로 트리를 돌려보세요</span></p>
      <div class="scene-controls" aria-label="장면 설정">
        <div class="switch-setting">
          <span id="rotation-label">${icon('rotate')}자동 회전</span>
          <button id="rotation" class="switch" role="switch" aria-checked="true" aria-labelledby="rotation-label"><span></span></button>
        </div>
        <div class="switch-setting">
          <span id="snow-label">${icon('snow')}눈 내리기</span>
          <button id="snow" class="switch" role="switch" aria-checked="true" aria-labelledby="snow-label"><span></span></button>
        </div>
        <div class="speed-setting">
          <label for="speed">회전 속도</label>
          <input id="speed" type="range" min="0.25" max="2" step="0.25" value="1" />
          <output id="speed-value" for="speed">1×</output>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <p>작은 문자에 담은, 따뜻한 크리스마스.</p>
    <div class="footer-signature"><span aria-hidden="true">. * +</span> Merry Christmas <span class="footer-year">2026</span></div>
  </footer>
  <div id="notice" class="notice" role="status" aria-live="polite"></div>
`;

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const state = createAnimationState({ reducedMotion: motionPreference.matches });
const canvas = document.querySelector('#tree-canvas');
const playback = document.querySelector('#playback');
const status = document.querySelector('#playback-status');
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
  notice.classList.add('visible');
  noticeTimeout = setTimeout(() => notice.classList.remove('visible'), 3500);
}

function updateControls() {
  playback.setAttribute('aria-label', state.playing ? '움직임 멈추기' : '움직임 재생하기');
  playback.innerHTML = `${icon(state.playing ? 'pause' : 'play')}<span>${state.playing ? '잠시 멈추기' : '다시 반짝이기'}</span>`;
  status.textContent = state.playing ? '반짝이는 중' : '잠시 쉬는 중';
  document.querySelector('.scene-status').classList.toggle('is-paused', !state.playing);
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
  if (timestamp - lastFrame >= 1000 / 30) {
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
    if (frameId !== null) cancelAnimationFrame(frameId);
    observer.disconnect();
    scene.dispose();
  });
} catch (error) {
  state.playing = false;
  updateControls();
  status.textContent = '장면을 열지 못했어요';
  announce(error.message);
  for (const control of document.querySelectorAll('button, input')) control.disabled = true;
}

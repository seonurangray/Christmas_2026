# ASCII Christmas Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan in this session. Steps use checkbox syntax for tracking.

**Goal:** Deliver an interactive, animated ASCII Christmas tree for the browser.

**Architecture:** Vite with vanilla JavaScript. Three.js perspective camera and transforms project procedural point geometry; Canvas 2D draws actual ASCII glyphs. A small independent animation state module governs playback and timing.

**Tech Stack:** JavaScript, Three.js, Canvas 2D, Vite, Node test runner, Playwright with installed Chrome.

**Spec:** `docs/superpowers/specs/2026-11-28-ascii-christmas-design.md`

## Global Constraints
- Work in the existing repository; public GitHub Pages deployment is now authorized. Do not change system licensing.
- Use ASCII characters for the scene. No remotely loaded fonts, imagery or runtime CDN dependencies.
- Speed range 0.25–2; reduced motion starts paused; hidden tabs stop the animation loop.

## Review Focus
- Narrow screens: no horizontal overflow, all controls reachable.
- Reduced motion: still composition until explicit play.
- Long inactive tabs: no large time jump on resume.
- Pointer cancellation: rotation never remains stuck in dragging state.
- Export: PNG is valid, opaque and contains the current tree.

### Task 1: Scene and animation model
**Files:** `src/animation.js`, `src/geometry.js`, `tests/animation.test.js`, `tests/geometry.test.js`.
**Interfaces:** `createAnimationState({reducedMotion})` and `advanceAnimation(state, deltaSeconds)`; `createTreePoints(seed)` returns `{x,y,z,glyph,kind,phase}` objects.
- [x] Write failing tests for frozen time when paused, stopped rotation with moving snow, bounded resume deltas, and finite non-flat geometry made of ASCII.
- [x] Run `npm test` and confirm failures expose missing behavior.
- [x] Implement state updates and procedural tree, garland, ornament, star, trunk and ground geometry.
- [x] Run `npm test`; expect all passing.

### Task 2: Browser experience
**Files:** `src/main.js`, `src/scene.js`, `src/style.css`, `index.html`, `public/favicon.svg`, `tests/browser/christmas.spec.js`.
**Interfaces:** `createScene(canvas, state)` returns `{render, resize, save, dispose}`; UI mutates the animation state and redraws.
- [x] Write browser checks for render, motion, pause, themes, switches, drag, export, mobile and reduced motion.
- [x] Run browser tests against the empty page and confirm a user-visible feature fails.
- [x] Build the responsive UI and glyph renderer; wire timing, input, preferences and export.
- [x] Run unit/browser tests and `npm run build`; inspect desktop/mobile screenshots.

### Task 3: Handoff
**Files:** `README.md`, `docs/superpowers/progress.md`.
- [x] Document local commands, controls, skill sources and verification.
- [x] Review the actual implementation against the spec, fix material issues, rerun relevant checks.
- [x] Provide the working local URL and note any remaining verification limits.


### Task 4: Immersive black winter scene (user revision)
- [x] Remove all introduction, header, footer and description text; use the entire viewport.
- [x] Keep controls as compact accessible icons with optional settings.
- [x] Add ASCII moon, stars, shooting stars, forest, gifts, snowman and snowdrifts.
- [x] Apply pure black to the page and PNG exports; remove the old title font.
- [x] Verify scene-only layout fails before the change, then passes; inspect desktop/mobile views and review the changed code.
- [x] Run final tests and production build; prepare the change for GitHub Pages. Deployment results are recorded in GitHub Actions.

### Task 5: Reference-inspired cozy room
- [x] Inspect the supplied Instagram reel, including multiple frames of its room and animation.
- [x] Add and run failing room-fit tests for phone, desktop, landscape and zero-size viewports.
- [x] Build cached procedural room artwork, shared-time animated details and a colored ASCII glyph atlas.
- [x] Preserve playback, themes, window-snow toggle, tree interaction, reduced motion, PNG export and black outer background.
- [x] Inspect desktop/mobile room screenshots; remove obsolete outdoor scenery and update documentation.
- [x] Complete independent review, final tests/build and publication preparation. Public deployment results are tracked in GitHub Actions.

### Task 6: Actual local time and filled margins
- [x] Add failing clock-format/midnight tests and browser cases for paused clock updates and nonempty outer regions.
- [x] Read device local time for the clock, update paused displays on minute changes, and keep exported digits current.
- [x] Extend wallpaper/floor to the viewport and add furniture, hanging lights/stars and presents outside the main room.
- [x] Preserve the full room on phone/desktop layouts and cap total ASCII grid density.
- [x] Review the changes independently, inspect both layouts, and run the full tests and production build.
- [x] Complete publication preparation; live deployment results are tracked in GitHub Actions.

### Task 7: ASCII clock and no control bar
- [x] Reproduce ordinary clock-number rendering and visible control bar with failing tests.
- [x] Build five-row # patterns for real-time digits and remove all on-screen controls.
- [x] Preserve drag and optional keyboard playback/theme/snow/reset/export shortcuts.
- [x] Verify 14 unit tests, 13 browser tests, build, screenshots, and read-only review.
- [x] Prepare the reviewed change for public deployment; live results are tracked in GitHub Actions.

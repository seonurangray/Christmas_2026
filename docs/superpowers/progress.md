# Execution ledger — ASCII Christmas

- Plan: `docs/superpowers/plans/2026-11-28-ascii-christmas.md`.
- User authorized the recommended direction and implementation; continue without additional design questions.
- Installed frontend-design, threejs-fundamentals, threejs-geometry and threejs-performance into the user's Codex skills directory.
- Working in the user's existing empty checkout. System Git exits with the Xcode-license message, so branch/worktree/commit operations cannot run; file work and tests proceed in place.
- Pre-flight: Task 2 consumes the state and geometry interfaces defined in Task 1; consistent.
- Three.js skill targets r186; npm currently provides r187. Use stable camera/math APIs, verify installed code and browser behavior.
- Task 1: complete. Seven unit tests failed against stub behavior, then passed with the real model and procedural geometry.
- Task 2: browser tests failed on the empty page as expected. First implementation passes all six Chrome integration tests, including pause/resume, colors/settings/drag/reset, PNG download, reduced motion and mobile overflow.
- Korean display type uses a locally bundled 12 KB Gowun Batang title subset, with its SIL OFL license. No runtime font CDN.

- Task 2: complete. Keyboard rotation, pointer cancellation, 320 px local-asset rendering, and responsive screenshots verified.
- Final review: independent read-only reviewer found no Critical/Important issues; confirmed widths 320–2560 have no horizontal overflow. One PNG bottom-row alpha seam was reproduced at widths 320 and 1920, then corrected by filling physical output pixels before scaling. Both regression cases failed before the fix and pass afterward. No findings remain deferred.
- Production smoke: built app works under /christmas/, local title font loads, and PNG decodes correctly with visible glyphs.
- Task 3: complete. README includes setup, controls, build, tests, architecture, skill sources and font licensing. Final verification: 7 unit tests and 10 Chrome browser tests pass; production build succeeds.
- Verification limit: Safari and physical touch devices were not tested. Git commits/branches remain unavailable due to the host Xcode-license restriction. Local preview remains at http://127.0.0.1:4173/.

## GitHub Pages publication

- User explicitly authorized making `seonurangray/Christmas_2026` public, uploading the source, and publishing through GitHub Pages.
- Confirmed the remote repository is empty and the authenticated user has admin and push permissions.
- Located a working Git executable at `/Library/Developer/CommandLineTools/usr/bin/git`; system licensing was not changed.
- Deployment preflight: seven unit tests pass and the production build succeeds. The browser suite previously passed all ten checks on this same application source.

- Initial publication: commit `40299bf` pushed, repository visibility set to public, Pages configured for workflow builds, and Actions run `46145703598` completed successfully.
- User revision: remove visible copy, make the scene full-screen, freely add festive surroundings, and use pure black backgrounds including PNG exports.
- Added ASCII scenery, small icon controls and optional settings; removed unused display font. The scene-only browser assertion failed before implementation; the updated browser suite then passed all ten cases.
- Independent review found no material issues; its optional Escape-focus correction was applied. No default visible copy remains; all scenery shares the pause/reduced-motion time state.
- Final revision checks: seven unit tests and ten Chrome browser tests pass, production build succeeds, and git diff has no whitespace errors. Page background is rgb(0,0,0), initial visible body text is empty, exported PNG corner is RGBA(0,0,0,255), and Escape returns focus to the settings button.

## Cozy room reference revision

- User requested the mood of Instagram reel `DgKskOKBGZ1`. Direct browser viewing succeeded; inspected frames at 1, 4 and 8 seconds. Reference shows a warm room with tree, snowy curtained window, fireplace and stockings, CRT television, clock, rug and mug table.
- Implemented original procedural artwork and animation using local code, sampled into a pre-rendered colored ASCII glyph atlas. Black outer background and icon controls remain; all animation uses the existing shared time state.
- Four room-fit tests failed against the initial stub and passed after implementation. Eleven unit tests and ten browser tests passed in the first full run. Desktop and mobile screenshots inspected, then character cell tint and tree/fire highlights adjusted for readability.
- Local QA uses temporary Vite servers which are closed in finally blocks, preserving the user's request to keep the local server off.
- Final room review: no material findings. Increased table/mug/steam contrast after screenshot review. Final tests: 11 unit + 10 Chrome browser checks pass; production build succeeds.
- Measured Chrome playback initially rendered 17 fps on a 30 Hz requestAnimationFrame cadence. Render itself took ~14 ms; a strict frame threshold skipped frames due to clock jitter. Added 1 ms scheduling tolerance, then measured 30 fps with ~12 ms average render time. Half-resolution software compositing and a glyph atlas reduce rendering work.
- All temporary local servers were shut down after verification.

## Real clock and filled margins

- User requested actual time and filling the black empty areas. Added local 24-hour clock formatting, midnight rollover, and minute-based updates while the room is paused. The clock's ASCII digits are drawn sharply for phone readability.
- Added a cached extended room backdrop: wallpaper and perspective flooring continue to all edges; wide displays gain a bookshelf/picture and armchair/lamp, and tall displays gain ceiling lights, hanging stars and extra gifts.
- Two clock unit tests and the two new browser scenarios failed before implementation. The 13-unit/12-browser suite then passed, including paused 23:59 to 00:00 rollover and visible scenery in formerly black regions on both desktop and mobile.
- Independent review found no actionable issues in clock/timezone/timer, resizing/compositing or export behavior. Desktop and mobile screenshots inspected. Final browser run follows a small clock-legibility improvement.
- Final verification: 13 unit tests and 12 browser tests pass after the legibility adjustment; production build succeeds.

## ASCII clock correction and control-bar removal

- User correctly identified that the sharp clock overlay used ordinary numeral text rather than ASCII-art digits. Replaced it with five-row #/space patterns while preserving actual local time and paused minute refresh.
- Removed the full bottom toolbar per the user's screenshot. Scene-only display retains optional keyboard shortcuts and pointer dragging; event handlers use AbortController cleanup.
- Regression tests failed before implementation. Final verification: 14 unit tests and 13 browser tests pass; production build and whitespace checks succeed. Screenshots confirm ASCII clock marks and zero visible controls. Independent read-only review found no actionable issues.

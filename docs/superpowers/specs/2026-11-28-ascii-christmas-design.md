# Christmas, in characters.

## Intent
Build an animated ASCII Christmas tree in this repository, viewed in a browser. The user authorized proceeding with the recommended frontend-design and Three.js skills and delegated the remaining choices.

## Approaches
- A flat text tree is lightweight but offers little depth when rotated.
- A 3D tree projected into actual ASCII glyphs provides visible rotation and a distinctive text-art appearance. Chosen as the recommended direction.
- Full WebGL meshes plus an ASCII image filter require GPU support and pixel readback. Instead, use Three.js perspective math and a depth-aware Canvas 2D glyph renderer: actual letters, no GPU requirement, compact bundle.

## Experience
The user requested removing the introduction, heading and description so only the scene is visible, adding festive surroundings freely, and making the background pure black. A full-screen rotating tree sits in a field of ASCII stars, with a crescent moon, small forest trees, presents, a snowman, snowdrifts and occasional shooting stars. Small icon-only controls sit at the bottom; settings text appears only when opened.

Desktop and mobile use the entire viewport without scrolling. Palette: pure black #000000, pine #82b99b, gold #e7c587 and pale snow. All scenery uses printable ASCII characters. No external fonts or image assets. PNG export includes the scene and pure black background without decorative text or borders.

## Behavior
- Automatic slow rotation, mouse/touch drag, twinkling lights and falling snow.
- Pause/resume all automatic animation; independent rotation and snow switches; speed slider (0.25–2); classic, gold and frost palettes; reset; save the current scene as PNG.
- Reduced motion starts paused. Explicit play enables animation. Hidden tabs stop the animation loop. Resizing and pointer cancellation preserve a usable scene.
- Keyboard-operable controls, focus indicators, Korean accessible labels, and a descriptive canvas alternative.
- No backend or accounts. The user explicitly authorized public GitHub Pages deployment and subsequent updates.

## Verification
Check user-visible motion and controls in Chrome, desktop/mobile layouts, reduced motion, PNG download and production build. Unit tests cover animation timing and geometry validity. Git operations may be unavailable because the host's system Git requires an Xcode license; do not modify system licensing.

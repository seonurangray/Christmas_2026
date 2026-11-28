# Christmas, in characters.

## Intent
Build an animated ASCII Christmas tree in this repository, viewed in a browser. The user authorized proceeding with the recommended frontend-design and Three.js skills and delegated the remaining choices.

## Approaches
- A flat text tree is lightweight but offers little depth when rotated.
- A 3D tree projected into actual ASCII glyphs provides visible rotation and a distinctive text-art appearance. Chosen as the recommended direction.
- Full WebGL meshes plus an ASCII image filter require GPU support and pixel readback. Instead, use Three.js perspective math and a depth-aware Canvas 2D glyph renderer: actual letters, no GPU requirement, compact bundle.

## Experience
An immersive evergreen night with a large rotating tree, green needles, warm gold garlands, twinkling ornaments, an ASCII star and falling ASCII snow. The scene is the primary content. Quiet Korean copy and small controls sit beside it, rather than a marketing dashboard.

Desktop uses a left-aligned introduction and a larger tree on the right; mobile stacks the introduction, scene and controls. Palette: night #081411, pine #82b99b, gold #e7c587, paper #f0eee4, muted #9ca9a0. Serif display typography and system sans-serif UI; monospace for glyphs. No external fonts or image assets required.

## Behavior
- Automatic slow rotation, mouse/touch drag, twinkling lights and falling snow.
- Pause/resume all automatic animation; independent rotation and snow switches; speed slider (0.25–2); classic, gold and frost palettes; reset; save the current scene as PNG.
- Reduced motion starts paused. Explicit play enables animation. Hidden tabs stop the animation loop. Resizing and pointer cancellation preserve a usable scene.
- Keyboard-operable controls, focus indicators, Korean accessible labels, and a descriptive canvas alternative.
- No backend, accounts or deployment. Deliver source, locked dependencies, build and a local preview.

## Verification
Check user-visible motion and controls in Chrome, desktop/mobile layouts, reduced motion, PNG download and production build. Unit tests cover animation timing and geometry validity. Git operations may be unavailable because the host's system Git requires an Xcode license; do not modify system licensing.

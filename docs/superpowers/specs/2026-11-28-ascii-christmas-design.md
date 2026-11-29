# Christmas, in characters.

## Intent
Build an animated ASCII Christmas tree in this repository, viewed in a browser. The user authorized proceeding with the recommended frontend-design and Three.js skills and delegated the remaining choices.

## Approaches
- A flat text tree is lightweight but offers little depth when rotated.
- A 3D tree projected into actual ASCII glyphs provides visible rotation and a distinctive text-art appearance. Chosen as the recommended direction.
- For the indoor revision, cache procedural Canvas room artwork, animate the tree with Three.js matrices, then sample the complete room into a colored ASCII glyph atlas. A half-resolution software surface avoids GPU readbacks and keeps the composition consistent without external assets.

## Experience
Latest user reference: https://www.instagram.com/reel/DgKskOKBGZ1/ (viewed directly in Chrome). The user wants its nostalgic, warm indoor Christmas-room mood: tree left, snow outside a curtained central window, fireplace/wreath/stockings right, a small CRT television and clock, rug and mug table in the foreground. Build an original procedural room with a dense colored ASCII texture. Fireplace flames/embers, window snow, tree and string lights, candles, CRT channels and mug steam animate through shared state.time. The user subsequently requested removing the entire control bar. Show only the scene, with no visible controls, headings or descriptions; retain optional keyboard shortcuts and drag interaction.

The canvas fills the viewport. The complete main room fits inside it; the user's latest request replaces formerly black margins with continuous wallpaper, wood flooring and seasonal details. Wide screens gain a bookshelf, wall picture, armchair and lamp; tall screens gain ceiling lights, hanging stars and floor presents. Sample the complete composition into colored ASCII glyphs, with a faint cell tint for phone readability and a roughly 28,000-cell density cap. No external fonts, images, video or music. PNG export includes the complete room without marketing text or borders.

The clock displays device local time as HH:mm, including midnight rollover. Each digit must be formed from a five-row ASCII # pattern, never overlaid as ordinary numeral text. It keeps updating while animation is paused or reduced motion is enabled. A one-second timer checks minute changes without repainting an unchanged paused scene; visibility recovery reads current time. Other animations use state.time.

## Behavior
- Automatic slow rotation, mouse/touch drag, twinkling lights and falling snow.
- Pause/resume all automatic animation; independent rotation and snow switches; speed slider (0.25–2); classic, gold and frost palettes; reset; save the current scene as PNG.
- Reduced motion starts paused. Explicit play enables animation. Hidden tabs stop the animation loop. Resizing and pointer cancellation preserve a usable scene.
- Keyboard-operable controls, focus indicators, Korean accessible labels, and a descriptive canvas alternative.
- No backend or accounts. The user explicitly authorized public GitHub Pages deployment and subsequent updates.

## Verification
Check user-visible motion and controls in Chrome, desktop/mobile layouts, reduced motion, PNG download and production build. Unit tests cover animation timing and geometry validity. Git operations may be unavailable because the host's system Git requires an Xcode license; do not modify system licensing.

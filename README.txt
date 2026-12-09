AQUA LEGENDS — MOVEMENT & PRESENTATION REBUILD
=============================================

Files in this package
- index.html
- game.js

What was changed
- Fixed player control so the selected Azure field player can move with the joystick both when attacking and defending.
- Added continuous treading-water/sculling motion and eggbeater leg movement even while players are stationary.
- Added subtle positional drift so the athletes do not freeze into mannequin poses.
- Kept AI tactical movement, support positioning, goalkeeper tracking, passes, catches, shots, and ball physics.
- Improved mobile camera framing, water material, athlete proportions, and touch input handling.
- Removed an unused remote GLTF loader import.

Install
1. Extract this ZIP.
2. Replace BOTH index.html and game.js in the repository root.
3. Commit both files to main.
4. Wait for GitHub Pages to deploy, then reload the site. On iPhone Safari, use the reload button; if the old build remains, open a Private tab to test the new deployment.

Honest limits
This is still a browser prototype using procedural 3D athletes and procedural animation. It is not FIFA-level photorealism, does not use professional motion-capture, and does not have real online multiplayer yet. It should now visibly animate the athletes and respond to joystick input; actual AAA realism requires licensed/commissioned rigged human models, mocap animation, and a dedicated rendering pipeline.

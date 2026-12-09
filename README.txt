AQUA LEGENDS — ARTICULATED ATHLETE BUILD
========================================

WHAT'S IN THIS BUILD
- 7v7 pool setup: six field players and a goalkeeper on each team.
- Fixed 2-3-1 field-player starting shape with goalkeeper positions.
- Team spacing and tactical movement around possession and defense.
- Procedurally built human-like athletes with separate head, torso, shoulders,
  upper/lower arms, hands, hips, legs and feet. This replaces the old static
  swimmer mesh and does not depend on the previous remote Mint model loading.
- Animated alternating swim strokes, submerged leg/eggbeater motion, passing
  wind-up/release, shooting wind-up/release, receiver catch pose, and goalkeeper
  lateral save/dive pose.
- Ball flight, bounce, pass targeting/catching, shot trajectories, goal detection,
  water ripples, wakes and splash particles.
- Mobile joystick and pass/shoot/sprint/tackle controls; existing profile and
  offline/practice menus retained.
- Three.js rendering with shadows, ACES tone mapping, pool geometry, animated
  water surface shader and match HUD.

INSTALL
1. Download and extract this ZIP.
2. Replace index.html and game.js in the AQUA LEGENDS GitHub repository.
3. Commit both files to the main branch.
4. Open the GitHub Pages URL and refresh the page. If an old version remains,
   hard-refresh or clear the browser cache.

IMPORTANT HONEST LIMITATIONS
This is a best-effort browser-game prototype, not FIFA-level photorealism.
The athletes are custom procedural 3D characters assembled from articulated
meshes. Their motions are procedural poses, not recorded motion-capture clips.
The water is a real-time visual wave approximation with gameplay splash/wake
particles, not a full fluid solver. True photorealistic faces, detailed anatomy,
production motion capture, advanced cloth/skin shading, and fully networked
multiplayer require dedicated character assets, animation data, and backend work.
Online room codes remain a local preview until the Cloudflare room server is
implemented and connected.

PERFORMANCE
This targets modern mobile Safari and desktop browsers using WebGL. Rendering
quality is capped for mobile performance. A stable internet connection is
needed to load Three.js from jsDelivr.

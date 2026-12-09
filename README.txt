AQUA LEGEND — V3 FRONT-END BUILD
=================================

FILES
- index.html
- game.js

INSTALL ON GITHUB PAGES
1. Download and extract AQUA_LEGEND_V3.zip.
2. Open your Aqua-legends GitHub repository.
3. Upload index.html and game.js to the repository ROOT.
4. Replace the old files when GitHub asks.
5. Commit to the main branch.
6. Wait for GitHub Pages to redeploy, then refresh the site.

WHAT THIS BUILD INCLUDES
- New sign-up/profile screen (local device profile; no password collection).
- Home screen, player profile, match setup, offline match and practice.
- Three.js 3D pool, goals, stands, ball, animated water surface and ripple effects.
- Procedural humanoid water-polo-style player models with animated arms/legs.
- 7 players per side, basic AI movement, passing, shooting, tackling and joystick controls.
- Online room UI placeholder, ready for Cloudflare integration.

IMPORTANT HONEST LIMITATIONS
- This is a stronger playable front-end prototype, not a finished AAA/FIFA-level game.
- The athletes are procedural 3D humanoid models, not photorealistic scanned humans or professionally motion-captured water-polo athletes. Their current swim cycle is procedural.
- Online multiplayer is NOT active yet. Room creation/joining is intentionally not faked; Cloudflare Worker + Durable Objects must be configured and connected before friends can actually join.
- Sign-up is a local profile stored on this device, not secure cloud authentication. Do not enter a password; this build does not ask for one.
- Three.js loads from jsDelivr, so an internet connection is required to load the 3D game.
- Test on your phone after upload. Keep a copy of the previous working files before replacing them.

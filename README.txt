AQUA LEGENDS — NEW REPOSITORY BUILD
===================================

FILES
- index.html — complete menus, HUD, mobile controls, and Three.js import map.
- game.js — 3D pool, ball physics, procedural human athletes, animations, AI movement, passing, shooting, goalkeeper saves, and game loop.

INSTALL ON GITHUB PAGES
1. Create a NEW GitHub repository.
2. Extract this ZIP on your device/computer.
3. Upload index.html and game.js directly into the repository root (not inside another folder).
4. Commit the files to the main branch.
5. In Settings → Pages, select Deploy from a branch, choose main and /(root), then Save.
6. Open the published Pages URL. If an older version appears, refresh or test in a private browser tab.

CONTROLS
- Left virtual joystick: swim/move.
- PASS: pass to a teammate.
- SHOOT: shoot toward the opponent goal.
- SPRINT: hold to swim faster.
- TACKLE: attempt to win the ball when the opponent has possession.

WHAT IS INCLUDED
- 3D pool, goals, water surface, lane/deck details, ball and splash particles.
- 14 procedural stylized-human athletes: 6 field players + 1 goalkeeper per team.
- Individual skin tones, team-coloured swim caps and suits, facial features, ear guards, squad numbers, articulated arms and legs.
- Continuous sculling/treading and eggbeater-style leg motion, swimming strokes, pass/shoot/catch poses, and goalkeeper dive/save poses.
- AI formation movement, support positioning, opponent pressure and steals.
- Local player profile, offline match and practice screens, responsive mobile joystick and action buttons.

IMPORTANT LIMITS
This is an original browser-game prototype, not a copy of Splash Land. The characters are procedural 3D models assembled from geometry in Three.js; they are stylized rather than photorealistic scanned humans. Animations are procedural, not professional motion capture. Online multiplayer is not connected yet and requires a real server (for example, Cloudflare Durable Objects/WebSockets). GitHub Pages alone cannot host authoritative multiplayer sessions.

DEPENDENCY
Three.js is loaded from jsDelivr using an ES module import. The browser needs an internet connection to load that dependency.

# One Tap Dodge

A polished premium arcade runner built with React + Vite.

## Project Structure

```
src/
├── App.jsx                    # Main app component
├── main.jsx                   # React entry point
│
├── constants/
│   └── index.js               # Game constants (LANES, PY, etc.) + DEF save defaults
│
├── data/
│   ├── themes.js              # Theme definitions (colors, glow)
│   ├── skins.js               # 50 skin definitions + draw functions
│   ├── trails.js              # 12 trail definitions
│   └── rarity.js              # RARITY config, CHECKPOINT_TABLE, RUN_TYPES
│
├── systems/
│   ├── skinHelpers.js         # _S, _poly, _star, _glowColor helpers
│   ├── trailRenderer.js       # trailPush, drawTrail, position-history ribbon
│   ├── obstacles.js           # makeObs/makeMover/makeSmall/makeTall/makeSpinner + pickPattern
│   ├── stars.js               # makeStars (parallax starfield)
│   ├── particles.js           # spawnP, spawnRing, spawnLines
│   └── save.js                # loadSave, writeSave (localStorage)
│
├── audio/
│   └── createAudio.js         # Full Web Audio engine (3 music tracks + SFX)
│
└── components/
    ├── ui/
    │   ├── Buttons.jsx         # PlayBtn, PanelBtn, IconBtn, SubPanel, PremiumPanel
    │   ├── TogRow.jsx          # Settings toggle row
    │   ├── ThemePrev.jsx       # Theme preview canvas
    │   ├── ShopLayout.jsx      # TrailIcon, RarityHeader, RarityShopLayout
    │   ├── PremiumCard.jsx     # Individual shop item card
    │   ├── HomeNav.jsx         # 5-tab home screen navigation
    │   └── NavRail.jsx         # Alternate nav rail variant
    └── canvas/
        └── SkinCanvases.jsx    # MenuSkinCanvas, SkinPrev (live animated canvases)
```

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000

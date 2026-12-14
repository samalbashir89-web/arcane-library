# Grand Hall (Step 1)

Walkable Gaussian-splat Grand Hall: Three.js + Spark 2.4, Vite.

```bash
npm install
npm run dev
```

- World: `public/worlds/grand-hall-v1.spz` (Atlas export, 2M splats).
- For hosts that only serve text, `npm run parts` writes base64 parts the loader reads.
- Controls: drag to look; WASD/arrows or the touch joystick to walk.
- Walking is held to a 4 m circle until a collider mesh exists.

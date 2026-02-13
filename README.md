# ☕ Coffee Dial-In Tracker

A self-hosted single-page app to track coffee beans and dial in espresso/pour-over recipes.

![screenshot](screenshot.png)

## Features

- **Bean library** — name, roaster, origin, roast level
- **Shot logging** — grind size, dose, yield, time, brew ratio
- **Method switching** — Espresso or Pour Over (hides irrelevant fields)
- **Tasting notes** — flavour comments & suggestions for next shot
- **10-point scoring** — star rating per cup
- **Per-bean history** — see your dial-in progression
- **Server-side persistence** — single JSON file, works from any device on your network

## Quick Start (Docker)

```bash
docker compose up -d --build
```

Open **http://localhost:8080**

## Quick Start (bare-metal)

```bash
npm install
npm run build
npm start
```

## Development

```bash
# Terminal 1 — API server
node server.js

# Terminal 2 — Vite dev server (hot-reload, proxies /api)
npm run dev
```

## Deployment

See [DEPLOY.md](DEPLOY.md) for TrueNAS and Raspberry Pi 5 instructions.

## Data

All data lives in `data/coffee-data.json`. Back up by copying the file.

## License

MIT

# Frontend — React + Vite + Tailwind

Adjuster operations console for the AI Claims Intelligence Platform.

## Pages

- **Dashboard** — Claims list with status stats
- **New Claim** — Claim intake form
- **Claim Detail** — Agent results, approve/reject decisions

## Local Run

```bash
npm install
npm run dev
```

Backend must be running at `http://localhost:8080` (proxy configured in `vite.config.js`).

Build for production:
```bash
npm run build
```
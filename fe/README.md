# Tier Atlas

React + Tailwind CSS frontend for the tier-list API.

## Development

1. Start the backend at `http://localhost:5241`.
2. Use Node.js 20.19+ (required by Vite 8 and Tailwind CSS 4).
3. From this directory, run `npm install` and `npm run dev`.
4. Open the local Vite URL. The dev server proxies `/api` and `/uploads` to the backend.

For a separately hosted API, set `VITE_API_BASE_URL` to its origin before building. The deployed frontend/API host must allow cross-origin requests or provide a same-origin reverse proxy.

## Scripts

- `npm run dev` starts Vite.
- `npm run lint` runs Oxlint.
- `npm run build` creates the production bundle.

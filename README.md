# MusicFlow Playback Server (starter)

This is the first deployable backend for MusicFlow. It provides:
- `GET /health` — server status
- `GET /api/config` — supported capabilities
- `GET /api/playback?videoId=VIDEO_ID` — returns the official YouTube privacy-enhanced embed URL

## Important playback boundary

This starter does **not** extract, download, cache, or relay YouTube audio. It uses YouTube's official embedded player for YouTube playback. Server-side audio streaming and HTTP Range support can be added for audio sources that you own or are authorized to distribute.

## Deploy from a browser

1. Create a GitHub repository named `musicflow-playback-server`.
2. Upload `src/index.js`, `wrangler.toml`, and `package.json` while preserving the folder structure.
3. Open Cloudflare Dashboard → Workers & Pages → Create → Worker.
4. For the simplest first deployment, create a Worker and paste the contents of `src/index.js` into its editor, then deploy.
5. Open the deployed `workers.dev` address and append `/health`.

For Git-based automatic deployment, connect the repository through the Workers & Pages Git integration if it is available for your account. The project uses Wrangler for CLI deployments, but CLI use is not required for the dashboard paste flow.

## Test endpoints

- `https://YOUR-WORKER.workers.dev/health`
- `https://YOUR-WORKER.workers.dev/api/config`
- `https://YOUR-WORKER.workers.dev/api/playback?videoId=dQw4w9WgXcQ`

The example ID above is only for testing the endpoint response. The response gives an embed URL; it does not stream media bytes.

## CORS

`ALLOWED_ORIGINS` is initially `*` for testing. Before production, set it to the exact origin(s) hosting your HTML app, comma-separated if needed.

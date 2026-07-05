# Farm Machinery Guide

Take a photo of a farm machine and instantly get:
- Machine name & purpose
- Suitable crops and farm sizes
- Advantages
- Maintenance tips
- Safety precautions

Built with a **React Native (Expo)** mobile app + a **Node.js/Express** backend that calls Claude's vision API.

```
farm-machinery-app/
├── backend/      Express API - identifies the machine using Claude vision
└── mobile/       React Native (Expo) app - camera, upload, results screen
```

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-...
PORT=4000
```

Run it:

```bash
npm start
```

You should see: `Farm Machinery backend running on http://0.0.0.0:4000`

Test it's alive: open `http://localhost:4000/health` in a browser — it should return `{"status":"ok"}`.

**Find your computer's LAN IP** (needed for the mobile app to reach this server):
- Mac: `ipconfig getifaddr en0`
- Windows: `ipconfig` (look for IPv4 Address)
- Linux: `hostname -I`

## 2. Mobile app setup

```bash
cd mobile
npm install
```

Open `src/services/api.js` and set `API_BASE_URL` to your computer's LAN IP + port, e.g.:

```js
const API_BASE_URL = 'http://192.168.1.15:4000';
```

Then start the app:

```bash
npx expo start
```

- Install the **Expo Go** app on your phone (App Store / Play Store).
- Scan the QR code shown in the terminal.
- Make sure your phone and computer are on the **same Wi-Fi network**.

## 3. Using the app

1. Tap **Take Photo** (or **Choose Photo** to pick from your gallery).
2. Tap **Identify Machine**.
3. The app sends the photo to your backend, which sends it to Claude's vision model and gets back structured info.
4. Results are shown as cards: Purpose, Suitable Crops, Farm Sizes, Advantages, Maintenance Tips, Safety Precautions.

## How it works

1. The mobile app captures/picks an image and uploads it as `multipart/form-data` to `POST /api/analyze`.
2. The backend sends the image to Claude (`claude-sonnet-5`) with a system prompt that forces a strict JSON schema response.
3. The backend parses and returns that JSON to the app.
4. The app renders it into the results screen.

## Scan history

Every successful scan is automatically saved on-device (photo + full result), so farmers can revisit machines they've already identified without re-scanning or using data.

- Tap **🕘 History** on the home screen to see all past scans, newest first.
- Tap any entry to reopen its full result screen.
- Swipe/tap the **✕** on an entry to delete it, or **Clear** to wipe all history.
- Photos are copied into the app's permanent document storage (not just the temporary camera cache), so they survive app restarts.
- Everything is stored locally with `AsyncStorage` + `expo-file-system` — nothing is uploaded anywhere for history purposes, so it also works offline once a scan has been done.

This means `mobile/package.json` now includes two extra dependencies: `@react-native-async-storage/async-storage` and `expo-file-system`. Run `npm install` again in `mobile/` to pick them up.

## Deploying the backend (Render)

Right now the backend only works while your phone and computer share the same Wi-Fi. Deploying it gives you a permanent HTTPS URL that works from anywhere.

1. Push this project to a GitHub repository.
2. Go to [render.com](https://render.com) → **New** → **Web Service**, and connect your repo.
3. A `render.yaml` blueprint is already included at the project root — Render will detect it automatically (or you can configure manually):
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add the environment variable `ANTHROPIC_API_KEY` with your key (Render will prompt for it since it's marked `sync: false` in the blueprint).
5. Deploy. Render gives you a URL like `https://farm-machinery-backend.onrender.com`.
6. In `mobile/src/services/api.js`, set:
   ```js
   const API_BASE_URL = 'https://farm-machinery-backend.onrender.com';
   ```
7. Restart the Expo app (`npx expo start`) — it now works over the internet, not just local Wi-Fi.

Notes:
- Render's free tier spins down after inactivity, so the first request after idle time can take ~30-60 seconds. Upgrade to a paid plan for always-on service if that's an issue for real users.
- Railway and Fly.io work the same way if you prefer them — same build/start commands, same env var.

## Other customizations

- **Change the info fields**: edit the JSON schema in `backend/routes/analyze.js` (`SYSTEM_PROMPT`) and update `ResultScreen.js` to display new fields.
- **Support local languages**: add a language instruction to the system prompt (e.g. "Respond in Swahili").
- **Build a real installable app**: run `eas build` (Expo Application Services) once you're ready to publish to the Play Store / App Store.
- **Restrict CORS**: once deployed, tighten `backend/server.js`'s `cors()` call to only allow your app's origin if you add a web version later.

## Notes

- Keep your `ANTHROPIC_API_KEY` secret — never put it in the mobile app, only in the backend `.env` file (which is already gitignored-style via `.env.example`).
- Image uploads are capped at 10MB in both multer (backend) and the image picker quality setting (mobile, quality: 0.7) to keep things fast on rural/slow connections.

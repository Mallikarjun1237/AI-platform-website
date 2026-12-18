# AgentsAtMe — Public Website & Interactive Demo Playground

Standalone marketing website and in-browser `/demo` playground for **AgentsAtMe**, built with React, TypeScript, Tailwind CSS, Framer Motion, and Three.js (WebGL glossy 3D cursor-tracking jelly mascot).

## Redirecting "Get Started" to the Main App

All **"Get Started"** buttons redirect to `VITE_APP_URL` (defaulting to `http://127.0.0.1:8768` in local development).

Create a `.env` file (or set an environment variable in Vercel/Netlify) to point to your deployed App Login URL:

```env
VITE_APP_URL=https://app.yourdomain.com
```

## Run Locally

```powershell
npm install
npm run dev
```
Open `http://localhost:5174` (and `http://localhost:5174/demo`).

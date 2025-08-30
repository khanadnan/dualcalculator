# Dual Calculator — Production Package

This is the **production-ready** site for DualCalc (no test tooling).

## Run locally
```
npm install
npm run dev
```

## Build for production
```
npm run build
npm run preview   # optional preview of the built site
```
The static files will be in `dist/`. Deploy that folder to Netlify, Vercel, GitHub Pages, Cloudflare Pages, or any static host.

### Notes
- The calculator includes **Standard & Scientific** modes, **DEG/RAD**, **History & Memory**, **Dark mode**, and **Safe Paste** (auto-converts × ÷ − π √ and blocks sentences).
- `vite.config.js` uses `base: './'` so it works from subfolders (e.g. GitHub Pages).

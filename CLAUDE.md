# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Children's drawing board (儿童画板) — a browser-based drawing app for kids aged 3-12. **iPad/tablet is the primary target device**, with desktop as secondary. No login, no backend, no ads. All data stays local in the browser.

## Key Documents

- `PRD-儿童画板.md` — Full product requirements (MoSCoW prioritized: P0-P3)
- `dev-plan.md` — 6-phase development plan with per-task verification criteria
- `技能说明文档.md` — Relevant skill inventory for this project
- `需求.md` — Original 5-point requirement summary

## Tech Stack

- **Vite** + Vanilla JS (ES6+), no framework
- **HTML5 Canvas 2D API** — all drawing operations
- **Pointer Events API** — unified mouse/finger/stylus input, pressure sensitivity
- **CSS3** (Variables + Media Queries) — responsive layout, no CSS framework
- **vite-plugin-pwa (Workbox)** — offline caching, home screen install
- **IndexedDB** — drawing data storage (50+ drawings)
- **localStorage** — user preferences (last color, size, theme)
- **SVG** — line art materials for coloring mode

## Build & Dev Commands

```bash
npm run dev       # Start dev server (port 3000)
npm run build     # Production build → dist/
npm run preview   # Preview production build
```

Local network access for iPad testing: run `npm run dev -- --host`, then open `http://<local-ip>:3000` on iPad Safari.

## Architecture

Single-page app, no routing. Two modes: **Free Drawing** and **Coloring** (filling pre-made SVG line art).

```
src/
├── canvas/        # Core: DrawingCanvas class, tools, undo/redo, gesture, pen pressure
├── ui/            # DOM components: toolbar, color/size pickers, gallery, dialogs
├── coloring/      # Coloring mode: material library, material selector, flood fill (BFS)
├── storage/       # IndexedDB wrapper, auto-save (debounced)
├── export/        # PNG export (canvas.toBlob + download; iPad Safari fallback)
├── pwa/           # Install prompt, service worker integration
├── assets/        # SVG icons and line art materials (animals/plants/vehicles/people/food)
└── styles/        # CSS files, responsive.css handles tablet/desktop breakpoints
```

### Key Architectural Patterns

- **Pointer Events everywhere** — never use separate mouse/touch events; Pointer Events unify all input types and expose `pointerType` (pen/touch/mouse) and `pressure`
- **Gesture state machine** — `gestureHandler.js` tracks `pointerId` count: 1 pointer = drawing, ≥2 pointers = pinch-zoom/pan (drawing disabled during gesture)
- **Palm rejection** — filter out touches where `pointerType === 'touch'` and `event.width` exceeds threshold; only pass `pen` and filtered `touch` to drawing logic
- **Undo/redo** — `getImageData` snapshot stack (max 20); snapshot taken on each `pointerup`
- **Auto-save** — 500ms debounced save to IndexedDB after any drawing action; also saves on `visibilitychange` (tab switch/app background) for iPad reliability
- **Flood fill** — BFS with tolerance 30 for anti-aliased edges; runs in a Web Worker on iPad to prevent UI jank
- **Responsive layout** — CSS `orientation` media query: landscape = left sidebar toolbar, portrait = bottom toolbar; `env(safe-area-inset-*)` for notch devices

## iPad-Specific Constraints

These MUST be enforced in code:

- `<meta name="viewport" content="...,user-scalable=no,maximum-scale=1,viewport-fit=cover">` — prevent double-tap zoom
- `touch-action: none` on canvas element — prevent browser gesture interference
- `overscroll-behavior: none` on body — prevent elastic scrolling
- `event.preventDefault()` on `touchstart`/`touchmove` — prevent long-press context menu
- Tool icons ≥ 56×56px on tablet (44×44px minimum on desktop), spacing ≥ 12px
- PNG export on iPad Safari: `<a download>` doesn't work; open image in new tab for long-press-save instead
- PWA storage may be cleared by iPadOS after 7 days of no use — remind users to export or revisit

## Development Phases

Follow `dev-plan.md` phases in order. Each phase has specific tasks with verification steps. Phase 1 (project scaffold + canvas + pointer input) must be completed before any UI work. Phase 4 (gestures + storage) must be completed before Phase 5 (PWA + export).

## Language

All planning docs are in Chinese. Code comments should be minimal (code should be self-documenting). Variable/function names in English.

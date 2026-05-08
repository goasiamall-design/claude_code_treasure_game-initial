# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # Install dependencies
npm run dev        # Start dev server at http://localhost:3000 (auto-opens browser)
npm run build      # Build for production → build/ directory
```

No test framework, linter, or TypeScript config (`tsconfig.json`) is configured. Vite/SWC transpiles TypeScript without type-checking; `npm run build` will not surface type errors.

## Architecture

**Entry point**: `index.html` → `src/main.tsx` → `src/App.tsx`

**Game logic lives entirely in `src/App.tsx`** (~194 lines). It manages:
- `boxes[]` — array of 3 `Box` objects (`{ id, isOpen, hasTreasure }`) with one random treasure
- `score` — numeric, +100 for treasure, -50 for skeleton
- `gameEnded` — true when treasure found or all boxes opened

Clicking a box plays a sound (`src/audios/`), flips the chest image (`src/assets/`), updates score, and checks win/end conditions. `motion/react` (Framer Motion) handles the 3D chest-flip animations.

**`src/components/ui/`** — 47 Radix UI component wrappers (Button, Dialog, Card, etc.). Most are unused by the current game but available for extension.

**`src/components/figma/ImageWithFallback.tsx`** — image component with SVG fallback for broken images.

**Styling**: Tailwind CSS v4 (compiled into `src/index.css`). Design tokens (colors, dark mode) are in `src/styles/globals.css`. The game uses an amber/brown color palette.

**Vite config** (`vite.config.ts`): SWC compiler, port 3000, build output to `build/`. `resolve.alias` maps versioned import strings (e.g. `vaul@1.1.2`) to their unversioned package names — this is how Figma-exported code resolves pinned deps. `@` is aliased to `./src`.

## Assets

- `src/assets/` — `treasure_closed.png`, `treasure_opened.png`, `treasure_opened_skeleton.png`, `key.png`
- `src/audios/` — `chest_open.mp3` (treasure), `chest_open_with_evil_laugh.mp3` (skeleton)
- See `Attributions.md` for asset credits (freesound.org, flaticon.com, Pixabay)

# Quito Tour Map - Interactive 3D Experience

A production-ready, mobile-first 3D interactive map for hop-on hop-off tourism in Quito, Ecuador.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Architecture

```
src/
├── components/
│   ├── 3d/           # Three.js/R3F components
│   │   ├── Scene.tsx       # Main canvas + scene orchestration
│   │   ├── CityMap.tsx     # Stylized terrain + landmarks
│   │   ├── TourRoute.tsx   # Animated route lines
│   │   └── TourStop.tsx    # Interactive stop pins
│   └── ui/           # React UI overlays
│       ├── IntroOverlay.tsx    # Landing animation
│       ├── TourSelector.tsx    # Tour selection buttons
│       ├── TourPanel.tsx       # Tour/stop detail panel
│       ├── LanguageToggle.tsx  # EN/ES switcher
│       └── HelpHint.tsx        # Interaction hints
├── data/
│   └── tours.ts      # Tour routes, stops, metadata
├── hooks/
│   ├── useCamera.ts  # GSAP camera animations
│   └── useMobile.ts  # Device detection
├── store/
│   └── useStore.ts   # Zustand global state
└── types/
    └── index.ts      # TypeScript interfaces
```

## UX Flow

1. **Landing** → Intro camera sweep + "Choose my tour" CTA
2. **Selecting** → Tour buttons visible, all routes shown
3. **Viewing Tour** → Selected route highlighted, panel shows details
4. **Viewing Stop** → Camera zooms to stop, detail card appears

## Key Features

- **Mobile-first**: Touch gestures, responsive panels, performance optimized
- **Bilingual**: EN/ES with instant switching
- **Accessible**: Reduced motion support, focus states, semantic HTML
- **Commercial-ready**: CTA buttons, pricing, conversion-focused UX

## Performance Optimizations

- Low-poly stylized assets (no heavy textures)
- Adaptive DPR based on device
- Suspense boundaries for lazy loading
- GSAP for GPU-accelerated animations
- Minimal re-renders via Zustand selectors

## Customization

### Adding Tours
Edit `src/data/tours.ts`:
```typescript
{
  id: 'new-tour',
  name: 'New Tour',
  color: '#FF6B6B',
  stops: [...],
  pathPoints: [...],
}
```

### Styling
- Colors: Update tour colors in data, CSS variables in App.css
- Terrain: Modify geometry generation in CityMap.tsx
- UI: CSS Modules in each component folder

## Production Deployment

```bash
npm run build
# Deploy dist/ to any static host
```

### Recommended: Code Splitting
For production, add to `vite.config.ts`:
```typescript
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        three: ['three'],
        r3f: ['@react-three/fiber', '@react-three/drei'],
      }
    }
  }
}
```

## Scalability

- **Multi-city**: Parameterize city data, load dynamically
- **CMS Integration**: Replace static tours.ts with API fetch
- **Analytics**: Add event tracking on tour/stop selections
- **Booking**: Connect CTA buttons to payment flow

## Tech Stack

- React 19 + TypeScript
- Three.js + React Three Fiber + Drei
- GSAP for animations
- Zustand for state
- Vite for build

![eva-ui banner](https://raw.githubusercontent.com/MattLoyeD/eva-ui/master/docs/banner.png)

# eva-ui-vue

A Vue 3 component library with NERV/MAGI (Evangelion) aesthetic. Port of [eva-ui](https://github.com/MattLoyeD/eva-ui).

![screenshot-dashboard](https://raw.githubusercontent.com/MattLoyeD/eva-ui/master/docs/screenshot-dashboard.png)

![screenshot-emergency](https://raw.githubusercontent.com/MattLoyeD/eva-ui/master/docs/screenshot-emergency.png)

## Installation

```bash
pnpm add eva-ui-vue
```

Peer dependencies:

```bash
pnpm add vue motion-v
```

## Usage

```vue
<script setup>
import { Button, EvaCard, TerminalDisplay } from "eva-ui-vue";
import "eva-ui-vue/style.css";
</script>

<template>
  <EvaCard title="NERV HQ" variant="orange">
    <TerminalDisplay :lines="['System initialized', 'All clear']" />
    <Button variant="primary" @click="handleClick">LAUNCH</Button>
  </EvaCard>
</template>
```

## Components (30)

### Foundation
- **Button** -- Primary action button with hover/tap animations and loading state
- **InputField** -- Text input with focus brackets animation
- **SelectMenu** -- Dropdown select with angle bracket decorations
- **SyncProgressBar** -- Animated segmented progress bar with color thresholds
- **HexGridBackground** -- SVG hexagonal grid pattern background
- **TargetingContainer** -- L-bracket container with crosshair grid
- **EvaCard** -- Card with clip-path corner cut and named slots

### Visual
- **SeeleMonolith** -- SEELE monolith panel with "SOUND ONLY" display
- **ClassifiedOverlay** -- Classified document overlay with unlock animation
- **NavigationTabs** -- Tab navigation with layout animation between tabs
- **EvaStatusStamp** -- Stamp overlay with scale-in animation
- **PatternAlert** -- Alert panel with designation badge and classification
- **PilotCard** -- Pilot information card with status fields

### Data Visualization
- **EvaBarChart** -- Horizontal/vertical bar chart with scanline overlay
- **EvaGauge** -- SVG arc gauge with threshold zones
- **EvaPieChart** -- SVG pie/donut chart with legend
- **SegmentDisplay** -- 7-segment SVG display with countdown mode
- **CountdownTimer** -- Battery-style countdown with color transitions

### Interactive
- **EmergencyBanner** -- Full-width emergency alert with severity variants
- **SystemDialog** -- Modal dialog with hex grid backdrop
- **EvaAccordion** -- Accordion with provide/inject context
- **EvaTitleScreen** -- Full-screen title with center/split/random layouts
- **SurveillanceGrid** -- Multi-feed surveillance camera grid
- **WireframeLoader** -- Rotating octahedron wireframe spinner

### High-Complexity
- **DataGrid** -- Sortable, paginated data table with auto-scroll
- **TerminalDisplay** -- Terminal emulator with typewriter effect
- **MagiSystemPanel** -- MAGI voting system visualization
- **SyncRatioChart** -- Dual sine wave SVG chart with RAF animation
- **TargetingReticle** -- SVG targeting overlay with rotation animation

### Toast System
- **EvaToastProvider** -- Toast context provider
- **EvaToastContainer** -- Toast rendering container
- **useToast** -- Composable for triggering toast notifications

## Composables

- `useAnimationFrame` -- RAF loop with auto-cleanup
- `useTypewriter` -- Typewriter text effect
- `useCountdown` -- Countdown timer with callbacks
- `useResizeObserver` -- Reactive element dimensions

## Tech Stack

- Vue 3 Composition API + TypeScript
- [motion-v](https://github.com/motiondivision/motion-vue) (framer-motion for Vue)
- Tailwind CSS v4
- Vite (library mode)

## Development

```bash
pnpm install
pnpm dev        # Dev server
pnpm build      # Library build
pnpm test:run   # Run tests
pnpm typecheck  # Type checking
```

## License

MIT

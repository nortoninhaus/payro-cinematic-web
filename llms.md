# Payró Cinematic Web — LLM Reference Guide

Welcome to the **Payró Cinematic Web** codebase. This document serves as a comprehensive developer and AI context resource detailing the architecture, design patterns, WebGL rendering pipeline, custom shaders, material tokens, and scroll-bound physics.

---

## 1. Project Stack & Architecture

This is a premium, high-performance web experience built with a state-of-the-art modern frontend stack:

- **Framework**: [Next.js](https://nextjs.org/) (React 19, TypeScript)
- **3D Graphics**: [Three.js](https://threejs.org/) via [@react-three/fiber](https://r3f.docs.pmnd.rs/) (R3F) & [@react-three/drei](https://github.com/pmndrs/drei)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with PostCSS configuration
- **Smooth Scrolling**: [Lenis](https://lenis.darkroom.engineering/) for high-frequency, physics-based inertial scrolling
- **HTML DOM Animations**: [Motion](https://motion.dev/) (Framer Motion v12) for scroll-progress tracking, viewport-reveal effects, and smooth interpolation

### Codebase Map

```
/
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Global layout with fonts and providers
│   │   ├── page.tsx           # Home page, scroll-bound controllers, text transitions
│   │   └── globals.css        # Tailwind v4 configuration and key brand tokens
│   ├── components/
│   │   ├── BuildingScene.tsx  # Core WebGL/Canvas building construction reveal & materials
│   │   ├── Header.tsx         # Sleek glassmorphic navigation header
│   │   ├── LightStudyScene.tsx# Dynamic scene to calibrate light sources
│   │   └── SmoothScroll.tsx   # Lenis custom integration
│   ├── hooks/
│   │   └── useIsMobile.ts     # Viewport utility for device-responsive details
│   └── lib/
│       └── utils.ts           # Class merger helpers (clsx + tailwind-merge)
```

---

## 2. 3D WebGL Render Engine (`BuildingScene.tsx`)

The defining feature of Payró is the interactive, 3D monolithic building that constructs itself in real-time as the user scrolls.

### 2.1 The Construction & Reveal Algorithm

Rather than loading a static model, the building is generated programmatically from individual floors to allow independent progress tracking and multi-stage physics animations.

Each `Floor` component has a three-phase reveal pipeline tied to its specific scroll progress window:

1. **Phase 1: Structural Mass Reveal (`0% - 35%` of individual floor window)**
   - The concrete slab and core scale vertically on the Y-axis from `0.05` to `1.0`.
   - The elements rise vertically from a low offset (`-0.3`) to settle flush with the floor coordinates.
   - Opacity fades in dynamically with a quintic ease.
2. **Phase 2: Glass Void & Interior Glow (`25% - 65%` of individual floor window)**
   - Glazing transitions in smoothly, reaching `85%` opacity.
   - The interior amber glow fades in and utilizes a low-frequency flicker using `Math.sin(ElapsedTime)` to simulate warm, living interiors.
3. **Phase 3: Louvers & Bronze Fins (`50% - 100%` of individual floor window)**
   - Exterior bronze structural fins scale up from `0.05` to `1.0` thickness on their local Z-axis.
   - Opacity is mapped to a cubic ease for a sleek, architectural finish.

#### Math Constants

```typescript
const preBuiltFloors = 6;      // First 6 floors are pre-constructed at scroll start
const revealSpan = 0.28;       // Total scroll duration spanning the building completion
const duration = 0.22;         // Construction window for each individual floor
```

### 2.2 Curated Material Tokens (`MeshPhysicalMaterial`)

The materials are configured to create a dark, dramatic, cinematic aesthetic with controlled rim and edge highlights without boosting ambient light.

- **Warm/Cool/Mid Charcoal Stone (`stoneWarm`, `stoneCool`, `stoneMid`)**
  - **Color Tokens**: Warm (`#3a322a`), Cool (`#2e2a26`), Mid (`#342e28`)
  - **Light Response**: Lower roughness (`0.40`), increased `envMapIntensity` (`2.2`), and clearcoat (`0.45`, roughness `0.20`) to create beautiful, crisp catch-lights on structural corners.
  - **Sheen**: Subtle micro-sheen (`0.18` intensity, `#9a7a68` tint) to give stone blocks a premium texture in deep shadows.
- **Bronze Architectural Fins (`fin`)**
  - **Color Token**: `#dcae5b` (luxurious amber-gold)
  - **Light Response**: Max metallic response (`0.99`), high environment reflections (`envMapIntensity: 8.5`), and maximum reflectivity (`1.0`).
  - **Catch-lights**: Highly polished clearcoat (`1.0` intensity, `0.02` roughness) paired with bright golden sheen (`0.35`, `#ffeaaa`) to ensure that even at steep angles, edge geometry remains light-reactive.
- **Deep Glass Void (`glassVoid`)**
  - **Color Token**: `#020610` (deep Prussian black-blue)
  - **Light Response**: Highly transmissive (`0.25` transmission, thick physical factor of `2.5`, index of refraction `1.58`).
  - **Reflection**: Highly reflective coat (`envMapIntensity: 7.0`, `clearcoat: 1.0`) to contrast starkly with the rough stone slabs.
- **Atmospheric Dust**
  - Configures a vertex buffer of `200` floating golden micro-particles in local space, fading in dynamically with scroll and floating organically via micro-rotation.

### 2.3 Interactive Lighting & Camera Rig

- **Ambient Light**: Extremely low (`0.06`, `#0a0806`) to preserve cinematic contrast.
- **Key Light**: High-intensity directional warm light (`#FFE8C8`) casting crisp, high-resolution shadows.
- **Rim & Back Lights**: A strong cool rim light (`#7aaae0`) and back rim spot (`#6090cc`) are placed to generate a crisp blue silhouette contour behind the dark stone tower.
- **Bronze Edge Point Light**: Positional point light (`#ffcc80`) grazing the right face of the bronze fins.
- **Camera Rig**: Controls a `PerspectiveCamera` mapping viewport scroll to a dramatic vertical pan. The camera starts looking up from a low angle (`y: -3.0`, `z: 30`) and smoothly pans upward to frame the completed building model.

---

## 3. Page Structure & Scroll Integration (`page.tsx`)

The scroll interaction binds React DOM overlay content to the fixed WebGL background through `motion/react`.

### 3.1 Layout Sections

1. **Hero Section (`200vh` scroll height)**:
   - High-contrast, drop-shadowed typography centered over the canvas.
   - Utilizes `useScroll` from motion to translate scroll progress straight into the `BuildingScene` renderer.
2. **Esencia Section**:
   - The first full content section.
   - Features a clean layout with glassmorphic cards (`bg-white/5`, `backdrop-blur-xl`, border accents).
3. **Proyectos Section**:
   - Showcases upcoming high-end architectures (e.g., Torre LUMA, Edificio VÉRTICE).
4. **Proceso Section**:
   - Highlights project workflows with monolithic typography.
5. **Contacto Section**:
   - Golden-bronze outline action triggers to finalize the cinematic experience.

### 3.2 Transitions & exit behaviors

- **Early Building Reveal**:
  - The construction completes at `~50%` of the hero section scroll progress.
  - Allows the user to view the fully realized monument before content sections scroll over it.
- **Building Exit Animation**:
  - As the user reaches `85% - 100%` of the hero scroll progress (transitioning into the ESENCIA section), the WebGL scene undergoes a clean, cinematic exit transition.
  - The entire building canvas moves downward by `15%` and fades out gracefully (`opacity: 1` to `0`).

---

## 4. Developer Guidelines & Customization

When working with this codebase or asking an LLM to add features, keep these directives in mind:

### Adjusting the Construction Height
If the number of floors needs adjustment:
1. Update `totalFloors` in `BuildingModel` inside `BuildingScene.tsx` (separately handled for mobile/desktop viewports).
2. Adjust `buildingBaseY` calculation to ensure the building centers nicely on the vertical viewport.
3. The plinth and ground plane positions recalculate dynamically based on these variables.

### Calibrating Material Reflectivity
To fine-tune how bright or reactive the building materials are to environment maps:
- Increase `envMapIntensity` on the materials. The night environment provides complex highlights that catch edges beautifully.
- Keep `ambientLight` below `0.1` to maintain cinematic high-contrast shadows.

### Smooth Scroll Tuning
To modify the smooth scroll physics, inspect `src/components/SmoothScroll.tsx`. You can adjust Lenis properties like `lerp`, `duration`, or `wheelMultiplier` to suit different target platforms.

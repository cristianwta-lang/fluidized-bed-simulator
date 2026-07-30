# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are undergraduate chemical engineering students and university professors. Students are learning how changes in gas velocity, particle diameter, particle density, bed height, and fluid properties affect fluidized bed behavior. Professors use the simulator during lectures and laboratory demonstrations. No prior CFD knowledge is required from any user.

## Product Purpose

An interactive educational web application that simulates the physics of a fluidized bed reactor so chemical engineering students can intuitively understand the transition between fixed bed, minimum fluidization, bubbling fluidization, slugging, and pneumatic transport by modifying operating variables in real time. The application is a scientific visualization and learning tool, not a game. It combines real engineering equations with an interactive 3D simulation so that the visualization is always defensible in a university classroom.

## Positioning

A PhET-class interactive simulator with a cinematic 3D presentation, equation-driven rather than CFD-driven. The product's distinct mechanism is that engineering correlations (Ergun, Wen & Yu, Grace regime map, Richardson-Zaki, pressure drop, bed expansion) drive the 3D visualization in real time, so what the student sees is what the equations say. The architecture separates the physics engine from the rendering engine and is modular so future simulations (cyclones, packed beds, pneumatic transport, sedimentation) can reuse it.

## Operating Context

- Single-page web application opened in a modern browser on a standard laptop.
- Classroom use: projected during a lecture, or interactively demonstrated at a workstation.
- Self-study use: students explore the regime map and operating variables on their own.
- No login. No splash screen. First interaction must happen within five seconds of page load.
- Real-time controls and live graphs sit alongside the 3D scene.
- The simulator must remain smooth on standard laptop hardware.

## Capabilities and Constraints

### Stack
- Frontend: Next.js, React, TypeScript.
- 3D engine: Three.js with React Three Fiber and Drei.
- Physics: Rapier Physics for particle interactions; custom engineering equations for fluidization.
- Charts: Recharts.
- UI: TailwindCSS and shadcn/ui.
- Animations: Framer Motion.

### Architecture
- Physics engine is decoupled from the rendering engine.
- Simulator is modular so future simulations (cyclones, packed beds, pneumatic transport, sedimentation) can reuse the same architecture.

### Engineering correlations in scope
- Ergun equation for fixed-bed pressure drop.
- Wen & Yu for minimum fluidization velocity.
- Grace regime map (fixed / minimum fluidization / bubbling / slugging / pneumatic transport).
- Richardson-Zaki for bed expansion.
- Pressure drop equations.
- Bed expansion correlations.

### Functional scope of the first surface
- Interactive reactor with moving particles.
- Control panel for engineering variables.
- Real-time graphs.
- The visualization responds to the correlations in real time.

### Constraints
- Scientific accuracy is more important than visual effects.
- The simulator must remain physically realistic.
- Results must be defendable in a university classroom.
- Performance must remain smooth on standard laptops.

## Brand Commitments

- The interface should look modern, minimal, and inspired by scientific software.
- The experience should feel similar to PhET simulations, with a cinematic 3D appearance.
- No login, no splash screen; the simulator must be reachable in five seconds.
- Scientific accuracy outranks visual flourish in every decision.

## Evidence on Hand

None confirmed. No real customers, testimonials, case studies, or institution names are on hand. Future work must not fabricate institutional adoption, awards, or benchmarks. Synthetic demonstration data and placeholder names are allowed and must be labeled synthetic.

## Product Principles

1. The equation is the source of truth; the 3D scene visualizes what the equation says, not the other way around.
2. Reach the interaction in five seconds; the simulator is the hero, not a button that leads to it.
3. Visual restraint serves scientific credibility; cinematic, not gamified.
4. Architecture outlasts the first simulation; physics and rendering stay decoupled so the platform grows.
5. A professor should be able to defend what the simulator shows in a lecture.

## Accessibility & Inclusion

No product-specific accessibility standard was established. Browser-based, keyboard-navigable, and screen-reader-friendly UI is a baseline expectation but is not the focus of the first build.

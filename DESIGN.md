# Design

<!-- impeccable:design-schema 1 -->

## Visual World

A near-black scientific instrument on a studio ground. The fluidized bed reactor is the only large visual in the system; every other element earns its place by what it shows about the physics. Cinematic 3D, hairline-ruled control rail, mono numerics, and a single accent palette. Opens like a lab workstation, not a website.

## Direction Contract

**THESIS:** this is a scientific instrument, not a website. The 3D fluidized bed is the only large visual, and every other element earns its place by what it shows about the physics. The category default we refuse: a marketing hero with a screenshot and a CTA pointing to a separate simulator.

**OWN-WORLD:** near-black studio ground (#0a0d12) with one cool key and a single warm rim; numerics in a single mono family; body in a workhorse geometric sans; the headline in a quiet display sans with weight, not size. Color carries meaning: cyan for "live value," amber for "setpoint," red reserved for "operating limit / regime warning," neutrals for the surface. The 3D scene is the page; the side rail is a control panel; the bottom strip is a live chart. Hairline rules separate the readouts. No cards.

**STORY:** a first-time visitor opens the page and sees the reactor already running — particles settling, gas rising, regime annotation in the corner. Within five seconds they have moved a slider or watched a particle burst. They leave understanding that the equations drive the picture, not the other way around.

**FIRST VIEWPORT:** the reactor occupies roughly 60% of the viewport width, centered, on a near-black ground with a single cyan key light. To the left, a hairline-ruled control rail (gas velocity, particle diameter, particle density, bed height, fluid) with live numeric readouts in mono. To the right, a regime annotation panel showing the current point on the Grace map, with the active regime highlighted. Below the reactor, a slim live chart (pressure drop vs. velocity) and a regime strip. The product name and one short tagline sit top-left in small weight; everything else recedes.

**FORM:** candidate 1 of my grounded list (dark scientific instrument panel), position 1 by resonance, fused with the cinema-dark staging so the 3D scene dominates and the chrome is a quiet side rail. Engineering equations own the truth; the 3D scene is the proof.

## Color Strategy

**Strategy:** Restrained with three named roles. Neutrals carry the surface; one accent (cyan) carries "current value"; one warm (amber) carries "setpoint"; one red is reserved for "operating limit / regime warning." The page does not chase the design-system trend of three- or four-color palettes; it commits to the discipline of one accent for live readouts.

**Mode:** dark. The simulator runs in dim lecture halls, projection rooms, and dorm rooms. A near-black ground makes the 3D scene read and keeps the eye on the particles. Light themes in this category wash out the 3D and hide the regime colors.

## Type

- **Display:** a quiet geometric sans with weight, not size, for the product name. No italic, no condensed.
- **Body:** a workhorse geometric sans, 15–16px, 65–75ch measure.
- **Mono:** a single mono family for every numeric readout, every axis tick, every equation reference, every chart label. Monospace as measurement, not as costume.
- **Tracking floor:** -0.04em on display; 0 on body and mono.
- **Headings balanced.** Obvious weight and size steps. No all-caps eyebrows over every section — one named kicker is a system; a kicker on every section is grammar the page did not choose.

## Components

- **No cards.** Hairline rules separate readouts, axis rows, and panels.
- **Sliders** as a numeric input with a fine track, an amber setpoint notch, and a cyan live-value ring. The numeric value is mono and aligned.
- **Readouts** as label + value rows, separated by 1px hairlines, not boxed.
- **Live chart** as a single hairline-bounded axis with a cyan line and an amber dashed setpoint.
- **Regime strip** as a horizontal band of five cells (fixed / minimum / bubbling / slugging / pneumatic), each cell a hairline rectangle; the active cell filled with a single color, never with a glow.
- **3D scene** as a transparent cylindrical reactor with a cylindrical gas distributor, particles as instanced spheres, gas as a vertical flow shader.

## Motion

- **One authored moment:** the bed expansion on regime change — particles ease into their new height over ~600ms with a custom easeOutCubic, and the regime strip's active cell slides to the new regime in lockstep.
- **Live values** tween over 80ms, not snap; the change is felt, not flashed.
- **Slider feedback:** the amber setpoint notch moves instantly; the cyan live value tween in 80ms behind it. The eye sees the gap, which is the simulation working.
- **No hover-lift on controls.** No glow on the active cell. No parallax.

## Imagery

- **No photography.** The 3D scene is the only image.
- **No icon tiles.** SVG icons drawn in the world's own stroke (1px, ink-200 on hover, ink-100 on press) for the small control affordances; no icon library.
- **No avatar grids, no testimonial photos, no stock images.**

## Responsive

- **Desktop (≥1024px):** three-column composition — control rail, reactor, regime panel — with a bottom strip for the chart and regime strip.
- **Tablet (768–1023px):** control rail collapses to a top drawer; reactor and regime panel share width; chart moves under the regime panel.
- **Mobile (<768px):** reactor full-width at the top; control rail and chart stack below; regime panel becomes a compact horizontal strip pinned to the bottom of the reactor.

## Tokens (provisional, settled by the first build)

| Token | Value | Use |
|---|---|---|
| `--ground-900` | #0a0d12 | page background |
| `--ground-800` | #10141b | panel ground |
| `--ground-700` | #161b24 | raised panel |
| `--ground-600` | #1f2630 | control rail |
| `--ink-100` | #e6ecf2 | primary readout |
| `--ink-200` | #b8c2cc | body |
| `--ink-300` | #7d8893 | secondary |
| `--ink-400` | #525c66 | axis |
| `--ink-500` | #363e47 | hairline rule |
| `--cyan-500` | #00bcd4 | live value |
| `--cyan-400` | #3dd9eb | live value on hover |
| `--amber-500` | #f59f0a | setpoint |
| `--amber-400` | #ffb84d | setpoint on hover |
| `--red-500` | #ef3d52 | operating limit, regime warning |
| `--radius` | 0 | no rounded corners on panels; hairlines only |
| `--shadow` | none | shadows are reserved for the 3D scene's contact ground |

## Platform Constraints

- Web app, modern browsers (Chrome, Edge, Firefox, Safari latest two).
- Smooth on standard laptops (Intel Iris / integrated graphics acceptable).
- No login. No splash screen. First interaction within five seconds of page load.
- Responsive across desktop, tablet, mobile.
- Keyboard-navigable; screen-reader-friendly baseline.

## Bans

- Cards. Use hairline rules.
- Same-size icon-plus-heading-plus-text tiles.
- A modal for any task that does not need protected focus.
- Tracked uppercase eyebrows over every section.
- Section numbers (01 / 02 / 03) unless the sequence itself carries information.
- Gradient text. Emphasis from weight, not from a gradient.
- Glass / blur as decoration. Glass only as a specific effect (the regime panel's translucent band over the chart, with a measured backdrop blur and a clear purpose).
- Colored `border-left` / `border-right` above 1px.
- Sparklines, progress rings, soft-shadowed rounded rectangles standing in for content.
- Monospace as costume. Monospace only for code, data, and measurement.
- Light or dark picked by category. Picked from the use scene.

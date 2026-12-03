# Design

<!-- impeccable:design-schema 1 -->

## World

The Amber Evidence Room.

A photographic darkroom translated into a portfolio for production AI systems. The site treats every project as a print that had to survive exposure: measured, inspected, fixed and hung with evidence attached. Amber safelight washes the room. Dense black carries text and photographic depth. Silver gray carries developed imagery. Enamel white appears only where a label or action must be read instantly.

This world was chosen because Shams's positioning is evidence under real conditions. The analog darkroom supplies patience, measurement, irreversibility and craft. The content supplies modern AI systems, live products, research and operational proof. The tension keeps the page from looking like a generic AI artifact.

## Form

Seed reference: seed:04fcdd18a072bc0a
Chosen challenger: signals-instruments-darkroom-safelight-bay

Direction raises carried into the build:

- Keep production evidence legible within seconds; atmosphere never replaces clarity.
- Use monospace only for measurements, timings, session metadata and technical labels.
- Let the work lead visually; project imagery appears as large developed prints rather than equal cards.
- Keep interactions inspectable without motion and usable by keyboard.

## Palette

- Safelight amber: #ffae00
- Amber tint: #d98b22
- Deeproom brown: #3b2109
- Wet black: #080503
- Ink brown: #130b05
- Silver gray: #b8b7ae
- Darkroom gray: #5d5b55
- Enamel white: #fff7dc
- Muted paper: #d6b56a

## Typography

- Anton: compressed uppercase display, used for large declarative headlines and project names.
- Archivo: body and interface copy, plainspoken and highly legible.
- IBM Plex Mono: timings, measurements, session labels, publication data and technical metadata.
- Caveat: rare grease-pencil annotations, never body copy and never critical information.

## Signature interaction

The pointer behaves like an enlarger lamp. A custom WebGL chemical field breathes behind the page, the hero print carries a lamp-responsive development sheen, and a circular safelight cursor follows precise pointers. Project prints develop toward clarity on hover or focus. Reduced motion locks the room into a still, fully legible print.

## Composition

The first viewport is a collision of compressed typography, a portrait print, exposure evidence and real actions. The body moves through selected systems as oversized contact prints with asymmetric overlap. Expertise is set as full-width inspection rows rather than icon cards. The method is a timed process line. Publications and awards become archival labels. The closing contact panel behaves like the final print hung to dry.

## Motion

One authored motion language: chemical emergence. Reveals rise slightly while contrast and blur resolve, echoing an image appearing in developer fluid. Project prints tilt only a few degrees. The exposure strip moves continuously but slowly. No parallax for its own sake, no bounce, no scattered hover spectacle. Motion is disabled or minimized under `prefers-reduced-motion`.

## Accessibility and fallback

The site is semantic HTML first. WebGL failure leaves a static amber-dark gradient. All project evidence and links remain readable without JavaScript. Interactive details use native disclosure elements. Focus rings are enamel white with amber offset. Color contrast is checked against the dark and amber surfaces. Mobile collapses the darkroom rail into a compact top bar while preserving all content order.

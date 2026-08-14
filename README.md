# stavrakakis.github.io

A boids flocking simulation. Live at [stavrakakis.github.io](https://stavrakakis.github.io/).

`index.html` is the whole thing: one file, no dependencies, no build step. Open
it locally and it runs.

## What it does

The three classic Reynolds rules (cohesion, alignment, separation), plus:

- **Banking.** A sideways force that curves a bird's flight path. Applied
  perpendicular to travel rather than in a fixed direction, because an absolute
  force only re-aims a bird, which then flies straight along it.
- **Exploring phases.** Any bird can leave the pack for a few seconds and rejoin
  it. Roughly 12% are out at any moment, and every bird takes its turn, so there
  are no permanent explorers.
- **Per-bird cruise speeds.** Nobody is pinned at maximum, so the flock has
  internal pace: some overtake, some fall back, and the shape never settles.
- **Cursor attraction.** Move the mouse and the flock drifts towards it.
- **Trails.** Each bird draws a short fade behind it, following its real recent
  path so it curves with the flight. Redrawn every frame from a fixed-length
  history, so nothing accumulates on the canvas.
- **Food.** Click to drop a pellet. It pulls harder than anything else in the
  simulation, shrinks as birds eat it, and disappears once it's gone. Drop
  several at once to split the flock between them.

## Tuning

Every constant lives in the `CONFIG` block at the top of `index.html`. The ones
worth playing with:

| Key | Effect |
| --- | --- |
| `bankWeight` | How hard exploring birds peel away |
| `exploreBout` / `exploreRest` | Seconds spent exploring vs in the pack |
| `bankReturn` | Lower means slower, wider arcs |
| `mouseRadius` | Reach of the cursor's pull |
| `foodAmount` | How long a pellet lasts before it's eaten |
| `trailPoints` / `trailOpacity` | Length and strength of each bird's trail |

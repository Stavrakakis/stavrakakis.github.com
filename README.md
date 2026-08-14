# stavrakakis.github.io

A boids flocking simulation. Live at [stavrakakis.github.io](https://stavrakakis.github.io/).

`index.html` is the whole thing: one file, no dependencies, no build step, no
external requests. Open it locally and it runs. The Noto Sans subset behind
the label is embedded as a data URI (SIL Open Font License 1.1).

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
- **Dart silhouette.** Two long triangles meeting at a shared nose, tips swept
  back past an inner notch, so the outline is widest at the very back. No body
  and no tailplane: with those it looked like an aeroplane. The two wings run
  slightly out of phase, so the beat flutters rather than pulsing.
- **Flapping in bursts, then gliding.** Roughly 0.8s of beats, then a glide with
  the wings held still and extended, as starlings actually fly. Each bird has its
  own phase and rate, so the flock never flaps in unison, and a bird flaps harder
  when it is exploring or chasing food: drop a pellet and the flock bursts into
  wingbeats.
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
| `flapRate` / `flapDepth` | Speed and depth of the wingbeat |
| `flapBurst` / `glideSpell` | Seconds spent flapping vs gliding |
| `wingSpan` / `bodyLength` | Proportions of the silhouette |

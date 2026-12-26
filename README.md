# stavrakakis.github.io

A visual notebook. Each piece is one self-contained HTML file living at its own
slug, and the homepage shows whichever is newest.

Live at [stavrakakis.github.io](https://stavrakakis.github.io/).

## Adding a piece

1. Make a directory named after the slug you want in the URL.
2. Put a self-contained `index.html` in it: no dependencies, no build step. Keep
   external requests out unless there's a reason, and declare any embed in
   `check.js` so it stays a deliberate choice (the boids page embeds a Bandcamp
   player, and Piste carries a cut-down TensorFlow.js inside its own file; those
   are the exceptions so far).
3. Add one line to `pieces.js`.
4. Add a `<url>` block to `sitemap.xml`.
5. Run `node check.js`.

The homepage picks up the newest entry by date and the archive lists everything,
so nothing needs building. `sitemap.xml` is the only file that can't be derived
at runtime, because a sitemap has to be a static file. Forgetting it is exactly
the kind of thing that rots quietly, so `check.js` fails when the sitemap and the
manifest disagree. It also checks the slug resolves, that page titles and
descriptions are the right length, and that nothing loads from another origin.

```js
window.PIECES = [
  { slug: 'my-new-thing', title: 'My New Thing', date: '2026-09-01' },
  { slug: 'boids', title: 'Boids', date: '2026-08-14' },
];
```

## How it fits together

| File | Job |
| --- | --- |
| `index.html` | Shell. Loads the manifest and fills the window with a piece in an iframe. Adds nothing over it but an archive link. |
| `pieces.js` | The manifest. A script rather than JSON, so the pages still work when opened straight off the filesystem. |
| `archive/index.html` | The list of everything, newest first. |
| `site.css` | Chrome shared by the shell and the archive, with Noto Sans embedded. Pieces never load it. |
| `.nojekyll` | Keeps GitHub Pages from running Jekyll, which would otherwise ignore any underscore-prefixed directory. |
| `sw.js` | A kill switch, not a real worker. **Don't delete it**, see below. |
| `sitemap.xml`, `robots.txt` | For search engines. The sitemap is hand-maintained. |
| `check.js` | Pre-publish checks. Plain node, no dependencies: `node check.js`. |
| `boids/preview.png` | The social preview image, rendered from the piece itself. |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | The icon: the six petals at the heart of a flower of life. The SVG is the source; the other two are rendered from it. |

Both the shell and the archive sort by date at runtime, so the order of entries
in `pieces.js` doesn't matter and the homepage can't go stale because a line was
appended instead of prepended. Pieces sharing a date tie, and the manifest order
settles the tie.

`window.HOME` in `pieces.js` pins which piece the homepage shows, currently
`boids`. Set it to `null` and the homepage follows whichever piece is newest.

### The service worker

This site used to be a Create React App scaffold whose offline-plugin service
worker cached `/` offline-first. Deleting `sw.js` would leave that worker
installed and serving the old page to anyone who visited years ago, so the file
is now a kill switch: it clears every cache, unregisters itself and reloads any
open page. Leave it there until stale registrations are certainly gone.

## Pieces

### Piste

A small ski resort to watch, at [`/piste/`](https://stavrakakis.github.io/piste/).
Turn the mountain, zoom in and follow people; there is nothing to control.

- **Twelve runs, three faces.** Each face has its own lift, village and four runs,
  graded green, blue, red, black or off-piste. Steeper grades pull harder, moguls
  knock people off balance if taken too fast, and deep snow is slow to turn in.
- **Two nets each.** *Legs* (24 inputs, 10 hidden, 5 outputs) skis, deciding ten
  times a second from what it can sense nearby. *Mind* (19, 12, 13) decides what to
  do next: a run, the view, the lift, lunch, a snowman, skiing with friends.
- **Evolved, not programmed.** Both were bred beforehand by keeping the best and
  mutating them, and the weights are embedded in the page.
- **Lessons.** Some people start as beginners, from the first few
  generations. Anyone who keeps
  falling can take a lesson over lunch or at the café: a copy of a better skier's legs, slightly
  mutated, along with the colour of their jacket. That learning happens live and
  resets on reload. Minds don't change while you watch.
- **Looking out for each other.** Six of the legs' inputs feel other people: which
  way they are, how soon the two would meet and on which side they will pass.
  Skiers who collide both go down, and the fall counts against the uphill one.
  The nets were bred in crowds until they learned to steer clear.
- **Style follows skill.** Frequent fallers snowplough down in slow zigzags. The
  fewer falls someone has, the longer and rounder their turns, up to full carving.
- **Holidays in groups.** Everyone is away with two to five friends of mixed
  ability. Minds can choose to gather and ski down together, and to pull over and
  wait for slower friends. That habit evolved: groups were scored together, and
  most families of minds found that waiting pays. A few stayed loners.
- **Restaurants and wildlife.** There are two restaurants on each face. Marmots and
  deer follow a few simple rules, not nets, and keep clear of skiers.
- **Mountain rescue.** Hit three trees in one run and that face's snowmobile
  comes up from the village to fetch you down to the café.
- **Sound.** Off until asked for. Wind, lift hum, skis and marmots are all generated
  with Web Audio from what is on the screen, so there are no audio files.
- **Explains itself.** "How each skier works" opens a short article on the page. If
  the nets' sizes or senses change, change it too.
- **Held back until something shows.** The scripts sit in `text/plain` tags until the
  loading screen has been drawn, then a small loader runs them.
- **TensorFlow.js, on the CPU.** Every brain goes through in one batched
  multiplication. Nets this small spend longer travelling to a GPU than they save
  there. The bundle holds only the five operations used (Apache 2.0).
- **Flat slopes wrapped round a mountain.** Skiing is simulated on flat maps, one for
  each face, wrapped side by side round a cone. WebGL draws the snow, the moguls and
  the distant trees; the people and everything near them are drawn on a 2D canvas on
  top. Without WebGL there is a plainer mountain drawn on the canvas alone.
- **Still scenery is cached.** Snow, sky and distant trees are repainted only when
  the camera moves or turns.

### Chimes

A generative music toy, at [`/chimes/`](https://stavrakakis.github.io/chimes/).
Cells drift and bounce, and every collision sounds a note.

- **A cell owns a note.** Pentatonic, so nothing that sounds together can clash.
  Big cells speak low and small ones high, and a cell's pitch falls as it grows.
- **Breeding.** Two grown cells meeting hard enough make a third, whose note is
  the average of theirs, sounded in the same instant so a birth is a chord.
- **Bursting.** A cell at full size explodes into three small fast ones, spread
  either side of its note. This is what stops the screen silting up: one full
  grown cell covers as much ground as fifteen newborns.
- **Press and hold.** A press drops a voice where you click, its pitch set by
  height. Holding swells it, and its sustained note descends as it grows.
- **Two instruments.** Walls are breathy and blown; cells meeting each other are
  struck, brighter, with a fifth stacked on top.

There is no MIDI here: browsers have no synth and no soundfont, so every note is
synthesised with the Web Audio API, reverb included, which is generated as
decaying noise rather than shipped as a file.

### Boids

A flocking simulation, at [`/boids/`](https://stavrakakis.github.io/boids/). The
three classic Reynolds rules (cohesion, alignment, separation), plus:

- **Banking.** A sideways force that curves a bird's flight path. Applied
  perpendicular to travel rather than in a fixed direction, because an absolute
  force only re-aims a bird, which then flies straight along it.
- **Exploring phases.** Any bird can leave the pack for a few seconds and rejoin
  it. Roughly 12% are out at any moment, and every bird takes its turn, so there
  are no permanent explorers.
- **Per-bird cruise speeds.** Nobody is pinned at maximum, so the flock has
  internal pace: some overtake, some fall back, and the shape never settles.
- **Dart silhouette.** Two long triangles meeting at a shared nose, tips swept
  back past an inner notch, so the outline is widest at the very back. No body
  and no tailplane: with those it looked like an aeroplane. The two wings run
  slightly out of phase, so the beat flutters rather than pulsing.
- **Flapping in bursts, then gliding.** Roughly 0.8s of beats, then a glide with
  the wings held still and extended, as starlings actually fly. A bird flaps
  harder when exploring or chasing food, so dropping a pellet stirs the flock up.
- **Cursor attraction.** Move the mouse and the flock drifts towards it.
- **Food.** Click to drop a pellet. It pulls harder than anything else in the
  simulation, shrinks as birds eat it, and disappears once it's gone. Drop
  several at once to split the flock between them.

Every constant lives in the `CONFIG` block at the top of the file. The ones worth
playing with:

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

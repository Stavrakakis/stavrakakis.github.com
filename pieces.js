// Every piece on the site. Order here does not matter: the shell and the
// archive both sort by date, newest first.
//
// To publish a new piece:
//   1. make a directory named after its slug
//   2. put a self-contained index.html inside it
//   3. add a line below
// Nothing else needs editing. The homepage will pick it up as the latest.
//
// This is a script rather than pieces.json on purpose: fetching JSON fails when
// the site is opened straight off the filesystem, and these pages should stay
// double-clickable.
window.PIECES = [
  { slug: 'boids', title: 'Boids', date: '2026-08-14' },
];

// Every piece on the site. Order here does not matter: the shell and the
// archive both sort by date, newest first.
//
// To publish a new piece:
//   1. make a directory named after its slug
//   2. put a self-contained index.html inside it
//   3. add a line below
//   4. add a <url> block to sitemap.xml
//   5. run `node check.js`
//
// This is a script rather than pieces.json on purpose: fetching JSON fails when
// the site is opened straight off the filesystem, and these pages should stay
// double-clickable.
window.PIECES = [
  { slug: 'piste', title: 'Piste', date: '2026-12-25' },
  { slug: 'chimes', title: 'Chimes', date: '2026-08-14' },
  { slug: 'boids', title: 'Boids', date: '2026-08-14' },
];

// The piece the homepage shows. Without this it would show whichever is newest,
// which is not always the one you want people to land on. Set to null to go back
// to newest-wins.
window.HOME = 'boids';

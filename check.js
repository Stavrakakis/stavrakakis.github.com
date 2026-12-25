// Pre-publish checks. Run `node check.js` from the repo root.
//
// Checks that the manifest and the directories on disk agree, that "latest"
// resolves the way the shell will resolve it, that no page loads anything from
// another origin, that the SEO metadata is present and the right length, and
// that sitemap.xml has not drifted from pieces.js.
//
// Plain node, no dependencies, no install.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = __dirname;
const problems = [];
const ok = [];
const check = (cond, pass, fail) => (cond ? ok : problems).push(cond ? pass : fail);

// --- manifest ---------------------------------------------------------------
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'pieces.js'), 'utf8'), sandbox);
const pieces = sandbox.window.PIECES;

check(Array.isArray(pieces) && pieces.length > 0,
  'manifest loads as a plain script, ' + (pieces || []).length + ' piece(s)',
  'manifest did not define window.PIECES');

for (const p of pieces) {
  check(/^[a-z0-9-]+$/.test(p.slug), 'slug "' + p.slug + '" is url-safe',
    'slug "' + p.slug + '" has characters that will need escaping');
  const file = path.join(ROOT, p.slug, 'index.html');
  check(fs.existsSync(file), p.slug + '/index.html exists',
    'MISSING: ' + p.slug + '/index.html, listed in the manifest');
  const d = new Date(p.date + 'T12:00:00Z');
  check(!isNaN(d) && /^\d{4}-\d{2}-\d{2}$/.test(p.date),
    'date ' + p.date + ' parses', 'date "' + p.date + '" is not YYYY-MM-DD');
}

// --- no orphans: every piece directory is in the manifest -------------------
const reserved = new Set(['archive', '.git']);
const slugs = new Set(pieces.map(p => p.slug));
for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!entry.isDirectory() || reserved.has(entry.name)) continue;
  if (!fs.existsSync(path.join(ROOT, entry.name, 'index.html'))) continue;
  check(slugs.has(entry.name), entry.name + '/ is in the manifest',
    'ORPHAN: ' + entry.name + '/index.html exists but is in no manifest entry, so nothing links to it');
}

// --- sorting, and the pinned homepage --------------------------------------
const cmp = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
const newest = pieces.slice().sort(cmp)[0];
const trueNewest = pieces.reduce((a, b) => (a.date >= b.date ? a : b));
check(newest.date === trueNewest.date,
  'sorting agrees with the newest date (' + newest.date + ')',
  'sorting disagrees with the actual newest date');

// Equal dates tie, and Array.sort is stable, so the manifest order settles it.
// Worth stating rather than assuming.
const tied = pieces.filter(p => p.date === trueNewest.date);
if (tied.length > 1) {
  console.log('  note  ' + tied.length + ' pieces share the newest date (' + trueNewest.date +
    '); manifest order breaks the tie, first wins');
}

const home = sandbox.window.HOME;
if (home) {
  check(slugs.has(home), 'homepage pinned to "' + home + '"',
    'HOME is set to "' + home + '", which is not a slug in the manifest');
} else {
  console.log('  note  no HOME pin: the homepage shows the newest piece');
}

// --- the shell and archive use the same comparator --------------------------
const shell = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const archive = fs.readFileSync(path.join(ROOT, 'archive/index.html'), 'utf8');
const comparator = /\.sort\(\(a, b\) => \(a\.date < b\.date \? 1 : a\.date > b\.date \? -1 : 0\)\)/;
check(comparator.test(shell) && comparator.test(archive),
  'shell and archive sort identically',
  'the two pages sort differently, so the archive could disagree with the homepage');

check(/<iframe id="piece"/.test(shell) && /getElementById\('piece'\)\.src = latest\.slug/.test(shell),
  'shell iframes the chosen slug', 'shell does not point its iframe at a slug');
check(/window\.HOME/.test(shell), 'shell honours the HOME pin',
  'shell ignores HOME, so the homepage would follow the newest piece instead');
check(/<script src="pieces\.js">/.test(shell), 'shell loads the manifest', 'shell does not load pieces.js');
check(/<script src="\.\.\/pieces\.js">/.test(archive), 'archive loads the manifest', 'archive does not load pieces.js');
check(!/innerHTML/.test(archive), 'archive builds its list with textContent, not innerHTML',
  'archive uses innerHTML, so a manifest title could inject markup');

// --- self-contained at runtime -------------------------------------------
// Absolute URLs in metadata (canonical, og:*, JSON-LD) are fine: they are
// declarations, not requests. What must not exist is anything that LOADS from
// another origin at runtime.
const loaders = [
  /<script[^>]+src=["']https?:\/\//i,
  /<link[^>]+rel=["']stylesheet["'][^>]+href=["']https?:\/\//i,
  /<img[^>]+src=["']https?:\/\//i,
  /url\(\s*["']?https?:\/\//i,
];
const chrome = ['index.html', 'archive/index.html', 'site.css', 'pieces.js'];
const pieceFiles = pieces.map(p => p.slug + '/index.html');
for (const rel of chrome.concat(pieceFiles)) {
  const body = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const hit = loaders.find(re => re.test(body));
  check(!hit, rel + ' loads nothing from another origin',
    rel + ' loads a remote resource, matching ' + hit);
}
// Third-party embeds are allowed, but only ones listed here, so that adding one
// is a deliberate act rather than something that creeps in. Anything embedded
// loads code from someone else's server and can set cookies.
const EMBEDS_ALLOWED = [
  'https://bandcamp.com/EmbeddedPlayer/',      // music player on the boids page
  'https://bandcamp.com;',                     // the same player, in that page's security policy
  'https://martinhayesfiddle.bandcamp.com/',   // its fallback link
];
const METADATA_ALLOWED = [
  'https://stavrakakis.github.io',
  'https://schema.org',
  'https://github.com/Stavrakakis',
];
for (const rel of ['index.html', 'archive/index.html'].concat(pieceFiles)) {
  const body = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const foreign = (body.match(/https?:\/\/[^\s"')]+/g) || [])
    .filter(u => !METADATA_ALLOWED.some(a => u.startsWith(a)))
    .filter(u => !EMBEDS_ALLOWED.some(a => u.startsWith(a)));
  check(foreign.length === 0, rel + ' references no undeclared domains',
    rel + ' references undeclared: ' + foreign.join(', '));

  // Report the embeds it does have, so the cost is visible rather than implied.
  const frames = (body.match(/<iframe[^>]+src="(https?:\/\/[^"]+)"/g) || []);
  if (frames.length) {
    console.log('  note  ' + rel + ' embeds ' + frames.length +
      ' third-party frame(s): not self-contained, and it will phone home');
  }
}
check(/data:font\/woff2;base64,/.test(fs.readFileSync(path.join(ROOT, 'site.css'), 'utf8')),
  'site.css embeds its font', 'site.css has no embedded font');

// --- SEO essentials on every page ----------------------------------------
const pages = {
  'index.html': 'https://stavrakakis.github.io/',
  'archive/index.html': 'https://stavrakakis.github.io/archive/',
};
for (const piece of pieces) {
  pages[piece.slug + '/index.html'] = 'https://stavrakakis.github.io/' + piece.slug + '/';
}
for (const [rel, canonical] of Object.entries(pages)) {
  const body = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const title = (body.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const desc = (body.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  check(title.length >= 20 && title.length <= 65,
    rel + ' title is ' + title.length + ' chars: "' + title + '"',
    rel + ' title is ' + title.length + ' chars, outside 20-65: "' + title + '"');
  check(desc.length >= 70 && desc.length <= 160,
    rel + ' description is ' + desc.length + ' chars',
    rel + ' description is ' + desc.length + ' chars, outside 70-160');
  check(body.includes('<link rel="canonical" href="' + canonical + '">'),
    rel + ' canonical points at ' + canonical,
    rel + ' has a missing or wrong canonical');
}
for (const entry of pieces) {
  const piece = fs.readFileSync(path.join(ROOT, entry.slug, 'index.html'), 'utf8');
  const name = entry.slug;
  check(new RegExp('<h1 [^>]*>' + entry.title + '</h1>').test(piece),
    name + ': has a real h1', name + ': no h1, so its only text is invisible to a crawler');
  check(/<noscript>/.test(piece), name + ': describes itself in a noscript block',
    name + ': no noscript text, so a crawler with JS off sees an empty page');
  check(/"@type": "SoftwareSourceCode"/.test(piece), name + ': carries structured data',
    name + ': no structured data');
  check(fs.existsSync(path.join(ROOT, entry.slug, 'preview.png')),
    name + ': preview image exists', name + ': og:image points at a preview.png that is missing');
  const missing = ['og:title', 'og:description', 'og:image', 'twitter:card']
    .filter(tag => !piece.includes(tag));
  check(missing.length === 0, name + ': declares og and twitter tags',
    name + ': missing ' + missing.join(', '));
}

// --- robots and sitemap ---------------------------------------------------
check(fs.existsSync(path.join(ROOT, 'robots.txt')), 'robots.txt present', 'robots.txt missing');
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
// This is the one file that has to be edited by hand per piece, so make
// forgetting it a failure rather than a slow rot.
for (const p of pieces) {
  const url = 'https://stavrakakis.github.io/' + p.slug + '/';
  check(sitemap.includes(url), 'sitemap lists ' + url,
    'SITEMAP DRIFT: ' + url + ' is in the manifest but not in sitemap.xml');
}
check(fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8').includes('Sitemap: https://stavrakakis.github.io/sitemap.xml'),
  'robots.txt points at the sitemap', 'robots.txt does not reference the sitemap');

// --- HTTPS ----------------------------------------------------------------
// GitHub Pages does not enforce it for this site, so every page has to.
for (const rel of ['index.html', 'archive/index.html'].concat(pieceFiles)) {
  const head = fs.readFileSync(path.join(ROOT, rel), 'utf8').slice(0, 1200);
  check(head.includes("location.replace('https:' + location.href.slice(5))"), rel + ' sends plain HTTP visitors to HTTPS',
    rel + ' is missing the HTTPS redirect at the top of its head');
  // The policy has to come before anything that loads or runs.
  const policy = head.indexOf('http-equiv="Content-Security-Policy" content="default-src \'none\'');
  check(policy > 0 && policy < head.indexOf('<script'), rel + ' only loads what its security policy lists',
    rel + ' has no Content-Security-Policy ahead of its first script');
  const page = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  check((page.match(/<iframe[^>]+src="https?:[^>]*>/g) || []).every(f => /\ssandbox=/.test(f)), rel + ' has no unsandboxed third-party frame',
    rel + ' embeds a third-party frame without a sandbox');
}

// --- Pages housekeeping -----------------------------------------------------
check(fs.existsSync(path.join(ROOT, '.nojekyll')), '.nojekyll present, Jekyll will not process the site',
  '.nojekyll missing: Jekyll will process the site and ignore underscore-prefixed directories');
check(fs.existsSync(path.join(ROOT, 'sw.js')), 'sw.js kill switch still in place',
  'sw.js is gone: the 2017 service worker would stay installed for old visitors');

for (const line of ok) console.log('  ok    ' + line);
for (const line of problems) console.log('  FAIL  ' + line);
console.log('\n' + ok.length + ' passed, ' + problems.length + ' failed');
process.exit(problems.length ? 1 : 0);

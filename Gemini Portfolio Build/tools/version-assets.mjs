/* Gives every picture, video, font, stylesheet and script on the live pages a
   version made from its contents: hall.webp -> hall.webp?v=3f9a1c2e

   Why: vercel.json lets browsers keep versioned files for a year without asking
   again. When a file changes, its version changes, so visitors get the new one
   at once. The pages themselves are never kept, so they always point at the
   latest files. A file without a version is simply checked on every visit.

   Vercel runs this on every deploy (buildCommand in vercel.json).
     node tools/version-assets.mjs           update the versions
     node tools/version-assets.mjs --check   only say whether they are up to date

   Pages link to each other without .html (/work opens work.html, / opens
   index.html), the way vercel.json serves them (cleanUrls).

   No dependencies. Stops with an error if a page points at a missing file. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const KEEP = /\.(?:css|js|mjs|avif|webp|jpe?g|png|gif|svg|ico|mp4|webm|mp3|woff2?|ttf|otf|pdf)$/i;
const START = 'index.html';

const pages = new Set([START]);
const versions = new Map(); // file -> version
const texts = new Map(); // css/js file -> text with its own links versioned
const busy = new Set();
const missing = [];
const changed = [];

const rel = (file) => path.relative(ROOT, file).split(path.sep).join('/');
const local = (link) => link && !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(link);

// Returns the link with its version, or the link untouched if it isn't ours to version
function stamp(link, from, base) {
  const m = link.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
  if (!m || !local(link) || !KEEP.test(m[1])) return link;
  const file = m[1].startsWith('/') ? path.join(ROOT, m[1]) : path.resolve(base, m[1]);
  let real = file;
  try { real = path.resolve(base, decodeURI(m[1])); } catch { /* keep the plain path */ }
  if (m[1].startsWith('/')) real = file;
  if (!existsSync(real) || !statSync(real).isFile()) {
    missing.push(`${rel(from)} -> ${m[1]}`);
    return link;
  }
  return `${m[1]}?v=${version(real)}${m[3] || ''}`;
}

function version(file) {
  if (versions.has(file)) return versions.get(file);
  if (busy.has(file)) throw new Error(`Files point at each other in a circle: ${rel(file)}`);
  busy.add(file);
  let data = readFileSync(file);
  if (/\.(?:css|m?js)$/i.test(file)) {
    // Its own links first, so a changed font or picture also changes this file's version
    const text = /\.css$/i.test(file) ? inCss(data.toString('utf8'), file) : inJs(data.toString('utf8'), file);
    texts.set(file, text);
    data = Buffer.from(text.replace(/\r\n/g, '\n'), 'utf8');
  }
  busy.delete(file);
  const v = createHash('sha256').update(data).digest('hex').slice(0, 8);
  versions.set(file, v);
  return v;
}

// Leaves comments alone, and blanks them out while looking for links
const comments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (c) => ' '.repeat(c.length));

function replaceAt(text, plain, pattern, swap) {
  let out = '';
  let at = 0;
  for (const m of plain.matchAll(pattern)) {
    const start = m.index + m[0].indexOf(m.groups.link, m.groups.lead.length);
    out += text.slice(at, start) + swap(m.groups.link);
    at = start + m.groups.link.length;
  }
  return out + text.slice(at);
}

const URLS = /(?<lead>url\(\s*["']?)(?<link>[^"')]+)["']?\s*\)/g;
const inCss = (text, file) => replaceAt(text, comments(text), URLS, (link) => stamp(link, file, path.dirname(file)));

// In scripts, links are written from the site's top folder: 'assets/...'
const STRINGS = /(?<lead>["'`])(?<link>assets\/[^"'`$\s]+)["'`]/g;
const inJs = (text, file) => replaceAt(text, comments(text), STRINGS, (link) => stamp(link, file, ROOT));

function inHtml(text, file) {
  const base = path.dirname(file);
  const one = (link) => stamp(link, file, base);
  const page = (link) => {
    const target = link.replace(/[?#].*$/, '');
    // A page is a link that ends in .html or has no file ending at all
    if (!target || !local(link) || !/(?:\.html|(?:^|\/)[^./]*)$/i.test(target)) return;
    const full = target.startsWith('/') ? path.join(ROOT, target) : path.resolve(base, target);
    const found = [full, `${full}.html`, path.join(full, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile());
    if (found) pages.add(rel(found));
    else missing.push(`${rel(file)} -> ${target}`);
  };
  return text.replace(/<!--[\s\S]*?-->|<[a-z][^>]*>/gi, (tag) => {
    if (tag.startsWith('<!--')) return tag;
    const link = /^<link\b/i.test(tag);
    return tag.replace(/(\s)([a-z-]+)=("([^"]*)"|'([^']*)')/gi, (whole, gap, name, quoted, a, b) => {
      const value = a ?? b;
      const quote = quoted[0];
      const key = name.toLowerCase();
      if (key === 'href' && !link) { page(value); return whole; }
      if (key === 'src' || key === 'data-src') page(value);
      if (['src', 'data-src', 'poster', 'data-poster', 'data-preview'].includes(key) || (key === 'href' && link)) return `${gap}${name}=${quote}${one(value)}${quote}`;
      if (['srcset', 'data-srcset', 'imagesrcset'].includes(key)) return `${gap}${name}=${quote}${value.replace(/(^|,\s*)([^\s,]+)/g, (_, before, url) => before + one(url))}${quote}`;
      if (key === 'style' && /url\(/i.test(value)) return `${gap}${name}=${quote}${value.replace(/(url\(\s*(?:&quot;|["'])?)([^"')&]+)/gi, (_, before, url) => before + one(url))}${quote}`;
      return whole;
    });
  });
}

function save(file, before, after) {
  if (before === after) return;
  changed.push(rel(file));
  if (!CHECK) writeFileSync(file, after);
}

const results = [];
for (const page of pages) { // grows as links to more pages are found
  const file = path.join(ROOT, page);
  const before = readFileSync(file, 'utf8');
  // <style> and <script> blocks inside the page count too
  const after = inHtml(before, file)
    .replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (_, open, css, close) => open + inCss(css, file) + close)
    .replace(/(<script(?![^>]*\ssrc=)[^>]*>)([\s\S]*?)(<\/script>)/gi, (_, open, js, close) => open + inJs(js, file) + close);
  results.push([file, before, after]);
}

if (missing.length) {
  console.error(`Stopped, nothing was changed. Missing files:\n  ${[...new Set(missing)].join('\n  ')}`);
  process.exit(1);
}
for (const [file, text] of texts) save(file, readFileSync(file, 'utf8'), text);
for (const [file, before, after] of results) save(file, before, after);

console.log(`${pages.size} pages, ${versions.size} files versioned. ${changed.length ? `${CHECK ? 'Out of date' : 'Updated'}: ${changed.join(', ')}` : 'All up to date.'}`);
if (CHECK && changed.length) process.exit(1);

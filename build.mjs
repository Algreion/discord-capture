// Builds the bookmarklet from src/ and puts it into index.html and bookmarklet.txt.
// Usage: npm install, then npm run build
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { minify } from 'terser';

const src = readFileSync('src/bookmarklet.js', 'utf8');
const text = JSON.stringify(JSON.parse(readFileSync('src/text.json', 'utf8')));
const packed = deflateRawSync(Buffer.from(text), { level: 9 }).toString('base64');
if (!src.includes('atob("__TEXT__")')) throw new Error('src/bookmarklet.js: atob("__TEXT__") not found');

const { code } = await minify(src.replace('atob("__TEXT__")', `atob("${packed}")`), {
  ecma: 2020,
  compress: { passes: 2 },
  mangle: true,
  format: { comments: false },
});

// a javascript: URL: only the characters that would end or break it are escaped
const url = 'javascript:' + code.replace(/[%#?\n]/g, (c) => encodeURIComponent(c)) + 'void 0';
writeFileSync('bookmarklet.txt', url);

const html = readFileSync('index.html', 'utf8');
const attr = url.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const out = html.replace(/(<a id="bmk"[^>]* href=")[^"]*(")/, (_, a, b) => a + attr + b);
if (out === html && !html.includes(attr)) throw new Error('index.html: <a id="bmk" ... href="..."> not found');
writeFileSync('index.html', out);
console.log(`Built: ${url.length.toLocaleString('en-US')} characters`);

// Checks the area logic (src/20-regions.js) without a browser. Usage: node test-regions.js
const assert = require('assert'), R = require('./src/20-regions.js');

// a 20 x 10 sheet with a vertical outline two pixels wide in the middle and a one-pixel speck fenced in on the left
const w = 20, h = 10, line = new Uint8Array(w * h);
for (let y = 0; y < h; y++) { line[y * w + 9] = 1; line[y * w + 10] = 1; }
for (const [x, y] of [[2, 2], [3, 2], [4, 2], [2, 3], [4, 3], [2, 4], [3, 4], [4, 4]]) line[y * w + x] = 1;
const g = R.label(line, w, h, 4);
assert.strictEqual(g.n, 2, 'two areas, the speck does not count');
const L = g.lab[0], Rr = g.lab[19];
assert.notStrictEqual(L, Rr);
for (let p = 0; p < w * h; p++) assert.ok(g.lab[p] === L || g.lab[p] === Rr, 'every pixel belongs to an area, outlines too');
assert.strictEqual(g.lab[5 * w + 9], L, 'the left half of the outline goes to the left area');
assert.strictEqual(g.lab[5 * w + 10], Rr, 'the right half of the outline goes to the right area');
assert.strictEqual(g.lab[3 * w + 3], L, 'the speck goes to the area around it');
assert.deepStrictEqual([...g.box.slice(L * 4, L * 4 + 4)], [0, 0, 9, 9]);
assert.deepStrictEqual([...g.box.slice(Rr * 4, Rr * 4 + 4)], [10, 0, 19, 9]);

// flood fill: white sheet with a black bar; the fill stops at the bar and covers its soft edge
const d = new Uint8ClampedArray(w * h * 4).fill(255);
for (let y = 0; y < h; y++) { const s = (y * w + 9) * 4; d[s] = d[s + 1] = d[s + 2] = 200;       // soft edge
  for (const x of [10, 11, 12]) { const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = 0; } }
let f = R.flood(d, w, h, 2, 2, 96, 0);
assert.strictEqual(f.count, 9 * h); assert.deepStrictEqual([f.x0, f.y0, f.x1, f.y1], [0, 0, 8, 9]);
f = R.flood(d, w, h, 2, 2, 96, 2);
assert.strictEqual(f.mask[5 * w + 9], 1); assert.strictEqual(f.mask[5 * w + 10], 1); assert.strictEqual(f.mask[5 * w + 11], 0);
assert.deepStrictEqual([f.x0, f.x1], [0, 10]);
assert.strictEqual(R.flood(d, w, h, 15, 5, 96, 0).count, 7 * h, 'the right side is its own patch');
console.log('regions ok');

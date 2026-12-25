// Stands in for KidsPad on the desk: answers at http://127.0.0.1:47816 the way the tablet does (src/55-kidspad.js),
// so the hand-over of pictures and the colouring templates can be tried without a tablet.
// Usage: node mock-kidspad.js [folder with .svg and .png templates]
// Pictures that are handed over are counted and thrown away.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = process.argv[2] ? path.resolve(process.argv[2]) : null;
const ID = /^[a-z0-9][a-z0-9-]{0,63}$/, TYPES = { svg: 'image/svg+xml', png: 'image/png' };

function templates() {
  if (!dir) return [];
  return fs.readdirSync(dir).sort().map(f => {
    const ext = path.extname(f).slice(1).toLowerCase(), id = path.basename(f, path.extname(f));
    if (!TYPES[ext] || !ID.test(id)) return null;
    return { id, type: ext, rev: crypto.createHash('sha1').update(fs.readFileSync(path.join(dir, f))).digest('hex').slice(0, 12), file: path.join(dir, f) };
  }).filter(Boolean);
}

let pictures = 0;
http.createServer((q, r) => {
  const origin = q.headers.origin, url = q.url.split('?')[0];
  const head = origin ? {
    'Access-Control-Allow-Origin': origin, 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Private-Network': 'true', 'Access-Control-Max-Age': '600'
  } : {};
  const end = (status, type, body) => { r.writeHead(status, Object.assign({ 'Content-Length': body ? body.length : 0, 'Cache-Control': 'no-store' }, type ? { 'Content-Type': type } : {}, head)); r.end(body); };
  if (q.method === 'OPTIONS') return end(204);
  if (url === '/pictures') {
    if (q.method === 'GET') return end(204);
    if (q.method === 'POST') { let n = 0; q.on('data', d => { n += d.length; }); q.on('end', () => { console.log('picture ' + (++pictures) + ' received, ' + n + ' bytes'); end(201); }); return; }
    return end(405);
  }
  if (q.method !== 'GET') return end(405);
  if (url === '/templates') return end(200, 'application/json', Buffer.from(JSON.stringify({ templates: templates().map(t => ({ id: t.id, type: t.type, rev: t.rev })) })));
  const m = url.match(/^\/templates\/([a-z0-9-]+)$/), t = m && templates().find(x => x.id === m[1]);
  if (t) return end(200, TYPES[t.type], fs.readFileSync(t.file));
  end(404);
}).listen(47816, '127.0.0.1', () => console.log('mock KidsPad at http://127.0.0.1:47816' + (dir ? ', templates from ' + dir : ', no templates')));

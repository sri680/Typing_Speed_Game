'use strict';
// Serves dist/ on a local port (the "preview") and checks it over HTTP.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const dist = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist'));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const name = req.url === '/' ? 'index.html' : req.url.split('?')[0].replace(/^\//, '');
  const file = path.join(dist, path.basename(name));
  if (!fs.existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});

async function get(port, p) {
  const r = await fetch('http://127.0.0.1:' + port + p);
  return { status: r.status, type: r.headers.get('content-type'), body: await r.text() };
}

server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  try {
    const home = await get(port, '/');
    assert.equal(home.status, 200);
    assert.match(home.type, /text\/html/);
    assert.match(home.body, /<h1 id="title">FluidGrids CI\/CD QA Site<\/h1>/);
    assert.match(home.body, /id="action-btn"/);
    for (const asset of ['/style.css', '/app.js', '/build-info.json']) {
      const r = await get(port, asset);
      assert.equal(r.status, 200, asset + ' should return 200');
    }
    assert.equal((await get(port, '/missing.txt')).status, 404);
    const info = JSON.parse((await get(port, '/build-info.json')).body);
    if (process.env.GITHUB_SHA) assert.equal(info.commit, process.env.GITHUB_SHA);
    console.log('Preview OK at http://127.0.0.1:' + port + '/ (commit ' + info.commit + ')');
    server.close();
  } catch (err) {
    console.error('Preview check FAILED: ' + err.message);
    server.close();
    process.exit(1);
  }
});

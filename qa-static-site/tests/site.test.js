'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('HTML has heading, description and one button', () => {
  const html = read('src/index.html');
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1 id="title">[^<]+<\/h1>/);
  assert.match(html, /<p id="description">[^<]{20,}<\/p>/);
  assert.equal((html.match(/<button/g) || []).length, 1);
  assert.match(html, /<link rel="stylesheet" href="style\.css">/);
  assert.match(html, /<script src="app\.js"><\/script>/);
});

test('JavaScript button click updates the message', () => {
  const { init } = require(path.join(root, 'src/app.js'));
  const listeners = [];
  const message = { textContent: '' };
  const doc = {
    getElementById: (id) => (id === 'action-btn'
      ? { addEventListener: (ev, fn) => listeners.push([ev, fn]) }
      : message),
  };
  const app = init(doc);
  assert.equal(listeners.length, 1);
  assert.equal(listeners[0][0], 'click');
  listeners[0][1]();
  assert.equal(message.textContent, 'Button clicked 1 time');
  listeners[0][1]();
  assert.equal(message.textContent, 'Button clicked 2 times');
  assert.equal(app.getCount(), 2);
});

test('build output exists and matches the sources', () => {
  const dist = path.join(root, 'dist');
  assert.ok(fs.existsSync(dist), 'dist/ missing: run npm run build first');
  const info = JSON.parse(read('dist/build-info.json'));
  for (const name of ['index.html', 'style.css', 'app.js']) {
    const built = fs.readFileSync(path.join(dist, name));
    assert.deepEqual(built, fs.readFileSync(path.join(root, 'src', name)), name + ' differs from source');
    assert.equal(info.files[name], crypto.createHash('sha256').update(built).digest('hex'));
  }
  assert.ok(info.commit.length > 0);
});

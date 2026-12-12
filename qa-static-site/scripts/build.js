'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const files = {};
for (const name of fs.readdirSync(src).sort()) {
  const data = fs.readFileSync(path.join(src, name));
  fs.writeFileSync(path.join(dist, name), data);
  files[name] = crypto.createHash('sha256').update(data).digest('hex');
}

const info = {
  commit: process.env.GITHUB_SHA || 'local',
  ref: process.env.GITHUB_REF_NAME || 'local',
  builtAt: new Date().toISOString(),
  files,
};
fs.writeFileSync(path.join(dist, 'build-info.json'), JSON.stringify(info, null, 2) + '\n');
console.log('Built ' + Object.keys(files).length + ' files into dist/ for commit ' + info.commit);

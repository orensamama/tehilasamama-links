const fs = require('fs');
const path = require('path');

const required = [
  'index.html',
  'accessibility.html',
  'css/style.css',
  'js/accessibility.js',
  'js/player.js',
  'assets/logo.png',
  'assets/profile.jpg',
  'assets/audio/hasuf.m4a',
  'assets/audio/machrozet-elul.m4a',
];

let ok = true;
for (const file of required) {
  const full = path.join(__dirname, '..', file);
  if (!fs.existsSync(full)) {
    console.error('Missing required file:', file);
    ok = false;
  }
}

if (!ok) {
  process.exit(1);
}

console.log('Build OK -', required.length, 'files verified.');

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
process.chdir(__dirname);
const config = JSON.parse(fs.readFileSync('bridge/config.json', 'utf8'));
const key = /^[0-9a-f]{64}$/.test(config.token) ? config.token : crypto.randomBytes(32).toString('hex');
config.token = key;
fs.writeFileSync('bridge/config.json', JSON.stringify(config));
const background = fs.readFileSync('extension/background.js', 'utf8');
fs.writeFileSync('extension/background.js', background.replace('__LOCAL_KEY__', key));
fs.writeFileSync('firefox/managed.json', JSON.stringify({
  name: 'soundcloud-presence@kairoeng',
  description: 'Local connection settings for SoundCloud Presence',
  type: 'storage',
  data: {token: key}
}));
const guide = process.argv[2] === 'firefox' ? 'firefox-guide.html' : 'chrome-guide.html';
fs.copyFileSync(guide, 'guide.html');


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
const adapter = fs.readFileSync('firefox/template.js', 'utf8').replace('__LOCAL_KEY__', key);
const sampler = fs.readFileSync('extension/content.js', 'utf8');
fs.writeFileSync('firefox/SoundCloud-Presence.user.js', adapter + '\n' + sampler);
fs.writeFileSync('firefox/managed.json', JSON.stringify({
  name: 'soundcloud-presence@kairoeng',
  description: 'Local connection settings for SoundCloud Presence',
  type: 'storage',
  data: {token: key}
}));

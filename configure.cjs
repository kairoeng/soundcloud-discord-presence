const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
process.chdir(__dirname);
const key = crypto.randomBytes(32).toString('hex');
for (const file of ['bridge/config.json', 'extension/background.js']) {
  const source = fs.readFileSync(file, 'utf8');
  if (!source.includes('__LOCAL_KEY__')) throw Error('Invalid template: ' + file);
  fs.writeFileSync(file, source.replaceAll('__LOCAL_KEY__', key));
}

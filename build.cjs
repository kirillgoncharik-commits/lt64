const fs = require('node:fs'),
  crypto = require('node:crypto');
process.chdir(__dirname);
const from = (n) => fs.readFileSync('src/' + n, 'utf8');
const assets = {
  cover: 'cover-mira.webp',
  characters: 'characters.png',
  props: 'props.png',
  fx: 'fx.png',
  aarch: 'a-architecture.png',
};
for (const side of ['a', 'b'])
  for (const [k, file] of Object.entries({
    bg: 'background',
    light: 'lamps-on',
    dark: 'lamps-off',
    floor: 'floor',
    track: 'track-light',
  }))
    assets[side + k] = side + '-' + file + '.png';
const data = {},
  provenance = require('./ORIGIN.json');
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
const assert = require('node:assert/strict');
assert.deepEqual(Object.values(assets).sort(), Object.keys(provenance.used).sort(), 'Unexpected asset list');
for (const [k, v] of Object.entries(assets)) {
  const b = fs.readFileSync('art/' + v);
  const original = provenance.used[v];
  assert.equal(hash(b), original.sha256, 'Asset differs from ORIGIN.json: ' + v);
  data[k] = 'data:image/' + (v.endsWith('webp') ? 'webp' : 'png') + ';base64,' + b.toString('base64');
}
const js = ['engine', 'frames', 'sound', 'interface', 'art'].map((s) => from(s + '.js')).join('\n');
let body =
  "(()=>{'use strict';\nconst artData=" +
  JSON.stringify(data) +
  ';\n' +
  js +
  "\nprep().then(initialize).catch(err=>{console.error(err);document.body.textContent='Ошибка загрузки ресурсов. Откройте полный HTML-файл в браузере.'});\n})();";
new (require('node:vm').Script)(body);
const page = from('index.html')
  .replace('/*APP_STYLE*/', () => from('style.css'))
  .replace('/*APP_SCRIPT*/', () => body);
const gamePath = 'dist/index.html';
if (process.argv.includes('--check')) {
  assert.equal(
    hash(fs.readFileSync(gamePath)),
    hash(page),
    'The standalone build is stale. Run node build.cjs.',
  );
  for (const [file, entry] of Object.entries(provenance.reserve))
    assert.equal(hash(fs.readFileSync('art/' + file)), entry.sha256, 'Reserve asset differs: ' + file);
} else {
  fs.mkdirSync('dist', { recursive: true });
  fs.writeFileSync(gamePath, page);
}
console.log(gamePath, Buffer.byteLength(page), 'bytes · SHA-256', hash(page));

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'mobile', 'www');
const webFiles = [
  'index.html',
  'audience.html',
  'app.js',
  'audience.js',
  'database.js',
  'styles.css',
  'dragon-icon.svg',
  'manifest.webmanifest',
  'sw.js'
];

fs.mkdirSync(output, { recursive: true });
for (const file of webFiles) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}
process.stdout.write(`Arquivos Android preparados em ${path.relative(root, output)}\n`);

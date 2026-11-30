const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const android = path.join(root, 'android');
const gradleFile = path.join(android, 'app', 'build.gradle');
const pkg = require(path.join(root, 'package.json'));
const [major, minor, patch] = pkg.version.split('.').map(Number);
const versionCode = major * 1_000_000 + minor * 1_000 + patch;
let gradle = fs.readFileSync(gradleFile, 'utf8');
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${pkg.version}"`);
fs.writeFileSync(gradleFile, gradle);

const windows = process.platform === 'win32';
const command = windows ? 'gradlew.bat' : 'sh';
const args = windows ? ['assembleDebug'] : ['gradlew', 'assembleDebug'];
const result = spawnSync(command, args, { cwd: android, stdio: 'inherit', shell: windows });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);

const apkSource = path.join(android, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
const apkDirectory = path.join(root, 'dist');
const apkTarget = path.join(apkDirectory, `Drims-Dragon-Draw-Android-${pkg.version}.apk`);
fs.mkdirSync(apkDirectory, { recursive: true });
fs.copyFileSync(apkSource, apkTarget);
process.stdout.write(`APK pronto: ${path.relative(root, apkTarget)}\n`);

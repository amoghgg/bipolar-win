// npm run package (on a Mac) → dist/Bipolar-Windows-<version>.zip, ready to hand to anyone (or to their Claude).
//
// The zip holds the app folder `Bipolar/` (Bipolar.exe inside) and SETUP-WITH-CLAUDE.md, the
// step-by-step install a Claude on the Windows PC follows. Built from a clean commit, so the
// version and commit Settings shows always point at real code.
const { execFileSync, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { version } = require('../package.json');
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', cwd: ROOT, ...opts });

if (execSync('git status --porcelain --untracked-files=no', { cwd: ROOT, encoding: 'utf8' }).trim()) {
  console.error('Commit your changes first: a release is built from a commit, so its build number means something.');
  process.exit(1);
}
execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
fs.rmSync(path.join(ROOT, 'build-info.json'), { force: true });

const dist = path.join(ROOT, 'dist');
const stage = path.join(dist, `Bipolar-Windows-${version}`);
fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(stage, { recursive: true });
run('cp', ['-R', path.join(dist, 'Bipolar-win32-x64'), path.join(stage, 'Bipolar')]);
fs.copyFileSync(path.join(ROOT, 'SETUP-WITH-CLAUDE.md'), path.join(stage, 'SETUP-WITH-CLAUDE.md'));
const zip = path.join(dist, `Bipolar-Windows-${version}.zip`);
fs.rmSync(zip, { force: true });
run('ditto', ['-c', '-k', '--keepParent', stage, zip]);
fs.rmSync(stage, { recursive: true, force: true });
const commit = execSync('git rev-parse --short HEAD', { cwd: ROOT, encoding: 'utf8' }).trim();
console.log(`\n${path.relative(ROOT, zip)}  (Bipolar ${version} · ${commit})`);

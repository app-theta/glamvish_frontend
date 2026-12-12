// `npm run build:live`: builds the website with the LIVE addresses and puts the build (.next) in
// next-build.zip (project root). Commit + push it; on the server `bash deploy.sh` does the rest.
// The local .env.local is not touched: these values win over it, and only for this build.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIVE = {
  NEXT_PUBLIC_API_BASE_URL: 'https://app.glamvish.com',
  // testing on the subdomain for now; when the site moves to the main domain, set https://glamvish.com
  // here and SITE in deploy.sh
  NEXT_PUBLIC_SITE_URL: 'https://frontend.glamvish.com',
};

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const zip = join(root, 'next-build.zip');

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.status !== 0) {
    console.error(`\n✗ ${cmd} ${args.join(' ')} failed`);
    process.exit(r.status || 1);
  }
};

console.log(`Building for ${LIVE.NEXT_PUBLIC_SITE_URL} (API ${LIVE.NEXT_PUBLIC_API_BASE_URL})\n`);
run(process.execPath, [join(root, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build'], {
  cwd: root,
  env: { ...process.env, ...LIVE },
});

// copy .next without cache (build cache) and dev (npm run dev's files): the server does not need them
const next = join(root, '.next');
const skip = [join(next, 'cache'), join(next, 'dev')];
const stage = mkdtempSync(join(tmpdir(), 'glamvish-live-'));
cpSync(next, join(stage, '.next'), {
  recursive: true,
  filter: (src) => !skip.some((s) => src === s || src.startsWith(s + sep)),
});

rmSync(zip, { force: true });
if (process.platform === 'win32') {
  run('C:\\Windows\\System32\\tar.exe', ['-a', '-cf', zip, '-C', stage, '.next']);
} else {
  run('zip', ['-rq', zip, '.next'], { cwd: stage });
}
rmSync(stage, { recursive: true, force: true });

if (!existsSync(zip)) {
  console.error('\n✗ the zip was not made');
  process.exit(1);
}
console.log(`\n✓ ${zip} (${(statSync(zip).size / 1024 / 1024).toFixed(1)} MB)`);
console.log('  Next: git add -A, git commit, git push. Server: cd ~/frontend.glamvish.com && bash deploy.sh');

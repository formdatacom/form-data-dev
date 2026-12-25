// Keeps yarn.lock on public registry URLs, whatever registry you install from.
//   node scripts/lockfile.js            Rewrite yarn.lock to public URLs. Run before committing.
//   node scripts/lockfile.js --check    Fail if a private registry URL would be committed.
//   node scripts/lockfile.js --install  Install through your configured registry without changing yarn.lock.
//   node scripts/lockfile.js --update   The same, after package.json changed. Saves the new yarn.lock with public URLs.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const PUBLIC = 'https://registry.yarnpkg.com';
const RESOLVED = /^(\s+resolved ")https?:\/\/[^/"]+(?:\/[^"@]*?)?\/((?:@[^/"]+\/)?[^/"@]+\/-\/[^"]+")$/gm;
const rewrite = (text, base) => text.replace(RESOLVED, `$1${base}/$2`);
const mode = process.argv[2];
const lock = readFileSync('yarn.lock', 'utf8');

if (mode === '--check') {
  const foreign = lock.split('\n').filter((l) => /^\s+resolved /.test(l) && !l.includes(`"${PUBLIC}/`));
  const local = ['.npmrc', '.yarnrc', '.yarnrc.yml'].filter((f) => {
    if (!existsSync(f)) return false;
    return spawnSync('git', ['ls-files', '--error-unmatch', f], { stdio: 'ignore' }).status === 0;
  });
  for (const line of foreign.slice(0, 5)) console.error(`Not a public registry URL:${line}`);
  for (const file of local) console.error(`${file} is tracked. Keep registry settings outside the repository.`);
  if (foreign.length || local.length) {
    console.error('Run "yarn lockfile" to fix yarn.lock.');
    process.exit(1);
  }
  console.log('yarn.lock uses public registry URLs only.');
} else if (mode === '--install' || mode === '--update') {
  const update = mode === '--update';
  let next = lock;
  const registry = execFileSync('yarn', ['config', 'get', 'registry'], { encoding: 'utf8' }).trim().replace(/\/$/, '');
  writeFileSync('yarn.lock', rewrite(lock, registry));
  try {
    process.exitCode = spawnSync('yarn', ['install', ...(update ? [] : ['--frozen-lockfile']), ...process.argv.slice(3)], { stdio: 'inherit' }).status ?? 1;
    if (update && !process.exitCode) next = rewrite(readFileSync('yarn.lock', 'utf8'), PUBLIC);
  } finally {
    writeFileSync('yarn.lock', next);
  }
} else {
  writeFileSync('yarn.lock', rewrite(lock, PUBLIC));
  console.log('yarn.lock now uses public registry URLs.');
}

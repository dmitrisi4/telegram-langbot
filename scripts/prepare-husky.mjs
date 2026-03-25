import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

if (!existsSync('.git')) {
  console.log('Skipping Husky install: .git directory is missing.');
  process.exit(0);
}

const result = spawnSync('bunx', ['husky'], {
  shell: process.platform === 'win32',
  stdio: 'inherit',
});

process.exit(result.status ?? 1);

#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const minor = pkg.version.split('.').slice(0, 2).join('.');
const check = process.argv.includes('--check');

const srcDir = existsSync(join(root, 'dist/docs')) ? join(root, 'dist/docs') : join(root, 'guide/sections');
const generatedFrom = existsSync(join(root, 'dist/docs')) ? 'dist/docs' : 'guide/sections';

const snapDir = join(root, 'docs/snapshots', minor);

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const srcFiles = walk(srcDir).map(p => p.slice(srcDir.length + 1));

if (check) {
  if (!existsSync(snapDir)) { console.error('snapshot missing'); process.exit(1); }
  const manifest = JSON.parse(readFileSync(join(snapDir, 'manifest.json'), 'utf8'));
  const same = manifest.version === pkg.version && manifest.generatedFrom === generatedFrom &&
    JSON.stringify(manifest.files.sort()) === JSON.stringify(srcFiles.sort());
  if (!same) { console.error('snapshot stale'); process.exit(1); }
  console.log('docs snapshot OK');
  process.exit(0);
}

if (existsSync(snapDir)) rmSync(snapDir, { recursive: true });
mkdirSync(snapDir, { recursive: true });
cpSync(srcDir, snapDir, { recursive: true });
const manifest = { version: pkg.version, generatedFrom, files: srcFiles };
writeFileSync(join(snapDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`wrote ${snapDir} (${srcFiles.length} files)`);

#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync as exists } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const checkMode = process.argv.includes('--check');
const doctorArgIdx = process.argv.indexOf('--doctor-output');
let doctorOut = null;
if (doctorArgIdx !== -1) doctorOut = readFileSync(process.argv[doctorArgIdx + 1], 'utf8');

const sizeOut = execSync('node tools/check-size.mjs', { cwd: root, encoding: 'utf8' });
const rows = [];
for (const line of sizeOut.split('\n')) {
  const m = line.match(/^\s*(\S+)\s+([\d.]+)\s*kB\s+budget\s+([\d.]+)\s*kB\s+(OK|FAIL)/);
  if (m) rows.push({ file: m[1], size: m[2], budget: m[3], state: m[4] });
}

const gates = [...new Set((readFileSync(join(root, 'tools/doctor.mjs'), 'utf8').match(/tools\/[a-z-]+\.mjs/g) || []))].sort();

const html = `<p>Static snapshot generated from <code>tools/check-size.mjs</code> and the doctor gate inventory.</p>
  <h3>Bundle budgets</h3>
  <div class="c-table-wrap" role="region" aria-label="Gate results" tabindex="0"><table class="c-table">
    <thead><tr><th>Artifact</th><th>Size (kB)</th><th>Budget (kB)</th><th>State</th></tr></thead>
    <tbody>
${rows.map(r => `      <tr><td>${r.file}</td><td>${r.size}</td><td>${r.budget}</td><td>${r.state}</td></tr>`).join('\n')}
    </tbody>
  </table></div>
  <h3>Gate inventory</h3>
  <p>${gates.length} gates registered in <code>tools/doctor.mjs</code>. Run <code>node tools/doctor.mjs --node-only</code> for live pass/fail state.</p>
  <ul>
${gates.map(g => `    <li><code>${g}</code></li>`).join('\n')}
  </ul>
`;

const outPath = join(root, 'guide/sections/gates.html');
if (checkMode) {
  const existing = exists(outPath) ? readFileSync(outPath, 'utf8') : '';
  if (existing !== html) { console.error('gates.html stale'); process.exit(1); }
  console.log('gates dashboard OK');
  process.exit(0);
}
writeFileSync(outPath, html);
console.log(`wrote ${outPath} (${rows.length} budgets, ${gates.length} gates)`);

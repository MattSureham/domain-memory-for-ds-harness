// Offline Harness exercise. The CLI only reads the synthetic Server and submits
// an invalid unit. The write scenario is reserved for the temporary test fixture.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { stringify } from 'yaml';

const root = resolve(import.meta.dirname, '..');

export async function runHarness(directory, { exercise = false, standalone = false } = {}) {
  const registry = resolve(directory, 'registry.sqlite');
  const database = resolve(directory, 'pools', 'dc-test.sqlite');
  if (!existsSync(registry) || !existsSync(database)) throw Error('Expected a synthetic demo directory with dc-test.');
  const dir = mkdtempSync(join(tmpdir(), 'ontology-harness-'));
  try {
    const patch = join(dir, 'patch.yml');
    writeFileSync(patch, stringify([{ insert: [
      { id: 'domain-memory', name: join(root, 'src/plugin.mjs'), config: standalone ? { database } : { registry } },
      { id: 'ontology-audit', name: join(root, 'tests/harness-ontology-audit.mjs'), config: { exercise, standalone } }
    ] }]));
    const child = spawn(process.execPath, [
      join(root, 'node_modules/@deepseek-ai/dsh/lib/bin.js'), '--profile', 'sdk-minimal', '--patch', patch
    ], {
      cwd: dir, env: { ...process.env, DSH_HOME: join(dir, 'home') },
      stdio: ['pipe', 'ignore', 'pipe'], timeout: 20000
    });
    let errors = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', chunk => {
      errors += chunk;
      if (/ONTOLOGY_(RESULT|ERROR) .+\n/.test(errors) && !child.stdin.writableEnded) child.stdin.end();
    });
    const code = await new Promise((resolveRun, reject) => {
      child.once('error', reject);
      child.once('close', resolveRun);
    });
    const report = errors.match(/ONTOLOGY_RESULT (.+)/);
    if (code !== 0 || !report) {
      const failure = errors.match(/ONTOLOGY_ERROR (.+)/);
      throw Error(failure ? JSON.parse(failure[1]) : 'Harness did not report a result, exit ' + code);
    }
    return JSON.parse(report[1]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  if (process.argv.length !== 3) throw Error('Usage: node tests/harness-ontology-demo.mjs DEMO_DIRECTORY');
  console.log(JSON.stringify(await runHarness(process.argv[2]), null, 2));
}

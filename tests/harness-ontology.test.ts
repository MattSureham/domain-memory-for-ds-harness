import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runHarness } from './harness-ontology-demo.mjs';

test('real Harness validates structured writes, preserves fields, and reads across restarts and adapters',
  { timeout: 60000 }, async () => {
    const dir = mkdtempSync(join(tmpdir(), 'ontology-offline-'));
    const demo = join(dir, 'demo');
    try {
      execFileSync(process.execPath, ['scripts/ontology.ts', 'demo', demo]);
      const first = await runHarness(demo, { exercise: true });
      assert.equal(first.read.ratedPowerW, null);
      assert.deepEqual(first.estimate.missing,['wholeServerPowerKw']);
      assert.equal(first.estimate.itLoadKw,null);
      assert.equal(first.read.revision, first.unchangedRevision);
      const second = await runHarness(demo, { standalone: true });
      assert.equal(second.read.revision, first.finalRevision);
      assert.deepEqual(second.read.semantics.properties.ratedPower, { value: 7, unit: 'kW' });
      assert.equal(second.read.ratedPowerW, 7000);
      assert.equal(second.estimate.itLoadKw,7);
      const restarted = await runHarness(demo);
      assert.notEqual(restarted.read.session_id, first.read.session_id);
      assert.equal(restarted.read.revision, first.finalRevision);
      assert.deepEqual(restarted.read.semantics, second.read.semantics);
      assert.equal(restarted.rejected.code, 'UNIT_DIMENSION_MISMATCH');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

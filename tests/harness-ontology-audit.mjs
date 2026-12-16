// Loaded by sdk-minimal only in the synthetic demo / regression test process.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export const name = 'domain-ontology-audit';
export const inject = ['tools'];

export function apply(ctx, config) {
  const started = Date.now();
  function whenRegistered() {
    if (ctx.tools.schemas().some(t => t.name === 'memory_ontology')) {
      audit(ctx, config)
        .then(result => console.error('ONTOLOGY_RESULT ' + JSON.stringify(result)))
        .catch(error => console.error('ONTOLOGY_ERROR ' + JSON.stringify(String(error))));
    } else if (Date.now() - started < 10000) {
      setTimeout(whenRegistered, 25);
    } else {
      console.error('ONTOLOGY_ERROR "tools not registered"');
    }
  }
  setImmediate(whenRegistered);
}

async function audit(ctx, { exercise, standalone }) {
  const session_id = 'synthetic-' + randomUUID();
  const scope = standalone ? {} : { session_id, pool_id: 'dc-test' };
  const dispatch = async (name, args) => {
    const response = await ctx.tools.execute({
      calls: [{ type: 'tool-call', id: randomUUID(), name, arguments: JSON.stringify(args) }],
      signal: new AbortController().signal
    });
    return response.results[0].result;
  };
  const call = async (name, args = {}) => {
    const result = await dispatch(name, { ...scope, ...args });
    if (result.isError) throw Error(name + ': ' + result.error.message);
    return JSON.parse(result.value);
  };
  const reject = async (name, args, code) => {
    const result = await dispatch(name, { ...scope, ...args });
    assert.equal(result.isError, true, name + ' should have failed');
    const error = JSON.parse(result.error.message);
    assert.equal(error.code, code);
    if (!standalone) assert.equal(error.pool_id, scope.pool_id);
    assert.ok(error.path);
    assert.ok(Object.hasOwn(error, 'expected') && Object.hasOwn(error, 'actual'));
    return error;
  };

  if (!standalone) {
    const discovery = await dispatch('memory_pools', {});
    assert.equal(discovery.isError, false);
    const pools = JSON.parse(discovery.value);
    const pool = pools.find(p => p.id === 'dc-test');
    assert.ok(pool?.ontology?.available);
    assert.equal(pool.ontology.version, '1.0.0');
    assert.equal(pool.ontology.definition, undefined);
    assert.equal(pools.find(p => p.id === 'plain-test')?.ontology, null);
    const bind = await dispatch('memory_bind', { session_id, pool_ids: ['dc-test'] });
    assert.equal(bind.isError, false);
    const denied = await dispatch('memory_ontology', { session_id, pool_id: 'plain-test' });
    assert.ok(denied.isError && /outside session scope/.test(denied.error.message));
  }

  const { ontology, definition, revision } = await call('memory_ontology');
  assert.ok(ontology.available && ontology.id === 'computing-center');
  assert.equal(definition.types.Server.extends, 'Equipment');
  assert.deepEqual(definition.properties.ratedPower.units, { W: 1, kW: 1000 });
  assert.deepEqual(definition.relations.installedIn, { domain: 'Server', range: 'Rack' });
  const id = 'server-1';
  const read = () => call('memory_read', { id });
  const before = await read();
  assert.equal(before.revision, revision);
  assert.equal(before.ontology.digest, ontology.digest);
  assert.equal(before.node.semantics.type, 'Server');
  const { title, summary, body } = before.node;
  const edit = { id, title, summary, body, expected_revision: revision };
  const semantics = (value, unit) => ({ type: 'Server', properties: { ratedPower: { value, unit } } });
  const invalid = await reject('memory_edit', { ...edit, semantics: semantics(7, 'kWh') }, 'UNIT_DIMENSION_MISMATCH');
  assert.match(invalid.path, /ratedPower\/unit$/);
  assert.equal(invalid.actual, 'kWh');
  assert.equal(invalid.ontology.digest, ontology.digest);
  const after = await read();
  assert.deepEqual(after, before);
  // Exercise the existing calculator with only explicit, known inputs.
  const parameters = {serverCount:1,otherItLoadKw:0,pue:1,operatingHours:1,designCapacityFactor:1};
  if (before.node.ratedPowerW !== null) parameters.wholeServerPowerKw=before.node.ratedPowerW/1000;
  const calc=await dispatch('memory_estimate',parameters);
  assert.equal(calc.isError,false);
  const estimate=JSON.parse(calc.value);
  assert.deepEqual(estimate.missing,before.node.ratedPowerW===null?['wholeServerPowerKw']:[]);
  const report = {
    estimate,
    read: { ...scope, id, revision, ontology, semantics: before.node.semantics, ratedPowerW: before.node.ratedPowerW },
    rejected: invalid, unchangedRevision: after.revision
  };
  if (!exercise) return report;

  // The test-only write scenario runs solely on a fresh fixture in mkdtemp.
  await reject('memory_edit', { ...edit, semantics: semantics('7', 'kW') }, 'INVALID_VALUE');
  await reject('memory_edit', { ...edit, semantics: { type: 'Server', properties: { typo: 7 } } }, 'UNKNOWN_FIELD');
  await reject('memory_link', { from: 'rack-1', to: id, type: 'installedIn', expected_revision: revision }, 'RELATION_ENDPOINT');
  const feedback = { target: id, title, summary, body, applicability: 'all', evidence: 'synthetic', expected_revision: revision };
  await reject('memory_feedback', { ...feedback, semantics: semantics(0, 'W') }, 'INVALID_VALUE');
  const created = await call('memory_create', {
    kind: 'fact', title, summary, body, status: 'active', semantics: semantics(7000, 'W'), expected_revision: revision
  });
  const linked = await call('memory_link', {
    from: created.value.id, to: 'rack-1', type: 'installedIn', expected_revision: created.revision
  });
  const edited = await call('memory_edit', { ...edit, expected_revision: linked.revision, semantics: semantics(7, 'kW') });
  await reject('memory_edit', edit, 'STALE_REVISION');
  const legacy = await call('memory_edit', { ...edit, expected_revision: edited.revision, body: 'Old client edited text only' });
  const a = await read();
  const b = await call('memory_read', { id: created.value.id });
  assert.equal(a.revision, legacy.revision);
  assert.deepEqual(a.node.semantics, semantics(7, 'kW'));
  assert.deepEqual(b.node.semantics, semantics(7000, 'W'));
  assert.equal(a.node.ratedPowerW, 7000);
  assert.equal(b.node.ratedPowerW, 7000);
  return { ...report, finalRevision: legacy.revision };
}

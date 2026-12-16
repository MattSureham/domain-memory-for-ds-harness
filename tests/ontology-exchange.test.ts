import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MemoryCore } from '../src/core.ts';
import { computingCenter } from '../src/ontology.ts';
import { exportMarkdown, parseMarkdown } from '../src/markdown.ts';
import { exportGraph, importGraph } from '../src/transfer.ts';

function state(db: MemoryCore) {
  return JSON.stringify({ graph: db.snapshot(), history: db.db.prepare('SELECT * FROM history ORDER BY revision').all() });
}

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'ontology-exchange-'));
  const db = new MemoryCore(join(root, 'dc-test.sqlite'));
  db.enableOntology(0, computingCenter.digest);
  for (const [id, type] of [['server-1', 'Server'], ['rack-1', 'Rack']]) {
    db.put({ id, kind: 'fact', title: id, summary: id, body: id,
      semantics: { type, properties: {} } }, db.revision());
  }
  db.link({ from: 'server-1', to: 'rack-1', type: 'installedIn' }, db.revision());
  return {
    db, root,
    close() {
      db.close();
      rmSync(root, { recursive: true, force: true });
    }
  };
}

test('Markdown v2 round-trips binding, graph and typed values; Source and ordinary edits use the same rules', () => {
  const f = fixture();
  const db = f.db;
  try {
    const original = state(db);
    const markdown = exportMarkdown('dc-test', db.snapshot());
    const doc = parseMarkdown(markdown);
    assert.equal(doc.version, 2);
    assert.deepEqual(doc.ontology, db.ontology());
    assert.equal(db.applyBatch(doc, false).revision, doc.revision);
    assert.equal(state(db), original);
    const server = doc.nodes.find((n: any) => n.id === 'server-1');
    server.body = 'Original wording: 7 kWh.\r\n~~~\n保持原始正文';
    server.semantics.properties.ratedPower = { value: 7, unit: 'kW' };
    const change = parseMarkdown(exportMarkdown('dc-test', doc));
    const diff = db.batchPreview(change);
    assert.deepEqual(diff.updated, ['server-1']);
    assert.ok(diff.changes[0].fields.semantics);
    db.applyBatch(change, false);
    assert.equal(db.get(server.id).ratedPowerW, 7000);
    assert.equal(db.get(server.id).body, server.body);
    const bound = exportMarkdown('dc-test', db.snapshot());
    const single = exportMarkdown('dc-test', db.snapshot(), server.id);
    assert.match(single, /"scope":"node"/);
    assert.match(single, /"ratedPower":/);
    assert.ok(single.includes(doc.ontology.digest));
    assert.throws(() => parseMarkdown(single), /metadata/);
    const textEdit = parseMarkdown(bound.replace('Original wording:', 'Reported typo:'));
    db.applyBatch(textEdit, false);
    assert.deepEqual(db.get(server.id).semantics, server.semantics);
    assert.equal(db.get(server.id).body, server.body.replace('Original wording:', 'Reported typo:'));

    const beforeInvalid = state(db);
    const current = exportMarkdown('dc-test', db.snapshot());
    const invalid = parseMarkdown(current.replace('"unit":"kW"', '"unit":"kWh"'));
    invalid.nodes[0].title = 'must not commit';
    assert.throws(() => db.batchPreview(invalid), { code: 'UNIT_DIMENSION_MISMATCH' });
    assert.throws(() => db.applyBatch(invalid, true), { code: 'UNIT_DIMENSION_MISMATCH' });
    const mismatch = parseMarkdown(current);
    mismatch.ontology.generation++;
    assert.throws(() => db.applyBatch(mismatch, true), { code: 'BINDING_MISMATCH' });
    const badDigest = parseMarkdown(current);
    badDigest.ontology.digest += '00';
    assert.throws(() => db.applyBatch(badDigest, true), { code: 'BINDING_MISMATCH' });
    const old = parseMarkdown(current);
    old.version = 1;
    delete old.ontology;
    old.nodes.forEach((n: any) => delete n.semantics);
    assert.throws(() => db.applyBatch(old, true), { code: 'BINDING_MISMATCH' });
    assert.throws(() => parseMarkdown(current.replace('"version":2', '"version":1')), { code: 'UNSUPPORTED_EXCHANGE' });
    assert.throws(() => parseMarkdown(current.replace('"unit":"kW"', '"unit":"kWh","un\\u0069t":"kW"')), /duplicate key/);
    assert.throws(() => parseMarkdown(current.replace('"semantics":', '"domainType":"Server","semantics":')), { code: 'UNSUPPORTED_EXCHANGE' });
    assert.equal(state(db), beforeInvalid);
  } finally { f.close(); }
});

test('legacy restore checks core endpoint rules in the transaction and refuses incompatible metadata', () => {
  const f = fixture();
  const unbound = new MemoryCore(':memory:');
  const empty = new MemoryCore(':memory:');
  try {
    for (const id of ['first', 'second']) {
      unbound.put({ id, kind: 'fact', title: id, summary: id, body: '{"unit":"kWh"}' }, unbound.revision());
    }
    unbound.link({ from: 'first', to: 'second', type: 'related_to' }, unbound.revision());
    const legacy = exportMarkdown('plain', unbound.snapshot());
    assert.equal(parseMarkdown(legacy).version, 1);
    assert.throws(() => parseMarkdown(legacy.replace('"kind":', '"semantics":{},"kind":')), { code: 'UNSUPPORTED_EXCHANGE' });
    const folder = join(f.root, 'json');
    exportGraph(unbound, folder);
    const manifest = join(folder, 'manifest.json');
    const raw = readFileSync(manifest, 'utf8');
    const original = state(f.db);
    assert.throws(() => importGraph(f.db, folder), { code: 'UNSUPPORTED_EXCHANGE' });
    const refused = join(f.root, 'managed');
    assert.throws(() => exportGraph(f.db, refused), { code: 'UNSUPPORTED_EXCHANGE' });
    assert.equal(existsSync(refused), false);
    assert.equal(state(f.db), original);

    const blank = state(empty);
    for (const change of [
      (m: any) => { m.ontology = f.db.ontology(); },
      (m: any) => { m.nodes[0].semantics = { type: 'Server', properties: {} }; },
      (m: any) => { m.edges[0].properties = {}; },
      (m: any) => { m.edges[0].type = 'installedIn'; },
      (m: any) => { m.version = 2; }
    ]) {
      const invalid = JSON.parse(raw);
      change(invalid);
      writeFileSync(manifest, JSON.stringify(invalid));
      assert.throws(() => importGraph(empty, folder), { code: 'UNSUPPORTED_EXCHANGE' });
      assert.equal(state(empty), blank);
    }
    writeFileSync(manifest, raw.replace('"type": "related_to"', '"type": "corrected_by"'));
    assert.throws(() => importGraph(empty, folder), { code: 'RELATION_ENDPOINT' });
    assert.equal(state(empty), blank);
    writeFileSync(manifest, raw);
    importGraph(empty, folder);
    assert.equal(state(empty), state(unbound));
  } finally {
    empty.close();
    unbound.close();
    f.close();
  }
});

test('export sees one WAL snapshot even when another connection enables the ontology', () => {
  const root = mkdtempSync(join(tmpdir(), 'ontology-export-snapshot-'));
  const path = join(root, 'pool.sqlite');
  const reader = new MemoryCore(path);
  const writer = new MemoryCore(path);
  try {
    writer.put({ id: 's', kind: 'fact', title: 'before', summary: 'summary', body: 'before' }, 0);
    const folder = join(root, 'legacy-export');
    reader.withSnapshot(() => {
      assert.equal(reader.revision(), 1);
      writer.enableOntology(1, computingCenter.digest);
      writer.put({ ...writer.get('s'), title: 'after', semantics: { type: 'Server', properties: {} } }, 2);
      exportGraph(reader, folder);
      const document = parseMarkdown(exportMarkdown('p', reader.snapshot()));
      assert.equal(document.version, 1);
      assert.equal(document.revision, 1);
      assert.equal(document.nodes[0].title, 'before');
    });
    const legacy = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8'));
    assert.equal(legacy.history.length, 1);
    assert.equal(legacy.revision, 1);
    assert.equal(legacy.nodes[0].title, 'before');
    const bound = parseMarkdown(exportMarkdown('p', reader.snapshot()));
    assert.equal(bound.version, 2);
    assert.equal(bound.revision, 3);
    assert.equal(bound.ontology.generation, 2);
    assert.equal(bound.nodes[0].semantics.type, 'Server');
    assert.throws(() => exportGraph(reader, join(root, 'blocked')), { code: 'UNSUPPORTED_EXCHANGE' });
    const missing = new MemoryCore(path, { readOnly: true, definitionFile: join(root, 'missing.json') });
    try {
      assert.throws(() => exportMarkdown('p', missing.snapshot()), { code: 'ONTOLOGY_UNAVAILABLE' });
      assert.throws(() => exportGraph(missing, join(root, 'unavailable')), { code: 'ONTOLOGY_UNAVAILABLE' });
    } finally { missing.close(); }
  } finally {
    writer.close();
    reader.close();
    rmSync(root, { recursive: true, force: true });
  }
});

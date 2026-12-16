import { mkdirSync, writeFileSync, readFileSync, lstatSync, realpathSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { MemoryCore } from './core.ts';
import { exchangeFields, parseExchangeJson } from './markdown.ts';
import { OntologyError } from './ontology.ts';
const kinds=new Set(['topic','skill','fact','episode','correction','evidence']);
const relations=new Set(['contains','depends_on','corrected_by','derived_from','supported_by','supersedes','contradicts','related_to']);
const statuses=new Set(['draft','pending','active','rejected','superseded']);
function safeId(id:unknown):id is string{return typeof id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(id)}
function text(x:unknown,max:number):x is string{return typeof x==='string'&&Buffer.byteLength(x)<=max&&x.trim().length>0}
function readSafe(root:string,relative:string){const p=join(root,relative),base=realpathSync(root);for(const part of [join(root,'payloads'),join(root,'payloads',relative.split('/')[1]),p])if(lstatSync(part).isSymbolicLink())throw Error('symlink in export');if(!realpathSync(p).startsWith(base+sep))throw Error('payload outside export');return readFileSync(p,'utf8')}

// The legacy payload directory has no binding or semantic rows. Only use it for
// unbound Pools. Check inside the source snapshot or destination write lock.
function requireUnbound(db: MemoryCore) {
  const ontology = db.ontology();
  if (!ontology) return;
  if (!ontology.available) {
    throw new OntologyError('ONTOLOGY_UNAVAILABLE', '/ontology', 'available definition', ontology.id, ontology);
  }
  throw new OntologyError('UNSUPPORTED_EXCHANGE', '/ontology', 'unbound Pool for JSON v1', ontology.id, ontology);
}

export function exportGraph(db: MemoryCore, destination: string) {
  const { nodes, manifest } = db.withSnapshot(() => {
    requireUnbound(db);
    const { revision, nodes, edges } = db.snapshot();
    const metadata = nodes.map(({ body, ...n }: any) => {
      if (!safeId(n.id)) throw Error('invalid stored id');
      if ('semantics' in n) {
        throw new OntologyError('UNSUPPORTED_EXCHANGE', '/nodes/' + n.id, 'untyped node', 'semantics', null);
      }
      return { ...n, payload: `payloads/${n.id}/${n.kind === 'skill' ? 'SKILL.md' : 'content.md'}` };
    });
    const history = db.db.prepare('SELECT * FROM history ORDER BY revision').all();
    return { nodes, manifest: { format: 'domain-memory-export', version: 1, revision, nodes: metadata, edges, history } };
  });

  mkdirSync(destination);
  mkdirSync(join(destination, 'payloads'));
  for (const n of nodes as any[]) {
    const dir = join(destination, 'payloads', n.id);
    mkdirSync(dir);
    writeFileSync(join(dir, n.kind === 'skill' ? 'SKILL.md' : 'content.md'), n.body, 'utf8');
  }
  writeFileSync(join(destination, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return { nodes: nodes.length, revision: manifest.revision };
}

export function importGraph(db: MemoryCore, source: string) {
  const root = resolve(source);
  if (lstatSync(root).isSymbolicLink() || lstatSync(join(root, 'manifest.json')).isSymbolicLink()) {
    throw Error('symlink in export');
  }
  const raw = readFileSync(join(root, 'manifest.json'), 'utf8');
  if (Buffer.byteLength(raw) > 16 * 1024 * 1024) throw Error('manifest too large');
  const m = parseExchangeJson(raw, 'manifest');
  exchangeFields(m, ['format', 'version', 'revision', 'nodes', 'edges', 'history'], '');
  if (m.format !== 'domain-memory-export' || m.version !== 1) {
    throw new OntologyError('UNSUPPORTED_EXCHANGE', '/version', 'domain-memory-export v1', m.version, null);
  }
  if (!Array.isArray(m.nodes) || !Array.isArray(m.edges) || !Array.isArray(m.history) ||
      !Number.isSafeInteger(m.revision) || m.revision < 0 || m.nodes.length > 100000 || m.edges.length > 500000) {
    throw Error('invalid manifest');
  }
  const ids = new Set<string>();
  const rows = m.nodes.map((n: any, index: number) => {
    exchangeFields(n, ['id', 'kind', 'title', 'summary', 'status', 'applicability', 'revision', 'payload'], '/nodes/' + index);
    if (!safeId(n.id) || ids.has(n.id) || !kinds.has(n.kind) || !statuses.has(n.status) ||
        !text(n.title, 512) || !text(n.summary, 4096) || typeof n.applicability !== 'string' ||
        Buffer.byteLength(n.applicability) > 4096 || !Number.isSafeInteger(n.revision) ||
        n.revision < 1 || n.revision > m.revision) throw Error('invalid node');
    ids.add(n.id);
    const expected = `payloads/${n.id}/${n.kind === 'skill' ? 'SKILL.md' : 'content.md'}`;
    if (n.payload !== expected) throw Error('invalid payload path');
    const body = readSafe(root, expected);
    if (!text(body, 32768)) throw Error('invalid payload');
    return { ...n, body };
  });
  for (const [index, e] of m.edges.entries()) {
    exchangeFields(e, ['source', 'target', 'type'], '/edges/' + index);
    if (e.type === 'installedIn') {
      throw new OntologyError('UNSUPPORTED_EXCHANGE', '/edges/' + index + '/type', 'legacy relation', e.type, null);
    }
    if (!ids.has(e.source) || !ids.has(e.target) || !relations.has(e.type)) throw Error('invalid edge');
  }
  if (m.history.length !== m.revision) throw Error('invalid history');
  for (const [i, h] of m.history.entries()) {
    exchangeFields(h, ['revision', 'time', 'action', 'data'], '/history/' + i);
    if (h.revision !== i + 1 || !text(h.time, 128) || !text(h.action, 128) || typeof h.data !== 'string') {
      throw Error('invalid history');
    }
  }

  db.db.exec('BEGIN IMMEDIATE');
  try {
    requireUnbound(db);
    if (db.revision() !== 0 || db.db.prepare('SELECT 1 FROM nodes LIMIT 1').get()) throw Error('destination not empty');
    const ni = db.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?)');
    for (const n of rows) ni.run(n.id, n.kind, n.title, n.summary, n.body, n.status, n.applicability, n.revision);
    const ei = db.db.prepare('INSERT INTO edges VALUES (?,?,?)');
    for (const e of m.edges) ei.run(e.source, e.target, e.type);
    const cycle = db.db.prepare(`WITH RECURSIVE walk(origin,id) AS (
      SELECT source,target FROM edges WHERE type='contains' UNION
      SELECT w.origin,e.target FROM walk w JOIN edges e ON e.source=w.id WHERE e.type='contains'
    ) SELECT 1 FROM walk WHERE origin=id LIMIT 1`).get();
    if (cycle) throw Error('navigation cycle');
    db.assertValidGraph();
    const hi = db.db.prepare('INSERT INTO history VALUES (?,?,?,?)');
    for (const h of m.history) hi.run(h.revision, h.time, h.action, h.data);
    db.db.prepare("UPDATE meta SET value=? WHERE key='revision'").run(m.revision);
    db.db.exec('COMMIT');
    return { nodes: rows.length, revision: m.revision };
  } catch (e) {
    db.db.exec('ROLLBACK');
    throw e;
  }
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){const [mode,dbPath,folder]=process.argv.slice(2);if(!dbPath||!folder||!['export','import'].includes(mode))throw Error('usage: node src/transfer.ts export|import DATABASE DIRECTORY');const db=new MemoryCore(resolve(dbPath));try{console.log(JSON.stringify(mode==='export'?exportGraph(db,resolve(folder)):importGraph(db,resolve(folder))))}finally{db.close()}}

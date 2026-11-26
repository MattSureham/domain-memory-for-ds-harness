import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';

type Kind = 'topic' | 'skill' | 'fact' | 'episode' | 'correction' | 'evidence';
export type NodeInput = { id?: string; kind: Kind; title: string; summary: string; body: string; status?: 'draft'|'pending'|'active'|'rejected'|'superseded'; applicability?: string };
type Edge = { from: string; to: string; type: string };
const kinds = new Set(['topic','skill','fact','episode','correction','evidence']);
const relations = new Set(['contains','depends_on','corrected_by','derived_from','supported_by','supersedes','contradicts','related_to']);
const statuses = new Set(['draft','pending','active','rejected','superseded']);
function required(s: unknown, name: string, max = 32768): asserts s is string { if (typeof s !== 'string' || !s.trim() || Buffer.byteLength(s) > max) throw new Error(`invalid ${name}`); }
function identifier(s: unknown): asserts s is string { if (typeof s !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(s)) throw new Error('invalid id'); }
export class MemoryCore {
  db: DatabaseSync;
  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value INTEGER NOT NULL);
      INSERT OR IGNORE INTO meta VALUES ('revision',0);
      CREATE TABLE IF NOT EXISTS nodes (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL, applicability TEXT NOT NULL, revision INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS edges (source TEXT NOT NULL REFERENCES nodes(id), target TEXT NOT NULL REFERENCES nodes(id), type TEXT NOT NULL, PRIMARY KEY(source,target,type));
      CREATE TABLE IF NOT EXISTS history (revision INTEGER PRIMARY KEY, time TEXT NOT NULL, action TEXT NOT NULL, data TEXT NOT NULL);`);
  }
  close() { this.db.close(); }
  revision(): number { return Number((this.db.prepare("SELECT value FROM meta WHERE key='revision'").get() as {value:number}).value); }
  private transact<T>(expected: number, action: string, fn: (revision:number)=>T) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      if (!Number.isSafeInteger(expected) || expected !== this.revision()) throw new Error('stale revision');
      const revision = expected + 1; const value = fn(revision);
      this.db.prepare("UPDATE meta SET value=? WHERE key='revision'").run(revision);
      this.db.prepare('INSERT INTO history VALUES (?,?,?,?)').run(revision, new Date().toISOString(), action, JSON.stringify(value));
      this.db.exec('COMMIT'); return {revision, value};
    } catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }
  put(input: NodeInput, expected: number) {
    identifier(input.id ?? 'new'); required(input.title, 'title', 512); required(input.summary, 'summary', 4096); required(input.body, 'body');
    if (!kinds.has(input.kind)) throw new Error('invalid kind');
    const id=input.id ?? randomUUID(); const existing=this.get(id);
    const status=input.status ?? (input.kind==='correction' ? 'pending' : 'draft');
    if (!statuses.has(status)) throw new Error('invalid status');
    // No caller may assert human approval while authentication is unresolved.
    if ((input.kind==='correction' && status==='active') || existing?.status==='active' || (existing && existing.kind!==input.kind)) throw new Error('human approval unavailable');
    if (input.kind==='correction') required(input.applicability, 'applicability', 4096);
    return this.transact(expected,'put', rev => {
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET kind=excluded.kind,title=excluded.title,summary=excluded.summary,body=excluded.body,status=excluded.status,applicability=excluded.applicability,revision=excluded.revision').run(id,input.kind,input.title,input.summary,input.body,status,input.applicability ?? '',rev);
      return {id,revision:rev,before:existing ?? null,after:{id,kind:input.kind,title:input.title,summary:input.summary,body:input.body,status,applicability:input.applicability ?? "",revision:rev}};
    });
  }
  submitCorrection(target: string, input: { title:string; summary:string; body:string; applicability:string; evidence:string }, expected:number) {
    identifier(target); required(input.title,'title',512); required(input.summary,'summary',4096); required(input.body,'body'); required(input.applicability,'applicability',4096); required(input.evidence,'evidence',4096);
    return this.transact(expected,'feedback', rev => {
      if (!this.get(target)) throw new Error('target not found');
      const id=randomUUID();
      const body=JSON.stringify({ guidance:input.body, evidence:input.evidence });
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?)').run(id,'correction',input.title,input.summary,body,'pending',input.applicability,rev);
      this.db.prepare('INSERT INTO edges VALUES (?,?,?)').run(target,id,'corrected_by');
      return {id, target, status:'pending', actor:'model-origin-unverified', observation:{title:input.title,summary:input.summary,body:input.body,applicability:input.applicability,evidence:input.evidence}};
    });
  }
  link(edge: Edge, expected: number) {
    identifier(edge.from); identifier(edge.to); if (!relations.has(edge.type)) throw new Error('invalid relation');
    return this.transact(expected,'link', () => {
      if (edge.type==='contains') {
        const cycle=this.db.prepare(`WITH RECURSIVE children(id) AS (SELECT target FROM edges WHERE source=? AND type='contains' UNION SELECT e.target FROM edges e JOIN children c ON e.source=c.id WHERE e.type='contains') SELECT id FROM children WHERE id=? LIMIT 1`).get(edge.to, edge.from);
        if (edge.from===edge.to || cycle) throw new Error('navigation cycle');
      }
      this.db.prepare('INSERT INTO edges VALUES (?,?,?)').run(edge.from,edge.to,edge.type); return edge;
    });
  }
  get(id:string): any { identifier(id); return this.db.prepare('SELECT * FROM nodes WHERE id=?').get(id); }
  list(limit=20) { if(!Number.isInteger(limit)||limit<1||limit>20) throw new Error('invalid limit'); return this.db.prepare('SELECT id,kind,title,summary,status,revision FROM nodes ORDER BY id LIMIT ?').all(limit); }
  private page(rows: any[], limit:number, offset:number) {
    const items:any[]=[];
    for (const row of rows.slice(0,limit)) { if (Buffer.byteLength(JSON.stringify([...items,row]))>15000) break; items.push(row); }
    if (!items.length && rows.length) throw new Error('metadata item exceeds response budget');
    const truncated=rows.length>items.length;
    return {items,truncated,nextOffset:truncated ? offset+items.length : null};
  }
  search(query:string, limit=20, scope?:string, offset=0) {
    required(query,'query',512); if(!Number.isInteger(limit)||limit<1||limit>20||!Number.isSafeInteger(offset)||offset<0) throw new Error('invalid limit or offset');
    const pattern='%'+query.replace(/[\\%_]/g,'\\$&')+'%'; let rows;
    if (scope) { identifier(scope); const count=this.db.prepare('SELECT (SELECT count(*) FROM nodes) AS nodes,(SELECT count(*) FROM edges) AS edges').get() as {nodes:number;edges:number}; if(count.nodes>2000||count.edges>5000) throw new Error('scoped traversal budget exceeded; use global search'); rows=this.db.prepare(`WITH RECURSIVE descendants(id) AS (SELECT ? UNION SELECT e.target FROM edges e JOIN descendants d ON e.source=d.id WHERE e.type='contains') SELECT n.id,n.kind,n.title,n.summary,n.status,n.revision FROM nodes n JOIN descendants d ON n.id=d.id WHERE (n.title LIKE ? ESCAPE '\\' OR n.summary LIKE ? ESCAPE '\\') ORDER BY n.id LIMIT ? OFFSET ?`).all(scope,pattern,pattern,limit+1,offset); }
    else rows=this.db.prepare("SELECT id,kind,title,summary,status,revision FROM nodes WHERE title LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\' ORDER BY id LIMIT ? OFFSET ?").all(pattern,pattern,limit+1,offset);
    return this.page(rows,limit,offset);
  }
  expand(id:string, limit=20, offset=0) { identifier(id); if(!Number.isInteger(limit)||limit<1||limit>20||!Number.isSafeInteger(offset)||offset<0) throw new Error('invalid limit or offset'); const rows=this.db.prepare("SELECT n.id,n.kind,n.title,n.summary,n.status,n.revision FROM edges e JOIN nodes n ON n.id=e.target WHERE e.source=? AND e.type='contains' ORDER BY n.id LIMIT ? OFFSET ?").all(id,limit+1,offset); return this.page(rows,limit,offset); }
  read(id:string) {
    const node=this.get(id); if (!node) throw new Error('not found');
    if (node.kind==='correction') throw new Error('correction guidance unavailable until applicability is verified');
    // Mandatory graph resolution is not yet proven bounded or safe for inactive corrections.
    // Do not expose skill bodies as ready-to-use guidance until those checks exist.
    if (node.kind==='skill') return {node:{id:node.id,kind:node.kind,title:node.title,summary:node.summary,revision:node.revision},dependencies:[],corrections:[],complete:false,reason:'mandatory context resolution unavailable'};
    const result={node,dependencies:[],corrections:[],complete:true};
    if(Buffer.byteLength(JSON.stringify(result))>32768) throw new Error('mandatory context exceeds budget');
    return result;
  }
}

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
      CREATE TABLE IF NOT EXISTS history (revision INTEGER PRIMARY KEY, time TEXT NOT NULL, action TEXT NOT NULL, data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS retrieval_trace (id INTEGER PRIMARY KEY, time TEXT NOT NULL, operation TEXT NOT NULL, scope TEXT, node_ids TEXT NOT NULL, result TEXT NOT NULL);`);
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
    // Trusted local prototype: both UI and agent may change status; node kind stays stable.
    if (existing && existing.kind!==input.kind) throw new Error('cannot change node kind');
    if (input.kind==='correction') required(input.applicability, 'applicability', 4096);
    return this.transact(expected,'put', rev => {
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET kind=excluded.kind,title=excluded.title,summary=excluded.summary,body=excluded.body,status=excluded.status,applicability=excluded.applicability,revision=excluded.revision').run(id,input.kind,input.title,input.summary,input.body,status,input.applicability ?? '',rev);
      return {id,revision:rev,before:existing ?? null,after:{id,kind:input.kind,title:input.title,summary:input.summary,body:input.body,status,applicability:input.applicability ?? "",revision:rev}};
    });
  }
  promoteCopy(node:any, sourcePool:string, evidence:string, expected:number) {
    identifier(sourcePool); identifier(node.id); required(evidence,'evidence',4096);
    return this.transact(expected,'promotion',rev=>{
      const id=randomUUID(), evidenceId=randomUUID();
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?)').run(id,node.kind,node.title,node.summary,node.body,node.kind==='correction'?'pending':node.status,node.applicability,rev);
      const provenance=JSON.stringify({source_pool_id:sourcePool,source_node_id:node.id,source_revision:node.revision,evidence});
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?)').run(evidenceId,'evidence','Promotion source','Source and evidence for promoted knowledge',provenance,'active','',rev);
      this.db.prepare('INSERT INTO edges VALUES (?,?,?)').run(id,evidenceId,'supported_by');
      return {id,evidenceId,source_pool_id:sourcePool,source_node_id:node.id,source_revision:node.revision,evidence};
    });
  }
  submitCorrection(target: string, input: { title:string; summary:string; body:string; applicability:string; evidence:string; error?:string }, expected:number) {
    identifier(target); required(input.title,'title',512); required(input.summary,'summary',4096); required(input.body,'body'); required(input.applicability,'applicability',4096); required(input.evidence,'evidence',4096);
    return this.transact(expected,'feedback', rev => {
      if (!this.get(target)) throw new Error('target not found');
      const id=randomUUID();
      const body=JSON.stringify({ historical_error:input.error ?? '', guidance:input.body, evidence:input.evidence });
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
  unlink(edge: Edge, expected: number) {
    identifier(edge.from);identifier(edge.to);if(!relations.has(edge.type))throw new Error('invalid relation');
    return this.transact(expected,'unlink',()=>{const result=this.db.prepare('DELETE FROM edges WHERE source=? AND target=? AND type=?').run(edge.from,edge.to,edge.type);if(Number(result.changes)!==1)throw new Error('relation not found');return edge;});
  }
  remove(id:string, expected:number) {
    identifier(id);
    return this.transact(expected,'delete',()=>{
      const node=this.get(id); if(!node) throw new Error('not found');
      const edges=this.db.prepare('SELECT source,target,type FROM edges WHERE source=? OR target=?').all(id,id);
      this.db.prepare('DELETE FROM edges WHERE source=? OR target=?').run(id,id);
      this.db.prepare('DELETE FROM nodes WHERE id=?').run(id);
      return {node,edges};
    });
  }
  trace(id:string) {
    if(!this.get(id))throw new Error('not found');
    const edges=this.db.prepare('SELECT source,target,type FROM edges WHERE source=? OR target=? ORDER BY type,source,target LIMIT 101').all(id,id);
    return {id,revision:this.revision(),edges:edges.slice(0,100),truncated:edges.length>100};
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
  /** Local human editor path; caller must authenticate before invoking. */
  editHuman(input: NodeInput, expected: number) {
    identifier(input.id); required(input.title,'title',512); required(input.summary,'summary',4096); required(input.body,'body');
    if (!kinds.has(input.kind)) throw new Error('invalid kind');
    const existing=this.get(input.id); if (!existing) throw new Error('not found');
    const status=input.status ?? existing.status;
    if (!statuses.has(status)) throw new Error('invalid status');
    if (input.kind==='correction') required(input.applicability, 'applicability',4096);
    return this.transact(expected,'human-edit',rev=>{
      this.db.prepare('UPDATE nodes SET kind=?,title=?,summary=?,body=?,status=?,applicability=?,revision=? WHERE id=?').run(input.kind,input.title,input.summary,input.body,status,input.applicability ?? '',rev,input.id!);
      return {actor:'local-human-editor',before:existing,after:this.get(input.id!)};
    });
  }
  graph() {
    const nodes=this.db.prepare('SELECT id,kind,title,summary,status,applicability,revision FROM nodes ORDER BY id LIMIT 1001').all();
    const edges=this.db.prepare('SELECT source,target,type FROM edges ORDER BY source,target,type LIMIT 5001').all();
    return {revision:this.revision(),nodes:nodes.slice(0,1000),edges:edges.slice(0,5000),truncated:nodes.length>1000||edges.length>5000};
  }
  snapshot(inTransaction=false) {
    if(!inTransaction)this.db.exec('BEGIN');
    try {const result={revision:this.revision(),nodes:this.db.prepare('SELECT * FROM nodes ORDER BY id').all(),edges:this.db.prepare('SELECT source,target,type FROM edges ORDER BY source,target,type').all()};if(!inTransaction)this.db.exec('COMMIT');return result;} catch(e){if(!inTransaction)this.db.exec('ROLLBACK');throw e;}
  }
  /** Validates a complete proposed pool before atomically applying its delta. */
  batchPreview(doc:any, inTransaction=false) {
    if(!doc||!Array.isArray(doc.nodes)||!Array.isArray(doc.edges)||doc.nodes.length>10000||doc.edges.length>50000)throw Error('invalid batch');
    if(doc.revision!==this.revision())throw Error('stale revision');
    const before=this.snapshot(inTransaction);if(doc.revision!==before.revision)throw Error('stale revision');const old=new Map((before.nodes as any[]).map(n=>[n.id,n])), ids=new Set<string>();
    for(const n of doc.nodes){if(!n||typeof n!=='object')throw Error('invalid node');identifier(n.id);if(ids.has(n.id))throw Error('duplicate node');ids.add(n.id);required(n.title,'title',512);required(n.summary,'summary',4096);required(n.body,'body');if(!kinds.has(n.kind)||!statuses.has(n.status))throw Error('invalid node type or status');if(typeof n.applicability!=='string'||Buffer.byteLength(n.applicability)>4096)throw Error('invalid applicability');if(n.kind==='correction')required(n.applicability,'applicability',4096);const prior=old.get(n.id);if(!Number.isSafeInteger(n.revision)||(prior?n.revision!==prior.revision:n.revision!==0))throw Error('stale node revision');}
    const edgeKeys=new Set<string>(),children=new Map<string,string[]>();for(const id of ids)children.set(id,[]);
    for(const e of doc.edges){if(!e||typeof e!=='object')throw Error('invalid relation');identifier(e.source);identifier(e.target);if(!ids.has(e.source)||!ids.has(e.target))throw Error('missing relation target');if(!relations.has(e.type))throw Error('invalid relation');const k=JSON.stringify([e.source,e.target,e.type]);if(edgeKeys.has(k))throw Error('duplicate relation');edgeKeys.add(k);if(e.type==='contains')children.get(e.source)!.push(e.target);}
    const degree=new Map([...ids].map(id=>[id,0]));for(const list of children.values())for(const target of list)degree.set(target,degree.get(target)!+1);const queue=[...ids].filter(id=>degree.get(id)===0);let visited=0;while(queue.length){const id=queue.pop()!;visited++;for(const next of children.get(id)!){degree.set(next,degree.get(next)!-1);if(degree.get(next)===0)queue.push(next)}}if(visited!==ids.size)throw Error('navigation cycle');
    const fields=['kind','title','summary','body','status','applicability'];const added=doc.nodes.filter((n:any)=>!old.has(n.id)).map((n:any)=>n.id);const updated=doc.nodes.filter((n:any)=>old.has(n.id)&&fields.some(k=>n[k]!==old.get(n.id)[k])).map((n:any)=>n.id);const deleted=(before.nodes as any[]).filter(n=>!ids.has(n.id)).map(n=>n.id);const oldEdges=new Set((before.edges as any[]).map(e=>JSON.stringify([e.source,e.target,e.type])));const linksAdded=[...edgeKeys].filter(k=>!oldEdges.has(k)).map(k=>JSON.parse(k));const linksRemoved=[...oldEdges].filter(k=>!edgeKeys.has(k)).map(k=>JSON.parse(k));const changes=updated.map((id:string)=>{const n=doc.nodes.find((x:any)=>x.id===id),prior=old.get(id);return {id,fields:Object.fromEntries(fields.filter(k=>n[k]!==prior[k]).map(k=>[k,{before:prior[k],after:n[k]}]))}});return {added,updated,deleted,linksAdded,linksRemoved,changes};
  }
  applyBatch(doc:any, allowDelete:boolean) {
    const preview=this.batchPreview(doc);if((preview.deleted.length||preview.linksRemoved.length)&&allowDelete!==true)throw Error('deletion confirmation required');if(!preview.added.length&&!preview.updated.length&&!preview.deleted.length&&!preview.linksAdded.length&&!preview.linksRemoved.length)return {revision:this.revision(),value:{...preview,unchanged:true}};
    return this.transact(doc.revision,'batch-edit',rev=>{const checked=this.batchPreview(doc,true);const before=this.snapshot(true);const changed=new Set([...checked.added,...checked.updated]);for(const e of checked.linksRemoved)this.db.prepare('DELETE FROM edges WHERE source=? AND target=? AND type=?').run(...e);for(const id of checked.deleted)this.db.prepare('DELETE FROM nodes WHERE id=?').run(id);for(const n of doc.nodes)if(changed.has(n.id))this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET kind=excluded.kind,title=excluded.title,summary=excluded.summary,body=excluded.body,status=excluded.status,applicability=excluded.applicability,revision=excluded.revision').run(n.id,n.kind,n.title,n.summary,n.body,n.status,n.applicability,rev);for(const e of checked.linksAdded)this.db.prepare('INSERT INTO edges VALUES (?,?,?)').run(...e);return {actor:'local-human-editor',diff:checked,before,after:{...this.snapshot(true),revision:rev}};});
  }
  read(id:string, context?:string) {
    const node=this.get(id); if (!node) throw new Error('not found');
    if(context!==undefined && (typeof context!=='string'||Buffer.byteLength(context)>4096)) throw new Error('invalid context');
    if (node.kind==='correction' && node.status!=='active') throw new Error('correction guidance unavailable until approved');
    if(node.kind==='correction') { let instruction=String(node.body);try{const parsed=JSON.parse(instruction);if(parsed && typeof parsed.guidance==='string')instruction=parsed.guidance;}catch{} const result={node:{...node,body:instruction,instruction},dependencies:[],corrections:[],complete:true,unresolved:[]};if(Buffer.byteLength(JSON.stringify(result))>32768)return {node:{id:node.id,kind:node.kind,title:node.title,revision:node.revision},dependencies:[],corrections:[],complete:false,unresolved:['mandatory context exceeds budget']};return result; }
    const dependencies:any[]=[]; const corrections:any[]=[]; const unresolved:string[]=[];
    const visited=new Set<string>(); const queue=[id]; let edgesSeen=0;
    while(queue.length){
      const current=queue.shift()!; if(visited.has(current)) continue; visited.add(current);
      if(visited.size>500){unresolved.push('traversal budget exceeded');break;}
      const links=this.db.prepare("SELECT e.type,n.* FROM edges e JOIN nodes n ON n.id=e.target WHERE e.source=? AND e.type IN ('depends_on','corrected_by','contradicts') ORDER BY e.type,n.id LIMIT 501").all(current) as any[];
      const reverseConflicts=this.db.prepare("SELECT n.id FROM edges e JOIN nodes n ON n.id=e.source WHERE e.target=? AND e.type='contradicts' AND n.status='active' LIMIT 501").all(current);
      if(reverseConflicts.length)unresolved.push('incoming contradictory guidance for '+current);
      edgesSeen+=reverseConflicts.length;
      edgesSeen+=links.length; if(edgesSeen>500){unresolved.push('relationship budget exceeded');break;}
      for(const linked of links){
        if(linked.type==='contradicts' && linked.status==='active'){unresolved.push('conflicting active guidance: '+linked.id);continue;}
        if(linked.kind==='correction'){
          if(linked.status!=='active') continue;
          const applicability=String(linked.applicability).trim();
          if(applicability.toLowerCase()!=='all' && applicability!=='全部'){
            if(!context){unresolved.push('applicability requires context: '+linked.id);continue;}
            if(!context.toLocaleLowerCase().includes(applicability.toLocaleLowerCase())){unresolved.push('applicability unresolved: '+linked.id);continue;}
          }
          let instruction=String(linked.body);
          try { const parsed=JSON.parse(instruction); if(parsed && typeof parsed.guidance==='string') instruction=parsed.guidance; } catch { /* Plain text is current guidance. */ }
          if(!corrections.some(x=>x.id===linked.id)) corrections.push({id:linked.id,title:linked.title,body:instruction,instruction,applicability:linked.applicability,revision:linked.revision});
        } else if(linked.type==='depends_on') {if(!dependencies.some(x=>x.id===linked.id)) dependencies.push(linked);queue.push(linked.id);}
      }
    }
    const result={node,dependencies,corrections,complete:unresolved.length===0,unresolved};
    if(Buffer.byteLength(JSON.stringify(result))>32768) return {node:{id:node.id,kind:node.kind,title:node.title,revision:node.revision},dependencies:[],corrections:[],complete:false,unresolved:['mandatory context exceeds budget']};
    if(unresolved.length && node.kind==='skill') return {...result,node:{id:node.id,kind:node.kind,title:node.title,summary:node.summary,revision:node.revision}};
    return result;
  }
}

import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { computingCenter, resolveRelease, installBinding, readBinding, graphViolations,
  checkReplacement, validateSemantics, OntologyError, validationError } from './ontology.ts';
import type { Rules, Semantics, Binding } from './ontology.ts';

type Kind = 'topic' | 'skill' | 'fact' | 'episode' | 'correction' | 'evidence';
export type NodeInput = { id?: string; kind: Kind; title: string; summary: string; body: string; status?: 'draft'|'pending'|'active'|'rejected'|'superseded'; applicability?: string; semantics?: Semantics };
type Edge = { from: string; to: string; type: string };
const kinds = new Set(['topic','skill','fact','episode','correction','evidence']);
const relations = new Set(['contains','depends_on','corrected_by','derived_from','supported_by','supersedes','contradicts','related_to','installedIn']);
const statuses = new Set(['draft','pending','active','rejected','superseded']);
function required(s: unknown, name: string, max = 32768): asserts s is string { if (typeof s !== 'string' || !s.trim() || Buffer.byteLength(s) > max) throw new Error(`invalid ${name}`); }
function identifier(s: unknown): asserts s is string { if (typeof s !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(s)) throw new Error('invalid id'); }
export class MemoryCore {
  db: DatabaseSync;
  private definitionFile?: string;
  constructor(path: string, options: {readOnly?:boolean; definitionFile?:string} = {}) {
    this.definitionFile = options.definitionFile;
    this.db = new DatabaseSync(path,{readOnly:!!options.readOnly});
    if (options.readOnly) return;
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
  /** Nested reads join the caller's SQLite snapshot, including a pending mutation. */
  withSnapshot<T>(read:()=>T):T {
    if (this.db.isTransaction) return read();
    this.db.exec('BEGIN');
    try { const result=read(); this.db.exec('COMMIT'); return result; }
    catch(e) { this.db.exec('ROLLBACK'); throw e; }
  }
  private rules():Rules {
    const binding = readBinding(this.db);
    return binding && {binding,definition:resolveRelease(binding,this.definitionFile)};
  }
  ontologyInfo() {
    return this.withSnapshot(()=>{
      const revision = this.revision();
      try {
        const rules = this.rules();
        return {revision,ontology:rules ? {...rules.binding,available:true} : null,definition:rules?.definition??null};
      } catch(e) {
        const error = validationError(e);
        if (!error) throw e;
        return {revision,ontology:{...error.ontology,available:false,error},definition:null};
      }
    });
  }
  ontology() { return this.ontologyInfo().ontology; }

  /** Read just the semantic projection and endpoint kinds, never all node bodies. */
  private validationRows(allNodes=false) {
    const typed = readBinding(this.db) ? 'UNION SELECT node_id FROM node_semantics' : '';
    const nodes = this.db.prepare(allNodes ? 'SELECT id,kind FROM nodes' :
      `WITH checked AS (SELECT source,target FROM edges WHERE type IN ('installedIn','corrected_by','supported_by'))
       SELECT id,kind FROM nodes WHERE id IN (
         SELECT source FROM checked UNION SELECT target FROM checked ${typed}
       )`).all() as any[];
    this.attachSemantics(nodes);
    const edges = this.db.prepare("SELECT source,target,type FROM edges WHERE type IN ('installedIn','corrected_by','supported_by')").all();
    return {nodes,edges};
  }
  private attachSemantics(nodes:any[]) {
    // Allow Studio to inspect original values with a damaged binding. Writes,
    // Harness reads and exports still require the sealed definition.
    if (!this.db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='node_semantics'").get()) return;
    const byId = new Map(nodes.map(n=>[n.id,n]));
    for (const row of this.db.prepare('SELECT node_id,type,properties FROM node_semantics').iterate()) {
      const node = byId.get(row.node_id);
      if (node) node.semantics={type:row.type,properties:JSON.parse(String(row.properties))};
    }
  }
  assertValidGraph() {
    this.withSnapshot(()=>{
      const rules = this.rules();
      const {nodes,edges} = this.validationRows();
      for (const error of graphViolations(nodes,edges,rules)) throw error;
    });
  }
  preflight() {
    return this.withSnapshot(()=>{
      const revision = this.revision(), active = this.rules();
      const candidate = active ?? {binding:{...computingCenter,generation:revision+1},
        definition:resolveRelease(computingCenter,this.definitionFile)};
      const {nodes,edges} = this.validationRows(true);
      const violations = Array.from(graphViolations(nodes,edges,candidate),validationError);
      return {revision,active:active?.binding??null,candidate:candidate.binding,violations,
        nodes:nodes.length,typed:nodes.filter(n=>n.semantics).length};
    });
  }
  enableOntology(expected:number,digest:string) {
    return this.transact(expected,'ontology-enable',(generation,active)=>{
      if (active) throw new OntologyError('ALREADY_BOUND','/ontology','unbound',active.binding,active.binding);
      if (digest!==computingCenter.digest)
        throw new OntologyError('BINDING_MISMATCH','/ontology/digest',computingCenter.digest,digest,null);
      resolveRelease(computingCenter,this.definitionFile);
      installBinding(this.db,generation);
      return {binding:{...computingCenter,generation}};
    });
  }
  private checkNodeSnapshot(input:any, prior:any, rules:Rules) {
    const binding=rules?.binding??null;
    const current=this.revision();
    if (input.graphRevision!==undefined && input.graphRevision!==current)
      throw new OntologyError('STALE_REVISION','/graphRevision',current,input.graphRevision,binding);
    if (input.revision!==undefined && input.revision!==(prior?.revision??0))
      throw new OntologyError('STALE_REVISION','/nodes/'+input.id+'/revision',prior?.revision??0,input.revision,binding);
    if (input.ontology!==undefined && !isDeepStrictEqual(input.ontology,binding?{...binding,available:true}:null))
      throw new OntologyError('BINDING_MISMATCH','/ontology',binding,input.ontology,binding);
    if (input.ratedPowerW!==undefined && input.ratedPowerW!==prior?.ratedPowerW)
      throw new OntologyError('READ_ONLY_FIELD','/nodes/'+input.id+'/ratedPowerW','edit semantics.properties.ratedPower',input.ratedPowerW,binding);
  }
  private writeSemantics(next:any, prior:any, rules:Rules) {
    const semantics = next.semantics === undefined ? prior?.semantics : next.semantics;
    checkReplacement(prior,{...next,semantics},rules);
    if (next.semantics === undefined) return;
    this.db.prepare(`INSERT INTO node_semantics(node_id,type,properties) VALUES (?,?,?)
      ON CONFLICT(node_id) DO UPDATE SET type=excluded.type,properties=excluded.properties`)
      .run(next.id,semantics.type,JSON.stringify(semantics.properties));
  }
  private transact<T>(expected:number, action:string, fn:(revision:number,rules:Rules)=>T) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const rules = this.rules();
      const current = this.revision();
      if (!Number.isSafeInteger(expected) || expected!==current)
        throw new OntologyError('STALE_REVISION','/revision',current,expected,rules?.binding??null);
      const revision = expected+1;
      const value = fn(revision,rules);
      // Final state, including incident edges, is checked under the same write lock.
      this.assertValidGraph();
      this.db.prepare("UPDATE meta SET value=? WHERE key='revision'").run(revision);
      this.db.prepare('INSERT INTO history VALUES (?,?,?,?)').run(revision,new Date().toISOString(),action,JSON.stringify(value));
      this.db.exec('COMMIT');
      return {revision,value};
    } catch(e) { this.db.exec('ROLLBACK'); throw e; }
  }
  put(input: NodeInput, expected: number) {
    identifier(input.id ?? 'new'); required(input.title, 'title', 512); required(input.summary, 'summary', 4096); required(input.body, 'body');
    if (!kinds.has(input.kind)) throw new Error('invalid kind');
    const id=input.id ?? randomUUID();
    const status=input.status ?? (input.kind==='correction' ? 'pending' : 'draft');
    if (!statuses.has(status)) throw new Error('invalid status');
    if (input.kind==='correction') required(input.applicability, 'applicability', 4096);
    return this.transact(expected,'put', (rev,rules) => {
      const existing=this.get(id);
      this.checkNodeSnapshot(input,existing,rules);
      if (existing && existing.kind!==input.kind)
        throw new OntologyError(existing.semantics?'TYPED_KIND_CHANGE':'INVALID_KIND','/nodes/'+id+'/kind',
          existing.kind,input.kind,rules?.binding??null,'cannot change node kind');
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET kind=excluded.kind,title=excluded.title,summary=excluded.summary,body=excluded.body,status=excluded.status,applicability=excluded.applicability,revision=excluded.revision').run(id,input.kind,input.title,input.summary,input.body,status,input.applicability ?? '',rev);
      this.writeSemantics({...input,id},existing,rules);
      return {id,revision:rev,before:existing??null,after:this.get(id)};
    });
  }
  promoteCopy(node:any, sourcePool:string, evidence:string, expected:number, sourceBinding:Binding|null=null) {
    identifier(sourcePool); identifier(node.id); required(evidence,'evidence',4096);
    return this.transact(expected,'promotion',(rev,rules)=>{
      const target=rules?.binding;
      if ((node.semantics && !sourceBinding) || (sourceBinding &&
          (sourceBinding.id!==target?.id || sourceBinding.version!==target.version ||
           sourceBinding.formatVersion!==target.formatVersion || sourceBinding.digest!==target.digest)))
        throw new OntologyError('INCOMPATIBLE_PROMOTION','/ontology',rules?.binding??null,sourceBinding,rules?.binding??null);
      const id=randomUUID(), evidenceId=randomUUID();
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?)').run(id,node.kind,node.title,node.summary,node.body,node.kind==='correction'?'pending':node.status,node.applicability,rev);
      this.writeSemantics({...node,id},null,rules);
      const provenance=JSON.stringify({source_pool_id:sourcePool,source_node_id:node.id,
        source_revision:node.revision,source_ontology:sourceBinding,evidence});
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?)').run(evidenceId,'evidence','Promotion source','Source and evidence for promoted knowledge',provenance,'active','',rev);
      this.db.prepare('INSERT INTO edges VALUES (?,?,?)').run(id,evidenceId,'supported_by');
      return {id,evidenceId,source_pool_id:sourcePool,source_node_id:node.id,source_revision:node.revision,source_ontology:sourceBinding,semantics:node.semantics,evidence};
    });
  }
  submitCorrection(target: string, input: { title:string; summary:string; body:string; applicability:string; evidence:string; error?:string; semantics?:Semantics }, expected:number) {
    identifier(target); required(input.title,'title',512); required(input.summary,'summary',4096); required(input.body,'body'); required(input.applicability,'applicability',4096); required(input.evidence,'evidence',4096);
    return this.transact(expected,'feedback', (rev,rules) => {
      if (!this.get(target)) throw new Error('target not found');
      const id=randomUUID();
      const body=JSON.stringify({ historical_error:input.error ?? '', guidance:input.body, evidence:input.evidence });
      this.db.prepare('INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?)').run(id,'correction',input.title,input.summary,body,'pending',input.applicability,rev);
      this.writeSemantics({id,kind:'correction',semantics:input.semantics},null,rules);
      this.db.prepare('INSERT INTO edges VALUES (?,?,?)').run(target,id,'corrected_by');
      return {id, target, status:'pending', actor:'model-origin-unverified', observation:{semantics:input.semantics,title:input.title,summary:input.summary,body:input.body,applicability:input.applicability,evidence:input.evidence}};
    });
  }
  link(edge: Edge, expected: number) {
    identifier(edge.from); identifier(edge.to);
    return this.transact(expected,'link', (_,rules) => {
      if (!relations.has(edge.type)) throw new OntologyError('INVALID_RELATION','/edges/type',[...relations],
        edge.type,rules?.binding??null,'invalid relation');
      if (!this.get(edge.from) || !this.get(edge.to))
        throw new OntologyError('RELATION_ENDPOINT','/edges','existing nodes',[edge.from,edge.to],readBinding(this.db));
      if (edge.type==='contains') {
        const cycle=this.db.prepare(`WITH RECURSIVE children(id) AS (SELECT target FROM edges WHERE source=? AND type='contains' UNION SELECT e.target FROM edges e JOIN children c ON e.source=c.id WHERE e.type='contains') SELECT id FROM children WHERE id=? LIMIT 1`).get(edge.to, edge.from);
        if (edge.from===edge.to || cycle) throw new Error('navigation cycle');
      }
      this.db.prepare('INSERT INTO edges VALUES (?,?,?)').run(edge.from,edge.to,edge.type); return edge;
    });
  }
  unlink(edge: Edge, expected: number) {
    identifier(edge.from);identifier(edge.to);
    return this.transact(expected,'unlink',(_,rules)=>{
      if (!relations.has(edge.type)) throw new OntologyError('INVALID_RELATION','/edges/type',[...relations],
        edge.type,rules?.binding??null,'invalid relation');
      const result=this.db.prepare('DELETE FROM edges WHERE source=? AND target=? AND type=?').run(edge.from,edge.to,edge.type);if(Number(result.changes)!==1)throw new Error('relation not found');return edge;});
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
  private rawNode(id:string):any {
    identifier(id);
    const node:any=this.db.prepare('SELECT * FROM nodes WHERE id=?').get(id);
    if (node && this.db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='node_semantics'").get()) {
      const row=this.db.prepare('SELECT type,properties FROM node_semantics WHERE node_id=?').get(id);
      if (row) node.semantics={type:row.type,properties:JSON.parse(String(row.properties))};
    }
    return node;
  }
  get(id:string):any {
    return this.withSnapshot(()=>{
      const rules=this.rules();
      const node=this.rawNode(id);
      if (node?.semantics) node.ratedPowerW=validateSemantics(id,node.semantics,rules);
      return node;
    });
  }
  inspectNode(id:string) {
    return this.withSnapshot(()=>{
      const ontology=this.ontology();
      const node=ontology?.available===false ? this.rawNode(id) : this.get(id);
      return node && {...node,graphRevision:this.revision(),ontology};
    });
  }
  promotionSource(id:string) {
    return this.withSnapshot(()=>({node:this.get(id),binding:readBinding(this.db)}));
  }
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
    if (input.kind==='correction') required(input.applicability, 'applicability',4096);
    return this.transact(expected,'human-edit',(rev,rules)=>{
      const existing=this.get(input.id!); if (!existing) throw new Error('not found');
      this.checkNodeSnapshot(input,existing,rules);
      const status=input.status ?? existing.status;
      if (!statuses.has(status)) throw new Error('invalid status');
      this.db.prepare('UPDATE nodes SET kind=?,title=?,summary=?,body=?,status=?,applicability=?,revision=? WHERE id=?').run(input.kind,input.title,input.summary,input.body,status,input.applicability ?? '',rev,input.id!);
      this.writeSemantics(input,existing,rules);
      return {actor:'local-human-editor',before:existing,after:this.get(input.id!)};
    });
  }
  graph() {
    return this.withSnapshot(()=>{
      const nodes=this.db.prepare('SELECT id,kind,title,summary,status,applicability,revision FROM nodes ORDER BY id LIMIT 1001').all();
      const edges=this.db.prepare('SELECT source,target,type FROM edges ORDER BY source,target,type LIMIT 5001').all();
      this.attachSemantics(nodes);
      return {revision:this.revision(),ontology:this.ontology(),nodes:nodes.slice(0,1000),
        edges:edges.slice(0,5000),truncated:nodes.length>1000||edges.length>5000};
    });
  }
  snapshot() {
    return this.withSnapshot(()=>{
      const nodes=this.db.prepare('SELECT * FROM nodes ORDER BY id').all();
      this.attachSemantics(nodes);
      return {revision:this.revision(),ontology:this.ontology(),nodes,
        edges:this.db.prepare('SELECT source,target,type FROM edges ORDER BY source,target,type').all()};
    });
  }
  /** Validates a complete proposed pool before atomically applying its delta. */
  batchPreview(doc:any) {
    return this.withSnapshot(()=>this.preview(doc));
  }
  private preview(doc:any) {
    if(!doc||!Array.isArray(doc.nodes)||!Array.isArray(doc.edges)||doc.nodes.length>10000||doc.edges.length>50000)throw Error('invalid batch');
    const rules = this.rules();
    const before = this.snapshot();
    if (doc.revision!==before.revision)
      throw new OntologyError('STALE_REVISION','/revision',before.revision,doc.revision,before.ontology);
    if (!isDeepStrictEqual(doc.ontology??null,before.ontology) ||
        (doc.version!==undefined && doc.version!==(rules?2:1)))
      throw new OntologyError('BINDING_MISMATCH','/ontology',before.ontology,doc.ontology,before.ontology);
    const old=new Map((before.nodes as any[]).map(n=>[n.id,n])), ids=new Set<string>();
    for (const n of doc.nodes) {
      if (!n||typeof n!=='object') throw Error('invalid node');
      identifier(n.id);
      if (ids.has(n.id)) throw Error('duplicate node');
      ids.add(n.id);
      required(n.title,'title',512);required(n.summary,'summary',4096);required(n.body,'body');
      if (!kinds.has(n.kind)||!statuses.has(n.status)) throw Error('invalid node type or status');
      if (typeof n.applicability!=='string'||Buffer.byteLength(n.applicability)>4096) throw Error('invalid applicability');
      if (n.kind==='correction') required(n.applicability,'applicability',4096);
      const prior=old.get(n.id);
      if (!Number.isSafeInteger(n.revision)||n.revision!==(prior?.revision??0))
        throw new OntologyError('STALE_REVISION','/nodes/'+n.id+'/revision',prior?.revision??0,
          n.revision,rules?.binding??null,'stale node revision');
    }
    const edgeKeys=new Set<string>(),children=new Map<string,string[]>();for(const id of ids)children.set(id,[]);
    for (const e of doc.edges) {
      if (!e||typeof e!=='object') throw Error('invalid relation');
      identifier(e.source);identifier(e.target);
      if (!ids.has(e.source)||!ids.has(e.target))
        throw new OntologyError('RELATION_ENDPOINT','/edges','existing nodes',
          [e.source,e.target],rules?.binding??null,'missing relation target');
      if (!relations.has(e.type))
        throw new OntologyError('INVALID_RELATION','/edges/type',[...relations],e.type,rules?.binding??null,'invalid relation');
      const k=JSON.stringify([e.source,e.target,e.type]);
      if (edgeKeys.has(k)) throw Error('duplicate relation');
      edgeKeys.add(k);
      if (e.type==='contains') children.get(e.source)!.push(e.target);
    }
    const degree=new Map([...ids].map(id=>[id,0]));for(const list of children.values())for(const target of list)degree.set(target,degree.get(target)!+1);const queue=[...ids].filter(id=>degree.get(id)===0);let visited=0;while(queue.length){const id=queue.pop()!;visited++;for(const next of children.get(id)!){degree.set(next,degree.get(next)!-1);if(degree.get(next)===0)queue.push(next)}}if(visited!==ids.size)throw Error('navigation cycle');
    for (const n of doc.nodes) checkReplacement(old.get(n.id),n,rules);
    for (const error of graphViolations(doc.nodes,doc.edges,rules)) throw error;
    const fields=['kind','title','summary','body','status','applicability','semantics'];
    const added:string[]=[],updated:string[]=[],changes:any[]=[];
    for (const n of doc.nodes) {
      const prior=old.get(n.id);
      if (!prior) { added.push(n.id); continue; }
      const delta=fields.filter(k=>!isDeepStrictEqual(n[k],prior[k]));
      if (delta.length) {
        updated.push(n.id);
        changes.push({id:n.id,fields:Object.fromEntries(delta.map(k=>[k,{before:prior[k],after:n[k]}]))});
      }
    }
    const deleted=(before.nodes as any[]).filter(n=>!ids.has(n.id)).map(n=>n.id);
    const oldEdges=new Set(before.edges.map(e=>JSON.stringify([e.source,e.target,e.type])));
    const linksAdded=[...edgeKeys].filter(k=>!oldEdges.has(k)).map(k=>JSON.parse(k));
    const linksRemoved=[...oldEdges].filter(k=>!edgeKeys.has(k)).map(k=>JSON.parse(k));
    return {added,updated,deleted,linksAdded,linksRemoved,changes};
  }
  applyBatch(doc:any, allowDelete:boolean) {
    const preview=this.batchPreview(doc);
    if ((preview.deleted.length||preview.linksRemoved.length)&&allowDelete!==true)
      throw Error('deletion confirmation required');
    if (!preview.added.length&&!preview.updated.length&&!preview.deleted.length&&!preview.linksAdded.length&&!preview.linksRemoved.length)
      return {revision:doc.revision,value:{...preview,unchanged:true}};
    return this.transact(doc.revision,'batch-edit',(rev,rules)=>{
      const checked=this.batchPreview(doc);
      const before=this.snapshot();
      const changed=new Set([...checked.added,...checked.updated]);
      const old=new Map(before.nodes.map(n=>[n.id,n]));
      for (const e of checked.linksRemoved) this.db.prepare('DELETE FROM edges WHERE source=? AND target=? AND type=?').run(...e);
      for (const id of checked.deleted) this.db.prepare('DELETE FROM nodes WHERE id=?').run(id);
      const upsert=this.db.prepare(`INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
        kind=excluded.kind,title=excluded.title,summary=excluded.summary,body=excluded.body,status=excluded.status,
        applicability=excluded.applicability,revision=excluded.revision`);
      for (const n of doc.nodes) if (changed.has(n.id)) {
        upsert.run(n.id,n.kind,n.title,n.summary,n.body,n.status,n.applicability,rev);
        this.writeSemantics(n,old.get(n.id),rules);
      }
      for (const e of checked.linksAdded) this.db.prepare('INSERT INTO edges VALUES (?,?,?)').run(...e);
      return {actor:'local-human-editor',diff:checked,before,after:{...this.snapshot(),revision:rev}};
    });
  }
  read(id:string, context?:string) {
    return this.withSnapshot(()=>this.readContext(id,context));
  }
  private readContext(id:string, context?:string) {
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

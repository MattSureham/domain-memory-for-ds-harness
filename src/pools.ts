import { DatabaseSync, backup } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, linkSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { OntologyError } from './ontology.ts';
import { MemoryCore } from './core.ts';

const idPattern=/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/;
export class PoolRegistry {
  db: DatabaseSync; path: string;
  constructor(path:string) {
    if (!path.startsWith('/')) throw Error('registry path must be absolute');
    this.path=path; mkdirSync(dirname(path),{recursive:true}); this.db=new DatabaseSync(path);
    this.db.exec(`PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS pools(id TEXT PRIMARY KEY,name TEXT NOT NULL,description TEXT NOT NULL,domain TEXT NOT NULL,type TEXT NOT NULL,scope TEXT NOT NULL,database_path TEXT NOT NULL UNIQUE,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,enabled INTEGER NOT NULL,shared_pools TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,pools TEXT NOT NULL,updated_at TEXT NOT NULL);`);
  }
  close(){this.db.close()}
  list(){return (this.db.prepare('SELECT * FROM pools ORDER BY created_at,id').all() as any[]).map(p=>({...p,shared_pools:JSON.parse(p.shared_pools)}))}
  get(id:string){if(!idPattern.test(id))throw Error('invalid pool id');const p=this.list().find(p=>p.id===id);if(!p)throw Error('pool not found');return p}
  create(input:any){
    const id=input.id??randomUUID(); if(!idPattern.test(id))throw Error('invalid pool id');
    if(!['global','domain','independent'].includes(input.type))throw Error('invalid pool type');
    for(const k of ['name','description','domain','scope'])if(typeof input[k]!=='string'||input[k].length>4096||(k==='name'&&!input[k].trim()))throw Error('invalid '+k);
    const shared=input.shared_pools??[];if(!Array.isArray(shared)||new Set(shared).size!==shared.length)throw Error('invalid shared pools');for(const s of shared){const p=this.get(s);if(p.type==='independent'||!p.enabled||(p.type==='domain'&&p.domain!==input.domain))throw Error('invalid shared pool');}
    const path=join(dirname(this.path),'pools',id+'.sqlite');if(existsSync(path))throw Error('pool database already exists');mkdirSync(dirname(path),{recursive:true});const core=new MemoryCore(path);core.close();
    const now=new Date().toISOString();this.db.prepare('INSERT INTO pools VALUES (?,?,?,?,?,?,?,?,?,?,?)').run(id,input.name,input.description,input.domain,input.type,input.scope,path,now,now,1,JSON.stringify(shared));return this.get(id);
  }
  update(id:string,input:any){const p=this.get(id);for(const k of ['name','description','domain','scope'])if(typeof input[k]!=='string'||input[k].length>4096||(k==='name'&&!input[k].trim()))throw Error('invalid '+k);const shared=input.shared_pools??p.shared_pools;if(!Array.isArray(shared)||new Set(shared).size!==shared.length||shared.includes(id))throw Error('invalid shared pools');for(const s of shared){const x=this.get(s);if(x.type==='independent'||!x.enabled||(x.type==='domain'&&x.domain!==input.domain))throw Error('invalid shared pool');}this.db.prepare('UPDATE pools SET name=?,description=?,domain=?,scope=?,enabled=?,shared_pools=?,updated_at=? WHERE id=?').run(input.name,input.description,input.domain,input.scope,input.enabled===false?0:1,JSON.stringify(shared),new Date().toISOString(),id);return this.get(id)}
  open(id:string){const p=this.get(id);if(!p.enabled)throw Error('pool disabled');if(!existsSync(p.database_path))throw Error('pool database missing');return new MemoryCore(p.database_path)}
  bind(session:string,ids:string[]){if(typeof session!=='string'||!idPattern.test(session)||!Array.isArray(ids)||new Set(ids).size!==ids.length)throw Error('invalid session or pools');for(const id of ids){const p=this.get(id);if(!p.enabled)throw Error('pool disabled')};this.db.prepare('INSERT INTO sessions VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET pools=excluded.pools,updated_at=excluded.updated_at').run(session,JSON.stringify(ids),new Date().toISOString());return this.scope(session)}
  scope(session:string){if(typeof session!=='string'||!idPattern.test(session))throw Error('session_id required');const row=this.db.prepare('SELECT * FROM sessions WHERE id=?').get(session) as any;return row?{session_id:session,pool_ids:JSON.parse(row.pools),updated_at:row.updated_at}:{session_id:session,pool_ids:[]}}
  allowed(session:string,id:string){if(!this.scope(session).pool_ids.includes(id))throw Error('pool outside session scope');return this.open(id)}
  stats(id:string){const c=this.open(id);try{return c.withSnapshot(()=>({revision:c.revision(),ontology:c.ontology(),...c.db.prepare('SELECT (SELECT count(*) FROM nodes) nodes,(SELECT count(*) FROM edges) edges').get() as object}))}finally{c.close()}}
  promote(source:string,target:string,nodeId:string,evidence:string,expected:number){const s=this.get(source),t=this.get(target);if(s.type!=='independent'||!['domain','global'].includes(t.type)||(t.type==='domain'&&s.domain!==t.domain))throw Error('invalid promotion');if(typeof evidence!=='string'||!evidence.trim())throw Error('promotion evidence required');
    const a=this.open(source);
    try {
      const {node,binding}=a.promotionSource(nodeId);
      if(!node)throw Error('node not found');
      const b=this.open(target);
      try {return b.promoteCopy(node,source,evidence,expected,binding)}
      finally {b.close()}
    } finally {a.close()}
  }
}
// Creates a consistent SQLite backup first, then registers a separate copy; never opens the source writable.
export async function migrateLegacy(registry:PoolRegistry,source:string){
 if(!source.startsWith('/')||!existsSync(source))throw Error('legacy database missing');
 const existing=registry.list().find(p=>p.id==='computing-center');if(existing)return existing;
 const dir=join(dirname(registry.path),'pools');mkdirSync(dir,{recursive:true});const dest=join(dir,'computing-center.sqlite'),snapshot=join(dirname(registry.path),'legacy-backup.sqlite');
 if(existsSync(dest)||existsSync(snapshot))throw Error('migration files already exist; inspect or restore before retry');
 // Validate the actual backup, not a prior, potentially stale read of source.
 const stage=mkdtempSync(join(dirname(registry.path),'legacy-stage-'));
 const copy=join(stage,'snapshot.sqlite'), working=join(stage,'pool.sqlite');
 let linkedBackup=false,linkedPool=false;
 try {
   const db=new DatabaseSync(source,{readOnly:true});
   try {await backup(db,copy)} finally {db.close()}
   const checked=new MemoryCore(copy,{readOnly:true});
   try {
     checked.assertValidGraph();
     const binding=checked.ontology();
     if(binding)throw new OntologyError('UNSUPPORTED_EXCHANGE','/ontology','unbound legacy database',binding,binding);
     await backup(checked.db,working);
   } finally {checked.close()}
   // Same volume, separate SQLite copies. Link exclusively, never replace a file.
   linkSync(copy,snapshot);linkedBackup=true;
   linkSync(working,dest);linkedPool=true;
   const now=new Date().toISOString();
   registry.db.prepare('INSERT INTO pools VALUES (?,?,?,?,?,?,?,?,?,?,?)').run('computing-center','算力中心','算力中心基础设施、电力及容量估算知识','computing-center','domain','算力中心与数据中心',resolve(dest),now,now,1,'[]');
 } catch(e) {
   if(linkedPool)rmSync(dest);
   if(linkedBackup)rmSync(snapshot);
   throw e;
 } finally {rmSync(stage,{recursive:true,force:true})}
 return registry.get('computing-center');
}

import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PoolRegistry, migrateLegacy } from '../src/pools.ts';
import { MemoryCore } from '../src/core.ts';

test('migration, isolated sessions, same IDs, explicit promotion and persistence',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'pools-'));let r:PoolRegistry|undefined;
 try{
  const legacy=join(dir,'legacy.sqlite'),c=new MemoryCore(legacy);c.put({id:'same',kind:'fact',title:'算力',summary:'算力',body:'legacy',status:'active'},0);c.put({id:'child',kind:'fact',title:'child',summary:'child',body:'child'},1);c.link({from:'same',to:'child',type:'related_to'},2);c.submitCorrection('same',{title:'纠错',summary:'经验',body:'指导',applicability:'all',evidence:'记录'},3);c.db.prepare('INSERT INTO retrieval_trace (time,operation,scope,node_ids,result) VALUES (?,?,?,?,?)').run('2026-01-01','memory_read','same','[]','{}');const before={graph:c.graph(),history:c.db.prepare('SELECT * FROM history').all(),traces:c.db.prepare('SELECT * FROM retrieval_trace').all()};c.close();
  const path=join(dir,'registry.sqlite');r=new PoolRegistry(path);await migrateLegacy(r,legacy);await migrateLegacy(r,legacy);const migrated=r.open('computing-center');assert.deepEqual(migrated.graph(),before.graph);assert.deepEqual(migrated.db.prepare('SELECT * FROM history').all(),before.history);assert.deepEqual(migrated.db.prepare('SELECT * FROM retrieval_trace').all(),before.traces);migrated.close();
  for(const [id,type,domain] of [['pcb','domain','pcb'],['project','independent','pcb'],['global','global','']])r.create({id,name:id,description:id,scope:id,type,domain});
  const pcb=r.open('pcb');pcb.put({id:'same',kind:'fact',title:'PCB',summary:'PCB',body:'pcb'},0);pcb.close();const project=r.open('project');project.put({id:'same',kind:'fact',title:'项目',summary:'项目',body:'project'},0);project.close();
  r.bind('one',['computing-center']);r.bind('two',['project','pcb','global']);assert.throws(()=>r!.allowed('one','pcb'));let x=r.allowed('one','computing-center');assert.equal(x.get('same').body,'legacy');x.close();x=r.allowed('two','pcb');assert.equal(x.get('same').body,'pcb');x.close();assert.deepEqual(r.scope('two').pool_ids,['project','pcb','global']);
  const promoted=r.promote('project','pcb','same','测量记录',1);x=r.open('pcb');assert.equal(x.get(promoted.value.id).body,'project');assert.match(x.get(promoted.value.evidenceId).body,/测量记录/);assert.equal(x.graph().edges.length,1);x.close();x=r.open('computing-center');assert.deepEqual(x.graph(),before.graph);x.close();r.close();r=new PoolRegistry(path);assert.equal(r.scope('two').pool_ids.length,3);assert.equal(r.stats('pcb').nodes,3);assert.throws(()=>r!.promote('project','computing-center','same','evidence',3));
 }finally{r?.close();rmSync(dir,{recursive:true,force:true})}
});

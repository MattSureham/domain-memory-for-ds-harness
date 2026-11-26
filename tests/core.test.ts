import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MemoryCore } from '../src/core.ts';
test('persistence, bounded traversal, cycle and stale revision fail closed', () => {
  const dir=mkdtempSync(join(tmpdir(),'domain-core-')); const path=join(dir,'db.sqlite');
  try { let db=new MemoryCore(path); db.put({id:'root',kind:'topic',title:'root',summary:'root',body:'root'},0); db.put({id:'child',kind:'skill',title:'server',summary:'power',body:'measure'},1); db.link({from:'root',to:'child',type:'contains'},2);
    assert.equal(db.expand('root').items.length,1); assert.equal(db.search('server',20,'root').items.length,1); assert.throws(()=>db.link({from:'child',to:'root',type:'contains'},3),/cycle/); assert.throws(()=>db.put({id:'x',kind:'fact',title:'x',summary:'x',body:'x'},2),/stale/); assert.equal(db.revision(),3); db.close(); db=new MemoryCore(path); assert.equal(db.get('child').body,'measure'); assert.equal(db.revision(),3); db.close();
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
test('correction activation fails closed',()=>{ const db=new MemoryCore(':memory:'); try { assert.throws(()=>db.put({kind:'correction',title:'a',summary:'b',body:'c',status:'active',applicability:'all'},0),/approval unavailable/); assert.equal(db.revision(),0); db.put({id:'c',kind:'correction',title:'a',summary:'b',body:'c',applicability:'all'},0); assert.equal(db.get('c').status,'pending'); } finally { db.close(); }});
test('feedback atomically links a pending correction and cannot activate it',()=>{
 const db=new MemoryCore(':memory:'); try {db.put({id:'skill',kind:'skill',title:'skill',summary:'s',body:'body'},0); const result=db.submitCorrection('skill',{title:'fix',summary:'fix',body:'correct',applicability:'all',evidence:'observation'},1); assert.equal(result.revision,2); assert.equal(db.get(result.value.id).status,'pending'); assert.equal(db.read('skill').corrections.length,0); assert.throws(()=>db.submitCorrection('missing',{title:'fix',summary:'fix',body:'correct',applicability:'all',evidence:'observation'},2),/not found/); assert.equal(db.revision(),2);} finally {db.close();}
});
test('pagination, skill completeness and previous node revisions are explicit',()=>{
 const db=new MemoryCore(':memory:');try{db.put({id:'root',kind:'skill',title:'root',summary:'s',body:'old'},0);for(let i=0;i<21;i++){const id=`n${String(i).padStart(2,'0')}`;db.put({id,kind:'fact',title:'item',summary:'s',body:'b'},db.revision());db.link({from:'root',to:id,type:'contains'},db.revision());}const first=db.expand('root');assert.equal(first.items.length,20);assert.equal(first.truncated,true);assert.equal(db.expand('root',20,first.nextOffset!).items.length,1);assert.equal(db.read('root').complete,false);db.put({id:'root',kind:'skill',title:'root',summary:'s',body:'new'},db.revision());const history=db.db.prepare("SELECT data FROM history WHERE action='put' ORDER BY revision DESC LIMIT 1").get() as {data:string};assert.equal(JSON.parse(history.data).before.body,'old');}finally{db.close()}
});
test('feedback rolls back when edge insertion fails after candidate insert',()=>{
 const db=new MemoryCore(':memory:');try{db.put({id:'skill',kind:'skill',title:'skill',summary:'s',body:'body'},0);db.db.exec("CREATE TRIGGER deny_edge BEFORE INSERT ON edges BEGIN SELECT RAISE(ABORT,'injected failure'); END");assert.throws(()=>db.submitCorrection('skill',{title:'fix',summary:'fix',body:'x',applicability:'all',evidence:'observation'},1),/injected failure/);assert.equal(db.revision(),1);assert.equal((db.db.prepare("SELECT count(*) AS n FROM nodes WHERE kind='correction'").get() as {n:number}).n,0);}finally{db.close();}
});
test('skill reads never expose unverified or inactive mandatory content',()=>{
 const db=new MemoryCore(':memory:');try{db.put({id:'s',kind:'skill',title:'skill',summary:'s',body:'sensitive guidance'},0);db.put({id:'c',kind:'correction',title:'c',summary:'s',body:'inactive guidance',applicability:'all'},1);db.link({from:'s',to:'c',type:'depends_on'},2);const result=db.read('s');assert.equal(result.complete,false);assert.equal(JSON.stringify(result).includes('inactive guidance'),false);assert.equal(JSON.stringify(result).includes('sensitive guidance'),false);}finally{db.close();}
});
test('pending correction survives restart and cannot become guidance',()=>{const dir=mkdtempSync(join(tmpdir(),'domain-feedback-'));const path=join(dir,'db.sqlite');try{let db=new MemoryCore(path);db.put({id:'s',kind:'skill',title:'s',summary:'s',body:'body'},0);const c=db.submitCorrection('s',{title:'fix',summary:'s',body:'new guidance',applicability:'all',evidence:'fixture'},1).value.id;db.close();db=new MemoryCore(path);assert.equal(db.get(c).status,'pending');assert.equal(db.read('s').corrections.length,0);assert.throws(()=>db.read(c),/correction guidance unavailable/);db.close();}finally{rmSync(dir,{recursive:true,force:true})}});
test('oversized scoped graphs fail explicitly instead of unbounded traversal',()=>{const db=new MemoryCore(':memory:');try{db.put({id:'root',kind:'topic',title:'root',summary:'s',body:'b'},0);const insert=db.db.prepare("INSERT INTO nodes VALUES (?,?,?,?,?,?,?,?)");db.db.exec('BEGIN');for(let i=0;i<2000;i++)insert.run('bulk'+i,'fact','x','s','b','draft','',1);db.db.exec('COMMIT');assert.throws(()=>db.search('x',20,'root'),/budget exceeded/);assert.equal(db.search('x').items.length,20);}finally{db.close()}});

test('read rejects responses above the 32 KiB budget',()=>{const db=new MemoryCore(':memory:');try{db.put({id:'f',kind:'fact',title:'large',summary:'s',body:'x'.repeat(32768)},0);assert.throws(()=>db.read('f'),/budget/);}finally{db.close()}});

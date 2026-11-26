import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MemoryCore } from '../src/core.ts';
import { once } from 'node:events';
test('HTTP preview reads pending corrections as data and rejects writes',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'domain-web-'));const path=join(dir,'db.sqlite');const db=new MemoryCore(path);db.put({id:'s',kind:'skill',title:'skill',summary:'sample',body:'text'},0);const feedback=db.submitCorrection('s',{title:'fix',summary:'observed',body:'guidance',applicability:'all',evidence:'fixture'},1);db.close();
 const p=spawn(process.execPath,['src/server.ts',path],{env:{...process.env,DOMAIN_MEMORY_PORT:'14318'},stdio:['ignore','pipe','pipe']});
 try {await Promise.race([once(p.stdout,'data'),new Promise((_,reject)=>setTimeout(()=>reject(Error('startup timeout')),5000))]);const r=await fetch('http://127.0.0.1:14318/api/read?id='+feedback.value.id);assert.equal(r.status,200);const data:any=await r.json();assert.equal(data.node.status,'pending');assert.equal(data.complete,false);assert.equal(data.targets[0].source,'s');const write=await fetch('http://127.0.0.1:14318/api/read',{method:'POST'});assert.equal(write.status,405);} finally {p.kill('SIGTERM');await once(p,'exit');rmSync(dir,{recursive:true,force:true});}
});

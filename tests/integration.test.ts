import {serverUrl} from './server-url.ts';
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
import { MemoryCore } from '../src/core.ts';

test('real Harness restart reads an editor-API-approved correction from shared SQLite', {timeout:20000}, async()=>{
 const dir=mkdtempSync(join(tmpdir(),'domain-integrated-')),file=join(dir,'graph.sqlite'),port=14319,root=process.cwd();
 const seeded=spawnSync(process.execPath,['src/seed.ts',file],{cwd:root,encoding:'utf8'});assert.equal(seeded.status,0,seeded.stderr);
 const patch=join(dir,'plugin.yml');writeFileSync(patch,`- insert:\n    - id: domain-memory\n      name: '${resolve('src/plugin.mjs')}'\n      config:\n        database: '${file}'\n    - id: domain-memory-read-audit\n      name: '${resolve('tests/harness-read-audit.mjs')}'\n`);
 async function host(submit=false){return await new Promise<any>((resolveRun,reject)=>{const exe=resolve('node_modules/@deepseek-ai/dsh/lib/bin.js');const p=spawn(process.execPath,[exe,'--profile','sdk-minimal','--patch',patch],{cwd:dir,env:{...process.env,DSH_HOME:join(dir,'home'),AUDIT_SUBMIT:submit?'1':'0'},stdio:['pipe','pipe','pipe']});let stderr='';p.stderr.on('data',d=>stderr+=d);const timer=setTimeout(()=>p.stdin.end(),1800);p.on('error',reject);p.on('exit',code=>{clearTimeout(timer);if(code!==0)return reject(Error(`host exit ${code}: ${stderr}`));const match=stderr.match(/AUDIT_READ (.+)/),calc=stderr.match(/AUDIT_CALC (.+)/);if(!match||!calc)return reject(Error(stderr));const v=JSON.parse(JSON.parse(calc[1]).results[0].result.value);if(v.itLoadKw!==60||v.facilityLoadKw!==75||v.energyKwh!==75000)return reject(Error('invalid calculator'));const feedback=stderr.match(/AUDIT_FEEDBACK (.+)/);resolveRun({result:JSON.parse(match[1]).results[0].result,feedback:feedback?JSON.parse(JSON.parse(feedback[1]).results[0].result.value):undefined})});});}
 let server;try{const before=await host(true);assert.ok(JSON.parse(before.result.value).corrections.length>=1);assert.equal(before.feedback.value.status,'pending');const id=before.feedback.value.id;
 server=spawn(process.execPath,['src/server.ts',file],{cwd:root,env:{...process.env,DOMAIN_MEMORY_PORT:String(port)},stdio:['ignore','pipe','pipe']});const [chunk]=await Promise.race([once(server.stdout,'data'),new Promise<never>((_,r)=>setTimeout(()=>r(Error('server timeout')),5000))]);const token=serverUrl(chunk).split('#')[1],base=`http://127.0.0.1:${port}`,headers={'x-domain-token':token,origin:base,'content-type':'application/json'};const graph:any=await(await fetch(base+'/api/graph',{headers})).json();const node:any=await(await fetch(base+'/api/node?id='+id,{headers})).json();const save=await fetch(base+'/api/edit',{method:'POST',headers,body:JSON.stringify({node:{...node,status:'active'},expected:graph.revision})});assert.equal(save.status,200);
 const graph2:any=await(await fetch(base+'/api/graph',{headers})).json();const skill:any=await(await fetch(base+'/api/node?id=estimate-load',{headers})).json();const skillSave=await fetch(base+'/api/edit',{method:'POST',headers,body:JSON.stringify({node:{...skill,body:skill.body+'\n用户更新：核对整机电力输入。'},expected:graph2.revision})});assert.equal(skillSave.status,200);
 server.kill('SIGTERM');await once(server,'exit');server=undefined;
 const after=await host(),read=JSON.parse(after.result.value);assert.equal(after.result.isError,false);assert.equal(read.complete,true);const linked=read.corrections.find((item:any)=>item.id===id);assert.ok(linked);assert.match(linked.body,/整机功率/);assert.match(read.node.body,/用户更新：核对整机电力输入/);
 }finally{if(server){server.kill('SIGTERM');await once(server,'exit');}rmSync(dir,{recursive:true,force:true});}
});

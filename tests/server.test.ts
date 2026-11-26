import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MemoryCore } from '../src/core.ts';
import { once } from 'node:events';
test('local editor authenticates writes and persists an approved correction',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'domain-web-')),path=join(dir,'db.sqlite'),port=14318;const db=new MemoryCore(path);db.put({id:'s',kind:'skill',title:'skill',summary:'sample',body:'text'},0);const c=db.submitCorrection('s',{title:'fix',summary:'observed',body:'guidance',applicability:'all',evidence:'fixture'},1).value.id;db.close();
 const p=spawn(process.execPath,['src/server.ts',path],{env:{...process.env,DOMAIN_MEMORY_PORT:String(port)},stdio:['ignore','pipe','pipe']});
 try{const [chunk]=await Promise.race([once(p.stdout,'data'),new Promise<never>((_,reject)=>setTimeout(()=>reject(Error('startup timeout')),5000))]);const token=String(chunk).trim().split('#')[1],base=`http://127.0.0.1:${port}`;assert.ok(token);assert.equal((await fetch(base+'/api/graph')).status,403);const headers={'x-domain-token':token,'origin':base,'content-type':'application/json'};const node:any=await(await fetch(base+'/api/node?id='+c,{headers})).json();const response=await fetch(base+'/api/edit',{method:'POST',headers,body:JSON.stringify({node:{...node,status:'active'},expected:2})});assert.equal(response.status,200);assert.equal((await fetch(base+'/api/edit',{method:'POST',headers:{...headers,origin:'https://evil.example'},body:'{}'})).status,403);const create=await fetch(base+'/api/create',{method:'POST',headers,body:JSON.stringify({node:{id:'temp',kind:'fact',title:'temp',summary:'s',body:'b'},expected:3})});assert.equal(create.status,200);const linked=await fetch(base+'/api/link',{method:'POST',headers,body:JSON.stringify({edge:{from:'s',to:'temp',type:'contains'},expected:4})});assert.equal(linked.status,200);const removed=await fetch(base+'/api/delete',{method:'POST',headers,body:JSON.stringify({id:'temp',expected:5})});assert.equal(removed.status,200);const reopened=new MemoryCore(path);assert.equal(reopened.read('s').corrections[0].id,c);assert.equal(reopened.get('temp'),undefined);assert.equal(reopened.trace('s').edges.length,1);reopened.close();}finally{p.kill('SIGTERM');await once(p,'exit');rmSync(dir,{recursive:true,force:true});}
});

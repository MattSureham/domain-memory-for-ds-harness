import {test} from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {strict as assert} from 'node:assert';
import {spawn, execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {JSDOM,VirtualConsole} from 'jsdom';
import {serverUrl} from './server-url.ts';
import {runHarness} from './harness-ontology-demo.mjs';

async function until(check:()=>boolean,description:string){
  for(let i=0;i<180;i++){
    if(check())return;
    await new Promise(resolve=>setTimeout(resolve,20));
  }
  assert.fail('Timed out waiting for '+description);
}

test('Studio editors preserve invalid quantities, enforce binding and reject stale saves',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'ontology-ui-')),home=join(dir,'demo');
  const windows:any[]=[],errors:string[]=[];
  let server:any;
  try{
    execFileSync(process.execPath,['scripts/ontology.ts','demo',home]);
    const listener=createServer().listen(0,'127.0.0.1');
    await once(listener,'listening');
    const port=(listener.address() as any).port;
    listener.close();await once(listener,'close');
    const base='http://127.0.0.1:'+port;
    server=spawn(process.execPath,['src/server.ts',join(home,'pools','dc-test.sqlite')],{
      env:{...process.env,DOMAIN_MEMORY_REGISTRY:join(home,'registry.sqlite'),DOMAIN_MEMORY_PORT:String(port)},
      stdio:['ignore','pipe','inherit']
    });
    const started=await Promise.race([
      once(server.stdout,'data'),
      once(server,'exit').then(()=>{throw Error('Studio exited before startup')})
    ]);
    const url=serverUrl(started[0]), token=url.split('#')[1];
    const get=async(path:string)=>await (await fetch(base+path,{headers:{'x-domain-token':token}})).json() as any;
    const page=async(path:string,inspector=false)=>{
      const vc=new VirtualConsole();
      vc.on('jsdomError',error=>errors.push(error.message));
      const dom=new JSDOM(await(await fetch(base+path)).text(),{
        url:inspector?url:base+path+'#edit',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
        beforeParse(w:any){
          w.sessionStorage.setItem('domain-memory-access-token',token);
          w.fetch=(name:string,init:any={})=>fetch(new URL(name,base),{...init,headers:{...init.headers,origin:base}});
          w.confirm=()=>true;
        }
      });
      const win:any=dom.window;
      const css=win.document.createElement('style');
      css.textContent=readFileSync('web/style.css','utf8');
      win.document.head.append(css);
      windows.push(win);
      if(inspector){
        win.eval(readFileSync('node_modules/dagre/dist/dagre.min.js','utf8'));
        win.eval(readFileSync('node_modules/cytoscape/dist/cytoscape.min.js','utf8'));
        // No browser canvas in jsdom. Keep the real graph model and layout.
        win.eval('window.cytoscape=(factory=>({elements})=>factory({headless:true,elements}))(window.cytoscape)');
      }
      win.eval(readFileSync('node_modules/marked/lib/marked.umd.js','utf8'));
      for(const file of ['view-utils.js',...(inspector?['app.js','document.js']:['node.js'])]){
        const script=win.document.createElement('script');
        script.textContent=readFileSync(join('web',file),'utf8');
        win.document.body.append(script);
      }
      const field=(id:string)=>win.document.getElementById(id);
      const set=(id:string,value:string)=>{
        field(id).value=value;
        field(id).dispatchEvent(new win.Event('input',{bubbles:true}));
      };
      return {win,field,set};
    };

    const before=await get('/api/document?pool=dc-test');
    const original=before.nodes.find((n:any)=>n.id==='server-1');
    const main=await page('/',true),f=main.field;
    await until(()=>f('nodes').childElementCount>0,'graph');
    const selectPool=async(id:string)=>{
      f('poolSelector').value=id;
      f('poolSelector').dispatchEvent(new main.win.Event('change'));
      await until(()=>main.win.eval('state')?.nodes?.length>0,'pool graph');
    };
    if(f('poolSelector').value!=='dc-test')await selectPool('dc-test');
    [...f('nodes').children].find(x=>x.textContent.includes(original.title)).click();
    await until(()=>f('nodeId').value==='server-1','server inspector');
    assert.equal(f('domainType').value,'Server');
    assert.match(f('ontologyStatus').textContent,/1\.0\.0/);
    assert.equal(f('ratedPower').value,'');
    assert.equal(f('domainRelation').disabled,false);

    main.set('ratedPower','7');
    main.set('ratedPowerUnit','kWh');
    f('save').click();
    await until(()=>f('ontologyValidation').textContent.includes('UNIT_DIMENSION_MISMATCH'),'Inspector rejection');
    assert.equal(f('ratedPowerUnit').getAttribute('aria-invalid'),'true');
    assert.equal(f('ratedPower').value,'7');
    assert.equal(f('ratedPowerUnit').value,'kWh');
    assert.deepEqual(await get('/api/document?pool=dc-test'),before);
    f('language').click();
    assert.match(f('ontologyValidation').textContent,/Rated power/);
    assert.equal(f('ratedPowerUnit').value,'kWh');
    main.set('ratedPowerUnit','kW');
    f('save').click();
    await until(()=>f('ontologyValidation').textContent.includes('7000 W'),'normalized inspector result');
    assert.match(main.win.eval("cy.getElementById('server-1').data('label')"),/Server · 7 kW/);
    const saved=await get('/api/node?pool=dc-test&id=server-1');
    assert.deepEqual(saved.semantics.properties.ratedPower,{value:7,unit:'kW'});
    assert.equal(saved.body,original.body);

    const tab=await page('/pool/dc-test/node/server-1'),n=tab.field;
    await until(()=>n('ratedPower').value==='7','stored quantity in separate tab');
    tab.set('ratedPowerUnit','kWh');
    n('nSave').click();
    await until(()=>n('ontologyValidation').textContent.includes('UNIT_DIMENSION_MISMATCH'),'node page rejection');
    assert.equal(n('ratedPowerUnit').value,'kWh');
    assert.deepEqual(await get('/api/node?pool=dc-test&id=server-1'),saved);
    main.set('ratedPower','9');
    tab.set('ratedPower','6000');
    tab.set('ratedPowerUnit','W');
    n('nSave').click();
    await until(()=>n('ontologyValidation').textContent.includes('6000 W'),'node page save');
    await main.win.eval('refresh()');
    assert.equal(f('ratedPower').value,'9');
    f('save').click();
    await until(()=>f('status').textContent.includes('revision'),'conflicting inspector edit');
    assert.equal(f('ratedPower').value,'9');
    const current=await get('/api/node?pool=dc-test&id=server-1');
    assert.deepEqual(current.semantics.properties.ratedPower,{value:6000,unit:'W'});
    assert.equal(current.body,original.body);

    // Submit the same malformed structured value through HTTP, Source and
    // the actual native tool. Compare the complete validator response.
    const post=async(path:string,body:unknown,status:number)=>{
      const response=await fetch(base+'/api/'+path+'?pool=dc-test',{method:'POST',
        headers:{origin:base,'x-domain-token':token,'content-type':'application/json'},body:JSON.stringify(body)});
      assert.equal(response.status,status);
      return await response.json() as any;
    };
    const rules=await get('/api/ontology?pool=dc-test');
    assert.equal(rules.ontology.digest,current.ontology.digest);
    const write={expected:rules.revision,node:{...current,semantics:{
      type:'Server',properties:{ratedPower:{value:7,unit:'kWh'}}}}};
    const invalid=await post('edit',write,400);
    assert.equal(invalid.code,'UNIT_DIMENSION_MISMATCH');
    const {markdown}=await get('/api/markdown?pool=dc-test');
    const bad=markdown.replace('"unit":"W"','"unit":"kWh"');
    assert.deepEqual(await post('source/preview',{markdown:bad},400),invalid);
    assert.deepEqual(await post('source/save',{markdown:bad},400),invalid);
    assert.equal((await post('edit',{expected:rules.revision,node:{...current,ratedPower:7}},400)).code,'UNKNOWN_FIELD');
    const source=markdown.replace('"value":6000,"unit":"W"','"value":7,"unit":"kW"');
    const diff=await post('source/preview',{markdown:source},200);
    assert.deepEqual(diff.updated,['server-1']);
    const committed=await post('source/save',{markdown:source},200);
    assert.equal(committed.revision,rules.revision+1);
    const tool=await runHarness(home);
    const {pool_id,...toolFailure}=tool.rejected;
    assert.equal(pool_id,'dc-test');
    assert.deepEqual(toolFailure,invalid);
    assert.equal(tool.read.ratedPowerW,7000);
    assert.equal(tool.read.revision,committed.revision);
    await selectPool('plain-test');
    assert.equal(f('domainRelation').disabled,true);
    f('nodes').firstElementChild.click();
    await until(()=>!f('editor').classList.contains('hidden'),'legacy inspector');
    assert.equal(f('domainFields').hidden,true);
    assert.equal(main.win.getComputedStyle(f('domainFields')).display,'none');
    // Simulate a damaged rule binding in this temporary fixture only.
    const db=new DatabaseSync(join(home,'pools','dc-test.sqlite'));
    try{db.exec("UPDATE ontology_binding SET digest='wrong'")}finally{db.close()}
    await tab.win.eval('poll()');
    assert.equal(n('nSave').disabled,true);
    assert.match(n('ontologyValidation').textContent,/ONTOLOGY_UNAVAILABLE/);
    f('sourceView').click();
    await until(()=>f('sourceText').value.includes('plain-test'),'legacy source');
    main.set('body','draft for plain-test');
    main.win.prompt=(_question:string,initial:string)=>initial==='create'?'edit':initial;
    main.win.confirm=(question:string)=>!question.startsWith('Enable')&&!question.startsWith('Discard');
    f('poolManage').click();
    assert.equal(f('poolSelector').value,'plain-test');
    assert.equal(f('body').value,'draft for plain-test');
    main.win.confirm=(question:string)=>!question.startsWith('Enable');
    f('poolManage').click();
    await until(()=>f('poolSelector').value==='dc-test'&&f('nodes').children.length>0,'switch after disabling current pool');
    assert.equal(f('sourceText').value,'');
    assert.equal(f('editor').classList.contains('hidden'),true);
    [...f('nodes').children].find(x=>x.textContent.includes(original.title)).click();
    await until(()=>f('ontologyValidation').textContent.includes('ONTOLOGY_UNAVAILABLE'),'unavailable rule warning');
    assert.equal(f('ratedPower').value,'7');
    assert.equal(f('save').disabled,true);
    assert.equal(f('link').disabled,true);
    // Disabling the final Pool must leave Registry controls usable.
    f('poolManage').click();
    await until(()=>f('poolSelector').options.length===0,'no active pools');
    const answers=['edit','plain-test'];
    main.win.prompt=(_question:string,initial:string)=>answers.shift()??initial;
    main.win.confirm=()=>true;
    f('poolManage').click();
    await until(()=>f('poolSelector').value==='plain-test'&&f('nodes').children.length===1,'re-enable a pool');
    assert.deepEqual(errors,[]);
  }finally{
    for(const w of windows)w.close();
    if(server?.exitCode===null){server.kill('SIGTERM');await once(server,'exit')}
    rmSync(dir,{recursive:true,force:true});
  }
});

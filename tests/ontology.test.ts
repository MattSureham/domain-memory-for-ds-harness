import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MemoryCore } from '../src/core.ts';
import { computingCenter, definitionDigest, resolveRelease, validationError } from '../src/ontology.ts';
import { PoolRegistry, migrateLegacy } from '../src/pools.ts';
import { estimate } from '../domain/computing-center/estimate.ts';

const fact=(id:string)=>({id,kind:'fact' as const,title:id,summary:id,body:'原表错误地写了 7 kWh'});
const typed=(type='Server',value?:number,unit='kW')=>({
  type,properties:value===undefined?{}:{ratedPower:{value,unit}}
});
const dir=()=>mkdtempSync(join(tmpdir(),'ontology-core-'));
const clean=(path:string)=>rmSync(path,{recursive:true,force:true});
function state(c:MemoryCore) {
  return JSON.stringify(c.withSnapshot(()=>({
    snapshot:c.snapshot(),
    history:c.db.prepare('SELECT * FROM history ORDER BY revision').all(),
    meta:c.db.prepare('SELECT * FROM meta ORDER BY key').all()
  })));
}
function rejects(c:MemoryCore,code:string,fn:()=>unknown) {
  const before=state(c);
  assert.throws(fn,{code});
  assert.equal(state(c),before);
}
function enabled() {
  const c=new MemoryCore(':memory:');
  c.enableOntology(0,computingCenter.digest);
  return c;
}

test('pinned definitions, single inheritance, original quantities, missing inputs and literal knowledge',()=>{
  const c=enabled();
  try {
    const info=c.ontologyInfo();
    const release=resolveRelease(computingCenter);
    assert.equal(info.definition?.types.Server.extends,'Equipment');
    assert.equal(definitionDigest(Object.fromEntries(Object.entries(release).reverse())),computingCenter.digest);
    c.put({...fact('s'),semantics:typed()},1);
    assert.equal(c.get('s').ratedPowerW,null);
    assert.deepEqual(c.read('s').node.semantics.properties,{});
    const missing=estimate({serverCount:2,otherItLoadKw:0,pue:1,operatingHours:1,designCapacityFactor:1});
    assert.deepEqual(missing.missing,['wholeServerPowerKw']);
    assert.equal(missing.itLoadKw,null);
    for (const [type,value,unit,watts] of [
      ['Server',7,'kW',7000],['Equipment',7000,'W',7000],['Server',1.001,'kW',1001],['Server',1e-8,'kW',1e-5]
    ] as const) {
      const semantics=typed(type,value,unit);
      c.put({...fact('s'),semantics},c.revision());
      assert.equal(c.get('s').ratedPowerW,watts);
      assert.deepEqual(c.read('s').node.semantics,semantics);
    }
    const saved=c.get('s').semantics;
    c.put({...fact('s'),body:'Legacy tool'},c.revision());
    c.editHuman({...fact('s'),body:'Legacy Inspector'},c.revision());
    assert.deepEqual(c.get('s').semantics,saved);
    for (const kind of ['skill','evidence'] as const) c.put({...fact(kind),kind},c.revision());
    const input={title:'Correction',summary:'Observation',applicability:'all',error:fact('s').body,
      evidence:'表中记录 7 kWh',body:'请核实单位。'};
    const correction=c.submitCorrection('skill',input,c.revision()).value;
    assert.match(c.get(correction.id).body,/7 kWh/);
    c.editHuman({...c.get(correction.id),status:'active'},c.revision());
    assert.equal(c.read('skill').corrections[0].instruction,input.body);
    assert.equal(c.get('evidence').body,fact('s').body);
    assert.equal(c.get('skill').semantics,undefined);
    rejects(c,'INVALID_VALUE',()=>c.submitCorrection('skill',{...input,semantics:typed('Server',0)},c.revision()));
    rejects(c,'UNIT_DIMENSION_MISMATCH',()=>c.editHuman({...c.get(correction.id),semantics:typed('Server',7,'kWh')},c.revision()));
    rejects(c,'RELATION_ENDPOINT',()=>c.editHuman({...c.get(correction.id),kind:'fact'},c.revision()));
  } finally {c.close();}
});

test('invalid writes roll back nodes, semantics, revision and history, including injection after validation',()=>{
  const c=enabled();
  try {
    for(const value of [0,-1,Infinity,NaN,-Infinity,Number.MAX_VALUE,'7',null]) {
      rejects(c,'INVALID_VALUE',()=>c.put({...fact('new'),semantics:typed('Server',value as number)},1));
    }
    for(const unit of ['kWh','w','kw','toString','__proto__','']) {
      rejects(c,'UNIT_DIMENSION_MISMATCH',()=>c.put({...fact('new'),semantics:typed('Server',7,unit)},1));
    }
    rejects(c,'UNKNOWN_FIELD',()=>c.put({...fact('rack'),semantics:typed('Rack',7)},1));
    rejects(c,'INVALID_DOMAIN_TYPE',()=>c.put({...fact('bad'),semantics:typed('constructor')},1));
    c.put({...fact('s'),semantics:typed('Server',7)},1);
    const s=c.get('s');
    try {
      c.editHuman({...s,body:'discard me',semantics:typed('Server',7,'kWh')},2);
      assert.fail('invalid unit accepted');
    } catch(e) {
      const error=validationError(e)!;
      assert.equal(error.code,'UNIT_DIMENSION_MISMATCH');
      assert.equal(error.path,'/nodes/s/semantics/properties/ratedPower/unit');
      assert.equal(error.actual,'kWh');
      assert.deepEqual(error.expected,['W','kW']);
      assert.equal((error.ontology as any).version,'1.0.0');
    }
    assert.deepEqual(c.get('s'),s);
    rejects(c,'INVALID_VALUE',()=>c.editHuman({...s,semantics:null},2));
    rejects(c,'READ_ONLY_FIELD',()=>c.editHuman({...s,ratedPowerW:4000},2));
    rejects(c,'BINDING_MISMATCH',()=>c.editHuman({...s,ontology:null},2));
    rejects(c,'STALE_REVISION',()=>c.editHuman({...s,graphRevision:1},2));
    rejects(c,'SEMANTICS_REQUIRED',()=>c.editHuman({...s,semantics:typed()},2));
    rejects(c,'TYPED_KIND_CHANGE',()=>c.editHuman({...s,kind:'skill'},2));
    rejects(c,'TYPED_KIND_CHANGE',()=>c.put({...s,kind:'skill'},2));
    const doc:any=c.snapshot();
    delete doc.nodes[0].semantics;
    rejects(c,'SEMANTICS_REQUIRED',()=>c.applyBatch(doc,true));
    c.db.exec("CREATE TRIGGER fail_history BEFORE INSERT ON history BEGIN SELECT RAISE(ABORT,'injected failure'); END");
    const before=state(c);
    assert.throws(()=>c.put({...s,semantics:typed('Server',8)},2),/injected failure/);
    assert.equal(state(c),before);
  } finally {c.close();}
});

test('final-state validation covers incident edges, simultaneous edits, deletions and navigation',()=>{
  const c=enabled();
  try {
    c.put({...fact('s'),semantics:typed()},1);
    c.put({...fact('r'),semantics:typed('Rack')},2);
    c.link({from:'r',to:'s',type:'contains'},3);
    c.link({from:'s',to:'r',type:'installedIn'},4);
    for(const type of ['installedIn','corrected_by','supported_by']) {
      rejects(c,'RELATION_ENDPOINT',()=>c.link({from:'r',to:'s',type},5));
    }
    for(const id of ['s','r']) {
      rejects(c,'RELATION_ENDPOINT',()=>c.editHuman({...c.get(id),semantics:typed('Equipment')},5));
    }
    const doc:any=c.snapshot();
    doc.nodes.find((n:any)=>n.id==='s').semantics=typed('Equipment');
    rejects(c,'RELATION_ENDPOINT',()=>c.applyBatch(doc,true));
    doc.edges=doc.edges.filter((e:any)=>e.type!=='installedIn');
    assert.throws(()=>c.applyBatch(doc,false),/confirmation/);
    c.applyBatch(doc,true);
    assert.equal(c.get('s').semantics.type,'Equipment');
    c.put({...fact('s'),semantics:typed()},6);
    const edge={from:'s',to:'r',type:'installedIn'};
    c.link(edge,7);c.unlink(edge,8);c.link(edge,9);
    c.remove('r',10);
    assert.equal(c.snapshot().edges.length,0);
    assert.equal(c.db.prepare('SELECT count(*) AS n FROM node_semantics').get()?.n,1);
    assert.equal(c.get('s').semantics.type,'Server');
  } finally {c.close();}
});

test('two pools share one release, explicit promotion copies original properties and scoped evidence only',()=>{
  const root=dir(),r=new PoolRegistry(join(root,'registry.sqlite'));
  try {
    for (const [id,type] of [['a','independent'],['b','domain'],['c','global']])
      r.create({id,type,name:id,domain:'dc',description:'test',scope:'local'});
    r.bind('first',['a']);r.bind('second',['b']);
    const a=r.allowed('first','a'), b=r.allowed('second','b'), plain=r.open('c');
    try {
      for(const c of [a,b]) c.enableOntology(0,computingCenter.digest);
      a.put({...fact('same'),semantics:typed('Server',7)},1);
      b.put({...fact('same'),semantics:typed('Server',9)},1);
      assert.throws(()=>r.allowed('first','b'),/outside session/);
      assert.equal(a.ontology()?.digest,b.ontology()?.digest);
      assert.equal(a.get('same').ratedPowerW,7000);
      assert.equal(b.get('same').ratedPowerW,9000);
      assert.equal(plain.ontology(),null);
      plain.put(fact('same'),0);
      rejects(plain,'ONTOLOGY_REQUIRED',()=>plain.put({...fact('same'),semantics:typed()},1));
      rejects(plain,'INCOMPATIBLE_PROMOTION',()=>r.promote('a','c','same','evidence',1));
      rejects(b,'STALE_REVISION',()=>r.promote('a','b','same','evidence',1));
      const old=state(a), promoted=r.promote('a','b','same','evidence',2).value;
      assert.equal(state(a),old);
      assert.deepEqual(b.get(promoted.id).semantics,a.get('same').semantics);
      assert.equal(b.get('same').ratedPowerW,9000);
      assert.equal(JSON.parse(b.get(promoted.evidenceId).body).source_ontology.digest,computingCenter.digest);
      assert.equal(b.trace(promoted.id).edges[0].type,'supported_by');
      b.db.exec("CREATE TRIGGER reject_evidence BEFORE INSERT ON edges BEGIN SELECT RAISE(ABORT,'injected'); END");
      const before=state(b);
      assert.throws(()=>r.promote('a','b','same','evidence',3),/injected/);
      assert.equal(state(b),before);
    } finally {a.close();b.close();plain.close();}
  } finally {r.close();clean(root);}
});

test('missing, replaced or incompatible releases and missing binding records cannot downgrade a Pool',()=>{
  const root=dir(),path=join(root,'pool.sqlite'),file=join(root,'definition.json');
  const definition=resolveRelease(computingCenter);
  writeFileSync(file,JSON.stringify(definition));
  const c=new MemoryCore(path,{definitionFile:file});
  try {
    c.enableOntology(0,computingCenter.digest);
    c.put({...fact('s'),semantics:typed('Server',7)},1);
    for(const altered of [null,{...definition,formatVersion:2},{...definition,types:{}},{...definition,version:'0.9'}]) {
      if (altered) writeFileSync(file,JSON.stringify(altered)); else rmSync(file);
      assert.equal(c.ontology()?.available,false);
      assert.equal(c.inspectNode('s').semantics.properties.ratedPower.value,7);
      assert.equal(c.inspectNode('s').ratedPowerW,undefined);
      assert.throws(()=>c.read('s'),{code:'ONTOLOGY_UNAVAILABLE'});
      rejects(c,'ONTOLOGY_UNAVAILABLE',()=>c.put(fact('new'),2));
      rejects(c,'ONTOLOGY_UNAVAILABLE',()=>c.remove('s',2));
    }
    writeFileSync(file,JSON.stringify(definition));
    assert.equal(c.get('s').ratedPowerW,7000);
    c.db.exec("UPDATE ontology_binding SET formatVersion=999");
    rejects(c,'ONTOLOGY_UNAVAILABLE',()=>c.remove('s',2));
    c.db.exec('DELETE FROM ontology_binding');
    assert.equal(c.ontology()?.available,false);
    rejects(c,'ONTOLOGY_UNAVAILABLE',()=>c.put(fact('new'),2));
    assert.equal(c.inspectNode('s').semantics.type,'Server');
  } finally {c.close();clean(root);}
});

test('explicit CLI preflight is read-only, backs up before enabling and invalidates old editors',()=>{
  const root=dir(),path=join(root,'pool.sqlite');
  const cli=(...args:string[])=>spawnSync(process.execPath,['scripts/ontology.ts',...args],{encoding:'utf8'});
  try {
    const c=new MemoryCore(path);
    c.put(fact('s'),0);c.put(fact('r'),1);
    c.db.exec("INSERT INTO edges VALUES('s','r','corrected_by'),('r','s','supported_by')");
    const old=state(c);
    const invalid=cli('preflight',path);
    assert.equal(invalid.status,2,invalid.stderr);
    assert.equal(JSON.parse(invalid.stdout).violations.length,2);
    rejects(c,'RELATION_ENDPOINT',()=>c.enableOntology(2,computingCenter.digest));
    assert.equal(state(c),old);
    assert.equal(c.ontology(),null);
    assert.equal(cli('enable',path,'2',computingCenter.digest).status,1);
    assert.equal(state(c),old);
    c.db.exec('DELETE FROM edges');
    const before=state(c),openPage=c.get('s');
    c.close();
    const bytes=readFileSync(path);
    const report=cli('preflight',path);
    assert.equal(report.status,0,report.stderr);
    assert.equal(JSON.parse(report.stdout).typed,0);
    assert.deepEqual(readFileSync(path),bytes);
    assert.equal(cli('enable',path,'2','bad').status,1);
    const write=cli('enable',path,'2',computingCenter.digest);
    assert.equal(write.status,0,write.stderr);
    const copy=new MemoryCore(JSON.parse(write.stdout).backup,{readOnly:true});
    const bound=new MemoryCore(path);
    try {
      assert.equal(state(copy),before);
      assert.equal(bound.revision(),3);
      assert.equal(bound.ontology()?.generation,3);
      assert.equal(bound.get('s').semantics,undefined);
      rejects(bound,'STALE_REVISION',()=>bound.editHuman({...openPage,body:'stale'},2));
      rejects(bound,'ALREADY_BOUND',()=>bound.enableOntology(3,computingCenter.digest));
      assert.equal(cli('enable',path,'2',computingCenter.digest).status,1);
      assert.equal(bound.revision(),3);
    } finally {copy.close();bound.close();}
  } finally {clean(root);}
});

test('legacy migration validates the exact backup before registering or publishing any destination',async()=>{
  const root=dir(),path=join(root,'old.sqlite'),r=new PoolRegistry(join(root,'registry.sqlite'));
  const c=new MemoryCore(path);
  try {
    c.put(fact('s'),0);c.put(fact('t'),1);
    c.db.exec("INSERT INTO edges VALUES('s','t','corrected_by')");
    await assert.rejects(migrateLegacy(r,path),{code:'RELATION_ENDPOINT'});
    c.db.exec('DELETE FROM edges');
    c.enableOntology(2,computingCenter.digest);
    await assert.rejects(migrateLegacy(r,path),{code:'UNSUPPORTED_EXCHANGE'});
    c.db.exec("UPDATE ontology_binding SET digest='wrong'");
    await assert.rejects(migrateLegacy(r,path),{code:'ONTOLOGY_UNAVAILABLE'});
    assert.equal(r.list().length,0);
    assert.ok(!existsSync(join(root,'pools','computing-center.sqlite')));
    assert.ok(!existsSync(join(root,'legacy-backup.sqlite')));
  } finally {c.close();r.close();clean(root);}
});

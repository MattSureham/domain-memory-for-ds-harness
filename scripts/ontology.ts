import { backup, DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { MemoryCore } from '../src/core.ts';
import { PoolRegistry } from '../src/pools.ts';
import { computingCenter, OntologyError, validationError } from '../src/ontology.ts';

function demo(dir:string) {
  if (!existsSync(dir)) mkdirSync(dir,{recursive:true,mode:0o700});
  if (readdirSync(dir).length) throw Error('Use a new or empty demo directory');
  const path=join(dir,'registry.sqlite');
  const registry=new PoolRegistry(path);
  try {
    registry.create({id:'dc-test',type:'domain',name:'算力中心 · 合成测试',domain:'computing-center',
      description:'Ontology 1.0.0 · 合成服务器与机柜',scope:'仅用于本地功能验证'});
    const c=registry.open('dc-test');
    try {
      c.enableOntology(0,computingCenter.digest);
      c.put({id:'server-1',kind:'fact',title:'测试服务器 01',summary:'合成设备，额定功率待核实',
        body:'## 设备记录\n\n请从铭牌或规格表确认整机额定功率。',status:'active',
        semantics:{type:'Server',properties:{}}},c.revision());
      c.put({id:'rack-1',kind:'fact',title:'测试机柜 A',summary:'合成机柜',body:'用于安装关系测试。',
        status:'active',semantics:{type:'Rack',properties:{}}},c.revision());
      c.link({from:'server-1',to:'rack-1',type:'installedIn'},c.revision());
      c.put({id:'evidence-1',kind:'evidence',title:'原始表格摘录',summary:'错误示例，保留原文',
        body:'原表错误地写了 7 kWh。',status:'active'},c.revision());
      c.link({from:'server-1',to:'evidence-1',type:'supported_by'},c.revision());
      c.submitCorrection('server-1',{title:'核对功率单位',summary:'区分功率与能量',error:'原表错误地写了 7 kWh',
        body:'请核对整机铭牌，用 W 或 kW 记录额定功率。',applicability:'all',evidence:'evidence-1'},c.revision());
    } finally { c.close(); }
    registry.create({id:'plain-test',type:'independent',name:'普通文本 · 未绑定',domain:'notes',
      description:'不启用领域校验的合成测试池',scope:'普通文本'});
    const plain=registry.open('plain-test');
    try { plain.put({id:'server-1',kind:'skill',title:'同名节点 · 普通笔记',summary:'独立测试数据',
      body:'保留原始观察与历史错误，如 7 kWh。',status:'active'},0); }
    finally { plain.close(); }
    const patch=join(dir,'harness.yml');
    writeFileSync(patch,'- insert:\n    - id: domain-memory\n      name: '+JSON.stringify(resolve(import.meta.dirname,'../src/plugin.mjs'))+
      '\n      config:\n        registry: '+JSON.stringify(path)+'\n',{flag:'wx',mode:0o600});
    return {registry:path,patch,pools:registry.list().map(p=>({id:p.id,...registry.stats(p.id)}))};
  } finally {registry.close();}
}

async function main() {
  const [mode,input,rev,digest,...extra]=process.argv.slice(2);
  if (!input || extra.length || !['demo','preflight','enable'].includes(mode) ||
      (mode==='enable' ? (!/^\d+$/.test(rev)||!digest) : rev!==undefined))
    throw Error('Usage: node scripts/ontology.ts demo EMPTY_DIRECTORY | preflight POOL.sqlite | enable POOL.sqlite REVISION DIGEST');
  const path=resolve(input);
  if (mode==='demo') return demo(path);
  if (!existsSync(path)) throw Error('Pool database does not exist');
  const db=new MemoryCore(path,{readOnly:true});
  let backupPath:string;
  try {
    const report=db.preflight();
    if (mode==='preflight') {
      if (report.violations.length) process.exitCode=2;
      return report;
    }
    if (report.active || report.violations.length) throw Error('Already bound or preflight violations. Run preflight for details.');
    if (report.revision!==Number(rev)) throw new OntologyError('STALE_REVISION','/revision',report.revision,rev,null);
    if (digest!==report.candidate.digest) throw new OntologyError('BINDING_MISMATCH','/ontology/digest',report.candidate.digest,digest,null);
    // Unique private directory. No existing file is overwritten. Verify the copy before activation.
    backupPath=join(mkdtempSync(join(dirname(path),'ontology-backup-')),'before.sqlite');
    await backup(db.db,backupPath);
    const copy=new DatabaseSync(backupPath,{readOnly:true});
    try {
      if (copy.prepare('PRAGMA integrity_check').get()?.integrity_check!=='ok' ||
          copy.prepare("SELECT value FROM meta WHERE key='revision'").get()?.value!==report.revision)
        throw Error('Backup integrity or revision check failed. Run preflight again.');
    } finally {copy.close();}
  } finally {db.close();}
  const target=new MemoryCore(path);
  try {return {backup:backupPath,...target.enableOntology(Number(rev),digest)};}
  finally {target.close();}
}

try {console.log(JSON.stringify(await main(),null,2));}
catch(e) {console.error(JSON.stringify(validationError(e)??{error:String(e)}));process.exitCode=1;}

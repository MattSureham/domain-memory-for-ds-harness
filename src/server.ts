import { createServer } from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { MemoryCore } from './core.ts';
import { PoolRegistry } from './pools.ts';
import { OntologyError, validationError } from './ontology.ts';
import { exportMarkdown, parseMarkdown, parseExchangeJson } from './markdown.ts';
import { readFileSync, realpathSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
const path=process.argv[2]; if (!path?.startsWith('/')) throw new Error('Provide an absolute database path');
const port=Number(process.env.DOMAIN_MEMORY_PORT ?? '4318'); if (!Number.isInteger(port)||port<1024||port>65535) throw new Error('invalid port');
const registry=process.env.DOMAIN_MEMORY_REGISTRY ? new PoolRegistry(resolve(process.env.DOMAIN_MEMORY_REGISTRY)) : null;
const db=registry ? null : new MemoryCore(path); const poolCores=new Map<string,MemoryCore>();
const root=resolve(import.meta.dirname,'..');
const assets: Record<string,string> = {'/':'web/index.html','/app.js':'web/app.js','/style.css':'web/style.css','/cytoscape.js':'node_modules/cytoscape/dist/cytoscape.min.js','/dagre.js':'node_modules/dagre/dist/dagre.min.js','/marked.js':'node_modules/marked/lib/marked.umd.js','/node.js':'web/node.js','/document.js':'web/document.js','/view-utils.js':'web/view-utils.js'};
const configPath=resolve(process.env.DOMAIN_MEMORY_CONFIG ?? join(dirname(registry?.path??path),'harness.yml'));
function systemStatus(db:MemoryCore, currentPath:string) {
  let configured: string|null=null, configError: string|null=null;
  try { const doc=parseYaml(readFileSync(configPath,'utf8')); const entries=Array.isArray(doc)?doc.flatMap((x:any)=>x?.insert ?? []):[]; const entry=entries.find((x:any)=>x?.id==='domain-memory'); const source=registry ? entry?.config?.registry : entry?.config?.database; configured=typeof source==='string'?source:null; if(!configured) configError='配置中未找到 domain-memory 数据库'; } catch(e) { configError=e instanceof Error?e.message:'无法读取配置'; }
  let same: boolean|null=null; if(configured && configured.startsWith('/')) { try { same=realpathSync(configured)===realpathSync(registry?.path??currentPath); } catch { same=null; } }
  const counts=db.db.prepare('SELECT (SELECT count(*) FROM nodes) AS nodes,(SELECT count(*) FROM edges) AS edges').get();
  return {database:resolve(currentPath),connected:true,revision:db.revision(),counts,configPath,configuredDatabase:configured,sameSource:same,configError};
}
 const token=randomBytes(32).toString('hex');
const server=createServer(async(req,res)=>{
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');
  const hosts=['127.0.0.1:'+port,'localhost:'+port];if(!hosts.includes(req.headers.host??'')){res.writeHead(403).end('invalid host');return;}
  const origin=req.headers.origin;if(origin && !hosts.some(h=>origin==='http://'+h)){res.writeHead(403).end('invalid origin');return;}
  try{const u=new URL(req.url??'/',`http://127.0.0.1:${port}`);const nodeRoute=/^\/pool\/([^/]+)\/node\/([^/]+)$/.exec(u.pathname);
    if(req.method==='GET' && nodeRoute && nodeRoute.slice(1).every(part=>{try{return /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(decodeURIComponent(part))}catch{return false}})){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(readFileSync(join(root,'web/node.html')));return;}
    if(req.method==='GET' && assets[u.pathname]){res.setHeader('Content-Type',u.pathname==='/'?'text/html; charset=utf-8':u.pathname.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8');res.end(readFileSync(join(root,assets[u.pathname])));return;}
    res.setHeader('Content-Type','application/json; charset=utf-8');const supplied=req.headers['x-domain-token'];if(typeof supplied!=='string'||supplied.length!==token.length||!timingSafeEqual(Buffer.from(supplied),Buffer.from(token))){res.writeHead(403).end('{"error":"unauthorized"}');return;}
    if(req.method==='GET'&&u.pathname==='/api/pools'){res.end(JSON.stringify(registry ? registry.list().map(p=>({...p,...(p.enabled ? registry.stats(p.id) : {})})) : []));return;}
    if(req.method==='GET'&&u.pathname==='/api/sessions'){res.end(JSON.stringify(registry ? registry.db.prepare('SELECT * FROM sessions ORDER BY updated_at DESC LIMIT 100').all().map((x:any)=>({...x,pools:JSON.parse(x.pools)})) : []));return;}
    const poolId=u.searchParams.get('pool'); let current=db, currentPath=path;
    const registryOnly=req.method==='POST' && ['/api/pools/create','/api/pools/update'].includes(u.pathname);
    if(registry && !registryOnly && !poolId)throw Error('pool required');
    if(registry && !registryOnly && poolId){const p=registry.get(poolId);if(!p.enabled)throw Error('pool disabled');currentPath=p.database_path;if(!poolCores.has(poolId))poolCores.set(poolId,registry.open(poolId));current=poolCores.get(poolId)!;}
    const selectedDb=current!;
    if(req.method==='GET'&&u.pathname==='/api/ontology'){res.end(JSON.stringify(selectedDb.ontologyInfo()));return;}
    if(req.method==='GET'&&u.pathname==='/api/document'){res.end(JSON.stringify(selectedDb.snapshot()));return;}
    if(req.method==='GET'&&u.pathname==='/api/markdown'){res.end(JSON.stringify({markdown:exportMarkdown(poolId||'legacy',selectedDb.snapshot(),u.searchParams.get('node')||undefined)}));return;}
    if(req.method==='GET'&&u.pathname==='/api/status'){res.end(JSON.stringify(selectedDb.withSnapshot(()=>({...systemStatus(selectedDb,currentPath),ontology:selectedDb.ontology()}))));return;}
    if(req.method==='GET'&&u.pathname==='/api/activity'){res.end(JSON.stringify(selectedDb.db.prepare('SELECT revision,time,action,data FROM history ORDER BY revision DESC LIMIT 100').all()));return;}
    if(req.method==='GET'&&u.pathname==='/api/retrieval'){res.end(JSON.stringify(selectedDb.db.prepare('SELECT * FROM retrieval_trace ORDER BY id DESC LIMIT 100').all()));return;}
    if(req.method==='GET'&&u.pathname==='/api/graph'){res.end(JSON.stringify(selectedDb.graph()));return;}
    if(req.method==='GET'&&u.pathname==='/api/node'){const n=selectedDb.inspectNode(u.searchParams.get('id')??'');if(!n){res.writeHead(404).end('{"error":"not found"}');return;}res.end(JSON.stringify(n));return;}
    if(req.method==='POST'){
      if(!origin){res.writeHead(403).end('{"error":"origin required"}');return;}
      req.setEncoding('utf8');let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>(u.pathname.startsWith('/api/source/')?12_000_000:65536))throw Error('request too large');}const body=parseExchangeJson(raw,'request');let result;
      // Accept read-only fields echoed by older clients. Reject misplaced typed
      // data instead of returning success after silently discarding it.
      const checkKeys=(obj:any,allowed:string[],path:string)=>{
        if (!obj || typeof obj!=='object' || Array.isArray(obj)) throw Error('invalid request');
        for(const key of Object.keys(obj)) if(!allowed.includes(key))
          throw new OntologyError('UNKNOWN_FIELD',path+'/'+key,allowed,key,selectedDb.ontology());
      };
      if(u.pathname==='/api/edit'||u.pathname==='/api/create'){
        checkKeys(body,['expected','node'],'');
        checkKeys(body.node,['id','kind','title','summary','body','applicability','status','revision',
          'semantics','ratedPowerW','ontology','graphRevision'],'/node');
      }
      if(u.pathname==='/api/link'||u.pathname==='/api/unlink'){
        checkKeys(body,['expected','edge'],'');
        checkKeys(body.edge,['from','to','type'],'/edge');
      }
      if(u.pathname==='/api/source/preview'||u.pathname==='/api/source/save'){const doc=parseMarkdown(body.markdown);if(doc.pool_id!==(poolId||'legacy'))throw Error('pool mismatch');result=u.pathname.endsWith('preview')?selectedDb.batchPreview(doc):selectedDb.applyBatch(doc,body.allowDelete);}
      else if(u.pathname==='/api/pools/create'){if(!registry)throw Error('registry not configured');result=registry.create(body.pool);}
      else if(u.pathname==='/api/pools/update'){if(!registry)throw Error('registry not configured');result=registry.update(body.id,body.pool);}
      else if(u.pathname==='/api/promote'){if(!registry)throw Error('registry not configured');result=registry.promote(body.source,body.target,body.id,body.evidence,body.expected);}
      else if(u.pathname==='/api/edit')result=selectedDb.editHuman(body.node,body.expected);
      else if(u.pathname==='/api/create')result=selectedDb.put(body.node,body.expected);
      else if(u.pathname==='/api/delete')result=selectedDb.remove(body.id,body.expected);
      else if(u.pathname==='/api/link')result=selectedDb.link(body.edge,body.expected);
      else if(u.pathname==='/api/unlink')result=selectedDb.unlink(body.edge,body.expected);
      else {res.writeHead(404).end('{}');return;}res.end(JSON.stringify(result));return;
    }res.writeHead(404).end('{}');
  }catch(e){res.writeHead(400).end(JSON.stringify(validationError(e)??{error:e instanceof Error?e.message:'invalid request'}));}
});
let bootstrapDir:string|undefined;
server.listen(port,'127.0.0.1',()=>{bootstrapDir=mkdtempSync(join(tmpdir(),'domain-memory-url-'));const urlFile=join(bootstrapDir,'url');writeFileSync(urlFile,`http://127.0.0.1:${port}/#${token}`,{mode:0o600,flag:'wx'});console.log(`Domain Memory URL file: ${urlFile}`);console.log(`Open with: open "$(cat '${urlFile}')"`)});
process.on('exit',()=>{if(bootstrapDir)rmSync(bootstrapDir,{recursive:true,force:true})});
function stop(){server.close(()=>{db?.close();for(const c of poolCores.values())c.close();registry?.close();process.exit(0)})}process.on('SIGTERM',stop);process.on('SIGINT',stop);

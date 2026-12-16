'use strict';
let activeView='graph',documentData=null,docPool='',sourcePreview=null,sourceLoad=0;
window.sourceDirty=false;
function extraLanguage(){applyViewLanguage();if(activeView==='document'&&documentData)renderDocument()}
document.addEventListener('studio-language',extraLanguage);
document.addEventListener('studio-pool-change',()=>{
  ++sourceLoad;
  documentData=null;docPool='';sourcePreview=null;window.sourceDirty=false;
  $('sourceText').value='';$('sourceDiff').textContent='';$('documentContent').replaceChildren();
  if(poolId&&activeView==='source')loadSource();
});
document.addEventListener('studio-refresh',()=>{if(activeView==='document')loadDocument()});
function nodeUrl(id,edit=false){return '/pool/'+encodeURIComponent(poolId||'legacy')+'/node/'+encodeURIComponent(id)+(edit?'#edit':'')}
function openNodeTab(id,edit=false){window.open(nodeUrl(id,edit),'_blank')}
$('openNode').onclick=()=>selected&&openNodeTab(selected.id);
$('editNode').onclick=()=>selected&&openNodeTab(selected.id,true);
async function exportPool(ext,node){try{const d=await api('/api/markdown'+(node?'?node='+encodeURIComponent(node):''));downloadText((node||poolId||'memory')+'.'+ext,d.markdown)}catch(e){alert(vt('sourceFailure')+viewError(e))}}
$('exportNode').onclick=()=>selected&&exportPool('md',selected.id);$('exportMd').onclick=()=>exportPool('md');$('exportTxt').onclick=()=>exportPool('txt');
async function switchView(view){if(activeView==='source'&&window.sourceDirty&&view!=='source'&&!confirm(vt('sourceDirty')))return;activeView=view;$('graphWrap').classList.toggle('hidden',view!=='graph');$('documentPane').classList.toggle('hidden',view!=='document');$('sourcePane').classList.toggle('hidden',view!=='source');if(view!=='source')window.sourceDirty=false;if(view==='document')await loadDocument();if(view==='source')await loadSource();if(view==='graph'&&cy)cy.resize?.()}
$('graphView').onclick=()=>switchView('graph');$('documentView').onclick=()=>switchView('document');$('sourceView').onclick=()=>switchView('source');
async function loadDocument(){try{const requested=poolId;const data=await api('/api/document');if(requested!==poolId)return;if(documentData&&docPool===requested&&documentData.revision>=data.revision)return;documentData=data;docPool=requested;renderDocument()}catch(e){$('documentContent').textContent=vt('sourceFailure')+viewError(e)}}
function renderDocument(){if(!documentData||docPool!==poolId)return;const box=$('documentContent'),find=$('documentSearch').value.toLocaleLowerCase(),openState=new Map([...box.querySelectorAll('details[id]')].map(d=>[d.id,d.open])),byId=new Map(documentData.nodes.map(n=>[n.id,n])),children=new Map(documentData.nodes.map(n=>[n.id,[]])),indegree=new Set(),seen=new Set();for(const e of documentData.edges)if(e.type==='contains'&&children.has(e.source)&&children.has(e.target)){children.get(e.source).push(e.target);indegree.add(e.target)}box.replaceChildren();let matches=0;function walk(id,parent){const n=byId.get(id);if(!n)return;if(seen.has(id)){const ref=document.createElement('button');ref.textContent=vt('reference')+': '+n.title+' · '+n.id;ref.onclick=()=>document.getElementById('doc-'+n.id)?.scrollIntoView();parent.append(ref);return}seen.add(id);const details=document.createElement('details');details.id='doc-'+id;details.open=openState.get(details.id)??true;const summary=document.createElement('summary');summary.textContent=n.title+' · '+n.id+' · '+label('kinds',n.kind)+' · '+label('statuses',n.status)+(n.semantics?' · '+domainSummary(n.semantics):'');details.append(summary);const meta=document.createElement('p');meta.textContent=n.summary+' · '+vt('applicability')+': '+n.applicability;details.append(meta);const content=document.createElement('div');content.className='markdown-body';let body=n.body,correction=null;if(n.kind==='correction'){try{const parsed=JSON.parse(body);if(parsed&&typeof parsed.guidance==='string'){body=parsed.guidance;correction=parsed}}catch{}}renderMarkdown(content,body);details.append(content);if(correction){for(const [key,labelKey] of [['historical_error','historical'],['evidence','evidence']]){if(key in correction){const heading=document.createElement('strong');heading.textContent=vt(labelKey);const field=document.createElement('pre');field.textContent=typeof correction[key]==='string'?correction[key]:JSON.stringify(correction[key],null,2);details.append(heading,field)}}const raw=document.createElement('details'),heading=document.createElement('summary'),pre=document.createElement('pre');heading.textContent=vt('rawCorrection');pre.textContent=n.body;raw.append(heading,pre);details.append(raw)}for(const e of documentData.edges.filter(e=>(e.source===id||e.target===id)&&e.type!=='contains')){const other=e.source===id?e.target:e.source;const line=document.createElement('button');line.textContent=label('relations',e.type)+(e.source===id?' → ':' ← ')+(byId.get(other)?.title||other)+' · '+other;line.onclick=()=>document.getElementById('doc-'+other)?.scrollIntoView();details.append(line)}for(const child of children.get(id)||[])walk(child,details);const own=(n.title+' '+n.summary+' '+n.body+' '+n.id).toLocaleLowerCase().includes(find);if(own)matches++;if(find&&!own&&![...details.children].some(child=>child.matches('details[id]')&&!child.hidden))details.hidden=true;parent.append(details)}for(const n of documentData.nodes)if(!indegree.has(n.id))walk(n.id,box);for(const n of documentData.nodes)if(!seen.has(n.id))walk(n.id,box);if(find&&!matches){const p=document.createElement('p');p.textContent=vt('searchNo');box.append(p)}}
$('documentSearch').oninput=renderDocument;
async function loadSource(){const request=++sourceLoad,requested=poolId;$('sourceText').disabled=true;try{const d=await api('/api/markdown');if(request!==sourceLoad||requested!==poolId||activeView!=='source')return;$('sourceText').value=d.markdown;window.sourceDirty=false;sourcePreview=null;$('sourceDiff').textContent=''}catch(e){if(request===sourceLoad)$('sourceDiff').textContent=vt('sourceFailure')+viewError(e)}finally{if(request===sourceLoad)$('sourceText').disabled=false}}
$('sourceText').oninput=()=>{window.sourceDirty=true;sourcePreview=null};
async function previewSource(){
  const generation=sourceLoad,md=$('sourceText').value;
  try{
    const diff=await post('/api/source/preview',{markdown:md});
    if(generation!==sourceLoad||md!==$('sourceText').value)return null;
    sourcePreview={md,diff};$('sourceDiff').textContent=[vt('diff'),...['added','updated','deleted','linksAdded','linksRemoved','changes'].map((key,i)=>vt(['nodesAdded','nodesUpdated','nodesDeleted','linksAdded','linksRemoved','fieldChanges'][i])+': '+JSON.stringify(diff[key],null,2))].join('\n');return sourcePreview}catch(e){if(generation!==sourceLoad||md!==$('sourceText').value)return null;sourcePreview=null;$('sourceDiff').textContent=vt('sourceFailure')+viewError(e);return null}}
$('previewDiff').onclick=previewSource;
$('saveSource').onclick=async()=>{
  if(!sourcePreview||sourcePreview.md!==$('sourceText').value){await previewSource();return}
  const preview=sourcePreview,generation=sourceLoad,d=preview.diff;
  if((d.deleted.length||d.linksRemoved.length)&&!confirm(vt('confirmDelete')))return;
  try{
    await post('/api/source/save',{markdown:preview.md,allowDelete:true});
    if(generation!==sourceLoad||preview!==sourcePreview)return;
    window.sourceDirty=false;
    await refresh();
    if(generation!==sourceLoad||preview!==sourcePreview||activeView!=='source')return;
    const reload=loadSource(),request=sourceLoad;
    await reload;
    if(request===sourceLoad&&!window.sourceDirty&&!sourcePreview)$('sourceDiff').textContent=vt('sourceSaved');
  }catch(e){
    if(generation===sourceLoad&&preview===sourcePreview)$('sourceDiff').textContent=vt('sourceFailure')+viewError(e);
  }
};
$('importMd').onchange=async e=>{
  const file=e.target.files?.[0];
  if(!file)return;
  if(window.sourceDirty&&!confirm(vt('sourceDirty'))){e.target.value='';return}
  const generation=++sourceLoad;
  try{
    activeView='source';
    $('graphWrap').classList.add('hidden');$('documentPane').classList.add('hidden');$('sourcePane').classList.remove('hidden');
    $('sourceText').disabled=true;
    const imported=await file.text();
    if(generation!==sourceLoad||activeView!=='source')return;
    $('sourceText').value=imported;window.sourceDirty=true;sourcePreview=null;
    await previewSource();
  }catch(err){
    if(generation===sourceLoad)$('sourceDiff').textContent=vt('sourceFailure')+viewError(err);
  }finally{
    if(generation===sourceLoad)$('sourceText').disabled=false;
    e.target.value='';
  }
};
window.addEventListener('beforeunload',e=>{if(window.sourceDirty){e.preventDefault();e.returnValue=''}});
applyViewLanguage();

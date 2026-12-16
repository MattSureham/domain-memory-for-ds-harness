'use strict';
const $=id=>document.getElementById(id),parts=location.pathname.split('/'),pool=decodeURIComponent(parts[2]),nodeId=decodeURIComponent(parts[4]);let token='';try{token=sessionStorage.getItem('domain-memory-access-token')||''}catch{}const startingMode=location.hash==='#edit'?'edit':'read';history.replaceState(null,'',location.pathname);let current=null,poolRevision=null,dirty=false,mode=startingMode,correctionPrior=null,correctionFields=null,bodyBaseline='',relatedEdges=[],relatedNodes=[];
async function request(path,options={}){path+=(path.includes('?')?'&':'?')+'pool='+encodeURIComponent(pool);options.headers={...(options.headers||{}),'x-domain-token':token};const r=await fetch(path,options),v=await r.json();if(!r.ok)throw Object.assign(Error(v.error||'request failed'),v);return v}
let saveError=null,saving=false,loadGeneration=0,currentBinding=null;
const domainEditor=createDomainEditor($('domainEditor'),markChanged);
function markChanged(){
  dirty=true;saveError=null;
  $('nodeNotice').textContent=vt('unsaved');
}
function showSaveError(error){
  saveError=error;
  $('nodeNotice').textContent=vt('error')+viewError(error);
  domainEditor.report(error);
}
function labels(){applyViewLanguage();document.documentElement.lang=viewLang()==='zh'?'zh-CN':'en';$('nodeLanguage').title=vt('language');for(const [id,values] of [['nKind',{topic:['主题','Topic'],skill:['技能','Skill'],fact:['事实','Fact'],episode:['经验','Experience'],correction:['纠错','Correction'],evidence:['证据','Evidence']}],['nStatus',{draft:['草稿','Draft'],pending:['待审核','Pending review'],active:['生效','Active'],rejected:['已拒绝','Rejected'],superseded:['已替代','Superseded']}]])for(const opt of $(id).options){if(!opt.hasAttribute('value'))opt.value=opt.textContent;opt.textContent=values[opt.value][viewLang()==='zh'?0:1]}if(current){routeInfo();showRelations()}domainEditor.render();if(saveError)showSaveError(saveError);else if(dirty)$('nodeNotice').textContent=vt('unsaved')}
function routeInfo(){$('routeInfo').textContent=vt('pool')+': '+pool+' · '+vt('node')+': '+nodeId+' · '+vt('revision')+': '+current.revision+' · '+vt('poolRevision')+': '+poolRevision}
function setMode(v){mode=v;const editing=v!=='read'&&!saving&&currentBinding?.available!==false;domainEditor.setEditing(editing);for(const id of ['nTitle','nSummary','nKind','nStatus','nApplicability','nHistorical','nEvidence','nBody'])$(id).disabled=!editing;$('nSave').disabled=!editing;$('bodyField').classList.toggle('hidden',v==='read');$('nPreview').classList.toggle('hidden',v==='edit');$('editorSplit').classList.toggle('editor-split',v==='split');renderMarkdown($('nPreview'),$('nBody').value)}
function correctionVisibility(){$('nCorrection').classList.toggle('hidden',$('nKind').value!=='correction')}
function fill(n,revision,edges,nodes,binding){saveError=null;currentBinding=binding;domainEditor.fill(n,binding);current=n;poolRevision=revision;correctionPrior=null;for(const [id,key] of [['nTitle','title'],['nSummary','summary'],['nKind','kind'],['nStatus','status'],['nApplicability','applicability']])$(id).value=n[key];let body=n.body;$('nHistorical').value='';$('nEvidence').value='';if(n.kind==='correction'){try{const c=JSON.parse(n.body);if(c&&typeof c.guidance==='string'){correctionPrior=c;body=c.guidance;$('nHistorical').value=typeof c.historical_error==='string'?c.historical_error:JSON.stringify(c.historical_error??'');$('nEvidence').value=typeof c.evidence==='string'?c.evidence:JSON.stringify(c.evidence??'')}}catch{}}$('nBody').value=body;bodyBaseline=$('nBody').value;correctionFields={guidance:bodyBaseline,historical_error:$('nHistorical').value,evidence:$('nEvidence').value};correctionVisibility();relatedEdges=edges;relatedNodes=nodes;showRelations();dirty=false;$('nodeNotice').textContent='';labels();setMode(mode)}
function showRelations(){const rel=$('nRelations');rel.replaceChildren();for(const e of relatedEdges.filter(e=>e.source===nodeId||e.target===nodeId)){const id=e.source===nodeId?e.target:e.source,link=document.createElement('a');link.href='/pool/'+encodeURIComponent(pool)+'/node/'+encodeURIComponent(id);link.textContent=(e.source===nodeId?'→ ':'← ')+viewRelation(e.type)+' · '+(relatedNodes.find(n=>n.id===id)?.title||id)+' · '+id;const row=document.createElement('p');row.append(link);rel.append(row)}}
async function load(){
  const generation=++loadGeneration;
  const data=await request('/api/document');
  if(generation!==loadGeneration)return;
  const node=data.nodes.find(n=>n.id===nodeId);
  if(!node)throw Error('node not found');
  fill(node,data.revision,data.edges,data.nodes,data.ontology);
}
async function poll(){
  if(saving)return;
  const generation=loadGeneration;
  try{
    const data=await request('/api/document');
    if(saving||generation!==loadGeneration||data.revision<poolRevision)return;
    if(!current||data.revision!==poolRevision||currentBinding?.available!==data.ontology?.available){
      if(dirty){
        if(currentBinding&&data.ontology&&currentBinding.available!==data.ontology.available){
          currentBinding=data.ontology;
          domainEditor.availability(currentBinding);
          setMode(mode);
        }
        // A polling tick after a rejected save must not replace the actionable
        // revision conflict or field error with a generic change notification.
        if(!saveError)$('nodeNotice').textContent=vt('external');
      }else{
        const node=data.nodes.find(n=>n.id===nodeId);
        if(node)fill(node,data.revision,data.edges,data.nodes,data.ontology);
        else $('nodeNotice').textContent=vt('error')+viewError(Error('node not found'));
      }
    }
  }catch(e){if(!saveError)$('nodeNotice').textContent=vt('error')+viewError(e)}
}
$('readMode').onclick=()=>setMode('read');$('nodeEditMode').onclick=()=>setMode('edit');$('splitMode').onclick=()=>setMode('split');$('nodeLanguage').onclick=()=>{try{localStorage.setItem('domain-memory-language',viewLang()==='zh'?'en':'zh')}catch{}labels()};$('reloadNode').onclick=async()=>{if(dirty&&!confirm(vt('confirmReload')))return;try{await load()}catch(e){$('nodeNotice').textContent=vt('error')+viewError(e)}};
for(const id of ['nTitle','nSummary','nKind','nStatus','nApplicability','nHistorical','nEvidence','nBody'])$(id).addEventListener('input',()=>{markChanged();correctionVisibility();renderMarkdown($('nPreview'),$('nBody').value)});
$('nSave').onclick=async()=>{if(!current||saving)return;let body=$('nBody').value;if($('nKind').value===current.kind&&current.kind!=='correction'&&body===bodyBaseline)body=current.body;if($('nKind').value==='correction'&&(correctionPrior||$('nHistorical').value||$('nEvidence').value)){const values={guidance:body,historical_error:$('nHistorical').value,evidence:$('nEvidence').value};if(correctionPrior&&Object.keys(values).every(k=>values[k]===correctionFields[k]))body=current.body;else{const payload={...correctionPrior};for(const key of Object.keys(values))if(!correctionPrior||values[key]!==correctionFields[key])payload[key]=values[key];body=JSON.stringify(payload)}}try{
    saving=true;++loadGeneration;setMode(mode);
    await request('/api/edit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({expected:poolRevision,node:{id:current.id,...domainEditor.fields(),title:$('nTitle').value,summary:$('nSummary').value,kind:$('nKind').value,status:$('nStatus').value,applicability:$('nApplicability').value,body}})});await load();
    $('nodeNotice').textContent=vt('saved');
  }catch(e){showSaveError(e)}
  finally{saving=false;setMode(mode)}
};
$('exportSingle').onclick=async()=>{try{const data=await request('/api/markdown?node='+encodeURIComponent(nodeId));downloadText(nodeId+'.md',data.markdown)}catch(e){$('nodeNotice').textContent=vt('error')+viewError(e)}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});labels();if(token){load().catch(e=>$('nodeNotice').textContent=vt('error')+viewError(e));setInterval(poll,5000)}else $('nodeNotice').textContent=vt('error')+'Token';

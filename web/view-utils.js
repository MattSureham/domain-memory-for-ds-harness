'use strict';
const viewStrings={zh:{openNew:'新标签页阅读',editNew:'新标签页编辑',graphView:'图谱视图',documentView:'文档视图',sourceView:'源码视图',searchFull:'全文搜索',exportNode:'导出节点 Markdown',exportMd:'导出池 Markdown',exportTxt:'导出池 TXT',importMd:'导入 Markdown',previewDiff:'预览差异',saveSource:'保存源码',sourceDirty:'源码有未保存更改，确定离开？',confirmDelete:'差异包含删除节点或关系，确定提交？',sourceSaved:'源码已保存',sourceFailure:'操作失败：',readMode:'阅读',editMode:'编辑',splitMode:'分栏',save:'保存',unsaved:'未保存',saved:'已保存',external:'数据已变更；请重新加载后保存。',reload:'重新加载',discard:'放弃未保存的更改？',relations:'关联节点',rawCorrection:'完整纠错记录',revision:'节点 Revision',poolRevision:'池 Revision',kind:'类型',status:'状态',title:'标题',summary:'摘要',applicability:'适用范围',body:'正文 / 当前有效指导',historical:'历史错误',evidence:'证据来源',none:'无',reference:'引用',searchNo:'没有匹配内容',confirmReload:'当前编辑未保存，放弃并重新加载？',diff:'差异预览',nodesAdded:'新增节点',nodesUpdated:'修改节点',nodesDeleted:'删除节点',linksAdded:'新增关系',linksRemoved:'删除关系',fieldChanges:'字段更改',diffNone:'没有变更',sourceLoading:'正在加载…',language:'切换到英文',pool:'记忆池',node:'节点',error:'错误：'},en:{openNew:'Open in New Tab',editNew:'Edit in New Tab',graphView:'Graph View',documentView:'Document View',sourceView:'Source View',searchFull:'Search full text',exportNode:'Export node Markdown',exportMd:'Export pool Markdown',exportTxt:'Export pool TXT',importMd:'Import Markdown',previewDiff:'Preview diff',saveSource:'Save source',sourceDirty:'Source has unsaved changes. Discard them?',confirmDelete:'This change deletes nodes or relationships. Continue?',sourceSaved:'Source saved',sourceFailure:'Operation failed: ',readMode:'Read',editMode:'Edit',splitMode:'Split',save:'Save',unsaved:'Unsaved',saved:'Saved',external:'Data has changed. Reload before saving.',reload:'Reload',discard:'Discard unsaved changes?',relations:'Related nodes',rawCorrection:'Complete correction record',revision:'Node revision',poolRevision:'Pool revision',kind:'Type',status:'Status',title:'Title',summary:'Summary',applicability:'Applicability',body:'Content / Current guidance',historical:'Historical error',evidence:'Evidence',none:'None',reference:'Reference',searchNo:'No matches',confirmReload:'Discard unsaved edits and reload?',diff:'Diff preview',nodesAdded:'Nodes added',nodesUpdated:'Nodes updated',nodesDeleted:'Nodes deleted',linksAdded:'Relationships added',linksRemoved:'Relationships removed',fieldChanges:'Field changes',diffNone:'No changes',sourceLoading:'Loading…',language:'Switch to Chinese',pool:'Pool',node:'Node',error:'Error: '}};
function viewLang(){try{return localStorage.getItem('domain-memory-language')==='en'?'en':'zh'}catch{return'zh'}}
function vt(key){return viewStrings[viewLang()][key]||key}
function applyViewLanguage(){document.querySelectorAll('[data-view-i18n]').forEach(e=>e.textContent=vt(e.dataset.viewI18n));document.querySelectorAll('[data-view-placeholder]').forEach(e=>e.placeholder=vt(e.dataset.viewPlaceholder));}
function renderMarkdown(target,text){const doc=new DOMParser().parseFromString(marked.parse(text||''),'text/html');doc.querySelectorAll('script,style,iframe,object,embed,form,link,meta,img,svg,math').forEach(x=>x.remove());doc.querySelectorAll('*').forEach(x=>{for(const a of [...x.attributes])x.removeAttribute(a.name)});for(const code of doc.querySelectorAll('pre code')){const source=code.textContent;code.replaceChildren();const re=/(\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|let|var|function|return|if|else|class|def|import|from|for|while|true|false|null|SELECT|FROM|WHERE)\b|\b\d+(?:\.\d+)?\b)/g;let pos=0,m;while((m=re.exec(source))){code.append(document.createTextNode(source.slice(pos,m.index)));const span=doc.createElement('span');span.className=m[0].startsWith('//')||m[0].startsWith('#')?'syntax-comment':/^['"]/.test(m[0])?'syntax-string':/^\d/.test(m[0])?'syntax-number':'syntax-keyword';span.textContent=m[0];code.append(span);pos=re.lastIndex}code.append(document.createTextNode(source.slice(pos)))}target.replaceChildren(...doc.body.childNodes)}
function downloadText(name,text){const blob=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
const viewErrors={zh:{'stale revision':'池 Revision 已变化，请重新加载并重新应用修改','stale node revision':'节点 Revision 已变化','pool mismatch':'文件属于其他记忆池','invalid markdown size':'文件过大或格式无效','invalid markdown header':'Markdown 标头无效','invalid markdown metadata':'Markdown 元数据无效','invalid node metadata':'节点元数据无效','unterminated markdown body':'Markdown 正文缺少结束标记','invalid markdown relationships':'关系格式无效','invalid batch':'批量数据无效','duplicate node':'节点 ID 重复','missing relation target':'关系引用了不存在的节点','invalid relation':'关系类型无效','duplicate relation':'关系重复','navigation cycle':'包含关系存在循环','deletion confirmation required':'需要确认删除','node not found':'节点不存在','invalid node type or status':'节点类型或状态无效','invalid id':'节点 ID 无效','invalid title':'标题无效','invalid summary':'摘要无效','invalid body':'正文无效','invalid applicability':'适用范围无效','unauthorized':'访问 token 无效，请使用启动地址重新打开'},en:{'stale revision':'The pool revision changed. Reload and reapply your edits.','stale node revision':'The node revision changed','pool mismatch':'This document belongs to another pool','unauthorized':'The access token is invalid. Reopen the startup address.'}};
Object.assign(viewErrors.zh,{
  'duplicate key in node metadata':'节点元数据包含重复字段','duplicate key in markdown metadata':'Markdown 元数据包含重复字段',
  'duplicate key in markdown relationships':'Markdown 关系包含重复字段'
});
function viewError(error){return domainErrorText(error)||viewErrors[viewLang()][error?.message]||error?.message||vt('error')}

const viewRelations={zh:{contains:'包含',corrected_by:'由其纠错',depends_on:'依赖',supported_by:'证据支持',derived_from:'派生自',supersedes:'替代',contradicts:'矛盾',related_to:'关联',installedIn:'安装于'},en:{contains:'Contains',corrected_by:'Corrected by',depends_on:'Depends on',supported_by:'Supported by',derived_from:'Derived from',supersedes:'Supersedes',contradicts:'Contradicts',related_to:'Related to',installedIn:'Installed in'}};
function viewRelation(value){return viewRelations[viewLang()][value]||value}

// Shared by the Inspector, node page and Source error renderer. Identifiers and
// original quantities are data, so language changes only touch their labels.
Object.assign(viewStrings.zh,{
  ontology:'领域规则',unbound:'未绑定领域规则',rulesUnavailable:'规则不可用，无法保存。',rules:'查看规则',
  domainType:'领域类型',untyped:'普通文本（不指定类型）',ratedPower:'额定功率',unit:'单位',unknownValue:'未知',
  noPower:'额定功率未知，计算时需要补充。',canonical:'规范值',validFields:'已保存的结构化字段符合规则',
  pendingFields:'结构化字段将在保存时校验',powerRule:'额定功率可留空。填写时需使用正数，单位为 W 或 kW。已保存的数值不能清空。',
  domainRule:'Server 继承 Equipment 的额定功率属性。installedIn 仅允许从 Server 指向 Rack。',
  UNIT_DIMENSION_MISMATCH:'额定功率的单位应为 W 或 kW。',INVALID_VALUE:'额定功率必须为有限正数。',
  RELATION_ENDPOINT:'关系两端的类型不符合规则。',ONTOLOGY_UNAVAILABLE:'当前规则不可用，无法保存。',
  STALE_REVISION:'池 Revision 已变化，请重新加载后重新应用修改。',validationIssue:'领域校验失败',
  POWER_REQUIRED:'请保留已有的额定功率，不能清空。',DOMAIN_REQUIRED:'请选择领域类型。',
  UNSUPPORTED_EXCHANGE:'当前交换格式不支持此字段或规则绑定。',INVALID_DOMAIN_TYPE:'请核对领域类型。',
  UNKNOWN_FIELD:'该类型不支持此属性。',ONTOLOGY_REQUIRED:'请使用已绑定规则的记忆池。',TYPED_KIND_CHANGE:'不能更改已指定领域类型的节点类别。',
  SEMANTICS_REQUIRED:'请保留已有的类型与属性。',INCOMPATIBLE_PROMOTION:'来源与目标的领域规则不兼容。',BINDING_MISMATCH:'规则绑定不匹配，请重新加载。',
  READ_ONLY_FIELD:'请编辑原始额定功率，规范值由系统计算。',INVALID_RELATION:'关系类型无效。',
  expectedRule:'要求',actualValue:'输入'
});
Object.assign(viewStrings.en,{
  ontology:'Domain rules',unbound:'No domain rules bound',rulesUnavailable:'Rules unavailable. Saving is blocked.',rules:'View rules',
  domainType:'Domain type',untyped:'Plain text (no type)',ratedPower:'Rated power',unit:'Unit',unknownValue:'Unknown',
  noPower:'Rated power is unknown. Supply it before calculating.',canonical:'Normalized value',validFields:'Saved structured fields conform to the rules',
  pendingFields:'Structured fields will be checked on save',powerRule:'Rated power is optional. Enter a positive number in W or kW. A saved value cannot be cleared.',
  domainRule:'Server inherits rated power from Equipment. installedIn must point from a Server to a Rack.',
  UNIT_DIMENSION_MISMATCH:'Rated power must use W or kW.',INVALID_VALUE:'Rated power must be a finite, positive number.',
  RELATION_ENDPOINT:'The relationship endpoints have incompatible types.',ONTOLOGY_UNAVAILABLE:'Domain rules are unavailable. Saving is blocked.',
  STALE_REVISION:'The pool revision changed. Reload and reapply your edits.',validationIssue:'Domain validation failed',
  POWER_REQUIRED:'A saved rated power cannot be cleared.',DOMAIN_REQUIRED:'Choose a domain type.',
  UNSUPPORTED_EXCHANGE:'This exchange format cannot carry that field or binding.',INVALID_DOMAIN_TYPE:'Check the domain type.',
  UNKNOWN_FIELD:'This type does not support the field.',ONTOLOGY_REQUIRED:'Choose a pool with domain rules.',TYPED_KIND_CHANGE:'The kind of a typed node cannot be changed.',
  SEMANTICS_REQUIRED:'Keep the existing type and properties.',INCOMPATIBLE_PROMOTION:'The source and destination have incompatible rules.',BINDING_MISMATCH:'The binding does not match. Reload the pool.',
  READ_ONLY_FIELD:'Edit the original rated power. The normalized value is calculated.',INVALID_RELATION:'Unknown relationship type.',
  expectedRule:'Expected',actualValue:'Input'
});
function domainErrorText(error){
  if(!error?.code)return '';
  const head=viewStrings[viewLang()][error.code]||vt('validationIssue');
  const details=[error.code,error.path];
  if(error.actual!==undefined)details.push(vt('actualValue')+' '+JSON.stringify(error.actual));
  if(error.expected!==undefined)details.push(vt('expectedRule')+' '+JSON.stringify(error.expected));
  return head+' · '+details.filter(Boolean).join(' · ');
}
function domainSummary(semantics){
  const power=semantics.properties?.ratedPower;
  return semantics.type+(power?' · '+power.value+' '+power.unit:'');
}
function ontologyLabel(binding){
  if(!binding)return vt('unbound');
  if(!binding.id||!binding.version)return vt('rulesUnavailable');
  return binding.id+' · v'+binding.version+(binding.available===false?' · '+vt('rulesUnavailable'):'');
}
function createDomainEditor(container,onInput){
  // Static markup only. User data and all server diagnostics use textContent/value.
  container.innerHTML=`
    <div class="domain-heading"><strong data-view-i18n="ontology"></strong><span id="ontologyStatus"></span></div>
    <div class="domain-fields" id="domainFields">
      <label><span data-view-i18n="domainType"></span>
        <select id="domainType"><option value="" data-view-i18n="untyped"></option><option>Equipment</option><option>Server</option><option>Rack</option></select>
      </label>
      <div class="power-fields" id="powerFields">
        <label><span data-view-i18n="ratedPower"></span>
          <input id="ratedPower" type="text" inputmode="decimal" data-view-placeholder="unknownValue" aria-describedby="ontologyValidation">
        </label>
        <label><span data-view-i18n="unit"></span>
          <input id="ratedPowerUnit" list="powerUnits" aria-describedby="ontologyValidation">
          <datalist id="powerUnits"><option value="W"></option><option value="kW"></option></datalist>
        </label>
      </div>
    </div>
    <div id="ontologyValidation" role="status" class="domain-result"></div>
    <details id="domainRules"><summary data-view-i18n="rules"></summary><div data-view-i18n="domainRule"></div><div data-view-i18n="powerRule"></div><div id="ruleDigest"></div></details>`;
  const find=id=>container.querySelector('#'+id);
  const type=find('domainType'),value=find('ratedPower'),unit=find('ratedPowerUnit'),result=find('ontologyValidation');
  let binding=null,stored=null,modified=false,error=null,editing=true;
  function render(){
    find('ontologyStatus').textContent=ontologyLabel(binding);
    find('ruleDigest').textContent=binding?.digest?'SHA-256 · '+binding.digest:'';
    find('domainFields').hidden=!binding;
    find('domainRules').hidden=!binding||binding.available===false;
    // Keep entered values visible after a type change so they cannot silently disappear.
    find('powerFields').hidden=!['Server','Equipment'].includes(type.value)&&!value.value&&!stored?.properties?.ratedPower;
    for(const input of [type,value,unit]){
      input.disabled=!editing||binding?.available===false;
      input.removeAttribute('aria-invalid');
    }
    result.className='domain-result';
    result.hidden=!binding;
    result.textContent='';
    if(error&&binding?.available!==false){
      result.textContent=domainErrorText(error);
      result.classList.add('invalid');
      const field=error.path?.endsWith('/unit')?unit:error.path?.includes('ratedPower')?value:type;
      field.setAttribute('aria-invalid','true');
    }else if(binding?.available===false){
      result.textContent=domainErrorText(binding.error)||vt('rulesUnavailable');
      result.classList.add('invalid');
    }else if(modified){
      result.textContent=vt('pendingFields');
    }else if(stored){
      const power=stored.properties?.ratedPower;
      let hint='';
      if(power){
        // Match the v1 Core's decimal shift, including scientific notation.
        const [mantissa,exponent='0']=String(power.value).split('e');
        const watts=power.unit==='kW'?Number(mantissa+'e'+(Number(exponent)+3)):power.value;
        hint=vt('canonical')+' '+watts+' W';
      }
      else if(stored.type!=='Rack')hint=vt('noPower');
      result.textContent=[vt('validFields'),hint].filter(Boolean).join(' · ');
      result.classList.add('checked');
    }
  }
  container.addEventListener('input',()=>{modified=true;error=null;render();onInput()});
  return {
    fill(node,ontology){
      binding=ontology;stored=node.semantics;modified=false;error=null;
      type.value=stored?.type??'';
      type.options[0].disabled=!!stored;
      value.value=stored?.properties?.ratedPower?.value??'';
      unit.value=stored?.properties?.ratedPower?.unit??'kW';
      container.hidden=false;
      applyViewLanguage();render();
    },
    availability(next){
      if(binding&&next&&binding.available!==next.available){binding=next;render()}
    },
    setEditing(enabled){editing=enabled;render()},
    render,
    report(problem){
      if(!binding||!problem?.code||problem.code==='STALE_REVISION')return;
      error=problem;render();
    },
    fields(){
      if(!binding)return {};
      if(!type.value){
        if(stored||value.value.trim())throw Object.assign(Error(),{code:'DOMAIN_REQUIRED',path:'/semantics/type'});
        return {};
      }
      const properties={},raw=value.value.trim();
      if(raw){
        // Forward invalid text to the same validator instead of coercing it to 0 or NaN.
        const parsed=Number(raw);
        const numeric=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)&&Number.isFinite(parsed);
        properties.ratedPower={value:numeric?parsed:raw,unit:unit.value.trim()};
      }else if(stored?.properties?.ratedPower){
        throw Object.assign(Error(),{code:'POWER_REQUIRED',path:'/semantics/properties/ratedPower/value'});
      }
      return {semantics:{type:type.value,properties}};
    }
  };
}

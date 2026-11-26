export const name='domain-memory-read-audit';
export const inject=['tools'];
export function apply(ctx){setTimeout(async()=>{try{
 const call=async(name,args,id)=>ctx.tools.execute({calls:[{type:'tool-call',id,name,arguments:JSON.stringify(args)}],signal:new AbortController().signal});
 const r=await call('memory_read',{id:'estimate-load'},'read-1');console.error('AUDIT_READ '+JSON.stringify(r));
 const calc=await call('memory_estimate',{serverCount:8,wholeServerPowerKw:7,otherItLoadKw:4,pue:1.25,operatingHours:1000},'calc-1');console.error('AUDIT_CALC '+JSON.stringify(calc));
 if(process.env.AUDIT_SUBMIT==='1'){const search=await call('memory_search',{query:'负载'},'search-1');const rev=JSON.parse(search.results[0].result.value).revision;const feedback=await call('memory_feedback',{target:'estimate-load',title:'测试纠错',summary:'使用整机功率',body:'整机功率加其他 IT 负载',applicability:'all',evidence:'合成测试',expected_revision:rev},'feedback-1');console.error('AUDIT_FEEDBACK '+JSON.stringify(feedback));}
 }catch(e){console.error('AUDIT_ERROR '+String(e))}},500)}

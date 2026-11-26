import { defineTool } from '@deepseek-ai/dsh-tools'
export const name = 'domain-memory-probe'
export const inject = ['tools','systemPrompt']
export function apply(ctx) {
  console.error('PROBE_PLUGIN_APPLY')
  const disposeTool = ctx.tools.register(defineTool({name:'domain_probe', description:'Probe tool for registration verification', parameters:{}, output:{schema:{type:'string'},render:(_args,value)=>[{type:'text',text:value}]}, async execute(){return 'PROBE_RESULT'}}))
  const disposeEntry = ctx.systemPrompt.section({name:'domain-probe-entry',order:999,text:'PROBE_ENTRY_FIND_DOMAIN_PROBE'})
  setTimeout(async () => {try {
    console.error('PROBE_SCHEMA',ctx.tools.schemas().some(x=>x.name==='domain_probe'))
    const assembly=await ctx.systemPrompt.assemble(); console.error('PROBE_ASSEMBLY',JSON.stringify(assembly).includes('PROBE_ENTRY_FIND_DOMAIN_PROBE'),JSON.stringify(assembly).includes('domain_probe'))
    const result=await ctx.tools.execute({calls:[{type:'tool-call',id:'probe-call-1',name:'domain_probe',arguments:'{}'}],signal:new AbortController().signal}); console.error('PROBE_EXECUTION',JSON.stringify(result))
    disposeTool(); disposeEntry(); const after=await ctx.systemPrompt.assemble(); console.error('PROBE_REMOVED',ctx.tools.schemas().some(x=>x.name==='domain_probe'),JSON.stringify(after).includes('PROBE_ENTRY_FIND_DOMAIN_PROBE'))
  } catch(e){console.error('PROBE_ERROR',String(e))}},800)
  ctx.effect(() => () => console.error('PROBE_PLUGIN_DISPOSE'))
}

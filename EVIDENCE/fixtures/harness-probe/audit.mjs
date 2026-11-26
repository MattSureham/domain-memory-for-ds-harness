export const name='probe-audit'
export const inject=['tools','systemPrompt']
export function apply(ctx){setTimeout(async()=>{const a=await ctx.systemPrompt.assemble();console.error('AUDIT',JSON.stringify({tool:ctx.tools.schemas().some(x=>x.name==='domain_probe'),entry:JSON.stringify(a).includes('PROBE_ENTRY_FIND_DOMAIN_PROBE')}))},500)}

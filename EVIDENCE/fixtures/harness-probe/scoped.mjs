import { defineTool } from '@deepseek-ai/dsh-tools'
export const name='scoped-probe'; export const inject=['tools','systemPrompt','agents']
export function apply(ctx) { setTimeout(async()=>{ try {
const a=await ctx.agents.create({sessionId:'probe-scope-a',meta:{cwd:process.env.PROBE_WORKSPACE_A},setup(ac){ac.tools.register(defineTool({name:'scoped_probe',description:'scoped marker',parameters:{},output:{schema:{type:'string'},render:(_a,v)=>[{type:'text',text:v}]},async execute(){return 'ok'}}));ac.systemPrompt.section({name:'scoped-probe-entry',order:999,text:'SCOPED_PROBE_ENTRY'})}})
const b=await ctx.agents.create({sessionId:'probe-scope-b',meta:{cwd:process.env.PROBE_WORKSPACE_B}})
for(const [k,h] of [['A',a],['B',b]]){const p=await ctx.systemPrompt.assemble({scope:h.agent});console.error('SCOPE',k,ctx.tools.schemas(h.agent).some(x=>x.name==='scoped_probe'),JSON.stringify(p).includes('SCOPED_PROBE_ENTRY'))}
await a.dispose(); const after=await ctx.systemPrompt.assemble({scope:a.agent});console.error('SCOPE_A_DISPOSED',ctx.tools.schemas(a.agent).some(x=>x.name==='scoped_probe'),JSON.stringify(after).includes('SCOPED_PROBE_ENTRY')); await b.dispose(); console.error('SCOPES_DISPOSED')
}catch(e){console.error('SCOPE_ERROR',e.stack)}} ,800) }

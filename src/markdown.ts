/** Version 1 interchange: JSON metadata and edges in fenced blocks; bodies are literal Markdown. */
export function exportMarkdown(poolId:string, snapshot:any, nodeId?:string):string {
 const nodes=nodeId?snapshot.nodes.filter((n:any)=>n.id===nodeId):snapshot.nodes;
 if(nodeId&&!nodes.length)throw Error('node not found');
 const edges=nodeId?snapshot.edges.filter((e:any)=>e.source===nodeId||e.target===nodeId):snapshot.edges;
 let out='# Domain Memory\n\n```domain-memory\n'+JSON.stringify({version:1,pool_id:poolId,revision:snapshot.revision,scope:nodeId?'node':'pool'})+'\n```\n';
 for(const n of nodes){const {body,...meta}=n;const endings=String(body).match(/\r\n|\r|\n/g)||[];if(endings.some((x:string)=>x!=='\n'))meta.body_eol=endings.map((x:string)=>x==='\r\n'?'crlf':x==='\r'?'cr':'lf');const normalized=String(body).replace(/\r\n|\r/g,'\n');const runs=normalized.match(/~+/g)||[];const fence='~'.repeat(Math.max(3,...runs.map((x:string)=>x.length+1)));out+='\n## Node\n\n```domain-memory-node\n'+JSON.stringify(meta)+'\n```\n\n'+fence+'markdown\n'+normalized+'\n'+fence+'\n';}
 return out+'\n```domain-memory-edges\n'+JSON.stringify(edges,null,2)+'\n```\n';
}
export function parseMarkdown(text:string):any {
 if(typeof text!=='string'||Buffer.byteLength(text)>8_000_000)throw Error('invalid markdown size');
 const header=/^# Domain Memory\n\n```domain-memory\n([^\n]+)\n```\n/y;let match=header.exec(text);if(!match)throw Error('invalid markdown header');let pos=header.lastIndex,meta:any;try{meta=JSON.parse(match[1])}catch{throw Error('invalid markdown metadata')};if(meta.version!==1||meta.scope!=='pool'||typeof meta.pool_id!=='string'||!Number.isSafeInteger(meta.revision))throw Error('invalid markdown metadata');const nodes:any[]=[];
 const node=/\n## Node\n\n```domain-memory-node\n([^\n]+)\n```\n\n(~{3,})markdown\n/y;
 while(true){node.lastIndex=pos;match=node.exec(text);if(!match)break;let n:any;try{n=JSON.parse(match[1])}catch{throw Error('invalid node metadata')};const end='\n'+match[2]+'\n',endPos=text.indexOf(end,node.lastIndex);if(endPos<0)throw Error('unterminated markdown body');if(!n||typeof n!=='object'||Array.isArray(n)||'body' in n)throw Error('invalid node metadata');let body=text.slice(node.lastIndex,endPos);if(n.body_eol!==undefined){if(!Array.isArray(n.body_eol)||n.body_eol.some((e:any)=>!['lf','crlf','cr'].includes(e)))throw Error('invalid node metadata');let index=0;body=body.replace(/\n/g,()=>({lf:'\n',crlf:'\r\n',cr:'\r'} as Record<string,string>)[n.body_eol[index++]||'lf']);delete n.body_eol}nodes.push({...n,body});pos=endPos+end.length;}
 const edge=/\n```domain-memory-edges\n([\s\S]*?)\n```\n?$/y;edge.lastIndex=pos;match=edge.exec(text);if(!match)throw Error('invalid markdown relationships');let edges:any;try{edges=JSON.parse(match[1])}catch{throw Error('invalid markdown relationships')};if(!Array.isArray(edges))throw Error('invalid markdown relationships');return {...meta,nodes,edges};
}

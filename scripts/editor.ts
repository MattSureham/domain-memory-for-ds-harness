import { resolve, join } from 'node:path';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
const root=resolve(import.meta.dirname,'..'),dir=resolve(process.env.DOMAIN_MEMORY_HOME??join(root,'.domain-memory')),db=join(dir,'graph.sqlite');if(!existsSync(db))throw Error('Run npm run init first');
const p=spawn(process.execPath,[join(root,'src/server.ts'),db],{stdio:'inherit',env:process.env});for(const sig of ['SIGINT','SIGTERM'] as const)process.on(sig,()=>p.kill(sig));p.on('exit',code=>process.exitCode=code??1);

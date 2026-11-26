import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
const root=resolve(import.meta.dirname,'..'),dir=resolve(process.env.DOMAIN_MEMORY_HOME??join(root,'.domain-memory')),db=join(dir,'graph.sqlite'),patch=join(dir,'harness.yml');
mkdirSync(dir,{recursive:true});
if(!existsSync(db)){execFileSync(process.execPath,[join(root,'src/seed.ts'),db],{stdio:'inherit'});}else console.log('Existing database preserved:',db);
if(!existsSync(patch)){const y=`- insert:\n    - id: domain-memory\n      name: ${JSON.stringify(join(root,'src/plugin.mjs'))}\n      config:\n        database: ${JSON.stringify(db)}\n`;writeFileSync(patch,y,{flag:'wx'});}else console.log('Existing Harness patch preserved:',patch);
console.log('Database:',db);console.log('Harness patch:',patch);console.log('Editor: npm run editor');

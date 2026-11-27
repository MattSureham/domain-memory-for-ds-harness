import { resolve } from 'node:path';
import { PoolRegistry, migrateLegacy } from '../src/pools.ts';
const [source,registryPath]=process.argv.slice(2);if(!source||!registryPath)throw Error('Usage: node scripts/migrate-pools.ts <legacy.sqlite> <registry.sqlite>');const registry=new PoolRegistry(resolve(registryPath));try{console.log(JSON.stringify(await migrateLegacy(registry,resolve(source)),null,2))}finally{registry.close()}

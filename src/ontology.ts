import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';

export type Semantics = {
  type: string;
  properties: { ratedPower?: {value:number; unit:string} };
};
type Release = {id:string; version:string; formatVersion:number; digest:string};
export type Binding = Release & {generation:number};
type Definition = Omit<Release,'digest'> & {
  types: Record<string,{extends?:string; properties?:string[]}>;
  properties: {ratedPower:{units:Record<string,number>; exclusiveMinimum:number}};
  relations: {installedIn:{domain:string;range:string}};
};
export type Rules = { binding: Binding; definition: Definition } | null;

export class OntologyError extends Error {
  code:string; path:string; expected:unknown; actual:unknown; ontology:object|null;
  constructor(code:string, path:string, expected:unknown, actual:unknown, ontology:object|null, message?:string) {
    super(message ?? (code === 'STALE_REVISION' ? 'stale revision' : code+' at '+path));
    this.name = 'OntologyError';
    this.code = code;
    this.path = path;
    this.expected = expected ?? null;
    this.actual = typeof actual === 'number' && !Number.isFinite(actual) ? String(actual) : actual ?? null;
    this.ontology = ontology;
  }
}
export function validationError(e:unknown) {
  if (!(e instanceof OntologyError)) return null;
  const {message:error, code, path, expected, actual, ontology} = e;
  return {error,code,path,expected,actual,ontology};
}

// The v1 catalog has one immutable entry. Only a new product release can add a
// different version. Never resolve a filename or executable from user input.
export const computingCenter = Object.freeze({
  id:'computing-center', version:'1.0.0', formatVersion:1,
  digest:'413fac992fb464645555404df298c16a429ebe637844c7999b83abe025125aee'
});
const defaultFile = new URL('../domain/computing-center/ontology-1.0.0.json', import.meta.url);
export function definitionDigest(definition:unknown) {
  const json = JSON.stringify(definition, (_,v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])) : v);
  return createHash('sha256').update(json).digest('hex');
}

export function resolveRelease(ref:Release, file: URL|string = defaultFile): Definition {
  const unavailable = (reason:string) => new OntologyError('ONTOLOGY_UNAVAILABLE','/ontology',
    computingCenter, reason, ref);
  if (ref.formatVersion !== 1) throw unavailable('unsupported format');
  if (ref.id !== computingCenter.id || ref.version !== computingCenter.version ||
      ref.digest !== computingCenter.digest) throw unavailable('unknown release or digest mismatch');
  let definition;
  try { definition = JSON.parse(readFileSync(file,'utf8')); }
  catch { throw unavailable('missing or unreadable definition'); }
  if (definition?.formatVersion !== 1) throw unavailable('unsupported format');
  if (definition.id !== ref.id || definition.version !== ref.version ||
      definitionDigest(definition) !== ref.digest) throw unavailable('definition digest mismatch');
  return definition;
}

// Legacy files are left alone. Only explicit activation creates these tables.
// The generation equals the graph revision of the binding change.
export function installBinding(db:DatabaseSync, generation:number) {
  db.exec(`CREATE TABLE ontology_binding (
      singleton INTEGER PRIMARY KEY CHECK(singleton=1), id TEXT NOT NULL, version TEXT NOT NULL,
      formatVersion INTEGER NOT NULL, digest TEXT NOT NULL, generation INTEGER NOT NULL);
    CREATE TABLE node_semantics (
      node_id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
      type TEXT NOT NULL, properties TEXT NOT NULL CHECK(json_valid(properties)));
    INSERT INTO meta(key,value) VALUES ('ontology_enabled',1);`);
  const {id,version,formatVersion,digest} = computingCenter;
  db.prepare('INSERT INTO ontology_binding VALUES(1,?,?,?,?,?)').run(id,version,formatVersion,digest,generation);
}
export function readBinding(db:DatabaseSync):Binding|null {
  const marker = db.prepare("SELECT 1 FROM meta WHERE key='ontology_enabled'").get();
  const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name IN ('ontology_binding','node_semantics')").all();
  if (!marker && !tables.length) return null;
  const row = tables.length===2 && db.prepare(
    'SELECT id,version,formatVersion,digest,generation FROM ontology_binding WHERE singleton=1'
  ).get() as Binding|undefined;
  if (!marker || !row || !Number.isSafeInteger(row.generation) || row.generation<1) {
    throw new OntologyError('ONTOLOGY_UNAVAILABLE','/ontology','complete binding and semantic storage','incomplete enrollment',null);
  }
  return {...row};
}

function record(input:unknown): input is Record<string,any> {
  return !!input && typeof input==='object' && !Array.isArray(input);
}
function fields(value:unknown, allowed:string[], path:string, binding:Binding):asserts value is Record<string,any> {
  if (!record(value)) throw new OntologyError('INVALID_VALUE',path,'object',value,binding);
  for (const key of Object.keys(value)) if (!allowed.includes(key)) {
    throw new OntologyError('UNKNOWN_FIELD',path+'/'+key,allowed,key,binding);
  }
}

// The release digest pins the reviewed, acyclic, single-parent type graph.
// Canonical watts are a projection only. The SQLite value retains the original unit.
export function validateSemantics(id:string, value:unknown, rules:Rules):number|null {
  const root = '/nodes/'+id+'/semantics';
  if (!rules) throw new OntologyError('ONTOLOGY_REQUIRED',root,'bound pool','unbound',null);
  const {binding,definition} = rules;
  fields(value,['type','properties'],root,binding);
  const {type,properties} = value;
  if (typeof type !== 'string' || !Object.hasOwn(definition.types,type)) {
    throw new OntologyError('INVALID_DOMAIN_TYPE',root+'/type',Object.keys(definition.types),type,binding);
  }
  const allowed:string[] = [];
  for (let t:string|undefined=type;t;t=definition.types[t].extends) {
    allowed.push(...(definition.types[t].properties ?? []));
  }
  fields(properties,allowed,root+'/properties',binding);
  if (!Object.hasOwn(properties,'ratedPower')) return null;
  const path = root+'/properties/ratedPower';
  const rule = definition.properties.ratedPower;
  const power = properties.ratedPower;
  fields(power,['value','unit'],path,binding);
  if (typeof power.unit !== 'string' || !Object.hasOwn(rule.units,power.unit)) {
    throw new OntologyError('UNIT_DIMENSION_MISMATCH',path+'/unit',Object.keys(rule.units),power.unit,binding);
  }
  if (!Number.isFinite(power.value) || power.value <= rule.exclusiveMinimum)
    throw new OntologyError('INVALID_VALUE',path+'/value','positive finite number',power.value,binding);
  // Shift the decimal exponent before rounding to binary64, so 1.001 kW
  // and 1001 W have identical canonical values.
  const [mantissa,exponent='0']=String(power.value).split('e');
  const watts=rule.units[power.unit]===1 ? power.value : Number(mantissa+'e'+(Number(exponent)+3));
  if (!Number.isFinite(watts))
    throw new OntologyError('INVALID_VALUE',path+'/value','finite in W',power.value,binding);
  return watts;
}

// An absent *whole* field means legacy patch. An explicit replacement must be
// complete. There is no implicit untyping or clearing a known quantity in v1.
export function checkReplacement(prior:any, next:any, rules:Rules) {
  if (next.semantics !== undefined) validateSemantics(next.id,next.semantics,rules);
  if (!prior?.semantics) return;
  const root = '/nodes/'+next.id;
  if (prior.kind !== next.kind) throw new OntologyError('TYPED_KIND_CHANGE',root+'/kind',prior.kind,next.kind,rules?.binding??null);
  if (!next.semantics || (prior.semantics.properties.ratedPower && !next.semantics.properties.ratedPower)) {
    throw new OntologyError('SEMANTICS_REQUIRED',root+'/semantics',prior.semantics,next.semantics,rules?.binding??null);
  }
}

export function* graphViolations(nodes:any[], edges:any[], rules:Rules):Generator<OntologyError> {
  const byId = new Map(nodes.map(n=>[n.id,n]));
  for (const n of nodes) {
    if (n.semantics === undefined) continue;
    try { validateSemantics(n.id,n.semantics,rules); }
    catch (e) { if (!(e instanceof OntologyError)) throw e; yield e; }
  }
  for (const e of edges) {
    const source = byId.get(e.source), target = byId.get(e.target);
    const path = '/edges/'+e.source+'/'+e.type+'/'+e.target;
    const ref = rules?.binding ?? null;
    if (!source || !target) {
      yield new OntologyError('RELATION_ENDPOINT',path,'existing nodes',[e.source,e.target],ref);
      continue;
    }
    const requiredKind = e.type==='corrected_by' ? 'correction' : e.type==='supported_by' ? 'evidence' : null;
    if (requiredKind && target.kind!==requiredKind) {
      yield new OntologyError('RELATION_ENDPOINT',path+'/target/kind',requiredKind,target.kind,ref);
    }
    if (e.type==='installedIn') {
      if (!rules) {
        yield new OntologyError('ONTOLOGY_REQUIRED',path,'bound pool','unbound',null);
        continue;
      }
      const rule = rules.definition.relations.installedIn;
      if (source.semantics?.type!==rule.domain || target.semantics?.type!==rule.range) {
        yield new OntologyError('RELATION_ENDPOINT',path,rule,
          {domain:source.semantics?.type??null,range:target.semantics?.type??null},ref);
      }
    }
  }
}

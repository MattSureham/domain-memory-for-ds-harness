import { OntologyError } from './ontology.ts';

/**
 * Both exchange formats use JSON. JSON.parse alone silently keeps the last
 * occurrence of a key, including a duplicate "semantics" or "unit". Check
 * object keys separately after the native parser has validated the grammar.
 */
export function parseExchangeJson(raw: string, label: string): any {
  let value;
  try { value = JSON.parse(raw); } catch { throw Error('invalid ' + label); }
  const objects: Set<string>[] = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '{') {
      if (objects.length >= 32) throw Error('invalid ' + label + ' depth');
      objects.push(new Set());
    } else if (raw[i] === '}') {
      objects.pop();
    } else if (raw[i] === '"') {
      const start = i;
      while (raw[++i] !== '"') if (raw[i] === '\\') i++;
      let next = i + 1;
      while (next < raw.length && /\s/.test(raw[next])) next++;
      if (raw[next] !== ':') continue;
      const key = JSON.parse(raw.slice(start, i + 1));
      const fields = objects.at(-1)!;
      if (fields.has(key)) throw Error('duplicate key in ' + label);
      fields.add(key);
    }
  }
  return value;
}

// Never accept extensions that an older writer would silently discard.
export function exchangeFields(record: any, allowed: string[], path: string, ontology: any = null) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) throw Error('invalid record ' + path);
  const extra = Object.keys(record).find(key => !allowed.includes(key));
  if (extra !== undefined) {
    throw new OntologyError('UNSUPPORTED_EXCHANGE', path + '/' + extra, allowed, extra, ontology);
  }
}

const headerFields = ['version', 'pool_id', 'revision', 'scope'];
const nodeFields = ['id', 'kind', 'title', 'summary', 'status', 'applicability', 'revision', 'body_eol'];
const bindingFields = ['id', 'version', 'digest', 'formatVersion', 'generation', 'available'];

/** v1 remains unbound. v2 pins the Pool binding and carries the original typed properties. */
export function exportMarkdown(poolId: string, snapshot: any, nodeId?: string): string {
  const nodes = nodeId ? snapshot.nodes.filter((n: any) => n.id === nodeId) : snapshot.nodes;
  if (nodeId && !nodes.length) throw Error('node not found');
  const edges = nodeId ? snapshot.edges.filter((e: any) => e.source === nodeId || e.target === nodeId) : snapshot.edges;
  const { ontology } = snapshot;
  if (ontology && ontology.available !== true) {
    throw new OntologyError('ONTOLOGY_UNAVAILABLE', '/ontology', 'available definition', ontology.id, ontology);
  }
  const meta = {
    version: ontology ? 2 : 1, pool_id: poolId, revision: snapshot.revision,
    scope: nodeId ? 'node' : 'pool', ...(ontology ? { ontology } : {})
  };
  let out = '# Domain Memory\n\n```domain-memory\n' + JSON.stringify(meta) + '\n```\n';
  for (const n of nodes) {
    const { body, ...fields } = n;
    if (!ontology && 'semantics' in fields) {
      throw new OntologyError('UNSUPPORTED_EXCHANGE', '/nodes/' + n.id, 'bound Pool', 'unbound', null);
    }
    const endings = body.match(/\r\n|\r|\n/g) || [];
    if (endings.some((x: string) => x !== '\n')) {
      fields.body_eol = endings.map((x: string) => x === '\r\n' ? 'crlf' : x === '\r' ? 'cr' : 'lf');
    }
    const normalized = body.replace(/\r\n|\r/g, '\n');
    const runs = normalized.match(/~+/g) || [];
    const fence = '~'.repeat(Math.max(3, ...runs.map((x: string) => x.length + 1)));
    out += '\n## Node\n\n```domain-memory-node\n' + JSON.stringify(fields) + '\n```\n\n' +
      fence + 'markdown\n' + normalized + '\n' + fence + '\n';
  }
  return out + '\n```domain-memory-edges\n' + JSON.stringify(edges, null, 2) + '\n```\n';
}

export function parseMarkdown(text: string): any {
  if (typeof text !== 'string' || Buffer.byteLength(text) > 8_000_000) throw Error('invalid markdown size');
  const header = /^# Domain Memory\n\n```domain-memory\n([^\n]+)\n```\n/y;
  let match = header.exec(text);
  if (!match) throw Error('invalid markdown header');
  let pos = header.lastIndex;
  const meta = parseExchangeJson(match[1], 'markdown metadata');
  if (!meta || meta.scope !== 'pool' || typeof meta.pool_id !== 'string' || !Number.isSafeInteger(meta.revision)) {
    throw Error('invalid markdown metadata');
  }
  if (meta.version !== 1 && meta.version !== 2) {
    throw new OntologyError('UNSUPPORTED_EXCHANGE', '/version', [1, 2], meta.version, null);
  }
  const bound = meta.version === 2;
  exchangeFields(meta, bound ? [...headerFields, 'ontology'] : headerFields, '');
  if (bound) {
    const ref = meta.ontology;
    if (ref?.available !== true || typeof ref.id !== 'string' || typeof ref.version !== 'string' ||
        typeof ref.digest !== 'string' || !Number.isSafeInteger(ref.formatVersion) ||
        !Number.isSafeInteger(ref.generation) || ref.generation < 1) {
      throw new OntologyError('UNSUPPORTED_EXCHANGE', '/ontology', 'complete binding', 'missing or incomplete', null);
    }
    exchangeFields(meta.ontology, bindingFields, '/ontology');
    // Core compares this reference with the exact active version inside the write transaction.
  }
  const nodes: any[] = [];
  const node = /\n## Node\n\n```domain-memory-node\n([^\n]+)\n```\n\n(~{3,})markdown\n/y;
  const allowedNodeFields = bound ? [...nodeFields, 'semantics'] : nodeFields;
  while (true) {
    node.lastIndex = pos;
    match = node.exec(text);
    if (!match) break;
    const n = parseExchangeJson(match[1], 'node metadata');
    exchangeFields(n, allowedNodeFields, '/nodes/' + nodes.length, meta.ontology);
    const end = '\n' + match[2] + '\n';
    const endPos = text.indexOf(end, node.lastIndex);
    if (endPos < 0) throw Error('unterminated markdown body');
    let body = text.slice(node.lastIndex, endPos);
    if (n.body_eol !== undefined) {
      const endings: Record<string, string> = { lf: '\n', crlf: '\r\n', cr: '\r' };
      if (!Array.isArray(n.body_eol) || n.body_eol.some((e: any) => typeof e !== 'string' || !Object.hasOwn(endings, e))) {
        throw Error('invalid node metadata');
      }
      let index = 0;
      body = body.replace(/\n/g, () => endings[n.body_eol[index++] || 'lf']);
      delete n.body_eol;
    }
    nodes.push({ ...n, body });
    pos = endPos + end.length;
  }
  const edge = /\n```domain-memory-edges\n([\s\S]*?)\n```\n?$/y;
  edge.lastIndex = pos;
  match = edge.exec(text);
  if (!match) throw Error('invalid markdown relationships');
  const edges = parseExchangeJson(match[1], 'markdown relationships');
  if (!Array.isArray(edges)) throw Error('invalid markdown relationships');
  edges.forEach((e, i) => exchangeFields(e, ['source', 'target', 'type'], '/edges/' + i, meta.ontology));
  return { ...meta, nodes, edges };
}

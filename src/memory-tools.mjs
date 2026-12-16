import { defineTool } from '@deepseek-ai/dsh-tools';
import { estimate } from '../domain/computing-center/estimate.ts';
import { validationError } from './ontology.ts';

const text = { type: 'string', required: true };
const optional = { type: 'string' };
const expected_revision = { type: 'number', required: true };

// Leave property names, units and values to the Pool's versioned validator. In
// particular don't silently strip unknown fields or coerce numbers in Harness.
const semantics = {
  type: 'object', additionalProperties: true,
  description: 'Optional structured instance. Use memory_ontology first. Omit to preserve existing values.',
  properties: {
    type: { type: 'string', description: 'Domain type ID, independent of memory kind.' },
    properties: {
      type: 'object', additionalProperties: true,
      description: 'Properties required by the selected type, e.g. {"ratedPower":{"value":7,"unit":"kW"}}. Omit unknown values.'
    }
  }
};
const content = { title: text, summary: text, body: text, error: optional, evidence: optional, applicability: optional, status: optional, semantics, expected_revision };

export function registerJSONTool(ctx, name, description, parameters, run) {
  ctx.tools.register(defineTool({
    name, description, parameters,
    output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
    async execute(args) {
      try {
        // The SDK accepts extra root keys. Reject misplaced semantic metadata
        // instead of acknowledging a write that would omit those fields.
        if (Object.hasOwn(parameters, 'semantics')) {
          for (const key of Object.keys(args)) {
            if (!Object.hasOwn(parameters, key)) throw Error('unsupported tool argument: ' + key);
          }
        }
        return JSON.stringify(await run(args));
      } catch (e) {
        const details = validationError(e);
        if (!details) throw e;
        // Keep native Harness isError=true. The runtime forwards Error.message
        // to both the tool caller and the model-visible failure content.
        throw Error(JSON.stringify({ pool_id: args.pool_id ?? args.target_pool_id, ...details }));
      }
    }
  }));
}

function trace(core, name, args, result) {
  const nodes = name === 'memory_read'
    ? [result.node, ...(result.dependencies ?? []), ...(result.corrections ?? [])]
    : result.items;
  const ids = nodes.filter(Boolean).map(({ id, revision }) => ({ id, revision }));
  const details = {
    session_id: args.session_id, pool_id: args.pool_id, revision: result.revision,
    complete: result.complete ?? null, truncated: result.truncated ?? false,
    bytes: Buffer.byteLength(JSON.stringify(result))
  };
  core.db.prepare('INSERT INTO retrieval_trace (time,operation,scope,node_ids,result) VALUES (?,?,?,?,?)')
    .run(new Date().toISOString(), name, args.scope ?? args.id ?? null, JSON.stringify(ids), JSON.stringify(details));
  core.db.exec('DELETE FROM retrieval_trace WHERE id NOT IN (SELECT id FROM retrieval_trace ORDER BY id DESC LIMIT 500)');
}

function writeNode(core, a, edit) {
  const previous = edit ? core.get(a.id) : undefined;
  if (edit && !previous) throw Error('node not found');
  if (!edit && a.id !== undefined && core.get(a.id)) throw Error('node already exists');
  const kind = edit ? previous.kind : a.kind;
  let body = a.body;
  if (kind === 'correction') {
    let prior = {};
    if (previous) {
      try { prior = JSON.parse(previous.body) ?? {}; } catch { /* Plain text correction. */ }
    }
    body = JSON.stringify({
      historical_error: a.error ?? prior.historical_error ?? '',
      guidance: a.body, evidence: a.evidence ?? prior.evidence ?? ''
    });
  }
  return core.put({
    id: a.id, kind, title: a.title, summary: a.summary, body,
    status: a.status ?? previous?.status, applicability: a.applicability ?? previous?.applicability,
    ...(Object.hasOwn(a, 'semantics') ? { semantics: a.semantics } : {})
  }, a.expected_revision);
}

// One argument schema and dispatch path for legacy database and Registry mode.
// The adapter resolves the selected Pool before any read or mutation takes place.
export function registerMemoryTools(ctx, scopeParameters, withCore) {
  function op(name, description, parameters, run, retrieval = false) {
    registerJSONTool(ctx, name, description, { ...scopeParameters, ...parameters }, args =>
      withCore(args, core => {
        if (!retrieval) return run(core, args);
        const result = core.withSnapshot(() => ({ revision: core.revision(), ...run(core, args) }));
        try { trace(core, name, args, result); } catch { /* Observability cannot change a read result. */ }
        return result;
      }));
  }

  op('memory_ontology', 'Inspect current revision and bound definition (types, inherited properties, units, endpoint constraints). Null ontology means unbound.', {},
    core => core.ontologyInfo());
  op('memory_search', 'Search memory metadata, optionally within a topic. No result does not imply an exhaustive answer.',
    { query: text, scope: optional, offset: { type: 'number' } },
    (core, a) => core.search(a.query, 20, a.scope, a.offset ?? 0), true);
  op('memory_expand', 'Inspect direct children of a topic.',
    { id: text, offset: { type: 'number' } }, (core, a) => core.expand(a.id, 20, a.offset ?? 0), true);
  op('memory_read', 'Read memory, any structured fields and active corrections. Incomplete guidance is not ready for use.',
    { id: text, context: optional }, (core, a) => ({ ontology: core.ontology(), ...core.read(a.id, a.context) }), true);
  op('memory_trace', 'Inspect bounded relationships for a node.', { id: text },
    (core, a) => core.withSnapshot(() => core.trace(a.id)));
  op('memory_create', 'Create a node. For corrections, body is current guidance and error is historical behavior.',
    { ...content, kind: text, id: optional }, (core, a) => writeNode(core, a, false));
  op('memory_edit', 'Edit a node. For corrections, body is current guidance and error is historical behavior.',
    { ...content, id: text }, (core, a) => writeNode(core, a, true));
  op('memory_feedback', 'Submit a pending correction with evidence.',
    { target: text, title: text, summary: text, body: text, error: optional, applicability: text, evidence: text, semantics, expected_revision },
    (core, a) => core.submitCorrection(a.target, a, a.expected_revision));
  for (const method of ['link', 'unlink']) {
    op('memory_' + method, method === 'link' ? 'Link nodes. Navigation must be acyclic. For domain relations consult memory_ontology.' : 'Remove a relationship.',
      { from: text, to: text, type: text, expected_revision },
      (core, a) => core[method]({ from: a.from, to: a.to, type: a.type }, a.expected_revision));
  }
  op('memory_delete', 'Delete a node and its attached relations.', { id: text, expected_revision },
    (core, a) => core.remove(a.id, a.expected_revision));
  const number = { type: 'number' };
  registerJSONTool(ctx, 'memory_estimate', 'Illustrative data-center calculation. Supply whole-server power in kW. Omit unknown inputs to get a missing-input report.',
    { serverCount: number, wholeServerPowerKw: number, otherItLoadKw: number, pue: number, operatingHours: number, designCapacityFactor: number }, estimate);
}

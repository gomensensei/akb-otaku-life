import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const H950 = path.join(ROOT, 'output', 'h950', 'legacy-life-call-sites-h950.json');
const H951 = path.join(ROOT, 'output', 'h951', 'legacy-source-manifest-owners-h951.json');
const H944 = path.join(ROOT, 'output', 'h944', 'v124-import-closure-h944.json');
const LIFE_PATH = 'src/sim/akb-life.ts';
const ENGINES = [
  { path: 'src/sim/engine.ts', version: 'growth-0.124.0', active: true },
  { path: 'src/sim/engine-v76.ts', version: 'growth-0.76.0' },
  { path: 'src/sim/engine-v77.ts', version: 'growth-0.77.0' },
  { path: 'src/sim/engine-v78.ts', version: 'growth-0.78.0' },
  { path: 'src/sim/engine-v113.ts', version: 'growth-0.113.0' },
];
const OUT = path.join(ROOT, 'output', 'h952', 'akb-state-shape-alignment-h952-r4.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

function readJson(file) { return JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')); }
function readText(file) { return fs.readFileSync(path.join(ROOT, file), 'utf8'); }
function check(id, statement, passed, details) { return { id, statement, passed, details }; }
function lineFor(text, pattern) { return text.split(/\r?\n/).find((line) => pattern.test(line)) ?? null; }
function extractState(text, file) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => /^\s*export\s+type\s+State\s*=\s*\{\s*$/.test(line));
  if (start < 0) throw new Error(`${file}: exported State object type not found`);
  const close = lines.findIndex((line, index) => index > start && line.trim() === '};');
  if (close < 0) throw new Error(`${file}: State object closing line not found`);
  const body = lines.slice(start, close + 1).join('\n');
  const bodyStart = body.indexOf('{') + 1;
  const bodyEnd = body.lastIndexOf('}');
  const source = body.slice(bodyStart, bodyEnd);
  const segments = [];
  let segment = '';
  let depth = 0;
  let quote = null;
  let lineComment = false;
  let blockComment = false;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    const next = source[index + 1];
    if (lineComment) { if (char === '\n') { lineComment = false; segment += char; } continue; }
    if (blockComment) { if (char === '*' && next === '/') { blockComment = false; index++; } continue; }
    if (quote) {
      segment += char;
      if (char === '\\') { segment += source[++index] ?? ''; continue; }
      if (char === quote) quote = null;
      continue;
    }
    if (char === '/' && next === '/') { lineComment = true; index++; continue; }
    if (char === '/' && next === '*') { blockComment = true; index++; continue; }
    if (char === "'" || char === '"' || char === '`') { quote = char; segment += char; continue; }
    if (char === '{') depth++;
    else if (char === '}') depth--;
    if (char === ';' && depth === 0) { segments.push(segment); segment = ''; }
    else segment += char;
  }
  if (segment.trim()) segments.push(segment);
  const properties = [];
  for (const item of segments) {
    const match = item.match(/^\s*(?:readonly\s+)?([A-Za-z_$][\w$]*)\??\s*:/);
    if (!match) continue;
    const prefix = body.slice(0, body.indexOf(item));
    properties.push({ name: match[1], line: start + 1 + prefix.split('\n').length - 1, signature: item.trim() });
  }
  return { startLine: start + 1, closeLine: close + 1, properties };
}
function extractFieldReads(text) {
  const found = new Map();
  const pattern = /\bs(?:\?\.|\.)([A-Za-z_$][\w$]*)/g;
  for (const match of text.matchAll(pattern)) {
    const line = text.slice(0, match.index).split(/\r?\n/).length;
    if (!found.has(match[1])) found.set(match[1], []);
    found.get(match[1]).push(line);
  }
  return found;
}
function normalizedHash(value) { return sha256(Buffer.from(value.replace(/\s+/g, ' ').trim(), 'utf8')); }

function audit() {
  const h950 = readJson('output/h950/legacy-life-call-sites-h950.json');
  const h951 = readJson('output/h951/legacy-source-manifest-owners-h951.json');
  const graph = readJson('output/h944/v124-import-closure-h944.json');
  const engineRows = ENGINES.map((item) => {
    const text = readText(item.path);
    const state = extractState(text, item.path);
    const lifeImportEdge = graph.edges.find((edge) => edge.from === item.path && edge.to === LIFE_PATH);
    const typeLine = lineFor(text, /^\s*type Effect\s*=/);
    const pendingLine = lineFor(text, /^\s*export type Pending\s*=/);
    const akbLine = state.properties.find((property) => property.name === 'akb')?.signature ?? null;
    const stateFields = state.properties.map((property) => property.name);
    const manifestOwner = h951.owners.find((owner) => owner.path === item.path);
    return { ...item, text, state, stateFields, akbLine, effectLine: typeLine, pendingLine, lifeImportEdge, manifestOwner, sourceSha256: sha256(Buffer.from(text, 'utf8')) };
  });
  const active = engineRows.find((item) => item.active);
  const lifeText = readText(LIFE_PATH);
  const lifeTypeImport = lineFor(lifeText, /^\s*import type\s+\{State,Choice,Pending,LogEntry\}\s+from\s+'\.\/engine';/);
  const lifeReads = extractFieldReads(lifeText);
  const activeFields = new Set(active.stateFields);
  const akbLifeFieldReadCandidates = [...lifeReads.entries()].map(([field, lines]) => ({ field, occurrences: lines.length, sampleLines: lines.slice(0, 8) }));
  const stateDiffs = engineRows.filter((item) => !item.active).map((item) => ({ file: item.path, missingFromLegacy: active.stateFields.filter((field) => !item.stateFields.includes(field)), extraInLegacy: item.stateFields.filter((field) => !activeFields.has(field)) }));
  const fieldReadGaps = engineRows.map((item) => ({ file: item.path, missingCandidates: akbLifeFieldReadCandidates.filter((row) => !item.stateFields.includes(row.field)).map((row) => row.field) }));
  const typeShapes = engineRows.map((item) => ({ file: item.path, version: item.version, statePropertyCount: item.stateFields.length, stateFields: item.stateFields, akbProperty: item.akbLine, effectSignatureSha256: item.effectLine ? normalizedHash(item.effectLine) : null, pendingSignatureSha256: item.pendingLine ? normalizedHash(item.pendingLine) : null, effectContainsAkbAction: Boolean(item.effectLine?.includes('akb?:AkbAction')), pendingContainsAkbMetadata: Boolean(item.pendingLine?.includes('akb?:{moment?:string;pool?:Pool;echo?:string}')), activeLifeImport: item.lifeImportEdge ? { line: item.lifeImportEdge.line, typeOnly: item.lifeImportEdge.typeOnly, specifier: item.lifeImportEdge.specifier } : null, preH950HashStatus: item.manifestOwner?.preH950Status ?? 'unknown' }));
  const activeEffectHash = active.effectLine ? normalizedHash(active.effectLine) : null;
  const activePendingHash = active.pendingLine ? normalizedHash(active.pendingLine) : null;
  const stateKeysAlign = stateDiffs.every((item) => item.missingFromLegacy.length === 0 && item.extraInLegacy.length === 0);
  const effectShapeAlign = engineRows.every((item) => item.effectLine && normalizedHash(item.effectLine) === activeEffectHash && item.effectLine.includes('akb?:AkbAction'));
  const pendingShapeAlign = engineRows.every((item) => item.pendingLine && normalizedHash(item.pendingLine) === activePendingHash && item.pendingLine.includes('akb?:{moment?:string;pool?:Pool;echo?:string}'));
  const akbStateShapeAlign = engineRows.every((item) => item.akbLine === 'akb?:AkbLife');
  const routesBound = h950.result === 'PASS_STATIC_LEGACY_API_CALLSITE_AND_ROUTE_TRACE' && h950.checks.find((row) => row.id === 'active_dispatch_routes')?.passed;
  const importOwnersCorrect = engineRows.every((item) => item.active ? item.lifeImportEdge && !item.lifeImportEdge.typeOnly : item.lifeImportEdge && !item.lifeImportEdge.typeOnly && item.manifestOwner);
  const hashesStable = engineRows.every((item) => item.manifestOwner?.currentSha256 === item.sourceSha256);
  const fieldReadSubset = fieldReadGaps.every((item) => item.missingCandidates.length === 0);
  const checks = [
    check('prior_route_and_owner_inputs', 'H950 route audit and H951 owner inventory are successful input baselines.', routesBound && h951.result === 'PASS_STATIC_MANIFEST_OWNER_SCAN', { h950: h950.result, h951: h951.result }),
    check('state_akb_field_alignment', 'Active and four legacy engine State types expose the same top-level property set and AKB field shape.', stateKeysAlign && akbStateShapeAlign, { statePropertyCounts: engineRows.map((item) => ({ file: item.path, count: item.stateFields.length })), diffs: stateDiffs, akbFields: typeShapes.map((item) => ({ file: item.file, field: item.akbProperty })) }),
    check('effect_akb_action_shape_alignment', 'All five engine Effect type lines match the active shape and include AkbAction.', effectShapeAlign, typeShapes.map((item) => ({ file: item.file, hash: item.effectSignatureSha256, containsAkbAction: item.effectContainsAkbAction }))),
    check('pending_akb_metadata_shape_alignment', 'All five engine Pending type lines match the active shape and include AKB moment/pool/echo metadata.', pendingShapeAlign, typeShapes.map((item) => ({ file: item.file, hash: item.pendingSignatureSha256, containsAkbMetadata: item.pendingContainsAkbMetadata }))),
    check('active_life_uses_active_engine_types', 'The active AKB life module type-imports State/Choice/Pending/LogEntry from the unversioned active engine.', Boolean(lifeTypeImport), { file: LIFE_PATH, line: lifeText.split(/\r?\n/).indexOf(lifeTypeImport) + 1, signature: lifeTypeImport }),
    check('life_field_read_candidates_fit_state_keys', 'Lexical s.field candidates in active AKB life are present as top-level State keys in all five engine declarations; this is a name-set check, not AST/type analysis.', fieldReadSubset, { distinctCandidates: akbLifeFieldReadCandidates.length, gaps: fieldReadGaps }),
    check('sources_unchanged_and_hashed', 'All five inspected engine files match their H951 current hashes; each legacy engine still has a runtime import edge into active life.', hashesStable && importOwnersCorrect, typeShapes.map((item) => ({ file: item.file, sourceHashMatchesH951: item.preH950HashStatus !== 'unknown', activeLifeRuntimeImport: item.activeLifeImport }))),
  ];
  return {
    batch: 'H952',
    auditRevision: 'r4',
    date: '2026-12-01',
    result: checks.every((row) => row.passed) ? 'PASS_STATIC_AKB_STATE_SHAPE_ALIGNMENT' : 'FINDINGS_STATIC_AKB_STATE_SHAPE_ALIGNMENT',
    scope: 'Compare top-level engine State fields, AKB field, Effect/Pending AKB portions, lexical life API State-field reads, and import/hash ownership across active .124 plus legacy engine v76/v77/v78/v113.',
    counts: { engineFiles: engineRows.length, activeStateFields: active.stateFields.length, lifeStateFieldCandidates: akbLifeFieldReadCandidates.length, checks: checks.length, stateShapeDiffCount: stateDiffs.filter((item) => item.missingFromLegacy.length || item.extraInLegacy.length).length, lexicalLifeFieldGapCount: fieldReadGaps.reduce((sum, item) => sum + item.missingCandidates.length, 0) },
    stateShape: typeShapes,
    extractionMethod: 'A bounded lexical scanner tracks string/comment state and nested brace depth, then splits State properties only at top-level semicolons. The s.field scan is retained as a lexical name-set cross-check only.',
    supersedes: [
      'The first calibration pass matched only the first inline State property on each line and treated its incomplete field set as a possible gap.',
      'The second calibration pass corrected property segmentation but compared a semicolon-free property signature against a semicolon-terminated expectation.',
      'Earlier H952 JSON calibration outputs are retained for traceability; only this r4 report is the acceptance evidence.',
    ],
    stateFieldDiffs: stateDiffs,
    lifeFieldReadCandidates: akbLifeFieldReadCandidates,
    lifeFieldCandidateGaps: fieldReadGaps,
    activeLifeStateTypeImport: lifeTypeImport,
    checks,
    interpretation: [
      'Matching text-level State field shapes, if present, do not prove TypeScript assignability because generic aliases, nested values, literal unions and declaration errors remain outside this scan.',
      'The same active AkbLife type is imported into multiple legacy engine modules. That provides a shared data shape but does not guarantee historical behavior or serialization compatibility.',
      'Lexical s.field candidates may include local variables or non-State values; name-set coverage is only a cross-check hint, not AST-derived access analysis.',
    ],
    not_verified: [
      'No parser/compiler/type checker/module resolver/build/test/browser/gameplay/save/load/replay ran.',
      'No source, schema, runtime, RNG, dependency or player save changed.',
      'No claim of full type compatibility or legacy save/replay correctness is made.',
    ],
  };
}

try {
  const report = audit();
  if (RUN) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((row) => row.passed).length}/${report.checks.length}; state fields=${report.counts.activeStateFields}, life-field candidates=${report.counts.lifeStateFieldCandidates}, field gaps=${report.counts.lexicalLifeFieldGapCount}.\n`);
    for (const row of report.checks.filter((item) => !item.passed)) process.stderr.write(`FINDING ${row.id}: ${row.statement}\n`);
  } else {
    process.stdout.write('Use --run to write the H952 AKB state-shape audit.\n');
  }
} catch (error) {
  process.stderr.write(`H952 AKB state-shape audit failed: ${error.message}\n`);
  process.exitCode = 1;
}

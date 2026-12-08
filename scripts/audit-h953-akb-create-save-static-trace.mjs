import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'output', 'h953', 'akb-create-save-static-trace-h953.json');
const ENGINE_ROWS = [
  { file: 'src/sim/engine.ts', version: 'growth-0.124.0', active: true },
  { file: 'src/sim/engine-v76.ts', version: 'growth-0.76.0', target: 'v76', guard: 'PREVIOUS_THIRTEENTH_ENGINE_VERSION' },
  { file: 'src/sim/engine-v77.ts', version: 'growth-0.77.0', target: 'v77', guard: 'PREVIOUS_TWELFTH_ENGINE_VERSION' },
  { file: 'src/sim/engine-v78.ts', version: 'growth-0.78.0', target: 'v78', guard: 'PREVIOUS_ELEVENTH_ENGINE_VERSION' },
  { file: 'src/sim/engine-v113.ts', version: 'growth-0.113.0', target: 'v113', guard: 'PREVIOUS_GROWTH_113_ENGINE_VERSION' },
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const readText = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const check = (id, statement, passed, details) => ({ id, statement, passed, details });

function objectLiteralAfter(text, anchor, file) {
  const anchorAt = text.indexOf(anchor);
  if (anchorAt < 0) throw new Error(`${file}: missing ${anchor}`);
  const open = text.indexOf('{', anchorAt + anchor.length - 1);
  if (open < 0) throw new Error(`${file}: initializer opening brace missing`);
  let depth = 0;
  let quote = null;
  for (let index = open; index < text.length; index++) {
    const char = text[index];
    if (quote) {
      if (char === '\\') { index++; continue; }
      if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') { quote = char; continue; }
    if (char === '{') depth++;
    else if (char === '}' && --depth === 0) return text.slice(open, index + 1);
  }
  throw new Error(`${file}: initializer object did not close`);
}

function audit() {
  const h950 = readJson('output/h950/legacy-life-call-sites-h950.json');
  const h951 = readJson('output/h951/legacy-source-manifest-owners-h951.json');
  const h952 = readJson('output/h952/akb-state-shape-alignment-h952-r4.json');
  const saveText = readText('src/sim/save.ts');
  const activeText = readText('src/sim/engine.ts');
  const engineDetails = ENGINE_ROWS.map((item) => {
    const text = readText(item.file);
    const actualVersion = text.match(/export const ENGINE_VERSION\s*=\s*'([^']+)'/)?.[1] ?? null;
    const initializer = objectLiteralAfter(text, 'const state:State=', item.file);
    const importsLifeFactory = /import\s*\{[^}]*\bnewAkbLife\b[^}]*\}\s*from\s*['"]\.\/akb-life['"]/.test(text);
    const owner = h951.owners.find((row) => row.path === item.file);
    return { ...item, actualVersion, importsLifeFactory, initializerHasAkbFactory: /\bakb\s*:\s*newAkbLife\s*\(\s*\)/.test(initializer), initializerHasAkbKey: /\bakb\s*:/.test(initializer), owner, sourceSha256: sha256(Buffer.from(text, 'utf8')) };
  });
  const routeChecks = ENGINE_ROWS.filter((item) => !item.active).map((item) => {
    const assertion = h950.dispatchAssertions.find((row) => row.id === `active_create_routes_${item.target}`);
    const enumMatch = saveText.match(/engine:z\.enum\(\[([\s\S]*?)\]\),world:/);
    return { version: item.version, target: item.target, guard: item.guard, routeAssertionPassed: assertion?.passed === true, routeExpectedVersion: assertion?.detail?.expectedVersion ?? null, saveEnumContainsGuard: Boolean(enumMatch?.[1].includes(item.guard)), engineVersionLiteralMatches: engineDetails.find((row) => row.file.endsWith(`engine-${item.target}.ts`))?.actualVersion === item.version };
  });
  const decodeStart = saveText.indexOf('export function decode(raw:string):Session {');
  const decodeEnd = saveText.indexOf('\n}', decodeStart + 1);
  const decodeBody = decodeStart >= 0 && decodeEnd > decodeStart ? saveText.slice(decodeStart, decodeEnd) : '';
  const checkpointSchemaUnknown = /checkpoint:z\.unknown\(\)/.test(saveText);
  const strictOuterSchema = /checkpoint:z\.unknown\(\),checksum:z\.string\(\)\}\)\.strict\(\)/.test(saveText);
  const encodeSnapshot = /checkpoint:session\.state,checksum:hash\(canonical\(session\.state\)\)/.test(saveText);
  const decodeRebuildsAndReplays = /let session=create\(d\.initial,d\.engine\);\s*for\(const c of d\.commands\)session=command\(session,c\);/.test(decodeBody);
  const decodeComparesBoth = /canonical\(d\.checkpoint\)!==snapshot/.test(decodeBody) && /hash\(snapshot\)\.toString\(16\)!==d\.checksum/.test(decodeBody);
  const decodeDoesNotHydrateCheckpoint = !/(?:session\.state|state)\s*=\s*d\.checkpoint/.test(decodeBody);
  const hashesStable = engineDetails.every((row) => row.owner?.currentSha256 === row.sourceSha256);
  const priorBaselines = h950.result === 'PASS_STATIC_LEGACY_API_CALLSITE_AND_ROUTE_TRACE' && h951.result === 'PASS_STATIC_MANIFEST_OWNER_SCAN' && h952.result === 'PASS_STATIC_AKB_STATE_SHAPE_ALIGNMENT';
  const createDefaults = engineDetails.every((row) => row.actualVersion === row.version && row.importsLifeFactory && row.initializerHasAkbFactory);
  const routeAllowed = routeChecks.every((row) => row.routeAssertionPassed && row.routeExpectedVersion === row.version && row.saveEnumContainsGuard && row.engineVersionLiteralMatches);
  const checks = [
    check('prior_static_baselines', 'H950 route/callsite, H951 source hash owner, and H952 state-shape inputs have their recorded passing status.', priorBaselines, { h950: h950.result, h951: h951.result, h952: h952.result }),
    check('engine_create_akb_defaults', 'Active .124 and engines v76/v77/v78/v113 import newAkbLife and initialize akb in their create State object.', createDefaults, engineDetails.map((row) => ({ file: row.file, version: row.actualVersion, importsLifeFactory: row.importsLifeFactory, initializerHasAkbFactory: row.initializerHasAkbFactory }))),
    check('legacy_create_routes_and_save_allowlist', 'Each legacy engine version has the H950 active create route and its route guard appears in the schema-1 save engine enum.', routeAllowed, routeChecks),
    check('save_schema_keeps_checkpoint_opaque', 'The outer schema is strict and requires a checkpoint field, but checkpoint itself is z.unknown rather than a State migration schema.', checkpointSchemaUnknown && strictOuterSchema, { checkpointSchemaUnknown, strictOuterSchema }),
    check('encode_records_checkpoint_and_checksum', 'Save encoding stores session.state as checkpoint and hashes the canonical state snapshot.', encodeSnapshot, { encodeSnapshot }),
    check('decode_replays_instead_of_hydrating', 'Decode calls create(initial, engine), replays commands, and does not assign the raw checkpoint into State.', decodeRebuildsAndReplays && decodeDoesNotHydrateCheckpoint, { decodeRebuildsAndReplays, decodeDoesNotHydrateCheckpoint }),
    check('decode_requires_exact_snapshot_and_hash', 'Decode compares both canonical replay state to checkpoint and its checksum; no default/migration path for a missing AKB field is visible here.', decodeComparesBoth, { decodeComparesBoth, checkpointSchemaUnknown }),
    check('inspected_sources_match_h951_hashes', 'All five engine files retain H951 current checksums at this static inspection point.', hashesStable, engineDetails.map((row) => ({ file: row.file, hashMatches: row.owner?.currentSha256 === row.sourceSha256 }))),
  ];
  return {
    batch: 'H953', date: '2026-12-01',
    result: checks.every((row) => row.passed) ? 'PASS_STATIC_AKB_CREATE_SAVE_ROUTE_TRACE' : 'FINDINGS_STATIC_AKB_CREATE_SAVE_ROUTE_TRACE',
    scope: 'Trace creation defaults, version routes, schema-1 engine allowlist, encode checkpoint, decode replay/checksum and source hashes for active growth-0.124 and legacy v76/v77/v78/v113. Static source review only.',
    counts: { engineFiles: engineDetails.length, legacyRoutes: routeChecks.length, checks: checks.length, akbCreateDefaultsPresent: engineDetails.filter((row) => row.initializerHasAkbFactory).length, legacySaveRouteMappings: routeChecks.filter((row) => row.routeAssertionPassed && row.saveEnumContainsGuard).length },
    engineInitializers: engineDetails.map((row) => ({ file: row.file, version: row.actualVersion, importsLifeFactory: row.importsLifeFactory, initializerHasAkbFactory: row.initializerHasAkbFactory, ownerHashMatchesH951: row.owner?.currentSha256 === row.sourceSha256 })),
    legacyRoutes: routeChecks,
    savePath: { schemaHasCheckpointUnknown: checkpointSchemaUnknown, strictOuterSchema, encodeStoresStateCheckpointAndHash: encodeSnapshot, decodeRebuildsFromInitialAndCommands: decodeRebuildsAndReplays, decodeComparesCheckpointAndChecksum: decodeComparesBoth, decodeDirectlyHydratesCheckpoint: !decodeDoesNotHydrateCheckpoint },
    checks,
    interpretation: [
      'Every inspected create initializer supplies a fresh AKB life object, but this says nothing about an already serialized historical checkpoint.',
      'Decode does not hydrate checkpoint directly: it reconstructs a session by version and command replay, then rejects when canonical checkpoint or checksum differs. A missing akb key is not normalized by the schema because checkpoint is opaque and exact comparison follows replay.',
      'Static code proves allowlist/route declarations only; it does not prove that the modules parse, load, replay, or preserve historical behavior.',
    ],
    not_verified: ['No compiler/parser/build/test/browser/gameplay/save-load/replay/R15 validation ran.', 'No source, runtime, schema, RNG, canonical data or player save changed.'],
  };
}

try {
  const report = audit();
  if (process.argv.includes('--run')) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((row) => row.passed).length}/${report.checks.length}; AKB create defaults=${report.counts.akbCreateDefaultsPresent}/${report.counts.engineFiles}; legacy save routes=${report.counts.legacySaveRouteMappings}/${report.counts.legacyRoutes}.\n`);
    for (const row of report.checks.filter((item) => !item.passed)) process.stderr.write(`FINDING ${row.id}: ${row.statement}\n`);
  } else process.stdout.write('Use --run to write the H953 AKB create/save trace.\n');
} catch (error) {
  process.stderr.write(`H953 AKB create/save trace failed: ${error.message}\n`);
  process.exitCode = 1;
}

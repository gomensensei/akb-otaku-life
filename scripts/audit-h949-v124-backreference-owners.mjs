import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const H944 = path.join(ROOT, 'output', 'h944', 'v124-import-closure-h944.json');
const H946 = path.join(ROOT, 'output', 'h946', 'freeze-pair-h946.json');
const H948 = path.join(ROOT, 'output', 'h948', 'v124-projected-closure-h948.json');
const GUARD = path.join(ROOT, 'output', 'h946', 'freeze-guard-candidates-h946.json');
const OUT = path.join(ROOT, 'output', 'h949', 'v124-backreference-owners-h949.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function check(id, statement, passed, details) { return { id, statement, passed, details }; }
function majorVersion(file) {
  const match = file.match(/(?:engine|akb-life)-v(\d+)\.ts$/);
  return match ? Number(match[1]) : 'active-unversioned';
}

function audit() {
  const graph = readJson(H944);
  const freeze = readJson(H946);
  const closure = readJson(H948);
  const guard = readJson(GUARD);
  const engineRefs = graph.edges.filter((edge) => edge.to === 'src/sim/engine.ts');
  const lifeRefs = graph.edges.filter((edge) => edge.to === 'src/sim/akb-life.ts');
  const refs = [...engineRefs, ...lifeRefs].map((edge) => {
    const lineText = fs.readFileSync(path.join(ROOT, edge.from), 'utf8').split(/\r?\n/)[edge.line - 1]?.trim() ?? '';
    return {
      from: edge.from,
      sourceVersion: majorVersion(edge.from),
      line: edge.line,
      specifier: edge.specifier,
      target: edge.to,
      typeOnly: edge.typeOnly,
      dynamic: edge.dynamic,
      signature: lineText,
      targetFamily: edge.to.endsWith('/engine.ts') ? 'mutable-engine-root' : 'mutable-life-root',
    };
  });
  const lifeTypeOwners = engineRefs.map((edge) => edge.from).sort();
  const lifeValueOwners = lifeRefs.map((edge) => edge.from).sort();
  const typeSignatures = [...new Set(engineRefs.map((edge) => refs.find((row) => row.from === edge.from && row.targetFamily === 'mutable-engine-root')?.signature ?? ''))];
  const valueSignatures = [...new Set(lifeRefs.map((edge) => refs.find((row) => row.from === edge.from && row.targetFamily === 'mutable-life-root')?.signature ?? ''))];
  const h946HashRowsMatch = freeze.sourceSnapshots.length === 2 && freeze.sourceSnapshots.every((row) => {
    const active = fs.readFileSync(path.join(ROOT, row.source));
    const raw = fs.readFileSync(path.join(ROOT, row.rawArchive));
    const frozen = fs.readFileSync(path.join(ROOT, row.frozen));
    const base = graph.modules.find((module) => module.path === row.source);
    return base && sha256(active) === base.sha256 && sha256(raw) === row.rawArchiveSha256 && sha256(frozen) === row.frozenSha256;
  });
  const sharedDrift = guard.files.filter((row) => sha256(fs.readFileSync(path.join(ROOT, row.path))) !== row.sha256).map((row) => row.path);
  const ownerSet = [...new Set(refs.map((row) => row.from))].sort();
  const groupedOwners = {
    lifeTypesFromEngine: {
      edgeCount: engineRefs.length,
      ownerCount: lifeTypeOwners.length,
      sourceKinds: { versioned: lifeTypeOwners.filter((file) => file.includes('-v')).length, active: lifeTypeOwners.filter((file) => !file.includes('-v')).length },
      sourceVersions: lifeTypeOwners.map((file) => ({ file, version: majorVersion(file) })),
      uniqueImportSignatures: typeSignatures,
    },
    legacyAndActiveEnginesImportingLife: {
      edgeCount: lifeRefs.length,
      ownerCount: lifeValueOwners.length,
      sourceVersions: lifeValueOwners.map((file) => ({ file, version: majorVersion(file) })),
      uniqueImportSignatures: valueSignatures,
    },
  };
  const checks = [
    check('h948_backref_totals', 'The H948 projected closure records 80 type-only engine back-references and 5 value/runtime life back-references.', closure.mutableBackReferences.activeEngine.count === 80 && closure.mutableBackReferences.activeEngine.typeOnly === 80 && closure.mutableBackReferences.activeLife.count === 5 && closure.mutableBackReferences.activeLife.runtimeOrValue === 5, { engine: closure.mutableBackReferences.activeEngine, life: closure.mutableBackReferences.activeLife }),
    check('owner_edge_inventory_complete', 'Every H944 edge targeting either mutable active root has an owner, line, specifier, and source excerpt.', refs.length === 85 && refs.every((row) => row.signature.length > 0), { referenceRows: refs.length, uniqueOwnerFiles: ownerSet.length }),
    check('engine_backrefs_are_type_only', 'All edges into active engine.ts are type-only, static imports from AKB life modules.', engineRefs.length === 80 && engineRefs.every((edge) => edge.typeOnly && !edge.dynamic && edge.from.includes('akb-life')), { count: engineRefs.length, signatures: typeSignatures }),
    check('life_backrefs_are_value_imports', 'All edges into active akb-life.ts are non-type static imports from the active engine or four versioned legacy engines.', lifeRefs.length === 5 && lifeRefs.every((edge) => !edge.typeOnly && !edge.dynamic && edge.from.includes('engine')), { count: lifeRefs.length, owners: lifeValueOwners, signatures: valueSignatures }),
    check('freeze_hashes_unchanged', 'Active roots, raw H946 archives, and frozen pair still match their recorded H944/H946 hashes.', h946HashRowsMatch, `two active/raw/frozen triples checked`),
    check('shared_guard_current', 'All 56 guarded unversioned shared dependencies retain their H946 hashes.', guard.count === 56 && guard.files.length === 56 && sharedDrift.length === 0, { count: guard.count, drifted: sharedDrift }),
    check('static_scope_explicit', 'The audit uses H944 source edges and does not claim TypeScript binding or runtime semantics.', graph.result === 'PASS_STATIC_IMPORT_CLOSURE' && closure.result === 'PASS_STATIC_PROJECTED_CLOSURE_WITH_MUTABLE_BACKREFS', { h944: graph.result, h948: closure.result }),
  ];
  return {
    batch: 'H949',
    date: '2026-12-01',
    result: checks.every((item) => item.passed) ? 'PASS_STATIC_BACKREFERENCE_OWNER_INVENTORY' : 'FAIL_STATIC_BACKREFERENCE_OWNER_INVENTORY',
    scope: 'Read-only classification of the 85 inbound literal import edges into the two unversioned active roots.',
    counts: { activeEngineEdges: engineRefs.length, activeLifeEdges: lifeRefs.length, totalEdges: refs.length, uniqueOwnerFiles: ownerSet.length, versionedLifeOwners: lifeTypeOwners.filter((file) => file.includes('-v')).length, versionedEngineOwners: lifeValueOwners.filter((file) => file.includes('-v')).length },
    groupedOwners,
    references: refs,
    possibleFreezeDirections: [
      { option: 'Keep pair unwired; defer any routing change until isolated validation exists.', risk: 'Does not provide a runnable frozen .124 branch, but preserves all existing history and save behavior.' },
      { option: 'Clone and namespace the affected legacy import owners while preserving their current imported implementation bytes.', risk: 'Creates a larger snapshot set; requires audit of imports and frozen manifests before touching any versioned source.' },
      { option: 'Extract shared engine state types behind a stable type-only module for future versions.', risk: 'Broad type ownership/refactor; cannot be assumed to repair old save/replay compatibility.' },
      { option: 'Retarget old branches directly to .124 modules.', risk: 'Not recommended without per-version semantic proof; could silently change historical behavior.' },
    ],
    checks,
    not_verified: [
      'No TypeScript parser/compiler/type checker/module resolution/build/test/browser/gameplay/save/load/replay ran.',
      'Source signatures classify import syntax, not the full set of imported symbols used in each module.',
      'No active/frozen source, runtime, schema, RNG, dependency, or player save was modified.',
    ],
  };
}

try {
  const report = audit();
  if (RUN) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((item) => item.passed).length}/${report.checks.length}; back-reference edges=${report.counts.totalEdges}, owners=${report.counts.uniqueOwnerFiles}.\n`);
    for (const item of report.checks.filter((row) => !row.passed)) process.stderr.write(`FAIL ${item.id}: ${item.statement}\n`);
    if (report.result.startsWith('FAIL')) process.exitCode = 1;
  } else {
    process.stdout.write('Use --run to write the H949 back-reference ownership inventory.\n');
  }
} catch (error) {
  process.stderr.write(`H949 back-reference inventory failed: ${error.message}\n`);
  process.exitCode = 1;
}

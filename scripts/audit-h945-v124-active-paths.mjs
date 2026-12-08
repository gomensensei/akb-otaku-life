import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h945');
const REPORT_PATH = path.join(OUTPUT_DIR, 'v124-active-paths-h945.json');
const H944_PATH = path.join(ROOT, 'output', 'h944', 'v124-import-closure-h944.json');
const RUN = process.argv.includes('--run');
const cache = new Map();
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

function read(file) {
  if (!cache.has(file)) cache.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8'));
  return cache.get(file);
}
function evidence(file, pattern) {
  const lines = read(file).split(/\r?\n/);
  const index = lines.findIndex((line) => pattern.test(line));
  return index < 0 ? null : { file, line: index + 1, excerpt: lines[index].trim().slice(0, 300) };
}
function assertion(id, statement, rows) {
  return { id, statement, passed: rows.every(Boolean), evidence: rows.filter(Boolean) };
}

const engineFile = 'src/sim/engine.ts';
const lifeFile = 'src/sim/akb-life.ts';
const graph = JSON.parse(fs.readFileSync(H944_PATH, 'utf8'));
const engineHash = sha256(fs.readFileSync(path.join(ROOT, engineFile)));
const lifeHash = sha256(fs.readFileSync(path.join(ROOT, lifeFile)));
const engineBranches = [...read(engineFile).matchAll(/if\(version===PREVIOUS_[A-Z0-9_]+_ENGINE_VERSION\)return v\d+\.create\(config\)/g)].length;
const commandBranches = [...read(engineFile).matchAll(/if\(session\.state\.version===PREVIOUS_[A-Z0-9_]+_ENGINE_VERSION\)return v\d+\.command/g)].length;
const graphEngine = graph.modules.find((item) => item.path === engineFile);
const graphLife = graph.modules.find((item) => item.path === lifeFile);
const directActive = graph.directImports.engine.filter((edge) => edge.to && ['src/sim/random.ts','src/sim/geography.ts','src/world/history.ts','src/sim/jobs.ts','src/sim/workload.ts','src/sim/workplace.ts','src/sim/akb-life.ts'].includes(edge.to)).map((edge) => edge.to);
const checks = [
  assertion('active_124_identity_hash', 'Current engine.ts identifies as growth-0.124.0 and its bytes match the H944 closure snapshot.', [
    evidence(engineFile, /export const ENGINE_VERSION = 'growth-0\.124\.0'/),
    graphEngine?.sha256 === engineHash ? { file: engineFile, line: null, excerpt: `H944 SHA-256 matches current engine.ts: ${engineHash}` } : null,
  ]),
  assertion('life_baseline_hash', 'Current active akb-life.ts bytes match the H944 closure snapshot.', [
    graphLife?.sha256 === lifeHash ? { file: lifeFile, line: null, excerpt: `H944 SHA-256 matches current akb-life.ts: ${lifeHash}` } : null,
  ]),
  assertion('active_create_defaults_to_124', 'create(config) defaults to ENGINE_VERSION; the current .124 path falls through legacy guards and constructs a state stamped with current ENGINE_VERSION plus newAkbLife().', [
    evidence(engineFile, /export function create\(config:Config,version=ENGINE_VERSION\)/),
    evidence(engineFile, /version:ENGINE_VERSION,worldVersion:WORLD_VERSION/),
    evidence(engineFile, /akb:newAkbLife\(\)/),
  ]),
  assertion('legacy_create_branches_are_explicit', 'The active wrapper has explicit version-selective create dispatches for historical engine versions, including .123 and .120; the calculated count is stored for review.', [
    evidence(engineFile, /if\(version===PREVIOUS_GROWTH_123_ENGINE_VERSION\)return v123\.create\(config\)/),
    evidence(engineFile, /if\(version===PREVIOUS_GROWTH_120_ENGINE_VERSION\)return v120\.create\(config\)/),
    engineBranches > 0 ? { file: engineFile, line: null, excerpt: `Explicit previous-engine create branches: ${engineBranches}` } : null,
  ]),
  assertion('active_command_defaults_to_124', 'The command wrapper routes older saved engine versions explicitly; a .124 state does not match those guards and continues through active command logic.', [
    evidence(engineFile, /export function command\(session:Session,input:Command\):Session/),
    evidence(engineFile, /if\(session\.state\.version===PREVIOUS_GROWTH_123_ENGINE_VERSION\)return v123\.command/),
    evidence(engineFile, /if\(session\.state\.version===PREVIOUS_GROWTH_120_ENGINE_VERSION\)return v120\.command/),
    commandBranches > 0 ? { file: engineFile, line: null, excerpt: `Explicit previous-engine command branches: ${commandBranches}; current .124 uses fall-through.` } : null,
  ]),
  assertion('active_engine_binds_active_life', 'The active engine imports the mutable unversioned akb-life module; a frozen .124 engine snapshot must point at the matching versioned life source.', [
    graph.directImports.engine.some((edge) => edge.to === lifeFile && !edge.typeOnly) ? { file: engineFile, line: null, excerpt: 'H944 direct-import graph confirms engine.ts -> active akb-life.ts runtime binding.' } : null,
    !fs.existsSync(path.join(ROOT, 'src/sim/engine-v124.ts')) ? { file: 'src/sim/engine-v124.ts', line: null, excerpt: 'No immutable engine-v124 snapshot exists.' } : null,
    !fs.existsSync(path.join(ROOT, 'src/sim/akb-life-v124.ts')) ? { file: 'src/sim/akb-life-v124.ts', line: null, excerpt: 'No immutable akb-life-v124 snapshot exists.' } : null,
  ]),
  assertion('life_type_import_targets_active_engine', 'The active AKB life source imports engine-owned state/choice types from engine.ts; a versioned copy should rebind this type-only edge to engine-v124.', [
    graph.directImports.life.some((edge) => edge.to === engineFile && edge.typeOnly) ? { file: lifeFile, line: 25, excerpt: 'H944 graph: akb-life.ts -> engine.ts is a type-only import.' } : null,
    evidence(lifeFile, /import type \{State,Choice/),
  ]),
  assertion('dependency_candidates_are_partitioned', 'H944 closure contains shared unversioned code/data alongside versioned historical modules; candidate list is retained with original hashes, not copied or modified.', [
    graph.sharedUnversionedModules.length === 56 ? { file: 'output/h944/v124-import-closure-h944.json', line: null, excerpt: '56 shared unversioned dependencies: 8 TS source modules and 48 JSON files.' } : null,
    graph.modules.filter((item) => item.category === 'versioned-file').length === 398 ? { file: 'output/h944/v124-import-closure-h944.json', line: null, excerpt: '398 version-suffixed TS files in static closure.' } : null,
  ]),
];

const report = {
  batch: 'H945',
  date: '2026-12-01',
  scope: 'Static distinction between active growth-0.124.0 create/command fall-through and explicitly imported legacy-version dispatch branches, using the H944 hashed import graph.',
  result: checks.every((item) => item.passed) ? 'PASS_STATIC_VERSION_PATH_TRACE' : 'FAIL_STATIC_VERSION_PATH_TRACE',
  counts: {
    explicitPreviousCreateBranches: engineBranches,
    explicitPreviousCommandBranches: commandBranches,
    h944StaticModules: graph.counts.modules,
    sharedUnversionedDependencies: graph.sharedUnversionedModules.length,
    versionedModules: graph.modules.filter((item) => item.category === 'versioned-file').length,
  },
  activeDirectSharedDependencies: directActive,
  sharedDependencyCandidates: graph.sharedUnversionedModules.map((file) => {
    const module = graph.modules.find((item) => item.path === file);
    return { path: file, bytes: module?.bytes, sha256: module?.sha256, kind: file.endsWith('.json') ? 'data/config' : 'source' };
  }),
  checks,
  findings: [
    'For a .124 save, top-level create/command fall through to current active implementation after older-version guards. Legacy imports are statically present for other saved versions but are not automatically the .124 state path.',
    'A verbatim engine-v124 copy still has to retarget both runtime active-life import in engine and type-only engine import in akb-life; keep the raw active hashes to document these deliberate bindings.',
    'The H944 dependency map is a static upper bound. Hashing the 56 shared files is a guard candidate; deciding which data are truly behavior-critical still needs ownership/revision review.',
  ],
  not_verified: [
    'No build/compiler/module resolution, runtime, save/load or replay was executed.',
    'No .124 immutable pair exists and no source copy was made.',
    'No runtime, RNG, schema, router, dependency or player save changed.',
  ],
};

if (RUN) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n');
  const failed = checks.filter((item) => !item.passed);
  process.stdout.write(`${report.result}: ${checks.length - failed.length}/${checks.length} assertions; create branches=${engineBranches}, command branches=${commandBranches}; ${path.relative(ROOT, REPORT_PATH)}\n`);
  if (failed.length) {
    for (const item of failed) process.stderr.write(`FAIL ${item.id}: ${item.statement}\n`);
    process.exitCode = 1;
  }
} else {
  process.stdout.write('Use --run to write the H945 static active/legacy route trace.\n');
}

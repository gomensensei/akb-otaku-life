import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const H944_PATH = path.join(ROOT, 'output', 'h944', 'v124-import-closure-h944.json');
const H946_PATH = path.join(ROOT, 'output', 'h946', 'freeze-pair-h946.json');
const GUARD_PATH = path.join(ROOT, 'output', 'h946', 'freeze-guard-candidates-h946.json');
const REPORT_PATH = path.join(ROOT, 'output', 'h948', 'v124-projected-closure-h948.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const rootPairs = [
  { active: 'src/sim/engine.ts', frozen: 'src/sim/engine-v124.ts', oldSpecifier: './akb-life', newSpecifier: './akb-life-v124', oldTarget: 'src/sim/akb-life.ts', newTarget: 'src/sim/akb-life-v124.ts', typeOnly: false },
  { active: 'src/sim/akb-life.ts', frozen: 'src/sim/akb-life-v124.ts', oldSpecifier: './engine', newSpecifier: './engine-v124', oldTarget: 'src/sim/engine.ts', newTarget: 'src/sim/engine-v124.ts', typeOnly: true },
];

function assert(condition, message) { if (!condition) throw new Error(message); }
function readJson(file) { return JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')); }
function check(id, statement, passed, details) { return { id, statement, passed, details }; }

function audit() {
  const graph = readJson('output/h944/v124-import-closure-h944.json');
  const freeze = readJson('output/h946/freeze-pair-h946.json');
  const guard = readJson('output/h946/freeze-guard-candidates-h946.json');
  assert(graph.result === 'PASS_STATIC_IMPORT_CLOSURE', 'H944 baseline failed');
  assert(freeze.status === 'prepared_unwired_snapshot_pair', 'H946 freeze pair status changed');

  const clonedEdges = [];
  const pairRewriteCounts = new Map(rootPairs.map((item) => [item.frozen, 0]));
  for (const pair of rootPairs) {
    const sourceEdges = graph.edges.filter((edge) => edge.from === pair.active);
    assert(sourceEdges.length > 0, `H944 has no direct edges for ${pair.active}`);
    for (const edge of sourceEdges) {
      const clone = { ...edge, from: pair.frozen };
      if (edge.specifier === pair.oldSpecifier) {
        assert(edge.to === pair.oldTarget && edge.typeOnly === pair.typeOnly, `Unexpected pair binding in ${pair.active}`);
        clone.specifier = pair.newSpecifier;
        clone.to = pair.newTarget;
        pairRewriteCounts.set(pair.frozen, pairRewriteCounts.get(pair.frozen) + 1);
      }
      clonedEdges.push(clone);
    }
  }
  assert([...pairRewriteCounts.values()].every((count) => count === 1), 'Each snapshot root must contain exactly one retargeted pair edge');

  // Keep the original H944 edges as well as cloned snapshot edges. This models
  // existing legacy imports that still point at the unversioned active roots.
  const projectedEdges = [...graph.edges, ...clonedEdges];
  const outgoing = new Map();
  for (const edge of projectedEdges) {
    if (!outgoing.has(edge.from)) outgoing.set(edge.from, []);
    outgoing.get(edge.from).push(edge);
  }
  const reachable = new Set(rootPairs.map((item) => item.frozen));
  const queue = [...reachable];
  while (queue.length) {
    const current = queue.shift();
    for (const edge of outgoing.get(current) ?? []) {
      if (edge.to && !reachable.has(edge.to)) {
        reachable.add(edge.to);
        queue.push(edge.to);
      }
    }
  }

  const reachableEdges = projectedEdges.filter((edge) => reachable.has(edge.from));
  const moduleByPath = new Map(graph.modules.map((module) => [module.path, module]));
  const categories = {};
  for (const modulePath of reachable) {
    const category = moduleByPath.get(modulePath)?.category ?? 'frozen-snapshot';
    categories[category] = (categories[category] ?? 0) + 1;
  }
  const missingTargets = reachableEdges.filter((edge) => !edge.to || (!moduleByPath.has(edge.to) && !rootPairs.some((item) => item.frozen === edge.to))).map((edge) => `${edge.from}:${edge.line}->${edge.to}`);
  const inboundToActiveEngine = reachableEdges.filter((edge) => edge.to === 'src/sim/engine.ts');
  const inboundToActiveLife = reachableEdges.filter((edge) => edge.to === 'src/sim/akb-life.ts');
  const mutableBackReferences = {
    activeEngine: { count: inboundToActiveEngine.length, typeOnly: inboundToActiveEngine.filter((edge) => edge.typeOnly).length, runtimeOrValue: inboundToActiveEngine.filter((edge) => !edge.typeOnly).length },
    activeLife: { count: inboundToActiveLife.length, typeOnly: inboundToActiveLife.filter((edge) => edge.typeOnly).length, runtimeOrValue: inboundToActiveLife.filter((edge) => !edge.typeOnly).length },
    sources: [...new Set([...inboundToActiveEngine, ...inboundToActiveLife].map((edge) => edge.from))].sort(),
  };
  const activeFiles = new Map(rootPairs.map((pair) => [pair.active, pair]));
  const accidentalActiveBackrefs = rootPairs.map((pair) => {
    const hashRow = freeze.sourceSnapshots.find((item) => item.source === pair.active && item.frozen === pair.frozen);
    const actualFrozen = fs.readFileSync(path.join(ROOT, pair.frozen));
    const actualRaw = fs.readFileSync(path.join(ROOT, hashRow.rawArchive));
    const actualActive = fs.readFileSync(path.join(ROOT, pair.active));
    const activeBaseline = graph.modules.find((item) => item.path === pair.active);
    return Boolean(hashRow && activeBaseline && sha256(actualActive) === activeBaseline.sha256 && sha256(actualRaw) === hashRow.rawArchiveSha256 && sha256(actualFrozen) === hashRow.frozenSha256);
  });
  const sharedDrift = guard.files.filter((item) => sha256(fs.readFileSync(path.join(ROOT, item.path))) !== item.sha256).map((item) => item.path);
  const basePaths = new Set(graph.modules.map((item) => item.path));
  const expectedProjectedNodes = graph.modules.length + 2;
  const checks = [
    check('h944_baseline', 'The H944 graph remains the hashed 456-module, 10,081-edge baseline.', graph.modules.length === 456 && graph.edges.length === 10081, { modules: graph.modules.length, edges: graph.edges.length }),
    check('paired_root_projection', 'Both active roots are cloned as versioned roots with exactly one pair import retarget each.', clonedEdges.length === 154 && [...pairRewriteCounts.values()].every((count) => count === 1), { clonedEdges: clonedEdges.length, rewrites: Object.fromEntries(pairRewriteCounts) }),
    check('raw_frozen_baselines', 'Current active bytes still match H944; frozen and raw-copy bytes match H946 hashes.', accidentalActiveBackrefs.every(Boolean), { sources: accidentalActiveBackrefs.length, allMatch: accidentalActiveBackrefs.every(Boolean) }),
    check('closure_resolves_against_static_graph', 'Every reachable edge target belongs to the H944 graph or the two added frozen roots.', missingTargets.length === 0, { missingCount: missingTargets.length, examples: missingTargets.slice(0, 10) }),
    check('projected_closure_extent', 'Projected static closure is the H944 node set plus the two frozen roots; this is static reachability, not runtime reachability.', reachable.size === expectedProjectedNodes && [...basePaths].every((item) => reachable.has(item)), { reachableNodes: reachable.size, expectedNodes: expectedProjectedNodes, categoryCounts: categories }),
    check('mutable_root_backreferences_detected', 'The projected closure explicitly records reverse edges into the unversioned active roots rather than hiding them.', inboundToActiveEngine.length > 0 && inboundToActiveLife.length > 0, mutableBackReferences),
    check('shared_hash_guard_current', 'All 56 H946 shared dependency candidates retain their original hashes.', guard.count === 56 && guard.files.length === 56 && sharedDrift.length === 0, { count: guard.count, drifted: sharedDrift }),
  ];
  return {
    batch: 'H948',
    date: '2026-12-01',
    result: checks.every((item) => item.passed) ? 'PASS_STATIC_PROJECTED_CLOSURE_WITH_MUTABLE_BACKREFS' : 'FAIL_STATIC_PROJECTED_CLOSURE',
    scope: 'H944 static graph plus two cloned H946 roots; original graph nodes and reverse references are preserved to reveal shared mutable-root couplings.',
    counts: { baseModules: graph.modules.length, baseEdges: graph.edges.length, clonedRootEdges: clonedEdges.length, projectedReachableNodes: reachable.size, projectedReachableEdges: reachableEdges.length, frozenRoots: rootPairs.length, sharedDependencies: guard.count },
    categories,
    mutableBackReferences,
    checks,
    interpretation: [
      'The H946 pair has direct version-bound links, but its projected transitive static closure also reaches the unversioned active engine.ts and akb-life.ts through legacy engine/life modules that retain old imports.',
      'Reverse references into engine.ts are type-only in the current H944 graph; references into akb-life.ts include runtime/value imports from legacy engine snapshots. Do not treat either as harmless without compiler/runtime evidence.',
      'This result is a source-graph projection, not a bundler or TypeScript module-resolution result. The pair remains unwired.',
    ],
    not_verified: [
      'No parser/compiler/type checker/module resolver/build/test/browser/gameplay/save/load/replay ran.',
      'No dependency or source was changed by this audit.',
      'No claim of exact runtime reachability or save compatibility is made.',
    ],
  };
}

try {
  const report = audit();
  if (RUN) {
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((item) => item.passed).length}/${report.checks.length}; nodes=${report.counts.projectedReachableNodes}, edges=${report.counts.projectedReachableEdges}.\n`);
    for (const item of report.checks.filter((row) => !row.passed)) process.stderr.write(`FAIL ${item.id}: ${item.statement}\n`);
    if (report.result === 'FAIL_STATIC_PROJECTED_CLOSURE') process.exitCode = 1;
  } else {
    process.stdout.write('Use --run to write the H948 projected closure audit.\n');
  }
} catch (error) {
  process.stderr.write(`H948 projected closure audit failed: ${error.message}\n`);
  process.exitCode = 1;
}

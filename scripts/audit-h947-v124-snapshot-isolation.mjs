import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const H944_PATH = path.join(ROOT, 'output', 'h944', 'v124-import-closure-h944.json');
const H946_PATH = path.join(ROOT, 'output', 'h946', 'freeze-pair-h946.json');
const GUARD_PATH = path.join(ROOT, 'output', 'h946', 'freeze-guard-candidates-h946.json');
const REPORT_PATH = path.join(ROOT, 'output', 'h947', 'v124-snapshot-isolation-h947.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const pair = [
  { source: 'src/sim/engine.ts', frozen: 'src/sim/engine-v124.ts', oldSpec: './akb-life', newSpec: './akb-life-v124', oldTarget: 'src/sim/akb-life.ts', newTarget: 'src/sim/akb-life-v124.ts', typeOnly: false },
  { source: 'src/sim/akb-life.ts', frozen: 'src/sim/akb-life-v124.ts', oldSpec: './engine', newSpec: './engine-v124', oldTarget: 'src/sim/engine.ts', newTarget: 'src/sim/engine-v124.ts', typeOnly: true },
];

function assert(condition, message) { if (!condition) throw new Error(message); }
function readJson(file) { return JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')); }
function fileBytes(file) { return fs.readFileSync(path.join(ROOT, file)); }
function relative(from, to) { return path.relative(ROOT, path.join(ROOT, from, to)).split(path.sep).join('/'); }
function edgeKey(edge) { return JSON.stringify(edge); }
function parseLiteralImports(text) {
  const rows = [];
  const pattern = /\b(?:from\s*|import\s*\(\s*)(['"])([^'"]+)\1/g;
  for (const match of text.matchAll(pattern)) {
    const prefix = match[0];
    const line = text.slice(0, match.index).split(/\r?\n/).length;
    rows.push({ line, specifier: match[2], dynamic: /\bimport\s*\(/.test(prefix) });
  }
  return rows;
}
function walkSources(directory) {
  const found = [];
  for (const entry of fs.readdirSync(path.join(ROOT, directory), { withFileTypes: true })) {
    const rel = `${directory}/${entry.name}`;
    if (entry.isDirectory()) found.push(...walkSources(rel));
    else if (/\.(?:ts|tsx)$/.test(entry.name)) found.push(rel);
  }
  return found;
}
function makeCheck(id, statement, passed, detail) { return { id, statement, passed, detail }; }

function audit() {
  const graph = readJson('output/h944/v124-import-closure-h944.json');
  const freeze = readJson('output/h946/freeze-pair-h946.json');
  const guard = readJson('output/h946/freeze-guard-candidates-h946.json');
  const perSource = [];
  const referenceFiles = walkSources('src');
  let targetCount = 0;
  let importCount = 0;
  let transformedEdges = 0;

  for (const spec of pair) {
    const baselineEdges = graph.edges.filter((edge) => edge.from === spec.source).sort((a, b) => a.line - b.line);
    const actualBytes = fileBytes(spec.frozen);
    const actualImports = parseLiteralImports(actualBytes.toString('utf8'));
    assert(actualImports.length === baselineEdges.length, `${spec.frozen}: import literal count differs from H944 (${actualImports.length} vs ${baselineEdges.length})`);
    const expectedEdges = baselineEdges.map((edge) => {
      const projected = { ...edge, from: spec.frozen };
      if (edge.specifier === spec.oldSpec) {
        assert(edge.to === spec.oldTarget && edge.typeOnly === spec.typeOnly, `${spec.source}: expected paired edge metadata mismatch`);
        projected.specifier = spec.newSpec;
        projected.to = spec.newTarget;
        transformedEdges++;
      }
      return projected;
    });
    for (let index = 0; index < baselineEdges.length; index++) {
      const base = baselineEdges[index];
      const projected = expectedEdges[index];
      const parsed = actualImports[index];
      assert(parsed.line === projected.line, `${spec.frozen}: import line drift at occurrence ${index + 1}`);
      assert(parsed.specifier === projected.specifier, `${spec.frozen}: import specifier drift at line ${parsed.line}`);
      assert(parsed.dynamic === projected.dynamic, `${spec.frozen}: import kind drift at line ${parsed.line}`);
      assert(projected.to && fs.existsSync(path.join(ROOT, projected.to)), `${spec.frozen}: imported target missing: ${projected.to}`);
      targetCount++;
    }
    importCount += actualImports.length;
    const oldBackReference = actualImports.filter((row) => row.specifier === spec.oldSpec).length;
    const pairReference = actualImports.filter((row) => row.specifier === spec.newSpec).length;
    assert(oldBackReference === 0 && pairReference === 1, `${spec.frozen}: pair binding is not isolated`);
    perSource.push({ path: spec.frozen, importCount: actualImports.length, oldPairBindingCount: oldBackReference, newPairBindingCount: pairReference, importedTargetsExist: true, expectedEdgeCount: expectedEdges.length });
  }

  const pairFiles = new Set(pair.map((item) => item.frozen));
  const activeMentions = [];
  for (const file of referenceFiles) {
    if (pairFiles.has(file)) continue;
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    if (/engine-v124|akb-life-v124/.test(text)) activeMentions.push(file);
  }
  const sharedDrift = guard.files.filter((item) => sha256(fileBytes(item.path)) !== item.sha256).map((item) => item.path);
  const freezeRowsValid = pair.every((spec) => {
    const row = freeze.sourceSnapshots.find((item) => item.frozen === spec.frozen);
    return row && sha256(fileBytes(spec.frozen)) === row.frozenSha256 && sha256(fileBytes(row.rawArchive)) === row.rawArchiveSha256;
  });
  const activeFilesDoNotReferencePair = activeMentions.length === 0;
  const pairImportEdgesMatchBaseline = importCount === 154 && transformedEdges === 2 && targetCount === 154;
  const sharedGuardValid = guard.count === 56 && guard.files.length === 56 && sharedDrift.length === 0;
  const noActiveRouteChanged = !/engine-v124|akb-life-v124/.test(fileBytes('src/sim/engine.ts').toString('utf8'));
  const checks = [
    makeCheck('freeze_hashes_unchanged', 'Both H946 frozen sources and raw archives still match their recorded hashes.', freezeRowsValid, `2 frozen files checked; H946 source and archive records retained.`),
    makeCheck('paired_import_bindings', 'The frozen engine points to frozen life; frozen life points back to frozen engine only.', perSource.every((item) => item.oldPairBindingCount === 0 && item.newPairBindingCount === 1), perSource),
    makeCheck('h944_edge_projection', 'All frozen direct import occurrences match H944 after only the two paired source-path/specifier/target rewrites.', pairImportEdgesMatchBaseline, { projectedEdges: targetCount, literalImports: importCount, allowedPairEdgeRewrites: transformedEdges, perSource }),
    makeCheck('all_import_targets_exist', 'Every literal import target represented in the frozen source pair exists as a repository file.', targetCount === 154, `Checked ${targetCount} static direct import targets.`),
    makeCheck('active_tree_does_not_reference_snapshots', 'No other TypeScript source under src references either versioned snapshot name.', activeFilesDoNotReferencePair, { scannedTypeScriptFiles: referenceFiles.length, offendingFiles: activeMentions }),
    makeCheck('active_dispatcher_unchanged_boundary', 'The current active engine source contains no reference to either frozen snapshot.', noActiveRouteChanged, 'engine.ts remains on its unversioned active life binding.'),
    makeCheck('shared_hash_guard_current', 'All H946 candidate shared dependencies still match their recorded SHA-256 baseline.', sharedGuardValid, { baselineFiles: guard.count, drifted: sharedDrift }),
  ];
  return {
    batch: 'H947',
    date: '2026-12-01',
    result: checks.every((item) => item.passed) ? 'PASS_STATIC_SNAPSHOT_ISOLATION' : 'FAIL_STATIC_SNAPSHOT_ISOLATION',
    scope: 'Static line/specifier edge projection from H944 plus H946 hash and source-tree reference checks; not TypeScript module resolution or runtime reachability.',
    counts: { sourcePair: pair.length, frozenLiteralImports: importCount, h944ProjectedEdges: targetCount, allowedPairRewrites: transformedEdges, scannedSourceFiles: referenceFiles.length, sharedDependencies: guard.count },
    checks,
    not_verified: [
      'No TS parser/compiler/type-check/module resolver/build/test/browser/gameplay/save/load/replay ran.',
      'H944 import graph remains a static superset; this audit does not prove the exact runtime dependency closure.',
      'The new .124 pair remains unwired and does not establish old-save compatibility.',
    ],
  };
}

try {
  const report = audit();
  if (RUN) {
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((item) => item.passed).length}/${report.checks.length} checks; imports=${report.counts.frozenLiteralImports}, targets=${report.counts.h944ProjectedEdges}, shared=${report.counts.sharedDependencies}.\n`);
    for (const check of report.checks.filter((item) => !item.passed)) process.stderr.write(`FAIL ${check.id}: ${check.statement}\n`);
    if (report.result !== 'PASS_STATIC_SNAPSHOT_ISOLATION') process.exitCode = 1;
  } else {
    process.stdout.write('Use --run to write the H947 static snapshot-isolation audit.\n');
  }
} catch (error) {
  process.stderr.write(`H947 isolation audit failed: ${error.message}\n`);
  process.exitCode = 1;
}

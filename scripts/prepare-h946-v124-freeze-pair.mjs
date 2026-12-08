import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const H944_PATH = path.join(ROOT, 'output', 'h944', 'v124-import-closure-h944.json');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h946');
const RAW_DIR = path.join(OUTPUT_DIR, 'raw-active-0.124');
const REPORT_PATH = path.join(OUTPUT_DIR, 'freeze-pair-h946.json');
const GUARD_PATH = path.join(OUTPUT_DIR, 'freeze-guard-candidates-h946.json');
const SOURCES = [
  { source: 'src/sim/engine.ts', raw: 'output/h946/raw-active-0.124/engine.ts', frozen: 'src/sim/engine-v124.ts', from: "from './akb-life';", to: "from './akb-life-v124';", reason: 'runtime life import is pinned to the paired .124 life snapshot' },
  { source: 'src/sim/akb-life.ts', raw: 'output/h946/raw-active-0.124/akb-life.ts', frozen: 'src/sim/akb-life-v124.ts', from: "from './engine';", to: "from './engine-v124';", reason: 'type-only engine import is pinned to the paired .124 engine snapshot' },
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const verifyMode = process.argv.includes('--verify');
const prepareMode = process.argv.includes('--prepare');

function assert(condition, message) { if (!condition) throw new Error(message); }
function jsonFile(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function currentPath(file) { return path.join(ROOT, file); }
function rewriteExactly(source, spec) {
  const count = source.split(spec.from).length - 1;
  assert(count === 1, `${spec.source}: expected exactly one import token ${spec.from}; found ${count}`);
  return source.replace(spec.from, spec.to);
}

function validateBaseline(graph) {
  for (const item of SOURCES) {
    const original = fs.readFileSync(currentPath(item.source));
    const baseline = graph.modules.find((row) => row.path === item.source);
    assert(baseline, `H944 graph has no source hash for ${item.source}`);
    assert(sha256(original) === baseline.sha256, `${item.source} changed since H944 baseline`);
  }
  for (const file of graph.sharedUnversionedModules) {
    const baseline = graph.modules.find((row) => row.path === file);
    assert(baseline, `H944 graph has no shared dependency hash for ${file}`);
    assert(sha256(fs.readFileSync(currentPath(file))) === baseline.sha256, `${file} changed since H944 shared-dependency baseline`);
  }
}

function writeNew(file, data) {
  fs.mkdirSync(path.dirname(currentPath(file)), { recursive: true });
  fs.writeFileSync(currentPath(file), data, { flag: 'wx' });
}

function buildRecords(graph) {
  return {
    batch: 'H946',
    date: '2026-12-01',
    status: 'prepared_unwired_snapshot_pair',
    baseEngineVersion: 'growth-0.124.0',
    sourceGraph: 'output/h944/v124-import-closure-h944.json',
    sourceSnapshots: SOURCES.map((item) => {
      const raw = fs.readFileSync(currentPath(item.source));
      const rawText = raw.toString('utf8');
      const frozen = Buffer.from(rewriteExactly(rawText, item), 'utf8');
      return {
        source: item.source,
        sourceBytes: raw.length,
        sourceSha256: sha256(raw),
        rawArchive: item.raw,
        rawArchiveBytes: raw.length,
        rawArchiveSha256: sha256(raw),
        frozen: item.frozen,
        frozenBytes: frozen.length,
        frozenSha256: sha256(frozen),
        allowedImportRewrite: { from: item.from, to: item.to, reason: item.reason, occurrenceCount: 1 },
      };
    }),
    sharedDependencyCandidates: graph.sharedUnversionedModules.map((file) => {
      const row = graph.modules.find((item) => item.path === file);
      return { path: file, bytes: row.bytes, sha256: row.sha256, kind: file.endsWith('.json') ? 'data-config' : 'source' };
    }),
    limitations: [
      'Snapshots are not imported by active engine.ts; no .124 dispatcher path was added.',
      'Only the paired engine/life import specifiers differ from the raw active originals. Shared dependencies remain external and require hash review if changed.',
      'This preparation does not prove parsing, binding, semantic types, module resolution, runtime behavior or old-save replay.',
      'No save schema, command grammar, RNG, router, dependency or player save changed.',
    ],
  };
}

function prepare() {
  assert(fs.existsSync(H944_PATH), 'H944 import closure report missing');
  const graph = jsonFile(H944_PATH);
  assert(graph.result === 'PASS_STATIC_IMPORT_CLOSURE', 'H944 baseline is not a clean static closure');
  validateBaseline(graph);
  const destinations = [...SOURCES.flatMap((item) => [item.raw, item.frozen]), 'output/h946/freeze-pair-h946.json', 'output/h946/freeze-guard-candidates-h946.json'];
  for (const destination of destinations) assert(!fs.existsSync(currentPath(destination)), `Refusing to overwrite existing destination: ${destination}`);
  const records = buildRecords(graph);
  fs.mkdirSync(RAW_DIR, { recursive: true });
  for (const [index, item] of SOURCES.entries()) {
    const raw = fs.readFileSync(currentPath(item.source));
    const frozen = Buffer.from(rewriteExactly(raw.toString('utf8'), item), 'utf8');
    writeNew(item.raw, raw);
    writeNew(item.frozen, frozen);
  }
  writeNew('output/h946/freeze-guard-candidates-h946.json', Buffer.from(JSON.stringify({ batch: 'H946', base: 'H944 shared unversioned dependency hash set', count: records.sharedDependencyCandidates.length, files: records.sharedDependencyCandidates }, null, 2) + '\n', 'utf8'));
  writeNew('output/h946/freeze-pair-h946.json', Buffer.from(JSON.stringify(records, null, 2) + '\n', 'utf8'));
  process.stdout.write(`H946 prepared two unwired snapshots; exact import rewrites=2; shared dependency hash candidates=${records.sharedDependencyCandidates.length}.\n`);
}

function verify() {
  const report = jsonFile(REPORT_PATH);
  const guard = jsonFile(GUARD_PATH);
  assert(report.status === 'prepared_unwired_snapshot_pair', 'H946 report status mismatch');
  assert(report.sourceSnapshots.length === 2, 'Expected two source snapshots');
  assert(guard.count === report.sharedDependencyCandidates.length, 'Shared dependency candidate count mismatch');
  const graph = jsonFile(H944_PATH);
  validateBaseline(graph);
  for (const record of report.sourceSnapshots) {
    const sourceBytes = fs.readFileSync(currentPath(record.source));
    const rawBytes = fs.readFileSync(currentPath(record.rawArchive));
    const frozenBytes = fs.readFileSync(currentPath(record.frozen));
    assert(sha256(sourceBytes) === record.sourceSha256, `${record.source}: active bytes differ from recorded source baseline`);
    assert(sha256(rawBytes) === record.rawArchiveSha256, `${record.rawArchive}: raw archive hash mismatch`);
    assert(rawBytes.equals(sourceBytes), `${record.rawArchive}: raw archive differs from active source bytes`);
    const spec = SOURCES.find((item) => item.source === record.source);
    const expected = Buffer.from(rewriteExactly(rawBytes.toString('utf8'), spec), 'utf8');
    assert(frozenBytes.equals(expected), `${record.frozen}: contains changes beyond its one approved import rewrite`);
    assert(sha256(frozenBytes) === record.frozenSha256, `${record.frozen}: recorded hash mismatch`);
  }
  for (const item of guard.files) {
    assert(sha256(fs.readFileSync(currentPath(item.path))) === item.sha256, `${item.path}: shared dependency drifted from H946 baseline`);
  }
  process.stdout.write(`PASS_STATIC_FREEZE_PAIR: 2 raw copies, 2 allowed import rewrites, ${guard.count} shared dependency hashes, 0 mismatch; dispatcher remains unwired.\n`);
}

try {
  assert(prepareMode !== verifyMode, 'Choose exactly one mode: --prepare or --verify');
  if (prepareMode) prepare();
  else verify();
} catch (error) {
  process.stderr.write(`H946 freeze preparation ${prepareMode ? 'failed' : 'verification failed'}: ${error.message}\n`);
  process.exitCode = 1;
}

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h944');
const REPORT_PATH = path.join(OUTPUT_DIR, 'v124-import-closure-h944.json');
const RUN = process.argv.includes('--run');
const ROOTS = ['src/sim/engine.ts', 'src/sim/akb-life.ts'];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const visited = new Map();
const edges = [];
const unresolved = [];
const externals = new Set();

function relative(file) { return path.relative(ROOT, file).replaceAll(path.sep, '/'); }
function classify(file) {
  const name = path.basename(file);
  if (/(?:^|-)v\d+\.(?:ts|tsx)$/.test(name)) return 'versioned-file';
  if (name === 'engine.ts' || name === 'akb-life.ts') return 'active-entry';
  return 'shared-unversioned-file';
}
function resolveRelative(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);
  const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.json`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')];
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile()) ?? null;
}
function importsFrom(source, file) {
  const rows = [];
  const staticPattern = /(?:^|\n)\s*(import\s+(type\s+)?[\s\S]*?\s+from|export\s+[\s\S]*?\s+from)\s*['"]([^'"]+)['"]\s*;?/g;
  for (const match of source.matchAll(staticPattern)) {
    const specifier = match[3];
    const line = source.slice(0, match.index + match[0].length).split(/\r?\n/).length;
    rows.push({ specifier, line, typeOnly: match[2] !== undefined });
  }
  const dynamicPattern = /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const match of source.matchAll(dynamicPattern)) {
    const line = source.slice(0, match.index).split(/\r?\n/).length;
    rows.push({ specifier: match[1], line, typeOnly: false, dynamic: true });
  }
  return rows;
}
function visit(file) {
  const key = relative(file);
  if (visited.has(key)) return;
  const data = fs.readFileSync(file);
  const source = data.toString('utf8');
  visited.set(key, { path: key, bytes: data.length, sha256: sha256(data), category: classify(file) });
  for (const item of importsFrom(source, file)) {
    if (!item.specifier.startsWith('.')) {
      externals.add(item.specifier);
      edges.push({ from: key, line: item.line, specifier: item.specifier, to: null, edge: 'external', typeOnly: item.typeOnly, dynamic: !!item.dynamic });
      continue;
    }
    const target = resolveRelative(file, item.specifier);
    if (!target || !target.startsWith(ROOT + path.sep)) {
      unresolved.push({ from: key, line: item.line, specifier: item.specifier, dynamic: !!item.dynamic });
      edges.push({ from: key, line: item.line, specifier: item.specifier, to: null, edge: 'unresolved-relative', typeOnly: item.typeOnly, dynamic: !!item.dynamic });
      continue;
    }
    const to = relative(target);
    edges.push({ from: key, line: item.line, specifier: item.specifier, to, edge: item.dynamic ? 'dynamic-relative' : 'relative', typeOnly: item.typeOnly, dynamic: !!item.dynamic });
    visit(target);
  }
}

for (const root of ROOTS) visit(path.join(ROOT, root));
const modules = [...visited.values()].sort((a, b) => a.path.localeCompare(b.path));
const unversioned = modules.filter((item) => item.category === 'shared-unversioned-file').map((item) => item.path);
const directEngineImports = edges.filter((edge) => edge.from === ROOTS[0]);
const directLifeImports = edges.filter((edge) => edge.from === ROOTS[1]);
const hasVersionedLifeBinding = directEngineImports.some((edge) => edge.to === 'src/sim/akb-life.ts');
const report = {
  batch: 'H944',
  date: '2026-12-01',
  scope: 'Static ES module import-closure map rooted at active growth-0.124 engine.ts and akb-life.ts; no files were changed.',
  result: unresolved.length === 0 ? 'PASS_STATIC_IMPORT_CLOSURE' : 'REVIEW_UNRESOLVED_RELATIVE_IMPORTS',
  roots: ROOTS,
  counts: {
    modules: modules.length,
    relativeEdges: edges.filter((edge) => edge.edge === 'relative' || edge.edge === 'dynamic-relative').length,
    typeOnlyEdges: edges.filter((edge) => edge.typeOnly).length,
    externalSpecifiers: externals.size,
    unresolvedRelativeImports: unresolved.length,
    sharedUnversionedModules: unversioned.length,
  },
  directImports: {
    engine: directEngineImports,
    life: directLifeImports,
  },
  modules,
  sharedUnversionedModules: unversioned,
  externalSpecifiers: [...externals].sort(),
  edges,
  unresolved,
  findings: [
    `The active engine imports the active life module: ${hasVersionedLifeBinding ? 'yes' : 'no'}; a future engine-v124 snapshot must bind to the versioned life snapshot rather than a mutable active path.`,
    'This graph follows literal static/dynamic ES module specifiers only. It does not prove bundler resolution, generated imports, runtime reachability, or that every listed transitive file affects every save replay.',
    'Unversioned shared modules require an explicit immutable contract or version pin before any one can be edited in a future engine while preserving old deterministic replay.',
  ],
  not_verified: [
    'No compiler, bundler, module resolver, runtime, save/load or replay was invoked.',
    'The graph records source dependencies, not conditional execution paths. External package resolution and build aliases were not tested.',
    'No active/frozen source, RNG, router, schema, dependency, or player data changed.',
  ],
};

if (RUN) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n');
  process.stdout.write(`${report.result}: ${modules.length} modules, ${report.counts.relativeEdges} relative edges, ${unresolved.length} unresolved; ${path.relative(ROOT, REPORT_PATH)}\n`);
  if (unresolved.length) process.exitCode = 1;
} else {
  process.stdout.write('Use --run to write the H944 static import-closure report.\n');
}

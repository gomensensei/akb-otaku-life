import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const H944 = path.join(ROOT, 'output', 'h944', 'v124-import-closure-h944.json');
const H946 = path.join(ROOT, 'output', 'h946', 'freeze-pair-h946.json');
const H949 = path.join(ROOT, 'output', 'h949', 'v124-backreference-owners-h949.json');
const ACTIVE_ENGINE = 'src/sim/engine.ts';
const OUT = path.join(ROOT, 'output', 'h950', 'legacy-life-call-sites-h950.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const legacy = [
  { version: 76, file: 'src/sim/engine-v76.ts', alias: 'v76', guard: 'PREVIOUS_THIRTEENTH_ENGINE_VERSION' },
  { version: 77, file: 'src/sim/engine-v77.ts', alias: 'v77', guard: 'PREVIOUS_TWELFTH_ENGINE_VERSION' },
  { version: 78, file: 'src/sim/engine-v78.ts', alias: 'v78', guard: 'PREVIOUS_ELEVENTH_ENGINE_VERSION' },
  { version: 113, file: 'src/sim/engine-v113.ts', alias: 'v113', guard: 'PREVIOUS_GROWTH_113_ENGINE_VERSION' },
];
const apiSymbols = ['newAkbLife', 'nextAkbPending', 'recordAkbWorld', 'applyAkbAction', 'akbChoiceReason'];
const operations = [
  { name: 'create', guardInput: (guard) => `version===${guard}` },
  { name: 'resources', guardInput: (guard) => `s.version===${guard}` },
  { name: 'choiceReason', guardInput: (guard) => `s.version===${guard}` },
  { name: 'command', guardInput: (guard) => `session.state.version===${guard}` },
];

function assert(condition, message) { if (!condition) throw new Error(message); }
function readJson(file) { return JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')); }
function source(file) { return fs.readFileSync(path.join(ROOT, file), 'utf8'); }
function check(id, statement, passed, detail) { return { id, statement, passed, detail }; }
function escapeRegExp(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function callSites(file, text, symbol) {
  const lines = text.split(/\r?\n/);
  const functions = [];
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^\s*(?:export\s+)?(?:async\s+)?function\s+([\w$]+)/);
    if (match) functions.push({ line: i + 1, name: match[1] });
  }
  const pattern = new RegExp(`\\b${escapeRegExp(symbol)}\\s*\\(`, 'g');
  const sites = [];
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*import\b/.test(lines[i])) continue;
    for (const match of lines[i].matchAll(pattern)) {
      const owner = [...functions].reverse().find((item) => item.line <= i + 1);
      sites.push({ line: i + 1, nearestFunctionDeclaration: owner?.name ?? null, excerpt: lines[i].trim().slice(0, 320), matchedText: match[0] });
    }
  }
  return sites;
}

function audit() {
  const graph = readJson('output/h944/v124-import-closure-h944.json');
  const owners = readJson('output/h949/v124-backreference-owners-h949.json');
  const freeze = readJson('output/h946/freeze-pair-h946.json');
  const activeText = source(ACTIVE_ENGINE);
  const ownerInventoryMatches = owners.result === 'PASS_STATIC_BACKREFERENCE_OWNER_INVENTORY' && owners.counts.versionedEngineOwners === 4 && owners.groupedOwners.legacyAndActiveEnginesImportingLife.sourceVersions.filter((row) => row.version !== 'active-unversioned').length === 4;
  const legacyReports = [];
  const callAssertions = [];
  const dispatchAssertions = [];
  const immutableVersionHashes = [];

  for (const item of legacy) {
    const text = source(item.file);
    const versionMatch = text.match(/export const ENGINE_VERSION\s*=\s*['"]([^'"]+)['"]/);
    assert(versionMatch, `${item.file}: missing ENGINE_VERSION string`);
    const importEdge = graph.edges.find((edge) => edge.from === item.file && edge.to === 'src/sim/akb-life.ts');
    const importLine = importEdge ? text.split(/\r?\n/)[importEdge.line - 1]?.trim() : null;
    const symbolCalls = Object.fromEntries(apiSymbols.map((symbol) => [symbol, callSites(item.file, text, symbol)]));
    const allApiUsed = apiSymbols.every((symbol) => symbolCalls[symbol].length > 0);
    const actualVersion = `growth-0.${item.version}.0`;
    callAssertions.push(check(`v${item.version}_imports_active_life`, `engine-v${item.version} statically imports the shared active life API.`, Boolean(importEdge && !importEdge.typeOnly && importLine?.includes("from './akb-life'")), { file: item.file, line: importEdge?.line ?? null, importLine }));
    callAssertions.push(check(`v${item.version}_uses_life_api`, `All five value-imported AKB life functions appear at lexical call sites in engine-v${item.version}.`, allApiUsed, Object.fromEntries(Object.entries(symbolCalls).map(([symbol, sites]) => [symbol, sites.map((site) => ({ line: site.line, owner: site.enclosingExportedFunction }))]))));
    assert(versionMatch[1] === actualVersion, `${item.file}: ENGINE_VERSION=${versionMatch[1]} does not match expected ${actualVersion}`);
    legacyReports.push({ file: item.file, version: versionMatch[1], alias: item.alias, activeLifeImport: { line: importEdge.line, typeOnly: importEdge.typeOnly, signature: importLine }, symbolCallSites: symbolCalls });
    for (const operation of operations) {
      const routeText = `if(${operation.guardInput(item.guard)})return ${item.alias}.${operation.name}`;
      const routeRegex = new RegExp(escapeRegExp(routeText));
      const constantRegex = new RegExp(`export const ${escapeRegExp(item.guard)}\\s*=\\s*['"]${escapeRegExp(actualVersion)}['"]`);
      const routePresent = routeRegex.test(activeText);
      const constantPresent = constantRegex.test(activeText);
      dispatchAssertions.push(check(`active_${operation.name}_routes_v${item.version}`, `Active ${operation.name} wrapper binds ${item.guard} (${actualVersion}) to ${item.alias}.${operation.name}.`, routePresent && constantPresent, { engine: ACTIVE_ENGINE, guard: item.guard, expectedVersion: actualVersion, routePresent, constantPresent, routeText }));
    }
    const row = freeze.sourceSnapshots.find((entry) => entry.source === item.file);
    if (row) immutableVersionHashes.push({ path: item.file, frozenManifestEntry: false, currentSha256: sha256(Buffer.from(text)), bytes: Buffer.byteLength(text), note: 'Legacy engine is verified as a current source owner; no H946 claim that it is frozen.' });
  }

  const activeFileRows = freeze.sourceSnapshots;
  const activePairHashes = activeFileRows.length === 2 && activeFileRows.every((row) => sha256(fs.readFileSync(path.join(ROOT, row.source))) === row.sourceSha256 && sha256(fs.readFileSync(path.join(ROOT, row.frozen))) === row.frozenSha256);
  const totalCallAssertionsPassed = callAssertions.filter((row) => row.passed).length;
  const totalDispatchAssertionsPassed = dispatchAssertions.filter((row) => row.passed).length;
  const checks = [
    check('h949_owner_inventory_baseline', 'H949 owner inventory is complete for the four legacy engine importers.', ownerInventoryMatches, { result: owners.result, versionedEngineOwners: owners.counts.versionedEngineOwners }),
    check('legacy_engine_versions', 'Each of the four importer files identifies the expected growth engine version.', legacyReports.length === 4 && legacyReports.every((row) => row.version === `growth-0.${Number(row.version.match(/0\.(\d+)\.0/)[1])}.0`), legacyReports.map((row) => ({ file: row.file, version: row.version }))),
    check('life_value_imports_used', 'All five shared AKB life functions have lexical call sites in each legacy engine file.', totalCallAssertionsPassed === 8, { passed: totalCallAssertionsPassed, total: 8, details: callAssertions }),
    check('active_dispatch_routes', 'Current active wrappers contain matching version constants and create/resources/choiceReason/command dispatch branches for v76/v77/v78/v113.', totalDispatchAssertionsPassed === 16, { passed: totalDispatchAssertionsPassed, total: 16, details: dispatchAssertions }),
    check('active_pair_hashes', 'H946 active and frozen pair hashes remain unchanged.', activePairHashes, activeFileRows.map((row) => ({ source: row.source, frozen: row.frozen, sourceMatch: sha256(fs.readFileSync(path.join(ROOT, row.source))) === row.sourceSha256, frozenMatch: sha256(fs.readFileSync(path.join(ROOT, row.frozen))) === row.frozenSha256 }))),
  ];
  return {
    batch: 'H950',
    date: '2026-12-01',
    result: checks.every((row) => row.passed) ? 'PASS_STATIC_LEGACY_API_CALLSITE_AND_ROUTE_TRACE' : 'FAIL_STATIC_LEGACY_API_CALLSITE_AND_ROUTE_TRACE',
    scope: 'Lexical call-site and active-wrapper dispatch mapping for engine-v76/v77/v78/v113 importers of unversioned akb-life.ts.',
    counts: { legacyImporters: legacyReports.length, lifeValueSymbols: apiSymbols.length, callsiteAssertions: callAssertions.length, routeAssertions: dispatchAssertions.length, frozenActivePairHashes: activeFileRows.length },
    legacyImporters: legacyReports,
    dispatchAssertions,
    checks,
    interpretation: [
      'The current wrapper text maps growth-0.76.0/.77.0/.78.0/.113.0 to the matching historical engine modules in create/resources/choiceReason/command wrappers.',
      'Each of those four modules calls all five imported active-life functions at lexical source sites; this confirms source-level coupling exists in those versioned modules, not that every call runs for every saved state.',
      'The old engine files are not rewritten or redirected. Whether the current active life implementation is semantically compatible with these engine states remains unverified.',
    ],
    legacyEngineCurrentHashes: immutableVersionHashes,
    not_verified: [
      'No parser/compiler/type checker/module resolver/build/test/browser/gameplay/save/load/replay ran.',
      'Call-site scanning is lexical; it does not prove control flow, path feasibility or function behavior.',
      'No runtime, historic source, schema, RNG, dependency or player save changed.',
    ],
  };
}

try {
  const report = audit();
  if (RUN) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((row) => row.passed).length}/${report.checks.length}; importers=${report.counts.legacyImporters}, routes=${report.counts.routeAssertions}.\n`);
    for (const row of report.checks.filter((item) => !item.passed)) process.stderr.write(`FAIL ${row.id}: ${row.statement}\n`);
    if (report.result.startsWith('FAIL')) process.exitCode = 1;
  } else {
    process.stdout.write('Use --run to write the H950 legacy-life call-site audit.\n');
  }
} catch (error) {
  process.stderr.write(`H950 legacy call-site audit failed: ${error.message}\n`);
  process.exitCode = 1;
}

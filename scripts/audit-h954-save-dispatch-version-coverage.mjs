import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'output', 'h954', 'save-dispatch-version-coverage-h954-r4.json');
const APIS = {
  create: { condition: 'version', pattern: /if\s*\(\s*version\s*===\s*([A-Z0-9_]+)\s*\)\s*return\s+(v\d+)\.create\b/g },
  resources: { condition: 's.version', pattern: /if\s*\(\s*s\.version\s*===\s*([A-Z0-9_]+)\s*\)\s*return\s+(v\d+)\.resources\b/g },
  choiceReason: { condition: 's.version', pattern: /if\s*\(\s*s\.version\s*===\s*([A-Z0-9_]+)\s*\)\s*return\s+(v\d+)\.choiceReason\b/g },
  command: { condition: 'session.state.version', pattern: /if\s*\(\s*session\.state\.version\s*===\s*([A-Z0-9_]+)\s*\)\s*return\s+(v\d+)\.command\b/g },
};
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const readText = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const check = (id, statement, passed, details) => ({ id, statement, passed, details });

function engineFileForVersion(version) {
  const match = version.match(/^growth-0\.(\d+)\.0$/);
  if (!match) return null;
  const number = Number(match[1]);
  return number === 124 ? 'src/sim/engine.ts' : `src/sim/engine-v${String(number).padStart(2, '0')}.ts`;
}

function audit() {
  const activePath = 'src/sim/engine.ts';
  const active = readText(activePath);
  const save = readText('src/sim/save.ts');
  const h950 = readJson('output/h950/legacy-life-call-sites-h950.json');
  const h953 = readJson('output/h953/akb-create-save-static-trace-h953.json');
  const versionConstants = new Map();
  for (const match of active.matchAll(/export const ([A-Z][A-Z0-9_]*)\s*=\s*'([^']+)'/g)) versionConstants.set(match[1], match[2]);
  const enumBody = save.match(/engine:z\.enum\(\[([\s\S]*?)\]\),world:/)?.[1] ?? '';
  const enumTokens = [...enumBody.matchAll(/([A-Z][A-Z0-9_]*|'growth-[^']+')/g)].map((match) => match[1]);
  const enumRows = enumTokens.map((token, index) => {
    const version = token.startsWith("'") ? token.slice(1, -1) : versionConstants.get(token) ?? null;
    return { index, token, version, file: version ? engineFileForVersion(version) : null };
  });
  const engineFiles = fs.readdirSync(path.join(ROOT, 'src', 'sim')).filter((file) => /^engine(?:-v\d+)?\.ts$/.test(file)).map((file) => `src/sim/${file}`);
  const moduleRows = engineFiles.map((file) => {
    const text = readText(file);
    const version = text.match(/export const ENGINE_VERSION\s*=\s*'([^']+)'/)?.[1] ?? null;
    const match = version?.match(/^growth-0\.(\d+)\.0$/);
    return { file, version, number: match ? Number(match[1]) : null, sha256: sha256(Buffer.from(text, 'utf8')) };
  });
  const activeRoutes = Object.fromEntries(Object.entries(APIS).map(([api, spec]) => {
    const rows = [...active.matchAll(spec.pattern)].map((match) => ({ guard: match[1], version: versionConstants.get(match[1]) ?? null, targetAlias: match[2], targetPath: `src/sim/engine-${match[2]}.ts`, blockForm: false }));
    const condition = spec.condition.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const blockPattern = new RegExp(`if\\s*\\(\\s*${condition}\\s*===\\s*([A-Z0-9_]+)\\s*\\)\\s*\\{([^}]*)\\}`, 'g');
    for (const match of active.matchAll(blockPattern)) {
      const targetAlias = match[2].match(new RegExp(`return\\s+(v\\d+)\\.${api}\\b`))?.[1];
      if (targetAlias) rows.push({ guard: match[1], version: versionConstants.get(match[1]) ?? null, targetAlias, targetPath: `src/sim/engine-${targetAlias}.ts`, blockForm: true });
    }
    return [api, rows];
  }));
  const routeCoverage = Object.fromEntries(Object.entries(activeRoutes).map(([api, rows]) => {
    const byVersion = new Map();
    for (const row of rows) {
      if (!byVersion.has(row.version)) byVersion.set(row.version, []);
      byVersion.get(row.version).push(row);
    }
    const missing = enumRows.filter((row) => row.version !== 'growth-0.124.0' && !(byVersion.get(row.version)?.length));
    const duplicates = [...byVersion.entries()].filter(([, matches]) => matches.length > 1).map(([version, matches]) => ({ version, matches }));
    const mismatchedTargets = enumRows.flatMap((row) => {
      if (!row.version || row.version === 'growth-0.124.0') return [];
      const route = byVersion.get(row.version)?.[0];
      if (!route) return [];
      return route.targetPath === row.file ? [] : [{ version: row.version, expected: row.file, actual: route.targetPath, guard: route.guard }];
    });
    return [api, { directRouteCount: rows.length, resolvedGuards: rows.filter((row) => row.version).length, missingAllowlistVersions: missing.map((row) => ({ token: row.token, version: row.version, file: row.file })), duplicateVersionRoutes: duplicates, mismatchedTargets }];
  }));
  const missingModules = enumRows.filter((row) => !row.version || !row.file || !moduleRows.some((module) => module.file === row.file && module.version === row.version));
  const unknownGuards = Object.entries(activeRoutes).flatMap(([api, rows]) => rows.filter((row) => !row.version).map((row) => ({ api, guard: row.guard, target: row.targetAlias })));
  const duplicateEnumVersions = [...new Set(enumRows.map((row) => row.version).filter((version, index, values) => version && values.indexOf(version) !== index))];
  const allRouteGapsClear = Object.values(routeCoverage).every((item) => item.missingAllowlistVersions.length === 0 && item.duplicateVersionRoutes.length === 0 && item.mismatchedTargets.length === 0);
  const checks = [
    check('prior_route_and_save_baselines', 'H950 route inventory and H953 save-path trace are successful prior evidence.', h950.result === 'PASS_STATIC_LEGACY_API_CALLSITE_AND_ROUTE_TRACE' && h953.result === 'PASS_STATIC_AKB_CREATE_SAVE_ROUTE_TRACE', { h950: h950.result, h953: h953.result }),
    check('save_enum_tokens_resolve', 'Every schema engine enum token resolves to one version string from active engine constants or an explicit literal.', enumRows.length > 0 && enumRows.every((row) => row.version), enumRows.filter((row) => !row.version)),
    check('save_enum_versions_unique', 'The schema engine allowlist contains no duplicate resolved version values.', duplicateEnumVersions.length === 0, { values: enumRows.length, unique: new Set(enumRows.map((row) => row.version)).size, duplicates: duplicateEnumVersions }),
    check('allowlist_engine_module_inventory', 'Each save-allowlisted version maps to an existing engine source declaring that same version.', missingModules.length === 0, { engineModules: moduleRows.length, missing: missingModules }),
    check('active_dispatch_guard_constants_resolve', 'All lexically detected active create/resources/choiceReason/command guards resolve to version constants.', unknownGuards.length === 0, { routeCounts: Object.fromEntries(Object.entries(activeRoutes).map(([api, rows]) => [api, rows.length])), unknownGuards }),
    check('allowlist_route_coverage_inventory', 'Every schema-allowlisted non-active engine has one unique matching target route for each API family.', allRouteGapsClear, routeCoverage),
  ];
  return {
    batch: 'H954', date: '2026-12-01',
    result: checks.every((row) => row.passed) ? 'PASS_STATIC_SAVE_DISPATCH_VERSION_COVERAGE' : 'FINDINGS_STATIC_SAVE_DISPATCH_VERSION_COVERAGE',
    scope: 'Reconcile schema-1 save engine enum values with active engine version constants, source module inventory, and active create/resources/choiceReason/command route declarations. Direct source route enumeration only.',
    supersedes: [
      'The first H954 pass missed exported legacy constants whose names do not end in _ENGINE_VERSION and the schema enum tokens without that suffix. It undercounted the allowlist and misgrouped route guards.',
      'The r3 pass resolved all enum identifiers but treated a braced LEGACY_VERSION command route as absent. This r4 pass inventories both direct-return and simple braced-return forms. Only this report is accepted evidence.',
    ],
    counts: { saveEnumEntries: enumRows.length, uniqueSaveVersions: new Set(enumRows.map((row) => row.version).filter(Boolean)).size, engineModules: moduleRows.length, activeCreateRoutes: activeRoutes.create.length, activeResourcesRoutes: activeRoutes.resources.length, activeChoiceReasonRoutes: activeRoutes.choiceReason.length, activeCommandRoutes: activeRoutes.command.length, checks: checks.length },
    enumRows, moduleRows, activeRoutes, routeCoverage, checks,
    interpretation: [
      'A direct-route gap means this narrow pattern scan did not find a single active wrapper branch with that version guard. It does not rule out an intentional multi-hop fallback or a syntactically different route form.',
      'A matching route target is textual wiring evidence only; it does not establish module parse success, TypeScript linkage, runtime invocation or save replay.',
      'The active dispatcher source imports archived modules, including versions with known syntax defects. Static coverage must not be described as playable compatibility.',
    ],
    not_verified: ['No compiler/parser/build/test/browser/gameplay/save-load/replay/R15 validation ran.', 'No source, runtime, schema, RNG or player data changed.'],
  };
}

try {
  const report = audit();
  if (process.argv.includes('--run')) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    const passed = report.checks.filter((row) => row.passed).length;
    process.stdout.write(`${report.result}: ${passed}/${report.checks.length}; save versions=${report.counts.uniqueSaveVersions}; direct routes create/resources/choiceReason/command=${report.counts.activeCreateRoutes}/${report.counts.activeResourcesRoutes}/${report.counts.activeChoiceReasonRoutes}/${report.counts.activeCommandRoutes}.\n`);
    for (const row of report.checks.filter((item) => !item.passed)) process.stderr.write(`FINDING ${row.id}: ${row.statement}\n`);
  } else process.stdout.write('Use --run to write the H954 save/dispatch coverage inventory.\n');
} catch (error) {
  process.stderr.write(`H954 save/dispatch coverage audit failed: ${error.message}\n`);
  process.exitCode = 1;
}

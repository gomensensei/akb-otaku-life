import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'output', 'h955', 'resource-reason-fallback-comparison-h955.json');
const CANDIDATES = [
  { file: 'src/sim/engine.ts', version: 'growth-0.124.0', role: 'active-fallback' },
  { file: 'src/sim/engine-v117.ts', version: 'growth-0.117.0', role: 'neighbor-before-0.116' },
  { file: 'src/sim/engine-v116.ts', version: 'growth-0.116.0', role: 'target-0.116' },
  { file: 'src/sim/engine-v12.ts', version: 'growth-0.12.0', role: 'neighbor-before-0.11' },
  { file: 'src/sim/engine-v11.ts', version: 'growth-0.11.0', role: 'target-0.11' },
];
const APIS = ['resources', 'choiceReason'];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const readText = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const check = (id, statement, passed, details) => ({ id, statement, passed, details });

function functionBody(text, name, file) {
  const declaration = `export function ${name}(`;
  const at = text.indexOf(declaration);
  if (at < 0) throw new Error(`${file}: ${name} declaration not found`);
  const open = text.indexOf('{', at + declaration.length);
  if (open < 0) throw new Error(`${file}: ${name} body opening brace not found`);
  let depth = 0;
  let quote = null;
  for (let i = open; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\') { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return text.slice(open + 1, i);
  }
  throw new Error(`${file}: ${name} body did not close`);
}

function withoutVersionRoutes(body, api) {
  const lines = body.split(/\r?\n/);
  const routeLine = new RegExp(`return\\s+v\\d+\\.${api}\\b`);
  const routeLines = lines.filter((line) => routeLine.test(line));
  const logicLines = lines.filter((line) => !routeLine.test(line)).map((line) => line.trim()).filter((line) => line && !line.startsWith('//'));
  const normalized = logicLines.join('\n').replace(/\s+/g, ' ').trim();
  return { normalized, routeReturnCount: [...body.matchAll(new RegExp(`return\\s+v\\d+\\.${api}\\b`, 'g'))].length, removedLineCount: routeLines.length, logicLines };
}

function compareLines(left, right) {
  const leftSet = new Set(left);
  const rightSet = new Set(right);
  return {
    sameNormalizedText: left.join('\n').replace(/\s+/g, ' ').trim() === right.join('\n').replace(/\s+/g, ' ').trim(),
    uniqueLogicLines: { active: leftSet.size, candidate: rightSet.size },
    onlyActive: [...leftSet].filter((line) => !rightSet.has(line)).slice(0, 12),
    onlyCandidate: [...rightSet].filter((line) => !leftSet.has(line)).slice(0, 12),
  };
}

function audit() {
  const h954 = readJson('output/h954/save-dispatch-version-coverage-h954-r4.json');
  const records = CANDIDATES.map((candidate) => {
    const text = readText(candidate.file);
    const version = text.match(/export const ENGINE_VERSION\s*=\s*'([^']+)'/)?.[1] ?? null;
    return { ...candidate, actualVersion: version, text };
  });
  const rows = [];
  for (const api of APIS) {
    const activeBody = functionBody(records[0].text, api, records[0].file);
    const activeLogic = withoutVersionRoutes(activeBody, api);
    for (const candidate of records.slice(1)) {
      const body = functionBody(candidate.text, api, candidate.file);
      const logic = withoutVersionRoutes(body, api);
      rows.push({
        api,
        compared: candidate.file,
        version: candidate.actualVersion,
        role: candidate.role,
        activeFallbackSource: records[0].file,
        removedRouteReturns: { active: activeLogic.routeReturnCount, candidate: logic.routeReturnCount },
        activeLogicSha256: sha256(Buffer.from(activeLogic.normalized, 'utf8')),
        candidateLogicSha256: sha256(Buffer.from(logic.normalized, 'utf8')),
        comparison: compareLines(activeLogic.logicLines, logic.logicLines),
      });
    }
  }
  const targeted = records.slice(2).map((candidate) => ({ file: candidate.file, declaredVersion: candidate.actualVersion, matchesExpectedVersion: candidate.actualVersion === candidate.version }));
  const allFunctionsFound = rows.length === APIS.length * (CANDIDATES.length - 1);
  const targetsMatched = targeted.every((row) => row.matchesExpectedVersion);
  const h954IdentifiedBoth = ['resources', 'choiceReason'].every((api) => {
    const missing = h954.routeCoverage[api].missingAllowlistVersions.map((row) => row.version);
    return missing.includes('growth-0.116.0') && missing.includes('growth-0.11.0');
  });
  const allComparisonsRecorded = rows.length === 8 && rows.every((row) => row.comparison && row.activeLogicSha256 && row.candidateLogicSha256);
  const checks = [
    check('h954_gap_baseline', 'The H954 r4 inventory identifies .116 and .11 as the only two missing direct resources/choiceReason routes.', h954.result === 'FINDINGS_STATIC_SAVE_DISPATCH_VERSION_COVERAGE' && h954IdentifiedBoth, { result: h954.result, missingByApi: Object.fromEntries(APIS.map((api) => [api, h954.routeCoverage[api].missingAllowlistVersions.map((row) => row.version)])) }),
    check('all_candidate_accessor_bodies_found', 'Active, neighbor and target source files each contain resources and choiceReason function bodies for comparison.', allFunctionsFound, { comparisonCount: rows.length, expected: APIS.length * (CANDIDATES.length - 1) }),
    check('target_engine_versions_match', 'The two targeted engine files declare the expected growth versions.', targetsMatched, targeted),
    check('comparison_outputs_are_complete', 'Each active-versus-candidate pair has route-stripped text signatures and line-set deltas recorded.', allComparisonsRecorded, { rows: rows.length }),
  ];
  return {
    batch: 'H955', date: '2026-12-01',
    result: checks.every((row) => row.passed) ? 'PASS_STATIC_FALLBACK_BODY_COMPARISON' : 'FINDINGS_STATIC_FALLBACK_BODY_COMPARISON',
    scope: 'Compare active .124 resources/choiceReason fallback text with engine-v117/v116/v12/v11 counterparts after removing lines with legacy dispatch returns. This is bounded text comparison, not semantic analysis.',
    counts: { files: records.length, apiFamilies: APIS.length, comparisons: rows.length, exactNormalizedLogicMatches: rows.filter((row) => row.comparison.sameNormalizedText).length, pairsWithLogicLineDifferences: rows.filter((row) => row.comparison.onlyActive.length || row.comparison.onlyCandidate.length).length, checks: checks.length },
    sourceVersions: records.map((row) => ({ file: row.file, expected: row.version, actual: row.actualVersion, role: row.role, sha256: sha256(Buffer.from(row.text, 'utf8')) })),
    comparisons: rows,
    checks,
    interpretation: [
      'Route-return lines are removed before comparing the remaining accessor text; other code differences remain visible. This does not evaluate TypeScript semantics, nested dependencies, object types or behavior.',
      'When an active direct route is absent, the active wrapper continues into its own fallback body. A text difference indicates a potential version-specific UI/resource discrepancy, not a proven player-visible bug.',
      'If target and active lines match, this still does not prove dependency or runtime equivalence.',
    ],
    not_verified: ['No compiler/parser/build/test/browser/gameplay/save-load/replay/R15 validation ran.', 'No source, schema, RNG, save or player data changed.'],
  };
}

try {
  const report = audit();
  if (process.argv.includes('--run')) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((row) => row.passed).length}/${report.checks.length}; comparisons=${report.counts.comparisons}, exact normalized matches=${report.counts.exactNormalizedLogicMatches}.\n`);
    for (const row of report.checks.filter((item) => !item.passed)) process.stderr.write(`FINDING ${row.id}: ${row.statement}\n`);
  } else process.stdout.write('Use --run to write the H955 fallback body comparison.\n');
} catch (error) {
  process.stderr.write(`H955 fallback body comparison failed: ${error.message}\n`);
  process.exitCode = 1;
}

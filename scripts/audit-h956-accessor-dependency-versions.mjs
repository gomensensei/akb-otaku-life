import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'output', 'h956', 'accessor-dependency-versions-h956.json');
const ENGINES = [
  { file: 'src/sim/engine.ts', expected: 'growth-0.124.0', life: 'src/sim/akb-life.ts', role: 'active-fallback' },
  { file: 'src/sim/engine-v117.ts', expected: 'growth-0.117.0', life: 'src/sim/akb-life-v117.ts', role: 'neighbor-.116' },
  { file: 'src/sim/engine-v116.ts', expected: 'growth-0.116.0', life: 'src/sim/akb-life-v116.ts', role: 'target-.116' },
  { file: 'src/sim/engine-v12.ts', expected: 'growth-0.12.0', life: 'src/sim/akb-life-v12.ts', role: 'neighbor-.11' },
  { file: 'src/sim/engine-v11.ts', expected: 'growth-0.11.0', life: 'src/sim/akb-life-v11.ts', role: 'target-.11' },
];
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const readText = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const check = (id, statement, passed, details) => ({ id, statement, passed, details });

function findClosing(text, open, opening, closing, file) {
  let depth = 0;
  let quote = null;
  for (let index = open; index < text.length; index++) {
    const ch = text[index];
    if (quote) {
      if (ch === '\\') { index++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue; }
    if (ch === opening) depth++;
    else if (ch === closing && --depth === 0) return index;
  }
  throw new Error(`${file}: unclosed ${opening}${closing} range`);
}
function extractFunction(text, name, file) {
  const at = text.indexOf(`export function ${name}(`);
  if (at < 0) throw new Error(`${file}: missing export function ${name}`);
  const open = text.indexOf('{', at);
  return text.slice(open + 1, findClosing(text, open, '{', '}', file));
}
function normalizedBody(text) { return text.replace(/\s+/g, ' ').trim(); }
function hashText(text) { return sha256(Buffer.from(text, 'utf8')); }
function extractJobRows(text, file) {
  const rows = new Map();
  const pattern = /^\s{2}([A-Za-z_$][\w$]*):job\(/gm;
  for (const match of text.matchAll(pattern)) {
    const lineStart = text.lastIndexOf('\n', match.index) + 1;
    const open = text.indexOf('(', match.index + match[0].length - 1);
    const close = findClosing(text, open, '(', ')', file);
    const argsText = text.slice(open + 1, close);
    const args = [];
    let current = '';
    let depth = 0;
    let quote = null;
    for (let index = 0; index < argsText.length; index++) {
      const ch = argsText[index];
      if (quote) {
        current += ch;
        if (ch === '\\') { current += argsText[++index] ?? ''; continue; }
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') { quote = ch; current += ch; continue; }
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
      if (ch === ',' && depth === 0) { args.push(current.trim()); current = ''; }
      else current += ch;
    }
    if (current.trim()) args.push(current.trim());
    const unquote = (value) => value?.match(/^['"](.*)['"]$/)?.[1] ?? null;
    rows.set(match[1], { id: match[1], name: unquote(args[0]), sector: unquote(args[1]), income: Number(args[2]), hours: Number(args[3]), leave: Number(args[4]), schedule: unquote(args[9]) ?? 'fixed', line: text.slice(lineStart, text.indexOf('\n', close) < 0 ? undefined : text.indexOf('\n', close)).trim() });
  }
  return rows;
}

function audit() {
  const h955 = readJson('output/h955/resource-reason-fallback-comparison-h955.json');
  const h954 = readJson('output/h954/save-dispatch-version-coverage-h954-r4.json');
  const engineRows = ENGINES.map((item) => {
    const text = readText(item.file);
    const jobImport = text.match(/import\s*\{[^}]*\bJOBS\b[^}]*\}\s*from\s*['"](\.\/jobs(?:-v\d+)?)['"]/)?.[1] ?? null;
    const lifeImport = text.match(/import\s*\{[^}]*\bakbChoiceReason\b[^}]*\}\s*from\s*['"](\.\/akb-life(?:-v\d+)?)['"]/)?.[1] ?? null;
    const actualVersion = text.match(/export const ENGINE_VERSION\s*=\s*'([^']+)'/)?.[1] ?? null;
    const importPath = (base, specifier) => specifier ? path.posix.normalize(path.posix.join(path.posix.dirname(item.file), specifier.replace(/^\.\//, ''))) + '.ts' : null;
    return { ...item, text, actualVersion, jobImport, jobFile: importPath(item.file, jobImport), lifeImport, lifeFile: importPath(item.file, lifeImport) };
  });
  const jobFiles = [...new Set(engineRows.map((row) => row.jobFile))].map((file) => {
    const text = readText(file);
    const rows = extractJobRows(text, file);
    return { file, rows, sha256: hashText(text) };
  });
  const activeJobs = jobFiles.find((row) => row.file === 'src/sim/jobs.ts');
  const jobComparisons = engineRows.map((engine) => {
    const source = jobFiles.find((row) => row.file === engine.jobFile);
    const missing = [...activeJobs.rows.keys()].filter((key) => !source.rows.has(key));
    const added = [...source.rows.keys()].filter((key) => !activeJobs.rows.has(key));
    const scheduleChanges = [...activeJobs.rows.keys()].filter((key) => source.rows.has(key) && activeJobs.rows.get(key).schedule !== source.rows.get(key).schedule).map((key) => ({ id: key, active: activeJobs.rows.get(key).schedule, source: source.rows.get(key).schedule }));
    const resourceValueChanges = [...activeJobs.rows.keys()].filter((key) => source.rows.has(key)).flatMap((key) => {
      const a = activeJobs.rows.get(key), b = source.rows.get(key);
      const fields = ['income', 'leave'];
      const changed = fields.filter((field) => a[field] !== b[field]);
      return changed.length ? [{ id: key, changed: Object.fromEntries(changed.map((field) => [field, { active: a[field], source: b[field] }])) }] : [];
    });
    return { engine: engine.file, version: engine.actualVersion, import: engine.jobImport, jobFile: engine.jobFile, jobCount: source.rows.size, missingFromSource: missing, addedInSource: added, scheduleChanges, resourceValueChanges, usesActiveJobsFile: engine.jobFile === 'src/sim/jobs.ts' };
  });
  const lifeRows = [...new Map(engineRows.map((row) => [row.lifeFile, { file: row.lifeFile, importedBy: row.file, specifier: row.lifeImport }])).values()].map((item) => {
    const text = readText(item.file);
    const body = normalizedBody(extractFunction(text, 'akbChoiceReason', item.file));
    return { ...item, bodySha256: hashText(body), bodyLength: body.length, lifeSha256: hashText(text) };
  });
  const activeLife = lifeRows.find((row) => row.file === 'src/sim/akb-life.ts');
  const choiceReasonComparisons = lifeRows.map((row) => ({ file: row.file, version: engineRows.find((engine) => engine.lifeFile === row.file)?.actualVersion ?? 'shared-active-life', import: row.specifier, matchesActiveFunctionText: row.bodySha256 === activeLife.bodySha256, bodySha256: row.bodySha256, activeBodySha256: activeLife.bodySha256, bodyLength: row.bodyLength }));
  const helperRows = engineRows.map((row) => {
    const domainLine = row.text.split(/\r?\n/).find((line) => /^export const DOMAINS\s*=/.test(line))?.trim() ?? null;
    const ageBody = normalizedBody(extractFunction(row.text, 'age', row.file));
    const monthBody = normalizedBody(extractFunction(row.text, 'monthsBetween', row.file));
    return { file: row.file, version: row.actualVersion, ageSha256: hashText(ageBody), monthsBetweenSha256: hashText(monthBody), domainsSha256: domainLine ? hashText(domainLine) : null, ageBody, monthsBetweenBody: monthBody, domains: domainLine };
  });
  const uniqueJobImports = [...new Set(engineRows.map((row) => row.jobFile))];
  const uniqueLifeImports = [...new Set(engineRows.map((row) => row.lifeFile))];
  const allEngineVersionsMatch = engineRows.every((row) => row.actualVersion === row.expected);
  const allImportsResolve = engineRows.every((row) => jobFiles.some((job) => job.file === row.jobFile) && lifeRows.some((life) => life.file === row.lifeFile));
  const activeJobsParity = jobComparisons.filter((row) => row.usesActiveJobsFile).every((row) => row.missingFromSource.length === 0 && row.addedInSource.length === 0 && row.scheduleChanges.length === 0 && row.resourceValueChanges.length === 0);
  const localHelpersSame = new Set(helperRows.map((row) => row.ageSha256)).size === 1 && new Set(helperRows.map((row) => row.monthsBetweenSha256)).size === 1 && new Set(helperRows.map((row) => row.domainsSha256)).size === 1;
  const checks = [
    check('h955_body_baseline', 'H955 completed eight route-stripped accessor body comparisons with exact normalized text matches.', h955.result === 'PASS_STATIC_FALLBACK_BODY_COMPARISON' && h955.counts.exactNormalizedLogicMatches === 8, { result: h955.result, exactNormalizedLogicMatches: h955.counts.exactNormalizedLogicMatches }),
    check('engine_versions_and_import_owners', 'Five compared engine modules declare expected versions and all referenced jobs/life import files exist.', allEngineVersionsMatch && allImportsResolve, engineRows.map((row) => ({ file: row.file, expected: row.expected, actual: row.actualVersion, jobs: row.jobFile, life: row.lifeFile }))),
    check('active_jobs_snapshot_parity', 'Engines using shared jobs.ts see the same active JOBS ID set, schedules and resource income/leave values.', activeJobsParity, jobComparisons),
    check('local_age_domain_helpers_aligned', 'Local age, monthsBetween and DOMAINS declaration text match across active and candidate engine modules.', localHelpersSame, helperRows.map((row) => ({ file: row.file, version: row.version, ageSha256: row.ageSha256, monthsBetweenSha256: row.monthsBetweenSha256, domainsSha256: row.domainsSha256 }))),
    check('akb_choice_reason_function_versions_inventoried', 'Each life module imported by the five engines exposes an extractable akbChoiceReason body; hashes are reported without requiring historical text equality.', lifeRows.length === uniqueLifeImports.length && lifeRows.length > 0, choiceReasonComparisons),
    check('h954_target_import_split_is_explicit', 'H954 target engines .116 and .11 use versioned AKB life; .11 also uses versioned jobs-v11, while active fallback uses current modules.', engineRows.find((row) => row.expected === 'growth-0.116.0')?.lifeFile === 'src/sim/akb-life-v116.ts' && engineRows.find((row) => row.expected === 'growth-0.11.0')?.lifeFile === 'src/sim/akb-life-v11.ts' && engineRows.find((row) => row.expected === 'growth-0.11.0')?.jobFile === 'src/sim/jobs-v11.ts', engineRows.map((row) => ({ version: row.actualVersion, jobFile: row.jobFile, lifeFile: row.lifeFile }))),
    check('h954_missing_routes_remain_limited_to_accessor_pair', 'H954 identifies only .116 and .11 as missing direct resources and choiceReason routes; H955 text comparison rows are present for both targets.', ['resources', 'choiceReason'].every((api) => h954.routeCoverage[api].missingAllowlistVersions.map((row) => row.version).join(',') === 'growth-0.116.0,growth-0.11.0') && rowsFor('growth-0.116.0', choiceReasonComparisons) && rowsFor('growth-0.11.0', choiceReasonComparisons), { resources: h954.routeCoverage.resources.missingAllowlistVersions, choiceReason: h954.routeCoverage.choiceReason.missingAllowlistVersions }),
  ];
  return {
    batch: 'H956', date: '2026-12-01',
    result: checks.every((row) => row.passed) ? 'PASS_STATIC_ACCESSOR_DEPENDENCY_INVENTORY' : 'FINDINGS_STATIC_ACCESSOR_DEPENDENCY_INVENTORY',
    scope: 'Inventory local helpers, JOBS imports/schedule/income/leave data, and AKB life akbChoiceReason source modules for active .124 and neighboring/target .117/.116/.12/.11 engines.',
    counts: { engineFiles: engineRows.length, jobsSources: jobFiles.length, jobsCounts: jobFiles.map((row) => ({ file: row.file, jobs: row.rows.size })), lifeSources: lifeRows.length, checks: checks.length, lifeReasonFunctionsMatchingActiveText: choiceReasonComparisons.filter((row) => row.matchesActiveFunctionText).length },
    engineImports: engineRows.map((row) => ({ file: row.file, version: row.actualVersion, jobs: { specifier: row.jobImport, file: row.jobFile }, akbLife: { specifier: row.lifeImport, file: row.lifeFile } })),
    jobComparisons,
    lifeChoiceReasonFunctions: choiceReasonComparisons,
    helperShapes: helperRows.map(({ ageBody, monthsBetweenBody, domains, ...row }) => row),
    checks,
    interpretation: [
      'Matching accessor bodies do not imply matching dependencies. The .11 engine imports jobs-v11 and akb-life-v11, whereas active fallback imports current jobs and active akb-life; reported differences may affect resources or reason strings.',
      'Function-body hashes are lexical; they do not prove function calls resolve, imports compile, or members/options have matching semantics.',
      'Job differences are relevant only where the resource accessor reads those fields; unrelated job metadata is not itself evidence of a resource mismatch.',
    ],
    not_verified: ['No compiler/parser/build/test/browser/gameplay/save-load/replay/R15 validation ran.', 'No source, schema, save, RNG or player data changed.'],
  };
}
function rowsFor(version, rows) { return rows.some((row) => row.version === version); }

try {
  const report = audit();
  if (process.argv.includes('--run')) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((row) => row.passed).length}/${report.checks.length}; jobs sources=${report.counts.jobsSources}, life sources=${report.counts.lifeSources}, active AKB-reason matches=${report.counts.lifeReasonFunctionsMatchingActiveText}/${report.counts.lifeSources}.\n`);
    for (const row of report.checks.filter((item) => !item.passed)) process.stderr.write(`FINDING ${row.id}: ${row.statement}\n`);
  } else process.stdout.write('Use --run to write the H956 accessor dependency inventory.\n');
} catch (error) {
  process.stderr.write(`H956 accessor dependency inventory failed: ${error.message}\n`);
  process.exitCode = 1;
}

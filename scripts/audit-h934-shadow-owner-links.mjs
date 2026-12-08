import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPORT = path.join(ROOT, 'output', 'h934', 'shadow-owner-links-h934.json');
const WRITE = process.argv.includes('--write');
const INPUTS = [
  { source: 'src/sim/akb-life-v119.ts', shadow: 'output/h933/shadow/src/sim/akb-life-v119.shadow.ts' },
  { source: 'src/sim/akb-life-v120.ts', shadow: 'output/h933/shadow/src/sim/akb-life-v120.shadow.ts' },
  { source: 'src/sim/akb-life.ts', shadow: 'output/h933/shadow/src/sim/akb-life-active-0.124.shadow.ts' },
];
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const count = (s, re) => [...s.matchAll(re)].length;
const values = (s, re) => [...s.matchAll(re)].map((m) => m[1]).sort();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const normalizeKnownUnion = (s) => s.replace("|'maeda-march-save|'maeda-election-read'", "|'maeda-march-save'|'maeda-election-read'");

try {
  const rows = INPUTS.map(({ source, shadow }) => {
    const original = fs.readFileSync(path.join(ROOT, source), 'utf8');
    const output = fs.readFileSync(path.join(ROOT, shadow), 'utf8');
    const normalized = normalizeKnownUnion(original);
    const originalChoiceIds = values(normalized, /\bo\('([^']+)'/g);
    const shadowChoiceIds = values(output, /\bo\('([^']+)'/g);
    const originalResponses = values(normalized, /response:'([^']+)'/g);
    const shadowResponses = values(output, /response:'([^']+)'/g);
    const originalMomentValues = values(normalized, /^const [A-Z0-9_]+='((?:akb|ske|nmb|hkt|team8|jkt|bnk|mnl)[^']*)';$/gm);
    const shadowMomentValues = values(output, /^const [A-Z0-9_]+='((?:akb|ske|nmb|hkt|team8|jkt|bnk|mnl)[^']*)';$/gm);
    const owners = {
      election2014ResultDeclared: count(output, /const ELECTION_2014_RESULTS='akb-2014-37th-election-results-night';/g),
      election2009ResultDeclared: count(output, /const ELECTION_2009_RESULTS='akb-2009-senbatsu-election-results';/g),
      election2009MomentListBound: count(output, /const ELECTION_MOMENTS=\[[^\r\n]*ELECTION_2009_RESULTS/g),
      election2009CopyKeyBound: count(output, /\[ELECTION_2009_RESULTS\]:\{/g),
      election2014ResultConsumers: count(output, /\bELECTION_2014_RESULTS\b/g),
      election2014CueCalls: count(output, /\belectionLifeCue2014\(/g),
      election2009CueCalls: count(output, /\belectionLifeCue2009\(/g),
      election2014ChoiceDeclarations: count(output, /const election2014Choices=/g),
      election2009ChoiceDeclarations: count(output, /const election2009Choices=/g),
      election2014ChoiceSpreads: count(output, /\.\.\.election2014Choices,/g),
      election2009ChoiceSpreads: count(output, /\.\.\.election2009Choices,/g),
      requestHour2019CueCalls: count(output, /\brequestHourLifeCue2019\(/g),
      requestHourLegacyCueCalls: count(output, /\brequestHourLifeCueLegacy\(/g),
      requestHour2019ChoiceDeclarations: count(output, /const requestHour2019Choices=/g),
      requestHourLegacyChoiceDeclarations: count(output, /const requestHourLegacyChoices=/g),
      requestHour2019ChoiceSpreads: count(output, /\.\.\.requestHour2019Choices,/g),
      requestHourLegacyChoiceSpreads: count(output, /\.\.\.requestHourLegacyChoices,/g),
      unresolvedOriginalNames: count(output, /\b(?:ELECTION_RESULTS|electionLifeCue|electionChoices|requestHourLifeCue|requestHourChoices)\b/g),
    };
    const checks = {
      choiceIdsPreserved: same(originalChoiceIds, shadowChoiceIds),
      responseIdsPreservedAfterKnownQuoteRepair: same(originalResponses, shadowResponses),
      momentIdValuesPreserved: same(originalMomentValues, shadowMomentValues),
      ownerDeclarationsAndSpreadsDistinct: Object.entries(owners).filter(([k]) => k !== 'election2014ResultConsumers' && k !== 'unresolvedOriginalNames').every(([k, v]) => k.endsWith('CueCalls') ? v > 0 : v === 1),
      unresolvedOriginalNames: owners.unresolvedOriginalNames === 0,
    };
    return {
      source,
      shadow,
      source_sha256: sha(original),
      shadow_sha256: sha(output),
      compared_counts: { choice_ids: originalChoiceIds.length, response_literals: originalResponses.length, moment_id_constants: originalMomentValues.length },
      owners,
      checks,
      pass: Object.values(checks).every(Boolean),
    };
  });
  const report = {
    batch: 'H934',
    date: '2026-12-01',
    scope: 'Read-only identifier, event, response and choice consumer audit of H933 shadows for .119/.120/.124.',
    static_only: true,
    runtime_wired: false,
    runtime_verified: false,
    parser_verified: false,
    rows,
    overall_pass: rows.every((row) => row.pass),
    limitations: ['String-level consumer audit only; no parser/compiler/runtime/save/replay was executed.', 'Known malformed response union is normalized for comparison solely to account for H933 exact quote repair.'],
  };
  if (!report.overall_pass) throw new Error('one or more owner or ID preservation checks failed');
  if (WRITE) {
    if (fs.existsSync(path.dirname(REPORT))) throw new Error('refusing to overwrite existing output/h934');
    fs.mkdirSync(path.dirname(REPORT), { recursive: true });
    fs.writeFileSync(REPORT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  }
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
} catch (error) {
  process.stderr.write(`H934 shadow owner audit stopped: ${error.message}\n`);
  process.exitCode = 1;
}

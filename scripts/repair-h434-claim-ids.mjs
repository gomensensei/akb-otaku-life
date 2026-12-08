import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H434-claims-correction-2026-11-17';
const researchDir = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: researchDir + 'sources.json', claims: researchDir + 'claims.json', events: researchDir + 'events.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs', summary: 'output/r15-summary.json',
  runner: 'scripts/apply-h434-2017-unit-janken.mjs', readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  report: 'docs/research/akb-2017-unit-janken-cup-bracket-to-debut-h434.md',
};
const sourceClaimPairs = [['AKB15-S1767', 'AKB15-C1811'], ['AKB15-S1768', 'AKB15-C1812']];
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const assert = (ok, message) => { if (!ok) throw new Error(message); };

const sources = readJson(files.sources), claims = readJson(files.claims), events = readJson(files.events), matrix = readJson(files.matrix), summary = readJson(files.summary);
assert(sources.length === 1766 && claims.length === 1805 && events.length === 1328 && summary.latest_research_batch === 'H434'
  && summary.latest_batch_claims_added === 16 && summary.latest_batch_runtime_changed === false,
  'Claim repair expected the immediately post-H434 research-only corpus.');
assert(!existsSync(resolve(root, backup)), 'H434 claim-correction backup already exists; refusing to overwrite it.');
const unassigned = claims.filter((row) => !row.id && row.source_ids?.length === 1 && ['AKB15-S1767', 'AKB15-S1768'].includes(row.source_ids[0]));
assert(unassigned.length === 2 && claims.filter((row) => !row.id).length === 2, 'Expected exactly two H434 claims with omitted IDs and no unrelated id-less claims.');
for (const [, id] of sourceClaimPairs) assert(!claims.some((row) => row.id === id), `Claim ID ${id} already exists.`);

mkdirSync(resolve(root, backup), { recursive: true });
for (const path of Object.values(files)) {
  const dest = resolve(root, backup, path);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, path), dest);
}

for (const [sourceId, claimId] of sourceClaimPairs) {
  const claim = unassigned.find((row) => row.source_ids[0] === sourceId);
  const source = sources.find((row) => row.id === sourceId);
  assert(claim && source, `Missing H434 claim/source pair ${sourceId}.`);
  claim.id = claimId;
  source.claims = (source.claims ?? []).map((id) => id == null ? claimId : id);
  assert(source.claims.includes(claimId), `Failed to connect ${claimId} to ${sourceId}.`);
}
for (const id of ['akb-2017-unit-janken-winner-and-finalist-city-signings-announced-2017-12-13', 'akb-2017-fairy-wink-akbingo-studio-listing-2017-12-12']) {
  const event = events.find((row) => row.id === id);
  assert(event && event.claim_ids?.length === 1 && event.claim_ids[0] == null, `Unexpected H434 event claim references for ${id}.`);
  event.claim_ids = [id.includes('signings') ? 'AKB15-C1811' : 'AKB15-C1812'];
}
const matrixRow = matrix.rows.find((row) => row.id === 'H434');
assert(matrixRow && matrixRow.claim_ids.length === 14 && matrixRow.claim_ids.at(-1) === 'AKB15-C1810', 'H434 matrix claim list is not at the expected 14-claim state.');
matrixRow.claim_ids.push('AKB15-C1811', 'AKB15-C1812');
matrixRow.evidence.push(`${researchDir}claims.json#AKB15-C1811`, `${researchDir}claims.json#AKB15-C1812`);

let validator = readText(files.validator);
validator = validator.replace("/^AKB15-C(179[7-9]|180[0-9]|1810)$/", "/^AKB15-C(179[7-9]|180[0-9]|181[0-2])$/")
  .replace('claims434.length===14', 'claims434.length===16')
  .replace('researchSummary.claims===1803', 'researchSummary.claims===1805');
assert(validator.includes('claims434.length===16') && validator.includes('researchSummary.claims===1805'), 'H434 research validator correction failed.');

let runner = readText(files.runner);
runner = runner.replace('Array.from({ length: 14 }, (_, i) => `AKB15-C${1797 + i}`)', 'Array.from({ length: 16 }, (_, i) => `AKB15-C${1797 + i}`)')
  .replace("/^AKB15-C(179[7-9]|180[0-9]|1810)$/", "/^AKB15-C(179[7-9]|180[0-9]|181[0-2])$/")
  .replace('claims434.length===14', 'claims434.length===16')
  .replace('researchSummary.claims===1803', 'researchSummary.claims===1805')
  .replace('14主張', '16主張').replace('1,803主張', '1,805主張').replace('1803 claims', '1805 claims').replace('14 claims', '16 claims');
writeText(files.runner, runner);

for (const path of [files.readme, files.progress, files.tasks, files.reportIndex, files.handoff, files.debug]) {
  let text = readText(path).replace('14主張', '16主張').replace('1,803主張', '1,805主張').replace('1803 claims', '1805 claims').replace('14 claims', '16 claims');
  writeText(path, text);
}

writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events); writeJson(files.matrix, matrix); writeText(files.validator, validator);
console.log(JSON.stringify({ backup, assigned_claims: sourceClaimPairs.map(([, id]) => id), total_claims: claims.length,
  latest_batch_claims: summary.latest_batch_claims_added, matrix_claim_refs: matrixRow.claim_ids.length }, null, 2));

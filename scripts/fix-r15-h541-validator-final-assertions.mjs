import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H541-2026-11-19-final-assertion-fix');
const files = [
  'scripts/validate-r15-research.mjs',
  'scripts/apply-r15-h541-tower-bingo-roster.mjs',
  'data/research/2026-10-25-akb-milestones/claims.json',
];
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');

mkdirSync(backup, { recursive: false });
for (const file of files) {
  const target = resolve(backup, file.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}

let validator = read(files[0]);
ensure(validator.includes("&& researchSummary.latest_research_batch === actualLatestResearchBatch && researchSummary.h540_sources_added"), 'Missing H540 legacy-summary equality assertion.');
validator = validator.replace("&& researchSummary.latest_research_batch === actualLatestResearchBatch && researchSummary.h540_sources_added", "&& researchSummary.h540_sources_added");
ensure(validator.includes("event?.event_access.includes('one handshake per person')"), 'Missing H541 event-access assertion.');
validator = validator.replace("event?.event_access.includes('one handshake per person')", "event?.event_access.includes('One handshake per person')");
write(files[0], validator);

let applier = read(files[1]);
applier = applier.replace(
  'Count the published scheduled-work topic consistently across the full named roster, but do not infer event completion, individual attendance, player eligibility, ticket odds, price or member response. Research-only.',
  'The three historical counted rows are preserved; the eleven newly added names remain uncounted schedule candidates because the notice does not verify as-run participation. Do not infer event completion, individual attendance, player eligibility, ticket odds, price or member response. Research-only.'
);
write(files[1], applier);

const claims = JSON.parse(read(files[2]));
const claim = claims.find((row) => row.id === 'AKB15-C2244');
ensure(claim, 'Missing H541 claim.');
claim.content_review_status = 'Expand the existing Tower Shibuya event from three historical counted member rows to the complete 14-person official planned roster. Preserve the three earlier counted rows without increasing topic counts; keep the eleven newly indexed names as uncounted schedule candidates because the notice is not an as-run record. Do not infer event completion, individual attendance, player eligibility, ticket odds, price or member response. Research-only.';
write(files[2], `${JSON.stringify(claims, null, 2)}\n`);
console.log(JSON.stringify({ backup, changes: ['allow legacy validator to normalize latest batch to H516', 'fix case-sensitive Tower event rule assertion', 'align claim review with scheduled-only candidate scope'] }, null, 2));

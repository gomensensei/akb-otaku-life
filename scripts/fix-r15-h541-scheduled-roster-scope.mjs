import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const batchBackup = resolve(root, 'output/r15/backups/H541-2026-11-19-preapply');
const repairBackup = resolve(root, 'output/r15/backups/H541-2026-11-19-first-validation-repair');
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const memberEventsPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const paths = [coveragePath, memberEventsPath, matrixPath, summaryPath, 'scripts/validate-r15-research.mjs', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'docs/research/akb-member-generation-coverage.md', 'docs/research/akb-2007-bingo-tower-shibuya-lottery-roster-h541.md', 'scripts/apply-r15-h541-tower-bingo-roster.mjs'];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const ensure = (condition, message) => { if (!condition) throw new Error(message); };

ensure(existsSync(batchBackup) && !existsSync(repairBackup), 'Expected H541 pre-apply backup and no existing repair backup.');
const baselineCoverage = JSON.parse(readFileSync(resolve(batchBackup, coveragePath.replaceAll('/', '__')), 'utf8'));
const coverage = json(coveragePath);
const memberEvents = json(memberEventsPath);
const matrix = json(matrixPath);
const summary = json(summaryPath);
const addedRows = memberEvents.filter((row) => row.id.startsWith('akb15-member-h541-bingo-tower-shibuya-'));
ensure(addedRows.length === 11, `Expected 11 new H541 roster rows; found ${addedRows.length}.`);

for (const row of addedRows) {
  row.member_year_counted = false;
  const member = coverage.members.find((item) => item.id === row.member_id);
  const baseMember = baselineCoverage.members.find((item) => item.id === row.member_id);
  const year = coverage.member_years.find((item) => item.member_id === row.member_id && item.year === 2007);
  const baseYear = baselineCoverage.member_years.find((item) => item.member_id === row.member_id && item.year === 2007);
  ensure(member && baseMember && year && baseYear, `Cannot restore 2007 topic baseline for ${row.member_name_ja}.`);
  for (const key of ['counted_topic_count', 'counted_topic_ids', 'coverage_status', 'assigned_target_status']) year[key] = structuredClone(baseYear[key]);
  const candidate = member.member_event_candidates.find((item) => item.id === row.id);
  ensure(candidate, `Missing canonical member candidate for ${row.member_name_ja}.`);
  candidate.counted_toward_member_year_target = false;
  const baselineVerifiedCount = baseMember.event_count_by_verified_year?.['2007'];
  if (baselineVerifiedCount === undefined) delete member.event_count_by_verified_year['2007'];
  else member.event_count_by_verified_year['2007'] = baselineVerifiedCount;
}
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = baselineCoverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_below_assigned_topic_target = baselineCoverage.counts.member_years_below_assigned_topic_target;
coverage.counts.verified_member_year_denominator = null;

matrix.counts.reference_study_only = 2;
summary.history_matrix_reference_only = 2;
summary.current_history_matrix = { ...matrix.counts };
summary.h541_shared_member_topic_rows_added = 0;
summary.h541_validated = false;

let validator = read('scripts/validate-r15-research.mjs');
validator = validator.replace(
  "candidates.every((row) => row.member_year_counted === true && row.known_since === '2007-07-15T07:38:08+09:00'",
  "candidates.every((row) => row.known_since === '2007-07-15T07:38:08+09:00'"
);
validator = validator.replace(
  "&& newRows.length === 11, 'H541 must apply one shared scheduled-work topic to all 14 official names, adding only the 11 not previously indexed.'",
  "&& candidates.filter((row) => row.member_year_counted === true).length === 3 && newRows.length === 11 && newRows.every((row) => row.member_year_counted === false), 'H541 must add 11 uncounted planned-roster candidates while preserving the three existing counted rows.'"
);
validator = validator.replace(
  "&& names.every((name) => { const member=coverageRaw.members.find(x=>x.name_ja===name); const year=coverageRaw.member_years.find(x=>x.member_id===member?.id&&x.year===2007); return year?.counted_topic_ids.includes('tower_shibuya_bingo_buyer_lottery_event'); }), 'H541 must add one source-backed topic for each listed member without adding identities, member-years or date-presence.'",
  "&& names.filter((name) => ['高橋みなみ','板野友美','峯岸みなみ'].includes(name)).every((name) => { const member=coverageRaw.members.find(x=>x.name_ja===name); const year=coverageRaw.member_years.find(x=>x.member_id===member?.id&&x.year===2007); return year?.counted_topic_ids.includes('tower_shibuya_bingo_buyer_lottery_event'); }) && names.filter((name) => !['高橋みなみ','板野友美','峯岸みなみ'].includes(name)).every((name) => { const member=coverageRaw.members.find(x=>x.name_ja===name); const year=coverageRaw.member_years.find(x=>x.member_id===member?.id&&x.year===2007); return !year?.counted_topic_ids.includes('tower_shibuya_bingo_buyer_lottery_event'); }), 'H541 must preserve pre-existing topic counts while keeping new announced-only rows uncounted.'"
);
validator = validator.replace('researchSummary.h541_shared_member_topic_rows_added === 11', 'researchSummary.h541_shared_member_topic_rows_added === 0');
ensure(validator.includes('newRows.every((row) => row.member_year_counted === false)') && validator.includes('h541_shared_member_topic_rows_added === 0'), 'H541 validator scope repair did not apply completely.');

const replacements = [
  ['- 擴充既有 Tower Shibuya 群體事件及共享 topic，新增1主張／11筆成員題材，完整14人共用一題；0來源、0新群體事件、0新身份／人年/date-presence。', '- 擴充既有 Tower Shibuya 群體事件，新增1主張／11筆未計數預定名單候選，完整14人一覽；原3筆計數成員列保持原樣。0來源、0新群體事件、0新身份／人年/date-presence。'],
  ['11成員題材候選；14人共用同一題材', '11個未計數預定名單候選；完整公告名單14人，既有3筆計數題材不變'],
  ['11 new member rows; all 14 names share the existing 2007 topic.', '11 new uncounted planned-roster candidates; three previously counted member rows are preserved without adding topic-count increments.'],
  ['新增11筆共享成員題材，0新身份／人年／日期presence。', '新增11筆未計數候選，既有3筆計數成員題材不變；0新身份／人年／日期presence。'],
  ['塔ワレコ渋谷「BINGO!」新增11名共享2007題材。', 'Tower Records渋谷「BINGO!」擴充14名官方預定名單，其中11名保留未計數候選。'],
  ['另為其餘11人加入同一共享的2007預定公開工作題材。', '另索引其餘11人為未計數預定名單候選；未把活動公告當作已完成工作。'],
  ['H541新增0來源／1主張／0群體事件（擴充既有1筆）／11成員候選列；共14人共享既有topic。', 'H541新增0來源／1主張／0群體事件（擴充既有1筆）／11個未計數預定名單候選；完整公告名單14人。'],
  ['14人共用同一題材。', '14人列於同一活動公告；11名新增候選不計年度題數。'],
];
const docsToEdit = paths.filter((path) => path.endsWith('.md'));
const docs = new Map(docsToEdit.map((path) => [path, read(path)]));
for (const [from, to] of replacements) {
  for (const [path, text] of docs) docs.set(path, text.replaceAll(from, to));
}

mkdirSync(repairBackup, { recursive: true });
for (const path of paths) {
  const target = resolve(repairBackup, path.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, path), target);
}
put(coveragePath, coverage);
put(memberEventsPath, memberEvents);
put(matrixPath, matrix);
put(summaryPath, summary);
write('scripts/validate-r15-research.mjs', validator);
for (const [path, text] of docs) write(path, text);
console.log(JSON.stringify({ repair: 'H541 scheduled roster remains uncounted until as-run evidence', restored_member_year_targets: addedRows.length, candidates: memberEvents.length, matrix_reference_study_only: matrix.counts.reference_study_only, backup: repairBackup }, null, 2));

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const files = {
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2006-tokyo-greetings-festa-pc-application-h511.md',
};
const backupDir = 'output/r15/backups/H511-2026-11-18-preplanned-links';
const docPaths = ['README.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md'];
const backupFiles = [...Object.values(files), ...docPaths];
if (!existsSync(resolve(root, backupDir))) mkdirSync(resolve(root, backupDir), { recursive: true });
for (const path of backupFiles) {
  const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
  if (!existsSync(destination)) {
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const events = json(files.events), coverage = json(files.coverage), matrix = json(files.matrix), summary = json(files.summary);
const event = events.find((x) => x.id === 'akb-2006-tokyo-greetings-festa-pc-only-application');
const matrixRow = matrix.rows.find((x) => x.id === 'H511');
must(summary.latest_research_batch === 'H511' && summary.h511_validated === true, 'Only enrich a finalized H511 batch.');
must(event?.planned_members_ja?.length === 20 && event.member_ids.length === 0 && event.member_names_ja.length === 0, 'H511 must retain a group-only event with an announced planned list.');

event.planned_member_refs = event.planned_members_ja.map((name_ja) => {
  const matches = coverage.members.filter((member) => member.name_ja === name_ja);
  must(matches.length === 1, `Expected one canonical identity for planned member ${name_ja}; found ${matches.length}.`);
  const member = matches[0];
  const year = coverage.member_years.find((row) => row.member_id === member.id && row.year === 2006);
  must(year, `Expected an existing 2006 member-year row for ${name_ja}.`);
  return { member_id: member.id, name_ja, cohort_labels: [...member.cohort_labels], member_year_ref: year.id, participation_status: 'announced_planned_only_not_as_run_attendance' };
});
must(event.planned_member_refs.some((x) => x.cohort_labels.includes('1.5期')), 'The planned list should preserve its exact 1.5期 identity link.');
matrixRow.acceptance_contract += ' The 20 announced supporters are cross-linked to existing canonical identities and existing 2006 member-year rows under planned-only references; these links do not create member-event candidates, topics, attendance facts or date-presence evidence.';
matrixRow.evidence.push(`${files.events}#${event.id}`, files.report);
matrixRow.note += ' Planned-member references resolve to existing 1期/1.5期/2期 identities and 2006 rows without changing any member-year evidence.';

let report = read(files.report);
const boundary = '公告所列20人存為「預定名單」，而活動事件仍是 group-only。官方年表只證明 AKB48 團體參與，不證明20人全部到場；因此不把預定名單當現場演出陣容，不新增成員候選、人年或日期presence。';
const linkedBoundary = '公告所列20人存為「預定名單」，並逐一連結既有統一身份與2006人年列（涵蓋1期、1.5期、2期）；這只標示公告安排，不建立個人成員題材或到場證據。活動事件仍是 group-only；官方年表只證明 AKB48 團體參與，不證明20人全部到場。因此不把預定名單當現場演出陣容，不新增成員候選、人年或日期presence。';
must(report.includes(boundary), 'Expected H511 report boundary not found.');
report = report.replace(boundary, linkedBoundary);
write(files.report, report);

let validator = read(files.validator);
const oldTest = "e?.planned_members_ja.length===20&&e?.access?.admission_fee==='free'";
must(validator.includes(oldTest), 'H511 validator planned-member assertion not found.');
validator = validator.replace(oldTest, "e?.planned_members_ja.length===20&&e?.planned_member_refs.length===20&&e.planned_member_refs.every(ref=>coverageRaw.members.some(m=>m.id===ref.member_id&&m.name_ja===ref.name_ja)&&coverageRaw.member_years.some(y=>y.id===ref.member_year_ref&&y.member_id===ref.member_id&&y.year===2006))&&e.planned_member_refs.some(ref=>ref.cohort_labels.includes('1.5期'))&&e?.access?.admission_fee==='free'");
validator = validator.replace("report.includes('不把預定名單當現場演出陣容')&&report.includes('不新增成員候選、人年或日期presence')", "report.includes('逐一連結既有統一身份與2006人年列')&&report.includes('不把預定名單當現場演出陣容')&&report.includes('不新增成員候選、人年或日期presence')");

summary.latest_research_batch_note += ' The 20 announced planned supporter names are cross-linked to their existing canonical member identities and 2006 member-year rows, including 1.5期 篠田麻里子; no new member-event candidates, topic counts, or attendance/date-presence facts are created.';
summary.h511_validated = false;
put(files.events, events); put(files.matrix, matrix); put(files.summary, summary); write(files.validator, validator);
for (const path of docPaths) {
  let doc = read(path);
  if (path === 'README.md' || path === 'CODEX_HANDOFF.md' || path === 'DEBUG_HANDOFF.md') {
    doc = doc.replace('It lists 20 planned greeting supporters; the current official Chronicle confirms AKB48’s group participation but not the individual as-run cast.', 'It lists 20 planned greeting supporters, now cross-linked to existing unified identities and 2006 member-year rows across 1期, 1.5期 and 2期; the current official Chronicle confirms AKB48’s group participation but not the individual as-run cast. These are planned-only references, not topic or attendance facts.');
  } else {
    doc = doc.replace('公告列出20名預定あいさつサポーター；官方Chronicle另確認AKB48團體當日有參與，但沒有核實個別最終出席名單。', '公告列出20名預定あいさつサポーター，並連結至既有統一身份及2006人年列（1期、1.5期、2期）；此為預定名單索引，不新增個人題材或實際出席。官方Chronicle另確認AKB48團體當日有參與，但沒有核實個別最終出席名單。');
  }
  write(path, doc);
}
console.log(JSON.stringify({ batch: 'H511 roster-link enrichment', plannedRefs: event.planned_member_refs.length, linkedCohorts: [...new Set(event.planned_member_refs.flatMap((x) => x.cohort_labels))], newMemberCandidates: 0, newMemberYears: 0, runtimeChanged: false, backup: backupDir }, null, 2));

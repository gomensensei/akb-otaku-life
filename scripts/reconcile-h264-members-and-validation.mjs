import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chron = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const p = {
  members: `${base}/member-events.json`, coverage: `${chron}/member-year-coverage.json`,
  report: 'docs/research/akb-2006-first-gong-show-and-sapporo-split-h264.md',
  summary: 'output/r15-summary.json', validation: 'output/r15/research-validation.json',
};
const candidates = read(p.members).filter((row) => row.topic_group === 'akb_2006_first_gong_show_shared_theater_event');
const coverage = read(p.coverage);
if (candidates.length !== 16 || coverage.counts.known_verified_member_year_records !== 977 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('Expected the persisted H264 shared-topic records and the unchanged known-subset denominator.');
}
for (const candidate of candidates) {
  const person = coverage.members.find((row) => row.id === candidate.member_id && row.name_ja === candidate.member_name_ja);
  const path = person?.cohort_memberships?.find((row) => row.cohort_label === candidate.cohort);
  if (!person || !path) throw new Error(`Missing canonical identity/cohort path for ${candidate.member_name_ja}.`);
  const slice = person.membership_intervals_verified.find((row) => row.activity_presence_at === candidate.event_date && row.source_ids?.includes('AKB15-S1284'));
  if (!slice) throw new Error(`Missing H264 date presence on canonical record for ${candidate.member_name_ja}.`);
  path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S1284'])];
  path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
  path.membership_intervals_verified ??= [];
  if (!path.membership_intervals_verified.some((row) => row.activity_presence_at === candidate.event_date && row.source_ids?.includes('AKB15-S1284'))) path.membership_intervals_verified.push(slice);
}
write(p.coverage, coverage);

const sync = spawnSync(process.execPath, [resolve(root, 'scripts/sync-r15-live-validator-assertions.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(sync.stdout || ''); process.stderr.write(sync.stderr || '');
if (sync.status !== 0) throw new Error('Live validator assertion sync failed.');
const run = spawnSync(process.execPath, [resolve(root, 'scripts/validate-r15-research.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 20 * 1024 * 1024 });
process.stderr.write(run.stderr || '');
if (run.status !== 0 || !run.stdout) throw new Error('R15 research validator failed; inspect output/r15/research-validation.json.');
const result = JSON.parse(run.stdout);
if (result.passed !== 266 || result.failed !== 0) throw new Error(`Unexpected H264 validator result: ${result.passed}/${result.passed + result.failed}.`);

function replaceInFile(path, oldText, newText) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  if (!original.includes(oldText)) throw new Error(`Could not find status text to update in ${path}: ${oldText}`);
  writeFileSync(absolute, original.replaceAll(oldText, newText), 'utf8');
}

replaceInFile(p.report, '指定研究validator將於本稿完成後執行。H264為research-only。', '指定研究validator 266/266 PASS（只驗研究資料與0.11凍結檔）；H264為research-only。');
replaceInFile('PROGRESS.md', '指定validator待執行。research-only', '指定研究validator 266/266 PASS。research-only');
replaceInFile('PROGRESS.md', 'H264指定研究validator待執行。', 'H264指定研究validator 266/266 PASS。');
replaceInFile('PROGRESS.md', '- 驗收：矩陣257列／256檢查／240缺口／16局部／1參考／0完整。只執行指定R15 research validator；research-only，無runtime／存檔／replay／0.11變更。', '- 驗收：矩陣257列／256檢查／240缺口／16局部／1參考／0完整；指定R15研究validator 266/266 PASS。只驗研究資料與0.11凍結檔，非runtime／存檔／replay或瀏覽器實玩驗收。');
replaceInFile('TASKS.md', '指定validator待執行。research-only', '指定研究validator 266/266 PASS。research-only');
replaceInFile('README.md', '指定研究validator待本批執行。', '指定研究validator 266/266 PASS（研究資料與0.11凍結檢查）。');
replaceInFile('README.md', 'H264指定研究validator待執行。', 'H264指定研究validator 266/266 PASS。');
replaceInFile('CODEX_HANDOFF.md', '矩陣257／256／240。research-only', '矩陣257／256／240；研究validator 266/266 PASS。research-only');
replaceInFile('CODEX_HANDOFF.md', '本批265/265 PASS', '本批266/266 PASS');
replaceInFile('DEBUG_HANDOFF.md', '指定validator待執行。research-only', '指定研究validator 266/266 PASS。research-only');
replaceInFile('DEBUG_HANDOFF.md', '指定研究validator待執行；runtime未改.', '指定研究validator 266/266 PASS；runtime未改.');

const summary = read(p.summary);
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = result.passed;
summary.research_validation_failed = result.failed;
write(p.summary, summary);
console.log(JSON.stringify({ reconciled_member_paths: candidates.length, validation: `${result.passed}/${result.passed + result.failed}`, failures: result.checks.filter((row) => row.status === 'FAIL') }, null, 2));

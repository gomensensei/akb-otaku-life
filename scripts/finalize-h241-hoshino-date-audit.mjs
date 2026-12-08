import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const validation = readJson('output/r15/research-validation.json');
const totalChecks = validation.checks.length;
if (validation.failed !== 0 || validation.passed !== totalChecks || validation.passed !== 243) {
  throw new Error(`Expected H241 research validation 243/243; received ${validation.passed}/${totalChecks}, failed ${validation.failed}.`);
}
const register = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const report = 'docs/research/akb-2007-hoshino-michiru-departure-date-h241.md';
const note = 'H241 separates 星野みちる’s 2007-06-29 official retrospective graduation entry from the exact last-enrolled boundary. The unsupported exploratory 2007-06-26 value is preserved as original staging/review text and canonical last_enrolled_at is null. No continuous interval or 2007 member-year is inferred. Adds no source, claim, group event, member-event candidate, identity, or member-year; the member roster date index now has 235 populated last_enrolled_at fields and 2,492 date facts. Research validator 243/243 PASS; runtime, saves/replay, and frozen 0.11 are unchanged.';

function replaceOnce(path, before, after) {
  const absolute = resolve(root, path);
  const current = readFileSync(absolute, 'utf8');
  const normalizedAfter = after.replace(/\r?\n/g, '\n');
  if (current.replace(/\r\n/g, '\n').includes(normalizedAfter)) return;
  const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(before.split(/\r?\n/).map(escape).join('\\r?\\n'));
  const match = current.match(pattern);
  if (!match) throw new Error(`Expected text not found in ${path}: ${before.slice(0, 90)}`);
  const newline = match[0].includes('\r\n') ? '\r\n' : '\n';
  const replacement = after.replace(/\r?\n/g, newline);
  writeFileSync(absolute, current.replace(pattern, replacement), 'utf8');
}

const progressPath = 'PROGRESS.md';
const progress = readFileSync(resolve(root, progressPath), 'utf8');
if (!progress.includes('H241 星野みちる')) {
  replaceOnce(progressPath, '### 名冊、日期與人年索引更新（2026-11-06）\n', `### 名冊、日期與人年索引更新（2026-11-06）\n\n- [x] H241 星野みちる日期語義校正：官方Chronicle直讀確認2007-06-29列Team A 4th Stage千秋樂及星野みちる畢業；探索名冊舊欄2007-06-26只保留原文作待核線索，標準last_enrolled_at降為null。既有6月29日事件候選只連AKB15-S01；不推定最後活動、連續在籍或2007人年，新增0來源／主張／團體事件／成員候選／人年。日期索引更新為235個last_enrolled_at欄、2,492筆日期事實；研究validator 243/243 PASS。報告：[H241](docs/research/akb-2007-hoshino-michiru-departure-date-h241.md)。\n`);
}
replaceOnce(progressPath, '236個有last_enrolled_at邊界欄', '235個有last_enrolled_at邊界欄');
replaceOnce(progressPath, '2,493筆日期事實中93筆含294個未映射舊參照', '2,492筆日期事實中93筆含294個未映射舊參照');
const latestBlock = /## Latest working batch\n[\s\S]*?(?=\n## Session handoff template)/;
if (!latestBlock.test(readFileSync(resolve(root, progressPath), 'utf8'))) throw new Error('Latest working batch section missing in PROGRESS.md');
const updatedProgress = readFileSync(resolve(root, progressPath), 'utf8').replace(latestBlock, `## Latest working batch\n\n- Batch: H241 — Hoshino Michiru official graduation event versus unverified last-enrolled boundary.\n- Completed files: see \`${report}\`, \`data/research/2026-10-25-member-chronology/member-roster-register.json\`, \`docs/research/member-roster-denominator-audit-2026-11-06.md\`, \`SOURCE_INVENTORY.md\`, \`TASKS.md\`, \`CODEX_HANDOFF.md\`, and \`DEBUG_HANDOFF.md\`.\n- Research data change: canonical last_enrolled_at set to null; raw 2007-06-26 preserved in staging/review; 2007-06-29 remains a source-linked official graduation event. 0 new identity, source, claim, event, candidate, or member-year.\n- Evidence/validation: AKB48 official Chronicle directly lists the 2007-06-29 Team A 4th Stage finale and Hoshino Michiru graduation; \`node scripts/build-member-roster-register.mjs\` refreshed the date index; \`node scripts/validate-r15-research.mjs\` 243/243 PASS.\n- Remaining: exact last member activity/continuous interval and full 1期 roster denominator remain unknown. No build, game, save/replay, or browser tests run.\n- Next Codex action: continue the user's one-pass 1期 identity/date audit from evidence-backed rows, keeping public debut, official graduation events, and effective membership spans distinct.\n`);
writeFileSync(resolve(root, progressPath), updatedProgress, 'utf8');

const tasksPath = 'TASKS.md';
replaceOnce(tasksPath, '## R15實際執行子項\n\n', `## R15實際執行子項\n\n- [x] H241（2026-11-06）：AKB48官方Chronicle記載2007-06-29 Team A 4th Stage千秋樂及星野みちる畢業；探索名冊原欄2007-06-26保留於原文審核，不再用作標準最後在籍日。既有日期事件只引用AKB15-S01；不推定最後活動／連續期間／2007人年。0新增來源／主張／團體事件／成員候選／人年；日期索引235個last_enrolled_at欄／2,492筆日期事實；research validator 243/243 PASS。報告：[H241](docs/research/akb-2007-hoshino-michiru-departure-date-h241.md)。\n`);

const sourceInventoryPath = 'SOURCE_INVENTORY.md';
replaceOnce(sourceInventoryPath, 'research validator 242/242 PASS', 'research validator 243/243 PASS');
replaceOnce(sourceInventoryPath, '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n\n', `# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n\n### 星野みちる畢業事件與最後在籍日欄位分離（H241；沿用S01）\n\n- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)直讀記錄2007-06-29 Team A 4th Stage「ただいま恋愛中」千秋樂，並記星野みちる畢業。這是現行官方回顧年表的事件日期，並未提供原始公告時間或更精細的最後成員活動紀錄。\n- 舊探索名冊欄位2007-06-26缺乏已核欄位級來源與日期語義，原文字保留在staging／審核資料，標準last_enrolled_at已降為null；6月29日只作畢業事件日，不推連續在籍或2007人年。\n- 0新增來源／主張／團體事件／成員候選／人年；目前235個last_enrolled_at欄及2,492筆日期事實，完整名冊／人年分母仍unknown。H241 research-only，未改runtime／存檔／replay／0.11凍結。詳見[H241研究稿](docs/research/akb-2007-hoshino-michiru-departure-date-h241.md)。\n\n`);

const codePath = 'CODEX_HANDOFF.md';
replaceOnce(codePath, '## 最新續做位置（2026-11-06）\n\n', `## 最新續做位置（2026-11-06）\n\n- **最新批次：H241 星野みちる日期校正。**AKB官方Chronicle記載2007-06-29 Team A 4th Stage千秋樂及畢業；未核的舊last_enrolled欄2007-06-26留作原文，canonical欄降為null。現有事件候選只引用S01，不推最後成員活動、連續在籍或2007人年。新增0來源／主張／事件／候選／人年；研究validator 243/243 PASS。詳見 \`${report}\`。\n`);
replaceOnce(codePath, '和2,493筆日期事實', '和2,492筆日期事實');
replaceOnce(codePath, '236筆 \`last_enrolled_at\` 欄', '235筆 \`last_enrolled_at\` 欄');
replaceOnce(codePath, '研究驗證器 node scripts/validate-r15-research.mjs：242/242 PASS、0 FAIL', '研究驗證器 node scripts/validate-r15-research.mjs：243/243 PASS、0 FAIL');

const debugPath = 'DEBUG_HANDOFF.md';
replaceOnce(debugPath, '## 最新研究資料狀態\n\n', `## 最新研究資料狀態\n\n- H241：AKB官方Chronicle將2007-06-29 Team A 4th Stage千秋樂與星野みちる畢業列於同一項。舊探索欄2007-06-26只保留原文審核；標準last_enrolled_at改null。既有事件候選只用S01，無連續在籍／2007人年推論。日期索引減為235個有值last_enrolled_at欄、2,492筆日期事實；0新身份／來源／主張／團體事件／候選／人年。研究validator 243/243 PASS。詳見 \`${report}\`。\n`);
replaceOnce(debugPath, '2,493筆日期事實', '2,492筆日期事實');
replaceOnce(debugPath, '2,493筆日期事實', '2,492筆日期事實');

const readmePath = 'README.md';
replaceOnce(readmePath, '研究validator 242/242 PASS，H234–H240均research-only，未接runtime／存檔。', '研究validator 243/243 PASS，H234–H241均research-only，未接runtime／存檔。H241將官方2007-06-29畢業事件與未核的last_enrolled日期欄分開，保留舊原文但不推定連續在籍／2007人年。');

const summaryPath = 'output/r15-summary.json';
const summary = readJson(summaryPath);
summary.latest_research_batch = 'H241';
summary.latest_research_batch_note = note;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 0;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0;
summary.h241_sources_added = 0;
summary.h241_claims_added = 0;
summary.h241_group_events_added = 0;
summary.h241_member_event_candidates_added = 0;
summary.h241_new_member_years_added = 0;
summary.h241_last_enrolled_boundary_fields_removed = 1;
summary.h241_runtime_changed = false;
summary.latest_research_batch_counts = { sources: 0, claims: 0, group_events_added: 0, group_events_updated: 0, member_event_candidates_added: 0, member_years_added: 0, unsupported_last_enrolled_boundary_fields_removed: 1 };
summary.member_roster_register = {
  ...(summary.member_roster_register ?? {}),
  updated_at: register.updated_at,
  canonical_identity_records: register.counts.canonical_identity_records,
  cohort_paths: register.counts.cohort_paths,
  full_roster_denominators_known: register.counts.cohort_paths_with_verified_full_roster_denominator,
  known_date_presence_member_year_records: register.counts.known_date_presence_member_year_records,
  reviewed_continuous_activity_spans: register.counts.reviewed_continuous_public_activity_spans,
  reviewed_continuous_activity_member_year_lower_bound: register.counts.reviewed_continuous_public_activity_member_year_lower_bound,
  roster_scope_count_records: register.counts.roster_scope_count_records,
  cohort_paths_with_scoped_count_evidence: register.counts.cohort_paths_with_scoped_count_evidence,
  scopes_with_complete_named_list: register.counts.scopes_with_complete_named_list,
  cross_snapshot_unique_identity_lower_bound: register.counts.cross_snapshot_unique_identity_lower_bound,
  date_evidence_facts: register.counts.member_date_evidence_facts,
  populated_last_enrolled_fields: register.counts.recorded_last_enrolled_boundaries_present,
  full_member_year_denominator: null,
  full_roster_denominator: null,
  report: 'docs/research/member-roster-denominator-audit-2026-11-06.md',
  register: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
};
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${totalChecks} research-data integrity and frozen-version checks pass; this is not simulation, build, save/replay or browser acceptance.`;
writeJson(summaryPath, summary);

console.log(JSON.stringify({ batch: 'H241', validation: `${validation.passed}/${totalChecks} PASS`, last_enrolled_fields: register.counts.recorded_last_enrolled_boundaries_present, date_facts: register.counts.member_date_evidence_facts, full_denominators: 'unknown' }, null, 2));

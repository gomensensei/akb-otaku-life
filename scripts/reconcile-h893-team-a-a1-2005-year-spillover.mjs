import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const ms = 'data/research/2026-10-25-akb-milestones';
const ch = 'data/research/2026-10-25-member-chronology';
const out = 'output/h893';
const batch = 'H893';
const eventId = 'akb-2006-team-a-a1-final-stage-season-and-recording-roster';
const topicId = 'akb_2006_team_a_a1_stage_run_official_recording_roster';
const writeMode = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, data) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temp = `${target}.h893-tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, target);
};
const writeText = (file, data) => fs.writeFileSync(path.join(root, file), data, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const sourceFile = `${ms}/sources.json`;
const claimFile = `${ms}/claims.json`;
const eventFile = `${ms}/events.json`;
const memberEventFile = `${ms}/member-events.json`;
const coverageFile = `${ch}/member-year-coverage.json`;
const crosswalkFile = `${ch}/member-year-owner-topic-crosswalk-h893.json`;
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const matrixFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const reportFile = 'docs/research/akb-2005-team-a-a1-stage-season-spillover-h893.md';
const qaFile = 'docs/qa/h893-team-a-a1-2005-spillover-static-acceptance.md';
const scanFile = `${out}/h865-opportunity-scan.json`;
const scriptFile = 'scripts/reconcile-h893-team-a-a1-2005-year-spillover.mjs';
const files = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzerFile, matrixFile, budgetFile,
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', scriptFile];
const prewriteDir = `${out}/prewrite-2026-11-30`;
const postwriteDir = `${out}/postwrite-2026-11-30`;

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const matrix = read(matrixFile);
const budget = read(budgetFile);
const crosswalkExists = fs.existsSync(path.join(root, crosswalkFile));
if (crosswalkExists && !writeMode) {
  const saved = read(crosswalkFile);
  assert(saved.batch === batch && matrix.rows.some((row) => row.id === batch), 'H893 partial state detected; inspect before continuing.');
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', no_rewrite: true }));
  process.exit(0);
}
assert(writeMode, 'Refusing to mutate research ledgers without --write.');
assert(!crosswalkExists && !matrix.rows.some((row) => row.id === batch), 'H893 has an existing/partial write; do not overwrite.');
assert(sources.some((row) => row.id === 'AKB15-S01') && sources.some((row) => row.id === 'AKB15-S02'), 'Official sources missing.');
assert(matrix.counts.rows === 670 && matrix.counts.checks === 668 && matrix.counts.reference_study_only === 50,
  `H892 matrix baseline changed: ${JSON.stringify(matrix.counts)}`);
const before = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
assert(before.baseline.rows === 1413 && before.baseline.rows_meeting_floor === 797 &&
  before.baseline.minimum_assignment_gap_slots === 1187 && before.baseline.preferred_assignment_gap_slots === 2548,
  `H892 H865 baseline changed: ${JSON.stringify(before.baseline)}`);
assert(before.priority_deficits_by_year['2005'].rows === 20 && before.priority_deficits_by_year['2005'].gap_slots === 88,
  'Unexpected H892 2005 priority baseline.');
const a1 = events.find((row) => row.id === eventId);
assert(a1 && a1.member_names_ja.length === 20 && a1.source_ids.includes('AKB15-S02'), 'H892 A1 archive event missing or changed.');
const rowsByName = new Map(coverage.member_years.map((row) => [`${row.name_ja}@${row.year}`, row]));
const deficits = new Map(before.priority_deficits_by_year['2005'].names.map((text) => {
  const m = text.match(/^(.*):(\d+)\/(\d+)$/u); return [m[1], { count: Number(m[2]), floor: Number(m[3]) }];
}));
const ownerRows = a1.member_names_ja.flatMap((name) => {
  const deficit = deficits.get(name);
  const row = rowsByName.get(`${name}@2005`);
  if (!deficit || !row) return [];
  assert(!row.counted_topic_ids?.includes(topicId), `H893 duplicate topic already counted: ${name}@2005`);
  assert(row.counted_topic_ids?.includes('2005_first_year_theater_stage_presence'), `Expected existing 2005 stage-opening topic missing for ${name}.`);
  return [{ name, row, count: deficit.count, floor: deficit.floor }];
});
const expectedOwners = ['浦野一美', '駒谷仁美', '戸島花', '高橋みなみ', '佐藤由加理', '小嶋陽菜', '成田梨紗', '星野みちる', '折井あゆみ', '川崎希', '前田敦子', '増山加弥乃', '大江朝美', '大島麻衣', '中西里菜', '渡邊志穂', '板野友美', '平嶋夏海', '峯岸みなみ'].sort();
assert(JSON.stringify(ownerRows.map((row) => row.name).sort()) === JSON.stringify(expectedOwners),
  `Unexpected 2005 exact underfloor/archive-credit intersection: ${ownerRows.map((row) => row.name).join(', ')}`);
assert(!ownerRows.some((row) => row.name === '宇佐美友紀'), '宇佐美友紀 is absent from official recording credits; do not infer a recording credit.');
assert(!ownerRows.some((row) => row.name === '篠田麻里子'), '篠田麻里子 joined in 2006; do not credit her to 2005.');
assert(ownerRows.length === 19, `Expected 19 2005 owner rows, got ${ownerRows.length}.`);

const owners = ownerRows.map(({ name, row, count, floor }) => ({
  member_id: row.member_id, member_year_id: `${row.member_id}@2005`, year: 2005, name_ja: name,
  cohort_label: row.cohort_label, existing_topic_count: count, target_floor: floor, after_topic_count: count + 1,
  topic_id: topicId, event_family_id: eventId, source_ids: ['AKB15-S01', 'AKB15-S02'], claim_ids: ['AKB15-C2408'],
  credit_basis: 'Official A1 stage-period archive credit crosswalked to this 2005 member-year because the official chronology dates the stage opening in 2005; not a dated as-run lineup or claim about an individual recording session.',
}));
const memberLinks = ownerRows.map(({ name, row, count, floor }) => ({
  id: `akb15-member-h893-team-a-a1-${row.member_id.slice('akb-person:'.length)}`,
  generation: row.generation ?? null, cohort: row.cohort_label, member_id: row.member_id, member_name_ja: name,
  event_date: '2005-12-08/2006-03-31', known_since: null, kind: 'shared_team_a_a1_stage_season_recording_credit_topic',
  topic_group: topicId, related_event_id: eventId, source_ids: ['AKB15-S01', 'AKB15-S02'], claim_ids: ['AKB15-C2408'],
  verification_status: 'Exact official A1 recording credit; mapped to 2005 because the official stage-period window begins in 2005. This is a shared season crosswalk, not a nightly cast or individual-session date.',
  content_sensitivity: 'public_group_performance; no private inference or invented member dialogue', member_year_counted: true,
  research_target_tier: floor === 8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_priority_5_topics',
  playability: 'research_only; no runtime route or player choice added', date_precision: 'Stage period 2005-12-08–2006-03-31; individual recording/performance date is unknown.',
  scope_note: `One shared A1 stage-season topic applied to the 2005 row. Existing topics before this link: ${count}/${floor}; distinct from, but not evidence of extra attendance beyond, the 2005-12-08 opening topic.`,
}));
assert(!memberLinks.some((link) => memberEvents.some((old) => old.id === link.id)), 'H893 member-event ID already exists.');
const afterExpected = {
  rows: before.baseline.rows, rows_meeting_floor: before.baseline.rows_meeting_floor,
  rows_below_floor: before.baseline.rows_below_floor,
  minimum_assignment_gap_slots: before.baseline.minimum_assignment_gap_slots - owners.length,
  preferred_assignment_gap_slots: before.baseline.preferred_assignment_gap_slots - owners.length,
  known_row_meeting_rate_percent: before.baseline.known_row_meeting_rate_percent,
  owner_topic_links_added: owners.length, floor_crossings: 0,
  year_2005_priority_rows_below_floor: 20, year_2005_priority_gap_slots: 69,
};
const crosswalk = {
  schema: 1, batch, created_at: '2026-11-30', status: 'research_only_cross_year_extension_of_h892_official_recording_credit_roster',
  event_id: eventId, topic_id: topicId, event_family_count_added: 0, new_member_year_rows_added: 0,
  source_ids_added: [], claim_ids_added: [], source_attributed_roster: a1.member_names_ja,
  owner_credits: owners, baseline: { ...before.baseline, year_2005_priority_rows_below_floor: 20, year_2005_priority_gap_slots: 88 },
  expected_after: afterExpected,
  caveats: [
    'This adds 2005 member-year links to the same A1 stage-season topic introduced in H892; it adds no event family, claim or source.',
    'The A1 archive has 20 recording credits; only 19 names intersect canonical 2005 underfloor rows. 宇佐美友紀 is not in the recording-credit list; 篠田麻里子 has no 2005 row.',
    'The links reflect the official stage-period window beginning in 2005, not a nightly cast, exact recording session, or individually dated performance.',
    'No member crosses the five/eight topic floor in this batch; the 2005 assignment gap falls by 19 while the known-row floor percentage remains unchanged.',
    'The complete member-year denominator and overall completion percentage remain unknown.',
  ],
};
memberEvents.push(...memberLinks);
const matrixRow = {
  id: batch, subject: 'H892 A1 stage-season官方收錄名單延伸至2005年owner rows（19名）', year_range: '2005-12-08/2006-03-31',
  source_ids: ['AKB15-S01', 'AKB15-S02'], claim_ids: ['AKB15-C2408'],
  runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  research_status: 'Cross-year reconciliation only: the same A1 stage-season topic now has 19 exact owner links to 2005 H865 underfloor rows. The stage archive remains a recording-credit roster, not an as-run cast.',
  acceptance_contract: 'Add the existing H892 topic to 2005 rows only where exact canonical members are in the official archive roster and H865 shows an unfilled row. Do not add an event/source/claim, do not count the same topic twice, and do not claim the roster performed on opening night.',
  evidence: [`${ch}/member-year-owner-topic-crosswalk-h892.json`, `${ch}/member-year-owner-topic-crosswalk-h893.json`, analyzerFile],
  owner_assignments_added: owners.length, owner_floor_crossings: 0, event_families_added: 0,
};
matrix.rows.unshift(matrixRow); matrix.date = '2026-11-30'; matrix.counts.rows++; matrix.counts.checks++; matrix.counts.reference_study_only++;
const analyzerBefore = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
assert(analyzerBefore.includes("const h892Path = chronology + '/member-year-owner-topic-crosswalk-h892.json';") &&
  !analyzerBefore.includes("const h893Path = chronology + '/member-year-owner-topic-crosswalk-h893.json';"), 'H865 H892 import point changed or H893 is already registered.');
let analyzerAfter = analyzerBefore.replace(
  "const h892Path = chronology + '/member-year-owner-topic-crosswalk-h892.json';\nconst h892 = fs.existsSync(path.join(root, h892Path)) ? read(h892Path) : null;",
  "const h892Path = chronology + '/member-year-owner-topic-crosswalk-h892.json';\nconst h892 = fs.existsSync(path.join(root, h892Path)) ? read(h892Path) : null;\nconst h893Path = chronology + '/member-year-owner-topic-crosswalk-h893.json';\nconst h893 = fs.existsSync(path.join(root, h893Path)) ? read(h893Path) : null;",
);
assert(analyzerAfter !== analyzerBefore, 'H865 H893 import declaration patch failed.');
analyzerAfter = analyzerAfter.replace('h890, h891, h892].filter(Boolean)', 'h890, h891, h892, h893].filter(Boolean)');
assert(analyzerAfter !== analyzerBefore && analyzerAfter.includes('h891, h892, h893].filter(Boolean)'), 'H865 H893 aggregation patch failed.');

const report = `# H893｜A1公演季題材回連2005人年列\n\nH892確認Team A 1st Stage「PARTYが始まるよ」官方錄音名單與2006 underfloor列的交集；本次沿官方年表的公演起始日2005-12-08，把同一個A1 stage-season topic回連至2005的19個精確canonical underfloor人年列。沒有新增central event、source、claim或topic family，也沒有改變已達floor人年列數。\n\n新增owner：${owners.map((row) => row.name_ja).join('、')}。宇佐美友紀不在官方錄音名單，不作名單credit；篠田麻里子於2006加入，沒有2005人年列。每筆只計同一個公演季topic一次，不與2005-12-08劇場開幕題材合併，也不聲稱錄音名單就是當晚出演名單。\n\n**數字：**H865 797/1,413（56.4%）維持；minimum/preferred assignment gap 1,187/2,548→1,168/2,529；2005 underfloor仍20列，gap 88→69槽，floor crossings 0。完整人年分母及整體完成率unknown。\n\n**來源限制：**AKB官方Chronicle直接顯示12月7日公開彩排、12月8日劇場開幕及A1演目時間線；官方A1錄音檔本輪仍只能透過搜尋索引核對20個收錄credit，canonical頁直連404。該官方錄音名單是舞台作品credit，不能推出逐場出演、2005個人錄音日期或所有成員的精確活動起訖。\n\n**矩陣／runtime：**History 671/669、reference-only 51、code-wired-unverified 27、runtime verified 0；playable 186/1,757。無runtime、存檔或replay變更。\n`;
const qa = `# H893 static acceptance｜A1 2005 cross-year owner reconciliation\n\n- [x] H892 baseline loaded read-only: 797/1,413 rows at floor; gap 1,187/2,548; 2005 20 rows/88 minimum slots.\n- [x] Exact intersection of H865 2005 underfloor rows and H892 official A1 recording-credit roster is 19; 宇佐美友紀 and 篠田麻里子 are excluded for source/date reasons.\n- [x] Added 19 member-event and owner links to the same H892 topic; no source, claim, central event, member-year row, or distinct event family added.\n- [x] Duplicate topic guard passed; all 19 rows lacked the H892 topic and already had the separate 2005 theater-opening topic.\n- [x] H865 result: known-row floor rate remains 797/1,413 = 56.4%; gap 1,187/2,548→1,168/2,529; 2005 gap 88→69; floor crossings 0.\n- [x] History matrix 671/669; reference-only 51; code-wired 27; runtime verified 0; playable remains 186/1,757.\n- [x] No compiler/build/tests/browser/gameplay/save/load/replay/R15 validation executed.\n- [ ] Individual nightly cast and recording-session dates remain unknown.\n`;
const heading = `# 最新進度｜H893（2026-11-30：A1跨年公演季回連2005年owner）\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\n- **基線：**承接H892，H865為797／1,413已知人年列達floor（56.4%），gap1,187／2,548；2005為20列／88槽。\n- **本輪新增：**同一H892 A1公演季topic延伸至19筆2005 member-events／owner links；新增source、claim、central event、topic family、人年列均0；floor crossing 0。\n- **實際核對：**19人是官方A1錄音credit roster與H865 2005 underfloor rows的精確交集；宇佐美友紀不在該錄音名單，篠田麻里子沒有2005人年列。把跨年舞台季題材同時記入起始年，不將演出/錄音credit說成12月8日完整出演表。H865仍797／1,413＝56.4%，gap降至1,168／2,529；2005 gap20列／69槽。\n- **未完成：**此批沒有任何成員跨floor；完整member-year denominator及整體完成率unknown。實際錄音日期與逐場cast unknown。\n- **矩陣／runtime：**History671／669、51 reference-only、27 code-wired-unverified、runtime0；playable186／1,757。runtime/save/replay無改。\n- **下一步：**續查2007有來源的團體工作時，先看H865實際可補owner而非只看候選名單；並保留source-bounded結算。\n\n產物：[H893研究稿](docs/research/akb-2005-team-a-a1-stage-season-spillover-h893.md)、[靜態驗收](docs/qa/h893-team-a-a1-2005-spillover-static-acceptance.md)、[crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h893.json)、[H865重算](output/h893/h865-opportunity-scan.json)、[寫前manifest](output/h893/prewrite-2026-11-30/manifest.json)、[寫後manifest](output/h893/postwrite-2026-11-30/manifest.json)。\n\n---\n\n`;
const task = `# H893｜A1公演季跨年owner回連至2005（reference-study-only）\n\n- [x] 把H892同一個A1 stage-season official recording-credit topic回連至2005有效人年列。\n- [x] 精確比對出19個underfloor成員；Usami無錄音credit、篠田無2005人年列，均不補。\n- [x] 新增19 owner links/member-events；0 sources／claims／events／families／member-years；0 floor crossings。\n- [x] H865仍797/1,413 (56.4%)；gap1,187/2,548→1,168/2,529；2005 20 rows，gap88→69。\n- [x] 更新analyzer、matrix、budget、progress、research/QA與handoffs；形成pre/post SHA manifests。\n- [ ] 繼續以新增、不同來源找可提升floor crossings的早期工作題材；不重複計算A1或已存在topic。\n\n---\n\n`;
const handoff = `# 最新交接｜H893（2026-11-30；H892同一topic跨年owner reconcile）\n\n- **Event/topic：**沿用H892 ${eventId}／${topicId}；新central event 0、distinct family 0。\n- **新增owner：**2005年19名官方A1錄音credit／H865 underfloor精確交集；新增member-events 19、new member-year 0。宇佐美友紀無官方錄音credit，不連結；篠田麻里子無2005 row。\n- **H865：**797/1,413仍56.4%；minimum/preferred gap1,187/2,548→1,168/2,529；2005 underfloor20列，gap88→69；floor crossings0。\n- **來源界線：**官方年表直開；官方錄音檔搜尋摘錄仍顯20收錄成員，canonical直連404。不是3/31或12/8 as-run cast，個別錄音日unknown。\n- **產物：**report ${reportFile}；QA ${qaFile}；crosswalk ${crosswalkFile}；scan ${scanFile}；prewrite ${out}/prewrite-2026-11-30/manifest.json；postwrite ${out}/postwrite-2026-11-30/manifest.json。\n- **Runtime：**growth-0.123.0／moments v106／schema1 unchanged；playable186/1,757；未實玩。\n\n---\n\n`;
const debug = `# DEBUG／驗收交接｜H893\n\n- 寫入：node scripts/reconcile-h893-team-a-a1-2005-year-spillover.mjs --write；唯讀重跑：node scripts/reconcile-h893-team-a-a1-2005-year-spillover.mjs。\n- 腳本有baseline、exact roster/underfloor、duplicate topic及expected after guards。\n- 只跑本地研究reconciler與H865 analyzer；未跑R15 validator、compiler/build/tests/browser/gameplay/save/load/replay。\n- Runtime、存檔、replay、playable matrix未變。\n\n---\n\n`;

const pre = path.join(root, prewriteDir);
fs.mkdirSync(pre, { recursive: true });
for (const file of files) { const target = path.join(pre, file); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.copyFileSync(path.join(root, file), target); }
write(`${prewriteDir}/manifest.json`, { batch, created_at: '2026-11-30', files: files.map((file) => ({ path: file, bytes: fs.statSync(path.join(pre, file)).size, sha256: sha(path.join(prewriteDir, file)) })) });
write(memberEventFile, memberEvents); write(crosswalkFile, crosswalk); write(matrixFile, matrix);
budget.as_of = '2026-11-30';
budget.latest_2005_a1_stage_season_spillover_h893 = {
  id: batch, status: 'research_only_cross_year_owner_extension_of_h892', year: 2005,
  new_sources: 0, new_claims: 0, new_central_events: 0, new_member_events: owners.length,
  new_member_year_rows: 0, new_distinct_event_families: 0, owner_links_added: owners.length, floor_crossings: 0,
  baseline_known_rows_meeting_floor: `${before.baseline.rows_meeting_floor}/${before.baseline.rows}`,
  updated_known_rows_meeting_floor: `${before.baseline.rows_meeting_floor}/${before.baseline.rows}`,
  baseline_gap_slots: { minimum: before.baseline.minimum_assignment_gap_slots, preferred: before.baseline.preferred_assignment_gap_slots },
  updated_gap_slots: { minimum: afterExpected.minimum_assignment_gap_slots, preferred: afterExpected.preferred_assignment_gap_slots },
  year_2005_gap_slots: { before: 88, after: 69 }, denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'The same A1 stage-season topic spans 2005 and 2006. This crosswalk adds only 2005 links to exact archive-credit names with existing underfloor rows; no new event/topic is counted.',
};
budget.acceptance.push({ id: 'H642-H893', criterion: 'Reconcile a stage-season topic across calendar-year member rows without duplicating the event family or its opening-day topic.', evidence: 'H893; H892; AKB15-S01/S02; C2408; H865 scan', research_verified: true, runtime_verified: false });
write(budgetFile, budget);
fs.writeFileSync(path.join(root, analyzerFile), analyzerAfter, 'utf8');
write(reportFile, report); write(qaFile, qa);
for (const [file, prefix] of [['README.md', heading], ['PROGRESS.md', heading], ['TASKS.md', task], ['CODEX_HANDOFF.md', handoff], ['DEBUG_HANDOFF.md', debug]]) {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  if (!current.startsWith(prefix)) writeText(file, `${prefix}${current}`);
}
const after = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
assert(after.baseline.rows_meeting_floor === 797 && after.baseline.minimum_assignment_gap_slots === 1168 &&
  after.baseline.preferred_assignment_gap_slots === 2529 && after.priority_deficits_by_year['2005'].rows === 20 &&
  after.priority_deficits_by_year['2005'].gap_slots === 69, `Unexpected H893 postwrite H865: ${JSON.stringify(after.baseline)}`);
write(scanFile, after);
const postFiles = [sourceFile, claimFile, eventFile, memberEventFile, crosswalkFile, analyzerFile, matrixFile, budgetFile,
  reportFile, qaFile, scanFile, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
fs.mkdirSync(path.join(root, postwriteDir), { recursive: true });
write(`${postwriteDir}/manifest.json`, { batch, created_at: '2026-11-30', files: postFiles.map((file) => ({ path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) })) });
console.log(JSON.stringify({ batch, new_sources: 0, new_claims: 0, new_events: 0, new_event_families: 0,
  member_events_added: memberLinks.length, owner_links_added: owners.length, floor_crossings: 0,
  baseline: before.baseline, after: after.baseline, year_2005_after: after.priority_deficits_by_year['2005'],
  prewrite_files: files.length, postwrite_files: postFiles.length, runtime_verified: false }, null, 2));

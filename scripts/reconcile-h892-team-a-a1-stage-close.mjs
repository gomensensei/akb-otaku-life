import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const ms = 'data/research/2026-10-25-akb-milestones';
const ch = 'data/research/2026-10-25-member-chronology';
const out = 'output/h892';
const batch = 'H892';
const eventId = 'akb-2006-team-a-a1-final-stage-season-and-recording-roster';
const topicId = 'akb_2006_team_a_a1_stage_run_official_recording_roster';
const claimId = 'AKB15-C2408';
const writeMode = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, data) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temp = `${target}.h892-tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, target);
};
const writeText = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, value, 'utf8');
};
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const readmeFile = 'README.md';
const progressFile = 'PROGRESS.md';
const tasksFile = 'TASKS.md';
const handoffFile = 'CODEX_HANDOFF.md';
const debugFile = 'DEBUG_HANDOFF.md';
const sourceFile = `${ms}/sources.json`;
const claimFile = `${ms}/claims.json`;
const eventFile = `${ms}/events.json`;
const memberEventFile = `${ms}/member-events.json`;
const coverageFile = `${ch}/member-year-coverage.json`;
const crosswalkFile = `${ch}/member-year-owner-topic-crosswalk-h892.json`;
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const matrixFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const reportFile = 'docs/research/akb-2006-team-a-a1-stage-close-h892.md';
const qaFile = 'docs/qa/h892-team-a-a1-stage-close-static-acceptance.md';
const scanFile = `${out}/h865-opportunity-scan.json`;
const prewriteDir = `${out}/prewrite-2026-11-30`;
const postwriteDir = `${out}/postwrite-2026-11-30`;
const scriptFile = 'scripts/reconcile-h892-team-a-a1-stage-close.mjs';
const backupFiles = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzerFile, matrixFile,
  budgetFile, readmeFile, progressFile, tasksFile, handoffFile, debugFile, scriptFile];

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const matrix = read(matrixFile);
const budget = read(budgetFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const rowsByName = new Map(coverage.member_years.map((row) => [`${row.name_ja}@${row.year}`, row]));
const crosswalkExists = fs.existsSync(path.join(root, crosswalkFile));

if (crosswalkExists && !writeMode) {
  const saved = read(crosswalkFile);
  assert(saved.batch === batch && events.some((row) => row.id === eventId) && matrix.rows.some((row) => row.id === batch),
    'H892 partial state detected; inspect artifacts before continuing.');
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', no_rewrite: true }));
  process.exit(0);
}
assert(writeMode, 'Refusing to mutate research ledgers without --write.');
assert(!crosswalkExists && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === batch),
  'H892 has a prior or partial write; inspect existing artifacts and do not overwrite.');
assert(!claims.some((row) => row.id === claimId), `Claim ${claimId} already exists.`);
assert(sourceById.has('AKB15-S01') && sourceById.has('AKB15-S02'), 'Existing official chronology or A1 archive sources are missing.');
assert(matrix.counts.rows === 669 && matrix.counts.checks === 667 && matrix.counts.reference_study_only === 49,
  `H891 history-matrix baseline changed: ${JSON.stringify(matrix.counts)}`);

const beforeScan = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
const baseline = beforeScan.baseline;
assert(baseline.rows === 1413 && baseline.rows_meeting_floor === 791 && baseline.minimum_assignment_gap_slots === 1193 &&
  baseline.preferred_assignment_gap_slots === 2554, `H891 H865 baseline changed: ${JSON.stringify(baseline)}`);
const deficitRows = beforeScan.priority_deficits_by_year['2006'].names.map((value) => {
  const match = value.match(/^(.*):(\d+)\/(\d+)$/u);
  return match ? { name: match[1], count: Number(match[2]), floor: Number(match[3]) } : null;
}).filter(Boolean);
const deficitByName = new Map(deficitRows.map((row) => [row.name, row]));
const recordingCast = events.find((row) => row.id === 'akb-2006-team-a-2nd-stage-recording-cast');
assert(recordingCast?.member_names_ja?.length === 20 && recordingCast.member_ids?.length === 20,
  'Existing Team A 2nd Stage archive crosswalk did not supply the expected aligned 20-name Team A roster.');
const officialRoster = recordingCast.member_names_ja;
assert(new Set(officialRoster).size === 20, 'Official A1 recording roster must contain 20 distinct names.');
const owners = [...deficitByName.entries()].flatMap(([name, deficit]) => {
  if (!officialRoster.includes(name)) return [];
  const row = rowsByName.get(`${name}@2006`);
  assert(row && !row.counted_topic_ids?.includes(topicId), `Missing exact 2006 row or duplicate topic for ${name}.`);
  return [{ name, row, count: deficit.count, floor: deficit.floor }];
});
const expectedOwnerNames = ['佐藤由加理', '小嶋陽菜', '折井あゆみ', '川崎希', '渡邊志穂', '平嶋夏海'].sort();
assert(JSON.stringify(owners.map((row) => row.name).sort()) === JSON.stringify(expectedOwnerNames),
  `Unexpected 2006 official-roster/underfloor intersection: ${owners.map((row) => row.name).join(', ')}`);
assert(owners.every((row) => row.floor - row.count === 1), 'Each H892 owner must be one distinct topic below their 2006 floor.');
assert(!owners.some((row) => row.name === '宇佐美友紀') && memberEvents.some((row) => row.member_name_ja === '宇佐美友紀' && row.topic_group === '2006_usami_graduation_and_team_k_transition'),
  'Do not add another Usami owner link; retain her existing graduation/departure topic.');

const claim = {
  id: claimId,
  claim: 'AKB48官方Chronicle將Team A 1st Stage「PARTYが始まるよ」千秋樂與宇佐美友紀離隊列於2006-03-31；官方Studio Recordings檔案列公演期間2005-12-08至2006-03-31，並列20名「収録メンバー」。本批只把收錄名單用作整段A1公演季的共享團體作品交叉表，不作3月31日完整as-run出演證據。官方A1檔案本輪搜尋索引仍可見，直接重開canonical頁回404。',
  source_ids: ['AKB15-S01', 'AKB15-S02'],
  event_date: '2005-12-08/2006-03-31', known_since: null,
  valid_from: '2005-12-08', valid_to: '2006-03-31', date_precision: 'Official retrospective chronology and studio-archive result give the stage period; the present source is not a per-performance cast list.',
  verification_status: 'official_retrospective_chronicle_plus_official_archive_recording_credits; current_archive_search_excerpt_rechecked_2026-11-30; direct_canonical_open_404; roster_not_as_run',
  claim_type: 'AKB48_2006_TEAM_A_A1_STAGE_PERIOD_AND_RECORDING_CREDIT_ROSTER', module: 'GROUP_STAGE_WORK_AND_ARCHIVE_CREDIT',
  sensitivity: 'public_group_work; no individual attendance, private statement, or player relationship inferred',
  rights_status: 'metadata_and_factual_paraphrase_only',
  content_review_status: 'Research-only. Do not render all 20 archive credits as the 2006-03-31 finale lineup or treat the archive as proof of an individual player’s exposure.',
};

const event = {
  id: eventId, generation: 1, member_ids: recordingCast.member_ids, member_names_ja: officialRoster,
  event_date: '2005-12-08/2006-03-31', known_since: null,
  kind: 'team_a_first_stage_run_close_and_official_recording_credits',
  title: 'Team A 1st Stage「PARTYが始まるよ」公演季終幕與官方收錄名單', venue: 'AKB48劇場, 秋葉原, 東京',
  source_ids: ['AKB15-S01', 'AKB15-S02'], claim_ids: [claimId],
  verification_status: 'Official Chronicle dates the 2006-03-31 finale; official Studio Recordings archive gives the stage period and 20 recording credits. Canonical archive page returned 404 on 2026-11-30 while its indexed official excerpt remained available.',
  actual_attendance: 'The 20 are official recording credits for the A1 stage. The exact finale cast and any member’s attendance on 2006-03-31 are unknown; this roster is not as-run evidence.',
  actual_roster: { source_attributed_names: officialRoster, count: officialRoster.length, type: 'official archived studio recording credits for the A1 stage period', identity_review_needed: [] },
  group_relation: 'Count one shared Team A A1 stage-season topic in 2006. It is separate from the later A2 and A3 repertoires, and separate from the existing Usami graduation/sendoff topic. Do not split songs, individual recording credits or nightly performances into more topics.',
  playability: 'research_only; no runtime moment, player choice, attendance, purchase, ticket odds, or member reaction has been implemented.',
  related_event_ids: ['akb-2006-usami-graduation-announcement-and-sendoff-plan'],
  scope_note: 'The archived 20-name list supports the stage recording-credit roster and stage-period window only. It does not establish all nightly casts, the 2006-03-31 as-run lineup, formal membership dates, or individual player awareness. 宇佐美友紀’s departure remains in its existing event and is not credited twice here.',
};

const memberLinks = owners.map(({ name, row, count, floor }) => ({
  id: `akb15-member-h892-team-a-a1-${row.member_id.slice('akb-person:'.length)}`,
  generation: row.generation ?? null, cohort: row.cohort_label, member_id: row.member_id, member_name_ja: name,
  event_date: '2005-12-08/2006-03-31', known_since: null, kind: 'shared_team_a_a1_stage_season_recording_credit_topic',
  topic_group: topicId, related_event_id: eventId,
  source_ids: ['AKB15-S01', 'AKB15-S02'], claim_ids: [claimId],
  verification_status: 'Exact canonical name appears in the official A1 stage recording credits; linked as shared stage-season work only, not individual finale attendance.',
  content_sensitivity: 'public_group_performance; no private inference or invented member dialogue',
  member_year_counted: true,
  research_target_tier: floor === 8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_priority_5_topics',
  playability: 'research_only; no runtime route or player choice added',
  date_precision: 'The official stage archive gives a 2005-12-08–2006-03-31 stage period; the dated 2006 annual link is to the stage season, not a claimed nightly appearance.',
  scope_note: `One shared A1 stage-season work topic. Existing 2006 topics before this link: ${count}/${floor}. No per-song or per-show duplication; the official recording roster is not the finale as-run lineup.`,
}));
memberEvents.push(...memberLinks);
const ownerCrosswalk = owners.map(({ name, row, count, floor }) => ({
  member_id: row.member_id, member_year_id: `${row.member_id}@2006`, year: 2006, name_ja: name,
  cohort_label: row.cohort_label, existing_topic_count: count, target_floor: floor, after_topic_count: count + 1,
  topic_id: topicId, event_family_id: eventId, source_ids: ['AKB15-S01', 'AKB15-S02'], claim_ids: [claimId],
  credit_basis: 'Exact official A1 recording credit within a stage period ending in 2006; shared stage-season crosswalk only, not individual finale as-run proof.',
}));
const crossings = ownerCrosswalk.filter((row) => row.existing_topic_count < row.target_floor && row.after_topic_count >= row.target_floor).length;
assert(crossings === 6, `Unexpected H892 floor crossings: ${crossings}`);

const rosterCrosswalk = officialRoster.map((name) => {
  const row = rowsByName.get(`${name}@2006`);
  const deficit = deficitByName.get(name);
  return {
    member_name_ja: name, member_year_record_exists: Boolean(row), below_floor_in_h865: Boolean(deficit),
    canonical_member_id: row?.member_id ?? recordingCast.member_ids[officialRoster.indexOf(name)] ?? null,
    owner_credit_added: owners.some((owner) => owner.name === name),
    note: owners.some((owner) => owner.name === name)
      ? 'Exact official recording credit; one shared A1 stage-season topic added because the existing 2006 row was below its target floor. Not a finale-night as-run claim.'
      : 'Retained in the official 20-name recording-credit roster; no new owner link because the 2006 row is already at its target floor or not part of the known underfloor intersection.',
  };
});
const crosswalk = {
  schema: 1, batch, created_at: '2026-11-30',
  status: 'research_only_official_stage_archive_credit_roster; no as_run or runtime verification',
  event_id: eventId, topic_id: topicId, event_family_count_added: 1, new_member_year_rows_added: 0,
  source_ids_added: [], claim_ids_added: [claimId],
  retrieval_limit: 'AKB15-S02 was directly reviewed on 2026-10-25; the official index result was checked again on 2026-11-30, while the canonical page returned 404. Use its 20 names only as studio recording credits.',
  source_attributed_roster: officialRoster, roster_crosswalk: rosterCrosswalk, owner_credits: ownerCrosswalk,
  baseline: { ...baseline, year_2006_priority_rows_below_floor: 8, year_2006_priority_gap_slots: 14 },
  expected_after: {
    rows: baseline.rows, rows_meeting_floor: baseline.rows_meeting_floor + crossings,
    rows_below_floor: baseline.rows_below_floor - crossings,
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots - crossings,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots - crossings,
    known_row_meeting_rate_percent: Number((((baseline.rows_meeting_floor + crossings) / baseline.rows) * 100).toFixed(1)),
    owner_topic_links_added: ownerCrosswalk.length, floor_crossings: crossings,
    year_2006_priority_rows_below_floor: 2, year_2006_priority_gap_slots: 8,
  },
  caveats: [
    'Official Chronicle confirms the finale date; the official archived list is a recording-credit roster, not a per-performance cast.',
    'No claim is made that all 20 recording credits performed on 2006-03-31 or that any player attended, purchased, watched or knew about the event.',
    'The existing 宇佐美友紀 graduation/sendoff topic is not counted again.',
    'A1 is one shared stage-season topic; later A2 and A3 repertoires remain distinct topic families.',
    'Known-row percentage is not overall member-year completion; the complete denominator remains unknown.',
  ],
};

const matrixRow = {
  id: batch, subject: 'Team A 1st Stage「PARTYが始まるよ」公演季終幕與官方收錄名單；補6個underfloor owner',
  year_range: '2005-12-08/2006-03-31', source_ids: ['AKB15-S01', 'AKB15-S02'], claim_ids: [claimId],
  runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  research_status: 'Official Chronicle confirms the 2006 finale date; the official stage archive lists the run period and 20 studio recording credits. Six exact canonical names intersect the 2006 H865 underfloor list. The roster is not an as-run finale cast.',
  acceptance_contract: 'Count one shared A1 stage-season family; add links only for the six exact underfloor canonical rows. Do not duplicate Usami’s departure topic, later A2/A3 work, or individual songs. Preserve the official archive retrieval limit and do not call recording credits a nightly lineup or runtime event.',
  evidence: [`${ms}/events.json#${eventId}`, `${ch}/member-year-owner-topic-crosswalk-h892.json`, analyzerFile],
  owner_assignments_added: ownerCrosswalk.length, owner_floor_crossings: crossings, event_families_added: 1,
};
matrix.rows.unshift(matrixRow);
matrix.date = '2026-11-30';
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.reference_study_only += 1;

const analyzerBefore = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
assert(analyzerBefore.includes("const h891Path = chronology + '/member-year-owner-topic-crosswalk-h891.json';") &&
  !analyzerBefore.includes("const h892Path = chronology + '/member-year-owner-topic-crosswalk-h892.json';"),
  'H865 H891 import point changed or H892 is already registered.');
let analyzerAfter = analyzerBefore.replace(
  "const h891Path = chronology + '/member-year-owner-topic-crosswalk-h891.json';\nconst h891 = fs.existsSync(path.join(root, h891Path)) ? read(h891Path) : null;",
  "const h891Path = chronology + '/member-year-owner-topic-crosswalk-h891.json';\nconst h891 = fs.existsSync(path.join(root, h891Path)) ? read(h891Path) : null;\nconst h892Path = chronology + '/member-year-owner-topic-crosswalk-h892.json';\nconst h892 = fs.existsSync(path.join(root, h892Path)) ? read(h892Path) : null;",
);
assert(analyzerAfter !== analyzerBefore, 'H865 H892 declaration patch failed.');
analyzerAfter = analyzerAfter.replace(
  'h890, h891].filter(Boolean)', 'h890, h891, h892].filter(Boolean)',
);
assert(analyzerAfter !== analyzerBefore && analyzerAfter.includes('h891, h892].filter(Boolean)'), 'H865 H892 aggregation patch failed.');

const report = `# H892｜Team A 1st Stage「PARTYが始まるよ」公演季共享題材補6個owner\n\n## 研究結論\n\nAKB48官方Chronicle將Team A 1st Stage千秋樂及宇佐美友紀離隊列為2006-03-31；官方Studio Recordings檔案列A1公演期為2005-12-08至2006-03-31，並列20名「収録メンバー」。本批以整段舞台公演季作一項共享團體工作，與後來的A2「会いたかった」、A3「誰かのために」分開。\n\n官方錄音名單與H865現有2006 underfloor列精確交集為佐藤由加理、小嶋陽菜、折井あゆみ、川崎希、渡邊志穂、平嶋夏海；六人各新增一個共享topic，全部達到5/5或8/8目標。宇佐美友紀已有離隊題材，不重覆計算。\n\n## 來源和可說範圍\n\n- AKB48官方Chronicle：直接重開的現行回顧年表將3月31日列為A1千秋樂及宇佐美友紀畢業日；[官方Chronicle](https://www.akb48.co.jp/about/chronicle/)。\n- AKB48官方Studio Recordings A1檔案：先前已直接檢閱；本次官方搜尋索引再次提供20名收錄名單與公演期間，但canonical頁面直接開啟回404。資料只當作官方錄音credit／公演季，不當成千秋樂實際出演名單；[官方A1檔案](https://www.akb48.co.jp/studio_recordings_collection/a1/index.php)。\n- 官方Chronicle對千秋樂日期的確認，不能推定每名錄音成員都在當晚出演；錄音credit亦不證明玩家當年看過、買過或到場。\n\n## H865去重\n\n基線為791/1,413已知人年列達floor（56.0%），minimum/preferred assignment gap為1,193/2,554；2006有8個underfloor列／14個最低槽。H892加6個成員—共享topic連結、6次floor crossing；預期為797/1,413（56.4%）、gap 1,187/2,548，2006剩2列／8槽。完整人年分母與整體完成率仍unknown。\n\n## 玩法界線\n\n本批是research-only參考資料，沒有接入moment、玩家選項、隱藏粉絲度、出席率或個人成員對玩家反應。未來玩法可以讓當年劇場附近的學生、工作者或遠方粉絲透過各自可接觸的渠道聽聞A1公演季終幕；不預設所有人入坑或親身在場。\n\n**矩陣／版本：**History 670 rows／668 checks；50 reference-only、27 code-wired-unverified、runtime verified 0。playable 186/1,757。active growth-0.123.0、moments v106、save schema 1未改。\n`;
const qa = `# H892 static acceptance｜Team A A1 stage-season roster\n\n- [x] Official current Chronicle directly opened and dates the 2006-03-31 Team A 1st Stage finale and 宇佐美友紀 departure.\n- [x] Official A1 Studio Recordings search result rechecked 2026-11-30; canonical page open returned 404. Its 20 names are classified only as recording credits.\n- [x] Crosswalk is limited to the exact six-name intersection with H865 2006 underfloor rows; each is one topic below floor.\n- [x] 宇佐美友紀’s existing graduation/sendoff topic is excluded from new owner assignments; A2/A3 and individual songs are separate.\n- [x] Static reconciliation adds one claim, one central event, six member-events, six owner links, one distinct group topic, and zero new member-year rows.\n- [x] Expected H865 update: 791→797/1,413 (56.0%→56.4%); minimum/preferred gap 1,193/2,554→1,187/2,548; 2006 gap 8 rows/14 slots→2 rows/8 slots.\n- [x] History matrix 670/668, reference-only 50, code-wired 27, runtime verified 0; playable matrix remains 186/1,757.\n- [x] No runtime, save, replay, build, compiler, browser, gameplay, or R15 test executed.\n- [ ] No as-run finale roster or runtime route has been verified.\n`;

const h892Progress = `# 最新進度｜H892（2026-11-30：2006 Team A A1共享舞台季補6個owner）\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\n- **基線：**承接H891，H865為791／1,413個已知人年列達floor（56.0%），minimum／preferred gap 1,193／2,554；2006 priority underfloor 8列／14槽。完整member-year分母及整體完成率unknown。\n- **本輪新增：**沿官方Team A A1 Stage期與「収録メンバー」名單新增1 claim、1個central event、6筆member-events／owner links、1個distinct stage-season topic；新增sources 0、新member-year rows 0。佐藤由加理、折井あゆみ、川崎希、渡邊志穂、平嶋夏海各4/5→5/5，小嶋陽菜7/8→8/8；6次floor crossing。\n- **實際核對：**官方Chronicle直接重開，確認2006-03-31為Team A 1st Stage千秋樂及宇佐美友紀離隊；官方A1檔案搜尋索引列公演期與20個錄音credit，canonical頁重開回404。只以20名收錄名單作舞台季共享credit，不當成千秋樂當晚as-run cast。H865重算797／1,413（56.4%）、gap1,187／2,548；2006 gap2列／8槽。\n- **去重／玩法界線：**宇佐美友紀已有離隊題材，不重覆給owner；A1與A2、A3不同演目分開。新增玩法、moments、存檔資料0。History matrix 670／668、50 reference-only、27 code-wired-unverified、runtime0；playable 186／1,757。Active growth-0.123.0／moments v106／schema1未改。\n- **未完成：**千秋樂完整出演名單未知；官方A1檔案本輪直連404，錄音名單以官方搜尋索引及先前直接檢視留存。完整member-year denominator與overall completion unknown。\n- **下一步：**延續1–7期及歷代神8 underfloor補聯，優先找另一個不重覆的同期團體／媒體工作家族；分開核實實際演出與官方歸檔名單。另需按既有使用者方向挑一條已核史實接入玩法，但在有版本凍結與授權內的專屬route批次前不把本研究稿稱為可玩。\n\n產物：[H892研究稿](docs/research/akb-2006-team-a-a1-stage-close-h892.md)、[靜態驗收](docs/qa/h892-team-a-a1-stage-close-static-acceptance.md)、[owner crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h892.json)、[H865重算](output/h892/h865-opportunity-scan.json)、[寫前manifest](output/h892/prewrite-2026-11-30/manifest.json)、[寫後manifest](output/h892/postwrite-2026-11-30/manifest.json)。\n\n---\n\n`;
const h892Task = `# H892｜Team A A1公演季官方錄音名單共享題材（reference-study-only）\n\n- [x] 直接重開官方Chronicle，確認2006-03-31 A1千秋樂及宇佐美友紀離隊。\n- [x] 重查官方A1錄音檔案：20名為錄音credit，canonical直連404已記錄；不可稱作千秋樂as-run cast。\n- [x] 與H865 2006 exact-name underfloor列比對，新增6條共享topic owner links；不重複計宇佐美友紀既有離隊題材。\n- [x] 新增1 claim／1 central event／6 member-events／1 distinct family；source新增0、member-year新增0、runtime新增0。\n- [x] H865 791→797／1,413（56.0%→56.4%）；minimum/preferred gap1,193／2,554→1,187／2,548；2006 gap8列／14槽→2列／8槽。\n- [x] History matrix 670／668，reference-only 50，code-wired 27，runtime0；playable維持186／1,757。\n- [x] 更新來源檢索狀態、進度、README、handoffs、研究稿、靜態QA及SHA manifests；未改runtime/save/replay。\n- [ ] 續找早期underfloor的不同同期群體／媒體題材；另選一條史實來源已齊的玩家route獨立接入並依凍結線處理。\n\n---\n\n`;
const h892Handoff = `# 最新交接｜H892（2026-11-30；reference-study-only，official recording-credit roster）\n\n- **Event／topic：**${eventId}／${topicId}；Team A A1「PARTYが始まるよ」舞台期2005-12-08至2006-03-31，官方年表列3/31千秋樂。\n- **Owner links：**6名2006 underfloor exact names：佐藤由加理、折井あゆみ、川崎希、渡邊志穂、平嶋夏海（4/5→5/5）、小嶋陽菜（7/8→8/8）。六人全跨floor；新增owner links/member-events6、新member-year0。宇佐美友紀已有畢業題材，刻意不重算。\n- **Source caveat：**AKB15-S01官方Chronicle本輪直開；AKB15-S02官方A1 studio archive曾於2026-10-25直接檢閱，本輪官方索引仍顯20名「収録メンバー」，canonical page直開404。錄音credit不是3/31 as-run cast，也不是完整在籍名冊。\n- **H865：**791→797／1,413 known rows達floor（56.0%→56.4%）；gap1,193／2,554→1,187／2,548；2006 8 rows／14 slots→2／8。完整人年分母與全局完成率unknown。\n- **矩陣／runtime：**History670／668，reference-only50，code-wired27，runtime verified0；playable186／1,757。growth-0.123.0／moments v106／schema1 unchanged；無runtime內容。\n- **產物：**研究${reportFile}、QA${qaFile}、crosswalk${crosswalkFile}、H865${scanFile}、prewrite${out}/prewrite-2026-11-30/manifest.json、postwrite${out}/postwrite-2026-11-30/manifest.json。\n- **下一步：**找另一個不同、不重複的早期group-work來源；並延續已核史實route需求，另開凍結版本的玩法批次，不把本研究題材標為可玩。\n\n---\n\n`;

const debugHandoff = `# DEBUG／驗收交接｜H892\n\n- 唯一執行的本地資料重算：node scripts/reconcile-h892-team-a-a1-stage-close.mjs --write；唯讀重跑：node scripts/reconcile-h892-team-a-a1-stage-close.mjs。\n- 腳本內部以 H865 analyzer 驗證前置baseline、六名精確owner交集、無重覆topic、六次floor crossing及預期after count；並建立寫前／寫後SHA-256及bytes manifest。\n- 官方Chronicle直接頁可讀；Studio Recordings官方A1頁搜尋索引有20個錄音credit，canonical direct open 404。不得由credits推成每場cast或3/31出演。\n- 未執行R15 validator、compiler/build/tests/browser/gameplay/save/load/replay。H892仍非runtime acceptance。\n- Runtime不變：growth-0.123.0、moments v106、save schema 1；無migration或舊存檔風險新增。\n\n---\n\n`;

const prewritePath = path.join(root, prewriteDir);
fs.mkdirSync(prewritePath, { recursive: true });
for (const file of backupFiles) {
  const target = path.join(prewritePath, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(root, file), target);
}
write(`${prewriteDir}/manifest.json`, {
  batch, created_at: '2026-11-30', files: backupFiles.map((file) => ({
    path: file, bytes: fs.statSync(path.join(prewritePath, file)).size, sha256: sha(path.join(prewriteDir, file)),
  })),
});

const archiveSource = sourceById.get('AKB15-S02');
archiveSource.claims = [...new Set([...(archiveSource.claims || []), claimId])];
archiveSource.last_retrieval_attempt_at = '2026-11-30';
archiveSource.current_retrieval_status = 'Official A1 archive search result rechecked 2026-11-30 and displays the stage period plus 20 recording names; canonical desktop page direct open returned 404. The prior direct review on 2026-10-25 remains in provenance. This is not an as-run cast list.';
archiveSource.retrieval_history = [...(archiveSource.retrieval_history || []), {
  date: '2026-11-30', method: 'web search excerpt plus direct canonical open attempt',
  result: 'Official indexed result displayed 20 recording credits and the stage period; canonical page returned 404.',
}];
claims.push(claim);
events.push(event);
write(sourceFile, sources); write(claimFile, claims); write(eventFile, events); write(memberEventFile, memberEvents);
write(crosswalkFile, crosswalk); write(matrixFile, matrix);
budget.as_of = '2026-11-30';
budget.latest_2006_team_a_a1_stage_close_h892 = {
  id: batch, status: 'research_only_official_archive_roster_with_current_direct_open_404', year: 2006,
  new_sources: 0, new_claims: 1, new_central_events: 1, new_member_events: memberLinks.length,
  new_member_year_rows: 0, new_distinct_event_families: 1, owner_links_added: ownerCrosswalk.length, floor_crossings: crossings,
  baseline_known_rows_meeting_floor: `${baseline.rows_meeting_floor}/${baseline.rows}`,
  updated_known_rows_meeting_floor: `${baseline.rows_meeting_floor + crossings}/${baseline.rows}`,
  baseline_gap_slots: { minimum: baseline.minimum_assignment_gap_slots, preferred: baseline.preferred_assignment_gap_slots },
  updated_gap_slots: { minimum: baseline.minimum_assignment_gap_slots - crossings, preferred: baseline.preferred_assignment_gap_slots - crossings },
  denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'The official 20-name archive list is recording credits for the A1 stage period, not the 2006-03-31 as-run finale cast. The existing Usami departure topic is not counted again.',
};
budget.acceptance.push({ id: 'H642-H892', criterion: 'Use an official stage archive roster only as a shared stage-period recording-credit crosswalk; deduplicate existing departure topics and keep nightly cast unknown.', evidence: 'H892; AKB15-S01/S02; C2408; H865 scan', research_verified: true, runtime_verified: false });
write(budgetFile, budget);
fs.writeFileSync(path.join(root, analyzerFile), analyzerAfter, 'utf8');
write(reportFile, report); write(qaFile, qa);
for (const [file, prefix] of [[readmeFile, h892Progress], [progressFile, h892Progress], [tasksFile, h892Task], [handoffFile, h892Handoff], [debugFile, debugHandoff]]) {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  writeText(file, current.startsWith(prefix) ? current : `${prefix}${current}`);
}

const afterScan = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
write(scanFile, afterScan);
assert(afterScan.baseline.rows_meeting_floor === 797 && afterScan.baseline.minimum_assignment_gap_slots === 1187 &&
  afterScan.baseline.preferred_assignment_gap_slots === 2548 && afterScan.priority_deficits_by_year['2006'].rows === 2 &&
  afterScan.priority_deficits_by_year['2006'].gap_slots === 8, `Unexpected postwrite H865 result: ${JSON.stringify(afterScan.baseline)}`);

const postwriteFiles = [sourceFile, claimFile, eventFile, memberEventFile, crosswalkFile, analyzerFile, matrixFile, budgetFile,
  reportFile, qaFile, scanFile, readmeFile, progressFile, tasksFile, handoffFile, debugFile];
fs.mkdirSync(path.join(root, postwriteDir), { recursive: true });
write(`${postwriteDir}/manifest.json`, {
  batch, created_at: '2026-11-30', files: postwriteFiles.map((file) => ({
    path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
  })),
});
console.log(JSON.stringify({
  batch, sources_added: 0, claims_added: 1, events_added: 1, member_events_added: memberLinks.length,
  owner_links_added: ownerCrosswalk.length, floor_crossings: crossings,
  baseline, after: afterScan.baseline, year_2006_after: afterScan.priority_deficits_by_year['2006'],
  prewrite_files: backupFiles.length, postwrite_files: postwriteFiles.length, runtime_verified: false,
}, null, 2));

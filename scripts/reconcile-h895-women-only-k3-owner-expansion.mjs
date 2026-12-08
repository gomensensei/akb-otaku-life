import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const ms = 'data/research/2026-10-25-akb-milestones';
const ch = 'data/research/2026-10-25-member-chronology';
const out = 'output/h895';
const batch = 'H895';
const eventId = 'akb-women-only-theater-performance-2007-06-03';
const topicId = '2007_first_women_only_theater_chocolove_performance';
const claimId = 'AKB15-C2410';
const sourceId = 'AKB15-S2413';
const sourceUrl = 'https://www.scramble-egg.com/artist/event07/akb48_19.htm';
const ownerSpecs = [
  { name: '今井優', id: 'akb-person:696e6351652c', count: 2 },
  { name: '高田彩奈', id: 'akb-person:cbd034da0b0a', count: 2 },
];
const writeMode = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = `${target}.h895-tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temporary, target);
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');

const sourceFile = `${ms}/sources.json`;
const claimFile = `${ms}/claims.json`;
const eventFile = `${ms}/events.json`;
const memberEventFile = `${ms}/member-events.json`;
const coverageFile = `${ch}/member-year-coverage.json`;
const crosswalkFile = `${ch}/member-year-owner-topic-crosswalk-h895.json`;
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const matrixFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const sourceInventoryFile = 'SOURCE_INVENTORY.md';
const reportFile = 'docs/research/akb-2007-first-women-only-k3-performance-owner-expansion-h895.md';
const qaFile = 'docs/qa/h895-women-only-k3-owner-expansion-static-acceptance.md';
const scanFile = `${out}/h865-opportunity-scan.json`;
const scriptFile = 'scripts/reconcile-h895-women-only-k3-owner-expansion.mjs';
const prewriteDir = `${out}/prewrite-2026-11-30`;
const postwriteDir = `${out}/postwrite-2026-11-30`;

if (fs.existsSync(crosswalkFile) && !writeMode) {
  const saved = read(crosswalkFile);
  const matrix = read(matrixFile);
  const memberEvents = read(memberEventFile);
  const sources = read(sourceFile);
  const claims = read(claimFile);
  const events = read(eventFile);
  const event = events.find((row) => row.id === eventId);
  const links = memberEvents.filter((row) => row.topic_group === topicId && row.related_event_id === eventId &&
    ownerSpecs.some((owner) => owner.id === row.member_id));
  assert(saved.batch === batch && saved.owner_credits?.length === 2 && links.length === 2 &&
    ownerSpecs.every((owner) => links.filter((row) => row.member_id === owner.id).length === 1) &&
    sources.filter((row) => row.id === sourceId).length === 1 && claims.filter((row) => row.id === claimId).length === 1 &&
    event?.source_ids.filter((id) => id === sourceId).length === 1 && event?.claim_ids.filter((id) => id === claimId).length === 1 &&
    matrix.rows.filter((row) => row.id === batch).length === 1 && matrix.counts.rows === 673 &&
    matrix.counts.checks === 671 && matrix.counts.reference_study_only === 53,
  'H895 partial or duplicate state detected; inspect ledgers before continuing.');
  const after = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
  assert(after.baseline.rows_meeting_floor === 797 && after.baseline.minimum_assignment_gap_slots === 1165 &&
    after.baseline.preferred_assignment_gap_slots === 2526 && after.priority_deficits_by_year['2007']?.gap_slots === 73,
  `H895 read-only H865 mismatch: ${JSON.stringify(after.baseline)}`);
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', owner_links: links.length,
    no_rewrite: true, baseline: after.baseline, year_2007: after.priority_deficits_by_year['2007'] }, null, 2));
  process.exit(0);
}
assert(writeMode && !fs.existsSync(crosswalkFile), 'Refusing to mutate without --write or over an existing H895 crosswalk.');
assert(!fs.existsSync(path.join(root, out)), 'H895 output path already exists; inspect it before any write.');

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const matrix = read(matrixFile);
const budget = read(budgetFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const event = events.find((row) => row.id === eventId);
assert(event && event.event_date === '2007-06-03' && event.source_ids.includes('AKB15-S01') &&
  event.claim_ids.includes('AKB15-C2249'), 'Expected the already-registered June 3 women-only / Chocolove event.');
assert(!sourceById.has(sourceId) && !claimById.has(claimId) && !matrix.rows.some((row) => row.id === batch),
  'An H895 source, claim, or matrix row already exists; inspect before writing.');
assert(matrix.counts.rows === 672 && matrix.counts.checks === 670 && matrix.counts.reference_study_only === 52,
  `H894 history-matrix baseline changed: ${JSON.stringify(matrix.counts)}`);
assert(memberEvents.filter((row) => row.topic_group === topicId && ownerSpecs.some((owner) => owner.id === row.member_id)).length === 0,
  'One of the two proposed H895 owners is already linked to this topic; inspect before writing.');
assert(!event.source_ids.includes(sourceId) && !event.claim_ids.includes(claimId) &&
  ownerSpecs.every((owner) => !event.member_ids.includes(owner.id) && !event.member_names_ja.includes(owner.name)),
  'Existing event already contains some H895 references; inspect before writing.');

const before = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
assert(before.baseline.rows === 1413 && before.baseline.rows_meeting_floor === 797 &&
  before.baseline.minimum_assignment_gap_slots === 1167 && before.baseline.preferred_assignment_gap_slots === 2528,
`Unexpected H894 H865 baseline: ${JSON.stringify(before.baseline)}`);
assert(before.priority_deficits_by_year['2007']?.rows === 22 && before.priority_deficits_by_year['2007']?.gap_slots === 75 &&
  before.priority_deficits_by_year['2007'].names.includes('今井優:2/5') && before.priority_deficits_by_year['2007'].names.includes('高田彩奈:2/5'),
'Unexpected 2007 H865 underfloor owners.');
const owners = ownerSpecs.map((owner) => {
  const row = coverage.member_years.find((item) => item.member_id === owner.id && item.name_ja === owner.name && item.year === 2007);
  assert(row && !row.counted_topic_ids?.includes(topicId), `Missing or duplicate 2007 row/topic for ${owner.name}.`);
  assert(before.priority_deficits_by_year['2007'].names.includes(`${owner.name}:${owner.count}/5`),
    `${owner.name} is not at the expected H865 annual floor before H895.`);
  return { ...owner, row };
});
assert(owners.length === 2 && new Set(owners.map((owner) => owner.id)).size === 2, 'H895 should contain exactly two unique named owners.');

const prewriteFiles = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzerFile, matrixFile, budgetFile,
  sourceInventoryFile, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', scriptFile];
fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
for (const file of prewriteFiles) {
  const target = path.join(root, prewriteDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(root, file), target);
}
write(`${prewriteDir}/manifest.json`, { batch, created_at: '2026-11-30', files: prewriteFiles.map((file) => ({
  path: file, bytes: fs.statSync(path.join(root, prewriteDir, file)).size, sha256: sha(path.join(prewriteDir, file)),
})) });

const source = {
  id: sourceId,
  title: 'スクランブルエッグ：2007-06-03 Team K女性限定公演「脳内パラダイス」取材記事（検索索引摘錄）',
  url: sourceUrl,
  published_at: null,
  publication_date_status: 'The indexed article excerpt displays Last Updated 2007-06-07; original publication date and first public availability are unknown.',
  retrieved_at: '2026-11-30',
  source_level: 'B_contemporaneous_idol_media_report_search_excerpt_direct_open_failed',
  observed_via: 'A web search returned a substantial excerpt of the contemporaneous report. It identifies the 2007-06-03 AKB48 Theater Team K women-only「脳内パラダイス」performance and names 今井優 on drums and 高田彩奈 on acoustic guitar in「友よ」. Direct page opening on 2026-11-30 returned cache miss. Retain the search-excerpt retrieval status; it does not name the complete as-run Team K cast or establish individual audience outcomes.',
  content_sensitivity: 'public_team_performance_and_named_stage_roles; no private inference',
  rights_status: 'metadata_and_factual_paraphrase_only',
  claims: [claimId],
};
const claim = {
  id: claimId,
  claim: 'AKB48官方Chronicle列出2007-06-03首次女性限定公演及演後ハイタッチ；同期スクランブルエッグ報導索引摘錄把當日記作Team K「脳内パラダイス」女性限定公演，並在開場曲「友よ」點名今井優打鼓、 高田彩奈彈木結他。該報導顯示最後更新為2007-06-07，但首次公開日未知；本批只採納摘錄明確點名的兩個舞台工作角色，不推定全Team K出演名單、玩家入場或觀眾反應。',
  source_ids: ['AKB15-S01', sourceId],
  event_date: '2007-06-03', known_since: null, valid_from: '2007-06-03', valid_to: '2007-06-03',
  date_precision: 'The official chronology dates the first women-only performance to 2007-06-03; the media article excerpt names the two instrumental roles for the same date. The article’s first-publication time is unknown.',
  verification_status: 'official_retrospective_event_date_plus_contemporaneous_media_search_excerpt_named_stage_roles; direct_media_page_open_failed_cache_miss',
  claim_type: 'AKB48_2007_WOMEN_ONLY_K3_PERFORMANCE_AND_Imai_Takada_STAGE_ROLES',
  module: 'GROUP_STAGE_WORK_ACCESS_AND_MEMBER_YEAR_CREDIT',
  sensitivity: 'public_group_performance; no player eligibility, attendance, member response or audience-wide reaction inferred',
  rights_status: 'metadata_and_factual_paraphrase_only',
  content_review_status: 'Research-only. Preserve the source-excerpt limit, count one shared performance topic for the two explicitly named K3 participants, and do not infer the complete Team K cast.',
};

const links = owners.map((owner) => ({
  id: `akb15-member-h895-k3-women-only-${owner.id.slice('akb-person:'.length)}`,
  generation: owner.row.generation ?? 2,
  cohort: owner.row.cohort_label,
  member_id: owner.id,
  member_name_ja: owner.name,
  event_date: '2007-06-03',
  announcement_date: null,
  known_since: null,
  kind: 'shared_team_k3_women_only_performance_named_instrument_role',
  topic_group: topicId,
  related_event_id: eventId,
  source_ids: claim.source_ids,
  claim_ids: [claimId],
  verification_status: `The official chronology dates the first women-only performance; a contemporaneous media search excerpt names ${owner.name} in a stage role. The article page could not be opened directly this turn; no full Team K lineup or player attendance is inferred.`,
  content_sensitivity: 'public_stage_work; no private inference or player attendance',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_priority_5_topics',
  playability: 'research_only; existing event route remains runtime-code-wired-unverified and no runtime change is made',
  date_precision: 'The group performance date is 2007-06-03; the indexed source displays a 2007-06-07 last-updated date, while original publication time is unknown.',
  scope_note: `One shared group topic for the explicitly named stage role of ${owner.name}. H865 before H895: ${owner.count}/5. The source excerpt does not provide a full as-run lineup, audience rule details beyond the women-only label, or any individual viewer outcome.`,
}));
const ownerCredits = owners.map((owner) => ({
  member_id: owner.id,
  member_year_id: `${owner.id}@2007`,
  year: 2007,
  name_ja: owner.name,
  cohort_label: owner.row.cohort_label,
  existing_topic_count: owner.count,
  target_floor: 5,
  after_topic_count: owner.count + 1,
  topic_id: topicId,
  event_family_id: eventId,
  source_ids: claim.source_ids,
  claim_ids: [claimId],
  credit_basis: 'Contemporaneous report excerpt names the participant’s role in the June 3 Team K K3 performance; official retrospective chronology confirms the event date. This is one shared group topic, not two distinct personal events.',
}));
const floorCrossings = ownerCredits.filter((row) => row.existing_topic_count < row.target_floor && row.after_topic_count >= row.target_floor).length;
assert(floorCrossings === 0, `Unexpected H895 floor crossing count: ${floorCrossings}`);

sources.push(source);
claims.push(claim);
memberEvents.push(...links);
event.source_ids = [...new Set([...event.source_ids, sourceId])];
event.claim_ids = [...new Set([...event.claim_ids, claimId])];
for (const owner of owners) {
  if (!event.member_ids.includes(owner.id)) event.member_ids.push(owner.id);
  if (!event.member_names_ja.includes(owner.name)) event.member_names_ja.push(owner.name);
}
event.verification_status = `${event.verification_status} H895 adds only two further source-attributed K3 stage roles from a contemporaneous search excerpt: 今井優 on drums and 高田彩奈 on acoustic guitar in「友よ」; the complete Team K cast remains unknown.`;
event.scope_note = 'One shared June 3 group event. BARKS identifies the three Chocolove performers during the second encore; the contemporaneous Scramble Egg search excerpt separately names 今井優 and 高田彩奈 in the opening band. This is five named participants across reported segments, not a complete Team K stage roster. Preserve the excerpt retrieval limit and the approximate crowd wording in BARKS; no player attendance, full cast or universal audience reaction is inferred.';

const ownerCrosswalk = {
  schema: 1, batch, created_at: '2026-11-30', status: 'research_only_existing_event_two_owner_expansion_with_search_excerpt_limit',
  event_id: eventId,
  topic_id: topicId,
  event_family_count_added: 0,
  new_member_year_rows_added: 0,
  source_ids_added: [sourceId],
  claim_ids_added: [claimId],
  owner_credits: ownerCredits,
  baseline: {
    rows: before.baseline.rows, rows_meeting_floor: before.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: before.baseline.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: before.baseline.preferred_assignment_gap_slots,
    year_2007: before.priority_deficits_by_year['2007'],
  },
  expected_after: {
    rows: 1413, rows_meeting_floor: 797, known_row_meeting_rate_percent: 56.4,
    minimum_assignment_gap_slots: 1165, preferred_assignment_gap_slots: 2526,
    year_2007: { rows: 22, gap_slots: 73, owners: ['今井優:3/5', '高田彩奈:3/5'] },
    owner_links_added: 2, distinct_event_families_added: 0, floor_crossings: 0,
  },
  caveats: [
    'This extends the already-registered 2007-06-03 event akb-women-only-theater-performance-2007-06-03; it adds no duplicate central event or event family.',
    'AKB official chronology confirms the event date and post-show high-touch, but does not name the complete stage cast.',
    'The contemporaneous Scramble Egg source was available only as a substantial search-index excerpt during this batch; direct open returned cache miss. It explicitly names Imai and Takada in the opening-band roles.',
    'Only 今井優 and 高田彩奈 are added from the excerpt; no full Team K as-run roster, player eligibility, attendance, or personal audience reaction is inferred.',
    'The one shared topic reduces annual assignment gaps by two but crosses no 1–7期 floor. Full member-year denominator and overall completion remain unknown.',
  ],
};

const matrixRow = {
  id: batch,
  subject: '既有2007-06-03 Team K女性限定公演：以同期報導摘錄補今井優、 高田彩奈兩個明示舞台職務',
  year_range: '2007-06-03',
  source_ids: claim.source_ids,
  claim_ids: [claimId],
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  research_status: 'Existing event; official chronology confirms date and high-touch, contemporaneous media search excerpt names two K3 musician roles; source page direct open failed.',
  acceptance_contract: 'Extend the existing central event only. Add one shared topic to the two explicitly named underfloor members; preserve the excerpt limit and do not infer the full Team K cast or player attendance.',
  evidence: [crosswalkFile, `${eventFile}#${eventId}`, analyzerFile],
  owner_assignments_added: 2,
  owner_floor_crossings: 0,
  event_families_added: 0,
};
matrix.rows.unshift(matrixRow);
matrix.date = '2026-11-30';
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.reference_study_only++;
budget.as_of = '2026-11-30';
budget.latest_2007_women_only_k3_owner_expansion_h895 = {
  id: batch, status: 'research_only_existing_event_two_owner_expansion', year: 2007,
  new_sources: 1, new_claims: 1, new_central_events: 0, updated_central_events: 1,
  new_member_events: 2, new_member_year_rows: 0, new_distinct_event_families: 0,
  owner_links_added: 2, floor_crossings: 0,
  baseline_known_rows_meeting_floor: '797/1413', updated_known_rows_meeting_floor: '797/1413',
  baseline_gap_slots: { minimum: 1167, preferred: 2528 }, updated_gap_slots: { minimum: 1165, preferred: 2526 },
  year_2007_gap_slots: { before: 75, after: 73 }, denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'Reuses existing event akb-women-only-theater-performance-2007-06-03; only the two people explicitly named in the contemporaneous article excerpt are credited.',
};
budget.acceptance.push({
  id: batch,
  criterion: 'Do not duplicate the June 3 women-only central event; add only Imai and Takada from the indexed contemporaneous K3 opening-band roles.',
  evidence: 'H895; AKB15-S01/S2413; AKB15-C2410; event akb-women-only-theater-performance-2007-06-03; H865 scan',
  research_verified: true,
  runtime_verified: false,
});

const analyzerBefore = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
assert(analyzerBefore.includes("const h894Path = chronology + '/member-year-owner-topic-crosswalk-h894.json';") &&
  !analyzerBefore.includes("const h895Path = chronology + '/member-year-owner-topic-crosswalk-h895.json';"),
  'H865 H894 import point changed or H895 is already registered.');
let analyzerAfter = analyzerBefore.replace(
  "const h894Path = chronology + '/member-year-owner-topic-crosswalk-h894.json';\nconst h894 = fs.existsSync(path.join(root, h894Path)) ? read(h894Path) : null;",
  "const h894Path = chronology + '/member-year-owner-topic-crosswalk-h894.json';\nconst h894 = fs.existsSync(path.join(root, h894Path)) ? read(h894Path) : null;\nconst h895Path = chronology + '/member-year-owner-topic-crosswalk-h895.json';\nconst h895 = fs.existsSync(path.join(root, h895Path)) ? read(h895Path) : null;",
);
assert(analyzerAfter !== analyzerBefore, 'H865 H895 import declaration patch failed.');
analyzerAfter = analyzerAfter.replace('h891, h892, h893, h894].filter(Boolean)', 'h891, h892, h893, h894, h895].filter(Boolean)');
assert(analyzerAfter.includes('h891, h892, h893, h894, h895].filter(Boolean)'), 'H865 H895 aggregation patch failed.');

const report = `# H895｜2007首次女性限定Team K公演：補今井優、高田彩奈兩個K3舞台職務

此批**沿用既有**2007-06-03「Team K女性限定公演／Chocolove宣傳」中央事件，不另造一個同日事件。AKB48官方Chronicle記錄該日為首次女性限定公演，散場後有ハイタッチ，並表示此後會定期舉行。同期スクランブルエッグ報導的搜尋索引摘錄記錄當日「脳内パラダイス」公演，在開場曲「友よ」點名今井優打鼓、高田彩奈彈木結他。原頁本輪直接開啟回cache miss，因此把來源保留為「同期報導搜尋摘錄」，不提升成完整文章檢閱。

**成員歸屬與去重：**現有事件已含由BARKS報導的Chocolove三名演出者。本輪只增加報導摘錄明確點名的今井優與高田彩奈；不把兩人寫成整場完整演出名單，不推定任何玩家成功申請、符合詳細資格或入場。兩人都是2007年有效在籍年度，H865各2/5→3/5；同一個共享事件topic只算一次/人。

**基線 → 本輪新增 → 實際驗證：**H894後H865為797／1,413已知人年列達floor（56.4%），minimum/preferred gap1,167／2,528；2007為22列／75槽。新增1 source、1 claim、0 central events（更新既有事件）、2 member-events／owner links、0人年列、0新event family、0 floor crossings。寫後仍797／1,413（56.4%），gap1,165／2,526；2007 gap75→73，兩人均3/5。完整人年分母與整體完成率仍unknown。

**玩法與runtime：**此題材可支援女性限定場次的申請截止、行程、落選後官方咖啡螢幕替代及散場後資訊回響；申請名額、費用、玩家身份規則及個別結果不能由本輪推算。本輪只補研究資料；既有event route仍屬code-wired-unverified，未改runtime、存檔或事件觸發，未做實玩驗收。
`;
const qa = `# H895 static acceptance｜existing women-only Team K event owner expansion

- [x] Reused existing central event ${eventId}; new central event 0 and new distinct event family 0.
- [x] Official AKB chronology supports 2007-06-03 first women-only performance and post-show high-touch; it does not name the Team K lineup.
- [x] Contemporaneous Scramble Egg excerpt displays 2007-06-07 last-updated and names 今井優 on drums and 高田彩奈 on acoustic guitar for「友よ」; direct page open returned cache miss, so retrieval remains excerpt-only.
- [x] Exact H865 2007 underfloor intersection is the two named members, both 2/5; no one else was inferred from the full Team K roster.
- [x] Added 1 source, 1 claim, 2 member-event owner links; 0 member-year rows and 0 floor crossings.
- [x] H865 797/1,413 remains 56.4%; global gaps 1,167/2,528→1,165/2,526; 2007 gap 75→73; both members become 3/5.
- [x] Matrix after H895: 673 rows / 671 checks, 53 reference-study-only, 27 code-wired-unverified, runtime-verified 0; playable remains 186/1,757.
- [x] No compiler/build/tests/browser/gameplay/save-load/replay/R15 validation run; no runtime or save change.
- [ ] Full member-year denominator and overall completion percentage remain unknown; direct source page and full as-run cast remain unavailable.
`;
const heading = `# 最新進度｜H895（2026-11-30：既有女性限定Team K公演補2名K3工作者）\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n- **基線：**H894後H865為797／1,413已知人年列達floor（56.4%），minimum／preferred gap1,167／2,528；2007年22列／75槽。完整分母及整體完成率unknown。\n- **本輪新增：**沿用2007-06-03既有中央事件，新增1 source、1 claim、2 member-events／owner links；central event0、member-year rows0、新event family0。\n- **實際驗證：**官方Chronicle確認該日首次女性限定公演及演後high-touch、往後定期舉行；同期スクランブルエッグ搜尋索引文章摘錄（顯示last updated 2007-06-07，直接頁面cache miss）點名今井優在「友よ」打鼓、高田彩奈彈木結他。只加這兩位，沒有推定全隊as-run名單。\n- **H865：**797／1,413仍56.4%；global gap1,167／2,528→1,165／2,526；2007 gap75→73；今井優2/5→3/5、高田彩奈2/5→3/5；floor crossings0。\n- **矩陣／runtime：**History673／671、reference-only53、code-wired-unverified27、runtime0；playable186／1,757。既有route仍未實玩，無runtime／save change。\n- **下一步：**繼續從H865 2007／2008及1–7期、歷代神8 underfloor列找同年度不同而且未入帳的高價值團體工作；先看具名來源與去重，不把整個公演季拆成多個同題材。\n\n產物：[H895研究稿](docs/research/akb-2007-first-women-only-k3-performance-owner-expansion-h895.md)、[靜態驗收](docs/qa/h895-women-only-k3-owner-expansion-static-acceptance.md)、[owner crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h895.json)、[H865重算](output/h895/h865-opportunity-scan.json)、[prewrite](output/h895/prewrite-2026-11-30/manifest.json)、[postwrite](output/h895/postwrite-2026-11-30/manifest.json)。\n\n---\n\n`;
const task = `# H895｜女性限定Team K K3公演補今井優、高田彩奈owner（research-only）\n\n- [x] 重用2007-06-03既有中央事件，不另造重複event或family。\n- [x] 對照AKB官方Chronicle與同期Scramble Egg搜尋索引摘錄，保留原頁cache miss限制。\n- [x] 只新增兩個明確點名的舞台角色owner；不外推完整出演陣容。\n- [x] 新增1 source／1 claim／2 member-events及owner links；0 central events／0 member-years／0 family／0 floor crossing。\n- [x] H865 global gap1,167/2,528→1,165/2,526；2007 gap75→73；兩人2/5→3/5。\n- [x] 更新H865 analyzer、source/event/claim ledgers、matrix、budget、progress、handoffs及SHA manifests。\n- [ ] 繼續找不同、具名、來源足夠的1–7期／歷代神8 underfloor group-work題材。\n\n---\n\n`;
const handoff = `# 最新交接｜H895（2026-11-30；既有2007女性限定Team K事件owner擴充）\n\n- **Event/topic：**${eventId}／${topicId}；reuse existing event, no new central event or family.\n- **Owners：**今井優、 高田彩奈；兩者2007 H865由2/5→3/5；2 links、0 floor crossing。\n- **Evidence：**官方chronicle S01 confirms the date/first women-only/high-touch; new S2413 is a contemporary Scramble Egg search excerpt (Last Updated 2007-06-07; direct open cache miss) naming Imai on drums and Takada on acoustic guitar in「友よ」. No complete Team K cast asserted.\n- **H865:** 797/1,413 remains 56.4%; global gaps 1,167/2,528→1,165/2,526; 2007 gap75→73. Full denominator unknown.\n- **Artifacts:** ${reportFile}; ${qaFile}; ${crosswalkFile}; ${scanFile}; pre/post manifests under ${out}/.\n- **Runtime:** growth-0.123.0／moments v106／schema1 unchanged; playable186/1,757; existing route code-wired-unverified, not played.\n- **Next:** source-bound owner batch for another distinct underfloor group-work item; do not split the same stage season into repeated topics.\n\n---\n\n`;
const debug = `# DEBUG／驗收交接｜H895\n\n- Write once: node scripts/reconcile-h895-women-only-k3-owner-expansion.mjs --write; read-only verify: node scripts/reconcile-h895-women-only-k3-owner-expansion.mjs. Do not rerun --write after apply.\n- Reconciler checks existing event reuse, no duplicate source/claim/topic, two exact underfloor owners, expected H865 after-state, and one link per person.\n- Research-only; no R15 validator, compiler/build/tests/browser/gameplay/save-load/replay.\n- Runtime, save schema, replay and playable matrix unchanged.\n\n---\n\n`;
const inventory = `# H895｜2007 Team K女性限定K3公演補兩名具名參演者來源（2026-11-30）\n\n- **AKB15-S2413／C2410**：[スクランブルエッグ同期報導](https://www.scramble-egg.com/artist/event07/akb48_19.htm) 搜尋索引摘錄顯示last updated 2007-06-07，原刊日期unknown；其內容將2007-06-03寫為Team K「脳内パラダイス」女性限定公演，點名「友よ」的今井優（鼓）與高田彩奈（木結他）。本輪直接頁面cache miss，只按索引摘錄入帳，不宣稱讀完整文。\n- 既有AKB官方Chronicle AKB15-S01記錄6月3日首次女性限定公演、演後high-touch及之後定期舉辦；官方不提供完整K3當晚姓名名單。沿用既有事件${eventId}與topic ${topicId}，H895只擴充兩筆owner。\n- 不將BARKS提到的「約300位女性粉絲」當成已稽核數字；不推定玩家性別資格、觀演成功或普遍粉絲反應。見[H895研究稿](docs/research/akb-2007-first-women-only-k3-performance-owner-expansion-h895.md)。\n\n---\n\n`;

const files = [sourceFile, claimFile, eventFile, memberEventFile, crosswalkFile, analyzerFile, matrixFile, budgetFile,
  sourceInventoryFile, reportFile, qaFile, scanFile, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', scriptFile];
write(sourceFile, sources);
write(claimFile, claims);
write(eventFile, events);
write(memberEventFile, memberEvents);
write(crosswalkFile, ownerCrosswalk);
write(matrixFile, matrix);
write(budgetFile, budget);
writeText(analyzerFile, analyzerAfter);
write(reportFile, report);
write(qaFile, qa);
write(scanFile, JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' })));
for (const [file, prefix] of [['README.md', heading], ['PROGRESS.md', heading], ['TASKS.md', task], ['CODEX_HANDOFF.md', handoff],
  ['DEBUG_HANDOFF.md', debug], [sourceInventoryFile, inventory]]) {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  assert(!current.startsWith(prefix), `H895 prefix already present in ${file}; inspect partial state.`);
  writeText(file, `${prefix}${current}`);
}

const after = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
assert(after.baseline.rows === 1413 && after.baseline.rows_meeting_floor === 797 &&
  after.baseline.minimum_assignment_gap_slots === 1165 && after.baseline.preferred_assignment_gap_slots === 2526 &&
  after.priority_deficits_by_year['2007']?.rows === 22 && after.priority_deficits_by_year['2007']?.gap_slots === 73 &&
  after.priority_deficits_by_year['2007'].names.includes('今井優:3/5') && after.priority_deficits_by_year['2007'].names.includes('高田彩奈:3/5'),
`Unexpected H895 H865 after-state: ${JSON.stringify(after.baseline)} / ${JSON.stringify(after.priority_deficits_by_year['2007'])}`);
write(scanFile, after);
const postwriteFiles = [...new Set(files)];
fs.mkdirSync(path.join(root, postwriteDir), { recursive: true });
write(`${postwriteDir}/manifest.json`, { batch, created_at: '2026-11-30', files: postwriteFiles.map((file) => ({
  path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
})) });
console.log(JSON.stringify({ batch, source_added: 1, claim_added: 1, central_events_added: 0, central_events_updated: 1,
  member_events_added: links.length, owner_links_added: ownerCredits.length, event_families_added: 0,
  floor_crossings: floorCrossings, baseline: before.baseline, after: after.baseline,
  year_2007_after: after.priority_deficits_by_year['2007'], prewrite_files: prewriteFiles.length,
  postwrite_files: postwriteFiles.length, runtime_verified: false }, null, 2));

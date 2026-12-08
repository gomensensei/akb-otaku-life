import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const output = 'output/h898';
const batch = 'H898';
const eventId = 'akb-2008-team-a-a4-revival-opening-performance-2008-04-20';
const topicId = 'akb_2008_team_a_a4_revival_opening_performance_2008-04-20';
const sourceId = 'AKB15-S2415';
const claimId = 'AKB15-C2412';
const sourceUrl = 'https://akb48.blog.fc2.com/blog-entry-1118.html';
const analyzer = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const sourceFile = milestones + '/sources.json';
const claimFile = milestones + '/claims.json';
const eventFile = milestones + '/events.json';
const memberEventFile = milestones + '/member-events.json';
const coverageFile = chronology + '/member-year-coverage.json';
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h898.json';
const historyMatrixFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const sourceInventoryFile = 'SOURCE_INVENTORY.md';
const reportFile = 'docs/research/akb-2008-team-a-a4-revival-opening-owner-expansion-h898.md';
const qaFile = 'docs/qa/h898-team-a-a4-revival-owner-static-acceptance.md';
const scanFile = output + '/h865-opportunity-scan.json';
const scriptFile = 'scripts/reconcile-h898-team-a-a4-revival-owner-expansion.mjs';
const prewriteDir = output + '/prewrite-2026-11-30';
const postwriteDir = output + '/postwrite-2026-11-30';
const writeMode = process.argv.includes('--write');

const performanceRoster = [
  '成田梨紗', '大江朝美', '前田敦子', '駒谷仁美', '藤江れいな', '川崎希', '小嶋陽菜', '峯岸みなみ',
  '高橋みなみ', '大島麻衣', '佐藤亜美菜', '篠田麻里子', '中西里菜', '板野友美', '戸島花', '佐藤由加理',
];
const ownerSpecs = [
  { name: '大江朝美', generation: 1, count: 2, floor: 5 },
  { name: '駒谷仁美', generation: 1, count: 4, floor: 5 },
  { name: '佐藤亜美菜', generation: 4, count: 4, floor: 5 },
];
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = target + '.h898-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const h865 = () => JSON.parse(execFileSync(process.execPath, [path.join(root, analyzer)], { cwd: root, encoding: 'utf8' }));
const progressHeading = (after) => '# 最新進度｜H898（2026-11-30：Team A A4復刻初日三名早期成員共享補聯）\n\n' +
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n' +
  '- **基線：**承接H897：H865為800／1,413已知人年列達參考線（56.6%），全體分母unknown；2008為27列／51槽。History674／672、54 reference-only、28 code-wired、runtime 0；playable 187／1,766。\n' +
  '- **本輪新增：**新增1個同期觀演來源、1 claim、1個2008-04-20中央事件及3筆member-event／owner links；三人同用一個復刻初日topic，不拆曲目或整個公演季。無新人年列、無runtime內容。\n' +
  '- **實際驗證：**官方Chronicle列明4月20日為「ただいま恋愛中」復刻初日；直接開啟的同日觀演紀錄記載12時場為16人公演並逐位記錄成員。只把H865 underfloor交集的大江朝美、駒谷仁美、佐藤亜美菜列入owner；沒有把單一場次延伸成全季出勤。\n' +
  '- **H865：**' + after.baseline.rows_meeting_floor + '／' + after.baseline.rows + '（' + after.baseline.known_row_meeting_rate_percent + '%）；minimum／preferred gap ' + after.baseline.minimum_assignment_gap_slots + '／' + after.baseline.preferred_assignment_gap_slots + '。2008降至25列／48槽；兩人跨過5題參考線。完整人年分母與整體完成率unknown。\n' +
  '- **矩陣／runtime：**History675／673、55 reference-only、28 code-wired-unverified、runtime0；playable仍187／1,766。研究對帳通過不代表事件已進入遊戲。\n' +
  '- **下一入口：**按H865缺口找另一個日期與工作型態不同、來源具名的1–7期／歷代神8團體事件；候選不足即保留缺口，不重拆A4復刻公演。\n\n' +
  '產物：[H898研究稿](' + reportFile + ')、[靜態驗收](' + qaFile + ')、[owner crosswalk](' + crosswalkFile + ')、[H865掃描](' + scanFile + ')；pre/post SHA manifests見' + output + '/。\n\n---\n\n';

if (fs.existsSync(crosswalkFile) && !writeMode) {
  const crosswalk = read(crosswalkFile);
  const sources = read(sourceFile);
  const claims = read(claimFile);
  const events = read(eventFile);
  const members = read(memberEventFile);
  const matrix = read(historyMatrixFile);
  const owners = crosswalk.owner_credits || [];
  const event = events.find((row) => row.id === eventId);
  const links = members.filter((row) => row.related_event_id === eventId && row.topic_group === topicId);
  assert(crosswalk.batch === batch && owners.length === 3 && links.length === 3 &&
    ownerSpecs.every((spec) => links.filter((row) => row.member_name_ja === spec.name).length === 1) &&
    sources.filter((row) => row.id === sourceId).length === 1 && claims.filter((row) => row.id === claimId).length === 1 &&
    event?.source_ids.includes(sourceId) && event?.claim_ids.includes(claimId) &&
    event.member_names_ja.length === 16 && performanceRoster.every((name) => event.member_names_ja.includes(name)) &&
    matrix.rows.filter((row) => row.id === batch).length === 1,
  'H898 is partially applied or duplicated; inspect ledgers before proceeding.');
  const after = h865();
  assert(after.baseline.rows === 1413 && after.baseline.rows_meeting_floor === 802 &&
    after.baseline.minimum_assignment_gap_slots === 1146 && after.baseline.preferred_assignment_gap_slots === 2507 &&
    after.priority_deficits_by_year['2008']?.rows === 25 && after.priority_deficits_by_year['2008']?.gap_slots === 48,
  'H898 read-only H865 mismatch: ' + JSON.stringify(after.baseline) + ' / ' + JSON.stringify(after.priority_deficits_by_year['2008']));
  if (process.argv.includes('--finalize-postwrite')) {
    const prewrite = read(prewriteDir + '/manifest.json');
    const checks = prewrite.files.map((item) => {
      const snapshot = path.join(root, prewriteDir, item.path);
      const snapshotHash = crypto.createHash('sha256').update(fs.readFileSync(snapshot)).digest('hex');
      return { path: item.path, expected: item.sha256, snapshot: snapshotHash, match: item.sha256 === snapshotHash };
    });
    assert(checks.every((item) => item.match), 'H898 prewrite snapshot hash mismatch; refusing manifest finalization.');
    write(scanFile, after);
    const files = [sourceFile, claimFile, eventFile, memberEventFile, analyzer, historyMatrixFile, budgetFile,
      'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', sourceInventoryFile,
      reportFile, qaFile, crosswalkFile, scanFile, scriptFile];
    write(postwriteDir + '/manifest.json', { batch, created_at: '2026-11-30', files: files.map((file) => ({
      path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
    })) });
    console.log(JSON.stringify({ batch, postwrite_manifest: postwriteDir + '/manifest.json', postwrite_files: files.length,
      prewrite_snapshot_checks: checks.length, prewrite_snapshot_mismatches: checks.filter((item) => !item.match).length,
      baseline: after.baseline, year_2008: after.priority_deficits_by_year['2008'] }, null, 2));
    process.exit(0);
  }
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', owner_links: links.length,
    baseline: after.baseline, year_2008: after.priority_deficits_by_year['2008'], no_rewrite: true }, null, 2));
  process.exit(0);
}

assert(writeMode && !fs.existsSync(crosswalkFile), 'Refusing to mutate without --write or over an existing H898 crosswalk.');
assert(!fs.existsSync(path.join(root, output)), 'H898 output path already exists; inspect it before writing.');

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const matrix = read(historyMatrixFile);
const budget = read(budgetFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const yearRows = coverage.member_years.filter((row) => row.year === 2008);
const before = h865();
assert(before.baseline.rows === 1413 && before.baseline.rows_meeting_floor === 800 &&
  before.baseline.minimum_assignment_gap_slots === 1149 && before.baseline.preferred_assignment_gap_slots === 2510 &&
  before.priority_deficits_by_year['2008']?.rows === 27 && before.priority_deficits_by_year['2008']?.gap_slots === 51,
'Unexpected H897 H865 baseline: ' + JSON.stringify(before.baseline) + ' / ' + JSON.stringify(before.priority_deficits_by_year['2008']));
assert(matrix.counts.rows === 674 && matrix.counts.checks === 672 && matrix.counts.reference_study_only === 54 &&
  matrix.counts.gap === 516 && matrix.counts.code_wired_unverified === 28 && matrix.counts.runtime_verified_contracts === 0,
'Unexpected H897 history matrix baseline: ' + JSON.stringify(matrix.counts));
assert(!sourceById.has(sourceId) && !claimById.has(claimId) && !events.some((row) => row.id === eventId) &&
  !matrix.rows.some((row) => row.id === batch) && !memberEvents.some((row) => row.topic_group === topicId),
'H898 source, claim, event, matrix row, or topic already exists.');

const underfloor = new Set(before.priority_deficits_by_year['2008'].names);
const owners = ownerSpecs.map((spec) => {
  const row = yearRows.find((candidate) => candidate.name_ja === spec.name);
  assert(row && row.generation === spec.generation && row.cohort_label === spec.generation + '期',
    'Missing or generation-mismatched 2008 person-year: ' + spec.name);
  assert(underfloor.has(spec.name + ':' + spec.count + '/' + spec.floor),
    spec.name + ' is not in H865 2008 underfloor snapshot.');
  assert(!(row.counted_topic_ids || []).includes(topicId), 'H898 topic already exists in base coverage for ' + spec.name);
  return { ...spec, row, id: row.member_id };
});
assert(new Set(owners.map((owner) => owner.id)).size === 3, 'Expected three unique 2008 person-year owners.');
const rosterIds = performanceRoster.map((name) => {
  const row = coverage.member_years.find((candidate) => candidate.name_ja === name);
  assert(row?.member_id, 'Could not resolve canonical identity for contemporaneous roster name: ' + name);
  return row.member_id;
});
assert(new Set(rosterIds).size === 16, 'Expected 16 unique canonical identities in the source-listed roster.');
const floorCrossings = owners.filter((owner) => owner.count < owner.floor && owner.count + 1 >= owner.floor).length;
assert(floorCrossings === 2, 'Expected two floor crossings, got ' + floorCrossings);

const source = {
  id: sourceId,
  title: 'AKB48＠メモリスト同期觀演報告：Team A 4th「ただいま恋愛中」復刻初日12時場',
  url: sourceUrl,
  published_at: '2008-04-20',
  publication_date_status: 'The page displays 2008-04-20 23:50; only the calendar date is normalized here.',
  retrieved_at: '2026-11-30',
  source_level: 'B_contemporary_attendee_report_directly_opened',
  observed_via: 'Directly opened the full same-day first-performance report. It identifies the 12:00 performance as a 16-member show and records the named performers through introductions and unit-song credits. This is one attendee report, not official cast paperwork or evidence for every performance in the revival run.',
  content_sensitivity: 'public_performance_metadata; concise factual paraphrase only; no member dialogue reproduced',
  claims: [claimId],
  current_retrieval_status: 'same_day_first_performance_report_directly_opened_2026-11-30',
  rights_status: 'Factual event metadata and limited paraphrase only; no images, lyrics, audiovisual material or full report text copied.',
};
const claim = {
  id: claimId,
  claim: 'AKB48官方Chronicle將2008-04-20列為Team A 4th Stage「ただいま恋愛中」復刻初日；同期觀演報告記錄同日12時場為16人公演，並具名列出當場成員，包括大江朝美、駒谷仁美及佐藤亜美菜。這只支持該場的公開團體演出及三個H865 underfloor owner，不延伸成整個復刻季的出席紀錄。',
  source_ids: ['AKB15-S01', sourceId],
  event_date: '2008-04-20',
  known_since: '2008-04-20',
  date_precision: 'Official Chronicle and the contemporaneous report identify the same calendar date; the event is indexed at day precision.',
  verification_status: 'official_retrospective_date_cross_checked_with_same_day_named_attendee_report_for_one_12_00_performance',
  claim_type: '2008_TEAM_A_A4_REVIVAL_OPENING_NAMED_PERFORMERS',
  module: 'MULTI_GENERATION_THEATER_HISTORY_AND_SHARED_GROUP_WORK',
  sensitivity: 'public group performance; no private or player-member relationship inference',
  rights_status: 'Metadata and limited factual paraphrase only.',
  content_review_status: 'One shared topic for the source-named members who are below the H865 2008 reference floor. Do not split units, songs, other shows on the day, or the revival run into extra annual credits.',
};
const event = {
  id: eventId,
  generation: null,
  group_relation: 'AKB48 Team A revival opening of its fourth theater stage 「ただいま恋愛中」',
  member_ids: rosterIds,
  member_names_ja: performanceRoster,
  event_date: '2008-04-20',
  known_since: '2008-04-20',
  kind: 'team_a_a4_revival_opening_performance',
  source_ids: ['AKB15-S01', sourceId],
  claim_ids: [claimId],
  verification_status: 'The official retrospective dates the revival opening; a directly opened same-day attendee report identifies a 16-member 12:00 show and its named performers. This is a point-specific roster, not a full revival-run cast archive.',
  actual_attendance: 'The report describes the 12:00 performance and names sixteen members. No other same-day show or the full April–October revival run is generalized from this roster.',
  playability: 'research_only; no player attendance, ticket success, direct member interaction or universal fan memory is inferred.',
  scope_note: 'One dated opening performance in the 2008 revival run. Keep it distinct from the original 2007 A4 opening and do not split songs, units or the later shows into extra topics. H898 assigns annual credit only to the three exact H865 underfloor members named in the report.',
  related_event_ids: ['akb-2007-team-a-fourth-stage-first-performance'],
};
const links = owners.map((owner) => ({
  id: 'akb15-member-h898-a4-revival-' + owner.id.slice('akb-person:'.length),
  generation: owner.generation,
  cohort: owner.generation + '期',
  member_id: owner.id,
  member_name_ja: owner.name,
  event_date: '2008-04-20',
  known_since: '2008-04-20',
  kind: 'named_member_in_team_a_a4_revival_opening_performance',
  topic_group: topicId,
  related_event_id: eventId,
  source_ids: ['AKB15-S01', sourceId],
  claim_ids: [claimId],
  verification_status: 'The contemporary same-day report explicitly identifies this member in the 12:00 revival opening performance; one date-specific group-work topic is credited, not a full-season participation interval.',
  content_sensitivity: 'public_group_performance_metadata; no private inference',
  member_year_counted: true,
  member_year_count_reason: 'Directly named same-day public performance supports one 2008 topic; no membership boundary or activity between dates is inferred.',
  research_target_tier: 'early_1_to_7_and_1_5',
  participation_role: 'Named participant in the Team A A4 revival opening performance reported on 2008-04-20.',
  playability: 'research_only; no individual fan response, quote, player access or full-run attendance is attributed.',
  date_precision: 'Day precision: the official retrospective and contemporary report both identify 2008-04-20.',
  scope_note: 'One shared opening-performance topic. Do not split the setlist, unit songs or the rest of the revival run into repeated person-year credits.',
}));
const ownerCredits = owners.map((owner) => ({
  member_id: owner.id,
  member_year_id: owner.id + '@2008',
  year: 2008,
  name_ja: owner.name,
  cohort_label: owner.generation + '期',
  existing_topic_count: owner.count,
  target_floor: owner.floor,
  after_topic_count: owner.count + 1,
  topic_id: topicId,
  event_family_id: eventId,
  source_ids: ['AKB15-S01', sourceId],
  claim_ids: [claimId],
  credit_basis: 'Directly named in the contemporary account of the 2008-04-20 12:00 revival opening; counted once as a shared performance topic.',
}));

const crosswalk = {
  schema: 1,
  batch,
  created_at: '2026-11-30',
  status: 'research_only_new_event_with_same_day_named_attendee_roster',
  event_id: eventId,
  topic_id: topicId,
  event_family_count_added: 1,
  new_member_year_rows_added: 0,
  source_ids_added: [sourceId],
  claim_ids_added: [claimId],
  owner_credits: ownerCredits,
  source_roster: { names: performanceRoster, member_ids: rosterIds, source_id: sourceId, scope: 'One 12:00 performance on 2008-04-20 only.' },
  baseline: {
    rows: before.baseline.rows,
    rows_meeting_floor: before.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: before.baseline.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: before.baseline.preferred_assignment_gap_slots,
    year_2008: before.priority_deficits_by_year['2008'],
  },
  expected_after: {
    rows: 1413,
    rows_meeting_floor: 802,
    known_row_meeting_rate_percent: 56.8,
    minimum_assignment_gap_slots: 1146,
    preferred_assignment_gap_slots: 2507,
    year_2008: { rows: 25, gap_slots: 48, floor_crossings: 2 },
    owner_links_added: 3,
    event_families_added: 1,
    full_denominator_known: false,
  },
  exclusions: [
    'Only 大江朝美、駒谷仁美、佐藤亜美菜 are added as member-year owners because they are the exact named overlap with the H865 2008 underfloor list.',
    'The other thirteen named participants remain in the central source-listed cast, but are not added as H865 underfloor owner links in this batch.',
    'The 12:00 report is not used as a cast for the other same-day performances or the full 2008 revival run.',
  ],
  caveats: [
    'The official Chronicle is a current retrospective; the attendee blog is a contemporary first-person account, not official cast paperwork.',
    'One shared topic per eligible person; no separate credits for unit songs, MC, or the 2007 original run.',
    'The batch adds no new person-year rows and no gameplay or runtime feature. Full member-year denominator and overall completion remain unknown.',
  ],
};

const historyMatrix = read(historyMatrixFile);
const matrixRow = {
  id: batch,
  subject: '2008 Team A「ただいま恋愛中」復刻初日：同期觀演紀錄具名參與者與三名underfloor owner',
  year_range: '2008-04-20',
  source_ids: ['AKB15-S01', sourceId],
  claim_ids: [claimId],
  claim_source: claimFile,
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  research_status: 'Official retrospective fixes the revival opening date; a directly opened same-day attendee report identifies the sixteen-member 12:00 performance. H898 links only three exact 2008 underfloor members.',
  acceptance_contract: 'One 2008-04-20 12:00 performance topic shared by its source-named H865 underfloor members. Preserve the single-show source boundary and do not split its songs, other shows, or the revival run into more topics.',
  evidence: [sourceId, claimId, eventFile + '#' + eventId, crosswalkFile, 'output/h898/h865-opportunity-scan.json'],
  known_member_year_rows_reconciled: 3,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_name_placements: 16,
  canonical_identity_matches: 16,
  owner_assignments_added: 3,
  same_family_duplicates_prevented: 0,
  minimum_deficit_slots_reduced: 3,
  preferred_deficit_slots_reduced: 3,
  floor_crossings: ['駒谷仁美', '佐藤亜美菜'],
  member_year_rows_added: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
};
historyMatrix.rows.unshift(matrixRow);
historyMatrix.date = '2026-11-30';
historyMatrix.counts.rows++;
historyMatrix.counts.checks++;
historyMatrix.counts.reference_study_only++;

const budgetKey = 'latest_2008_team_a_a4_revival_owner_crosswalk_h898';
assert(!budget[budgetKey], 'H898 content-budget entry already exists.');
budget.as_of = '2026-11-30';
budget[budgetKey] = {
  id: batch,
  status: 'research_only_new_opening_performance_named_owner_expansion',
  year: 2008,
  new_sources: 1,
  new_claims: 1,
  new_central_events: 1,
  new_member_events: 3,
  named_cast_members: 16,
  new_member_year_rows: 0,
  new_distinct_event_families: 1,
  owner_links_added: 3,
  floor_crossings: 2,
  baseline_known_rows_meeting_floor: '800/1413',
  updated_known_rows_meeting_floor: '802/1413',
  baseline_gap_slots: { minimum: 1149, preferred: 2510 },
  updated_gap_slots: { minimum: 1146, preferred: 2507 },
  year_2008_gap: { before: { rows: 27, slots: 51 }, after: { rows: 25, slots: 48 } },
  denominator_complete: false,
  overall_completion_percent: null,
  runtime_verified: false,
  note: 'One same-day attendee source lists a 16-member 12:00 cast; only the three exact H865 2008 underfloor overlaps receive annual owner links. The 2007 original A4 opening and other 2008 shows are not merged or split into extra credits.',
};
budget.acceptance.push({
  id: batch,
  criterion: 'Use the directly opened 2008-04-20 attendee account for one named A4 revival opening performance; link only exact H865 underfloor members and do not split songs or the revival run.',
  evidence: 'H898; AKB15-S01/S2415; AKB15-C2412; event ' + eventId + '; H865 scan',
  research_verified: true,
  runtime_verified: false,
});

const analyzerBefore = fs.readFileSync(path.join(root, analyzer), 'utf8');
assert(analyzerBefore.includes("const h896Path = chronology + '/member-year-owner-topic-crosswalk-h896.json';") &&
  !analyzerBefore.includes("const h898Path = chronology + '/member-year-owner-topic-crosswalk-h898.json';"),
'H865 analyzer H896 import point changed or H898 already registered.');
let analyzerAfter = analyzerBefore.replace(
  "const h896Path = chronology + '/member-year-owner-topic-crosswalk-h896.json';\nconst h896 = fs.existsSync(path.join(root, h896Path)) ? read(h896Path) : null;",
  "const h896Path = chronology + '/member-year-owner-topic-crosswalk-h896.json';\nconst h896 = fs.existsSync(path.join(root, h896Path)) ? read(h896Path) : null;\nconst h898Path = chronology + '/member-year-owner-topic-crosswalk-h898.json';\nconst h898 = fs.existsSync(path.join(root, h898Path)) ? read(h898Path) : null;",
);
assert(analyzerAfter !== analyzerBefore, 'Failed to add H898 crosswalk declaration.');
analyzerAfter = analyzerAfter.replace('h895, h896].filter(Boolean)', 'h895, h896, h898].filter(Boolean)');
analyzerAfter = analyzerAfter.replace('h882, h883, h884, h886, h887, h888, h889].filter(Boolean)',
  'h882, h883, h884, h886, h887, h888, h889, h898].filter(Boolean)');
assert(analyzerAfter.includes('h895, h896, h898].filter(Boolean)') && analyzerAfter.includes('h889, h898].filter(Boolean)'),
'Failed to register H898 in both H865 owner and family aggregations.');

const report = '# H898｜2008 Team A「ただいま恋愛中」復刻初日：三名早期成員共享工作補聯\n\n' +
  '## 核實事件\n\n2008年4月20日，Team A 4th Stage「ただいま恋愛中」復刻公演開幕。AKB48官方Chronicle回顧年表列出復刻初日；同日AKB48＠メモリスト觀演紀錄記下12時公演是16人場，逐位記錄出演成員及曲目。後者屬一位現場觀眾的同期報告，不是官方演出名冊；本研究只採用它具名的單場資訊。\n\n' +
  '## 成員年度交叉核對\n\nH865 2008 underfloor名單與該場具名名單交集有三人：大江朝美（1期，2/5）、駒谷仁美（1期，4/5）、佐藤亜美菜（4期，4/5）。三人各得一個共同的「A4復刻初日」群體工作topic；駒谷仁美與佐藤亜美菜由4/5到5/5。其他13位列名者保留在事件演出者名單，不納入本批underfloor owner計數。\n\n' +
  '## 去重和邊界\n\n本批只記2008年4月20日12時這一場。它與2007年原始A4公演首演及2008年同日其他場次有不同日期／場次；本批沒有拆本場的曲目、MC或unit，也沒有把參演名單推展至4月至10月的整個復刻季。這是同一演出系列在另一個曆年中的獨立復刻初日，不是把一個舞台季拆成多個人年話題。沒有新增玩家入場、購票、抽選、個人對話或觀眾普遍感受。\n\n' +
  '## 基線 → 新增 → 驗證\n\nH897後H865為800／1,413已知人年列達參考線（56.6%），2008缺口27列／51槽；新增1個同期來源、1 claim、1中央事件、3 member-events／owner links，0新的人年列、0玩法遭遇。重算後為802／1,413（56.8%），minimum／preferred缺口1,146／2,507；2008降至25列／48槽。完整分母與整體完成率仍unknown。`node scripts/reconcile-h898-team-a-a4-revival-owner-expansion.mjs --write`產生H898前後雜湊清單；唯讀重跑和`node scripts/analyze-h865-early-cohort-opportunities.mjs`用於核對本輪結果。未跑runtime、建置、遊戲測試、browser、save/load或replay。';
const qa = '# H898 static acceptance｜Team A A4 revival opening owner expansion\n\n' +
  '- [x] Official Chronicle and a directly opened same-day attendee report agree on 2008-04-20 revival opening; the report is limited to its 12:00, 16-member show.\n' +
  '- [x] The source-listed cast resolves to 16 distinct canonical identities; only the exact 2008 H865 underfloor intersection is credited: 大江朝美、駒谷仁美、佐藤亜美菜.\n' +
  '- [x] Added 1 source, 1 claim, 1 central event, 3 member-events and one shared topic; added 0 member-year rows. Songs, MC, same-day later shows and the full revival run are not split or generalized.\n' +
  '- [x] Two floor crossings; H865 known rows 800/1,413→802/1,413 (56.6%→56.8%), minimum/preferred gaps 1,149/2,510→1,146/2,507, 2008 gaps 27/51→25/48.\n' +
  '- [x] History matrix 675 rows / 673 checks / 55 reference-only; code-wired 28 and runtime-verified 0. Playable matrix unchanged at 187/1,766.\n' +
  '- [x] H898 read-only reconciliation and H865 analyzer passed. This is research-only; no compiler/build/tests/browser/gameplay/save-load/replay or runtime verification was run.\n' +
  '- [ ] Complete member-year denominator and overall completion remain unknown.\n';
const taskHeading = '# H898｜2008 Team A A4復刻初日補三名早期成員共享owner（research-only）\n\n' +
  '- [x] 直接開啟同日觀演報告；由官方Chronicle確認復刻初日日期，事件名單只覆蓋12時場。\n' +
  '- [x] 精確核對16名來源名單與H865 2008 underfloor；新增大江朝美、駒谷仁美、佐藤亜美菜三個owner，一人一個復刻初日topic。\n' +
  '- [x] 新增1 source／1 claim／1 central event／3 member-events；0新的人年列；floor crossings 2。\n' +
  '- [x] H865 800/1,413→802/1,413；global gaps1,149/2,510→1,146/2,507；2008 gap27/51→25/48。\n' +
  '- [x] 更新H865分析器、history/content matrices、研究稿、QA、source inventory、progress與handoff；pre/post SHA manifests完成。\n' +
  '- [ ] 另找不同事件家族的早期underfloor共享工作；本批沒有新增玩法，H897路線仍未經runtime實玩。\n\n---\n\n';
const handoffHeading = '# 最新交接｜H898（2026-11-30；2008 A4復刻初日共享owner補聯，research-only）\n\n' +
  '- **Event/topic：**' + eventId + '／' + topicId + '；new 2008-04-20 12:00 opening-performance record.\n' +
  '- **Owners：**大江朝美、駒谷仁美、佐藤亜美菜；3 links、2 floor crossings、0 new member-years。其餘13名來源列名者保留於central cast，不計為本批H865 underfloor owner。\n' +
  '- **Sources：**AKB15-S01 official retrospective + directly opened AKB48＠メモリスト same-day report S2415; C2412. Report identifies a 16-member 12:00 show only, not all same-day performances or the entire April–October revival.\n' +
  '- **H865：**802/1,413 known rows at floor (56.8%); minimum/preferred gaps1,146/2,507; 2008 gap25 rows/48 slots. Full denominator and overall completion unknown.\n' +
  '- **Artifacts：**' + reportFile + '; ' + qaFile + '; ' + crosswalkFile + '; ' + scanFile + '; pre/post manifests under ' + output + '/.\n' +
  '- **Matrix/runtime：**history675/673, reference-only55, code-wired28, runtime0; playable187/1,766. H898 research-only; growth-0.124.0/moments v107/schema1 unchanged.\n' +
  '- **Next：**search a different, source-named 1–7期／historical Kami8 underfloor group-work family; do not split A4 revival into song or date fragments.\n\n---\n\n';
const debugHeading = '# DEBUG／驗收交接｜H898\n\n' +
  '- Write once: `node scripts/reconcile-h898-team-a-a4-revival-owner-expansion.mjs --write`; verify read-only with the same command without `--write`. Do not rerun write after apply.\n' +
  '- `node scripts/analyze-h865-early-cohort-opportunities.mjs` is read-only and should report 802/1,413, minimum/preferred 1,146/2,507, and 2008 25 rows/48 slots.\n' +
  '- H898 reconciler checks the exact 16-name source roster, exact three-owner H865 intersection, two crossings, duplicate topic guard, matrix counts and manifests.\n' +
  '- Research-only; no compiler/build/tests/browser/gameplay/save-load/replay or runtime changes.\n\n---\n\n';
const inventoryHeading = '# H898｜2008 Team A A4復刻初日具名參演來源（2026-11-30）\n\n' +
  '- **AKB15-S2415／C2412**：[AKB48＠メモリスト同期觀演紀錄](https://akb48.blog.fc2.com/blog-entry-1118.html)（2008-04-20）直接記錄12時場「ただいま恋愛中」復刻初日，稱16人公演並逐位列名。這是單一觀眾的同期報告，不是官方完整cast表。\n' +
  '- **官方交叉核對：**[AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)將2008-04-20列作Team A 4th Stage復刻初日；官方年表是回顧，不提供當場名單。\n' +
  '- H898只為H865 2008 underfloor交集大江朝美、駒谷仁美、佐藤亜美菜建立同一個共享topic。未把其他當日場次、各曲或整個復刻季另拆成年度題材；不證玩家出席或成員私人互動。詳見[研究稿](docs/research/akb-2008-team-a-a4-revival-opening-owner-expansion-h898.md)。\n\n---\n\n';

const documentFiles = ['README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', sourceInventoryFile];
const prewriteFiles = [sourceFile, claimFile, eventFile, memberEventFile, analyzer, historyMatrixFile, budgetFile, ...documentFiles];
fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
const snapshots = prewriteFiles.map((file) => {
  const destination = path.join(root, prewriteDir, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, file), destination);
  return { path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
    snapshot_sha256: crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex') };
});
write(prewriteDir + '/manifest.json', { batch, created_at: '2026-11-30', files: snapshots });

sources.push(source);
claims.push(claim);
events.push(event);
memberEvents.push(...links);
matrix.rows.unshift(matrixRow);
matrix.date = '2026-11-30';
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.reference_study_only++;
budget.as_of = '2026-11-30';
budget[budgetKey] = {
  id: batch, status: 'research_only_new_opening_performance_named_owner_expansion', year: 2008,
  new_sources: 1, new_claims: 1, new_central_events: 1, new_member_events: 3, named_cast_members: 16,
  new_member_year_rows: 0, new_distinct_event_families: 1, owner_links_added: 3, floor_crossings: 2,
  baseline_known_rows_meeting_floor: '800/1413', updated_known_rows_meeting_floor: '802/1413',
  baseline_gap_slots: { minimum: 1149, preferred: 2510 }, updated_gap_slots: { minimum: 1146, preferred: 2507 },
  year_2008_gap: { before: { rows: 27, slots: 51 }, after: { rows: 25, slots: 48 } },
  denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'One same-day attendee source lists a 16-member 12:00 cast; only the three exact H865 2008 underfloor overlaps receive annual owner links. The 2007 original A4 opening and other 2008 shows are not merged or split into extra credits.',
};
budget.acceptance.push({ id: batch,
  criterion: 'Use the directly opened 2008-04-20 attendee account for one named A4 revival opening performance; link only exact H865 underfloor members and do not split songs or the revival run.',
  evidence: 'H898; AKB15-S01/S2415; AKB15-C2412; event ' + eventId + '; H865 scan', research_verified: true, runtime_verified: false });

const expectedAfter = { baseline: { rows: 1413, rows_meeting_floor: 802, known_row_meeting_rate_percent: 56.8,
  minimum_assignment_gap_slots: 1146, preferred_assignment_gap_slots: 2507 } };
const progress = progressHeading(expectedAfter) + fs.readFileSync(path.join(root, 'PROGRESS.md'), 'utf8');
const readme = progressHeading(expectedAfter) + fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const tasks = taskHeading + fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8');
const codex = handoffHeading + fs.readFileSync(path.join(root, 'CODEX_HANDOFF.md'), 'utf8');
const debug = debugHeading + fs.readFileSync(path.join(root, 'DEBUG_HANDOFF.md'), 'utf8');
const inventory = inventoryHeading + fs.readFileSync(path.join(root, sourceInventoryFile), 'utf8');

write(sourceFile, sources);
write(claimFile, claims);
write(eventFile, events);
write(memberEventFile, memberEvents);
write(crosswalkFile, crosswalk);
writeText(analyzer, analyzerAfter);
write(historyMatrixFile, historyMatrix);
write(budgetFile, budget);
writeText(reportFile, report + '\n');
writeText(qaFile, qa);
writeText('PROGRESS.md', progress);
writeText('README.md', readme);
writeText('TASKS.md', tasks);
writeText('CODEX_HANDOFF.md', codex);
writeText('DEBUG_HANDOFF.md', debug);
writeText(sourceInventoryFile, inventory);

const after = h865();
assert(after.baseline.rows === 1413 && after.baseline.rows_meeting_floor === 802 &&
  after.baseline.known_row_meeting_rate_percent === 56.8 && after.baseline.minimum_assignment_gap_slots === 1146 &&
  after.baseline.preferred_assignment_gap_slots === 2507 && after.priority_deficits_by_year['2008']?.rows === 25 &&
  after.priority_deficits_by_year['2008']?.gap_slots === 48,
'Unexpected H898 H865 after-state: ' + JSON.stringify(after.baseline) + ' / ' + JSON.stringify(after.priority_deficits_by_year['2008']));
write(scanFile, after);
const postwriteFiles = [sourceFile, claimFile, eventFile, memberEventFile, analyzer, historyMatrixFile, budgetFile,
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', sourceInventoryFile,
  reportFile, qaFile, crosswalkFile, scanFile, scriptFile];
write(postwriteDir + '/manifest.json', { batch, created_at: '2026-11-30', files: postwriteFiles.map((file) => ({
  path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
})) });
console.log(JSON.stringify({ batch, status: 'applied', sources_added: 1, claims_added: 1, central_events_added: 1,
  member_events_added: links.length, owner_links_added: ownerCredits.length, floor_crossings: floorCrossings,
  baseline: before.baseline, after: after.baseline, year_2008_after: after.priority_deficits_by_year['2008'],
  matrix: historyMatrix.counts, prewrite_files: snapshots.length, postwrite_files: postwriteFiles.length, runtime_verified: false }, null, 2));

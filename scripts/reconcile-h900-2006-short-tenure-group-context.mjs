import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const output = 'output/h900';
const batch = 'H900';
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const coverageFile = chronology + '/member-year-coverage.json';
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h900.json';
const historyFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const reportFile = 'docs/research/akb-2006-usami-short-tenure-group-context-h900.md';
const qaFile = 'docs/qa/h900-2006-short-tenure-group-context-static-acceptance.md';
const scanFile = output + '/h865-opportunity-scan.json';
const prewriteDir = output + '/prewrite-2026-11-30';
const postwriteDir = output + '/postwrite-2026-11-30';
const writeMode = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const writeJson = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = target + '.h900-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const h865 = (file = analyzerFile) => JSON.parse(execFileSync(process.execPath, [path.join(root, file)], { cwd: root, encoding: 'utf8' }));
const eventFile = milestones + '/events.json';
const sourceFile = milestones + '/sources.json';
const claimFile = milestones + '/claims.json';
const memberEventsFile = milestones + '/member-events.json';
const ownerId = 'akb-person:8087b2744722';
const ownerName = '宇佐美友紀';
const year = 2006;
const topics = [
  {
    event_id: 'akb-2006-local-fan-vote-used-for-stage-arrangement',
    topic_id: 'akb_2006_local_fan_vote_stage_arrangement_context',
    source_ids: ['AKB15-S01', 'AKB15-S547'],
    claim_ids: ['AKB15-C533', 'AKB15-C1276'],
    eligible_window: '2006-01-25 through February-end vote window only; the Apr. 15 stage use is later context after her recorded Mar. 31 departure date.',
  },
  {
    event_id: 'akb-indie-first-sakura',
    topic_id: 'akb_2006_sakura_no_hanabiratachi_indie_release',
    source_ids: ['AKB15-S01', 'AKB15-S03', 'AKB15-S04'],
    claim_ids: [],
    eligible_window: '2006-02-01 release-day group context.',
  },
  {
    event_id: 'akb-first-full-house-2006',
    topic_id: 'akb_2006_theater_first_full_house',
    source_ids: ['AKB15-S01'],
    claim_ids: [],
    eligible_window: '2006-02-04 group-level first-full-house retrospective; no individual attendance inferred.',
  },
  {
    event_id: 'akb-2006-valentine-surprise-chocolate-handoff-and-repeat-schedule',
    topic_id: 'akb_2006_valentine_theater_surprise',
    source_ids: ['AKB15-S2062'],
    claim_ids: ['AKB15-C2179'],
    eligible_window: '2006-02-14 completed event reported by the official blog; Feb. 15–16 repeats were announced, not counted as completed.',
  },
];
const prewriteFiles = [analyzerFile, coverageFile, historyFile, budgetFile, 'PROGRESS.md', 'README.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'];
const expected = {
  rows: 1413,
  rows_meeting_floor: 803,
  minimum_gap: 1122,
  preferred_gap: 2483,
  year_2006_rows: 1,
  year_2006_gap: 3,
  remaining_2006_name: '上村彩子:2/5',
};

if (fs.existsSync(crosswalkFile) && !writeMode) {
  const crosswalk = read(crosswalkFile);
  const after = h865();
  const history = read(historyFile);
  const budget = read(budgetFile);
  assert(crosswalk.batch === batch && crosswalk.status === 'research_only_cohort_group_context_not_personal_participation' &&
    crosswalk.owner_credits.length === 4 && new Set(crosswalk.owner_credits.map((row) => row.topic_id)).size === 4 &&
    crosswalk.owner_credits.every((row) => row.member_id === ownerId && row.member_year_id === ownerId + '@2006' &&
      row.name_ja === ownerName && row.credit_scope === 'cohort_group_context_not_personal_participation') &&
    ['H255', 'H256', 'H71', 'H499'].every((id) => history.rows.find((row) => row.id === id)?.evidence.includes(crosswalkFile)) &&
    budget.latest_2006_usami_short_tenure_group_context_h900?.owner_links_added === 4,
  'H900 crosswalk, history-matrix links, or budget record are incomplete.');
  assert(after.baseline.rows === expected.rows && after.baseline.rows_meeting_floor === expected.rows_meeting_floor &&
    after.baseline.minimum_assignment_gap_slots === expected.minimum_gap &&
    after.baseline.preferred_assignment_gap_slots === expected.preferred_gap &&
    after.priority_deficits_by_year['2006']?.rows === expected.year_2006_rows &&
    after.priority_deficits_by_year['2006']?.gap_slots === expected.year_2006_gap &&
    after.priority_deficits_by_year['2006']?.names[0] === expected.remaining_2006_name,
  'H900 H865 output mismatch: ' + JSON.stringify(after.priority_deficits_by_year['2006']) + ' / ' + JSON.stringify(after.baseline));
  if (process.argv.includes('--finalize-postwrite')) {
    assert(!fs.existsSync(path.join(root, postwriteDir, 'manifest.json')), 'H900 postwrite manifest already exists; refusing overwrite.');
    const manifest = read(prewriteDir + '/manifest.json');
    const checks = manifest.files.map((item) => {
      const snapshot = path.join(root, prewriteDir, item.path);
      return { path: item.path, expected: item.sha256, snapshot: crypto.createHash('sha256').update(fs.readFileSync(snapshot)).digest('hex') };
    }).map((item) => ({ ...item, match: item.expected === item.snapshot }));
    assert(checks.every((row) => row.match), 'H900 prewrite snapshot hash mismatch; refusing finalization.');
    writeJson(scanFile, after);
    const files = [...prewriteFiles, reportFile, qaFile, crosswalkFile, scanFile, 'scripts/reconcile-h900-2006-short-tenure-group-context.mjs'];
    writeJson(postwriteDir + '/manifest.json', { batch, created_at: '2026-11-30', files: files.map((file) => ({
      path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
    })) });
    console.log(JSON.stringify({ batch, postwrite_files: files.length, prewrite_snapshots: checks.length,
      prewrite_mismatches: checks.filter((row) => !row.match).length, baseline: after.baseline,
      year_2006: after.priority_deficits_by_year['2006'] }, null, 2));
    process.exit(0);
  }
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', owner_links: crosswalk.owner_credits.length,
    baseline: after.baseline, year_2006: after.priority_deficits_by_year['2006'], no_rewrite: true }, null, 2));
  process.exit(0);
}

assert(writeMode && !fs.existsSync(path.join(root, output)) && !fs.existsSync(crosswalkFile),
  'Refusing to mutate without --write or over an existing H900 artifact.');
const before = h865();
assert(before.baseline.rows === 1413 && before.baseline.rows_meeting_floor === 802 &&
  before.baseline.minimum_assignment_gap_slots === 1126 && before.baseline.preferred_assignment_gap_slots === 2487 &&
  before.priority_deficits_by_year['2006']?.rows === 2 && before.priority_deficits_by_year['2006']?.gap_slots === 7 &&
  before.priority_deficits_by_year['2006']?.names.includes('宇佐美友紀:1/5') &&
  before.priority_deficits_by_year['2006']?.names.includes('上村彩子:2/5'),
'Unexpected H899 H865 baseline: ' + JSON.stringify(before.baseline) + ' / ' + JSON.stringify(before.priority_deficits_by_year['2006']));

const coverage = read(coverageFile);
const memberYear = coverage.member_years.find((row) => row.member_id === ownerId && row.year === year);
assert(memberYear?.name_ja === ownerName && memberYear.generation === 1 && memberYear.cohort_label === '1期' &&
  memberYear.counted_topic_ids?.length === 1 && memberYear.counted_topic_ids[0] === '2006_usami_graduation_and_team_k_transition',
'H900 owner is not the exact underfloor 1期 2006 member-year.');
const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventsFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
for (const topic of topics) {
  const event = eventById.get(topic.event_id);
  assert(event && event.member_ids.length === 0 && event.member_names_ja.length === 0,
    'H900 source event must remain group-only and roster-unknown: ' + topic.event_id);
  assert(topic.source_ids.every((id) => sourceById.has(id) && event.source_ids.includes(id)),
    'H900 topic source IDs do not match source/event records: ' + topic.event_id);
  assert(topic.claim_ids.every((id) => claimById.has(id) && claimById.get(id).source_ids.some((sourceId) => topic.source_ids.includes(sourceId))),
    'H900 claim IDs lack source overlap: ' + topic.event_id);
  assert(topic.topic_id && !memberYear.counted_topic_ids.includes(topic.topic_id), 'H900 topic is already counted: ' + topic.topic_id);
}
const activeBoundarySource = sourceById.get('AKB15-S01');
assert(activeBoundarySource?.source_level === 'A_official_retrospective', 'H900 member-active boundary source is not the official Chronicle.');
const predepartureTopics = topics.filter((topic) => topic.event_id !== 'akb-2006-local-fan-vote-used-for-stage-arrangement');
assert(predepartureTopics.every((topic) => topic.eligible_window.startsWith('2006-02')),
  'H900 has a group topic outside Uesami’s source-recorded 2006 pre-departure window.');
const duplicateOwnerCredits = fs.readdirSync(path.join(root, chronology))
  .filter((name) => /^member-year-owner-topic-crosswalk-h\d+\.json$/.test(name))
  .flatMap((name) => read(chronology + '/' + name).owner_credits || [])
  .filter((credit) => credit.member_id === ownerId && credit.year === year &&
    topics.some((topic) => credit.topic_id === topic.topic_id || credit.event_family_id === topic.event_id));
assert(duplicateOwnerCredits.length === 0, 'H900 would duplicate an existing 2006 Usami topic.');
const addedMemberEvents = memberEvents.filter((row) => row.member_id === ownerId && row.member_year_counted &&
  topics.some((topic) => row.related_event_id === topic.event_id || row.topic_group === topic.topic_id));
assert(addedMemberEvents.length === 0, 'H900 topics already exist as member-event rows; reconcile before linking.');

fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
const prewriteManifest = { batch, created_at: '2026-11-30', baseline: before.baseline,
  year_2006: before.priority_deficits_by_year['2006'], files: prewriteFiles.map((file) => {
    const destination = path.join(root, prewriteDir, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(path.join(root, file), destination);
    return { path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) };
  }) };
writeJson(prewriteDir + '/manifest.json', prewriteManifest);

const crosswalk = {
  schema: 1,
  batch,
  created_at: '2026-11-30',
  status: 'research_only_cohort_group_context_not_personal_participation',
  year,
  event_family_count_added: 0,
  new_member_year_rows_added: 0,
  new_sources_added: 0,
  new_claims_added: 0,
  new_member_events_added: 0,
  new_central_events_added: 0,
  evidence_scope: 'Four already verified 2006 AKB48 group-history topics are linked once to 宇佐美友紀’s active 2006 1期 member-year as cohort group context. None asserts that she personally performed, attended, voted, received a gift, or encountered the news.',
  member_year_scope: {
    member_id: ownerId,
    member_name_ja: ownerName,
    year,
    cohort_label: '1期',
    baseline_topic_count: 1,
    reference_topic_count: 5,
    topics_after_credit: 5,
    activity_boundary: 'Official chronology records her departure date as 2006-03-31; only the Jan.–Feb. voting window and February group topics are credited. The vote’s Apr. 15 stage-use consequence is context only.',
    active_window_basis: ['AKB15-S01', 'AKB15-S02', 'AKB15-S544', 'AKB15-S545'],
  },
  owner_credits: topics.map((topic, index) => {
    const event = eventById.get(topic.event_id);
    return {
      member_id: ownerId,
      member_year_id: ownerId + '@2006',
      year,
      name_ja: ownerName,
      cohort_label: '1期',
      existing_topic_count: 1 + index,
      target_floor: 5,
      after_topic_count: 2 + index,
      event_id: event.id,
      event_family_id: event.event_family_id || event.id,
      topic_id: topic.topic_id,
      event_date: event.event_date,
      eligible_window: topic.eligible_window,
      source_ids: topic.source_ids,
      claim_ids: topic.claim_ids,
      credit_scope: 'cohort_group_context_not_personal_participation',
      credit_basis: 'The sources support an AKB48 group-level public event or release. This links the shared group context to an active 1期 year only; it does not assert an individual cast, attendance, vote, purchase, knowledge, or reaction.',
    };
  }),
  other_2006_underfloor_row: {
    member_id: 'akb-person:1ec4e3da2b47',
    member_name_ja: '上村彩子',
    cohort_label: '2期',
    baseline_topic_count: 2,
    reference_topic_count: 5,
    existing_group_topic: 'akb_2006_team_k_k1_debut_stage_and_access_options',
    additional_topics_added: 0,
    reason: 'Official records bound her 2006 public activity to the short 2期/Team K period ending 2006-06-17. The current source pool identifies the Apr. 1 K1 opening/access topic and her departure/voice-actor-goal topic, but no additional independently distinct, dated group work in that interval was verified in this pass. Do not split repeated K1 performances or force the remaining gap.',
    active_boundary_source_ids: ['AKB15-S550'],
  },
  baseline: { rows: before.baseline.rows, rows_meeting_floor: before.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: before.baseline.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: before.baseline.preferred_assignment_gap_slots,
    year_2006: before.priority_deficits_by_year['2006'] },
  expected_after: { rows: 1413, rows_meeting_floor: 803, known_row_meeting_rate_percent: 56.8,
    minimum_assignment_gap_slots: 1122, preferred_assignment_gap_slots: 2483,
    year_2006: { underfloor_rows: 1, gap_slots: 3, remaining: '上村彩子:2/5' },
    owner_links_added: 4, owner_floor_crossings: 1, full_denominator_known: false },
  provenance_caveats: [
    'The official Chronicle records the Jan. 25–February-end popular vote and says it informed a later Team A arrangement only as a reference. The Apr. 15 use is outside the 2006-03-31 departure boundary and is not credited as personal work.',
    'The Feb. 1 single release and Feb. 4 first full house are group facts. The latter is dated by the official chronology and described by retrospective media; no member attendance roll is available.',
    'The official blog’s Valentine post reports the Feb. 14 event and only schedules Feb. 15–16 repeats. No cast or repeat completion is inferred.',
    '48pedia is used as a discovery/indexing aid, not as proof of individual presence. This batch reuses existing official/retrospective source and claim records; no new source or history facts are introduced.',
    'One 1期 reference floor is reached through group-context credits, but this is not four individual jobs. 上村彩子 remains below floor because her documented activity window is short and no extra distinct event was established.',
    'Research-only. No runtime, save-schema, replay, or 0.11 changes; full member-year denominator and whole-game completion remain unknown.',
  ],
};
writeJson(crosswalkFile, crosswalk);

let analyzer = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
const h899Import = "const h899Path = chronology + '/member-year-owner-topic-crosswalk-h899.json';\nconst h899 = fs.existsSync(path.join(root, h899Path)) ? read(h899Path) : null;";
const h900Import = "const h900Path = chronology + '/member-year-owner-topic-crosswalk-h900.json';\nconst h900 = fs.existsSync(path.join(root, h900Path)) ? read(h900Path) : null;";
if (!analyzer.includes(h900Import)) {
  assert(analyzer.includes(h899Import), 'Could not find H899 analyzer import anchor.');
  analyzer = analyzer.replace(h899Import, h899Import + '\n' + h900Import);
}
const oldArrays = 'h898, h899].filter(Boolean)';
const newArrays = 'h898, h899, h900].filter(Boolean)';
const oldArrayCount = (analyzer.match(/h898, h899\]\.filter\(Boolean\)/g) || []).length;
const newArrayCount = (analyzer.match(/h898, h899, h900\]\.filter\(Boolean\)/g) || []).length;
assert(oldArrayCount + newArrayCount === 2, 'Expected exactly two H865 overlay arrays; found ' + oldArrayCount + ' before and ' + newArrayCount + ' after H900.');
analyzer = analyzer.replaceAll(oldArrays, newArrays);
assert((analyzer.match(/h898, h899, h900\]\.filter\(Boolean\)/g) || []).length === 2, 'H900 was not added to both H865 overlay collections.');
writeText(analyzerFile, analyzer);

const history = read(historyFile);
const noteById = {
  H255: ' H900 credits the verified Feb. 1 release once as shared 1期 group context for 宇佐美友紀’s 2006 year; no personal purchase, attendance, or awareness is asserted.',
  H256: ' H900 counts only the Jan. 25–February-end vote window as shared 1期 group context for 宇佐美友紀; her personal ballot or knowledge is unknown, and the Apr. 15 stage use is after her recorded departure date.',
  H71: ' H900 credits the Feb. 4 first-full-house group fact as retrospective cohort context only; no individual attendance is inferred.',
  H499: ' H900 credits the official Feb. 14 Valentine report as one shared group-context topic; the listed Feb. 15–16 repeats remain scheduled only, with no named cast or personal handoff claim.',
};
for (const id of Object.keys(noteById)) {
  const row = history.rows.find((candidate) => candidate.id === id);
  assert(row, 'Missing existing history matrix row ' + id);
  row.research_status += noteById[id];
  row.evidence = [...new Set([...(row.evidence || []), crosswalkFile, reportFile, qaFile])];
}
writeJson(historyFile, history);

const budget = read(budgetFile);
budget.latest_2006_usami_short_tenure_group_context_h900 = {
  id: 'H900', status: 'research_only_cohort_group_context_not_personal_participation', year: 2006,
  new_sources: 0, new_claims: 0, new_central_events: 0, new_member_events: 0, new_member_year_rows: 0,
  new_distinct_event_families: 0, owner_links_added: 4, owner_floor_crossings: 1,
  baseline_known_rows_meeting_floor: '802/1413', updated_known_rows_meeting_floor: '803/1413',
  baseline_gap_slots: { minimum: 1126, preferred: 2487 }, updated_gap_slots: { minimum: 1122, preferred: 2483 },
  year_2006: { before: { underfloor_rows: 2, slots: 7 }, after: { underfloor_rows: 1, slots: 3, remaining: ['上村彩子:2/5'] } },
  denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'Four distinct official/retrospective group topics bring the active 2006 1期 row 宇佐美友紀 from 1/5 to 5/5 as cohort context only. 上村彩子 remains 2/5 after the existing K1 opening and departure topics; her short April–June window has no additional verified distinct topic in this pass, so no filler is added.',
};
writeJson(budgetFile, budget);

const report = '# H900｜2006短在籍年度：1期團體背景題材與保留缺口（2026-11-30）\n\n' +
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n' +
  '- **基線：**承接H899後H865 802／1,413已知人年列達參考線（56.8%）；minimum／preferred gap 1,126／2,487。2006年兩列低於參考線，共7槽：宇佐美友紀1/5、上村彩子2/5。\n' +
  '- **本輪新增：**把四項已入庫團體題材，以`cohort_group_context_not_personal_participation`連到宇佐美友紀的2006 1期人年：初期官方網站人氣投票及其後續編排脈絡、首張indie單曲《桜の花びらたち》發售、首個滿席公演、官方blog所報導的情人節公演／巧克力活動。新增source／claim／中央event／member-event／人年列／event family均0。\n' +
  '- **範圍核對：**宇佐美友紀的官方年表離團日期為2006-03-31；四題材的計入時間在1至2月。人氣投票事件中的4月15日舞台運用晚於該離團日期，只作事件後續脈絡，不作她個人工作的證據。\n' +
  '- **未硬湊：**宇佐美一列在矩陣由1/5升至5/5，是四項團體背景連結，不等於她有四份個人工作。上村彩子只有既有Team K K1開幕／入場資訊及離團／聲優目標兩題；官方資料把她的2006活動期指向短暫的4月至6月，這輪來源池未找到另一個不同且可定年的團體題材，維持2/5。\n' +
  '- **驗證：**H865預期803／1,413（56.8%）；gap 1,126／2,487→1,122／2,483。2006餘1列／3槽（上村彩子2/5），不以全年範圍誤當完整在籍年度。完整母數與整體完成率unknown。\n' +
  '- **矩陣／runtime：**history matrix仍675／673；reference-only 55、code-wired-unverified 28、runtime 0；playable仍187／1,766。research-only；runtime、存檔、replay及凍結0.11未變。\n' +
  '- **來源層級：**以AKB48官方Chronicle與同期官方blog作事件依據，48pedia「AKB48の歴史」只協助找索引；個人名單、出席、投票、購買、收禮、對新聞的即時知情都不由團體事件推定。\n\n' +
  '詳見[靜態驗收](' + qaFile + ')、[owner crosswalk](' + crosswalkFile + ')及pre/post雜湊清單' + output + '/。\n';
writeText(reportFile, report);

const qa = '# H900 static acceptance｜2006 short-tenure group context\n\n' +
  '- [x] 只處理2006年；沿用四項既有事件、既有sources／claims，新增0 source、claim、central event、member-event、人年列及event family。\n' +
  '- [x] 4個不同topic只連到宇佐美友紀2006 1期人年；每筆標示`cohort_group_context_not_personal_participation`，不聲稱個人出演、到場、投票、購買或知道消息。\n' +
  '- [x] 核對官方退團日期2006-03-31；投票只計1月至2月窗口，4月15日舞台用途標成後續脈絡。\n' +
  '- [x] 情人節official blog只證2月14日已報導活動；2月15–16僅為預告，沒有拆成完成場次或虛構cast。\n' +
  '- [x] 上村彩子保持2/5，沒有把同一段K1演出拆成多個題材；現有來源池未找到不同且可驗的短期新增工作，保留3槽。\n' +
  '- [x] H865期望：803/1,413；global gap 1,126/2,487→1,122/2,483；2006 underfloor 2列/7槽→1列/3槽；1次參考線跨越。\n' +
  '- [x] History matrix沿用H255/H256/H71/H499，未新增矩陣列；prewrite及postwrite manifest記錄。\n' +
  '- [x] 未執行compiler/build/tests/browser/gameplay/save-load/replay/R15；runtime仍未驗證。\n';
writeText(qaFile, qa);

const sourceNote = '# H900｜2006年度單一短在籍個案與團體題材交叉表（2026-11-30）\n\n' +
  '- 新增canonical source／claim：0；重用官方Chronicle AKB15-S01、單曲目錄AKB15-S03/S04、同期官方blog AKB15-S547/S2062及已列retro資料。\n' +
  '- 48pedia的AKB48歷史頁用於發現2006年二期投票、首張indie單曲、首個滿席及情人節活動等索引；未引證成員細節不提升為出席事實。\n' +
  '- H900 crosswalk只補宇佐美友紀2006人年四個共享團體背景題材；上村彩子短期人年缺口保留。所有團體題材與個人出演證據分離。\n\n---\n\n';
const sections = [
  ['PROGRESS.md', '# 最新進度｜H900（2026-11-30：2006短在籍年度團體題材對帳）\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n- **基線：**H899後802／1,413（56.8%）；gap 1,126／2,487；2006為2列／7槽（宇佐美友紀1/5、上村彩子2/5）。\n- **本輪新增：**重用四項既有2006團體事件，加入4筆宇佐美友紀2006 1期共享團體背景連結；source／claim／event／member-event／人年列／event family新增均0。\n- **驗證：**H865目標803／1,413（56.8%），gap 1,122／2,483；2006剩上村彩子1列／3槽。首張indie單曲、首個滿席、情人節活動、初期官方人氣投票均只作團體背景；不宣稱宇佐美個人出席或投票。\n- **不硬湊：**上村在籍期只到2006-06-17；現有材料只有Team K K1開幕與離團／聲優目標，沒有新增不同工作可核，保持2/5。\n- **矩陣/runtime：**history675／673；reference-only55、code-wired28、runtime0；playable187／1,766；研究稿，不改runtime／存檔／replay／0.11。\n- **下一入口：**2006已逐兩列核完，保留上村3槽的已知限制；之後再按2007 underfloor rows獨立做年度批次。\n\n[H900研究稿](' + reportFile + ')、[QA](' + qaFile + ')、[crosswalk](' + crosswalkFile + ')；hash見' + output + '/。\n\n---\n\n'],
  ['README.md', '# 最新進度｜H900（2026-11-30：2006短在籍年度）\n\n- H899後基線802／1,413（56.8%），gap1,126／2,487。\n- H900新增4筆團體背景credit給宇佐美友紀2006人年，沒有新增來源、事件或個人出演紀錄；她的團體脈絡計數達5/5，不代表四份個人工作。\n- 上村彩子只在Team K短期活動，2006維持2/5；沒有把重複演出拆成新題材。\n- 靜態預期803／1,413，gap1,122／2,483；2006餘1列／3槽。Runtime／0.11／存檔／replay未改，未做實機驗收。\n- 下一年入口：2007，仍逐年核實後才切年。\n\n[H900研究稿](' + reportFile + ')、[驗收](' + qaFile + ')、[crosswalk](' + crosswalkFile + ')。\n\n---\n\n'],
  ['TASKS.md', '# H900｜2006 short-tenure group-context annual closeout\n\n- [x] 重用四項已核團體題材，連至宇佐美友紀2006人年；不增source／claim／event／member-event。\n- [x] 核對2006-03-31離團時間，將投票事件只記1–2月在籍窗口。\n- [x] 上村彩子短年保留2/5；沒有為參考線硬拆K1公演。\n- [x] H865目標803/1,413，gap1,122/2,483；2006餘1列／3槽。\n- [ ] 下一個獨立年度批次：2007；先清查既有題材及分母，不把2006待找延伸成跨年混寫。\n\n---\n\n'],
  ['CODEX_HANDOFF.md', '# H900 handoff｜2006逐年對帳完成，保留短在籍缺口\n\n- H900 reuses four existing group-history items for one 2006 owner-year: 宇佐美友紀 (1期). No source, claim, central event, member-event, member-year row, or family was added.\n- Credits: early official fan-vote window, first indie single release, first reported full-house show, and the Feb. 14 Valentine event report. They are cohort group context only; no personal presence, ballot, purchase, awareness or handoff asserted.\n- 2006-03-31 is the official retrospective departure date for 宇佐美; only Jan.–Feb. topic time is credited. Apr. 15 application of vote results is later context.\n- 上村彩子 remains 2/5: existing K1 debut/access context plus departure/voice-actor-goal item. Her short 2006 interval ends at the official June 17 boundary; no other distinct sourced group topic was established in this pass. Do not split repeat K1 performances.\n- H865: 803/1,413 known rows (56.8%); gaps 1,122/2,483; 2006 remaining 1 row/3 slots. Full denominator unknown; research-only, runtime/save/replay/0.11 unchanged.\n- Next: start a separate 2007 annual pass only after H900 read-only and postwrite manifest closeout.\n- See ' + reportFile + ', ' + qaFile + ', ' + crosswalkFile + ' and postwrite manifest.\n\n---\n\n'],
  ['DEBUG_HANDOFF.md', '# DEBUG／驗收交接｜H900\n\n- Apply once: `node scripts/reconcile-h900-2006-short-tenure-group-context.mjs --write`; then run read-only without `--write`.\n- Finalize derived scan/hash once: `node scripts/reconcile-h900-2006-short-tenure-group-context.mjs --finalize-postwrite`; rerun read-only. Do not rerun write.\n- Expected H865: 803/1,413; gaps 1,122/2,483; 2006 one underfloor row, 上村彩子2/5, gap 3.\n- Four H900 credits are `cohort_group_context_not_personal_participation`; no new member-event/source/claim/event.\n- No build/tests/browser/gameplay/save-load/replay/R15. Research-only.\n\n---\n\n'],
  ['SOURCE_INVENTORY.md', sourceNote],
];
for (const [file, heading] of sections) {
  const original = fs.readFileSync(path.join(root, file), 'utf8');
  const demoted = original.replace(/^# 最新進度｜H899/m, '# 歷史進度｜H899').replace(/^# H899｜/m, '# 歷史任務｜H899｜')
    .replace(/^# DEBUG／驗收交接｜H899/m, '# 歷史DEBUG／驗收交接｜H899').replace(/^# H899｜2005 HOT☆FANTASY團體題材共享範圍/m, '# 歷史來源登記｜H899 2005 HOT☆FANTASY團體題材共享範圍');
  writeText(file, heading + demoted);
}

console.log(JSON.stringify({ batch, status: 'write_applied_pre_finalization', owner_links: crosswalk.owner_credits.length,
  prewrite_manifest: prewriteDir + '/manifest.json', expected_after: crosswalk.expected_after }, null, 2));

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = 'data/research/2026-10-25-member-chronology/';
const milestoneBase = 'data/research/2026-10-25-akb-milestones/';
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const writeText = (relative, value) => fs.writeFileSync(path.join(root, relative), value, 'utf8');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const backupRoot = 'output/h761/prewrite-2026-11-26';
const maintainedFiles = [
  'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json',
];
const manifestPath = path.join(root, backupRoot, 'manifest.json');
if (!fs.existsSync(manifestPath)) {
  const entries = [];
  for (const relative of maintainedFiles) {
    const bytes = fs.readFileSync(path.join(root, relative));
    const backup = path.join(root, backupRoot, relative.replaceAll('/', '__'));
    fs.mkdirSync(path.dirname(backup), { recursive: true });
    fs.writeFileSync(backup, bytes);
    entries.push({ path: relative, sha256: hash(bytes), size: bytes.length });
  }
  write(path.join(backupRoot, 'manifest.json'), entries);
}

const eventId = 'akb-2007-naeba-one-night-two-day-fan-bus-tour';
const topicGroup = 'akb48_2007_naeba_bus_tour_official_planned_roster_announcement';
const eventMap = new Map(read(milestoneBase + 'events.json').map(row => [row.id, row]));
const event = eventMap.get(eventId);
if (!event) throw new Error('Missing indexed Naeba event.');
const coverage = read(base + 'member-year-coverage.json');
const yearRows = coverage.member_years;
const yearIndex = new Map(yearRows.map(row => [row.member_id + '@' + row.year, row]));
const rawMemberEvents = read(milestoneBase + 'member-events.json');
const sourceRows = read(milestoneBase + 'sources.json');
const source = sourceRows.find(row => row.id === 'AKB15-S2116');
if (!source || !source.url.includes('entry-10050540018')) throw new Error('Official Naeba source changed; inspect before proceeding.');
const candidates = rawMemberEvents.filter(row => row.related_event_id === eventId);
const roster = new Map();
for (const [index, memberId] of event.member_ids.entries()) {
  const name = event.member_names_ja[index];
  if (!memberId || !name) throw new Error('Incomplete event roster index.');
  if (roster.has(memberId)) continue;
  const linked = candidates.filter(row => row.member_id === memberId);
  const yearRow = yearIndex.get(memberId + '@2007');
  roster.set(memberId, { member_id: memberId, member_name_ja: name, candidate_rows: linked, year_row: yearRow || null });
}
const rosterRows = [...roster.values()];
const matched = rosterRows.filter(person => person.year_row);
const unmatched = rosterRows.filter(person => !person.year_row);
if (rosterRows.length !== 19 || matched.length !== 19 || unmatched.length !== 0 || candidates.length !== 19) {
  throw new Error(`Expected 19 official planned names, 19 candidate links and 19 known 2007 rows; observed ${rosterRows.length}/${candidates.length}/${matched.length}/${unmatched.length}.`);
}
const sourceNames = rosterRows.map(row => row.member_name_ja).sort();
const candidateNames = candidates.map(row => row.member_name_ja).sort();
if (sourceNames.join('|') !== candidateNames.join('|')) throw new Error('Event roster and candidate names disagree.');

const h753 = read(base + 'member-year-owner-target-materialization-h753.json');
const h753Rows = new Map(h753.rows.map(row => [row.member_year_id, row]));
const ownerTopics = new Map();
const putOwner = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!ownerTopics.has(key)) ownerTopics.set(key, new Set());
  ownerTopics.get(key).add(topicId);
};
for (const assignment of read(base + 'member-year-runtime-overlay-reconciliation-h671.json').assignments) putOwner(assignment.member_id, assignment.year, assignment.moment_id);
for (const batch of ['741', '743', '744', '745']) {
  const item = read(base + `member-year-candidate-event-reconciliation-h${batch}.json`);
  for (const [index, credit] of (item.credits || []).entries()) {
    const topicId = credit.topic_group || credit.member_event_candidate_id || (credit.member_event_candidate_ids || []).join('+') || `H${batch}:${credit.member_id}@${credit.year}:${index}`;
    putOwner(credit.member_id, credit.year, topicId);
  }
}
for (const batch of ['747', '748', '749', '750', '751', '752', '757', '758', '759', '760']) {
  const item = read(base + `member-year-owner-target-reconciliation-h${batch}.json`);
  const rows = batch === '747' ? item.h747_assignments : batch === '748' ? item.changed_member_years : item[`h${batch}_member_year_topic_assignments`];
  for (const [index, assignment] of (rows || []).entries()) {
    const id = assignment.member_id || yearRows.find(row => row.name_ja === assignment.member_name_ja && row.year === assignment.year)?.member_id;
    if (!id) throw new Error(`Cannot resolve prior owner assignment H${batch}/${index}.`);
    putOwner(id, assignment.year, assignment.topic_group_id || `H${batch}:${id}@${assignment.year}:${index}`);
  }
}
for (const row of yearRows) {
  const set = ownerTopics.get(row.member_id + '@' + row.year);
  if (set) for (const rawTopic of row.counted_topic_ids || []) set.delete(rawTopic);
}

const previous = read(base + 'member-year-owner-target-reconciliation-h760.json').current;
const assignments = matched.map(person => {
  const row = person.year_row;
  const target = h753Rows.get(row.id);
  if (!target) throw new Error('Missing frozen H753 target row ' + row.id);
  const prior = ownerTopics.get(row.member_id + '@2007') || new Set();
  if (prior.has(topicGroup) || (row.counted_topic_ids || []).includes(topicGroup)) throw new Error('Duplicate Naeba topic for ' + row.id);
  const before = row.counted_topic_count + prior.size;
  const after = before + 1;
  return {
    member_year_id: row.id,
    member_id: row.member_id,
    member_name_ja: row.name_ja,
    year: 2007,
    cohort_label: row.cohort_label,
    tier: target.tier,
    topic_group_id: topicGroup,
    candidate_event_ids: [eventId],
    existing_member_event_candidate_ids: person.candidate_rows.map(candidate => candidate.id),
    source_ids: ['AKB15-S2116'],
    claim_ids: ['AKB15-C2233'],
    before_raw_topics: row.counted_topic_count,
    prior_owner_assignment_count: prior.size,
    before_effective_owner_topics: before,
    after_effective_owner_topics: after,
    minimum: target.current_minimum,
    preferred: target.preferred_target,
    minimum_gap_before: Math.max(0, target.current_minimum - before),
    minimum_gap_after: Math.max(0, target.current_minimum - after),
    preferred_gap_before: Math.max(0, target.preferred_target - before),
    preferred_gap_after: Math.max(0, target.preferred_target - after),
    evidence_scope: 'One source-backed topic: the official advance publication of a 19-name planned roster and its stated schedule constraints. No as-run attendance, final roster, individual travel, fan access, interaction or private response is inferred.',
  };
});
const tally = rows => {
  const result = { minimum_meet: 0, minimum_below: 0, minimum_slots: 0, preferred_meet: 0, preferred_below: 0, preferred_slots: 0 };
  for (const row of rows) {
    if (row.before_effective_owner_topics >= row.minimum) result.minimum_meet++;
    else { result.minimum_below++; result.minimum_slots += row.minimum_gap_before; }
    if (row.before_effective_owner_topics >= row.preferred) result.preferred_meet++;
    else { result.preferred_below++; result.preferred_slots += row.preferred_gap_before; }
  }
  return result;
};
const localBefore = tally(assignments);
const minCrossings = assignments.filter(row => row.minimum_gap_before === 1).length;
const prefCrossings = assignments.filter(row => row.preferred_gap_before === 1).length;
const minSlotsReduced = assignments.filter(row => row.minimum_gap_before > 0).length;
const prefSlotsReduced = assignments.filter(row => row.preferred_gap_before > 0).length;
const current = {
  known_rows: previous.known_rows,
  minimum_meet: previous.minimum_meet + minCrossings,
  minimum_below: previous.minimum_below - minCrossings,
  minimum_slots: previous.minimum_slots - minSlotsReduced,
  preferred_meet: previous.preferred_meet + prefCrossings,
  preferred_below: previous.preferred_below - prefCrossings,
  preferred_slots: previous.preferred_slots - prefSlotsReduced,
  full_denominator: null,
};
const tiers = ['historical_kami8', 'early_1_to_7_and_1_5', 'general_other_paths'].map(tier => {
  const rows = assignments.filter(row => row.tier === tier);
  return { tier, assignments: rows.length, minimum_gap_rows_reduced: rows.filter(row => row.minimum_gap_before > 0).length, minimum_floor_crossings: rows.filter(row => row.minimum_gap_before === 1).length, preferred_gap_rows_reduced: rows.filter(row => row.preferred_gap_before > 0).length, preferred_floor_crossings: rows.filter(row => row.preferred_gap_before === 1).length };
});

const h761 = {
  schema: 'akb-member-year-owner-target-reconciliation-v1',
  id: 'H761',
  created_at: '2026-11-26',
  status: 'research_only_pending_validation',
  source_checkpoint: 'H760',
  selected_event_family_id: eventId,
  topic_group_id: topicGroup,
  previous,
  current,
  cumulative_overlay_assignments: (read(base + 'member-year-owner-target-reconciliation-h760.json').overlay_assignments_total || 0) + assignments.length,
  h761_member_year_topic_assignments: assignments,
  unmatched_source_names: [],
  raw_coverage_modified: false,
  raw_member_event_counted_flags_modified: false,
  runtime_verified: false,
  denominator: { known_member_year_rows: 1332, verified_full_member_year_denominator: null, overall_completion_percent: null },
  rules: {
    general_member_year: { minimum: 3, preferred: 5 },
    numbered_1_to_7_and_1_5: { minimum: 5, preferred: 5 },
    historical_kami8: { minimum: 8, preferred: 8, classification: 'project-defined tier; overrides intake label' },
    owner_unit: 'one unique source-named scheduled-event topic per known member_id×year',
    no_forced_follow_up: true,
  },
  calculation: {
    method: 'Reconstruct existing owner topics from the H753 row ledger and H671/H741/H743-H745/H747-H760 overlays. Map the single official Naeba roster announcement to exact existing 2007 member-year rows; one announced roster is one topic, not proof of attendance.',
    unique_official_planned_names: rosterRows.length,
    matched_known_member_years: matched.length,
    unmatched_source_names: unmatched.length,
    prior_reserve_leads_from_h721: 9,
    local_before: localBefore,
    minimum_gap_reduction: minSlotsReduced,
    minimum_floor_crossings: minCrossings,
    preferred_gap_reduction: prefSlotsReduced,
    preferred_floor_crossings: prefCrossings,
    tier_effect: tiers,
    full_member_year_denominator: null,
  },
  changes: { new_sources: 0, new_claims: 0, new_group_events: 0, new_member_event_candidates: 0, new_member_year_rows: 0, raw_rows_modified: 0, runtime_moments_added: 0, new_playable_events: 0 },
  validation: { status: 'pending', command: 'node scripts/validate-r15-research.mjs' },
};

const candidate = {
  schema: 'akb-member-year-candidate-event-reconciliation-v1',
  id: 'H761-2007-naeba-planned-roster-announcement-overlay',
  created_at: '2026-11-26',
  status: 'research_only_pending_validation',
  runtime_verified: false,
  scope: 'Reclassify one official 2007 planned-roster publication as an announcement/logistics topic; retain the earlier finding that the same source does not prove as-run attendance.',
  selection: {
    method: 'Compare source-backed families by unique exact known-year mapping, uncounted topic status and how much of the source can be safely converted into optional player-facing logistics without inventing attendance.',
    candidate_families_reviewed: 3,
    selected_family_id: eventId,
    selected_topic_group: topicGroup,
    candidate_comparison: [
      { event_family_id: eventId, planned_names: 19, known_2007_rows_matched: 19, existing_same_topic_credit: 0, below_floor_rows: assignments.filter(row => row.minimum_gap_before > 0).length, disposition: 'selected_as_roster_announcement_topic_only', evidence: 'AKB15-S2116 directly reopened; planned attendance is explicitly conditional.' },
      { event_family_id: 'akb-2016-team8-okinawa-anniversary-scheduled', planned_names: 47, known_2016_rows_matched: 47, existing_same_topic_credit: 47, new_assignments: 0, disposition: 'reject_duplicate', evidence: 'akb_2016_team8_okinawa_anniversary_shared_group_event already appears in each of the 47 mapped year rows.' },
      { event_family_id: 'akb-2019-70th-kohaku-world-selection-rehearsal-roster', rehearsal_name_rows: 48, individually_as_run_names: 1, existing_counted_center_credit: 1, new_assignments: 0, disposition: 'defer_unconfirmed_roster', evidence: 'Existing rehearsal candidates do not prove individual broadcast presence; 小栗有以 center role is already credited.' },
    ],
  },
  event_and_source_facts: {
    official_title_ja: 'AKB48と慰安旅行☆in苗場　参加メンバー決定',
    title_zh_hant: 'AKB48 苗場一泊二日巴士旅行：官方預定名單公告',
    event_period: '2007-10 (month-level in indexed event record)',
    official_page_publication_date: null,
    linked_details_page_update: '2007-10-11 morning (stated by the official blog; not the blog post timestamp)',
    official_planned_roster_count: 19,
    late_arrival_plans: 3,
    unavailable_roster_count: 10,
    source_ids: ['AKB15-S2116'],
    claim_ids: ['AKB15-C2233'],
    explicitly_excluded: ['Price/fast sell-out claims are not on the directly opened official notice and are not used as facts or event conditions.', 'No exact trip departure/return date, final roster or as-run attendance is asserted.', 'Published individual health-related reasons are not surfaced in player-facing content.'],
  },
  roster: rosterRows.map(person => ({ member_id: person.member_id, member_name_ja: person.member_name_ja, mapped_to_known_2007_member_year: Boolean(person.year_row), member_year_id: person.year_row?.id || null, candidate_event_ids: person.candidate_rows.map(row => row.id), source_ids: ['AKB15-S2116'], claim_ids: ['AKB15-C2233'], disposition: 'one_planned_roster_announcement_topic; not attendance' })),
  member_year_topic_assignments: assignments,
  story_design_research_only: {
    status: 'design_research_only_not_runtime_wired_or_playtested',
    event_title: '苗場一泊二日：官方名單先公布，旅行詳情要等更新',
    trigger_window: '2007年10月事件／公告月份unknown。The linked travel details page was scheduled to update on Oct 11 morning; do not set that as the original blog post date.',
    branch_options: [
      { id: 'check_and_plan', condition: 'The player notices the official notice and can check the scheduled travel-details page update.', outcome: 'Compare family permission, work/school rota, distance and available spending before deciding; no invented historical fare or guaranteed booking is shown.' },
      { id: 'hold_the_idea', condition: 'The player is interested but lacks a confirmed budget, free weekend or adult/household approval.', outcome: 'Save or discuss the notice and wait for better information; the fan path continues without a purchase.' },
      { id: 'skip_due_to_schedule', condition: 'Work, school, caregiving, travel or personal preference makes a two-day trip impractical.', outcome: 'Skip the trip or learn about the public announcement later; no penalty to fan interest or implied loss of a personal relationship.' },
      { id: 'no_trigger_or_late_discovery', condition: 'The player does not follow the official blog then, or enters the fandom in a later era.', outcome: 'The moment may not trigger in real time; a later archival recap can introduce the group-level topic without pretending the player was there.' },
    ],
    delayed_echo: 'If later fan writing or a retrospective is used, attribute its recollection to that source. Do not turn unverified price or sell-out claims into official access facts.',
    content_safety: ['Treat named members as an official planned roster only.', 'Do not expose or dramatize individual health-related absence reasons.', 'No invented member dialogue, one-to-one access, personal affection, booking result or attendance.', 'Keep no-trigger, no-purchase, deferral and later-discovery paths valid.'],
  },
  reconciliation: { planned_names: 19, matched_known_2007_member_years: 19, unmatched_names: [], owner_assignments_added: assignments.length, new_central_rows: 0, raw_member_event_flags_changed: false, event_is_as_run: false, attendance_inferred: false },
  runtime_changes: 0,
  verification: { official_page_reopened_directly: true, source_timestamp_verified: false, planned_roster_exact_name_match: true, member_year_date_match: true, research_validator: 'pending', runtime_verified: false },
};

write(base + 'member-year-owner-target-reconciliation-h761.json', h761);
write(base + 'member-year-candidate-event-reconciliation-h761.json', candidate);

const summary = `H761 uses 19/19 exact known-year roster names; minimum slots ${previous.minimum_slots}→${current.minimum_slots}, preferred slots ${previous.preferred_slots}→${current.preferred_slots}; ${minCrossings}/${prefCrossings} known rows cross the respective floors. Full denominator remains unknown.`;
const story = `# H761｜2007 苗場一泊二日旅行：官方預定名單與玩家生活條件\n\n## 範圍與選擇\n\nH761採用官方公告「AKB48と慰安旅行☆in苗場　参加メンバー決定」作為一個**官方預定名單／行程限制**題材。直接重開的AKB48官方頁面列出19名「参加予定メンバー」，說其中板野友美、大島麻衣、河西智美預計因フットサル由10月20日夜晚開始參加；頁面明言名單可能改動。這些都是預定內容，不是實到證據。\n\n官方頁面未顯示原始發文日期。它只寫旅行詳情網站會於2007年10月11日早上更新；來源事件仍保留月級日期2007-10，不把10月11日誤稱原公告日。官方活動名為一泊二日，但出發及返程日未確立。頁面並列出10位未能參加者及原因；本稿只把班表、校務、其他工作／活動、家庭與休息等衝突作抽象設計，不把個人健康資料轉成玩家戲劇。\n\n## 來源能支持與不能支持的內容\n\n- AKB48官方頁直接列出19名預定名單、3位預計較晚加入、名單可能變動，並連到詳情頁；官方頁說詳情網站預定10月11日早上更新。[AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10050540018.html)\n- 公告正文沒有可直接核實的旅行費、售罄時間、完整報名條件、最終名單或參與者名冊。既有綜合claim亦包含一位作者的同期回憶與後來二手轉述；H761不把其中價格、名額或「30分鐘售罄」當作已核實官方事實。\n- 19個官方預定姓名全部映射到現有2007 member-year列。此前H721正確保留「預定不等於出席」而未計attendance；本輪只是把**名單公告本身**另作研究topic，沒有改寫那條attendance判斷。\n\n## 去重選擇與缺口\n\n同批檢視三個索引family：苗場19人可映射19個2007年度列且題材尚未計入；2016沖繩Team 8 47人已各有同一topic，拒絕重複；2019紅白世界選拔有48條彩排名單連結，但除已記錄的Center外，排練名單不能證明個人完成播出，暫不攤派。故選苗場，並把owner credit嚴格命名為「官方預定名單公告」。\n\n## 可寫成的玩家遭遇（仍未接入runtime）\n\n玩家在2007年可能從官方blog得知偶像巴士旅行，也可能根本未看見公告。事件只呈現已核實的名單與時間限制，讓人生資源自己決定是否再查：\n\n1. **先觀望**：你把10月11日詳情頁更新記下來，先和家人／室友討論兩日行程，再看時間及預算是否容許；此刻不需購買。\n2. **假期卡住**：你是學生、週末輪班者或需要照顧家人的粉絲，詢問能否換班／安排家事；若不行便略過，不因此失去粉絲興趣。\n3. **距離太遠**：你住在地方城市或海外，交通與住宿資訊未核、請假亦未定，先保存官方公告，等更多可靠資料或只聽歌。\n4. **晚入坑／不觸發**：你當時不追AKB，數年後才在年表看到此事；回顧以「官方曾公布過預定名單」呈現，絕不虛構玩家到場回憶。\n\n可形成的記憶不是「你一定去過」，而是「那時你曾考慮要不要為一趟周末旅行改變生活安排」；若玩家從未考慮或不感興趣，便不生成這條記憶。後續粉絲回憶只能以來源歸因，價錢與售罄傳聞不作遊戲硬條件。\n\n## 人年與進度核算\n\n${summary}\n\n| 指標 | H760基線 | H761後 |\n|---|---:|---:|\n| 已知人年列 | ${previous.known_rows.toLocaleString()} | ${current.known_rows.toLocaleString()} |\n| Minimum達標／未達標／欠槽 | ${previous.minimum_meet}／${previous.minimum_below}／${previous.minimum_slots.toLocaleString()} | ${current.minimum_meet}／${current.minimum_below}／${current.minimum_slots.toLocaleString()} |\n| Preferred達標／未達標／欠槽 | ${previous.preferred_meet}／${previous.preferred_below}／${previous.preferred_slots.toLocaleString()} | ${current.preferred_meet}／${current.preferred_below}／${current.preferred_slots.toLocaleString()} |\n| 本輪owner links | — | ${assignments.length} |\n| 完整分母／整體百分比 | unknown／null | unknown／null |\n\n這些是source-backed owner index差額，不代表玩法完成率或已驗實玩。Runtime凍結、存檔／replay、UI、事件觸發與分支均未更改或測試。唯一允許驗證器：\`node scripts/validate-r15-research.mjs\`。\n`;
writeText('docs/research/akb-2007-naeba-planned-roster-overlay-h761.md', story);

const history = read('config/qa/history-interaction-matrix.json');
if (history.rows.some(row => row.id === 'H761')) throw new Error('H761 history row already exists.');
history.rows.unshift({
  id: 'H761',
  subject: '2007 苗場一泊二日旅行：官方19人預定名單與生活排程互動草稿',
  year_range: '2007-10',
  claim_ids: ['AKB15-C2233'],
  claim_source: milestoneBase + 'claims.json',
  research_status: '直接重開AKB48官方blog；19個預定名單姓名映射19個已知2007人年。日期只到2007-10，詳情頁預定10月11日更新不是原文發佈日；價格／售罄及實到名單不採信。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'not run; runtime frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  acceptance_contract: '只呈現官方預定名單與已公開行程限制；玩家可查詳情、和家庭／工作排班商量、等待、略過或日後回顧。公告不是實到／購票／成員互動保證；保留不觸發及未入坑路線。',
  evidence: ['AKB15-S2116', 'AKB15-C2233', eventId, 'docs/research/akb-2007-naeba-planned-roster-overlay-h761.md', base + 'member-year-owner-target-reconciliation-h761.json'],
  known_member_year_matches: 19,
  source_named_unique_people: 19,
  unmatched_year_rows: 0,
  shared_event_families: 1,
  owner_assignments_added: assignments.length,
  owner_minimum_after: { known_rows: current.known_rows, rows_meeting: current.minimum_meet, rows_below: current.minimum_below, assignment_slots: current.minimum_slots, full_member_year_denominator: null },
  owner_preferred_after: { known_rows: current.known_rows, rows_meeting: current.preferred_meet, rows_below: current.preferred_below, assignment_slots: current.preferred_slots, full_member_year_denominator: null },
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
});
history.counts.rows++;
history.counts.checks++;
history.counts.reference_study_only++;
history.overall_completion_percentage = null;
history.member_year_denominator = null;
write('config/qa/history-interaction-matrix.json', history);

const budget = read('config/qa/content-budget-matrix.json');
budget.as_of = '2026-11-26';
budget.latest_2007_naeba_member_year_overlay_h761 = {
  status: 'research_only_official_planned_roster_announcement_overlay',
  evidence: base + 'member-year-owner-target-reconciliation-h761.json',
  candidate_crosswalk: base + 'member-year-candidate-event-reconciliation-h761.json',
  report: 'docs/research/akb-2007-naeba-planned-roster-overlay-h761.md',
  event_family_id: eventId,
  official_planned_people: 19,
  known_2007_year_rows_matched: matched.length,
  unmatched_names: [],
  distinct_event_families: 1,
  owner_assignments_added: assignments.length,
  current_known_member_year_rows: current.known_rows,
  minimum_before: { meet: previous.minimum_meet, below: previous.minimum_below, slots: previous.minimum_slots },
  minimum_after: { meet: current.minimum_meet, below: current.minimum_below, slots: current.minimum_slots },
  preferred_before: { meet: previous.preferred_meet, below: previous.preferred_below, slots: previous.preferred_slots },
  preferred_after: { meet: current.preferred_meet, below: current.preferred_below, slots: current.preferred_slots },
  minimum_slots_reduced: minSlotsReduced,
  preferred_slots_reduced: prefSlotsReduced,
  minimum_floor_crossings: minCrossings,
  preferred_floor_crossings: prefCrossings,
  tier_effect: tiers,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_verified: false,
  validation_result: 'pending',
};
budget.overall_completion_percent = null;
write('config/qa/content-budget-matrix.json', budget);

const topUpdates = [
  ['README.md', `# 最新研究批次 H761｜2007 苗場巴士旅行預定名單與人年交叉\n\n官方Blog直接列出19位「參加予定」成員，19位均映射至已知2007人年；本題只計官方預定名單公告，不推論實際出席。Minimum ${previous.minimum_meet}/${previous.minimum_below}/${previous.minimum_slots} → ${current.minimum_meet}/${current.minimum_below}/${current.minimum_slots}；preferred ${previous.preferred_meet}/${previous.preferred_below}/${previous.preferred_slots} → ${current.preferred_meet}/${current.preferred_below}/${current.preferred_slots}。完整分母unknown，overall percent null。遊戲內容仍research-only，runtime未改。詳見[研究稿](docs/research/akb-2007-naeba-planned-roster-overlay-h761.md)與[QA](docs/qa/h761-report.md)。\n\n---\n\n`],
  ['RESEARCH_REPORT.md', `# 最新研究批次 H761｜苗場一泊二日巴士旅行：預定名單公告\n\n直接重開AKB48官方頁，19位來源具名者全部映射至已知2007 member-year。本批只記錄官方「參加予定」名單與行程限制，不升格為實到、購票、玩家接觸或成員私下互動。沒有採用未在官方頁核實的價錢／售罄說法。已知人年owner差額：minimum ${previous.minimum_meet}/${previous.minimum_below}/${previous.minimum_slots} → ${current.minimum_meet}/${current.minimum_below}/${current.minimum_slots}；preferred ${previous.preferred_meet}/${previous.preferred_below}/${previous.preferred_slots} → ${current.preferred_meet}/${current.preferred_below}/${current.preferred_slots}。完整分母unknown，整體比例null。\n\n詳見[H761研究稿](docs/research/akb-2007-naeba-planned-roster-overlay-h761.md)、[QA](docs/qa/h761-report.md)、[owner reconciliation](data/research/2026-10-25-member-chronology/member-year-owner-target-reconciliation-h761.json)。\n\n---\n\n`],
  ['PROGRESS.md', `# 最新進度 H761｜2007 苗場旅行預定名單owner overlay\n\n## 基線 → 本輪新增\n- H760後已知人年1,332；minimum ${previous.minimum_meet}達標／${previous.minimum_below}未達／${previous.minimum_slots}欠槽；preferred ${previous.preferred_meet}／${previous.preferred_below}／${previous.preferred_slots}；完整分母unknown。Runtime凍結growth-0.90.0／moments v79／members v43／schema1。\n- 直接重開官方Blog：19名預定成員、3人預計10月20日晚間才加入，名單可變；官方只顯示詳情頁預定10月11日早上更新，原Blog發文日unknown。\n- 19/19姓名映射既有2007人年；本輪以一項「官方預定名單公告」topic新增${assignments.length}研究側owner links。H721不推論attendance的判斷保留；本批不修改central rows或原member-year flags。\n- H761後minimum ${current.minimum_meet}／${current.minimum_below}／${current.minimum_slots}；preferred ${current.preferred_meet}／${current.preferred_below}／${current.preferred_slots}；減少minimum ${minSlotsReduced}槽、preferred ${prefSlotsReduced}槽；${minCrossings}/${prefCrossings}個已知列跨線。\n\n## 證據／驗證\n- 官方頁：[AKB48と慰安旅行☆in苗場　参加メンバー決定](https://ameblo.jp/akihabara48/entry-10050540018.html)。19人預定名單只作公告topic；價格、售罄時間、最終名單／實到未核實而不使用。\n- [H761研究稿](docs/research/akb-2007-naeba-planned-roster-overlay-h761.md)、[QA](docs/qa/h761-report.md)、[owner sidecar](data/research/2026-10-25-member-chronology/member-year-owner-target-reconciliation-h761.json)、[候選交叉表](data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h761.json)。\n- 待跑唯一允許的research validator；不得跑TS/build/tests/browser/gameplay/save/load/replay。\n\n## 未完成／下一步\n- 名冊完整人年分母unknown；本題未驗runtime/UI/存檔/replay/實玩。完成研究驗證後，繼續由既有可比候選挑一個去重有效、能減少現存差額的題材；不以舊事件候選池封閉代表全史完成。\n\n---\n\n`],
  ['TASKS.md', `# 最新任務 H761｜2007 苗場官方預定名單研究overlay\n\n- [x] 直接重開AKB官方Blog；抽取19名預定成員、三名預定晚到及公告中的時間／行程限制。\n- [x] 將官方頁明示的「予定／名單可變」與實際出席分開；保留原文日期unknown與詳情頁更新時點。\n- [x] 交叉19/19既有2007人年，以一個公告topic建立owner overlay；H721 attendance缺證結論不被改寫。\n- [x] 完成去重比較、生活條件互動稿、研究QA、矩陣與H761 prewrite備份；資料仍research-only。\n- [ ] 執行唯一允許的研究驗證器，記錄baseline/current差異並更新交接。\n- [ ] 繼續既有候選family核對；runtime/存檔/replay/遊玩仍未驗，維持凍結線。\n\n---\n\n`],
  ['CODEX_HANDOFF.md', `# 最新交接 H761｜2007 苗場預定名單公告owner overlay\n\n- Runtime frozen growth-0.90.0／moments v79／members v43／schema1。H761只新增靜態sidecars、研究稿、QA、矩陣與交接；raw coverage、central source/claim/event/member-event records、counted flags、runtime、save/replay未改；runtime_verified=false。\n- AKB官方頁直接重開：19位「參加予定」姓名全映射已知2007 rows；3人預計由10月20日夜間開始加入；名單可變。原blog timestamp unknown；詳情頁更新10月11日上午不是原post date。價格／售罄及as-run皆不作已確認事實。\n- H760 baseline minimum ${previous.minimum_meet}/${previous.minimum_below}/${previous.minimum_slots}、preferred ${previous.preferred_meet}/${previous.preferred_below}/${previous.preferred_slots}；H761 after minimum ${current.minimum_meet}/${current.minimum_below}/${current.minimum_slots}、preferred ${current.preferred_meet}/${current.preferred_below}/${current.preferred_slots}；新owner links ${assignments.length}，完整分母null。\n- H721以出席無證據為由不計記錄仍正確；H761將公開名單公告另定為一個source-backed topic，不將公告變成出席或互動。\n- 唯一允許驗證：\`node scripts/validate-r15-research.mjs\`。不要跑TS/build/tests/browser/gameplay/save/load/replay。\n\n---\n\n`],
  ['DEBUG_HANDOFF.md', `# 最新Debug交接 H761｜研究overlay only\n\n- Runtime凍結growth-0.90.0／moments v79／members v43／schema1。H761新增19個靜態owner links，raw member-year／source／claim／event／member-event rows及flags未改；無遊戲或存檔變更；runtime_verified=false。\n- 唯一直接來源：AKB官方Blog S2116，標題「AKB48と慰安旅行☆in苗場　参加メンバー決定」。19 planned names精確對應19個已知2007 rows；3人預計晚加入；名單可能變更。原發文日期unknown，價格／售罄／實到不確定。\n- H721舊決定只否定attendance credit；H761只計公告topic，保持可追溯與非attendance scope。\n- H760 before minimum ${previous.minimum_meet}/${previous.minimum_below}/${previous.minimum_slots}，preferred ${previous.preferred_meet}/${previous.preferred_below}/${previous.preferred_slots}；H761 after minimum ${current.minimum_meet}/${current.minimum_below}/${current.minimum_slots}，preferred ${current.preferred_meet}/${current.preferred_below}/${current.preferred_slots}；known rows 1,332；full denominator null。\n- 唯一可執行驗證命令：\`node scripts/validate-r15-research.mjs\`；不得跑build/tests/browser/gameplay/save/load/replay。驗證研究索引不表示實玩。\n\n---\n\n`],
];
for (const [relative, prefix] of topUpdates) writeText(relative, prefix + fs.readFileSync(path.join(root, relative), 'utf8'));

const qa = `# H761 QA｜2007 苗場官方預定名單研究overlay\n\n## 驗收範圍\n\n- 官方AKB48 Blog文章直接重開，來源正文標題及19名「参加予定」名單可讀；3人預計10月20日晚間加入，名單可變。\n- 19名均精確映射到現有2007人年；新增${assignments.length} research owner links，使用單一公告topic。\n- 同一苗場事件H721 attendance未證明的舊結論保留；新topic描述的是名單公告，並非出席。沒有修改中心來源、claim、event、member-event、member-year、counted flag或runtime。\n- 去重：2016沖繩47人同題已計；2019紅白其餘排練名單沒有個人as-run證據；兩者不重覆新增。\n\n## 目標核算\n\n| 指標 | H760之前 | H761之後 |\n|---|---:|---:|\n| Known member-year rows | ${previous.known_rows} | ${current.known_rows} |\n| Minimum meet / below / slots | ${previous.minimum_meet} / ${previous.minimum_below} / ${previous.minimum_slots} | ${current.minimum_meet} / ${current.minimum_below} / ${current.minimum_slots} |\n| Preferred meet / below / slots | ${previous.preferred_meet} / ${previous.preferred_below} / ${previous.preferred_slots} | ${current.preferred_meet} / ${current.preferred_below} / ${current.preferred_slots} |\n| Added announcement links | — | ${assignments.length} |\n| Minimum / preferred gap rows reduced | — | ${minSlotsReduced} / ${prefSlotsReduced} |\n| Minimum / preferred floor crossings | — | ${minCrossings} / ${prefCrossings} |\n| Full denominator | null | null |\n\n## Evidence and scope\n\n- Direct source: [AKB48 Official Blog, 苗場バスツアー参加メンバー発表](https://ameblo.jp/akihabara48/entry-10050540018.html).\n- Original blog post date is not displayed. The page says the linked details site would update on October 11 morning; do not use that as the blog publication date. Indexed event precision remains month-level.\n- No verified fare, booking terms, sold-out time, final roster, actual attendance, ticket result, fan access or player outcome is claimed. Sensitive individual health reasons are not included in narrative branches.\n- Research validation pending; after run record the R15 current/diff paths here. No runtime, save/replay, UI, browser or gameplay verification is authorized.\n`;
writeText('docs/qa/h761-report.md', qa);

console.log(JSON.stringify({ event_id: eventId, planned_names: rosterRows.length, matched: matched.length, unmatched: unmatched.length, owner_assignments: assignments.length, local_before: localBefore, global_before: previous, global_after: current, minimum_gap_rows_reduced: minSlotsReduced, preferred_gap_rows_reduced: prefSlotsReduced, minimum_floor_crossings: minCrossings, preferred_floor_crossings: prefCrossings, tier_effect: tiers }, null, 2));

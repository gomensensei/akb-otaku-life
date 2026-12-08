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
const backupRoot = 'output/h762/prewrite-2026-11-26';
const backupFiles = ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json'];
if (!fs.existsSync(path.join(root, backupRoot, 'manifest.json'))) {
  const manifest = [];
  for (const relative of backupFiles) {
    const bytes = fs.readFileSync(path.join(root, relative));
    const backup = path.join(root, backupRoot, relative.replaceAll('/', '__'));
    fs.mkdirSync(path.dirname(backup), { recursive: true });
    fs.writeFileSync(backup, bytes);
    manifest.push({ path: relative, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(), size: bytes.length });
  }
  write(path.join(backupRoot, 'manifest.json'), manifest);
}

const eventId = 'akb-2007-ashimoto-terrestrial-and-digital-radio-launch-schedule';
const topicGroup = 'akb48_2007_ashimoto_radio_program_launch_and_first_week_schedule';
const event = read(milestoneBase + 'events.json').find(row => row.id === eventId);
if (!event) throw new Error('Missing indexed radio schedule event.');
const coverage = read(base + 'member-year-coverage.json');
const yearRows = coverage.member_years;
const yearIndex = new Map(yearRows.map(row => [row.member_id + '@' + row.year, row]));
const rawCandidates = read(milestoneBase + 'member-events.json').filter(row => row.related_event_id === eventId);
const resolved = rawCandidates.filter(row => row.member_id && row.member_name_ja !== '佐藤');
const unresolved = rawCandidates.filter(row => !row.member_id || row.member_name_ja === '佐藤');
if (rawCandidates.length !== 6 || resolved.length !== 5 || unresolved.length !== 1 || unresolved[0].member_name_ja !== '佐藤') {
  throw new Error('The source-abbreviated first-week roster changed; recheck identity mapping.');
}
const h753 = read(base + 'member-year-owner-target-materialization-h753.json');
const h753Rows = new Map(h753.rows.map(row => [row.member_year_id, row]));
const ownerTopics = new Map();
const putOwner = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!ownerTopics.has(key)) ownerTopics.set(key, new Set());
  ownerTopics.get(key).add(topicId);
};
for (const row of read(base + 'member-year-runtime-overlay-reconciliation-h671.json').assignments) putOwner(row.member_id, row.year, row.moment_id);
for (const batch of ['741', '743', '744', '745']) {
  const item = read(base + `member-year-candidate-event-reconciliation-h${batch}.json`);
  for (const [index, row] of (item.credits || []).entries()) putOwner(row.member_id, row.year, row.topic_group || row.member_event_candidate_id || (row.member_event_candidate_ids || []).join('+') || `H${batch}:${row.member_id}@${row.year}:${index}`);
}
for (const batch of ['747', '748', '749', '750', '751', '752', '757', '758', '759', '760', '761']) {
  const item = read(base + `member-year-owner-target-reconciliation-h${batch}.json`);
  const rows = batch === '747' ? item.h747_assignments : batch === '748' ? item.changed_member_years : item[`h${batch}_member_year_topic_assignments`];
  for (const [index, assignment] of (rows || []).entries()) {
    const yearRow = assignment.member_id ? yearIndex.get(assignment.member_id + '@' + assignment.year) : yearRows.find(row => row.name_ja === assignment.member_name_ja && row.year === assignment.year);
    if (!yearRow) throw new Error(`Cannot map previous assignment H${batch}/${index}.`);
    putOwner(yearRow.member_id, assignment.year, assignment.topic_group_id || `H${batch}:${yearRow.member_id}@${assignment.year}:${index}`);
  }
}
for (const row of yearRows) {
  const topics = ownerTopics.get(row.member_id + '@' + row.year);
  if (topics) for (const raw of row.counted_topic_ids || []) topics.delete(raw);
}

const previous = read(base + 'member-year-owner-target-reconciliation-h761.json').current;
const assignments = resolved.map(candidate => {
  const row = yearIndex.get(candidate.member_id + '@2007');
  if (!row) throw new Error('No known 2007 row for ' + candidate.member_name_ja);
  const target = h753Rows.get(row.id);
  const prior = ownerTopics.get(row.member_id + '@2007') || new Set();
  if (!target) throw new Error('Missing target materialization ' + row.id);
  if (prior.has(topicGroup) || (row.counted_topic_ids || []).includes(topicGroup)) throw new Error('Duplicate radio topic for ' + row.id);
  const before = row.counted_topic_count + prior.size;
  const after = before + 1;
  return {
    member_year_id: row.id,
    member_id: row.member_id,
    member_name_ja: row.name_ja,
    source_name_form: candidate.participation_role?.match(/source form: ([^;]+)/)?.[1] || candidate.member_name_ja,
    year: 2007,
    cohort_label: row.cohort_label,
    tier: target.tier,
    topic_group_id: topicGroup,
    candidate_event_ids: [eventId],
    existing_member_event_candidate_ids: [candidate.id],
    source_ids: ['AKB15-S315', 'AKB15-S2096'],
    claim_ids: ['AKB15-C2215', 'AKB15-C2216'],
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
    evidence_scope: 'One group-level first-week schedule topic. Source abbreviations are linked only where the existing roster crosswalk already resolves one identity; this is not an as-run appearance or member-specific highlight.',
  };
});
const missingYear = unresolved.map(candidate => ({ source_name_form: '佐藤', source_candidate_id: candidate.id, member_id: null, year: 2007, disposition: 'unresolved_identity_no_member_year_assignment', reason: 'The official first-week schedule uses surname-only 佐藤; multiple in-period identities are possible. Do not guess.' }));
const tally = rows => {
  const out = { minimum_meet: 0, minimum_below: 0, minimum_slots: 0, preferred_meet: 0, preferred_below: 0, preferred_slots: 0 };
  for (const row of rows) {
    if (row.before_effective_owner_topics >= row.minimum) out.minimum_meet++;
    else { out.minimum_below++; out.minimum_slots += row.minimum_gap_before; }
    if (row.before_effective_owner_topics >= row.preferred) out.preferred_meet++;
    else { out.preferred_below++; out.preferred_slots += row.preferred_gap_before; }
  }
  return out;
};
const localBefore = tally(assignments);
const minCrossings = assignments.filter(row => row.minimum_gap_before === 1).length;
const prefCrossings = assignments.filter(row => row.preferred_gap_before === 1).length;
const minReduced = assignments.filter(row => row.minimum_gap_before > 0).length;
const prefReduced = assignments.filter(row => row.preferred_gap_before > 0).length;
const current = {
  known_rows: previous.known_rows,
  minimum_meet: previous.minimum_meet + minCrossings,
  minimum_below: previous.minimum_below - minCrossings,
  minimum_slots: previous.minimum_slots - minReduced,
  preferred_meet: previous.preferred_meet + prefCrossings,
  preferred_below: previous.preferred_below - prefCrossings,
  preferred_slots: previous.preferred_slots - prefReduced,
  full_denominator: null,
};
const tiers = ['historical_kami8', 'early_1_to_7_and_1_5', 'general_other_paths'].map(tier => {
  const rows = assignments.filter(row => row.tier === tier);
  return { tier, assignments: rows.length, minimum_gap_rows_reduced: rows.filter(row => row.minimum_gap_before > 0).length, minimum_floor_crossings: rows.filter(row => row.minimum_gap_before === 1).length, preferred_gap_rows_reduced: rows.filter(row => row.preferred_gap_before > 0).length, preferred_floor_crossings: rows.filter(row => row.preferred_gap_before === 1).length };
});

const owner = {
  schema: 'akb-member-year-owner-target-reconciliation-v1', id: 'H762', created_at: '2026-11-26', status: 'research_only_pending_validation', source_checkpoint: 'H761',
  selected_event_family_id: eventId, topic_group_id: topicGroup, previous, current,
  cumulative_overlay_assignments: (read(base + 'member-year-owner-target-reconciliation-h761.json').cumulative_overlay_assignments || 0) + assignments.length,
  h762_member_year_topic_assignments: assignments, unresolved_source_names: missingYear,
  raw_coverage_modified: false, raw_member_event_counted_flags_modified: false, runtime_verified: false,
  denominator: { known_member_year_rows: 1332, verified_full_member_year_denominator: null, overall_completion_percent: null },
  rules: { general_member_year: { minimum: 3, preferred: 5 }, numbered_1_to_7_and_1_5: { minimum: 5, preferred: 5 }, historical_kami8: { minimum: 8, preferred: 8, classification: 'project-defined tier; overrides intake label' }, owner_unit: 'one unique group schedule topic per known member_id×year', no_forced_follow_up: true },
  calculation: { method: 'Reconstruct prior owner assignments through H761 and add the official program-launch schedule once for each of five source forms already linked to an exact member identity and known 2007 row.', unique_resolved_schedule_names: resolved.length, unresolved_surname_only_names: missingYear.length, local_before: localBefore, minimum_gap_reduction: minReduced, minimum_floor_crossings: minCrossings, preferred_gap_reduction: prefReduced, preferred_floor_crossings: prefCrossings, tier_effect: tiers, full_member_year_denominator: null },
  changes: { new_sources: 0, new_claims: 0, new_group_events: 0, new_member_event_candidates: 0, new_member_year_rows: 0, raw_rows_modified: 0, runtime_moments_added: 0, new_playable_events: 0 },
  validation: { status: 'pending', command: 'node scripts/validate-r15-research.mjs' },
};
const candidate = {
  schema: 'akb-member-year-candidate-event-reconciliation-v1', id: 'H762-2007-ashimoto-radio-launch-schedule-crosswalk', created_at: '2026-11-26', status: 'research_only_pending_validation', runtime_verified: false,
  scope: 'One group-level radio launch schedule and first-week roster topic; terrestrial and digital time windows are access branches within one program topic, not separate member-year events.',
  selection: { method: 'Choose a distinct, primary-source-backed media topic after H761; prefer history and access diversity even if it closes no remaining minimum slot, and make that zero-gap effect explicit.', candidate_families_reviewed: 2, selected_family_id: eventId, selected_topic_group: topicGroup, candidate_comparison: [
    { event_family_id: eventId, source_named_first_week_forms: 6, resolved_known_2007_rows: 5, unresolved: ['佐藤'], incremental_minimum_gap_rows: minReduced, disposition: 'selected_as_group_media_schedule_topic', evidence: 'AKB15-S315 and AKB15-S2096; official schedule and later broadcaster retrospective.' },
    { event_family_id: 'akb-2007-naeba-one-night-two-day-fan-bus-tour', source_named_planned_roster: 19, known_2007_rows: 19, already_credited_by_h761: 19, incremental_assignments: 0, disposition: 'reject_duplicate_in_current_batch', evidence: 'H761 announcement overlay; different topic family, but no second credit to the same Naeba roster.' },
  ] },
  verified_schedule: { page_heading: '2007/09/26', original_publication_timestamp: null, terrestrial_program: '文化放送「レコメン」内、毎週月曜日23:35–23:50、初回予定2007-10-01', digital_program: '毎週水曜日21:00–21:30、初回予定2007-10-03', website_bonus_video: 'Sony page advertised a Culture Broadcasting website bonus video; historical actual availability/access unknown', first_week_source_names: ['大島麻', '大島優', '前田', '野呂', '佐藤', '秋元'], second_week_source_names: ['大島麻', '大島優', '河西', '小野', '宮澤'], mapped_first_week_names: assignments.map(row => ({ source_form: row.source_name_form, member_name_ja: row.member_name_ja, member_year_id: row.member_year_id })), unresolved: missingYear, later_broadcaster_run_interval: '2007-10 to 2012-03 (month-level retrospective)', as_run_confirmation_of_exact_first_slot: false, source_ids: ['AKB15-S315', 'AKB15-S2096'], claim_ids: ['AKB15-C2215', 'AKB15-C2216'] },
  story_design_research_only: { status: 'design_research_only_not_runtime_wired_or_playtested', event_title: '深夜15分鐘，還是數位版30分鐘？AKB廣播節目的啟播排程', one_topic_rule: 'The Monday terrestrial slot, Wednesday digital slot, first-week names and advertised bonus video are one program-launch schedule topic. Do not count format variants or weekly episodes as separate per-member topics.', branches: [
    { id: 'check_radio_access', condition: 'The player notices the schedule and has access to a radio/service that can be checked.', outcome: 'Check the local schedule and receiver without assuming geographic coverage or overseas eligibility; decide whether either announced window fits.' },
    { id: 'student_sleep_conflict', condition: 'The player studies early or has family rules about late-night listening.', outcome: 'Choose the 15-minute window only if feasible, ask household members about the shared radio, or skip without losing fan progress.' },
    { id: 'shift_worker_miss', condition: 'A shift overlaps Monday late night or Wednesday evening.', outcome: 'The announced slot may conflict with work. No replay is promised because historical archive availability is unknown; the player can keep the schedule note or let it pass.' },
    { id: 'remote_listener_uncertain', condition: 'The player lives outside likely broadcast areas or overseas.', outcome: 'Investigate local service availability; if uncertain, wait or skip. No reception, stream, bonus-video access or later archive is guaranteed.' },
    { id: 'late_fan_or_no_trigger', condition: 'The player joins after 2007 or ignores this media notice.', outcome: 'Do not manufacture a 2007 listening memory. A 2025 broadcaster retrospective may be encountered only later and supports the broad program run period, not the exact first broadcast.' },
  ], no_real_member_dialogue_or_private_response: true, runtime_status: 'research_only' },
  reconciliation: { source_names: 6, exact_resolved_identities: 5, unresolved_identity_names: ['佐藤'], matched_known_2007_rows: assignments.length, owner_assignments_added: assignments.length, central_rows_added: 0, raw_flags_changed: false, actual_broadcast_or_player_listening_inferred: false },
  verification: { Sony_schedule_directly_reopened: true, broadcaster_retrospective_directly_reopened: true, announced_slots_verified_as_schedule: true, exact_slot_as_run: false, geographic_access_verified: false, member_identity_aliases_verified_against_existing_roster_crosswalk: true, research_validator: 'pending', runtime_verified: false },
};

write(base + 'member-year-owner-target-reconciliation-h762.json', owner);
write(base + 'member-year-candidate-event-reconciliation-h762.json', candidate);

const summary = `H762 adds ${assignments.length} exact 2007 first-week schedule links; ${minReduced}/${prefReduced} minimum/preferred gap rows reduced and ${minCrossings}/${prefCrossings} floor crossings. This adds media-topic breadth; deficit totals do not change.`;
const report = `# H762｜2007 年 AKB 廣播節目啟播排程：地上波與數位版的不同生活入口\n\n## 官方排程與核對範圍\n\nSony Music Online Japan 的AKB媒體頁在「2007/09/26」日期標籤下公告，文化放送「レコメン」內的每週一15分鐘節目預定於2007年10月1日23:35–23:50開始；另列每週三21:00–21:30的數位廣播版，從10月3日開始，並宣傳文化放送網站附加影片。這些是當時頁面列出的排程，不是首集如期播出的證明。原始頁面發佈時刻、地上波接收區、數位裝置／服務資格、海外可及與影片實際保存情況均unknown。[Sony Music官方媒體頁](https://www.akb48-web.com/m_media.html)\n\n文化放送2025年回顧確認節目《AKB48 明日までもうちょっと。》的節目期間約為2007年10月至2012年3月；這是播出方的月份級回顧，不能反向證明某位玩家收聽、首播時段如期播出，或名單每週不變。[文化放送官方回顧](https://www.joqr.co.jp/ic/article/155050/)\n\n## 首週名單及身份邊界\n\nSony頁面的首週來源寫法為「大島麻・大島優・前田・野呂・佐藤・秋元」。既有年表交叉只把五個可識別縮寫連到既有身份：大島麻衣、大島優子、前田敦子、野呂佳代、秋元才加；「佐藤」保留未識別，不在佐藤由加理、佐藤夏希等人之間猜名。第二週亦有五個縮寫姓名，但本批只對首週原候補列建立交叉，不把每週名單擴充成每人多個事件。\n\n這一題只記成**一個節目啟播／首週排程topic**。15分鐘地上波、30分鐘數位版本、加值影片與每週後續集數是同一個節目接觸途徑的不同窗口，不拆成數個個人事件。五人都是公告中的排程候選，並非確認實際錄音、播出、收聽或個人粉絲互動。\n\n## 玩家故事草稿（research-only）\n\n- **學生**：23:35時段可能碰到家中作息或翌日上課。玩家可以試問能否聽15分鐘，也可以選擇休息；不把熬夜算作忠誠度。\n- **輪班工作者**：週一晚班或週三家庭責任可能撞上排程。可保存節目資訊或略過；因沒有核實存檔／重播來源，不承諾之後一定聽到。\n- **地方及海外玩家**：先查本地可否收到該服務；若歷史覆蓋不明，就讓資訊停在未知，無法收聽不減粉絲興趣，也不假設當年已有穩定網路重播。\n- **同住家庭**：當時共用收音機、房間或晚間作息，可形成一個生活選擇；不替玩家預設家人反對或支持。\n- **晚入坑／不觸發**：2007年沒看這張排程表的人，不會被補造一段「當年守著收音機」的記憶。2025年播出方回顧可在較晚年份成為檔案接觸，但只交代節目月份級歷史。\n\n## 人年覆蓋效益\n\n${summary}\n\n| 指標 | H761前 | H762後 |\n|---|---:|---:|\n| 已知人年列 | ${previous.known_rows.toLocaleString()} | ${current.known_rows.toLocaleString()} |\n| Minimum達標／未達標／欠槽 | ${previous.minimum_meet}/${previous.minimum_below}/${previous.minimum_slots} | ${current.minimum_meet}/${current.minimum_below}/${current.minimum_slots} |\n| Preferred達標／未達標／欠槽 | ${previous.preferred_meet}/${previous.preferred_below}/${previous.preferred_slots} | ${current.preferred_meet}/${current.preferred_below}/${current.preferred_slots} |\n| 本題可識別成員／未解來源姓氏 | ${assignments.length} | 1（「佐藤」） |\n\n五個對上年份的人年已達目前各自最低／偏好題材線，故缺槽不變；保留本題是因為深夜廣播、數位接觸與工作／睡眠安排是不同於現場活動的媒體入口，並非為了湊數。整體人年分母unknown，不能報總完成率。Runtime與存檔凍結不變；本稿不是已實作或實玩。\n`;
writeText('docs/research/akb-2007-ashimoto-radio-schedule-overlay-h762.md', report);

const history = read('config/qa/history-interaction-matrix.json');
if (history.rows.some(row => row.id === 'H762')) throw new Error('H762 history matrix row already exists.');
history.rows.unshift({ id: 'H762', subject: '2007 AKB48 明日までもうちょっと。啟播排程、地上波／數位版與首週名單', year_range: '2007-09-26/2007-10-03', claim_ids: ['AKB15-C2215', 'AKB15-C2216'], claim_source: milestoneBase + 'claims.json', research_status: '直接重開Sony官方媒體排程與文化放送回顧；確認列示時段／月份級節目期間。首週6個來源縮寫中5人可映射、佐藤未識別；排程不作個人as-run或接收證據。', runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: 'not run; runtime frozen growth-0.90.0 / moments v79 / members v43 / schema1', acceptance_contract: '節目只建一個群體媒體topic；地上波與數位時段為同題材不同接觸窗口。玩家可查本地接收、按學業／輪班／家庭作息選擇、保存或略過；不推測地域覆蓋、重播、實際收聽或成員私下互動。', evidence: ['AKB15-S315', 'AKB15-S2096', 'AKB15-C2215', 'AKB15-C2216', eventId, 'docs/research/akb-2007-ashimoto-radio-schedule-overlay-h762.md', base + 'member-year-owner-target-reconciliation-h762.json'], known_member_year_matches: assignments.length, source_named_unique_people: 6, unmatched_year_rows: 1, shared_event_families: 1, owner_assignments_added: assignments.length, owner_minimum_after: { known_rows: current.known_rows, rows_meeting: current.minimum_meet, rows_below: current.minimum_below, assignment_slots: current.minimum_slots, full_member_year_denominator: null }, owner_preferred_after: { known_rows: current.known_rows, rows_meeting: current.preferred_meet, rows_below: current.preferred_below, assignment_slots: current.preferred_slots, full_member_year_denominator: null }, runtime_moments_added: 0, new_playable_events: 0, runtime_verified_contracts: 0 });
history.counts.rows++; history.counts.checks++; history.counts.reference_study_only++; history.overall_completion_percentage = null; history.member_year_denominator = null;
history.date = '2026-11-26';
write('config/qa/history-interaction-matrix.json', history);
const budget = read('config/qa/content-budget-matrix.json');
budget.as_of = '2026-11-26';
budget.latest_2007_ashimoto_radio_overlay_h762 = { status: 'research_only_official_schedule_topic_overlay', evidence: base + 'member-year-owner-target-reconciliation-h762.json', candidate_crosswalk: base + 'member-year-candidate-event-reconciliation-h762.json', report: 'docs/research/akb-2007-ashimoto-radio-schedule-overlay-h762.md', event_family_id: eventId, first_week_source_names: 6, known_2007_rows_matched: assignments.length, unresolved_names: ['佐藤'], distinct_event_families: 1, owner_assignments_added: assignments.length, current_known_member_year_rows: current.known_rows, minimum_before: { meet: previous.minimum_meet, below: previous.minimum_below, slots: previous.minimum_slots }, minimum_after: { meet: current.minimum_meet, below: current.minimum_below, slots: current.minimum_slots }, preferred_before: { meet: previous.preferred_meet, below: previous.preferred_below, slots: previous.preferred_slots }, preferred_after: { meet: current.preferred_meet, below: current.preferred_below, slots: current.preferred_slots }, minimum_slots_reduced: minReduced, preferred_slots_reduced: prefReduced, minimum_floor_crossings: minCrossings, preferred_floor_crossings: prefCrossings, full_member_year_denominator: null, overall_completion_percent: null, runtime_verified: false, validation_result: 'pending' };
budget.overall_completion_percent = null;
write('config/qa/content-budget-matrix.json', budget);

const prefix = `# H762｜2007 AKB 廣播節目啟播公告與首週排程\n\nSony官方排程列出地上波每週一15分鐘及數位版每週三30分鐘時段；文化放送回顧節目期為2007-10至2012-03。首週縮寫六名中5人可映射到現有2007人年，「佐藤」身份未解。只新增一個共享節目排程topic，不宣稱實際播出、收聽、地域覆蓋或重播。${summary} 完整人年分母unknown。詳見[研究稿](docs/research/akb-2007-ashimoto-radio-schedule-overlay-h762.md)和[QA](docs/qa/h762-report.md)。\n\n---\n\n`;
for (const relative of ['README.md', 'RESEARCH_REPORT.md']) writeText(relative, prefix + fs.readFileSync(path.join(root, relative), 'utf8'));
const progressPrefix = `# 最新進度 H762｜2007 廣播節目排程與媒體入口\n\n## 本輪新增\n- 直接重開Sony Music官方排程及文化放送官方回顧；Sony頁面日期標籤2007/09/26，列10月1日地上波15分鐘與10月3日數位版30分鐘預定時段，文化放送2025回顧支持節目月份級期間2007-10至2012-03。\n- 首週6個縮寫名中5人有既有唯一身份與2007人年；「佐藤」不猜名。地上波／數位版合併一題。\n- ${summary}\n\n## 未完成\n- 個別as-run、收聽、接收地域、數位服務資格及bonus video實際存續均unknown；runtime/UI/存檔/replay/實玩未驗。驗證仍按DEBUG_HANDOFF唯一允許的研究命令。\n\n---\n\n`;
for (const [relative, prefixText] of [['PROGRESS.md', progressPrefix], ['TASKS.md', `# 最新任務 H762｜2007 AKB廣播節目啟播排程研究overlay\n\n- [x] 直接重開Sony官方媒體頁與文化放送節目史回顧；分開公告排程與月份級實際播出區間。\n- [x] 五個首週縮寫身份映射已存在2007人年；「佐藤」保持未識別。\n- [x] 只建一個群體節目topic，把15分鐘地上波與30分鐘數位版保留為兩個接觸窗口，不拆事件。\n- [x] 撰寫地區接收／學業／夜班／家庭作息分支草稿、去重核算及H762 prewrite備份。\n- [ ] 執行唯一研究validator，記錄與H761之差異並同步handoff。\n- [ ] 繼續下一個去重後高價值事件family；此題只擴展媒體多樣性，沒有降低已知缺槽。\n\n---\n\n`], ['CODEX_HANDOFF.md', `# 最新交接 H762｜2007 AKB廣播排程研究overlay\n\n- Frozen runtime維持growth-0.90.0／moments v79／members v43／schema1。只新增靜態sidecar、研究稿、QA及矩陣；未改中央資料、raw member-year、存檔或replay；runtime_verified=false。\n- Sony官方頁直接重開：2007/09/26日期標籤、10/1週一23:35–23:50地上波排程、10/3週三21:00–21:30數位版排程、首週縮寫名單。文化放送官方回顧僅支持2007-10至2012-03月份級節目期；exact first slot as-run未知。\n- 6個來源姓／名形式只將5個既有唯一identity映射至已知2007 rows；「佐藤」不猜。新增5 links；minimum/preferred gap reductions及floor crossings皆0。此為內容種類覆蓋，不是缺口進度。\n- 唯一允許驗證：\`node scripts/validate-r15-research.mjs\`；勿跑TS/build/tests/browser/gameplay/save/load/replay。\n\n---\n\n`], ['DEBUG_HANDOFF.md', `# 最新Debug交接 H762｜靜態媒體排程overlay only\n\n- Runtime凍結growth-0.90.0／moments v79／members v43／schema1。H762只增加5個source-backed 2007首週排程owner links；未改central records、raw flags、member-year、runtime、save/replay。\n- Sony S315排程與文化放送S2096回顧直接重開；時段均為官方列示排程，節目月份期另由2025回顧支持。Sony page的日期標籤不是確認的原文發布時刻。\n- 只識別5人；surname-only 佐藤沒有member ID/year assignment。地域收聽、數位服務、bonus video、精確首播完成均unknown。H761 before/after target totals相同；不報整體百分比。\n- 唯一允許研究驗證：\`node scripts/validate-r15-research.mjs\`。\n\n---\n\n`]]) writeText(relative, prefixText + fs.readFileSync(path.join(root, relative), 'utf8'));
writeText('docs/qa/h762-report.md', `# H762 QA｜2007 AKB廣播節目啟播排程\n\n## 驗收\n- Sony Music官方頁與文化放送回顧直接重開；預定時段與月份級回顧分開。\n- 6名首週縮寫中5名已映射至現存2007人年；「佐藤」保留unresolved。\n- 地上波與數位時段算一個節目topic；無個人播出／玩家收聽推論；raw資料、central rows及runtime未更改。\n- 研究稿將夜班、學業、家庭與regional access改寫為可選條件，不保證收聽、地區覆蓋、網站影片或重播。\n\n## 目標核算\n\n| 指標 | H761之前 | H762之後 |\n|---|---:|---:|\n| Known member-year rows | ${previous.known_rows} | ${current.known_rows} |\n| Minimum meet / below / slots | ${previous.minimum_meet}/${previous.minimum_below}/${previous.minimum_slots} | ${current.minimum_meet}/${current.minimum_below}/${current.minimum_slots} |\n| Preferred meet / below / slots | ${previous.preferred_meet}/${previous.preferred_below}/${previous.preferred_slots} | ${current.preferred_meet}/${current.preferred_below}/${current.preferred_slots} |\n| This batch: source-form names / mapped / unresolved | 6 / ${assignments.length} / ${missingYear.length} | Same batch totals |\n| New minimum/preferred gap reductions | — | ${minReduced}/${prefReduced} |\n| Full denominator | null | null |\n\nR15 validation pending. Only \`node scripts/validate-r15-research.mjs\` is permitted; no build/test/browser/gameplay/save/replay verification.\n`);
console.log(JSON.stringify({event_id:eventId,source_names:rawCandidates.length,mapped:assignments.length,unresolved:missingYear.map(x=>x.source_name_form),local_before:localBefore,global_before:previous,global_after:current,minimum_gap_rows_reduced:minReduced,preferred_gap_rows_reduced:prefReduced,minimum_floor_crossings:minCrossings,preferred_floor_crossings:prefCrossings,tier_effect:tiers},null,2));

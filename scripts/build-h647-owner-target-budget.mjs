import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => {
  const target = resolve(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};

const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const memberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const tiers = read('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const h642 = read('data/research/2026-10-25-akb-milestones/akb-mandatory-first-budget-ledger-h642.json');
const summary = read('output/r15-summary.json');

const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const earlyLabels = new Set(['1期', '2期', '3期', '4期', '5期', '6期', '7期', '1.5期']);
const topicCounts = new Map();
const countedAssignmentRows = new Map();
const ignoredWithoutUsableFamily = [];

for (const event of memberEvents) {
  if (event.member_year_counted !== true) continue;
  const rawYear = event.event_date ?? event.event_year;
  const year = Number(String(rawYear ?? '').slice(0, 4));
  if (!Number.isInteger(year)) continue;
  const memberId = event.member_id;
  if (!memberId) continue;
  const family = event.topic_group ?? event.related_event_id ?? event.id;
  if (!family) {
    ignoredWithoutUsableFamily.push(event.id ?? 'unknown');
    continue;
  }
  const key = `${memberId}|${year}`;
  if (!topicCounts.has(key)) topicCounts.set(key, new Set());
  topicCounts.get(key).add(family);
  countedAssignmentRows.set(key, (countedAssignmentRows.get(key) ?? 0) + 1);
}

function tierFor(member) {
  if (kami8.has(member.name_ja)) return { id: 'historical_kami8', floor: 8, preferred: 8 };
  const labels = new Set(member.cohort_labels ?? []);
  if ([...labels].some((label) => earlyLabels.has(label))) return { id: 'early_1_to_7_and_1_5', floor: 5, preferred: 5 };
  return { id: 'general_member_year', floor: 3, preferred: 5 };
}

const rows = [];
const duplicateIdentityYears = [];
const sourceRows = coverage.member_years ?? [];
const memberById = new Map((coverage.members ?? []).map((member) => [member.id, member]));
const topicCountMismatches = [];
for (const sourceRow of sourceRows) {
  const member = memberById.get(sourceRow.member_id);
  const labels = sourceRow.cohort_labels ?? member?.cohort_labels ?? [sourceRow.cohort_label].filter(Boolean);
  const tier = tierFor({ name_ja: sourceRow.name_ja ?? member?.name_ja, cohort_labels: labels });
  const key = `${sourceRow.member_id}|${sourceRow.year}`;
  const indexedTopics = new Set(sourceRow.counted_topic_ids ?? []);
  const centralTopics = topicCounts.get(key) ?? new Set();
  const centralOnlyTopics = [...centralTopics].filter((topic) => !indexedTopics.has(topic));
  const indexOnlyTopics = [...indexedTopics].filter((topic) => !centralTopics.has(topic));
  const allCurrentTopics = new Set([...indexedTopics, ...centralTopics]);
  const topicCount = allCurrentTopics.size;
  if (sourceRow.counted_topic_count !== indexedTopics.size) {
    topicCountMismatches.push({ member_year_id: sourceRow.id, stored_count: sourceRow.counted_topic_count ?? null, distinct_indexed_topic_id_count: indexedTopics.size });
  }
  rows.push({
    member_year_id: sourceRow.id,
    member_id: sourceRow.member_id,
    member_name_ja: sourceRow.name_ja ?? member?.name_ja ?? null,
    cohort_labels: [...labels],
    year: sourceRow.year,
    target_tier: tier.id,
    minimum_planning_topics: tier.floor,
    preferred_planning_topics: tier.preferred,
    counted_topic_group_ids: [...allCurrentTopics].sort(),
    distinct_counted_topic_groups: topicCount,
    indexed_topic_group_count_before_overlay: indexedTopics.size,
    central_member_event_topic_group_count: centralTopics.size,
    central_only_topic_groups_added: centralOnlyTopics,
    retained_index_only_topic_groups: indexOnlyTopics,
    remaining_topic_assignments_to_floor: Math.max(0, tier.floor - topicCount),
    remaining_topic_assignments_to_preferred: Math.max(0, tier.preferred - topicCount),
    status: topicCount >= tier.floor ? 'meets_planning_floor' : topicCount > 0 ? 'below_floor_with_sources' : 'no_counted_topic_in_index'
  });
}

const seen = new Set();
const uniqueRows = [];
for (const row of rows) {
  const key = `${row.member_id}|${row.year}`;
  if (seen.has(key)) {
    duplicateIdentityYears.push(key);
    continue;
  }
  seen.add(key);
  uniqueRows.push(row);
}

const tiersRollup = {};
for (const row of uniqueRows) {
  const group = tiersRollup[row.target_tier] ??= {
    known_member_year_rows: 0,
    rows_meeting_floor: 0,
    rows_below_floor: 0,
    rows_meeting_preferred: 0,
    remaining_assignment_slots_to_floor: 0,
    remaining_assignment_slots_to_preferred: 0
  };
  group.known_member_year_rows += 1;
  if (row.distinct_counted_topic_groups >= row.minimum_planning_topics) group.rows_meeting_floor += 1;
  else group.rows_below_floor += 1;
  if (row.distinct_counted_topic_groups >= row.preferred_planning_topics) group.rows_meeting_preferred += 1;
  group.remaining_assignment_slots_to_floor += row.remaining_topic_assignments_to_floor;
  group.remaining_assignment_slots_to_preferred += row.remaining_topic_assignments_to_preferred;
}

const annualRollup = {};
for (const row of uniqueRows) {
  const year = String(row.year);
  const item = annualRollup[year] ??= { known_member_year_rows: 0, rows_meeting_floor: 0, rows_below_floor: 0, remaining_assignment_slots_to_floor: 0 };
  item.known_member_year_rows += 1;
  if (row.distinct_counted_topic_groups >= row.minimum_planning_topics) item.rows_meeting_floor += 1;
  else item.rows_below_floor += 1;
  item.remaining_assignment_slots_to_floor += row.remaining_topic_assignments_to_floor;
}

const total = uniqueRows.reduce((out, row) => {
  out.known_member_year_rows += 1;
  if (row.distinct_counted_topic_groups >= row.minimum_planning_topics) out.rows_meeting_floor += 1;
  else out.rows_below_floor += 1;
  if (row.distinct_counted_topic_groups >= row.preferred_planning_topics) out.rows_meeting_preferred += 1;
  out.remaining_assignment_slots_to_floor += row.remaining_topic_assignments_to_floor;
  out.remaining_assignment_slots_to_preferred += row.remaining_topic_assignments_to_preferred;
  out.distinct_member_topic_group_assignments += row.distinct_counted_topic_groups;
  return out;
}, {
  known_member_year_rows: 0,
  rows_meeting_floor: 0,
  rows_below_floor: 0,
  rows_meeting_preferred: 0,
  remaining_assignment_slots_to_floor: 0,
  remaining_assignment_slots_to_preferred: 0,
  distinct_member_topic_group_assignments: 0
});

if (total.known_member_year_rows !== coverage.counts.known_verified_member_year_records) {
  throw new Error(`H647 row count ${total.known_member_year_rows} does not match the source index ${coverage.counts.known_verified_member_year_records}.`);
}

const ledger = {
  schema: 1,
  id: 'H647',
  title: 'Owner-target member-year budget rebase',
  as_of: '2026-11-21',
  data_cutoff: coverage.data_cutoff,
  engine_version: summary.current_runtime_snapshot.engine_version,
  status: 'planning_rebase_research_only',
  runtime_verified: false,
  overall_completion_percent: null,
  baseline: {
    known_member_year_lower_bound: coverage.counts.known_verified_member_year_records,
    unique_member_identity_records_in_coverage: coverage.counts.unique_member_identity_records,
    full_member_year_denominator: null,
    old_derived_index_target_snapshot: coverage.coverage_policy.event_target_tiers,
    current_owner_targets: tiers.owner_target_update
  },
  counted_topic_method: {
    source: ['data/research/2026-10-25-member-chronology/member-year-coverage.json', 'data/research/2026-10-25-akb-milestones/member-events.json'],
    rows_used: memberEvents.filter((row) => row.member_year_counted === true).length,
    grouping: 'union the existing member-year counted_topic_ids with distinct currently counted central member-event topic_group per member identity/year; fallback related_event_id, then event id',
    participant_rule: 'Shared group topics count only where a source-backed member-year assignment is explicitly marked member_year_counted=true.',
    source_claims_or_events_added: 0,
    reconciliation: 'Carry forward valid indexed topic groups omitted by the current central-event subset, and add newly counted central-event topic groups; deduplicate exact topic-group IDs.'
  },
  owner_target_rules: {
    historical_kami8: { target: 8, names: [...tiers.historical_kami8.member_names_ja], note: tiers.historical_kami8.roster_status ?? 'project-defined research tier; not an official historical classification' },
    generation_1_to_7_and_1_5: { floor: 5, preferred: 5 },
    all_other_unified_member_paths: { floor: 3, preferred: 5, includes: ['1期–22期', '1.5期', 'Team 8', '選秀'] },
    group_annual_soft_band: { floor: 5, preferred_maximum: 10, counting_unit: 'distinct event family, not raw card or article count' }
  },
  rebase_result: {
    ...total,
    floor_rows_percent_of_known_lower_bound: Number((total.rows_meeting_floor / total.known_member_year_rows * 100).toFixed(1)),
    preferred_rows_percent_of_known_lower_bound: Number((total.rows_meeting_preferred / total.known_member_year_rows * 100).toFixed(1)),
    percent_semantics: 'Known lower-bound member-year rows only; not full roster, historical or gameplay completion.',
    by_target_tier: tiersRollup,
    by_calendar_year: annualRollup,
    raw_gap_is_event_need: false,
    distinct_event_need: null,
    reason_event_need_unknown: 'Assignment gaps are not unique events: one verified shared occurrence may cover several members, while unverified roster spans and uncatalogued individual works remain unknown.'
  },
  member_year_budget_rows: uniqueRows,
  bounded_work_rule: {
    mandatory_first: ['numbered AKB48 single releases', 'independently dated chart or sales records', 'source-confirmed solo songs/singles', 'dated individual photobooks or comparable public work', 'major group events and public work'],
    deduplicate_by: 'distinct occurrence or release family; article counts, editions, positions and member assignments do not create additional events by themselves',
    candidate_target_multiplier: 2,
    candidate_hard_cap_multiplier: 3,
    multiplier_unit: 'distinct source-backed event-candidate occurrences for a named residual need after mandatory-first and event-family deduplication',
    batch_deadline: 'one pass over existing indexed leads, then one capped source-validation pass; close the batch and return to playable integration',
    stop_conditions: ['residual need is unknown', 'optional group pool is at capacity', 'candidate pool reaches the 3x cap', 'sourceable candidates are exhausted'],
    release_gate: 'Research target tiers are not a blocker for the game release; sparse members may use appropriately evidenced shared group topics and keep explicit gaps.'
  },
  mandatory_core_reference: {
    official_single_catalogue_semantic_mappings: h642.mandatory_core.official_single_catalogue.semantic_release_mappings,
    official_single_catalogue_entries: h642.mandatory_core.official_single_catalogue.catalogue_entries,
    strict_title_date_mappings: h642.mandatory_core.official_single_catalogue.strict_exact_title_and_date_mappings,
    source_bounded_solo_photobook_sample: h642.mandatory_core.solo_and_photobook_sample.bounded_audit_products,
    solo_photobook_sample_is_complete_census: false,
    note: 'Carry forward H642 bounded counts; no new source or completeness claim.'
  },
  current_runtime_baseline: {
    moments: summary.current_runtime_snapshot.runtime_moment_count,
    raw_annual_moment_counts: summary.current_runtime_snapshot.annual_moment_counts_by_available_year,
    raw_five_moment_floor_slots_filled: summary.current_runtime_snapshot.annual_five_moment_floor.filled_slots,
    raw_five_moment_floor_slots_total: summary.current_runtime_snapshot.annual_five_moment_floor.total_slots,
    raw_count_is_distinct_event_family_coverage: false,
    runtime_verified: false
  },
  integrity_notes: {
    duplicate_member_year_rows_dropped_from_rollup: duplicateIdentityYears.length,
    counted_rows_missing_event_family: ignoredWithoutUsableFamily.length,
    stored_topic_count_vs_topic_ids_mismatches: topicCountMismatches.length,
    member_year_rows_with_central_only_topic_groups_added: rows.filter((row) => row.central_only_topic_groups_added.length > 0).length,
    central_only_topic_group_assignments_added: rows.reduce((sum, row) => sum + row.central_only_topic_groups_added.length, 0),
    member_year_rows_with_index_only_topic_groups_retained: rows.filter((row) => row.retained_index_only_topic_groups.length > 0).length,
    index_only_topic_group_assignments_retained: rows.reduce((sum, row) => sum + row.retained_index_only_topic_groups.length, 0),
    missing_rosters_not_reclassified_as_absent: true,
    no_members_or_years_added: true,
    no_runtime_moments_or_save_fields_added: true,
    no_percentage_for_unknown_denominator: true
  }
};

write('data/research/2026-10-25-akb-milestones/akb-member-year-owner-target-budget-h647.json', ledger);

const tierLines = Object.entries(tiersRollup).map(([id, item]) => `| ${id} | ${item.known_member_year_rows} | ${item.rows_meeting_floor} | ${item.rows_below_floor} | ${item.remaining_assignment_slots_to_floor} | ${item.rows_meeting_preferred} | ${item.remaining_assignment_slots_to_preferred} |`).join('\n');
const markdown = `# H647｜依最新目標重算已知 member-year 內容密度\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\nH642已把必納單曲目錄及有限年度例子整理，但 member-year 衍生表仍保留一般成員舊版2／3目標；2026-11-20使用者目標更新為一般3個底線、5個偏好，1–7期與1.5期5個、歷代神8 8個 → 本批只用現有來源連結重新統計已知1,304條下限人年，不增人名、年份、事件或來源，並把缺額明確標成「指派topic格」而非待找事件數 → H647機器清單把舊member-year counted_topic_ids與中央member-events中明確標記計數的topic_group取聯集去重；補入4條2024人年、5個來源連結topic assignments，並保留舊索引已有但中央子集未列出的2009年大島優子Tears Surprise共享topic；未新增中央史實列；指定R15研究validator待驗，遊戲仍未實玩 → 下一步按mandatory-first優先把已有資料接回遊戲；對具名成員／年份的剩餘獨立題目才開2×候選比較、3×硬上限，未量出獨立need即停止搜尋。\n\n## 最新目標下的已知下限盤點\n\n| 優先層 | 已知 member-year | 達底線 | 低於底線 | 缺少topic指派格 | 達偏好目標 | 缺少偏好格 |\n|---|---:|---:|---:|---:|---:|---:|\n${tierLines}\n\n目前已知 member-year 下限為 **${total.known_member_year_rows}**；以新底線計有 **${total.rows_meeting_floor}** 格達標、**${total.rows_below_floor}** 格仍低於底線，已知範圍達標比例為 **${ledger.rebase_result.floor_rows_percent_of_known_lower_bound}%**；這個比例只涵蓋已記錄的下限列，**不是成員全史或遊戲完成率**。全體分母仍 unknown。\n\n新規則下的底線差額為 **${total.remaining_assignment_slots_to_floor} 個topic指派格**，偏好目標差額為 **${total.remaining_assignment_slots_to_preferred} 格**。這些只作索引盤點：一個有證據的團體事件可供多位確實參與者共用，且未核完整名冊的年份不會因此變成缺席或未發生；所以獨立事件need維持 **unknown**，不把差額乘2或3製造龐大待辦。\n\n## 先納入已確定存在的內容，再封閉候選池\n\n必納優先檢查順序為：官方編號單曲；有獨立榜單窗口的銷量／排行紀錄；來源確認的solo歌曲或單曲；有日期的個人写真集等公開作品；主要團體活動及公開作品。同一發行／紀錄家族只算一個topic；不同日期且各自有意義的榜單結果才可分開。既有H642的70/70單曲語義對應及10項solo／写真有限樣本繼續沿用，但後者不是完整產品普查。\n\n對每一個**具名且量得出的剩餘獨立事件need**，先查一次既有索引，目標比較2倍來源候選，最遲在3倍即封頂；例如真正剩4個獨立故事位，就比8個候選、最多看12個，而不是把1,682個指派格當成1,682個事件。完成一輪索引及一次封頂來源核實後就結束該批。團體年soft band是5–10個去重事件家族；mandatory內容已超出上限時仍全部保留，optional group-news容量設為0。研究目標不阻擋遊戲出版本：稀疏成員用有來源的團體共同事件，沒有事件就明示缺口，不硬湊。\n\n## 實際變更及邊界\n\n- 新增H647機器清單：akb-member-year-owner-target-budget-h647.json。\n- 本批未改原始 member-year-coverage.json，避免改寫舊目標衍生索引及歷史驗收快照。新目標重算使用獨立overlay。\n- 無新增 source／claim／group event／member event／runtime moment；無存檔或版本改動。343張runtime卡與110/110 raw annual floor沿用舊基線；raw卡數不是去重事件家族或實玩率。\n- runtime_verified=false；指定研究驗證器不等遊戲測試。\n`;
writeFileSync(resolve(root, 'docs/research/akb-member-year-owner-target-budget-h647.md'), markdown, 'utf8');

console.log(JSON.stringify({
  id: ledger.id,
  rows: ledger.rebase_result.known_member_year_rows,
  rowsMeetingFloor: ledger.rebase_result.rows_meeting_floor,
  rowsBelowFloor: ledger.rebase_result.rows_below_floor,
  floorAssignmentSlotsRemaining: ledger.rebase_result.remaining_assignment_slots_to_floor,
  preferredAssignmentSlotsRemaining: ledger.rebase_result.remaining_assignment_slots_to_preferred,
  tiers: tiersRollup,
  duplicateMemberYearRows: duplicateIdentityYears.length,
  missingFamilyRows: ignoredWithoutUsableFamily.length
}, null, 2));

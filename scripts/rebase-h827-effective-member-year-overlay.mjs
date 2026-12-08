import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const writeJson = (relative, value) => {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const writeText = (relative, value) => {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, value, 'utf8');
};
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();

const files = {
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  h784: 'data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json',
  h789: 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h789.json',
  h825: 'data/research/2026-10-25-member-chronology/member-year-current-owner-floor-rebase-h825.json',
  h826: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-overlay-reconciliation-h826.json',
  priorities: 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
};
const paths = {
  inventory: 'data/research/2026-10-25-member-chronology/member-year-effective-overlay-rebase-h827.json',
  report: 'docs/research/member-year-effective-overlay-rebase-h827.md',
  qa: 'docs/qa/h827-report.md',
  history: 'config/qa/history-interaction-matrix.json',
  budget: 'config/qa/content-budget-matrix.json',
};

const coverage = read(files.coverage);
const h784 = read(files.h784);
const h789 = read(files.h789);
const h825 = read(files.h825);
const h826 = read(files.h826);
const priority = read(files.priorities);
const memberEventRows = read(files.memberEvents);
const sources = read(files.sources);
const claims = read(files.claims);
const sourceIds = new Set(sources.map(row => row.id));
const claimIds = new Set(claims.map(row => row.id));
const currentRows = coverage.member_years;
const currentById = new Map(currentRows.map(row => [row.id, row]));
const h784ById = new Map(h784.complete_rows.map(row => [row.member_year_id, row]));
const historicalKami8 = new Set(priority.historical_kami8.member_names_ja);
const policy = priority.owner_target_update;
const tierFor = row => historicalKami8.has(row.name_ja) || (row.assigned_priority_groups ?? []).includes('historical_kami8')
  ? 'historical_kami8'
  : (row.assigned_priority_groups ?? []).includes('early_1_to_7_and_1_5')
    || (Number.isInteger(row.generation) && row.generation >= 1 && row.generation <= 7)
    || (row.cohort_labels ?? []).some(label => /^1\.5期$/.test(label))
    ? 'early_1_to_7_and_1_5'
    : 'general_member_year';
const target = {
  early_1_to_7_and_1_5: { floor: policy.generation_1_to_7.planning_target, preferred: policy.generation_1_to_7.planning_target },
  historical_kami8: { floor: policy.historical_kami8.planning_target, preferred: policy.historical_kami8.planning_target },
  general_member_year: { floor: policy.general_member_year.planning_floor, preferred: policy.general_member_year.preferred_ceiling },
};
if (new Set(currentRows.map(row => row.id)).size !== currentRows.length) throw new Error('Current coverage has duplicate member-year IDs.');
if (h784.complete_rows.length !== 1376 || h784ById.size !== h784.complete_rows.length) throw new Error('Unexpected H784 source census size.');
if ([...h784ById.keys()].some(id => !currentById.has(id))) throw new Error('H784 contains a member-year missing from current coverage.');

const priorRollup = (rows, includeCurrentTopics = true) => {
  let met = 0;
  let below = 0;
  let minimum = 0;
  let preferred = 0;
  const uniqueAssignments = new Set();
  const annual = {};
  for (const memberRow of rows) {
    const t = target[tierFor(memberRow)];
    const id = memberRow.id;
    const historic = h784ById.get(id);
    const topics = new Set(historic?.counted_topic_group_ids ?? []);
    if (includeCurrentTopics) for (const topicId of memberRow.counted_topic_ids ?? []) topics.add(topicId);
    const n = topics.size;
    for (const topicId of topics) uniqueAssignments.add(`${id}|${topicId}`);
    const short = Math.max(0, t.floor - n);
    const long = Math.max(0, t.preferred - n);
    const hit = n >= t.floor;
    met += hit ? 1 : 0;
    below += hit ? 0 : 1;
    minimum += short;
    preferred += long;
    const y = annual[memberRow.year] ?? (annual[memberRow.year] = { rows: 0, met: 0, below: 0, minimum_slots: 0, preferred_slots: 0 });
    y.rows++;
    y.met += hit ? 1 : 0;
    y.below += hit ? 0 : 1;
    y.minimum_slots += short;
    y.preferred_slots += long;
  }
  return { rows: rows.length, met, below, minimum, preferred, unique_member_topic_assignments: uniqueAssignments.size, annual };
};

const h784Rows = h784.complete_rows.map(row => currentById.get(row.member_year_id));
const h784Reproduced = priorRollup(h784Rows, false);
const h789Known = h789.known_member_year_rows;
if (h784Reproduced.rows !== h789Known.total_rows || h784Reproduced.met !== h789Known.rows_meeting_minimum || h784Reproduced.minimum !== h789Known.minimum_topic_assignment_slots_remaining || h784Reproduced.preferred !== h789Known.preferred_topic_assignment_slots_remaining) {
  throw new Error('H784 full effective census no longer reproduces the published H789 known-row rollup.');
}

const h826Credits = h826.credits;
const overlayById = new Map(currentRows.map(row => [row.id, new Set(h784ById.get(row.id)?.counted_topic_group_ids ?? [])]));
for (const row of currentRows) for (const topicId of row.counted_topic_ids ?? []) overlayById.get(row.id).add(topicId);
const creditStatus = h826Credits.map(credit => {
  const rowId = `${credit.member_id}@${credit.year}`;
  const existing = overlayById.get(rowId);
  if (!existing) throw new Error(`H826 credit lacks current row ${rowId}.`);
  const alreadyCovered = existing.has(credit.topic_id);
  existing.add(credit.topic_id);
  return { credit_id: credit.credit_id, member_year_id: rowId, topic_id: credit.topic_id, already_present_in_h784_or_current_coverage: alreadyCovered, newly_added_to_effective_union: !alreadyCovered };
});
const currentEffective = priorRollup(currentRows);
const adjustedEffective = (() => {
  const result = { rows: 0, met: 0, below: 0, minimum: 0, preferred: 0, unique_member_topic_assignments: 0, annual: {} };
  const owned = new Set();
  for (const row of currentRows) {
    const topics = overlayById.get(row.id);
    const n = topics.size;
    const t = target[tierFor(row)];
    const hit = n >= t.floor;
    result.rows++;
    result.met += hit ? 1 : 0;
    result.below += hit ? 0 : 1;
    result.minimum += Math.max(0, t.floor - n);
    result.preferred += Math.max(0, t.preferred - n);
    for (const topicId of topics) owned.add(`${row.id}|${topicId}`);
    const y = result.annual[row.year] ?? (result.annual[row.year] = { rows: 0, met: 0, below: 0, minimum_slots: 0, preferred_slots: 0 });
    y.rows++;
    y.met += hit ? 1 : 0;
    y.below += hit ? 0 : 1;
    y.minimum_slots += Math.max(0, t.floor - n);
    y.preferred_slots += Math.max(0, t.preferred - n);
  }
  result.unique_member_topic_assignments = owned.size;
  return result;
})();

const eligible2009 = memberEventRows.filter(row => row.event_date?.startsWith('2009-')
  && row.member_year_counted === true
  && row.member_id?.startsWith('akb-person:')
  && row.topic_group
  && row.source_ids?.length
  && row.claim_ids?.length);
let unresolvedSourceRefs = 0;
let unresolvedClaimRefs = 0;
const uniqueLinks = new Map();
for (const row of eligible2009) {
  if (row.source_ids.some(id => !sourceIds.has(id))) unresolvedSourceRefs++;
  if (row.claim_ids.some(id => !claimIds.has(id))) unresolvedClaimRefs++;
  const memberYearId = `${row.member_id}@2009`;
  const key = `${memberYearId}|${row.topic_group}`;
  if (!uniqueLinks.has(key)) uniqueLinks.set(key, {
    member_year_id: memberYearId,
    member_id: row.member_id,
    name_ja: row.member_name_ja,
    topic_id: row.topic_group,
    event_row_ids: [],
    event_ids: new Set(),
    source_ids: new Set(),
    claim_ids: new Set(),
  });
  const link = uniqueLinks.get(key);
  link.event_row_ids.push(row.id);
  link.event_ids.add(row.related_event_id || row.id);
  row.source_ids.forEach(id => link.source_ids.add(id));
  row.claim_ids.forEach(id => link.claim_ids.add(id));
}
const families = new Map();
let noCurrentYearLinks = 0;
let effectiveCovered2009 = 0;
for (const link of uniqueLinks.values()) {
  const covered = currentById.has(link.member_year_id) && overlayById.get(link.member_year_id)?.has(link.topic_id);
  if (!currentById.has(link.member_year_id)) noCurrentYearLinks++;
  else if (covered) effectiveCovered2009++;
  if (!families.has(link.topic_id)) families.set(link.topic_id, {
    topic_id: link.topic_id,
    unique_owner_links: 0,
    event_rows: 0,
    event_ids: new Set(),
    source_ids: new Set(),
    claim_ids: new Set(),
    current_member_year_joins: 0,
    already_in_effective_union: 0,
    missing_from_effective_union: 0,
  });
  const family = families.get(link.topic_id);
  family.unique_owner_links++;
  family.event_rows += link.event_row_ids.length;
  link.event_ids.forEach(id => family.event_ids.add(id));
  link.source_ids.forEach(id => family.source_ids.add(id));
  link.claim_ids.forEach(id => family.claim_ids.add(id));
  if (currentById.has(link.member_year_id)) family.current_member_year_joins++;
  if (covered) family.already_in_effective_union++;
  else if (currentById.has(link.member_year_id)) family.missing_from_effective_union++;
}
const familyRows = [...families.values()].map(row => ({
  topic_id: row.topic_id,
  unique_owner_links: row.unique_owner_links,
  event_rows: row.event_rows,
  duplicate_event_rows_collapsed: row.event_rows - row.unique_owner_links,
  distinct_event_ids: row.event_ids.size,
  distinct_source_ids: row.source_ids.size,
  distinct_claim_ids: row.claim_ids.size,
  current_member_year_joins: row.current_member_year_joins,
  already_in_effective_union: row.already_in_effective_union,
  missing_from_effective_union: row.missing_from_effective_union,
})).sort((a, b) => b.unique_owner_links - a.unique_owner_links || a.topic_id.localeCompare(b.topic_id));

const newestRows = currentRows.filter(row => !h784ById.has(row.id));
const totalFamilyOwnerPairs = uniqueLinks.size;
if (unresolvedSourceRefs || unresolvedClaimRefs) throw new Error(`2009 source-link integrity mismatch: sources ${unresolvedSourceRefs}, claims ${unresolvedClaimRefs}.`);
if (eligible2009.length !== 253 || totalFamilyOwnerPairs !== 249 || families.size !== 23 || noCurrentYearLinks !== 1 || effectiveCovered2009 !== 248) {
  throw new Error(`Unexpected bounded 2009 source census: event rows ${eligible2009.length}, owner/topic ${totalFamilyOwnerPairs}, families ${families.size}, no-year ${noCurrentYearLinks}, covered ${effectiveCovered2009}.`);
}
if (currentEffective.rows !== 1412 || adjustedEffective.rows !== 1412 || adjustedEffective.met !== 622 || adjustedEffective.minimum !== 1541 || adjustedEffective.preferred !== 3023 || adjustedEffective.unique_member_topic_assignments !== 5180) {
  throw new Error(`Unexpected effective rollup: ${JSON.stringify(adjustedEffective)}`);
}

const output = {
  schema: 'akb-effective-member-year-overlay-rebase-h827-v1',
  id: 'H827',
  created_at: new Date().toISOString(),
  status: 'cumulative_known_row_overlay_rebase_research_only; no canonical coverage mutation; no gameplay claim',
  data_cutoff: coverage.data_cutoff,
  inputs: Object.values(files),
  target_policy: {
    early_1_to_7_and_1_5: '5 per evidenced member-year; historical Kami8 identities are assigned to their separate 8-topic tier',
    historical_kami8: '8 per evidenced member-year; project-defined research priority, not an official label',
    general_member_year: '3 minimum / 5 preferred',
  },
  reconciliation_method: {
    prior_cumulative_owner_topics: 'H784 complete_rows counted_topic_group_ids (1,376 rows), which reproduces H789 totals exactly',
    current_canonical_topics: 'Unioned by exact member-year ID and topic string; no source event or canonical coverage row modified',
    h826_credits: 'Deduplicated against prior/current union before rollup',
  },
  prior_h784_h789_reproduced: {
    known_rows: h784Reproduced.rows,
    rows_meeting_floor: h784Reproduced.met,
    rows_below_floor: h784Reproduced.below,
    minimum_assignment_gap_slots: h784Reproduced.minimum,
    preferred_assignment_gap_slots: h784Reproduced.preferred,
    unique_member_year_topic_assignments: h784Reproduced.unique_member_topic_assignments,
    h789_comparison: { rows: h789Known.total_rows, met: h789Known.rows_meeting_minimum, minimum: h789Known.minimum_topic_assignment_slots_remaining, preferred: h789Known.preferred_topic_assignment_slots_remaining },
  },
  current_scope: {
    current_known_rows: currentRows.length,
    prior_h784_rows_present_currently: h784ById.size,
    current_rows_added_since_h784: newestRows.length,
    historical_h784_ids_missing_from_current_coverage: 0,
    raw_h825_coverage_only: { rows_meeting_floor: h825.total.rows_meeting_floor, minimum_assignment_gap_slots: h825.total.minimum_assignment_gap_slots, preferred_assignment_gap_slots: h825.total.preferred_assignment_gap_slots },
  },
  h826_credit_deduplication: {
    credits_reviewed: creditStatus.length,
    already_in_h784_or_current: creditStatus.filter(row => row.already_present_in_h784_or_current_coverage).length,
    new_distinct_overlay_pairs: creditStatus.filter(row => row.newly_added_to_effective_union).length,
    details: creditStatus,
  },
  adjusted_known_row_rollup: {
    rows: adjustedEffective.rows,
    rows_meeting_floor: adjustedEffective.met,
    rows_below_floor: adjustedEffective.below,
    known_row_meeting_rate_percent: Number((adjustedEffective.met / adjustedEffective.rows * 100).toFixed(1)),
    minimum_assignment_gap_slots: adjustedEffective.minimum,
    preferred_assignment_gap_slots: adjustedEffective.preferred,
    unique_member_year_topic_assignments: adjustedEffective.unique_member_topic_assignments,
    annual: adjustedEffective.annual,
    exact_official_member_year_denominator: null,
    overall_completion_percent: null,
    distinct_event_family_need: null,
  },
  bounded_2009_member_event_supply: {
    eligible_source_linked_member_event_rows: eligible2009.length,
    unique_member_year_topic_links: totalFamilyOwnerPairs,
    duplicated_rows_collapsed_within_owner_topic: eligible2009.length - totalFamilyOwnerPairs,
    distinct_topic_groups: families.size,
    matched_current_member_year_rows: totalFamilyOwnerPairs - noCurrentYearLinks,
    owner_topic_pairs_already_in_effective_union: effectiveCovered2009,
    joined_but_missing_from_effective_union: 0,
    owner_topic_rows_without_current_member_year: noCurrentYearLinks,
    source_ids_unresolved: unresolvedSourceRefs,
    claim_ids_unresolved: unresolvedClaimRefs,
    topic_families: familyRows,
    interpretation: 'A bounded existing-index supply count, not 23 playable scenes or a complete 2009 historical denominator. Election progression uses one topic_group across multiple dated event rows; owner links are counted once per person-year-topic.',
  },
  changes: { new_sources: 0, new_claims: 0, new_group_events: 0, new_member_event_rows: 0, new_member_year_rows: 0, canonical_coverage_rows_modified: 0, playable_events_added: 0 },
  runtime_verified: false,
  limitations: [
    'This cumulative owner-topic union is complete only for the indexed H784 census plus current raw rows and the H826 resolved identity credit; it is not an official full-roster denominator.',
    'A 2009 topic group is an indexed research family, not proof of an active playable event, player access, attendance, or reaction.',
    'The 2009 raw gap of 96 owner/topic pairs largely reflects credits in the H784 cumulative census; it is not 96 new facts or 96 current gaps.',
    'Cross-period aliases and any source families absent from the current member-event ledger remain outside this bounded reconciliation.',
  ],
  next_entry: 'Use the updated highest effective annual gap bucket and the finite source-linked topic inventory to select the next year/family. Compare candidate owner-topic supply with the real residual slot count; stop once the 2–3x reserve is met, and keep full denominator and gameplay status unknown.',
};

const familyTable = familyRows.map(row => `| ${row.topic_id} | ${row.unique_owner_links} | ${row.duplicate_event_rows_collapsed} | ${row.distinct_event_ids} | ${row.already_in_effective_union}/${row.current_member_year_joins} | ${row.missing_from_effective_union} |`).join('\n');
const annualTop = Object.entries(adjustedEffective.annual).map(([year, row]) => ({ year: Number(year), ...row })).sort((a, b) => b.minimum_slots - a.minimum_slots || a.year - b.year).slice(0, 8);
const report = `# H827｜把累積owner-topic對照接回當前已知人年基線\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\nH825只看當前coverage檔自身的\`counted_topic_ids\`，得1,412列／577達標／最低1,672／偏好3,179；H826只在這個raw-only基線上加了兩筆credit。這兩個數字都不包含完整的既有歷史owner overlays，不能當最新有效缺口。本輪以H784逐列cumulative census作既有owner-topic底盤，再同目前coverage按精確\`member_year_id + topic_group\`去重合併。\n\n先用H784 1,376列重現H789的562列達標、最低1,671、偏好3,157，三項相符。這些1,376舊列全部仍在目前coverage；目前已知列多36列，總數1,412。合併當前原始topic並接入H826 credit後，結果為**622/1,412已知列達最低目標**、790列未達、最低差額**1,541**、偏好差額**3,023**；known-row達標比例44.0%。這個百分比只描述已知列，不是全體AKB人年完成率。H826兩筆credit有一筆（鈴木紫帆里@2009）已在H784累積名冊，去重後真正新加的是菊地あやか@2007一筆。\n\n## 2009有限供給盤點\n\n在member-event ledger中，2009年具日期、canonical person ID、\`member_year_counted:true\`、source及claim的記錄共253列。按人年與topic_group去重後是249組owner links、23個不同topic families；4列只是同一人年topic重複日期／事件列。249組中248組可接到目前已知2009人年；1組缺目前人年列而排除。248組全已在H784累積census或當前coverage的union中找到，**有效供給缺口是0**，未額外認列2009 credit。\n\n| 已去重topic family | owner links | 重複ledger列 | 不同event IDs | 已在union／可join | 有效缺口 |\n|---|---:|---:|---:|---:|---:|\n${familyTable}\n\n例如選拔總選progression在六個event IDs上有紀錄，但只以同一\`topic_group\`計一次／每位成員年。當前raw coverage表中看似缺失的96組owner-topic pairs，主要是舊H784 cumulative census已收的對照，不是96個新史實或現存空位。\n\n## 目前缺口與有限下一步\n\n| 年份 | 已知人年列 | 達最低目標 | 最低topic assignment slots | 偏好slots |\n|---:|---:|---:|---:|---:|\n${annualTop.map(row => `| ${row.year} | ${row.rows} | ${row.met} | ${row.minimum_slots} | ${row.preferred_slots} |`).join('\n')}\n\n最高有效年度缺口由排序表決定；下一輪只選一個年度，先用既有source-linked ledger盤點最多該年原餘額2–3倍的unique family候選，到頂即停。assignment slots不是unique event families；如果未去重前無法估family母數，繼續保持null。\n\n## 實際核對與限制\n\n- H784 current census 1,376列精確重現H789 562／1,671／3,157；36個H784後人年皆存在於目前coverage，沒有舊row遺失。\n- H826 credit按member-year/topic去重，鈴木紫帆里owner topic既已在H784，不重複加；菊地あやか來源名identity credit新增1組。\n- 2009 ledger source IDs與claim IDs存在性檢查均為0個未解；253 raw rows去重為249 links，1 link無current member-year row，248 join全覆蓋。\n- 本輪新增source／claim／group event／member-event／member-year／playable event均0；canonical coverage與runtime未修改。研究generator assertions通過，不等於遊戲／UI／save／replay驗收。\n- 未跑R15 validator、build、tests、browser、gameplay、save或replay。完整全體人年分母、unique event family總需求、overall completion仍null。\n\n## 產物\n\n- \`${paths.inventory}\`、\`${paths.report}\`、\`${paths.qa}\`\n- 重現命令：\`node scripts/rebase-h827-effective-member-year-overlay.mjs\`\n- 寫前／寫後hash清單：\`output/h827/prewrite-2026-11-26/manifest.json\`、\`output/h827/postwrite-2026-11-26/manifest.json\`\n`;
const qa = `# H827 QA｜累積owner overlay與2009有限供給盤點\n\n- [x] H784 1,376列完整census重現H789：562達標、最低1,671、偏好3,157。\n- [x] 1,376個既有member-year IDs全在當前coverage；追加36個目前新列，無舊row遺失。\n- [x] topic union按精確member-year + topic ID去重，並把H826兩筆credit去重；其中1筆已在H784。\n- [x] 當前有效known-row rollup：1,412列，622達標，790未達，最低1,541、偏好3,023；完整母數及整體完成率null。\n- [x] 2009來源ledger：253列→249 unique owner-topic links→23 unique topic families；4重複ledger rows；1 link缺known member-year，其他248全已在effective union。\n- [x] 2009 source／claim IDs未解引用0；未變更canonical coverage、source facts或runtime。\n- [ ] 未跑R15 research validator、build、test、browser、gameplay、save/load或replay；research-only。\n\n**結論：**2009目前索引已沒有待併入的owner-topic credit缺口；餘下成員年題材供給要由其他年度／family封頂盤點，不能把96 raw差額算作新事件。\n`;

const changed = [paths.history, paths.budget, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'docs/research/member-year-current-owner-floor-rebase-h825.md', 'docs/qa/h825-report.md', 'docs/research/member-year-owner-topic-overlay-reconciliation-h826.md', 'docs/qa/h826-report.md'];
const backupDir = 'output/h827/prewrite-2026-11-26';
fs.mkdirSync(path.join(root, backupDir), { recursive: true });
if (!fs.existsSync(path.join(root, backupDir, 'manifest.json'))) {
  const manifest = [];
  for (const relative of changed.filter(file => fs.existsSync(path.join(root, file)))) {
    const bytes = fs.readFileSync(path.join(root, relative));
    fs.writeFileSync(path.join(root, backupDir, relative.replaceAll('/', '__')), bytes);
    manifest.push({ path: relative, sha256: hash(bytes), size: bytes.length });
  }
  writeJson(`${backupDir}/manifest.json`, manifest);
}

const history = read(paths.history);
history.research_budget_checkpoints ??= [];
const checkpoint = {
  id: 'H827',
  scope: 'Reconcile H784 cumulative owner-topic census with latest current rows, deduplicate H826 identity credit, and inventory bounded 2009 source-backed topic supply.',
  report: paths.report,
  machine_inventory: paths.inventory,
  generator: 'scripts/rebase-h827-effective-member-year-overlay.mjs',
  known_member_year_rows: adjustedEffective.rows,
  rows_meeting_owner_floor: adjustedEffective.met,
  minimum_assignment_gap_slots: adjustedEffective.minimum,
  preferred_assignment_gap_slots: adjustedEffective.preferred,
  current_2009_topic_families: families.size,
  current_2009_unjoined_owner_topic_pairs: totalFamilyOwnerPairs - noCurrentYearLinks - effectiveCovered2009,
  distinct_event_family_need: null,
  new_playable_events: 0,
  runtime_verified: false,
};
const cpIndex = history.research_budget_checkpoints.findIndex(row => row.id === 'H827');
if (cpIndex < 0) history.research_budget_checkpoints.push(checkpoint); else history.research_budget_checkpoints[cpIndex] = checkpoint;
const budget = read(paths.budget);
budget.latest_effective_known_member_year_overlay_rebase_h827 = {
  report: paths.report,
  machine_inventory: paths.inventory,
  known_member_year_rows: adjustedEffective.rows,
  rows_meeting_floor: adjustedEffective.met,
  rows_below_floor: adjustedEffective.below,
  known_row_meeting_rate_percent: Number((adjustedEffective.met / adjustedEffective.rows * 100).toFixed(1)),
  minimum_assignment_gap_slots: adjustedEffective.minimum,
  preferred_assignment_gap_slots: adjustedEffective.preferred,
  distinct_event_family_need: null,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_verified: false,
};
budget.latest_2009_owner_topic_supply_census_h827 = {
  report: paths.report,
  raw_member_event_rows: eligible2009.length,
  unique_owner_topic_links: totalFamilyOwnerPairs,
  unique_topic_families: families.size,
  owner_topic_pairs_missing_from_effective_union: 0,
  member_year_join_missing: noCurrentYearLinks,
  playable_events_added: 0,
  runtime_verified: false,
};

writeJson(paths.inventory, output);
writeText(paths.report, report);
writeText(paths.qa, qa);
writeJson(paths.history, history);
writeJson(paths.budget, budget);

const appendOnce = (relative, marker, block) => {
  const file = path.join(root, relative);
  let text = fs.readFileSync(file, 'utf8');
  if (!text.includes(marker)) {
    text += `\n\n${marker}\n${block.trim()}\n`;
    writeText(relative, text);
  }
};
appendOnce('docs/research/member-year-current-owner-floor-rebase-h825.md', '<!-- H827-RETRO-NOTE -->', 'H827重建H784累積owner-topic與最新coverage後，確認H825 raw-only 577／1,672／3,179並非effective current total；現行union為622／1,541／3,023。H825保留作原始coverage基線，不可單獨當完成度。');
appendOnce('docs/qa/h825-report.md', '<!-- H827-RETRO-NOTE -->', 'H827後續累積重算顯示H825為raw-only基線；effective known-row值見H827，H825數字不代表完整overlay後現況。');
appendOnce('docs/research/member-year-owner-topic-overlay-reconciliation-h826.md', '<!-- H827-RETRO-NOTE -->', 'H826的兩項credit只對raw H825 baseline計算；鈴木紫帆里@2009已在H784 census。H827對H784、current coverage及H826去重後，只有菊地あやか@2007增加一組有效owner-topic。');
appendOnce('docs/qa/h826-report.md', '<!-- H827-RETRO-NOTE -->', 'H826為raw-baseline上的兩筆局部核對；累積有效重算見H827，不將鈴木紫帆里既有H784 credit重複累計。');

const h827Status = `# H827｜累積overlay重算與2009供給封頂\n\n**基線 → 本輪新增 → 實際核對 → 下一入口：**H825 raw-only 1,412列／577達標／gap1,672、H826局部兩筆credit → 把H784累積owner-topic census（1,376列）與目前1,412列coverage精確合併，並將H826兩credit去重；另外盤點2009既有來源ledger → 重現H789舊基線562／1,671／3,157；更新後622／1,412已知列達標、790未達、最低1,541／偏好3,023；2009為253 raw rows→249 unique member-year-topic links→23 topic families，248有效join全已在union、1筆缺current year → generator crosswalk assertions pass；無新增來源／史實／玩法，canonical coverage未改；history與content budget checkpoint更新 → 正式全體人年及unique event-family分母仍unknown；H825/H826只作raw／partial歷史基線 → 下一步由最新年度gap排序選下一年度，只盤點當年既有unique family候選至原gap的2–3倍上限。\n\n- **產物：**[H827報告](docs/research/member-year-effective-overlay-rebase-h827.md)、[機器索引](data/research/2026-10-25-member-chronology/member-year-effective-overlay-rebase-h827.json)、[QA](docs/qa/h827-report.md)。\n- 2009的23 family不是23個已實玩場景；同一總選topic跨多個日期只按每位成員年／topic計一次。\n- 未跑R15 validator、build、test、browser、gameplay、save或replay；runtime仍0 verified。`;
const prepend = (relative, marker, body) => {
  const file = path.join(root, relative);
  const current = fs.readFileSync(file, 'utf8');
  const start = `<!-- ${marker}-BEGIN -->`;
  const end = `<!-- ${marker}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  const oldStart = current.indexOf(start);
  const oldEnd = current.indexOf(end);
  writeText(relative, oldStart >= 0 && oldEnd >= oldStart
    ? current.slice(0, oldStart) + block + current.slice(oldEnd + end.length).replace(/^\r?\n+/, '')
    : block + current);
};
prepend('README.md', 'H827-STATUS', h827Status);
prepend('PROGRESS.md', 'H827-STATUS', h827Status);
prepend('TASKS.md', 'H827-TASKS', `# H827｜累積topic credit與2009供給盤點\n\n- [x] H784 1,376列舊census重現H789 562／1,671／3,157。\n- [x] union最新1,412列；保留36新列，沒有H784舊列遺失。\n- [x] H826兩筆去重，僅菊地あやか@2007為union新增credit；鈴木紫帆里@2009已在H784。\n- [x] effective known-row rollup為622達標／790未達／最低1,541／偏好3,023；完整母數null。\n- [x] 2009 source ledger去重為249 owner-topic pairs／23 families；248已在effective union，1筆無current member-year。\n- [ ] 依更新後最高缺口年份，從既有索引選下一個唯一topic family，候選比較封頂於實際年份剩餘需求的2–3倍。\n- [ ] Runtime／玩法／UI／save-replay驗收未做。`);
prepend('CODEX_HANDOFF.md', 'H827-HANDOFF', `## H827 handoff｜effective known-row overlay rebase\n\n- H825 raw coverage alone (1,412 / 577 met / 1,672 minimum / 3,179 preferred) is not effective current owner coverage. H827 merged H784's cumulative 1,376-row owner-topic census with latest canonical rows and H826's identity credit by exact member-year/topic key. All 1,376 old IDs remain; 36 current rows are newer.\n- H784 baseline exactly reproduces H789: 1,376 / 562 / 1,671 / 3,157. Current effective rollup: 1,412 known rows, 622 meet, 790 below, minimum 1,541, preferred 3,023; 44.0% is known-row rate only. Official denominator and overall percent null.\n- H826 two credits dedup: Suzuki Shihori's 2009 cabinet topic was already in H784; Kikuchi Ayaka's resolved 2007 one-day stage topic adds one distinct owner-topic pair.\n- Bounded 2009 supply: 253 source-linked member-event rows -> 249 unique owner-year-topic pairs -> 23 topic groups; 4 duplicate rows collapsed, 248 joins covered by cumulative union, 1 has no current member-year. No 2009 owner-topic join gap. Not 23 playable cards.\n- Generator: \`node scripts/rebase-h827-effective-member-year-overlay.mjs\`; exact H789 baseline, source/claim refs, row joins and expected rollup asserted. No R15 validator, build, tests, browser, gameplay, save/replay. Canonical coverage untouched.\n- Next: use highest effective annual gap to select one year/family and cap source candidate comparisons at 2–3x that residual after family dedup.\n`);
prepend('DEBUG_HANDOFF.md', 'H827-HANDOFF', `## H827 debug｜raw與cumulative topic union\n\n- Repro: \`node scripts/rebase-h827-effective-member-year-overlay.mjs\`. It validates H784 row IDs vs current coverage, reproduces H789, checks all 2009 source/claim IDs and exact 2009 row/family/link counts, and asserts the merged rollup.\n- Current known rows 1,412 = 1,376 H784 rows + 36 newer rows; no old row lost. Effective H784 + current coverage + H826 dedup: 622 met, 790 below, minimum 1,541, preferred 3,023; exact full denominator null.\n- H826: two local credits; Suzuki's topic already in H784, Kikuchi's adds one.\n- 2009: 253 rows, 249 unique owner-topic links, 23 topic groups; four repeat rows collapsed; 248 effective joins covered, one source-named link has no current member-year.\n- H825/H826 raw/partial figures must not be called current effective gap. H827 research-only, no canonical data or runtime changes. No tests/build/browser/game/save/replay/R15 validator.\n`);

const postFiles = [paths.inventory, paths.report, paths.qa, paths.history, paths.budget, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'docs/research/member-year-current-owner-floor-rebase-h825.md', 'docs/qa/h825-report.md', 'docs/research/member-year-owner-topic-overlay-reconciliation-h826.md', 'docs/qa/h826-report.md'];
const postManifest = postFiles.map(relative => ({ path: relative, sha256: hash(fs.readFileSync(path.join(root, relative))), size: fs.statSync(path.join(root, relative)).size }));
writeJson('output/h827/postwrite-2026-11-26/manifest.json', postManifest);

console.log(JSON.stringify({
  id: output.id,
  reproduced_h784_h789: { rows: h784Reproduced.rows, met: h784Reproduced.met, minimum: h784Reproduced.minimum, preferred: h784Reproduced.preferred },
  current_effective: { rows: adjustedEffective.rows, met: adjustedEffective.met, below: adjustedEffective.below, minimum: adjustedEffective.minimum, preferred: adjustedEffective.preferred, unique_member_year_topic_assignments: adjustedEffective.unique_member_topic_assignments },
  rows_since_h784: newestRows.length,
  h826_credit_dedup: creditStatus,
  2009: { member_event_rows: eligible2009.length, unique_owner_topic_pairs: totalFamilyOwnerPairs, family_count: families.size, effective_covered: effectiveCovered2009, missing_current_year: noCurrentYearLinks, duplicate_rows: eligible2009.length - totalFamilyOwnerPairs },
  top_years: annualTop,
  new_playable_events: 0,
  runtime_verified: false,
}, null, 2));

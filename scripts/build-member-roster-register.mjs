import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const priorRegister = read('data/research/2026-10-25-member-chronology/member-roster-register.json');
const milestoneSources = read('data/research/2026-10-25-akb-milestones/sources.json');
const milestoneClaims = read('data/research/2026-10-25-akb-milestones/claims.json');
const earlyMemberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const chronologySources = read('data/research/2026-10-25-member-chronology/sources.json');
const rosterReviews = read('data/research/2026-10-25-akb-milestones/roster-review.json');
const intervalReviews = read('data/research/2026-10-25-member-chronology/continuous-activity-interval-reviews.json');
const rosterScopeEvidence = read('data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json');
const dateEvidenceApprovals = read('data/research/2026-10-25-member-chronology/member-date-evidence-approvals.json');
const sourceById = new Map([
  ...milestoneSources.map((source) => [source.id, source]),
  ...chronologySources.map((source) => [source.source_id ?? source.id, source]),
]);
const claimById = new Map(milestoneClaims.map((claim) => [claim.id, claim]));
const memberById = new Map(coverage.members.map((member) => [member.id, member]));
const updatedAt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const reportRelativePath = `docs/research/member-roster-denominator-audit-${updatedAt}.md`;
if (memberById.size !== coverage.members.length) throw new Error('Canonical member IDs are not unique.');
for (const scope of rosterScopeEvidence.scopes) {
  const scopedCount = scope.source_reported_member_count ?? scope.scoped_roster_member_count ?? scope.official_scoped_count ?? scope.official_announced_member_count;
  if (!Number.isInteger(scopedCount) || scopedCount < 1) throw new Error(`Invalid scoped count in ${scope.id}`);
  for (const id of scope.source_ids ?? []) if (!sourceById.has(id)) throw new Error(`Unknown source ${id} in roster scope ${scope.id}`);
  for (const id of scope.claim_ids ?? []) if (!claimById.has(id)) throw new Error(`Unknown claim ${id} in roster scope ${scope.id}`);
  if ((scope.full_historical_cohort_denominator ?? null) !== null) throw new Error(`Scoped count must not be promoted to the full denominator in ${scope.id}`);
}
const crossSnapshotIdentityUnion = rosterScopeEvidence.cross_snapshot_identity_union ?? null;
if (crossSnapshotIdentityUnion) {
  for (const id of crossSnapshotIdentityUnion.source_ids ?? []) if (!sourceById.has(id)) throw new Error(`Unknown source ${id} in roster snapshot identity union`);
  for (const id of crossSnapshotIdentityUnion.claim_ids ?? []) if (!claimById.has(id)) throw new Error(`Unknown claim ${id} in roster snapshot identity union`);
  if (crossSnapshotIdentityUnion.observed_distinct_canonical_member_count !== crossSnapshotIdentityUnion.canonical_member_ids.length || new Set(crossSnapshotIdentityUnion.canonical_member_ids).size !== crossSnapshotIdentityUnion.canonical_member_ids.length) throw new Error('Roster snapshot identity union count does not match its distinct canonical IDs.');
}

const reviewedSpans = intervalReviews.reviews.map((review) => {
  const member = memberById.get(review.member_id);
  if (!member) throw new Error(`Continuity review references unknown member ${review.member_id}`);
  const evidence = (member.membership_intervals_verified ?? []).find((row) =>
    row.valid_from === review.valid_from && row.valid_to === review.valid_to &&
    review.source_ids.every((id) => (row.source_ids ?? []).includes(id)));
  if (!evidence) throw new Error(`Continuity review does not match source-backed interval for ${review.member_id}`);
  if (!member.cohort_labels.includes(review.cohort_label)) throw new Error(`Continuity review cohort mismatch for ${review.member_id}`);
  for (const id of review.source_ids) if (!sourceById.has(id)) throw new Error(`Unknown source ${id} in continuity review`);
  const startYear = Number(review.valid_from.slice(0, 4));
  const endYear = Number(review.valid_to.slice(0, 4));
  const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i);
  return { ...review, verified_calendar_years: years };
});

const reviewedSpanByMember = new Map(reviewedSpans.map((row) => [row.member_id, row]));
const facts = [...(priorRegister.date_evidence ?? [])];
const factKey = (row) => JSON.stringify([row.member_id, row.cohort_label ?? null, row.fact_type, row.date_value, row.event_kind ?? null, [...(row.source_ids ?? [])].sort()]);
const factKeys = new Set(facts.map(factKey));
function addFact(row) {
  const rawSourceRefs = [...new Set(row.source_ids ?? [])];
  row.source_ids = rawSourceRefs.filter((id) => sourceById.has(id)).sort();
  const unresolved = rawSourceRefs.filter((id) => !sourceById.has(id));
  if (unresolved.length) row.unresolved_provenance_refs = unresolved;
  const key = factKey(row);
  if (!factKeys.has(key)) { factKeys.add(key); facts.push(row); return true; }
  return false;
}
if (dateEvidenceApprovals.version !== 'member-date-evidence-approvals-1' || !Array.isArray(dateEvidenceApprovals.records)) throw new Error('Member date-evidence approval ledger version/records mismatch.');
const approvalIds = new Set();
const approvedFactCountByCohort = new Map();
let approvedFactsAdded = 0;
const memberEventById = new Map(earlyMemberEvents.map((event) => [event.id, event]));
for (const approval of dateEvidenceApprovals.records) {
  if (!approval.id || approvalIds.has(approval.id) || approval.decision !== 'approved_as_single_day_public_activity_presence') throw new Error(`Invalid or duplicate date-evidence approval ${approval.id ?? '(missing id)'}.`);
  approvalIds.add(approval.id);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(approval.event_date ?? '') || !approval.topic_group || !approval.kind || !approval.source_ids?.length || !approval.claim_ids?.length) throw new Error(`Incomplete date-evidence approval ${approval.id}.`);
  for (const id of [...approval.source_ids, ...approval.claim_ids]) if (!sourceById.has(id) && !claimById.has(id)) throw new Error(`Unresolved approval reference ${id} in ${approval.id}.`);
  const candidates = earlyMemberEvents.filter((event) => event.topic_group === approval.topic_group && event.event_date === approval.event_date && event.kind === approval.kind && event.member_year_counted === true);
  const names = candidates.map((event) => event.member_name_ja).sort((a, b) => a.localeCompare(b, 'ja'));
  const expectedNames = [...approval.expected_member_names_ja].sort((a, b) => a.localeCompare(b, 'ja'));
  if (names.length !== expectedNames.length || names.some((name, index) => name !== expectedNames[index]) || new Set(candidates.map((event) => event.member_id)).size !== candidates.length) throw new Error(`Approved event candidate names/count do not match the reviewed scope in ${approval.id}.`);
  for (const event of candidates) {
    if (!approval.source_ids.every((id) => event.source_ids?.includes(id)) || !approval.claim_ids.every((id) => event.claim_ids?.includes(id))) throw new Error(`Approved event candidate provenance mismatch for ${event.id}.`);
    const member = memberById.get(event.member_id);
    if (!member || member.name_ja !== event.member_name_ja) throw new Error(`Approved event candidate has no canonical member match: ${event.id}.`);
    const cohortLabel = member.cohort_labels?.length === 1 ? member.cohort_labels[0] : null;
    const wasAdded = addFact({ member_id: event.member_id, cohort_label: cohortLabel, cohort_path_labels: member.cohort_labels ?? [], fact_type: 'date_specific_public_activity_presence', date_value: event.event_date, date_precision: 'day', source_ids: approval.source_ids, status: approval.scope_note, interpretation: 'One date only; does not imply continuous membership before or after.' });
    if (wasAdded) {
      approvedFactsAdded++;
      for (const cohort of coverage.cohorts.filter((row) => row.member_ids.includes(event.member_id))) {
        approvedFactCountByCohort.set(cohort.cohort_label, (approvedFactCountByCohort.get(cohort.cohort_label) ?? 0) + 1);
      }
    }
  }
}
const carriedForwardFacts = 0;
facts.sort((a, b) => a.member_id.localeCompare(b.member_id) || String(a.date_value).localeCompare(String(b.date_value)) || a.fact_type.localeCompare(b.fact_type));

const reviewByGeneration = new Map(rosterReviews.map((review) => [Number(review.generation), review]));
const countsByCohort = new Map();
for (const cohort of coverage.cohorts) {
  const entry = { joinDateMembers: new Set(), lastBoundaryMembers: new Set(), datePresenceFacts: 0, yearPresenceFacts: 0, lifecycleTopicFacts: 0 };
  for (const memberId of cohort.member_ids) {
    const member = memberById.get(memberId);
    const path = member?.cohort_memberships?.find((row) => row.cohort_label === cohort.cohort_label);
    if (!member || !path) continue;
    if (path.joined_at) entry.joinDateMembers.add(member.id);
    if (path.last_enrolled_at) entry.lastBoundaryMembers.add(member.id);
    for (const interval of path.membership_intervals_verified ?? []) {
      if (interval.activity_presence_at) entry.datePresenceFacts++;
      if (Number.isInteger(interval.year_presence_only)) entry.yearPresenceFacts++;
    }
    if ((member.cohort_labels ?? []).length === 1) {
      entry.lifecycleTopicFacts += (member.member_event_candidates ?? []).filter((event) => /^\d{4}-\d{2}-\d{2}$/.test(event.event_date ?? '') && event.source_ids?.length && /(join|intake|audition|promotion|transfer|concurrent|suspension|return|graduat|departure|加入|昇格|移籍|兼任|休止|復帰|卒業|活動終了|契約解除)/i.test(`${event.kind ?? ''} ${event.topic_group ?? ''}`)).length;
    }
  }
  countsByCohort.set(cohort.cohort_label, entry);
}

const continuousYearSetByCohort = new Map();
for (const span of reviewedSpans) {
  const years = continuousYearSetByCohort.get(span.cohort_label) ?? new Set();
  for (const year of span.verified_calendar_years) years.add(`${span.member_id}@${year}`);
  continuousYearSetByCohort.set(span.cohort_label, years);
}
const cohortRows = coverage.cohorts.map((cohort) => {
  const priorCohort = priorRegister.cohorts.find((row) => row.cohort_label === cohort.cohort_label);
  const review = cohort.generation === null ? null : reviewByGeneration.get(Number(cohort.generation));
  const factCounts = countsByCohort.get(cohort.cohort_label) ?? { joinDateMembers: new Set(), lastBoundaryMembers: new Set(), datePresenceFacts: 0, yearPresenceFacts: 0, lifecycleTopicFacts: 0 };
  const officialRosterSourceIds = review?.source_ids ?? (cohort.cohort_label === '22期' ? ['AKB15-S302', 'AKB15-S303', 'AKB15-S305'] : []);
  const officialRosterEvidenceStatus = review
    ? 'partial_official_scope_conflict_review; complete roster not proven'
    : cohort.cohort_label === '22期'
      ? 'official_named_public_introduction; complete cohort roster not proven'
      : cohort.member_ids.length
        ? 'candidate_members_indexed; complete roster not verified'
        : 'not_researched_no_candidate_members';
  const scopedCountEvidence = rosterScopeEvidence.scopes.filter((scope) => scope.cohort_label === cohort.cohort_label);
  return {
    generation: cohort.generation,
    cohort_label: cohort.cohort_label,
    cohort_type: cohort.cohort_type,
    member_ids: cohort.member_ids,
    candidate_identity_count: cohort.member_ids.length,
    candidate_name_row_count: priorCohort?.candidate_name_row_count ?? cohort.staged_name_row_count,
    source_discovered_name_count: priorCohort?.source_discovered_name_count ?? cohort.source_discovered_name_count,
    roster_evidence_status: officialRosterEvidenceStatus,
    roster_review_id: review?.id ?? null,
    roster_source_ids: priorCohort?.roster_source_ids ?? officialRosterSourceIds,
    scoped_roster_count_evidence: priorCohort?.scoped_roster_count_evidence ?? scopedCountEvidence,
    roster_source_scope: priorCohort?.roster_source_scope ?? review?.summary ?? (cohort.cohort_label === '22期' ? 'AKB48公式ニュースと公式公演告知で四名の公開亮相記錄。公に確認できた四名の記錄であり、完全な期別名簿と同義ではない。' : '目前索引的姓名／活動來源不足以證明該期完整名單。'),
    verified_roster_denominator: priorCohort?.verified_roster_denominator ?? null,
    roster_denominator_status: priorCohort?.roster_denominator_status ?? 'unknown_incomplete_source_scope',
    date_presence_member_year_records: cohort.known_verified_member_year_count,
    continuous_public_activity_member_year_lower_bound: (continuousYearSetByCohort.get(cohort.cohort_label) ?? new Set()).size,
    full_member_year_denominator: null,
    join_date_field_member_count: priorCohort?.join_date_field_member_count ?? factCounts.joinDateMembers.size,
    last_enrolled_boundary_member_count: priorCohort?.last_enrolled_boundary_member_count ?? factCounts.lastBoundaryMembers.size,
    date_specific_presence_fact_count: (priorCohort?.date_specific_presence_fact_count ?? factCounts.datePresenceFacts) + (approvedFactCountByCohort.get(cohort.cohort_label) ?? 0),
    year_only_presence_fact_count: priorCohort?.year_only_presence_fact_count ?? factCounts.yearPresenceFacts,
    sourced_lifecycle_topic_date_fact_count: priorCohort?.sourced_lifecycle_topic_date_fact_count ?? factCounts.lifecycleTopicFacts,
  };
});

const overallContinuousYears = new Set(reviewedSpans.flatMap((span) => span.verified_calendar_years.map((year) => `${span.member_id}@${year}`)));
const register = {
  version: 'member-roster-register-1',
  updated_at: updatedAt,
  data_cutoff: coverage.data_cutoff,
  source_corpus: 'data/research/2026-10-25-akb-milestones/sources.json',
  canonical_identity_source: 'data/research/2026-10-25-member-chronology/member-year-coverage.json#/members',
  identity_rule: 'All numbered, fractional, Team 8, draft, audition, temporary-member, and affiliation labels refer to the one canonical member table. Cohort rows only reference member_ids. Unresolved candidates remain separate until evidence supports identity resolution; never merge by name alone.',
  roster_rule: 'A cohort count is a verified denominator only when the cited source scope proves a complete intake roster for the defined cohort. Later stage casts, current active rosters, guest lists, named participants, and exploratory indices remain partial evidence.',
  date_rule: 'Accession, public disclosure, first public activity, promotion/transfer, suspension, final activity, effective departure, and return are separate facts. A source-linked event date is not automatically a legal membership boundary. Date-only and year-only presence never imply continuity.',
  continuous_year_rule: intervalReviews.calendar_year_rule,
  counts: {
    canonical_identity_records: coverage.members.length,
    cohort_paths: cohortRows.length,
    cohort_paths_with_verified_full_roster_denominator: cohortRows.filter((row) => row.verified_roster_denominator !== null).length,
    cohort_paths_with_unknown_full_roster_denominator: cohortRows.filter((row) => row.verified_roster_denominator === null).length,
    known_date_presence_member_year_records: coverage.counts.known_verified_member_year_records,
    reviewed_continuous_public_activity_spans: reviewedSpans.length,
    reviewed_continuous_public_activity_member_year_lower_bound: overallContinuousYears.size,
    roster_scope_count_records: rosterScopeEvidence.scopes.length,
    cohort_paths_with_scoped_count_evidence: new Set(rosterScopeEvidence.scopes.map((scope) => scope.cohort_label)).size,
    scopes_with_complete_named_list: rosterScopeEvidence.scopes.filter((scope) => scope.official_complete_name_list_available_to_this_review === true).length,
    cross_snapshot_unique_identity_lower_bound: crossSnapshotIdentityUnion?.observed_distinct_canonical_member_count ?? null,
    exact_join_date_fields_present: priorRegister.counts.exact_join_date_fields_present ?? coverage.members.filter((member) => member.joined_at).length,
    recorded_last_enrolled_boundaries_present: priorRegister.counts.recorded_last_enrolled_boundaries_present ?? coverage.members.filter((member) => member.last_enrolled_at).length,
    member_date_evidence_facts: facts.length,
    date_specific_presence_fact_count: (priorRegister.counts.date_specific_presence_fact_count ?? 0) + approvedFactsAdded,
    year_only_presence_fact_count: priorRegister.counts.year_only_presence_fact_count ?? 0,
    carried_forward_date_evidence_facts: carriedForwardFacts,
    prior_register_date_evidence_facts: priorRegister.counts.prior_register_date_evidence_facts ?? priorRegister.date_evidence?.length ?? 0,
    date_facts_with_unresolved_provenance_refs: facts.filter((row) => row.unresolved_provenance_refs?.length).length,
    unresolved_provenance_reference_count: facts.reduce((sum, row) => sum + (row.unresolved_provenance_refs?.length ?? 0), 0),
    date_facts_without_any_provenance_ref: facts.filter((row) => !row.source_ids.length && !row.unresolved_provenance_refs?.length).length,
    full_member_year_denominator: null,
    full_roster_denominator: null,
  },
  continuity_review_source: 'data/research/2026-10-25-member-chronology/continuous-activity-interval-reviews.json',
  reviewed_continuous_activity_spans: reviewedSpans,
  cohort_roster_scope_count_evidence: rosterScopeEvidence.scopes,
  cohort_roster_snapshot_identity_union: crossSnapshotIdentityUnion,
  date_evidence: facts,
  cohorts: cohortRows,
};
write('data/research/2026-10-25-member-chronology/member-roster-register.json', register);

const cohortTable = cohortRows.map((row) => `| ${row.cohort_label} | ${row.cohort_type} | ${row.candidate_identity_count} | ${row.date_presence_member_year_records} | ${row.continuous_public_activity_member_year_lower_bound} | unknown | ${row.roster_evidence_status} |`).join('\n');
const factTypeCounts = Object.fromEntries([...new Set(facts.map((row) => row.fact_type))].sort().map((type) => [type, facts.filter((row) => row.fact_type === type).length]));
const report = `# 成員名冊、日期證據與人年下限索引（${register.updated_at}）

## 一口氣完成的四項整理

1. **共用身份主表**：目前 ${coverage.members.length} 筆身份／候選都由 member-year-coverage.json 的 members 單一主表管理；${cohortRows.length} 條期別、1.5期、Team 8、選秀及其他招募／所屬路徑只引用 member_id。已明確解析 ${coverage.counts.explicit_identity_resolution_records} 筆來源別名；其餘疑似重複不按姓名自動合併。
2. **逐路徑名冊索引**：49條路徑全部列入機器可讀登記表。完整歷史官方名冊目前 **0條可證明**，因此49/49完整分母仍為unknown。1期已有官方資料範圍衝突審查；22期有官方四名公開亮相記錄。Team 8初期47人姓名可由官方搜尋索引完整列出（原頁現404），2016官方活動頁亦直列47名；兩次名單交叉後有49個不同canonical身份下限，但不代表歷年完整分母。其餘各期依來源狀態保留候選名冊，不報完成率。
3. **日期證據分類**：集中索引逐人保留加入日期欄、最後在籍記錄欄、單日活動、年級活動、區間邊界及可追來源的履歷事件日期。加入欄不能自動當成甄選／披露／首演／合約日；最後在籍欄也不能自動當成正式離隊日。日期精度和來源狀態留在每筆證據。
4. **人年分母下限**：現有 ${coverage.counts.known_verified_member_year_records} 筆是來源支持的「日期／年度出現人年記錄」，不是完整連續在籍分母。另有 ${reviewedSpans.length} 段經來源交叉核對的連續公開活動區間，形成 **${overallContinuousYears.size} 個可證明的曆年人年下限**；完整成員與人年母數仍為unknown。單日、單年、單側邊界不補中間年度。

## 全體日期欄位現況

- joined_at 有值：${coverage.members.filter((member) => member.joined_at).length}人；按資料欄位統計，並不代表每一筆已核定為正式入會日。
- last_enrolled_at 有值：${coverage.members.filter((member) => member.last_enrolled_at).length}人；不代表每一筆都是有效離隊日。
- 來源日期證據分類數：${facts.length}筆（同一人同日可有不同類型證據，不能直接相加為成員人數）。
- 其中${register.counts.date_facts_with_unresolved_provenance_refs}筆含有${register.counts.unresolved_provenance_reference_count}個舊匯入參照未能映射到來源ID；它們保留在 unresolved_provenance_refs，沒有冒充已核來源。沒有來源ID亦沒有保留參照的日期列：${register.counts.date_facts_without_any_provenance_ref}筆。

| 日期證據類型 | 記錄數 |
|---|---:|
${Object.entries(factTypeCounts).map(([type, count]) => `| ${type} | ${count} |`).join('\n')}

## Cohort 人年／名冊表

「候選身份」是目前可索引ID數；「日期／年度人年」含日期限定存在切片；「連續公開活動人年下限」只計經審核的完整活動跨度。兩種人年指標不可混用。

| 路徑 | 分類 | 候選身份 | 日期／年度人年 | 連續活動人年下限 | 完整名冊分母 | 名冊證據狀態 |
|---|---|---:|---:|---:|---|---|
${cohortTable}

## 範圍限定的官方人數證據

下列數字只描述來源清楚界定的局部範圍，例如隊伍席位、甄選通過數或單次公開名單。不同範圍不可互相當作同一批人交叉推算；它們不代表完整歷史身份數，也不取代逐人姓名映射與在籍區間核對。

| 路徑 | 日期 | 範圍 | 來源明示數目 | 可支持的結論 | 未解部分 |
|---|---|---|---:|---|---|
${rosterScopeEvidence.scopes.map((scope) => `| ${scope.cohort_label} | ${scope.scope_date} | ${scope.scope_type} | ${scope.source_reported_member_count ?? scope.official_scoped_count ?? scope.official_announced_member_count} | ${scope.count_status} | ${scope.scope_note} |`).join('\n')}

Team 8的初期名單與2016頁面快照共有45個canonical ID、各有2個不同身份，聯集為49個不同身份。初期姓名來自官方搜尋索引而非可直讀舊頁；兩時點聯集只提供截至2016頁面的來源限定下限，後續替補及完整歷史分母仍unknown。吉田華恋亦連回既有唯一canonical身份（${rosterScopeEvidence.scopes.find((scope) => scope.new_representative)?.new_representative?.canonical_member_id ?? 'unknown'}）。

## 四段連續公開活動跨度

| Canonical member ID | 起點 | 終點 | 已證明曆年數 | 範圍 |
|---|---|---|---:|---|
${reviewedSpans.map((span) => `| ${span.member_id} | ${span.valid_from} | ${span.valid_to} | ${span.verified_calendar_years.length} | ${span.scope} |`).join('\n')}

此表描述來源可追的公開活動跨度，不宣稱正式合約／行政入會日期。首個可核劇場活動日至最後劇場畢業演出之間，按每個觸及曆年計一個下限人年。未核的其他成員活動年份與完整各期名冊仍需逐期補來源。

## Team 8名單快照身份下限

2014初期名單與2016-02-17官方活動頁各有47名／47縣代表；兩者有45個相同canonical身份，另各有2個不重疊身份，跨快照聯集為 **${crossSnapshotIdentityUnion?.observed_distinct_canonical_member_count ?? 'unknown'}個不同身份**。這是已核兩個快照可證的身份下限，不是全Team 8在籍期間的完整唯一人數。2014姓名表只由官方搜尋索引捕獲，原頁直連目前404；相應信心狀態保留在來源欄及範圍證據內。

## 權威索引與狀態

- 共用成員主表與路徑索引：data/research/2026-10-25-member-chronology/member-year-coverage.json
- 此登記表：data/research/2026-10-25-member-chronology/member-roster-register.json
- 連續活動區間人工覆核規則：data/research/2026-10-25-member-chronology/continuous-activity-interval-reviews.json
- 1期範圍衝突：data/research/2026-10-25-akb-milestones/roster-review.json 中 roster-review:g1。
- 資料仍是研究索引，未改遊戲runtime、存檔或0.11凍結；新增／修改事件不會因索引存在而自動成為可玩內容。
`;
writeFileSync(resolve(root, reportRelativePath), report, 'utf8');
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.member_roster_register = {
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
  carried_forward_date_evidence_facts: register.counts.carried_forward_date_evidence_facts,
  prior_register_date_evidence_facts: register.counts.prior_register_date_evidence_facts,
  full_member_year_denominator: null,
  full_roster_denominator: null,
  report: reportRelativePath,
  register: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
};
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ output: 'member-roster-register.json', report: reportRelativePath, counts: register.counts, factTypes: factTypeCounts }, null, 2));

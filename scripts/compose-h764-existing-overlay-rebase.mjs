import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = 'data/research/2026-10-25-member-chronology/';
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const addSet = (map, key, value) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(value);
};
const replaceBlock = (text, marker, block) => {
  const start = `<!-- ${marker}-BEGIN -->`;
  const end = `<!-- ${marker}-END -->`;
  const replacement = `${start}\n${block.trim()}\n${end}\n\n`;
  const oldStart = text.indexOf(start);
  const oldEnd = text.indexOf(end);
  if (oldStart >= 0 && oldEnd >= oldStart) return text.slice(0, oldStart) + replacement + text.slice(oldEnd + end.length).replace(/^\r?\n+/, '');
  return replacement + text;
};

const sourceFiles = {
  census: base + 'member-year-priority-census-h763.json',
  coverage: base + 'member-year-coverage.json',
  targets: base + 'member-year-owner-target-materialization-h753.json',
  h624: 'data/research/2026-10-25-akb-milestones/akb-2012-waiting-stage-opening-plan-h624.json',
  h636: 'data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json',
};
const backupFiles = [
  'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json',
  'docs/qa/h763-report.md', 'data/research/2026-10-25-member-chronology/member-year-priority-census-h763-2012-gaps.json',
];
const backupRoot = 'output/h764/prewrite-2026-11-26';
if (!fs.existsSync(path.join(root, backupRoot, 'manifest.json'))) {
  const manifest = [];
  for (const relative of backupFiles) {
    const bytes = fs.readFileSync(path.join(root, relative));
    const target = path.join(root, backupRoot, relative.replaceAll('/', '__'));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes);
    manifest.push({ path: relative, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(), size: bytes.length });
  }
  write(path.join(backupRoot, 'manifest.json'), manifest);
}

const previous = read(sourceFiles.census);
const coverage = read(sourceFiles.coverage);
const targets = read(sourceFiles.targets);
const h624 = read(sourceFiles.h624);
const h636 = read(sourceFiles.h636);
const targetById = new Map(targets.rows.map(row => [row.member_year_id, row]));
const rowByMemberYear = new Map(coverage.member_years.map(row => [`${row.member_id}@${row.year}`, row]));
const ownerTopics = new Map();
const putOwner = (memberId, year, topic) => addSet(ownerTopics, `${memberId}@${year}`, topic);

// Replay the exact H763 owner-overlay input scope so H764 is a reproducible delta.
for (const row of read(base + 'member-year-runtime-overlay-reconciliation-h671.json').assignments) putOwner(row.member_id, row.year, row.moment_id);
for (const h of ['741', '743', '744', '745']) {
  const item = read(base + `member-year-candidate-event-reconciliation-h${h}.json`);
  for (const [i, row] of (item.credits || []).entries()) putOwner(row.member_id, row.year, row.topic_group || row.member_event_candidate_id || (row.member_event_candidate_ids || []).join('+') || `H${h}:${row.member_id}@${row.year}:${i}`);
}
for (const h of ['747', '748', '749', '750', '751', '752', '757', '758', '759', '760', '761', '762']) {
  const item = read(base + `member-year-owner-target-reconciliation-h${h}.json`);
  const rows = h === '747' ? item.h747_assignments : h === '748' ? item.changed_member_years : item[`h${h}_member_year_topic_assignments`] || [];
  for (const [i, assignment] of rows.entries()) {
    const row = assignment.member_id
      ? rowByMemberYear.get(`${assignment.member_id}@${assignment.year}`)
      : coverage.member_years.find(candidate => candidate.name_ja === assignment.member_name_ja && candidate.year === assignment.year);
    if (row) putOwner(row.member_id, assignment.year, assignment.topic_group_id || `H${h}:${row.member_id}@${assignment.year}:${i}`);
  }
}
for (const row of coverage.member_years) {
  const set = ownerTopics.get(`${row.member_id}@${row.year}`);
  if (set) for (const rawTopic of row.counted_topic_ids || []) set.delete(rawTopic);
}
const h763OwnerTopics = new Map([...ownerTopics].map(([key, topics]) => [key, new Set(topics)]));

const links = [];
for (const row of h636.memberAssignments) {
  links.push({
    batch_id: 'H636', year: 2012, member_id: row.memberId, member_year_id: row.memberYearId,
    name_ja: row.nameJa, topic_id: row.topicId, event_family_id: row.eventFamilyId,
    source_ids: row.sourceIds, evidence: row.sourceEvidence,
    evidence_scope: 'existing verified title-track/election-selected-single roster crosswalk; 5 already counted assignments were excluded upstream',
  });
}
const h624Rows = h624.member_crosswalk.rows.filter(row => row.member_year_2012 === true && row.member_id);
const h624Source = h624.source_audit.official_schedule_notice.source_id;
for (const row of h624Rows) {
  links.push({
    batch_id: 'H624', year: 2012, member_id: row.member_id, member_year_id: `${row.member_id}@2012`,
    name_ja: row.name_ja, topic_id: h624.event_decision.runtime_moment_id,
    event_family_id: 'akb-2012-new-team-waiting-stage-first-performances', source_ids: [h624Source],
    evidence: ['officially published first-day starting lineup'],
    evidence_scope: 'official planned starting lineup only; does not assert subsequent attendance or every performance appearance',
  });
}

const knownLinks = [];
for (const link of links) {
  const row = rowByMemberYear.get(`${link.member_id}@${link.year}`);
  if (!row) throw new Error(`No known member-year row for ${link.name_ja} ${link.year} (${link.member_id}).`);
  if (link.member_year_id !== row.id && link.member_year_id !== `${row.member_id}@${row.year}`) throw new Error(`Member-year identity mismatch: ${link.member_year_id} vs ${row.id}`);
  if ((row.counted_topic_ids || []).includes(link.topic_id)) continue;
  const set = ownerTopics.get(`${link.member_id}@${link.year}`) || new Set();
  if (set.has(link.topic_id)) continue;
  putOwner(link.member_id, link.year, link.topic_id);
  knownLinks.push(link);
}
const countH636 = knownLinks.filter(row => row.batch_id === 'H636').length;
const countH624 = knownLinks.filter(row => row.batch_id === 'H624').length;
if (h636.memberAssignments.length !== 115 || h624Rows.length !== 48 || countH636 !== 115 || countH624 !== 48 || knownLinks.length !== 163) {
  throw new Error(`Unexpected dedupe census: H636 input/new ${h636.memberAssignments.length}/${countH636}, H624 input/new ${h624Rows.length}/${countH624}, total new ${knownLinks.length}.`);
}

const calculate = (topicMap = ownerTopics) => {
  const buckets = new Map();
  for (const row of coverage.member_years) {
    const target = targetById.get(row.id);
    if (!target) throw new Error(`Missing target materialization for ${row.id}`);
    const count = row.counted_topic_count + (topicMap.get(`${row.member_id}@${row.year}`)?.size || 0);
    const key = `${row.year}|${target.tier}`;
    if (!buckets.has(key)) buckets.set(key, { year: row.year, tier: target.tier, known_rows: 0, minimum: { meet: 0, below: 0, slots: 0 }, preferred: { meet: 0, below: 0, slots: 0 }, member_year_ids_below_minimum: [] });
    const bucket = buckets.get(key); bucket.known_rows++;
    if (count >= target.current_minimum) bucket.minimum.meet++;
    else { bucket.minimum.below++; bucket.minimum.slots += target.current_minimum - count; bucket.member_year_ids_below_minimum.push(row.id); }
    if (count >= target.preferred_target) bucket.preferred.meet++;
    else { bucket.preferred.below++; bucket.preferred.slots += target.preferred_target - count; }
  }
  const yearRows = [...new Set([...buckets.values()].map(row => row.year))].map(year => {
    const rows = [...buckets.values()].filter(row => row.year === year);
    const sum = key => rows.reduce((total, row) => total + row[key], 0);
    return {
      year, known_rows: sum('known_rows'),
      minimum: { meet: rows.reduce((n, row) => n + row.minimum.meet, 0), below: rows.reduce((n, row) => n + row.minimum.below, 0), slots: rows.reduce((n, row) => n + row.minimum.slots, 0) },
      preferred: { meet: rows.reduce((n, row) => n + row.preferred.meet, 0), below: rows.reduce((n, row) => n + row.preferred.below, 0), slots: rows.reduce((n, row) => n + row.preferred.slots, 0) },
      by_tier: rows.map(({ tier, known_rows, minimum, preferred }) => ({ tier, known_rows, minimum, preferred })),
    };
  }).sort((a, b) => b.minimum.slots - a.minimum.slots || b.minimum.below - a.minimum.below);
  const total = {
    known_rows: coverage.member_years.length,
    minimum: { meet: yearRows.reduce((n, row) => n + row.minimum.meet, 0), below: yearRows.reduce((n, row) => n + row.minimum.below, 0), slots: yearRows.reduce((n, row) => n + row.minimum.slots, 0) },
    preferred: { meet: yearRows.reduce((n, row) => n + row.preferred.meet, 0), below: yearRows.reduce((n, row) => n + row.preferred.below, 0), slots: yearRows.reduce((n, row) => n + row.preferred.slots, 0) },
  };
  return { yearRows, total };
};
const baseline = calculate(h763OwnerTopics);
for (const field of ['known_rows']) if (baseline.total[field] !== previous.known_lower_bound[field]) throw new Error(`H763 baseline ${field} does not reproduce.`);
for (const tier of ['minimum', 'preferred']) for (const field of ['meet', 'below', 'slots']) {
  if (baseline.total[tier][field] !== previous.known_lower_bound[tier][field]) throw new Error(`H763 baseline mismatch ${tier}.${field}: ${baseline.total[tier][field]} != ${previous.known_lower_bound[tier][field]}`);
}
const result = calculate(ownerTopics);
const total = result.total;
const years = result.yearRows;
const topYears = years.slice(0, 10);
const targetRules = previous.rules;
const rows2012 = coverage.member_years.filter(row => row.year === 2012).map(row => {
  const target = targetById.get(row.id);
  const effectiveCount = row.counted_topic_count + (ownerTopics.get(`${row.member_id}@${row.year}`)?.size || 0);
  return { member_year_id: row.id, member_id: row.member_id, name_ja: row.name_ja, year: 2012, cohort_label: row.cohort_label, tier: target.tier, effective_topic_count: effectiveCount, minimum_target: target.current_minimum, minimum_gap: Math.max(0, target.current_minimum - effectiveCount), preferred_target: target.preferred_target, preferred_gap: Math.max(0, target.preferred_target - effectiveCount) };
}).filter(row => row.minimum_gap > 0 || row.preferred_gap > 0).sort((a, b) => b.minimum_gap - a.minimum_gap || b.preferred_gap - a.preferred_gap || a.name_ja.localeCompare(b.name_ja, 'ja'));
const year2012 = years.find(row => row.year === 2012);
if (!year2012 || year2012.known_rows !== 93 || year2012.minimum.slots !== 72 || year2012.preferred.slots !== 141) throw new Error(`Unexpected 2012 after totals: ${JSON.stringify(year2012)}`);
if (total.minimum.slots !== 1484 || total.preferred.slots !== 2899) throw new Error(`Unexpected global lower-bound after totals: ${JSON.stringify(total)}`);

const census = {
  ...previous,
  id: 'H764', created_at: '2026-11-26', status: 'expanded_selected_overlay_lower_bound_not_complete_history',
  owner_target_sources: [...previous.owner_target_sources, sourceFiles.h636, sourceFiles.h624],
  known_lower_bound: total,
  year_buckets_descending_by_minimum_assignment_slots: years,
  highest_priority_years: topYears.map(row => row.year),
  full_member_year_denominator: null, overall_completion_percent: null,
  prior_snapshot: { id: 'H763', known_lower_bound: previous.known_lower_bound, highest_priority_years: previous.highest_priority_years },
  overlay_rebase: { added_links: knownLinks.length, h636_links: countH636, h624_links: countH624, added_unique_topics: 3, raw_chronology_changed: false, source_records_added: 0, runtime_changed: false, runtime_verified: false },
  next_research_entry: { priority_year: topYears[0].year, minimum_slots: topYears[0].minimum.slots, reason: 'Re-rank after rebasing existing H636/H624 source-backed links; continue mandatory-first with the bounded candidate-family cap.' },
};
write(base + 'member-year-priority-census-h764.json', census);

const rebase = {
  schema: 'akb-member-year-owner-overlay-rebase-v1', id: 'H764', created_at: '2026-11-26', status: 'reconciled_research_only',
  baseline_census: base + 'member-year-priority-census-h763.json',
  source_artifacts: [sourceFiles.h636, sourceFiles.h624],
  rules: { member_year_topic_deduplication: 'one unique topic per member-year; skip topics already in raw counted_topic_ids or H763 owner overlay', do_not_infer_attendance: true, full_denominator: null },
  totals: { h763: previous.known_lower_bound, h764: total, delta: { links_added: knownLinks.length, minimum_slots: total.minimum.slots - previous.known_lower_bound.minimum.slots, preferred_slots: total.preferred.slots - previous.known_lower_bound.preferred.slots, minimum_rows_crossed: previous.known_lower_bound.minimum.below - total.minimum.below, preferred_rows_crossed: previous.known_lower_bound.preferred.below - total.preferred.below } },
  year_2012: { h763: previous.year_buckets_descending_by_minimum_assignment_slots.find(row => row.year === 2012), h764: year2012, gap_detail: base + 'member-year-priority-census-h764-2012-gaps.json' },
  assignment_counts: { h636_expected_new: 115, h636_actual_new: countH636, h624_expected_new: 48, h624_actual_new: countH624, total_expected_new: 163, total_actual_new: knownLinks.length },
  links: knownLinks,
  limits: ['This expands only the selected owner-overlay scope; other older or newer owner overlays may still be omitted.', 'A counted topic assignment is a research planning link, not proof of an individual appearance.', 'Runtime, save, replay, gameplay, UI, and the full member-year denominator were not verified.'],
};
write(base + 'member-year-overlay-rebase-h764.json', rebase);
write(base + 'member-year-priority-census-h764-2012-gaps.json', { schema: 'akb-member-year-gap-detail-v1', id: 'H764-2012', year: 2012, status: 'selected_overlay_rebased_gap_detail_not_complete_roster', census: base + 'member-year-priority-census-h764.json', known_rows: 93, minimum: year2012.minimum, preferred: year2012.preferred, rows: rows2012, full_member_year_denominator: null, overall_completion_percent: null });

const topTable = topYears.map(row => `| ${row.year} | ${row.known_rows} | ${row.minimum.meet} / ${row.minimum.below} | ${row.minimum.slots} | ${row.preferred.below} | ${row.preferred.slots} |`).join('\n');
const report = `# H764｜把已存在的 2012 單曲與新Team公演名單併回年度缺口帳\n\n## 基線 → 本輪新增\n\nH763只重算了H671及H741、H743–H745、H747–H762列明的owner overlays。H764沿用同一1,332列已知人年及相同tier門檻，再把已存在的H636與H624來源交叉表納入；這不是新發掘事件，也不是完整人年分母。\n\n- H636：兩個已核對單曲名單題材，共${countH636}條新成員—年份—topic連結；其26th/27th single roster中另有5條原已計算者由H636上游去重。\n- H624：新Team A／K／B初日公告的${countH624}條預定starting-lineup連結。公告名單不代表之後每場出席。\n- H764新增去重連結：${knownLinks.length}（三個topic families）；沒有改central chronology、raw member-year rows、source records、runtime、存檔或replay。\n\n## 實際重算\n\n| 基線／本輪 | 最低線達標／未達標／欠槽 | 偏好線達標／未達標／欠槽 |\n|---|---:|---:|\n| H763 | ${previous.known_lower_bound.minimum.meet}／${previous.known_lower_bound.minimum.below}／${previous.known_lower_bound.minimum.slots} | ${previous.known_lower_bound.preferred.meet}／${previous.known_lower_bound.preferred.below}／${previous.known_lower_bound.preferred.slots} |\n| H764 | ${total.minimum.meet}／${total.minimum.below}／${total.minimum.slots} | ${total.preferred.meet}／${total.preferred.below}／${total.preferred.slots} |\n| 淨變化 | +${total.minimum.meet-previous.known_lower_bound.minimum.meet}達標；欠槽${total.minimum.slots-previous.known_lower_bound.minimum.slots} | +${total.preferred.meet-previous.known_lower_bound.preferred.meet}達標；欠槽${total.preferred.slots-previous.known_lower_bound.preferred.slots} |\n\n2012年已知93列：最低線${year2012.minimum.meet}達標／${year2012.minimum.below}未達標、欠${year2012.minimum.slots}格；偏好線${year2012.preferred.meet}達標／${year2012.preferred.below}未達標、欠${year2012.preferred.slots}格。H763的2012欠槽162只屬較窄overlay範圍；擴大後減為${year2012.minimum.slots}。\n\n## 更新後最高欠槽年份\n\n| 年份 | 已知人年列 | 最低線達標／未達標 | 最低欠槽 | 偏好未達標 | 偏好欠槽 |\n|---:|---:|---:|---:|---:|---:|\n${topTable}\n\n下一入口改為${topYears[0].year}年；這些是成員—年份—topic assignment slots，不能換算成獨立新聞數。固定3個候選family上限（1主選＋最多2備選）不變。完整名冊分母及整體百分比仍為unknown／null。\n\n## 來源界線與驗收\n\n- H636：重用既有來源稽核AKB15-S2292、S2178、S2293、S2296、S2297；這次只把owner links對回H763 row-level ledger。\n- H624：AKB官方公告AKB15-S2300列新Team K／A／B三隊初日及各16名預定成員，並註明後續名單輪換；只算預定名單題材。\n- 本檔是research census/rebase，不表示每個成員均有獨立名場面，不把同一史實拆成重複題目。runtime/UI/save/replay/gameplay均未驗。\n- 指定研究驗證器結果待執行：\u0060node scripts/validate-r15-research.mjs\u0060。\n`;
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/qa/h764-report.md'), report, 'utf8');
write('config/qa/content-budget-matrix.json', (() => {
  const budget = read('config/qa/content-budget-matrix.json');
  budget.latest_member_year_overlay_rebase_h764 = {
    status: 'reconciled_selected_overlay_lower_bound_not_complete_history', evidence: base + 'member-year-overlay-rebase-h764.json',
    census: base + 'member-year-priority-census-h764.json', report: 'docs/qa/h764-report.md', known_member_year_rows: total.known_rows,
    minimum: total.minimum, preferred: total.preferred, full_member_year_denominator: null, overall_completion_percent: null,
    added_links: knownLinks.length, h636_links: countH636, h624_links: countH624, next_priority_year: topYears[0].year,
    maximum_distinct_event_families_per_batch: 3, runtime_verified: false, validation_result: 'pending',
  };
  return budget;
})());
const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = {
  id: 'H764', subject: '既有H636/H624題材名單回併member-year priority census', year_range: '2012, against 2005-2026 known lower-bound census',
  claim_ids: [], claim_source: null,
  research_status: '重播H763 overlay scope，對既有H636單曲名單與H624新Team初日預定名單作逐人逐年去重；新增163條可追溯owner links，重排年度欠槽。這是範圍擴大與對帳，不新增歷史主張。',
  runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false,
  tested_engine: 'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  acceptance_contract: '可重現H763 baseline 1,332 rows / minimum 573-759-1574 / preferred 293-1039-3013；恰新增H636 115及H624 48筆去重topic assignments；H764 minimum 606-726-1484、preferred 316-1016-2899；full denominator及overall percentage維持null。',
  evidence: [base + 'member-year-overlay-rebase-h764.json', base + 'member-year-priority-census-h764.json', 'docs/qa/h764-report.md', 'data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json', 'data/research/2026-10-25-akb-milestones/akb-2012-waiting-stage-opening-plan-h624.json'],
  known_member_year_rows_reconciled: total.known_rows, shared_event_families: 3, owner_assignments_added: knownLinks.length,
  runtime_moments_added: 0, new_playable_events: 0, runtime_verified_contracts: 0,
  owner_minimum_after: { known_rows: total.known_rows, rows_meeting: total.minimum.meet, rows_below: total.minimum.below, assignment_slots: total.minimum.slots, full_member_year_denominator: null },
  owner_preferred_after: { known_rows: total.known_rows, rows_meeting: total.preferred.meet, rows_below: total.preferred.below, assignment_slots: total.preferred.slots, full_member_year_denominator: null },
  full_member_year_denominator: null, overall_completion_percent: null, validation_result: 'pending',
};
matrix.rows = [matrixRow, ...matrix.rows.filter(row => row.id !== 'H764')];
matrix.counts = {
  ...(matrix.counts || {}),
  rows: matrix.rows.length,
  checks: matrix.rows.filter(row => row.id !== 'H19').length,
  gap: matrix.rows.filter(row => row.runtime_status === 'gap').length,
  partial_mechanism: matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length,
  reference_study_only: matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter(row => row.runtime_status === 'full' && row.runtime_verified === true).length,
  runtime_verified_contracts: matrix.rows.filter(row => row.runtime_verified === true).length,
};
write('config/qa/history-interaction-matrix.json', matrix);

const gapFile = base + 'member-year-priority-census-h763-2012-gaps.json';
const oldGap = read(gapFile);
oldGap.status = 'superseded_selected_overlay_scope_by_H764';
oldGap.superseded_by = base + 'member-year-priority-census-h764-2012-gaps.json';
oldGap.caveat = 'Historical H763 snapshot. It omitted existing H636/H624 owner overlays and is not the current 2012 gap list.';
write(gapFile, oldGap);
const oldReportPath = path.join(root, 'docs/qa/h763-report.md');
const oldReport = fs.readFileSync(oldReportPath, 'utf8');
const correction = '## H764範圍更正\n\nH763 2012欠槽162是其列出的owner-overlay範圍，不是完整現況。H764重播H763並納入已存在H636（115條）及H624（48條）名單連結後，2012最低線欠槽為72；請用[H764重算報告](h764-report.md)及新gap detail，不要再引用H763 gap檔作現行缺口。\n\n';
fs.writeFileSync(oldReportPath, oldReport.includes('## H764範圍更正') ? oldReport : correction + oldReport, 'utf8');

const h764Progress = `# H764｜已存在的2012名單歸併與年度優先序更新\n\n- 基線H763：1,332已知人年；minimum ${previous.known_lower_bound.minimum.meet}/${previous.known_lower_bound.minimum.below}/${previous.known_lower_bound.minimum.slots}；preferred ${previous.known_lower_bound.preferred.meet}/${previous.known_lower_bound.preferred.below}/${previous.known_lower_bound.preferred.slots}。\n- 本輪只將既有H636（${countH636}）及H624（${countH624}）source-backed links併入，共${knownLinks.length}筆；未新增史實、raw row、runtime moment或可玩事件。\n- H764 selected-overlay census：minimum ${total.minimum.meet}/${total.minimum.below}/${total.minimum.slots}；preferred ${total.preferred.meet}/${total.preferred.below}/${total.preferred.slots}；完整人年分母unknown，整體完成率null。\n- 2012由minimum欠槽162修正到${year2012.minimum.slots}；現行最高欠槽年${topYears[0].year}（${topYears[0].minimum.slots}）。這是已選overlay範圍，不是完整全局缺口。\n- 證據：[H764報告](docs/qa/h764-report.md)、[逐年census](${base}member-year-priority-census-h764.json)、[rebase links](${base}member-year-overlay-rebase-h764.json)。\n- 驗證：H763 baseline與H764總數由腳本斷言；R15 validator待跑；無runtime／save／replay／gameplay驗收。\n\n---\n\n`;
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  fs.writeFileSync(path.join(root, file), replaceBlock(current, 'H764-STATUS', h764Progress), 'utf8');
}
const h764Tasks = `# 最新任務 H764｜回併既有overlay並重排優先年份\n\n- [x] 逐列重播H763 scope，baseline核回1,332人年及原minimum/preferred總數。\n- [x] 去重併回H636兩個單曲名單題材115 links與H624初日預定名單48 links；不擴寫成出席。\n- [x] 重算全已知人年、2012缺槽、最高優先年份；標明完整分母unknown。\n- [x] 備份被改文件，更新H763 gap檔過期標記、驗收矩陣、content budget及交接。\n- [ ] 執行唯一允許的研究驗證器，保存H763→H764 current/diff及精確結果。\n- [ ] 接續新排名最高年度的下一個mandatory-first source-backed family；每topic最多3 families。\n\n---\n\n`;
let taskText = fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8');
fs.writeFileSync(path.join(root, 'TASKS.md'), replaceBlock(taskText, 'H764-TASKS', h764Tasks), 'utf8');
const h764Handoff = `# 最新交接 H764｜H636/H624既有題材回併\n\n- Source-based overlay census only; H763 exact selected scope reproduced before H764 additions. H636 contributed 115 new member-year-topic links; H624 contributed 48 planned starting-lineup links; 163 total across 3 families.\n- H764 totals: known 1,332 rows; minimum ${total.minimum.meet}/${total.minimum.below}/${total.minimum.slots}; preferred ${total.preferred.meet}/${total.preferred.below}/${total.preferred.slots}; denominator null. 2012 minimum ${year2012.minimum.meet}/${year2012.minimum.below}/${year2012.minimum.slots}; next priority year ${topYears[0].year} (${topYears[0].minimum.slots}).\n- H624 is an official planned first-show roster, not evidence of as-run attendance. H636 reuses previous single-roster sources. Neither creates a new runtime/playable event in this batch.\n- Artifacts: ${base}member-year-overlay-rebase-h764.json; ${base}member-year-priority-census-h764.json; docs/qa/h764-report.md; docs/research/akb-2012-existing-topic-roster-rebase-h764.md.\n- Runtime freeze growth-0.90.0 / moments v79 / members v43 / schema1. Do not run build/tests/browser/gameplay/save/load/replay. Sole allowed validator: \`node scripts/validate-r15-research.mjs\`. Current R15 diff pending.\n\n---\n\n`;
for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  fs.writeFileSync(path.join(root, file), replaceBlock(current, `H764-${file === 'CODEX_HANDOFF.md' ? 'CODEX' : 'DEBUG'}`, h764Handoff), 'utf8');
}
fs.writeFileSync(path.join(root, 'docs/research/akb-2012-existing-topic-roster-rebase-h764.md'), report, 'utf8');
console.log(JSON.stringify({ id: 'H764', knownRows: total.known_rows, minimum: total.minimum, preferred: total.preferred, year2012: year2012.minimum, year2012Preferred: year2012.preferred, addedLinks: knownLinks.length, h636: countH636, h624: countH624, nextYear: topYears[0].year, nextYearSlots: topYears[0].minimum.slots }, null, 2));

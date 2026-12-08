import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const chronology = 'data/research/2026-10-25-member-chronology/';
const milestones = 'data/research/2026-10-25-akb-milestones/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, x) => { const file = path.join(root, p); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(x, null, 2) + '\n', 'utf8'); };
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, p))).digest('hex').toUpperCase();
const add = (map, key, value) => { if (!map.has(key)) map.set(key, new Set()); map.get(key).add(value); };
const replaceBlock = (source, id, body) => {
  const start = '<!-- ' + id + '-BEGIN -->', end = '<!-- ' + id + '-END -->';
  const block = start + '\n' + body.trim() + '\n' + end + '\n\n';
  const i = source.indexOf(start), j = source.indexOf(end);
  return i >= 0 && j >= i ? source.slice(0, i) + block + source.slice(j + end.length).replace(/^\r?\n+/, '') : block + source;
};

const backupFiles = [
  'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json', 'output/r15-summary.json'
];
const backupRoot = 'output/h769/prewrite-2026-11-26';
if (!fs.existsSync(path.join(root, backupRoot, 'manifest.json'))) {
  const manifest = [];
  for (const rel of backupFiles) {
    const bytes = fs.readFileSync(path.join(root, rel));
    const target = path.join(root, backupRoot, rel.replaceAll('/', '__'));
    fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, bytes);
    manifest.push({ path: rel, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(), size: bytes.length });
  }
  write(backupRoot + '/manifest.json', manifest);
}

const coverage = read(chronology + 'member-year-coverage.json');
const targets = read(chronology + 'member-year-owner-target-materialization-h753.json');
const baseline = read(chronology + 'member-year-priority-census-h768.json');
const prior = read(chronology + 'member-year-overlay-rebase-h768.json');
const events = read(milestones + 'events.json');
const memberEvents = read(milestones + 'member-events.json');
const eventHashBefore = sha(milestones + 'events.json');
const sources = read(milestones + 'sources.json');
const claims = read(milestones + 'claims.json');
const stageEvent = events.find((x) => x.id === 'akb-2007-team-b-first-stage-opening-day');
if (!stageEvent || stageEvent.event_date !== '2007-04-08' || stageEvent.member_ids.length !== 16 || stageEvent.member_names_ja.length !== 16) throw new Error('H769 source event scope drift');
for (const id of ['AKB15-S325', 'AKB15-S326', 'AKB15-S327', 'AKB15-S1500']) if (!sources.some((x) => x.id === id)) throw new Error('H769 source id missing: ' + id);
for (const id of ['AKB15-C315', 'AKB15-C316', 'AKB15-C317', 'AKB15-C1522']) if (!claims.some((x) => x.id === id)) throw new Error('H769 claim id missing: ' + id);
const topicForEvent = (event, fallback) => {
  const rows = memberEvents.filter((x) => x.related_event_id === event.id && x.topic_group);
  const counts = new Map(); for (const row of rows) counts.set(row.topic_group, (counts.get(row.topic_group) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] || fallback;
};

const rowById = new Map(coverage.member_years.map((r) => [r.id, r]));
const targetById = new Map(targets.rows.map((r) => [r.member_year_id, r]));
const owner = new Map();
for (const r of read(chronology + 'member-year-runtime-overlay-reconciliation-h671.json').assignments) add(owner, r.member_id + '@' + r.year, r.moment_id);
for (const h of ['741', '743', '744', '745']) {
  const file = read(chronology + 'member-year-candidate-event-reconciliation-h' + h + '.json');
  for (const [i, r] of (file.credits || []).entries()) add(owner, r.member_id + '@' + r.year, r.topic_group || r.member_event_candidate_id || (r.member_event_candidate_ids || []).join('+') || ('H' + h + ':' + r.member_id + '@' + r.year + ':' + i));
}
for (const h of ['747', '748', '749', '750', '751', '752', '757', '758', '759', '760', '761', '762']) {
  const file = read(chronology + 'member-year-owner-target-reconciliation-h' + h + '.json');
  const list = h === '747' ? file.h747_assignments : h === '748' ? file.changed_member_years : (file['h' + h + '_member_year_topic_assignments'] || []);
  for (const [i, item] of list.entries()) {
    const row = item.member_id ? rowById.get(item.member_id + '@' + item.year) : coverage.member_years.find((r) => r.year === item.year && r.name_ja === item.member_name_ja);
    if (row) add(owner, row.member_id + '@' + item.year, item.topic_group_id || ('H' + h + ':' + row.member_id + '@' + row.year + ':' + i));
  }
}
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) owner.get(row.member_id + '@' + row.year)?.delete(topic);
for (const h of ['764', '765', '766', '767', '768']) {
  const overlay = read(chronology + 'member-year-overlay-rebase-h' + h + '.json');
  for (const link of overlay.links) add(owner, link.member_id + '@' + link.year, link.topic_id);
}

const calculate = () => {
  const buckets = new Map();
  for (const row of coverage.member_years) {
    const target = targetById.get(row.id); if (!target) throw new Error('No target for ' + row.id);
    const count = row.counted_topic_count + (owner.get(row.member_id + '@' + row.year)?.size || 0);
    const key = row.year + '|' + target.tier;
    if (!buckets.has(key)) buckets.set(key, { year: row.year, tier: target.tier, known_rows: 0, minimum: { meet: 0, below: 0, slots: 0 }, preferred: { meet: 0, below: 0, slots: 0 } });
    const bucket = buckets.get(key); bucket.known_rows++;
    for (const [band, need] of [['minimum', target.current_minimum], ['preferred', target.preferred_target]]) {
      if (count >= need) bucket[band].meet++; else { bucket[band].below++; bucket[band].slots += need - count; }
    }
  }
  const years = [...new Set([...buckets.values()].map((x) => x.year))].map((year) => {
    const rows = [...buckets.values()].filter((x) => x.year === year);
    const sum = (band, field) => rows.reduce((total, x) => total + x[band][field], 0);
    return { year, known_rows: rows.reduce((n, x) => n + x.known_rows, 0), minimum: { meet: sum('minimum', 'meet'), below: sum('minimum', 'below'), slots: sum('minimum', 'slots') }, preferred: { meet: sum('preferred', 'meet'), below: sum('preferred', 'below'), slots: sum('preferred', 'slots') }, by_tier: rows.map(({ tier, known_rows, minimum, preferred }) => ({ tier, known_rows, minimum, preferred })) };
  }).sort((a, b) => b.minimum.slots - a.minimum.slots || b.minimum.below - a.minimum.below);
  return { years, total: { known_rows: coverage.member_years.length, minimum: { meet: years.reduce((n, x) => n + x.minimum.meet, 0), below: years.reduce((n, x) => n + x.minimum.below, 0), slots: years.reduce((n, x) => n + x.minimum.slots, 0) }, preferred: { meet: years.reduce((n, x) => n + x.preferred.meet, 0), below: years.reduce((n, x) => n + x.preferred.below, 0), slots: years.reduce((n, x) => n + x.preferred.slots, 0) } } };
};
const baselineComputed = calculate();
for (const band of ['minimum', 'preferred']) for (const field of ['meet', 'below', 'slots']) if (baselineComputed.total[band][field] !== baseline.known_lower_bound[band][field]) throw new Error('H768 baseline drift at ' + band + '.' + field);

const selectedTopic = topicForEvent(stageEvent, 'team_b_first_stage_opening_2007-04-08');
const alternativeEvents = [
  ['team_b_first_stage', 'akb-2007-team-b-first-stage-opening-day'],
  ['keibetsu_handshake', 'akb-2007-keibetsu-single-april-handshake-events'],
  ['agency_affiliation', 'akb-2007-agency-affiliation-announcement']
];
const yearRowFor = (memberId) => rowById.get(memberId + '@2007') || null;
const rosterForEvent = (event, topicId, batchId, familyId) => event.member_ids.map((memberId, i) => {
  const name = event.member_names_ja[i];
  const row = yearRowFor(memberId);
  const candidate = memberId.startsWith('akb-candidate:');
  const rawCounted = !!row && (row.counted_topic_ids || []).includes(topicId);
  const priorCounted = !!row && owner.get(memberId + '@2007')?.has(topicId);
  const status = candidate ? 'candidate_identity_withheld' : !row ? 'no_unique_known_2007_AKB_member_year' : rawCounted || priorCounted ? 'already_counted' : 'new_canonical_link';
  return { source_order: i + 1, event_member_id: memberId, name_ja_source: name, member_year_id: row?.id || null, member_id: row?.member_id || null, raw_topic_already_counted: rawCounted, status };
});
const candidates = [];
for (const [family, eventId] of alternativeEvents) {
  const event = events.find((x) => x.id === eventId);
  const topicId = topicForEvent(event, family === 'team_b_first_stage' ? selectedTopic : 'h769_compare_' + family);
  const roster = rosterForEvent(event, topicId, 'H769', family);
  const counts = Object.fromEntries([...new Set(roster.map((r) => r.status))].map((s) => [s, roster.filter((r) => r.status === s).length]));
  const eligible = roster.filter((r) => r.status === 'new_canonical_link');
  const before = calculate().years.find((x) => x.year === 2007).minimum.slots;
  for (const r of eligible) add(owner, r.member_id + '@2007', topicId);
  const afterSlots = calculate().years.find((x) => x.year === 2007).minimum.slots;
  for (const r of eligible) owner.get(r.member_id + '@2007').delete(topicId);
  candidates.push({ family, event_id: eventId, roster_count: event.member_ids.length, status_counts: counts, canonical_links_if_selected: eligible.length, minimum_slots_before: before, minimum_slots_after: afterSlots, minimum_slots_reduced: before - afterSlots });
}
const selected = stageEvent;
const roster = rosterForEvent(selected, selectedTopic, 'H769', '2007-team-b-youth-girls-stage');
const counts = Object.fromEntries([...new Set(roster.map((r) => r.status))].map((s) => [s, roster.filter((r) => r.status === s).length]));
const links = roster.filter((r) => r.status === 'new_canonical_link').map((r) => ({
  batch_id: 'H769', year: 2007, member_id: r.member_id, member_year_id: r.member_year_id, name_ja: r.name_ja_source,
  topic_id: selectedTopic, event_family_id: '2007-team-b-youth-girls-stage', event_source_row_id: selected.id,
  source_ids: ['AKB15-S325', 'AKB15-S326', 'AKB15-S327', 'AKB15-S1500'],
  claim_ids: ['AKB15-C315', 'AKB15-C316', 'AKB15-C317', 'AKB15-C1522'],
  evidence: ['The contemporaneous 2007-04-08 eyewitness account names the 16 participants on stage at the reported Team B opening-day occasion; the official blog and archive separately place the stage start on 2007-04-08.'],
  evidence_scope: 'One named public-stage appearance reported on 2007-04-08. The account calls the occasion ゲネプロ; later recollection and official stage-start labels are retained as a terminology difference. This link establishes neither formal accession nor continuous membership, other performance dates, universal audience response, nor player attendance.'
}));
const rosterStatusCounts = counts;
if (links.length !== 0 || rosterStatusCounts.already_counted !== 14 || rosterStatusCounts.candidate_identity_withheld !== 2 || rosterStatusCounts.no_unique_known_2007_AKB_member_year) throw new Error('Unexpected H769 roster crosswalk ' + JSON.stringify({ links: links.length, counts: rosterStatusCounts }));
for (const link of links) add(owner, link.member_id + '@2007', link.topic_id);
const after = calculate();
const year2007 = after.years.find((x) => x.year === 2007);
const nextYear = after.years[0];
const gapRows = coverage.member_years.filter((r) => r.year === 2007).map((r) => {
  const target = targetById.get(r.id), count = r.counted_topic_count + (owner.get(r.member_id + '@2007')?.size || 0);
  return { member_year_id: r.id, member_id: r.member_id, name_ja: r.name_ja, cohort_label: r.cohort_label, tier: target.tier, effective_topic_count: count, minimum_target: target.current_minimum, minimum_gap: Math.max(0, target.current_minimum - count), preferred_target: target.preferred_target, preferred_gap: Math.max(0, target.preferred_target - count) };
}).filter((r) => r.minimum_gap || r.preferred_gap).sort((a, b) => b.minimum_gap - a.minimum_gap || b.preferred_gap - a.preferred_gap || a.name_ja.localeCompare(b.name_ja, 'ja'));
const tierGapRows = (tier) => after.years.flatMap((year) => {
  const summary = year.by_tier.find((x) => x.tier === tier); if (!summary || !summary.minimum.slots) return [];
  const memberIds = coverage.member_years.filter((r) => r.year === year.year && targetById.get(r.id).tier === tier).map((r) => {
    const count = r.counted_topic_count + (owner.get(r.member_id + '@' + r.year)?.size || 0);
    return count < targetById.get(r.id).current_minimum ? r.id : null;
  }).filter(Boolean);
  return [{ year: year.year, tier, known_rows: summary.known_rows, minimum: summary.minimum, preferred: summary.preferred, member_year_ids_below_minimum: memberIds }];
}).sort((a, b) => b.minimum.slots - a.minimum.slots || b.preferred.slots - a.preferred.slots);

const rebasePath = chronology + 'member-year-overlay-rebase-h769.json';
const rebase = {
  schema: 'akb-member-year-owner-overlay-rebase-v1', id: 'member-year-overlay-rebase-h769', created_at: '2026-11-26',
  status: 'composed_research_only_pending_r15_validator', runtime_verified: false,
  baseline_census: chronology + 'member-year-priority-census-h768.json',
  rules: { source_roster_member_year_join: 'Only direct akb-person id × 2007 row matches become canonical links. Candidate IDs remain withheld even when a candidate year row exists.', topic_deduplication: 'Count one existing shared topic for a member-year; never convert a 16-person roster into 16 events.', assignment_scope: 'A source-bounded single-date public appearance supports one shared topic owner link, not a full-year activity claim.' },
  source_ids: ['AKB15-S325', 'AKB15-S326', 'AKB15-S327', 'AKB15-S1500'], claim_ids: ['AKB15-C315', 'AKB15-C316', 'AKB15-C317', 'AKB15-C1522'],
  selection: { bounded_existing_families_compared: 3, candidate_comparison: candidates, selected_existing_family: null, selected_new_event_families: 0, reason: 'All three candidate rosters already exist as source-linked member-events under their canonical topic_group and are counted in the baseline member-year rows. Do not duplicate them as new owner links; preserve the H768 gap totals.' },
  roster: { topic_id: selectedTopic, source_roster_count: selected.member_ids.length, status_counts: rosterStatusCounts, raw_topic_already_counted: roster.filter((r) => r.raw_topic_already_counted).length, new_owner_links: links.length, source_member_identity_matches: roster.filter((r) => r.status === 'new_canonical_link' || r.status === 'already_counted').length, rows: roster },
  totals: { h768: baseline.known_lower_bound, h769: after.total, delta: { owner_links_added: links.length, new_unique_event_topics: 0, source_records_added: 0, claim_records_added: 0, existing_event_rows_updated: 0, runtime_moments_added: 0, playable_events_added: 0, minimum_slots: after.total.minimum.slots - baseline.known_lower_bound.minimum.slots, preferred_slots: after.total.preferred.slots - baseline.known_lower_bound.preferred.slots } },
  year_2007: { baseline: baseline.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2007), current: year2007, gap_rows: gapRows },
  links, caveats: ['The official blog and current official stage archive identify 2007-04-08 as the stage start; direct retrieval of the blog failed and the current archive URL returned 404 during H769.', 'The directly opened same-day AKB48＠メモリスト report is one observer account titled ゲネプロ and names 16 stage participants. A later memoir remembers a 2007-04-07 rehearsal; terminology is not harmonized.', 'Two source roster IDs remain akb-candidate IDs, so no canonical member-year link is added for them.', 'This research overlay is not a new playable event or proof of year-round activity.'], validation: { status: 'pending', runtime_verified: false }
};
write(rebasePath, rebase);

const census = JSON.parse(JSON.stringify(baseline));
census.id = 'member-year-priority-census-h769'; census.created_at = '2026-11-26'; census.status = 'selected_overlay_lower_bound_research_only'; census.runtime_verified = false;
census.owner_target_sources = [...new Set([...(census.owner_target_sources || []), rebasePath])];
census.known_lower_bound = after.total; census.year_buckets_descending_by_minimum_assignment_slots = after.years;
census.highest_priority_years = after.years.slice(0, 10).map((x) => x.year);
census.early_cohort_highest_gap = tierGapRows('early_1_to_7_and_1_5'); census.historical_kami8_highest_gap = tierGapRows('historical_kami8');
census.prior_snapshot = { id: 'member-year-priority-census-h768', known_lower_bound: baseline.known_lower_bound, year_2007: baseline.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2007) };
census.next_research_entry = { priority_year: nextYear.year, minimum_slots: nextYear.minimum.slots, reason: 'H769 mapped one bounded 2007 Team B event roster; move directly to the next ranked year after recomputing the known-row lower bound. The complete member-year denominator remains unknown.' };
census.validation = { status: 'pending', runtime_verified: false };
const censusPath = chronology + 'member-year-priority-census-h769.json'; write(censusPath, census);
write(chronology + 'member-year-priority-census-h769-2007-gaps.json', { id: 'member-year-priority-census-h769-2007-gaps', census_id: census.id, year: 2007, known_rows: year2007.known_rows, minimum: year2007.minimum, preferred: year2007.preferred, rows: gapRows });

const priorTotal = baseline.known_lower_bound;
const validationText = 'Pending the sole allowed R15 research validator; runtime/gameplay and save/replay acceptance not claimed.';
const qaRow = { id: 'H769', subject: '2007 Team B first-stage roster duplicate audit', year_range: '2007', source_ids: rebase.source_ids, claim_ids: rebase.claim_ids, claim_source: milestones + 'claims.json', research_status: 'The 16-name contemporaneous roster already exists in member-events under its canonical topic_group; 14 canonical 2007 rows already count it, and two candidate IDs remain withheld. Zero new links.', runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: 'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1', acceptance_contract: 'Reproduce H768 census; compare three existing 2007 topic families using their exact member-events topic_group; detect and prevent duplicate owner links; preserve two candidate identities; do not add sources/claims/events or mutate runtime.', evidence: [rebasePath, censusPath, chronology + 'member-year-priority-census-h769-2007-gaps.json', 'docs/qa/h769-report.md', 'docs/research/akb-2007-team-b-first-stage-member-year-rebase-h769.md', backupRoot + '/manifest.json'], known_member_year_rows_reconciled: after.total.known_rows, shared_event_families: 1, owner_assignments_added: links.length, runtime_moments_added: 0, new_playable_events: 0, runtime_verified_contracts: 0, full_member_year_denominator: null, overall_completion_percent: null, validation_result: validationText };
const matrix = read('config/qa/history-interaction-matrix.json'); matrix.rows = [qaRow, ...matrix.rows.filter((x) => x.id !== 'H769')];
matrix.counts = { ...matrix.counts, rows: matrix.rows.length, checks: matrix.rows.filter((x) => x.id !== 'H19').length, gap: matrix.rows.filter((x) => x.runtime_status === 'gap').length, partial_mechanism: matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length, reference_study_only: matrix.rows.filter((x) => ['not_applicable_reference_study', 'reference_study_only'].includes(x.runtime_status)).length, fully_verified_contracts: matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length, runtime_verified_contracts: matrix.rows.filter((x) => x.runtime_verified === true).length };
write('config/qa/history-interaction-matrix.json', matrix);
const budget = read('config/qa/content-budget-matrix.json');
budget.latest_member_year_overlay_rebase_h769 = { status: 'duplicate_audit_research_only_pending_validation', evidence: rebasePath, census: censusPath, report: 'docs/qa/h769-report.md', known_member_year_rows: after.total.known_rows, minimum: after.total.minimum, preferred: after.total.preferred, full_member_year_denominator: null, overall_completion_percent: null, added_links: links.length, selected_event_topics: 0, existing_event_rows_changed: 0, source_records_added: 0, claims_added: 0, validation_result: 'pending', runtime_verified: false };
write('config/qa/content-budget-matrix.json', budget);
const summary = read('output/r15-summary.json');
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.h769_member_year_owner_links_added = links.length; summary.h769_new_runtime_moments = 0; summary.h769_new_playable_events = 0;
write('output/r15-summary.json', summary);

const report = '# H769｜Team B「青春ガールズ」名單重複索引核對\n\n## 基線 → 本輪核對\n\nH768基線為已知1,332列；minimum 636/696/1,412，preferred 343/989/2,784，完整member-year分母未知。2007本身已知65列，minimum 23/42/125、preferred ' + baseline.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2007).preferred.meet + '/' + baseline.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2007).preferred.below + '/' + baseline.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2007).preferred.slots + '。\n\n本輪比較三個既有2007題材，並核對其member-events資料的確切topic_group：\n\n| 既有題材 | 名單人數 | canonical links已在基線計入 | minimum欠槽改善 |\n|---|---:|---:|---:|\n' + candidates.map((x) => '| ' + x.family + ' | ' + x.roster_count + ' | ' + (x.status_counts.already_counted || 0) + ' | ' + x.minimum_slots_reduced + ' |').join('\n') + '\n\nTeam B同期報告的16人已對應至既有topic_group team_b_first_stage_opening_2007-04-08；14條canonical 2007人年題材早已計入H768基線，另兩個候補ID不升格。因此H769更正為**新增0條owner link、minimum及preferred欠槽改善0**。此前以不同moment ID重複計算的14條及13格改善撤回。本輪沒有新增事件、來源或claim，也沒有修改既有事件列、runtime或存檔。\n\n## 來源核對與邊界\n\nAKB15-S325官方Blog及S326官方公演檔案在既有來源庫中將「青春ガールズ」公演開始日列為2007-04-08。H769重開時Blog直連無法取得，現行官方公演檔案回404；因此不以它們重新確認逐人演出。可直接讀到的AKB48＠メモリスト同期報告AKB15-S327標題使用「ゲネプロ」，內文記錄13:02開演及台上16人，日期為2007-04-08。來源是單一觀演者的同期記錄，不代表全體觀眾反應。AKB15-C1522保留一篇2019個人回憶所述4月7日公開ゲネプロ；「官方公演開始日」、「同期報告用語」及後來個人記憶不被合併成同一個無爭議標籤。\n\n同一個團體舞台只算一個共享topic。一次被點名的舞台出現不推出正式加入日、全年持續活動、其他日期演出或玩家曾入場。這是人年索引研究，並非可玩驗收。\n\n## 欠槽重算\n\nH769重算回H768：全庫minimum ' + after.total.minimum.meet + '/' + after.total.minimum.below + '/' + after.total.minimum.slots + '，preferred ' + after.total.preferred.meet + '/' + after.total.preferred.below + '/' + after.total.preferred.slots + '。2007最低 ' + year2007.minimum.meet + '/' + year2007.minimum.below + '/' + year2007.minimum.slots + '。完整成員年分母未知，整體完成率不報百分比。下一個最高priority年為' + nextYear.year + '（minimum欠' + nextYear.minimum.slots + '格）。\n\n## 實際驗證\n\n' + validationText + '\n\n本輪用唯一允許命令與H768保存的R15檢查快照比較；研究資料驗證不等於runtime、UI、舊檔相容、存檔／replay或實玩通過。\n\n## 主要產物\n\n- ' + rebasePath + '\n- ' + censusPath + '\n- docs/research/akb-2007-team-b-first-stage-member-year-rebase-h769.md\n- docs/qa/h769-report.md\n- ' + backupRoot + '/manifest.json\n';
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true }); fs.writeFileSync(path.join(root, 'docs/qa/h769-report.md'), report, 'utf8');
const research = '# H769來源研究｜2007 Team B「青春ガールズ」名單去重\n\n- 年份與題材：2007-04-08，同一個Team B「青春ガールズ」舞台／首次演出題材。\n- 團體Event row：' + selected.id + '；既有member-events topic_group：' + selectedTopic + '。不修改任何一列。\n- 同期來源：AKB15-S327，AKB48＠メモリスト於2007-04-08 17:23發表的現場報告。頁面可直接讀取；標題稱「ゲネプロ」，作者敘述抽選與13:02開演，並逐一記下16名舞台參與者。這是一位觀演者的個人記錄。\n- 官方交叉來源：AKB15-S325說明48人／每隊16人及Team B在4月8日stage debut；H769直連時無法取得。AKB15-S326列「青春ガールズ」期間與收錄成員，現行URL本次回404；它本身不證明首日逐人出演。\n- 用語衝突：AKB15-C1522同時保留官方開始日、同期報告的ゲネプロ標題，以及2019個人回憶所述4月7日公開ゲネプロ。沒有裁定哪個粉絲用語才是唯一正確名稱。\n- 16個報告姓名與member-events的16筆source-linked記錄相符。14個canonical 2007 member-year rows已將topic_group計入基線；另外兩個ID維持候補、不升格。本輪不新增owner link。\n- 不據此推定正式加入／畢業日、全年活動、其他場次演出、觀眾普遍情緒、玩家入場或玩家與成員私人互動。\n- 候選封頂：只比較Team B首演、軽蔑していた愛情握手會、事務所移籍公告三個已登錄family。每個都先以精確topic_group去重；不得把同一題材用另一個moment ID重算。\n- 研究與來源索引而已，未新增遊戲事件、moment、source或claim，亦未實玩。\n';
fs.mkdirSync(path.join(root, 'docs/research'), { recursive: true }); fs.writeFileSync(path.join(root, 'docs/research/akb-2007-team-b-first-stage-member-year-rebase-h769.md'), research, 'utf8');

const status = '# H769｜2007 Team B首演名單去重核對\n\n- **基線：**H768已知1,332列；minimum 636/696/1,412，preferred 343/989/2,784；完整分母unknown。\n- **本輪核對：**確認Team B 16人報告早已由同一個member-events topic_group計入基線，14 canonical rows已計入，2個候補ID保留；本輪owner links新增0。\n- **更正後缺槽：**全庫minimum ' + after.total.minimum.meet + '/' + after.total.minimum.below + '/' + after.total.minimum.slots + '，preferred ' + after.total.preferred.meet + '/' + after.total.preferred.below + '/' + after.total.preferred.slots + '；2007 minimum ' + year2007.minimum.meet + '/' + year2007.minimum.below + '/' + year2007.minimum.slots + '。完整分母未知，不報整體百分比。\n- **實際驗證：**' + validationText + '\n- **下一入口：**priority year ' + nextYear.year + '，minimum欠' + nextYear.minimum.slots + '格；掃描現有目錄時先核member-events topic_group，避免別名重算。\n- [H769驗收報告](docs/qa/h769-report.md) · [研究筆記](docs/research/akb-2007-team-b-first-stage-member-year-rebase-h769.md) · [' + rebasePath + '](' + rebasePath + ') · [' + censusPath + '](' + censusPath + ')\n\n---\n';
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const text = fs.readFileSync(path.join(root, file), 'utf8'); fs.writeFileSync(path.join(root, file), replaceBlock(text, 'H769-STATUS', status), 'utf8');
}
const tasks = '# 最新任務 H769｜2007 Team B名單去重核對\n\n- [x] 比較三個現有2007事件family並以member-events精確topic_group驗證重複。\n- [x] 確認14 canonical rows已計入，兩個候補身份不升格；新增owner links為0。\n- [x] 撤回別名topic造成的錯誤13格改善，恢復H768已驗證的欠槽基線。\n- [x] 保留官方stage日期與ゲネプロ／後出回憶的用語差異；不宣稱正式加入、全年出勤或普遍粉絲反應。\n- [x] 更新H769 rebase、priority census、2007 gap rows、來源研究、QA驗收矩陣與進度交接。\n- [x] 不改sources.json、claims.json、events.json、runtime moments、member data或save/replay。\n- [ ] 重新執行唯一允許研究驗證器，與H768快照比較並更新current/diff。\n- [ ] 驗證後依去重過的排序進入下一個可量化缺口。\n\n---\n';
fs.writeFileSync(path.join(root, 'TASKS.md'), replaceBlock(fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'), 'H769-TASKS', tasks), 'utf8');
const sourceReview = '# H769 source review｜Team B「青春ガールズ」2007年4月8日\n\nAKB15-S327 [AKB48＠メモリスト同期現場報告](https://akb48.blog.fc2.com/blog-entry-487.html) was directly reopened. The page is dated 2007-04-08 17:23 and names the participants in its first-stage report; it identifies the occasion as ゲネプロ, so it supports a single reported public-stage appearance, not an unqualified claim about formal debut terminology or all performances. AKB15-S325 is the existing official-blog record of a 48-member/three-team snapshot and Team B stage start on April 8; direct access failed in H769. AKB15-S326 is the existing official stage archive for stage dates/recording cast; its current URL returned 404 in H769. AKB15-C1522 preserves a separate 2019 recollection of an April 7 public rehearsal and is used only for the unresolved terminology/date-memory note. No source or claim rows were added or altered.\n';
fs.writeFileSync(path.join(root, 'SOURCE_INVENTORY.md'), replaceBlock(fs.readFileSync(path.join(root, 'SOURCE_INVENTORY.md'), 'utf8'), 'H769-SOURCE', sourceReview), 'utf8');
const handoff = '# 最新交接 H769｜2007 Team B「青春ガールズ」名單去重\n\n- H768 baseline reproduced exactly: 1,332 known rows; min 636/696/1,412, preferred 343/989/2,784. Full denominator and overall percentage remain null.\n- Three existing 2007 families were compared against exact member-events topic groups. Team B group team_b_first_stage_opening_2007-04-08 already links 14 canonical people in the 2007 year rows; two candidate IDs remain withheld. H769 adds zero owner links and no slot improvement. Earlier alias-based report of 14 new links / 13 slots is withdrawn.\n- No source, claim, event row, raw member-year, runtime, or save/replay was changed. Existing official and observer records retain their terminology/date caveat.\n- The H769 rebase and census have been corrected to match H768 totals. Re-run the sole allowed validator and compare against H768 before moving on.\n- R15 validator still pending. Sole allowed command: node scripts/validate-r15-research.mjs. Do not run build/tests/browser/gameplay/save/load/replay. Runtime freeze growth-0.90.0 / moments v79 / members v43 / schema1. Research-only, not playable acceptance.\n- Artifacts: ' + rebasePath + '; ' + censusPath + '; docs/qa/h769-report.md; output/h769/prewrite-2026-11-26/manifest.json.\n';
for (const [file, marker] of [['CODEX_HANDOFF.md', 'H769-CODEX'], ['DEBUG_HANDOFF.md', 'H769-DEBUG']]) fs.writeFileSync(path.join(root, file), replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff), 'utf8');

const untouchedEventHash = sha(milestones + 'events.json');
if (untouchedEventHash !== eventHashBefore) throw new Error('H769 unexpectedly changed events.json');
console.log(JSON.stringify({ id: 'H769', candidate_comparison: candidates, roster_status_counts: rosterStatusCounts, new_owner_links: links.length, before: priorTotal, after: after.total, year_2007: year2007, next_priority_year: nextYear.year, source_count: sources.length, claim_count: claims.length, event_count: events.length, events_json_unchanged_sha256: untouchedEventHash }, null, 2));

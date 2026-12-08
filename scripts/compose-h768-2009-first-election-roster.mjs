import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const chronology = 'data/research/2026-10-25-member-chronology/';
const milestones = 'data/research/2026-10-25-akb-milestones/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, x) => { const file = path.join(root, p); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, `${JSON.stringify(x, null, 2)}\n`, 'utf8'); };
const add = (map, key, value) => { if (!map.has(key)) map.set(key, new Set()); map.get(key).add(value); };
const replaceBlock = (source, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`, i = source.indexOf(start), j = source.indexOf(end);
  return i >= 0 && j >= i ? `${source.slice(0, i)}${block}${source.slice(j + end.length).replace(/^\r?\n+/, '')}` : `${block}${source}`;
};

const backupFiles = [
  'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json', 'output/r15-summary.json',
  milestones + 'sources.json', milestones + 'claims.json', milestones + 'events.json'
];
const backupRoot = 'output/h768/prewrite-2026-11-26';
if (!fs.existsSync(path.join(root, backupRoot, 'manifest.json'))) {
  const manifest = [];
  for (const rel of backupFiles) {
    const bytes = fs.readFileSync(path.join(root, rel));
    const target = path.join(root, backupRoot, rel.replaceAll('/', '__'));
    fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, bytes);
    manifest.push({ path: rel, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(), size: bytes.length });
  }
  write(`${backupRoot}/manifest.json`, manifest);
}

const coverage = read(chronology + 'member-year-coverage.json');
const targets = read(chronology + 'member-year-owner-target-materialization-h753.json');
const baseline = read(chronology + 'member-year-priority-census-h767.json');
const overlays = ['764', '765', '766', '767'].map((id) => read(`${chronology}member-year-overlay-rebase-h${id}.json`));
const rowById = new Map(coverage.member_years.map((r) => [`${r.member_id}@${r.year}`, r]));
const targetById = new Map(targets.rows.map((r) => [r.member_year_id, r]));
const owner = new Map(), put = (id, year, topic) => add(owner, `${id}@${year}`, topic);
for (const row of read(chronology + 'member-year-runtime-overlay-reconciliation-h671.json').assignments) put(row.member_id, row.year, row.moment_id);
for (const h of ['741', '743', '744', '745']) {
  const file = read(`${chronology}member-year-candidate-event-reconciliation-h${h}.json`);
  for (const [i, row] of (file.credits || []).entries()) put(row.member_id, row.year, row.topic_group || row.member_event_candidate_id || (row.member_event_candidate_ids || []).join('+') || `H${h}:${row.member_id}@${row.year}:${i}`);
}
for (const h of ['747', '748', '749', '750', '751', '752', '757', '758', '759', '760', '761', '762']) {
  const file = read(`${chronology}member-year-owner-target-reconciliation-h${h}.json`);
  const list = h === '747' ? file.h747_assignments : h === '748' ? file.changed_member_years : (file[`h${h}_member_year_topic_assignments`] || []);
  for (const [i, item] of list.entries()) {
    const row = item.member_id ? rowById.get(`${item.member_id}@${item.year}`) : coverage.member_years.find((r) => r.year === item.year && r.name_ja === item.member_name_ja);
    if (row) put(row.member_id, item.year, item.topic_group_id || `H${h}:${row.member_id}@${row.year}:${i}`);
  }
}
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) owner.get(`${row.member_id}@${row.year}`)?.delete(topic);
for (const overlay of overlays) for (const link of overlay.links) put(link.member_id, link.year, link.topic_id);

const rawNames = [
  '前田敦子', '大島優子', '篠田麻里子', '渡辺麻友', '高橋みなみ', '小嶋陽菜', '板野友美', '佐藤亜美菜', '柏木由紀',
  '河西智美', '小野恵令奈', '秋元才加', '北原里英', '宮沢佐江', '佐藤由加理', '峯岸みなみ', '浦野一美', '宮崎美穂',
  '松井珠理奈', '多田愛佳', '倉持明日香', '米沢瑠美', '高城亜樹', '大堀恵', '増田有華', '平嶋夏海', '指原莉乃', '片山陽加', '松井玲奈', '松原夏海'
];
if (rawNames.length !== 30) throw new Error(`Expected 30 listed ranks; got ${rawNames.length}`);
const normalize = (s) => s.replace(/[\s\u3000]/g, '').replaceAll('宮沢', '宮澤');
const topic = 'akb_2009_senbatsu_election_rank_progression';
const roster = [], links = [];
for (const [i, sourceName] of rawNames.entries()) {
  const matches = coverage.member_years.filter((r) => r.year === 2009 && normalize(r.name_ja) === normalize(sourceName));
  const row = matches.length === 1 ? matches[0] : null;
  const candidate = row && !row.member_id.startsWith('akb-person:');
  const rawCounted = !!row && (row.counted_topic_ids || []).includes(topic);
  const priorOwnerCounted = !!row && owner.get(`${row.member_id}@2009`)?.has(topic);
  const status = !row ? 'no_unique_known_2009_AKB_member_year' : candidate ? 'candidate_identity_withheld' : rawCounted || priorOwnerCounted ? 'already_counted' : 'new_canonical_link';
  const canonicalName = row?.name_ja || (sourceName === '宮沢佐江' ? '宮澤佐江' : sourceName);
  roster.push({ rank: i + 1, name_ja_source: sourceName, name_ja_index: canonicalName, member_year_id: row?.id || null, member_id: row?.member_id || null, raw_topic_already_counted: rawCounted, status });
  if (status === 'new_canonical_link') links.push({
    batch_id: 'H768', year: 2009, member_id: row.member_id, member_year_id: row.id, name_ja: row.name_ja,
    topic_id: topic, event_family_id: 'akb-2009-senbatsu-election-results', rank: i + 1,
    source_ids: ['AKB15-S2329', 'AKB15-S387'], claim_ids: ['AKB15-C2326'],
    evidence: ['Nikkansports retrospective results page lists the first election ranks and names 1–30; the 2009 contemporaneous report directly supports event-day context and ranks 1–9.'],
    evidence_scope: 'Final election rank/name only. No individual player vote, purchase, eligibility, attendance, media access, or private member response is inferred.'
  });
}
const counts = Object.fromEntries([...new Set(roster.map((r) => r.status))].map((s) => [s, roster.filter((r) => r.status === s).length]));
const rawCredits = roster.filter((r) => r.raw_topic_already_counted).length;
if (links.length !== 17 || counts.already_counted !== 10 || counts.candidate_identity_withheld !== 2 || counts.no_unique_known_2009_AKB_member_year !== 1 || rawCredits !== 11) {
  throw new Error(`Unexpected H768 crosswalk ${JSON.stringify({ counts, rawCredits, links: links.length })}`);
}
for (const link of links) put(link.member_id, 2009, link.topic_id);

const calculate = () => {
  const buckets = new Map();
  for (const row of coverage.member_years) {
    const target = targetById.get(row.id); if (!target) throw new Error(`No target for ${row.id}`);
    const count = row.counted_topic_count + (owner.get(`${row.member_id}@${row.year}`)?.size || 0);
    const key = `${row.year}|${target.tier}`;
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
for (const link of links) owner.get(`${link.member_id}@2009`).delete(link.topic_id);
const before = calculate();
for (const band of ['minimum', 'preferred']) for (const field of ['meet', 'below', 'slots']) if (before.total[band][field] !== baseline.known_lower_bound[band][field]) throw new Error(`H767 baseline drift ${band}.${field}`);
for (const link of links) put(link.member_id, 2009, link.topic_id);
const after = calculate(), year2009 = after.years.find((x) => x.year === 2009), nextYear = after.years[0];
const gapRows = coverage.member_years.filter((r) => r.year === 2009).map((r) => {
  const target = targetById.get(r.id), count = r.counted_topic_count + (owner.get(`${r.member_id}@2009`)?.size || 0);
  return { member_year_id: r.id, member_id: r.member_id, name_ja: r.name_ja, cohort_label: r.cohort_label, tier: target.tier, effective_topic_count: count, minimum_target: target.current_minimum, minimum_gap: Math.max(0, target.current_minimum - count), preferred_target: target.preferred_target, preferred_gap: Math.max(0, target.preferred_target - count) };
}).filter((r) => r.minimum_gap || r.preferred_gap).sort((a, b) => b.minimum_gap - a.minimum_gap || b.preferred_gap - a.preferred_gap || a.name_ja.localeCompare(b.name_ja, 'ja'));

const sources = read(milestones + 'sources.json'), claims = read(milestones + 'claims.json'), events = read(milestones + 'events.json');
if (sources.some((x) => x.id === 'AKB15-S2329') || claims.some((x) => x.id === 'AKB15-C2326')) throw new Error('H768 source/claim ID collision');
const source = {
  id: 'AKB15-S2329', title: '日刊スポーツ：第1回AKB48選抜総選挙の歷代結果表（1–30名）',
  url: 'https://www.nikkansports.com/entertainment/akb48/election/result/', published_at: null,
  publication_date_status: 'Nikkansports retrospective election-results page; this page’s original publication date is not stated. Directly reopened 2026-11-26.',
  retrieved_at: '2026-11-26', source_level: 'B_media_retrospective_results_archive',
  observed_via: 'Direct page lists the 2009 第1回AKB48選抜総選挙, event date 2009-07-08 at 赤坂BLITZ, and ranked names 1–30. The table also displays vote totals, which this batch intentionally does not copy. Contemporary AKB15-S387 independently reports the event and top nine; official index AKB15-S386 search listing supports date/venue but the current direct URL returned 404. Do not call this retrospective page a contemporaneous report or infer public consensus.',
  content_sensitivity: 'public_group_election_results; no private reaction inference', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C2326']
};
const claim = {
  id: 'AKB15-C2326',
  claim: '日刊スポーツ歷代結果表直接列出2009年第1回AKB48選抜総選挙的第1至30位姓名及名次；第1位前田敦子、第2位大島優子、第8位佐藤亜美菜等前九名另由2009-07-08同期報道支持。官方歷代索引的搜尋資料支持開票日期／地點，但原頁目前無法直接取得。此claim只支援名次與公開名單，不搬錄票數，也不推玩家投票、購買、進場或個人反應。',
  source_ids: ['AKB15-S2329', 'AKB15-S386', 'AKB15-S387'], event_date: '2009-07-08', known_since: '2009-07-08', date_precision: 'day',
  verification_status: 'rank_1_to_30_names_directly_read_from_Nikkansports_retrospective_table; event context and top-nine result crosschecked with contemporaneous reporting; official archive direct fetch unavailable',
  scope: 'Rank and public name roster only. Do not reproduce vote totals from this page, infer votes per purchase, individual voters, player access or attendance, or claim universal/fan-wide reaction.'
};
sources.push(source); claims.push(claim);
const eventIndex = events.findIndex((x) => x.id === 'akb-2009-senbatsu-election-results');
if (eventIndex < 0) throw new Error('Existing first-election results event missing');
const event = events[eventIndex];
write(milestones + 'sources.json', sources); write(milestones + 'claims.json', claims);

const rebase = {
  schema: 'akb-member-year-owner-overlay-rebase-v1', id: 'H768', created_at: '2026-11-26', status: 'research_only_pending_validator',
  baseline_census: chronology + 'member-year-priority-census-h767.json',
  rules: { one_member_year_topic_per_public_event: true, canonical_ids_only_for_new_owner_links: true, dedupe_raw_and_prior_owner_links: true, no_member_year_rows_created: true, full_denominator: null },
  source_ids: ['AKB15-S2329', 'AKB15-S386', 'AKB15-S387'], claim_ids: ['AKB15-C2326'], existing_event_id: event.id,
  selection: { bounded_existing_families_compared: 3, selected_existing_family: '2009 first election final ranked roster', selected_new_event_families: 0, candidates_deferred: ['2009 RIVER Yomiuri Land event roster expansion', '2009 Budokan and team-restructure roster expansion'], reason: 'H592 already has a capped 10-topic 2009 group axis. The first election is an existing mandatory/runtime topic with the strongest complete named rank list; choose one high-leverage crosswalk and do not open further broad search.' },
  roster: { topic_id: topic, source_roster_count: roster.length, status_counts: counts, raw_topic_already_counted: rawCredits, new_owner_links: links.length, source_member_identity_matches: 29, rows: roster },
  totals: { h767: before.total, h768: after.total, delta: { links_added: links.length, new_unique_event_topics: 0, sources_added: 1, claims_added: 1, existing_event_rows_updated: 0, minimum_slots: after.total.minimum.slots - before.total.minimum.slots, preferred_slots: after.total.preferred.slots - before.total.preferred.slots } },
  year_2009: { before: baseline.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2009), after: year2009, gap_detail: chronology + 'member-year-priority-census-h768-2009-gaps.json' },
  links,
  caveats: ['Full ranks 1–30 are read from a Nikkansports retrospective results page; it is not contemporary reportage. Contemporary S387 independently verifies event context and top nine only.', 'Official AKB archive S386 is indexed for date and venue, but its current direct URL returned 404 on 2026-11-26.', 'No vote totals copied; vote counts are ballots, not people or an individual fan base.', 'Eleven roster entries already share the raw rank-progression topic (ten canonical IDs plus one candidate ID); 17 additional canonical 2009 member-year links are added. Two candidate identities and the SKE48 name without an AKB member-year row are not promoted.', 'The H592 event row and runtime card remain untouched. This batch adds a source/claim and research-only owner crosswalk; no runtime card or playable choice is added.'],
  validation: { status: 'pending', runtime_verified: false }
};
write(chronology + 'member-year-overlay-rebase-h768.json', rebase);
const census = { ...baseline, id: 'H768', created_at: '2026-11-26', status: 'expanded_selected_overlay_lower_bound_not_complete_history', owner_target_sources: [...baseline.owner_target_sources, chronology + 'member-year-overlay-rebase-h768.json'], known_lower_bound: after.total, year_buckets_descending_by_minimum_assignment_slots: after.years, highest_priority_years: after.years.slice(0, 10).map((x) => x.year), prior_snapshot: { id: 'H767', known_lower_bound: baseline.known_lower_bound }, overlay_rebase: { added_links: links.length, added_unique_topics: 0, source_records_added: 1, claims_added: 1, raw_chronology_changed: false, runtime_changed: false, runtime_verified: false }, next_research_entry: { priority_year: nextYear.year, minimum_slots: nextYear.minimum.slots, reason: 'One high-leverage, source-bounded 2009 event roster is now mapped; move directly to the next ranked year rather than reopening 2009 broad search.' } };
write(chronology + 'member-year-priority-census-h768.json', census);
write(chronology + 'member-year-priority-census-h768-2009-gaps.json', { schema: 'akb-member-year-gap-detail-v1', id: 'H768-2009', year: 2009, status: 'selected_overlay_rebased_gap_detail_not_complete_roster', census: chronology + 'member-year-priority-census-h768.json', known_rows: year2009.known_rows, minimum: year2009.minimum, preferred: year2009.preferred, rows: gapRows, full_member_year_denominator: null, overall_completion_percent: null });

const report = `# H768｜首屆總選完整1–30名索引與2009人年補鏈\n\n## 基線 → 本輪新增\n\nH767基線為1,332個known member-year rows；minimum 633/699/1,421，preferred 340/992/2,793。2009已知59列、minimum欠132、preferred欠134。完整成員年分母unknown。\n\n- 從H592已存在的10個2009團體題材和有限備選中比較3個既有題材家族；不新增任何團體事件。首屆總選已是必納事件並已有遊戲卡，本輪只補齊研究側可追名次清單及人年交叉索引。\n- 日刊スポーツ歷代總選結果頁直接列2009年7月8日第1–30名；同期S387報道核活動日期及前9名，AKB官方索引S386只作日期／地點交叉，現行原頁直取404。全批只存rank/name，不搬錄票數。\n- 30名中17個canonical 2009 AKB人年新增一條共享事件連結；10個canonical rows早有相同rank-progression topic；渡辺麻友候補亦已raw計數，増田有華候補身份不升格；松井玲奈保留來源姓名但無唯一AKB人年列。\n- 新增1個來源、1個claim、不修改既有group event row、17條owner links；raw member-year、runtime與存檔不改。總選30名是1個共享題材，不是30個事件。\n\n## 欠槽重算\n\n| 範圍 | minimum達標／未達／欠槽 | preferred達標／未達／欠槽 |\n|---|---:|---:|\n| H767全庫 | 633/699/1,421 | 340/992/2,793 |\n| H768全庫 | ${after.total.minimum.meet}/${after.total.minimum.below}/${after.total.minimum.slots} | ${after.total.preferred.meet}/${after.total.preferred.below}/${after.total.preferred.slots} |\n\n2009已知${year2009.known_rows}列：minimum ${year2009.minimum.meet}/${year2009.minimum.below}/${year2009.minimum.slots}；preferred ${year2009.preferred.meet}/${year2009.preferred.below}/${year2009.preferred.slots}。重排後下一優先年${nextYear.year}（minimum ${nextYear.minimum.slots}）。欠槽是已知人年中的topic assignment lower-bound，不是未尋獲的新聞數；完整分母與overall百分比null。\n\n## 可玩方向（未改動）\n\n既有卡可以對不同年代入坑者呈現不同入口：當年看到電視或網路速報的人，可能比較中間順位與開票；忙於考試／輪班者可能只在翌日讀到結果；海外或較晚入坑者可從單曲與後來的回顧認識。要不要投票、買CD、看開票或略過仍由角色地域、預算、時間與玩家選擇決定。名次不證明某位玩家投票，也不代表成員對玩家有私人情感。以上屬後續玩法設計稿，未接入遊戲。\n\n## Source register\n\n- 新增來源AKB15-S2329：[日刊スポーツ歷代結果表](https://www.nikkansports.com/entertainment/akb48/election/result/)直接列首屆rank/name 1–30；頁面原始刊登日未標。\n- 同期新聞AKB15-S387：[2009-07-08開票報道](https://www.nikkansports.com/entertainment/news/f-et-tp0-20090708-515854.html)支持前9名與當日活動資訊。官方歷代索引S386的[原URL目前404](https://www.akb48.co.jp/sousenkyo_45th/history.php)，故不宣稱本輪取得完整官方名單。\n- Rank 14來源作「宮沢佐江」；本地member index以「宮澤佐江」對接，原字形保存在roster crosswalk。投票票數欄全部省略，不重述票數尺度或資格以外的推論。\n\n## 驗收範圍\n\n新增／擴充：rank/name名單30、唯一新canonical人年連結17、source1、claim1、existing event row updates 0。新增group event 0、runtime moment 0、playable event 0。未驗runtime、UI、save/replay、舊檔相容或實玩。\n`;
write('docs/qa/h768-report.md', report); write('docs/research/akb-2009-first-election-member-year-rebase-h768.md', report);

const budget = read('config/qa/content-budget-matrix.json');
budget.latest_member_year_overlay_rebase_h768 = { status: 'reconciled_selected_overlay_lower_bound_research_only', evidence: chronology + 'member-year-overlay-rebase-h768.json', census: chronology + 'member-year-priority-census-h768.json', report: 'docs/qa/h768-report.md', known_member_year_rows: after.total.known_rows, minimum: after.total.minimum, preferred: after.total.preferred, full_member_year_denominator: null, overall_completion_percent: null, added_links: links.length, selected_event_topics: 0, existing_event_rows_changed: 0, source_records_added: 1, claims_added: 1, validation_result: 'pending', runtime_verified: false };
write('config/qa/content-budget-matrix.json', budget);
const matrix = read('config/qa/history-interaction-matrix.json');
const entry = { id: 'H768', subject: '2009年第1回選抜総選挙完整rank/name名單與人年交叉索引', year_range: '2009', source_ids: ['AKB15-S2329', 'AKB15-S386', 'AKB15-S387'], claim_ids: ['AKB15-C2326'], claim_source: milestones + 'claims.json', research_status: 'Nikkansports retrospective results page directly lists ranks/names 1–30; contemporaneous S387 supports event and top nine; official S386 current URL fetch fails. 17 canonical AKB 2009 links added; 10 canonical rows and one candidate already counted; one additional candidate and one name without an AKB 2009 year row withheld.', runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: 'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1', acceptance_contract: 'Reproduce H767 census; add exactly 17 unique canonical 2009 owner links under the existing first-election topic; preserve 10 raw canonical credits, one raw candidate credit, one additional candidate and one no-year roster name; add one source and one claim; do not mutate event row; no runtime or new topic.', evidence: [chronology + 'member-year-overlay-rebase-h768.json', chronology + 'member-year-priority-census-h768.json', 'docs/qa/h768-report.md', 'docs/research/akb-2009-first-election-member-year-rebase-h768.md', backupRoot + '/manifest.json'], known_member_year_rows_reconciled: after.total.known_rows, shared_event_families: 1, owner_assignments_added: links.length, runtime_moments_added: 0, new_playable_events: 0, runtime_verified_contracts: 0, full_member_year_denominator: null, overall_completion_percent: null, validation_result: 'pending' };
matrix.rows = [entry, ...matrix.rows.filter((x) => x.id !== 'H768')];
matrix.counts = { ...matrix.counts, rows: matrix.rows.length, checks: matrix.rows.filter((x) => x.id !== 'H19').length, gap: matrix.rows.filter((x) => x.runtime_status === 'gap').length, partial_mechanism: matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length, reference_study_only: matrix.rows.filter((x) => ['not_applicable_reference_study', 'reference_study_only'].includes(x.runtime_status)).length, fully_verified_contracts: matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length, runtime_verified_contracts: matrix.rows.filter((x) => x.runtime_verified === true).length };
write('config/qa/history-interaction-matrix.json', matrix);

const summary = read('output/r15-summary.json');
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.h768_member_year_owner_links_added = links.length; summary.h768_new_runtime_moments = 0; summary.h768_new_playable_events = 0;
write('output/r15-summary.json', summary);

const status = `# H768｜首屆總選完整1–30名索引與2009人年補鏈\n\n- H767 baseline known 1,332；minimum 633/699/1,421，preferred 340/992/2,793；完整member-year分母unknown。\n- 既有2009團體軸已10題，個人／共享出版題材與既有卡另計；本輪比較3個已收錄family，只擴充首屆總選完整名單，不新增事件。30名中17條canonical owner links新增；10條canonical同topic raw既有；一個raw候補、一個未升格候補與一個無AKB人年列保留。\n- H768 selected overlay minimum ${after.total.minimum.meet}/${after.total.minimum.below}/${after.total.minimum.slots}，preferred ${after.total.preferred.meet}/${after.total.preferred.below}/${after.total.preferred.slots}。2009最低欠槽${year2009.minimum.slots}、偏好欠槽${year2009.preferred.slots}；下一優先年${nextYear.year}（${nextYear.minimum.slots}）。整體分母及百分比null。\n- [H768報告](docs/qa/h768-report.md)、[rebase](data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h768.json)、[census](data/research/2026-10-25-member-chronology/member-year-priority-census-h768.json)。指定R15研究驗證待跑；runtime未改、未實玩。\n\n---\n`;
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const text = fs.readFileSync(path.join(root, file), 'utf8'); fs.writeFileSync(path.join(root, file), replaceBlock(text, 'H768-STATUS', status), 'utf8');
}
const tasks = `# 最新任務 H768｜2009首屆總選來源名單與owner crosswalk\n\n- [x] 將候選控制在3個既有事件family；選首屆總選完整名單以補現有必納卡的participant index，不擴2009團體軸。\n- [x] 核對日刊スポーツ歷代表rank/name 1–30、同期前9名報道與官方索引存取限制；rank-only，不抄票數。\n- [x] 新增來源／claim 1/1、不改既有event row、17 canonical links；保留raw重複、2候補身份與1個無AKB人年姓名。\n- [x] 更新2009/全庫selected-overlay census、驗收矩陣、來源清冊、進度與交接；runtime及raw member-year未改。\n- [ ] 執行唯一允許R15 research validator，與H767比較failure/check差異後封存current/diff。\n- [ ] 驗證後按新排序進入下一個可量化缺口；不因門檻缺格數推估獨立新聞量。\n\n---\n`;
const taskText = fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'); fs.writeFileSync(path.join(root, 'TASKS.md'), replaceBlock(taskText, 'H768-TASKS', tasks), 'utf8');
const sourceReview = `# H768 source review｜2009年第1回選拔總選結果名單\n\nAKB15-S2329 is the directly reopened Nikkansports retrospective result table. It names ranks 1–30 for the 2009 first election; the page’s original publication date is not stated. AKB15-S387 is the 2009 contemporaneous report and directly supports event context and the top nine. AKB15-S386 is the official result-history search index, but its current archive URL failed direct fetch with 404; it supports only the previously recorded indexed date/venue note. All 30 rank/name strings and source-normalized identity crosswalk are in \`${chronology}member-year-overlay-rebase-h768.json\`; vote totals were not copied.\n`;
const inventory = fs.readFileSync(path.join(root, 'SOURCE_INVENTORY.md'), 'utf8'); fs.writeFileSync(path.join(root, 'SOURCE_INVENTORY.md'), replaceBlock(inventory, 'H768-SOURCE', sourceReview), 'utf8');
const handoff = `# 最新交接 H768｜2009第1回選拔總選完整名單crosswalk\n\n- H767 baseline reproduced exactly. Nikkansports retrospective result table directly lists rank/name 1–30; contemporaneous S387 supports event date/context and top nine. Official S386 index is search-index-only in this batch; current URL 404. No vote totals copied.\n- Existing group event \`akb-2009-senbatsu-election-results\` was enriched: one source + one claim with a 30-name roster and 29 source-backed identity matches in the crosswalk (two remain candidate IDs); 松井玲奈 has no known AKB member-year row. H768 adds 17 canonical 2009 links; 10 canonical raw credits and one raw candidate credit are deduplicated. No new group event/card/playable path/raw member-year row.\n- H768 known 1,332; min ${after.total.minimum.meet}/${after.total.minimum.below}/${after.total.minimum.slots}; preferred ${after.total.preferred.meet}/${after.total.preferred.below}/${after.total.preferred.slots}; denominator null. 2009 gap ${year2009.minimum.slots}; next year ${nextYear.year} (${nextYear.minimum.slots}). R15 pending.\n- Artifacts: ${chronology}member-year-overlay-rebase-h768.json; ${chronology}member-year-priority-census-h768.json; docs/qa/h768-report.md; source prewrite output/h768/prewrite-2026-11-26/manifest.json.\n- Runtime freeze growth-0.90.0 / moments v79 / members v43 / schema1. Sole allowed validator: node scripts/validate-r15-research.mjs; do not run build/tests/browser/gameplay/save/load/replay. Research index only, not gameplay acceptance.\n`;
for (const [file, marker] of [['CODEX_HANDOFF.md', 'H768-CODEX'], ['DEBUG_HANDOFF.md', 'H768-DEBUG']]) {
  const text = fs.readFileSync(path.join(root, file), 'utf8'); fs.writeFileSync(path.join(root, file), replaceBlock(text, marker, handoff), 'utf8');
}
console.log(JSON.stringify({ id: 'H768', baseline: before.total, after: after.total, new_owner_links: links.length, roster: { count: roster.length, status_counts: counts, raw_topic_already_counted: rawCredits, event_member_ids: event.member_ids.length }, year2009, next_year: nextYear.year, sources: sources.length, claims: claims.length, group_events: events.length }, null, 2));

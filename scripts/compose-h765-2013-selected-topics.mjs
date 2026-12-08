import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const chronology = 'data/research/2026-10-25-member-chronology/';
const milestone = 'data/research/2026-10-25-akb-milestones/';
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const replaceBlock = (text, marker, block) => {
  const start = `<!-- ${marker}-BEGIN -->`, end = `<!-- ${marker}-END -->`;
  const replacement = `${start}\n${block.trim()}\n${end}\n\n`;
  const a = text.indexOf(start), b = text.indexOf(end);
  if (a >= 0 && b >= a) return text.slice(0, a) + replacement + text.slice(b + end.length).replace(/^\r?\n+/, '');
  return replacement + text;
};
const addTopic = (map, key, topic) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(topic);
};

const backupFiles = [
  'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json',
];
const backupRoot = 'output/h765/prewrite-2026-11-26';
if (!fs.existsSync(path.join(root, backupRoot, 'manifest.json'))) {
  const manifest = [];
  for (const relative of backupFiles) {
    const bytes = fs.readFileSync(path.join(root, relative));
    const target = path.join(root, backupRoot, relative.replaceAll('/', '__'));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes);
    manifest.push({ path: relative, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(), size: bytes.length });
  }
  write(backupRoot + '/manifest.json', manifest);
}

const coverage = read(chronology + 'member-year-coverage.json');
const targets = read(chronology + 'member-year-owner-target-materialization-h753.json');
const h764Census = read(chronology + 'member-year-priority-census-h764.json');
const h764Overlay = read(chronology + 'member-year-overlay-rebase-h764.json');
const targetById = new Map(targets.rows.map(row => [row.member_year_id, row]));
const rowById = new Map(coverage.member_years.map(row => [`${row.member_id}@${row.year}`, row]));
const normalizeName = name => name.replace(/[\s\u3000]/g, '').replaceAll('木崎', '木﨑');
const findYearRow = (name, year) => {
  const matches = coverage.member_years.filter(row => row.year === year && normalizeName(row.name_ja) === normalizeName(name));
  return matches.length === 1 ? matches[0] : null;
};

// Replay H763's documented owner scope, then verify and extend with the H764 artifact.
const owner = new Map();
const putOwner = (memberId, year, topic) => addTopic(owner, `${memberId}@${year}`, topic);
for (const row of read(chronology + 'member-year-runtime-overlay-reconciliation-h671.json').assignments) putOwner(row.member_id, row.year, row.moment_id);
for (const h of ['741', '743', '744', '745']) {
  const batch = read(chronology + `member-year-candidate-event-reconciliation-h${h}.json`);
  for (const [i, row] of (batch.credits || []).entries()) putOwner(row.member_id, row.year, row.topic_group || row.member_event_candidate_id || (row.member_event_candidate_ids || []).join('+') || `H${h}:${row.member_id}@${row.year}:${i}`);
}
for (const h of ['747', '748', '749', '750', '751', '752', '757', '758', '759', '760', '761', '762']) {
  const batch = read(chronology + `member-year-owner-target-reconciliation-h${h}.json`);
  const assignments = h === '747' ? batch.h747_assignments : h === '748' ? batch.changed_member_years : batch[`h${h}_member_year_topic_assignments`] || [];
  for (const [i, item] of assignments.entries()) {
    const row = item.member_id ? rowById.get(`${item.member_id}@${item.year}`) : findYearRow(item.member_name_ja, item.year);
    if (row) putOwner(row.member_id, item.year, item.topic_group_id || `H${h}:${row.member_id}@${row.year}:${i}`);
  }
}
for (const row of coverage.member_years) {
  const topics = owner.get(`${row.member_id}@${row.year}`);
  if (topics) for (const raw of row.counted_topic_ids || []) topics.delete(raw);
}
for (const link of h764Overlay.links) putOwner(link.member_id, link.year, link.topic_id);

const electionNames = '指原莉乃|渡辺麻友|大島優子|松井珠理奈|柏木由紀|松井玲奈|島崎遥香|柴田阿弥|横山由依|渡辺美優紀|須田亜香里|宮澤佐江|山本彩|板野友美|篠田麻里子|木崎ゆりあ|松村香織|高橋みなみ|小林亜実|小嶋陽菜|梅本まどか|梅田彩佳|薮下柊|兒玉遥|斉藤真木子|峯岸みなみ|入山杏奈|高柳明音|大矢真那|中西優香|上西恵|松本梨奈|川栄李奈|古川愛李|武藤十夢|片山陽加|高城亜樹|北原里英|矢方美紀|磯原杏華|多田愛佳|田島芽瑠|木下有希子|市川美織|大場美奈|山下ゆかり|山田菜々|金子栞|森保まどか|前田亜美|朝長美桜|藤江れいな|菊地あやか|倉持明日香|岩立沙穂|石田晴香|岡本尚子|阿部マリア|矢倉楓子|鈴木紫帆里|宮脇咲良|岩佐美咲|田野優花|木本花音'.split('|');
const correctedVotes = [28516,14868,13993,13639,12875,12163,11817,11513,10596,9123,8750,8560,8061,7406,7123,6888,6603,6596,6533,6495,6051,6023,5530,5091,5050,4866,4863,4822,4699,4650,4632,4490,4455,4382,4187,4117,4110,3502,3274,3271,3254,3077,3069,2947,2866,2862,2854,2819,2809,2760,2738,2708,2703,2698,2685,2661,2660,2594,2529,2492,2481,2406,2393,2274];
if (electionNames.length !== 64 || correctedVotes.length !== 64) throw new Error('Corrected 32nd single flash roster must have 64 positions.');
const electionTopic = '2013_32nd_single_senbatsu_election_flash_results';
const sourceIds = ['AKB15-S67', 'AKB15-S68', 'AKB15-S69'];
const electionRows = electionNames.map((name, index) => {
  const row = findYearRow(name, 2013);
  const status = !row ? 'no_unique_known_2013_member_year' : !row.member_id.startsWith('akb-person:') ? 'candidate_identity_withheld' : (row.counted_topic_ids || []).includes(electionTopic) ? 'already_raw_counted' : owner.get(`${row.member_id}@2013`)?.has(electionTopic) ? 'already_owner_counted' : 'new_owner_link';
  return { rank: index + 1, name_ja_source: name, votes_corrected: correctedVotes[index], member_year_id: row?.id || null, member_id: row?.member_id || null, status };
});
const newLinks = electionRows.filter(row => row.status === 'new_owner_link').map(row => ({
  batch_id: 'H765', year: 2013, member_id: row.member_id, member_year_id: row.member_year_id,
  name_ja: row.name_ja_source, topic_id: electionTopic, event_family_id: 'akb48_2013_32nd_single_election_flash_results_and_correction',
  rank: row.rank, corrected_flash_votes: row.votes_corrected, source_ids: sourceIds, claim_ids: ['AKB15-C77', 'AKB15-C78'],
  evidence: ['Official 2013-05-27 corrected interim result; the page states the 2013-05-22 interim snapshot was corrected after invalid duplicate NMB48 Mobile votes were excluded.'],
  evidence_scope: 'One corrected 64-rank interim-result topic. The 2013-05-22 initial list and 2013-05-27 correction are one topic, not two; final election result is separate. This link represents a public result record, not an individual member scene, player ballot, purchase, or reaction.',
}));

const rawMemberEvents = read(milestone + 'member-events.json');
const eventGroups = [
  { id: 'tohoku_2013_03_11', topic: '2013_03_11_dareka_tohoku_visits_shared_roster', source_ids: ['AKB15-S986', 'AKB15-S987'], official_count: 60, names: '菊地あやか|内田眞由美|大島優子|倉持明日香|武藤十夢|竹内美宥|川栄李奈|高橋朱里|横山由依|大家志津香|名取稚菜|松井玲奈|入山杏奈|篠田麻里子|秋元才加|阿部マリア|前田亜美|野中美郷|高橋みなみ|仲川遥香|梅田彩佳|仁藤萌乃|田名部生来|鈴木まりや|佐藤すみれ|鈴木紫帆里|柏木由紀|片山陽加|山本彩|多田愛佳|松井珠理奈|高城亜樹|松井咲子|田野優花|永尾まりや|中塚智実|渡辺麻友|岩佐美咲|小嶋菜月|島崎遥香|藤江れいな|兒玉遥|小嶋陽菜|小森美果|小林香菜|岩田華怜|大島涼花|指原莉乃|北原里英|宮崎美穂|大場美奈|山内鈴蘭|渡辺美優紀|峯岸みなみ|河西智美|板野友美|佐藤亜美菜|島田晴香|加藤玲奈|宮澤佐江'.split('|') },
  { id: 'team4_2013_08_24', topic: 'akb_2013_team4_relaunch_promotions', source_ids: ['AKB15-S717', 'AKB15-S718'], official_count: 16, names: '相笠萌|岩立沙穂|梅田綾乃|岡田彩花|北澤早紀|篠崎彩奈|高島祐利奈|村山彩希|茂木忍|内山奈月|岡田奈々|小嶋真子|西野未姫|橋本耀|前田美月|峯岸みなみ'.split('|') },
];
const familyAudits = eventGroups.map(group => {
  const rows = group.names.map(name => {
    const memberRow = findYearRow(name, 2013);
    const existing = rawMemberEvents.find(row => row.topic_group === group.topic && row.member_name_ja === name);
    const rawCounted = !!memberRow && (memberRow.counted_topic_ids || []).includes(group.topic);
    const status = !memberRow ? 'no_unique_known_2013_member_year' : !memberRow.member_id.startsWith('akb-person:') ? 'candidate_identity_withheld' : rawCounted ? 'already_raw_counted' : owner.get(`${memberRow.member_id}@2013`)?.has(group.topic) ? 'already_owner_counted' : 'not_added_outside_selected_family';
    return { name_ja: name, member_year_id: memberRow?.id || null, member_id: memberRow?.member_id || null, existing_member_event_id: existing?.id || null, status };
  });
  const counts = Object.fromEntries([...new Set(rows.map(row => row.status))].map(status => [status, rows.filter(row => row.status === status).length]));
  return { id: group.id, topic_group: group.topic, source_ids: group.source_ids, official_named_count: group.official_count, roster_names: rows, status_counts: counts, new_owner_links: 0, disposition: 'No H765 assignment added: already-counted canonical rows remain counted; candidate identities and names without a unique year row are not promoted. This family was used for cross-checking and duplicate control only.' };
});
if (familyAudits.some(family => family.roster_names.length !== family.official_named_count)) throw new Error('A source-named roster size changed; inspect the hand-transcribed official list.');

for (const link of newLinks) putOwner(link.member_id, link.year, link.topic_id);
const calculate = () => {
  const buckets = new Map();
  for (const row of coverage.member_years) {
    const target = targetById.get(row.id);
    if (!target) throw new Error(`No target materialization for ${row.id}`);
    const count = row.counted_topic_count + (owner.get(`${row.member_id}@${row.year}`)?.size || 0);
    const key = `${row.year}|${target.tier}`;
    if (!buckets.has(key)) buckets.set(key, { year: row.year, tier: target.tier, known_rows: 0, minimum: { meet: 0, below: 0, slots: 0 }, preferred: { meet: 0, below: 0, slots: 0 } });
    const bucket = buckets.get(key); bucket.known_rows++;
    if (count >= target.current_minimum) bucket.minimum.meet++; else { bucket.minimum.below++; bucket.minimum.slots += target.current_minimum - count; }
    if (count >= target.preferred_target) bucket.preferred.meet++; else { bucket.preferred.below++; bucket.preferred.slots += target.preferred_target - count; }
  }
  const years = [...new Set([...buckets.values()].map(row => row.year))].map(year => {
    const rows = [...buckets.values()].filter(row => row.year === year);
    const sum = key => rows.reduce((n, row) => n + row[key], 0);
    return { year, known_rows: sum('known_rows'), minimum: { meet: rows.reduce((n, row) => n + row.minimum.meet, 0), below: rows.reduce((n, row) => n + row.minimum.below, 0), slots: rows.reduce((n, row) => n + row.minimum.slots, 0) }, preferred: { meet: rows.reduce((n, row) => n + row.preferred.meet, 0), below: rows.reduce((n, row) => n + row.preferred.below, 0), slots: rows.reduce((n, row) => n + row.preferred.slots, 0) }, by_tier: rows.map(({ tier, known_rows, minimum, preferred }) => ({ tier, known_rows, minimum, preferred })) };
  }).sort((a, b) => b.minimum.slots - a.minimum.slots || b.minimum.below - a.minimum.below);
  const total = { known_rows: coverage.member_years.length, minimum: { meet: years.reduce((n, row) => n + row.minimum.meet, 0), below: years.reduce((n, row) => n + row.minimum.below, 0), slots: years.reduce((n, row) => n + row.minimum.slots, 0) }, preferred: { meet: years.reduce((n, row) => n + row.preferred.meet, 0), below: years.reduce((n, row) => n + row.preferred.below, 0), slots: years.reduce((n, row) => n + row.preferred.slots, 0) } };
  return { years, total };
};
const censusResult = calculate();
const beforeH765 = h764Census.known_lower_bound;
const baselineH764 = { ...censusResult.total };
// Calculate the pre-H765 census by temporarily removing this batch's 28 links.
for (const link of newLinks) owner.get(`${link.member_id}@${link.year}`).delete(link.topic_id);
const reproducedH764 = calculate().total;
for (const tier of ['minimum', 'preferred']) for (const key of ['meet', 'below', 'slots']) if (reproducedH764[tier][key] !== beforeH765[tier][key]) throw new Error(`H764 baseline mismatch ${tier}.${key}: ${reproducedH764[tier][key]} vs ${beforeH765[tier][key]}`);
for (const link of newLinks) putOwner(link.member_id, link.year, link.topic_id);
const final = calculate();
const byYear2013 = final.years.find(row => row.year === 2013);
const gaps2013 = coverage.member_years.filter(row => row.year === 2013).map(row => {
  const target = targetById.get(row.id), count = row.counted_topic_count + (owner.get(`${row.member_id}@2013`)?.size || 0);
  return { member_year_id: row.id, member_id: row.member_id, name_ja: row.name_ja, cohort_label: row.cohort_label, tier: target.tier, effective_topic_count: count, minimum_target: target.current_minimum, minimum_gap: Math.max(0, target.current_minimum - count), preferred_target: target.preferred_target, preferred_gap: Math.max(0, target.preferred_target - count) };
}).filter(row => row.minimum_gap || row.preferred_gap).sort((a, b) => b.minimum_gap - a.minimum_gap || b.preferred_gap - a.preferred_gap || a.name_ja.localeCompare(b.name_ja, 'ja'));
if (newLinks.length !== 28 || electionRows.filter(row => row.status === 'candidate_identity_withheld').length !== 1 || electionRows.filter(row => row.status === 'no_unique_known_2013_member_year').length !== 30) throw new Error(`Unexpected election crosswalk counts: ${JSON.stringify({ added: newLinks.length, candidates: electionRows.filter(row => row.status === 'candidate_identity_withheld').length, missing: electionRows.filter(row => row.status === 'no_unique_known_2013_member_year').length })}`);

const validationPending = 'R15 validation pending; research-only, not runtime or gameplay acceptance.';
const result = {
  schema: 'akb-member-year-owner-overlay-rebase-v1', id: 'H765', created_at: '2026-11-26', status: 'research_only_pending_validator',
  baseline_census: chronology + 'member-year-priority-census-h764.json', source_artifacts: [chronology + 'member-year-overlay-rebase-h764.json', 'AKB15-S67', 'AKB15-S68', 'AKB15-S69', 'AKB15-S986', 'AKB15-S987', 'AKB15-S717', 'AKB15-S718'],
  rules: { unique_topic_per_member_year: true, skip_raw_and_prior_owner_topics: true, canonical_person_ids_only: true, no_member_year_row_creation: true, full_denominator: null },
  totals: { h764: beforeH765, h765: final.total, delta: { links_added: newLinks.length, minimum_slots: final.total.minimum.slots - beforeH765.minimum.slots, preferred_slots: final.total.preferred.slots - beforeH765.preferred.slots, minimum_rows_crossed: beforeH765.minimum.below - final.total.minimum.below, preferred_rows_crossed: beforeH765.preferred.below - final.total.preferred.below } },
  year_2013: { before: h764Census.year_buckets_descending_by_minimum_assignment_slots.find(row => row.year === 2013), after: byYear2013, gap_detail: chronology + 'member-year-priority-census-h765-2013-gaps.json' },
  election_crosswalk: { topic_group: electionTopic, source_roster_count: 64, status_counts: Object.fromEntries([...new Set(electionRows.map(row => row.status))].map(status => [status, electionRows.filter(row => row.status === status).length])), rows: electionRows },
  candidate_family_dispositions: familyAudits,
  links: newLinks,
  caveats: ['The full member-year denominator remains unknown; no overall completion percentage is calculated.', 'The 64-person corrected flash roster is an official public ranking; the 2013-05-22 first flash and 2013-05-27 corrected publication are counted as one topic.', 'The Tohoku and Team 4 topic groups were already counted for source-backed canonical member-years; they add zero H765 links. Candidate identities and missing year rows are preserved as gaps.', 'This is a research index only. It adds no playable event, runtime moment, save/replay behavior, or claim of player attendance or private member reaction.'],
  validation: { status: validationPending, runtime_verified: false },
};
write(chronology + 'member-year-overlay-rebase-h765.json', result);
const census = { ...h764Census, id: 'H765', created_at: '2026-11-26', status: 'expanded_selected_overlay_lower_bound_not_complete_history', owner_target_sources: [...h764Census.owner_target_sources, chronology + 'member-year-overlay-rebase-h765.json'], known_lower_bound: final.total, year_buckets_descending_by_minimum_assignment_slots: final.years, highest_priority_years: final.years.slice(0, 10).map(row => row.year), full_member_year_denominator: null, overall_completion_percent: null, prior_snapshot: { id: 'H764', known_lower_bound: h764Census.known_lower_bound }, overlay_rebase: { added_links: newLinks.length, added_unique_topics: 1, candidate_families_compared: 3, already_covered_families: 2, source_records_added: 0, raw_chronology_changed: false, runtime_changed: false, runtime_verified: false }, next_research_entry: { priority_year: final.years[0].year, minimum_slots: final.years[0].minimum.slots, reason: 'Re-ranked after a source-backed 2013 election topic; continue to the next highest known lower-bound year, using mandatory-first finite topic families and no repeated fills.' } };
write(chronology + 'member-year-priority-census-h765.json', census);
write(chronology + 'member-year-priority-census-h765-2013-gaps.json', { schema: 'akb-member-year-gap-detail-v1', id: 'H765-2013', year: 2013, status: 'selected_overlay_rebased_gap_detail_not_complete_roster', census: chronology + 'member-year-priority-census-h765.json', known_rows: byYear2013.known_rows, minimum: byYear2013.minimum, preferred: byYear2013.preferred, rows: gaps2013, full_member_year_denominator: null, overall_completion_percent: null });

const qa = `# H765｜2013速報更正名單人年索引與候選題材去重\n\n## 基線 → 本輪新增\n\nH764的已知人年lower bound為${beforeH765.known_rows}列；minimum ${beforeH765.minimum.meet}/${beforeH765.minimum.below}/${beforeH765.minimum.slots}、preferred ${beforeH765.preferred.meet}/${beforeH765.preferred.below}/${beforeH765.preferred.slots}。完整成員年度分母仍unknown。\n\n- 32nd單曲總選速報：官方修正版列64個名次；5月22日初報與5月27日更正合為一個topic。跨表有34個唯一人年名字，其中33個canonical identity；5個已在raw topic計數、1個姓名仍為candidate identity、30個沒有唯一已知2013人年。新增28個canonical member-year owner links。\n- 「誰かのために」東北十地：官方／同期來源列60位；既有crosswalk對到58個canonical已知人年，58個topic均已在raw計數；1個候補identity及松井玲奈的年度列缺口不補造；本批新增0。\n- 新Team 4與研究生昇格：官方列16人；14個canonical已知人年中的14個topic均已在raw計數；高島祐利奈、村山彩希保持候補identity，不升格猜測；本批新增0。\n- 因此H765只加入一個事件topic、${newLinks.length}個去重連結；沒有新增史實row、member row、runtime moment或可玩事件。\n\n## 重算與缺口\n\n| 範圍 | minimum達標／未達／欠槽 | preferred達標／未達／欠槽 |\n|---|---:|---:|\n| H764 known lower bound | ${beforeH765.minimum.meet}/${beforeH765.minimum.below}/${beforeH765.minimum.slots} | ${beforeH765.preferred.meet}/${beforeH765.preferred.below}/${beforeH765.preferred.slots} |\n| H765 selected overlay | ${final.total.minimum.meet}/${final.total.minimum.below}/${final.total.minimum.slots} | ${final.total.preferred.meet}/${final.total.preferred.below}/${final.total.preferred.slots} |\n\n2013已知${byYear2013.known_rows}列：minimum ${byYear2013.minimum.meet}/${byYear2013.minimum.below}/${byYear2013.minimum.slots}；preferred ${byYear2013.preferred.meet}/${byYear2013.preferred.below}/${byYear2013.preferred.slots}。下一優先年按新排序為${final.years[0].year}（minimum ${final.years[0].minimum.slots}已知欠槽）。這些都是selected-overlay下限，不是事件總數或百分比。\n\n## 可供後續玩法研究的時間線草稿（未實作）\n\n玩家可能在學校午休、輪班休息或通勤途中先看到5月22日速報；若當時沒有網絡／時間，可以晚些時候才追。5月27日官方修正頁出現後，將「速報」與「更正」呈現為同一結果的兩個更新節點，玩家可即時查看、稍後補看或略過。玩家是否投票、買CD、到場、支持某人或因此改變喜好，都不能從名單推定，需各自另有年代、居住地與資格條件。此段是設計草稿，未連runtime，也沒有替成員編私人反應。\n\n## 來源層級與限制\n\n- AKB官方速報修正版 [AKB15-S69](https://www.akb48.co.jp/news/detailpage/11067) 明確標示2013-05-27、說明NMB48 MOBILE無效重複票已反映，並載64名及修正後票數；[初報AKB15-S67](https://www.akb48.co.jp/news/detail.php?id=10991) 與[修正說明AKB15-S68](https://www.akb48.co.jp/news/detail.php?id=11066) 僅作更正脈絡，三者不是三個事件。\n- 東北十地／60名以AKB官方報告[AKB15-S987](https://www.akb48.co.jp/darekanotameni/report.php)及同期ORICON[AKB15-S986](https://www.oricon.co.jp/news/2022484/full/)對照。官方稱當日完成十地訪問及各劇場特別公演；本批不推玩家身處受災地或有特定感受。\n- Team 4公告[AKB15-S717](https://www.akb48.co.jp/news/detail.php?id=12224)確認2013-08-24東京ドーム發表、研究生昇格及Team 4活動安排細節將另行公告；不把宣布日直接當實際開隊／成員升格生效日期。S718只作成員身份交叉。\n- 成員名單連結是共享公開事件，不等同每人有個人名場面。candidate identity及no-year-row分開保留。\n- R15研究驗證待執行；runtime／UI／存檔／replay／實玩均未驗。\n`;
write('docs/qa/h765-report.md', qa);
write('docs/research/akb-2013-flash-result-owner-rebase-h765.md', qa);

const budget = read('config/qa/content-budget-matrix.json');
budget.latest_member_year_overlay_rebase_h765 = { status: 'reconciled_selected_overlay_lower_bound_research_only', evidence: chronology + 'member-year-overlay-rebase-h765.json', census: chronology + 'member-year-priority-census-h765.json', report: 'docs/qa/h765-report.md', known_member_year_rows: final.total.known_rows, minimum: final.total.minimum, preferred: final.total.preferred, full_member_year_denominator: null, overall_completion_percent: null, added_links: newLinks.length, selected_event_topics: 1, candidate_families_compared: 3, validation_result: 'pending', runtime_verified: false };
write('config/qa/content-budget-matrix.json', budget);
const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = { id: 'H765', subject: '2013年第32張單曲總選速報修正版成員年度索引；東北訪問與Team 4候選題材去重', year_range: '2013', claim_ids: ['AKB15-C77', 'AKB15-C78'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json', research_status: '官方64名速報修正版合併初報為一topic；34個唯一已知名字中33為canonical，28個新owner link；東北60人及Team4 16人題材均判定已raw計數或身份／人年缺口，無新增重複credit。', runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: 'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1', acceptance_contract: 'Reproduce H764 selected-overlay census; add exactly 28 canonical, source-backed, deduplicated 2013 election flash topic links; keep 30 no-year names and one candidate identity withheld; Tohoku and Team4 additions zero; preserve unknown full denominator and runtime_verified=false.', evidence: [chronology + 'member-year-overlay-rebase-h765.json', chronology + 'member-year-priority-census-h765.json', 'docs/qa/h765-report.md', 'docs/research/akb-2013-flash-result-owner-rebase-h765.md', 'output/h765/prewrite-2026-11-26/manifest.json'], known_member_year_rows_reconciled: final.total.known_rows, shared_event_families: 3, owner_assignments_added: newLinks.length, runtime_moments_added: 0, new_playable_events: 0, runtime_verified_contracts: 0, owner_minimum_after: { known_rows: final.total.known_rows, rows_meeting: final.total.minimum.meet, rows_below: final.total.minimum.below, assignment_slots: final.total.minimum.slots, full_member_year_denominator: null }, owner_preferred_after: { known_rows: final.total.known_rows, rows_meeting: final.total.preferred.meet, rows_below: final.total.preferred.below, assignment_slots: final.total.preferred.slots, full_member_year_denominator: null }, full_member_year_denominator: null, overall_completion_percent: null, validation_result: 'pending' };
matrix.rows = [matrixRow, ...matrix.rows.filter(row => row.id !== 'H765')];
matrix.counts = { ...(matrix.counts || {}), rows: matrix.rows.length, checks: matrix.rows.filter(row => row.id !== 'H19').length, gap: matrix.rows.filter(row => row.runtime_status === 'gap').length, partial_mechanism: matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length, reference_study_only: matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length, fully_verified_contracts: matrix.rows.filter(row => row.runtime_status === 'full' && row.runtime_verified === true).length, runtime_verified_contracts: matrix.rows.filter(row => row.runtime_verified === true).length };
write('config/qa/history-interaction-matrix.json', matrix);

const resultText = validationPending;
const progress = `# H765｜2013速報更正名單索引與共享事件去重\n\n- H764基線：1,332 known member-year rows；minimum ${beforeH765.minimum.meet}/${beforeH765.minimum.below}/${beforeH765.minimum.slots}，preferred ${beforeH765.preferred.meet}/${beforeH765.preferred.below}/${beforeH765.preferred.slots}；完整分母unknown。\n- H765採官方2013第32張單曲總選「速報修正版」64名名單；初報與更正合併一題，僅加入${newLinks.length}個新canonical人年topic links。東北十地官方60人名單與Team 4 16人名單均作候選去重，已計數部分不重加，候補身份／缺年列不強行解決。\n- H765 selected-overlay後：minimum ${final.total.minimum.meet}/${final.total.minimum.below}/${final.total.minimum.slots}，preferred ${final.total.preferred.meet}/${final.total.preferred.below}/${final.total.preferred.slots}；2013 minimum 欠槽${byYear2013.minimum.slots}、preferred欠槽${byYear2013.preferred.slots}；重新排序下一年${final.years[0].year}。完整分母unknown，整體百分比null。\n- 證據：[QA](docs/qa/h765-report.md)、[交叉索引](data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h765.json)、[census](data/research/2026-10-25-member-chronology/member-year-priority-census-h765.json)。\n- 驗證待執行；runtime/UI/save/replay/gameplay未驗，本批是research-only。\n\n---\n\n`;
for (const relative of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  const current = fs.readFileSync(path.join(root, relative), 'utf8');
  fs.writeFileSync(path.join(root, relative), replaceBlock(current, 'H765-STATUS', progress), 'utf8');
}
const tasks = `# 最新任務 H765｜2013總選速報修正版索引與跨題材去重\n\n- [x] 官方64名速報修正版名次／票數核對；初報及修正合成同一事件topic。\n- [x] 逐名對接已知2013人年：28新owner links；30缺年、1個candidate identity及5個raw既有信用不混算。\n- [x] 對東北十地60名及Team 4 16人名單做反例／重複稽核；既有canonical topics不重加，未解身份／缺年留缺口。\n- [x] 重算H764→H765、gap detail、優先年份；整體分母／百分比null。\n- [x] 備份被改檔案，更新研究稿、QA、矩陣及交接；未改runtime、raw facts、save或replay。\n- [ ] 執行唯一允許R15研究驗證器並保存current/diff，與H764比對。\n- [ ] 完成後直接續進重排最高年度的下一個mandatory-first source-backed topic；不得按階段停工。\n\n---\n\n`;
for (const relative of ['TASKS.md']) { const current = fs.readFileSync(path.join(root, relative), 'utf8'); fs.writeFileSync(path.join(root, relative), replaceBlock(current, 'H765-TASKS', tasks), 'utf8'); }
const handoff = `# 最新交接 H765｜2013速報修正版人年索引\n\n- H764 baseline reproduced before H765 links; H765 links exactly ${newLinks.length} canonical member-year/topic assignments from the official corrected 64-person 2013 32nd single flash list. Initial and corrected snapshots count once.\n- Tohoku 2013-03-11 official 60-name visit roster and 2013 Team 4 16-name promotion roster were checked as comparison families; no duplicate links added. Canonical rows already raw-counted: 58 and 14; unresolved candidate identities / missing row remain withheld.\n- H765 known rows ${final.total.known_rows}; minimum ${final.total.minimum.meet}/${final.total.minimum.below}/${final.total.minimum.slots}; preferred ${final.total.preferred.meet}/${final.total.preferred.below}/${final.total.preferred.slots}; denominator null. 2013 minimum gap ${byYear2013.minimum.slots}; next ranked year ${final.years[0].year}.\n- Artifacts: ${chronology}member-year-overlay-rebase-h765.json; ${chronology}member-year-priority-census-h765.json; docs/qa/h765-report.md; docs/research/akb-2013-flash-result-owner-rebase-h765.md. Prewrite manifest: ${backupRoot}/manifest.json.\n- Runtime freeze growth-0.90.0 / moments v79 / members v43 / schema1. Sole permitted validator: \`node scripts/validate-r15-research.mjs\`. Do not run build/tests/browser/gameplay/save/replay. Validator status pending. Research-only, not gameplay.\n`;
for (const [relative, marker] of [['CODEX_HANDOFF.md','H765-CODEX'], ['DEBUG_HANDOFF.md','H765-DEBUG']]) { const current = fs.readFileSync(path.join(root, relative), 'utf8'); fs.writeFileSync(path.join(root, relative), replaceBlock(current, marker, handoff), 'utf8'); }

console.log(JSON.stringify({ id: 'H765', h764_reproduced: reproducedH764, h765: final.total, year2013: byYear2013, election: { roster: electionRows.length, added: newLinks.length, status_counts: result.election_crosswalk.status_counts }, candidate_dispositions: familyAudits.map(row => ({ id: row.id, named: row.roster_names.length, status_counts: row.status_counts, new_owner_links: 0 })), next_year: final.years[0], backup_files: backupFiles.length }, null, 2));

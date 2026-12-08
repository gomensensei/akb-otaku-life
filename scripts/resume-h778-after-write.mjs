import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = 'data/research/2026-10-25-member-chronology/';
const B = 'data/research/2026-10-25-akb-milestones/';
const overlayPath = C + 'member-year-overlay-rebase-h778.json';
const censusPath = C + 'member-year-priority-census-h778.json';
const auditPath = C + 'member-year-h778-2016-election-roster-audit.json';
const eventId = 'akb-2016-45th-sousenkyo-final-results-2016-06-18';
const topic = 'akb_2016_45th_sousenkyo_final_rank';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => {
  const target = path.join(root, p);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const writeText = (p, value) => fs.writeFileSync(path.join(root, p), value, 'utf8');
const replaceBlock = (text, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const a = text.indexOf(start), b = text.indexOf(end);
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  return a >= 0 && b >= a ? text.slice(0, a) + block + text.slice(b + end.length).replace(/^\r?\n+/, '') : block + text.replace(/^\r?\n+/, '');
};

const sources = read(B + 'sources.json');
const claims = read(B + 'claims.json');
const events = read(B + 'events.json');
const memberEvents = read(B + 'member-events.json');
const overlay = read(overlayPath), census = read(censusPath), audit = read(auditPath);
const summary = read('output/r15-summary.json');
if (summary.latest_research_batch !== 'H777' || summary.h777?.validation !== 'validated_research_only_zero_status_regressions_vs_h776') throw new Error('H778 continuation requires the finalized H777 baseline.');
if (!['AKB15-S2341', 'AKB15-S2342'].every((id) => sources.some((x) => x.id === id)) || !['AKB15-C2337', 'AKB15-C2338', 'AKB15-C2339'].every((id) => claims.some((x) => x.id === id))) throw new Error('The partial H778 source and claim write is incomplete.');
const event = events.find((x) => x.id === eventId);
const ranked = event?.ranked_member_crosswalk || [];
const newRows = memberEvents.filter((x) => x.id.startsWith('akb15-member-h778-'));
const minegishi = memberEvents.find((x) => x.id === 'akb15-member-minegishi-2016-election-final-result-268d09987699');
const matrix = read('config/qa/history-interaction-matrix.json');
if (ranked.length !== 80 || ranked[0].rank !== 1 || ranked[79].rank !== 80 || ranked[15].source_name_ja !== 'にゃんにゃん仮面（小嶋陽菜）' || ranked[15].canonical_name_ja !== '小嶋陽菜' || ranked[15].identity_source_ids?.includes('AKB15-S2342') !== true) throw new Error('H778 persisted ranked crosswalk is incomplete or identity provenance is missing.');
if (newRows.length !== 1 || newRows[0].member_name_ja !== '小嶋陽菜' || newRows[0].rank !== 16 || minegishi?.topic_group !== topic) throw new Error('H778 expected one new Kojima owner row and the reused Minegishi row.');
if (overlay?.totals?.delta?.canonical_owner_topic_links !== 26 || overlay?.totals?.delta?.prior_H766_owner_links_reused !== 24 || overlay?.totals?.delta?.member_event_rows_added !== 1 || overlay?.totals?.delta?.member_event_rows_enriched !== 1 || overlay?.totals?.delta?.minimum_slots !== 0 || overlay?.totals?.delta?.preferred_slots !== 0 || census?.known_lower_bound?.known_rows !== 1332 || census?.known_lower_bound?.minimum?.slots !== 1350 || census?.known_lower_bound?.preferred?.slots !== 2707 || census?.full_member_year_denominator !== null) throw new Error('H778 overlay/census reconciliation no longer matches the H777 baseline.');
if (matrix.rows.some((x) => x.id === 'H778')) throw new Error('H778 matrix row already exists; inspect partial resume files before continuing.');
if (matrix.counts.rows !== 612 || matrix.counts.checks !== 611 || matrix.counts.gap !== 524 || matrix.counts.reference_study_only !== 19) throw new Error('History acceptance matrix baseline changed.');

const ownerCount = audit.owner_counts.canonical_year_owner_identities;
const priorLinks = audit.owner_counts.prior_H766_final_result_links_reused;
const ownerAdded = audit.owner_counts.new_member_event_rows;
const ownerEnriched = audit.owner_counts.reused_and_rekeyed_existing_rows;
const year2016 = census.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2016);
const resultPending = 'Research validator pending; source-bounded crosswalk only. No runtime, save, replay or browser acceptance.';
const qa = {
  id: 'H778',
  subject: '2016 eighth AKB48 election final 1–80 roster crosswalk and contemporaneous public memory',
  year_range: '2016',
  source_ids: ['AKB15-S86', 'AKB15-S2341', 'AKB15-S2342'],
  claim_ids: ['AKB15-C2337', 'AKB15-C2338', 'AKB15-C2339'],
  runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false,
  tested_engine: 'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  research_status: 'Official result page preserves ranks 1–80 and five 16-person bands. Contemporary Nikkansports reports support 指原莉乃’s first consecutive win and attributed quote, and the にゃんにゃん仮面 identity reveal. Reuse 24 H766 owner links and Minegishi’s row; add one new 2016 owner row for 小嶋陽菜.',
  acceptance_contract: 'Keep all eighty source names/ranks/groups/teams and five bands as one shared result topic. Preserve June 1 preliminary and June 18 final snapshots separately. Reuse Minegishi’s row and all prior H766 owner links. Link only source-resolved identities with an existing verified 2016 member-year row; preserve published sister-group affiliation. Reconcile measured minimum/preferred deltas; keep denominator unknown and runtime frozen.',
  evidence: [overlayPath, censusPath, auditPath, 'docs/qa/h778-report.md', 'docs/research/akb-2016-election-rank-roster-h778.md', 'output/h778/prewrite-2026-11-26/manifest.json'],
  known_member_year_rows_reconciled: 1332, shared_event_families: 1, candidate_families_reviewed: 3, source_roster_names: 80,
  owner_assignments_in_roster: ownerCount, prior_H766_owner_links_reused: priorLinks, owner_assignments_added: ownerAdded,
  member_event_rows_added: ownerAdded, member_event_rows_enriched: ownerEnriched,
  minimum_deficit_slots_reduced: 0, preferred_deficit_slots_reduced: 0,
  runtime_moments_added: 0, new_playable_events: 0, runtime_verified_contracts: 0,
  full_member_year_denominator: null, overall_completion_percent: null,
  validation_result: resultPending, validation_status: 'pending', validation_diff: null,
};
matrix.rows.unshift(qa);
matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++; matrix.counts.reference_study_only++;
matrix.date = '2026-11-26';

const budget = read('config/qa/content-budget-matrix.json');
budget.latest_2016_election_final_roster_h778 = {
  id: 'H778', status: 'pending_research_validation', year: 2016, families_reviewed: 3, families_selected: 1,
  source_roster_names: 80, canonical_year_owner_identities: ownerCount, prior_H766_owner_links_reused: priorLinks,
  new_owner_links: ownerAdded, new_member_event_rows: ownerAdded, enriched_existing_rows: ownerEnriched, member_year_rows_added: 0,
  minimum_gap_slots_reduced: 0, preferred_gap_slots_reduced: 0,
  global_minimum_slots: census.known_lower_bound.minimum.slots, global_preferred_slots: census.known_lower_bound.preferred.slots,
  year_2016_minimum_slots: year2016.minimum.slots, year_2016_preferred_slots: year2016.preferred.slots,
  full_member_year_denominator: null, overall_completion_percent: null, runtime_verified: false,
  overlay: overlayPath, census: censusPath, audit: auditPath, report: 'docs/qa/h778-report.md',
  controls: ['One shared result topic across 80 ranks; preliminary and final snapshots stay separate', 'Reuse 24 prior H766 owner links and Minegishi’s already counted row', 'Preserve source groups, teams and rank bands; do not copy vote totals', 'Do not infer player purchase, ballot, attendance or universal reaction', 'Link only source-resolved identities with verified 2016 member-year rows', 'No runtime or playable event acceptance'],
};

summary.latest_research_batch = 'H778';
summary.latest_research_batch_note = 'H778 crosswalks the official 2016 final election 1–80 roster. Reuses 24 H766 owner links and Minegishi’s existing row; adds only one 小嶋陽菜 owner row. Measured member-year deficit is unchanged.';
summary.h778 = {
  sources_added: 2, claims_added: 3, group_events_added: 0, source_roster_names: 80,
  owner_topic_links_added: ownerAdded, owner_topic_links_reused: priorLinks, member_event_rows_added: ownerAdded,
  member_event_rows_enriched: ownerEnriched, member_year_rows_added: 0, minimum_slots_reduced: 0, preferred_slots_reduced: 0,
  global_minimum_slots: census.known_lower_bound.minimum.slots, global_preferred_slots: census.known_lower_bound.preferred.slots,
  year_2016_minimum_slots: year2016.minimum.slots, year_2016_preferred_slots: year2016.preferred.slots,
  known_member_year_rows: 1332, full_member_year_denominator: null, overall_completion_percent: null,
  runtime_moments_added: 0, playable_events_added: 0, runtime_verified: false, validation: 'pending',
};
write('config/qa/history-interaction-matrix.json', matrix);
write('config/qa/content-budget-matrix.json', budget);
write('output/r15-summary.json', summary);

const report = [
  '# H778｜2016年第8回選拔總選舉1–80位名單與現場報道', '',
  '- **基線 → 本輪新增：**H777已知人年1,332列；全庫minimum／preferred欠1,350／2,707，2016年欠111／240；完整分母unknown。採用H766逐列gap ledger，逐人缺口合計精確對上H777的2016桶。',
  '- **封頂來源比較：**比較最終選舉名單、16期生首次公開亮相、Team 8沖繩兩周年。後兩組已有18及47條同topic記錄，新增owner收益為0，不重做。',
  '- **本輪新增：**保留官方80順位、團體／Team及五個各16名組別；新增兩筆同期日刊スポーツ來源、三項主張。H766已有24條同結果owner links，本輪重用不重算；峯岸みなみ既有列改歸共用topic；新增owner列只有小嶋陽菜（rank16）一筆，身份由官方括號名及翌日報道核實。',
  '- **實際缺口收益：**新增1列owner event，重用24條舊owner links及1條峯岸既有列；新增member-year年度row為0。小嶋陽菜在最低／偏好目標均已達標，故minimum／preferred實減0／0；2016仍111／240，全庫仍1,350／2,707，known rows仍1,332。',
  '- **史實界線：**官方榜日期為2016-06-18，原頁初次發布日期未知。rank16官方名保留「にゃんにゃん仮面（小嶋陽菜）」；翌日報道記錄其舞台揭示。指原莉乃首次連霸與短引句由另一篇同期報道支持；不把單一新聞敘述擴大成全場粉絲共識。票數不複製，不推論玩家曾投票、購買或到場。',
  '- **實際驗證：**待執行唯一允許研究驗證器 `node scripts/validate-r15-research.mjs` 並與H777逐項比較；目前為research-only，不代表runtime或實玩。',
  '- **下一入口：**priority census仍以2016為最高已量化minimum缺口（111）；下一批最多比較三個高確定性題材family，先計算既有2016作品是否已有member-year owner links，再按新增缺口收益封頂。',
  '- [H778 QA](docs/qa/h778-report.md) · [研究稿](docs/research/akb-2016-election-rank-roster-h778.md) · [audit](' + auditPath + ') · [overlay](' + overlayPath + ') · [census](' + censusPath + ') · [official result](https://www.akb48.co.jp/sousenkyo_45th/?after=1&key=mukaichi_mion) · [contemporary result report](https://www.nikkansports.com/entertainment/akb48/news/1665425.html) · [identity report](https://www.nikkansports.com/entertainment/akb48/news/1665507.html)',
].join('\n');
writeText('docs/qa/h778-report.md', report + '\n');
writeText('docs/research/akb-2016-election-rank-roster-h778.md', report + '\n\n## Content design note\n\nThe result is fixed history; the player’s access varies. A student might see the live count through a friend, a night-shift worker may get only a next-day recap, an overseas fan may follow delayed text updates, and the player may opt out. These are fictional encounter paths, not claims about actual fans.\n');

const sourceInventory = [
  '# H778 來源增補｜2016總選最終名單與同期媒體回響', '',
  '- AKB15-S86（既有官方來源）｜2016-06-18開票日、五個各16名組別及80個原列順位／團體／Team；頁面初次發布日期未知。',
  '- AKB15-S2341｜日刊スポーツ2016-06-18 23:11報道：指原莉乃首次連霸與一條歸屬明確的公開短引句。',
  '- AKB15-S2342｜日刊スポーツ2016-06-19 07:55報道：確認「にゃんにゃん仮面」是小嶋陽菜，且在rank16公布後公開身份。',
  '- AKB15-C2337｜80人完整rank/group/team crosswalk；保留官方名「にゃんにゃん仮面（小嶋陽菜）」。',
  '- AKB15-C2338｜限定一間同期媒體對連霸與公開引句的報道，不泛化現場／全體粉絲反應。',
  '- AKB15-C2339｜結合官方原列身份與翌日報道，明確角色名與canonical成員的交叉核對。',
  '- 來源限額比較：16期公開亮相18列與Team 8沖繩兩周年47列已有topic，新增owner收益0。',
  '- 24個最終結果owner links沿用H766；本輪新增1條小嶋陽菜人年owner列、重key峯岸既有列，不新增member-year年度row。',
  '- 一個共用最終結果topic；速報與最終名次保持不同快照；不複製票數。',
].join('\n');
writeText('SOURCE_INVENTORY.md', replaceBlock(fs.readFileSync(path.join(root, 'SOURCE_INVENTORY.md'), 'utf8'), 'H778-SOURCES', sourceInventory));

const taskBlock = [
  '# 最新任務 H778｜2016年第8回選拔總選舉名單crosswalk', '',
  '- [x] 以H777 2016基線開工，並用H766逐人gap ledger核對111/240；不從過時coverage欄位重算差額。',
  '- [x] 直讀官方1–80順位和五組名單；日期、團體、Team保留原列，不複製票數。',
  '- [x] 直讀兩篇同期日刊スポーツ：分開記錄首次連霸／指原引句與小嶋陽菜身份揭示時間。',
  '- [x] 對全80名作同一來源交叉表；24個H766最終結果owner links沿用，不重加。',
  '- [x] 峯岸みなみ既有row重新歸入最終結果共用topic；僅新增小嶋陽菜一條existing-year owner row，新增member-year年度row為0。',
  '- [x] 因小嶋在最低與偏好目標均已達標，明報minimum/preferred缺口收益為0，2016和全庫缺口維持原值。',
  '- [x] 16期公開亮相與Team 8沖繩兩周年均已同topic入帳，不重做。',
  '- [x] 更新來源、claim、順位表、audit、overlay/census、QA、budget與交接；runtime/save/replay維持凍結。',
  '- [ ] 執行唯一允許的R15研究驗證器，與H777逐檢查比對。',
  '- [ ] 封存驗證後按新版priority census挑下一個有限來源family。',
].join('\n');
writeText('TASKS.md', replaceBlock(fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'), 'H777-TASKS', taskBlock).replaceAll('H777-TASKS', 'H778-TASKS'));

const handoff = [
  '# 最新交接 H778｜2016年第8回選拔總選舉最終名單', '',
  '- Baseline H777: 1,332 known member-year rows; global minimum 1,350 / preferred 2,707; 2016 minimum 111 / preferred 240; denominator null. H766 exact 2016 gap ledger sums to 111/240.',
  '- Reused official result page S86 for all 80 ranks and five groups × 16. Added contemporary sources S2341 (指原莉乃 first consecutive win/public quote) and S2342 (小嶋陽菜 identity reveal); claims C2337–C2339.',
  '- H766 already links 24 eligible names to this final result; reuse those. Re-key existing Minegishi final-result row. Add only one new owner member-event for 小嶋陽菜 rank16, preserving the source alias. No new year rows.',
  '- Compared final results, 16期 public reveal (18 rows), and Team 8 Okinawa anniversary (47 rows); latter two are already counted. Measured deficit reduction is 0/0, so 2016 and global gaps remain unchanged.',
  '- Research-only. Denominator and completion percentage remain null; no runtime/save/replay/schema/RNG/member-roster change.',
  '- Allowed validator: node scripts/validate-r15-research.mjs. Do not run build/game/browser/unit/save/replay tests. Compare against output/h777/r15-current-after-h777.json.',
  '- Artifacts: ' + overlayPath + '; ' + censusPath + '; ' + auditPath + '; docs/qa/h778-report.md; docs/research/akb-2016-election-rank-roster-h778.md; output/h778/r15-current-after-h778.json; output/h778/r15-diff-2026-11-26.json; output/h778/prewrite-2026-11-26/manifest.json.',
].join('\n');
for (const [file, marker] of [['CODEX_HANDOFF.md', 'H777-CODEX'], ['DEBUG_HANDOFF.md', 'H777-DEBUG']]) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff).replaceAll(marker, marker.replace('H777', 'H778')));

const status = report + '\n';
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H778-STATUS', status));
console.log(JSON.stringify({ status: 'H778 research artifacts resumed from existing partial write', sources: 2, claims: 3, source_roster_names: 80, owner_names: ownerCount, prior_links_reused: priorLinks, new_owner_rows: ownerAdded, reused_existing_rows: ownerEnriched, minimum_reduction: 0, preferred_reduction: 0, census_2016: [year2016.minimum.slots, year2016.preferred.slots], matrix: matrix.counts }, null, 2));

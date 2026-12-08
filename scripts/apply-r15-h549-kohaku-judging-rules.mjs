import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H549-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2007-kohaku-viewer-judging-rules-h549.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (value, message) => { if (!value) throw new Error(message); };
const sources = json(data + '/sources.json');
const claims = json(data + '/claims.json');
const events = json(data + '/events.json');
const matrix = json('config/qa/history-interaction-matrix.json');
const summary = json('output/r15-summary.json');
const sid = 'AKB15-S2144';
const cids = ['AKB15-C2260', 'AKB15-C2261'];
const eid = 'akb-2007-kohaku-official-digital-campaign';
const event = events.find((row) => row.id === eid);
const reportAbsolute = resolve(root, reportPath);
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const backupPaths = [data + '/sources.json', data + '/claims.json', data + '/events.json', 'config/qa/history-interaction-matrix.json', 'output/r15-summary.json', 'scripts/validate-r15-research.mjs', 'output/r15/research-validation.json', ...docs];

ensure(summary.latest_research_batch === 'H548' && summary.h548_validated === true && summary.h548_validation_passed === 555 && summary.h548_validation_failed === 0, 'H549 requires validated H548.');
ensure(sources.length === 2139 && claims.length === 2251 && events.length === 1596 && matrix.counts.rows === 533 && matrix.counts.checks === 532 && matrix.counts.gap === 515, 'H549 baseline changed; inspect before applying.');
ensure(event && !existsSync(backup) && !sources.some((row) => row.id === sid) && !cids.some((id) => claims.some((row) => row.id === id)) && !matrix.rows.some((row) => row.id === 'H549'), 'H549 destination or event state already exists.');

mkdirSync(backup, { recursive: true });
for (const path of backupPaths) {
  const target = resolve(backup, path);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, path), target);
}

sources.push({
  id: sid,
  title: 'AV Watch：第58回NHK紅白視聽者審查員制度與分段投票概要',
  url: 'https://av.watch.impress.co.jp/docs/20071122/nhk.htm',
  published_at: '2007-11-22',
  publication_date_status: '記事末尾に2007年11月22日と記載；同日NHK公布概要的同期報道。',
  retrieved_at: '2026-11-19',
  source_level: 'B_contemporaneous_industry_news_directly_opened_reporting_NHK_announcement',
  retrieval_status: '直接開啟AV Watch報道。文中連結NHK審查方法解說頁，但該NHK原頁本次未能取得；以下只作同期二手轉述。',
  observed_via: '報道第58回紅白前半、後半各分多個對戰區塊，每區塊後投票、節目末合計票數定勝負；ケータイ審查員上限5萬、ワンセグ與數碼TV無名額上限（ワンセグ可能因存取過多受限）。手機申請期11月26日至12月30日19時，分12月14日前及12月30日前兩輪抽選；ワンセグ／數碼TV申請預定11月26日開始並可於節目播出期間受理。12月18日前申請的審查員另可抽選NHK Hall邀請，該邀請限繳付受信料的觀眾。中選率、抽選配額、每種入口實際操作及節目當晚執行狀況不明。',
  content_sensitivity: 'Programme-wide judging mechanics and registration timing; no AKB-specific vote.',
  rights_status: 'Facts and concise paraphrase only; no article text or media copied.',
  claims: cids,
});

claims.push(
  {
    id: cids[0],
    claim: 'AV Watch於2007-11-22同期報道稱，第58回NHK紅白將前半與後半分成多個對戰區塊；每區塊結束後投票，最後合計區塊票數決定紅白勝負。這是紅組／白組的節目審查，不是AKB48選拔、總選舉或成員人氣投票；報道是NHK公告的二手轉述，節目當晚逐區塊實際操作仍未核。',
    source_ids: [sid], event_date: '2007-12-31', known_since: '2007-11-22',
    valid_from: null, valid_to: null,
    date_precision: 'Contemporaneous article dated Nov 22 describes rules announced that day for the Dec 31 programme; as-run detail not located.',
    verification_status: 'Directly opened contemporaneous AV Watch report of NHK announcement; linked NHK rules page could not be fetched.',
    claim_type: 'NHK_KOHAKU_2007_BLOCK_BASED_VIEWER_JUDGING_FORMAT',
    module: 'AKB48_PUBLIC_EVENT_ACCESS_AND_REGIONAL_MEDIA_CONTACT', sensitivity: 'normal',
    content_sensitivity: 'Programme-level team judging, not AKB/member popularity.',
    rights_status: 'Metadata and concise paraphrase only.',
    content_review_status: 'Never convert the Red/White result vote into AKB election votes or member affinity.',
  },
  {
    id: cids[1],
    claim: 'AV Watch記錄第58回ケータイ審查員上限50,000人、申請期2007-11-26至12-30 19:00，並分12月14日前與12月30日前兩輪抽選；ワンセグ與數碼TV無預設名額上限，兩種入口預定11月26日啟動並可在節目播出期間受理，惟ワンセグ可能因流量過高受限制。12月18日前登記可另抽NHKホール邀請，受信料條件只適用該邀請。報道未列中選率、抽選配額、設備相容、地域覆蓋或實際個人參與。',
    source_ids: [sid], event_date: '2007-11-26/2007-12-31', known_since: '2007-11-22',
    valid_from: null, valid_to: null,
    date_precision: 'Contemporaneous announcement reports planned opening and closing times; exact within-day time is given only for mobile deadline.',
    verification_status: 'Directly opened contemporaneous AV Watch report of NHK announcement; the original NHK release and implementation record were not located.',
    claim_type: 'NHK_KOHAKU_2007_VIEWER_JUDGE_CHANNELS_AND_REGISTRATION_WINDOWS',
    module: 'AKB48_PUBLIC_EVENT_ACCESS_AND_REGIONAL_MEDIA_CONTACT', sensitivity: 'normal',
    content_sensitivity: 'Programme-level application channel and deadlines only.',
    rights_status: 'Metadata and concise paraphrase only.',
    content_review_status: 'Do not infer eligibility beyond the reported special hall-invitation condition, odds, coverage, or successful voting.',
  }
);

event.supporting_claim_ids = [...new Set([...(event.supporting_claim_ids ?? []), ...cids])];
event.related_sources = [...new Set([...(event.related_sources ?? []), sid])];

const report = [
  '# H549｜第58回NHK紅白歌合戦視聽者審查規則與設備／時限門檻', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 同期報道可支持的規則', '',
  '[AV Watch於2007-11-22刊出的報道](https://av.watch.impress.co.jp/docs/20071122/nhk.htm)轉述NHK當日公布的第58回「視聴者審査員」概要。節目將前半、後半分成多個對戰區塊；各區塊完結後進行投票，最後合計所有區塊票數決定紅白勝負。這是節目隊伍的審查，不是AKB48選拔、總選舉或成員人氣投票。', '',
  '報道列出三種參與入口：ケータイ審查員上限50,000人（2006年為15,000人）；ワンセグ審查員與デジタルTV審查員無預設名額上限，但ワンセグ在存取過多時仍可能受限。手機申請期為11月26日至12月30日19:00，並分截至12月14日及12月30日的兩輪抽選；ワンセグ與數碼電視入口預定11月26日開始，報道稱可在節目播出期間申請。報道沒有給出各輪中選率、抽選名額分配或每種設備是否能在每個區塊成功提交投票。', '',
  '在12月18日前登記的視聽者審查員另有抽選NHKホール邀請名額；受信料限制只套用於該邀請，不可誤寫為審查員登記資格。上述均為當時公布的辦法／預定安排；本批沒有找到NHK原始公告、節目當晚操作紀錄或完整投票結果，因此不宣稱規則全部照公告執行。', '',
  '## 玩家遭遇設計（未實作）', '',
  '- 角色可在截止前考慮手機登記，或按家中設備與個人習慣查看ワンセグ／數碼電視入口；設備相容、居住地覆蓋、資格、網絡費用與玩家實際可用性仍未知，不能只按出生地推定。',
  '- 輪班、返鄉、家人共用電視或錯過登記都可影響角色是否趕及某個入口；這些是待實作的生活情境，不是同期受眾統計。',
  '- 可以只看節目、不申請、不投票、途中離開、事後才知道勝負，或完全沒興趣。任何一條路都不改寫AKB史實，也不應帶來成員好感或推し忠誠度獎勵。',
  '- 先行研究H548的12月19日登記數是時間點存量；本篇是11月22日公布的入口規則。兩者不能相加為總申請人數，也不能當成投票人數或AKB粉絲量。', '',
  '## 資料庫更新與缺口', '',
  '本批新增1個同期來源、2條規則主張、擴充H548既有紅白節目級事件的關聯、以及1列驗收矩陣；沒有另建同一節目事件，亦沒有新增成員候選、身份、人年或日期presence。NHK原始公告未取得、兩輪抽選的實際配額／中選結果、區塊級投票操作、當晚執行情況、地區與設備可用性、個人登記／投票都維持unknown。', '',
  '指定研究驗證器只檢查資料索引與凍結版本，不代表模擬、存檔、replay或瀏覽器實玩；runtime、存檔、replay與凍結v0.11均未改。'
].join('\n');
writeFileSync(reportAbsolute, report + '\n', 'utf8');

matrix.rows.push({
  id: 'H549',
  subject: '2007年第58回NHK紅白視聽者審查：分段投票、入口名額與登記期限',
  year_range: '2007-11-22 announcement; planned entry 2007-11-26 through 2007-12-31 broadcast',
  claim_ids: cids, claim_source: data + '/claims.json',
  research_status: '1 directly opened contemporaneous report / 2 programme-level claims / 0 additional group events / 0 member rows, identities, member-years or date-presence facts; expands H548.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve block-level Red/White judging and channel-specific planned registration windows as programme rules relayed by contemporaneous secondary reporting; do not convert them into AKB votes. Keep H548 as the same underlying programme event, add no duplicate event. Actual execution, odds, per-round allocations, eligibility, region/device reach and player participation remain unknown; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [data + '/sources.json#' + sid, ...cids.map((id) => data + '/claims.json#' + id), data + '/events.json#' + eid, 'docs/research/akb-2007-kohaku-digital-campaign-h548.md', reportPath],
  note: '可研究成按生活日程與可用設備評估參與的節目級入口；拒絕、錯過、只看結果或不感興趣皆是合理分支，研究路徑未接入runtime。'
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H549｜第58回紅白審查機制與設備／期限門檻（研究驗收待跑）', '',
  '- 直接開啟AV Watch 2007-11-22同期報道，整理分段投票、手機／ワンセグ／數碼電視入口與登記期限。',
  '- 只補充H548既有紅白節目級事件，不重建事件、不推測區塊實際投票或參與者資格。',
  '- 新增1來源／2主張／1矩陣缺口，擴充既有事件關聯；0成員候選、身份、人年、日期presence。runtime、存檔、replay與v0.11未改。',
  '- 研究稿：docs/research/akb-2007-kohaku-viewer-judging-rules-h549.md；備份：output/r15/backups/H549-2026-11-19-preapply/。',
  '- 預期2140來源／2253主張／1596群體事件／5568成員候選／3686日期facts；矩陣534列／533 checks／516 gaps。',
  '- NHK原始公告、抽選名額與結果、實際投票流程、設備／地域可用性和個人參與仍待查。'
]);
prepend('TASKS.md', [
  '## H549｜紅白視聽者審查規則與不同設備的申請路徑', '',
  '- [x] 直接讀取同期AV Watch完整報道，核對區塊投票、三種入口、手機登記期限與ワンセグ流量限制。',
  '- [x] 明示報道為NHK公布內容的同期二手轉述；NHK原頁未取得，所有as-run與抽選率仍unknown。',
  '- [x] 擴充H548同一節目事件，不重複建活動；新增1來源／2主張／1 matrix gap，無成員列。',
  '- [ ] 執行指定研究驗收器並確認H548及更早累積斷言保持通過。',
  '- [ ] 繼續找不同類型、可由史料核對的2007–2008公開媒體或粉絲生活入口。'
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H549 (designated validator pending)', '',
  'H549 adds AV Watch’s directly opened Nov. 22, 2007 contemporaneous report of the 58th NHK Kohaku viewer-judging rules: block-level Red/White votes, the 50,000 mobile-jury cap, uncapped one-seg/digital-TV channels, application windows, possible one-seg overload restrictions, and a separate NHK Hall invitation condition. This is a secondary account of an NHK announcement; the linked NHK original was not fetched, and as-run operation remains unknown. It adds 1 source / 2 claims / 1 matrix gap and extends H548’s existing programme event without creating a duplicate; no member rows, identities, member-years or date-presence facts.',
  '',
  'Expected totals: 2140 sources / 2253 claims / 1596 group events / 5568 member candidates / 3686 date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 534 rows / 533 checks / 516 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: docs/research/akb-2007-kohaku-viewer-judging-rules-h549.md. Pre-apply snapshot: output/r15/backups/H549-2026-11-19-preapply/. Apply script: scripts/apply-r15-h549-kohaku-judging-rules.mjs. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.'
]);
prepend('DEBUG_HANDOFF.md', [
  '## H549 validation checkpoint — pending', '',
  '- H549 adds one source, two programme-level claims, one matrix gap, and appends supporting references to the existing H548 event; no new event or member/date rows.',
  '- Expected totals: 2140 sources, 2253 claims, 1596 group events, 5568 member candidates, 3686 date facts; matrix 534 / 533 / 516. Full member-year denominator remains unknown.',
  '- Run only node scripts/validate-r15-research.mjs. Do not run build/game/browser tests. Preserve frozen v0.11; H549 remains research-only.'
]);
prepend('SOURCE_INVENTORY.md', [
  '## H549來源使用｜第58回紅白審查制度與分段投票', '',
  '- AV Watch於2007-11-22同期報道NHK公布之分段投票、審查員入口及申請期限；文章內的NHK方法頁本次無法取得，因此保留為直接讀取的二手報道。',
  '- 新增1來源／2主張，擴充H548同一節目事件、不另建event。區塊票不是AKB投票；不推定抽選率、as-run、資格或實際參與。',
  '- 研究邊界詳見docs/research/akb-2007-kohaku-viewer-judging-rules-h549.md。'
]);
prepend('RESEARCH_REPORT.md', [
  '## H549｜紅白分段審查、登記期限與設備入口', '',
  '- AV Watch於2007-11-22轉述第58回紅白公布的區塊投票、手機／ワンセグ／數碼電視入口及審查員登記安排。',
  '- 報道屬同期二手資料，原始NHK頁未取回；as-run、抽選中選率、資格／地域／設備觸及未知。紅白票不等同AKB票。',
  '- 擴充H548事件；新增1來源／2主張／0新事件／0成員列／1研究矩陣缺口。研究稿：docs/research/akb-2007-kohaku-viewer-judging-rules-h549.md。'
]);
prepend('README.md', [
  '## Latest research update — H549', '',
  'H549 expands the existing 2007 Kohaku digital-participation event with contemporaneous secondary reporting on block-level judging, device channels and registration windows. It adds no AKB-specific vote or member appearance.',
  'Adds 1 source / 2 claims / 0 group events / 0 individual member rows; totals 2140 sources / 2253 claims / 1596 group events / 5568 member candidates / 3686 date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 534 rows / 533 checks / 516 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.',
  'Validation is pending. Research-only; runtime/save/replay/frozen v0.11 unchanged. Report: docs/research/akb-2007-kohaku-viewer-judging-rules-h549.md.'
]);

Object.assign(summary, {
  latest_research_batch: 'H549', latest_research_batch_note: 'H549 adds contemporaneous secondary documentation of the 58th Kohaku block-vote design, registration windows and device limits; it is programme-wide, not an AKB/member vote.',
  sources: 2140, claims: 2253, group_event_research_rows: 1596, member_event_candidates: 5568,
  history_matrix_rows: 534, history_matrix_checks: 533, history_matrix_gaps: 516, history_matrix_gap: 516,
  h549_sources_added: 1, h549_claims_added: 2, h549_group_events_added: 0, h549_group_events_updated: 1,
  h549_member_event_candidates_added: 0, h549_new_member_years_added: 0, h549_date_evidence_facts_added: 0,
  h549_identity_records_added: 0, h549_matrix_rows_added: 1, h549_runtime_changed: false,
  h549_validated: false, h549_validation_passed: 0, h549_validation_failed: 0,
  h549_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2140, latest_batch_claim_count: 2253, latest_batch_group_event_count: 1596,
  latest_batch_member_event_candidate_count: 5568, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1, latest_batch_sources_reused: 0, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 1, sources_reused: 0, claims: 2, group_events_added: 0, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 1, claims: 2, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});

for (const [path, value] of [[data + '/sources.json', sources], [data + '/claims.json', claims], [data + '/events.json', events], ['config/qa/history-interaction-matrix.json', matrix], ['output/r15-summary.json', summary]]) put(path, value);
console.log(JSON.stringify({ batch: 'H549', backup, added: { sources: 1, claims: 2, groupEvents: 0, groupEventsUpdated: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2140, claims: 2253, groupEvents: 1596, memberCandidates: 5568, dateFacts: 3686, matrixRows: 534, checks: 533, gaps: 516 }, runtimeChanged: false }));

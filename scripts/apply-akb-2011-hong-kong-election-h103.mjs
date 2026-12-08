import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const appendUnique = (rows, values) => [...new Set([...(rows ?? []), ...values])];
const appendOnce = (text, marker, note) => text.includes(marker) ? text : `${text} ${note}`;
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};

const sources = [
  {
    id: 'AKB15-S576',
    title: 'AKB48公式ニュース：香港選抜総選挙結果発表',
    url: 'https://www.akb48.co.jp/news/detailpage/4752',
    published_at: '2011-06-12',
    publication_date_status: 'The official news page is dated 2011-06-12 and states that the Hong Kong count event was held on June 10.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_result_notice_directly_accessed',
    observed_via: 'The official notice titles the result 「AKB48香港選抜総選挙」, dates its count event to June 10, and lists the published ranking and votes with ties. It does not describe ballot eligibility, purchase-to-vote conversion, complete participant field, or how non-ranked ballots were handled.',
    content_sensitivity: 'public regional ballot result; reproduce only needed rank summaries; no inference about voters',
    claims: ['AKB15-C566'],
  },
  {
    id: 'AKB15-S577',
    title: '日刊スポーツ：前田敦子香港でも１位 渡辺麻友が２位',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20110612-789309.html',
    published_at: '2011-06-12T13:48:00+09:00',
    publication_date_status: 'The article displays 2011-06-12 13:48 JST and reports that the Hong Kong results were announced on June 11; the official page separately dates the count event to June 10.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_named_news_report_directly_accessed',
    observed_via: 'The article reports 1,045 Hong Kong ballots, says they were not included in the June 9 Japanese election totals, and says a special voting right accompanied 「Everyday、カチューシャ」 sold at the local AKB48 official shop after Hong Kong fans requested a way to experience the election. It gives no exact per-item ballot rule, price, eligibility, or shop address.',
    content_sensitivity: 'public regional fan participation and attributed request; paraphrase only; do not generalize to all Hong Kong fans',
    claims: ['AKB15-C567'],
  },
  {
    id: 'AKB15-S578',
    title: 'BARKS：第3回選抜総選挙の香港・台湾・韓国ライブ中継予定',
    url: 'https://barks.jp/news/658355/',
    published_at: null,
    publication_date_status: 'The page body announces a future June 9 relay and shows the tentative local start and price; its article publication timestamp was not visible on the accessed page.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_pre_event_broadcast_schedule_directly_accessed',
    observed_via: 'BARKS lists the planned Hong Kong relay at MCL JP Cinema, MCL Kornhill Cinema, and MCL Telford Cinema, local start 17:00 on June 9, and HK$280 as a price subject to change. This is a pre-event plan, not evidence of final price, ticket sale, completion, capacity, or attendance.',
    content_sensitivity: 'public scheduled event and tentative price; retain scheduled-only status',
    claims: ['AKB15-C568'],
  },
  {
    id: 'AKB15-S579',
    title: 'BARKS：選抜総選挙ライブビューイング最終規模と国内完売',
    url: 'https://barks.jp/news/659016/',
    published_at: null,
    publication_date_status: 'The body says the June 9 event is still hours away and reports a final scale announced by distributor Sony Livespire; the page timestamp itself was not visible.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_pre_event_final_scale_report_directly_accessed',
    observed_via: 'The report says the domestic plan finished at 86 cinema locations and 97 screens, with about 35,000 domestic tickets sold out, and lists three Hong Kong locations as three of ten total overseas screens. It does not give Hong Kong attendance, capacity, sellout status, or the final HK ticket price.',
    content_sensitivity: 'public live-viewing scale and sale report; distinguish domestic sellout from overseas screens',
    claims: ['AKB15-C569'],
  },
];

const claims = [
  {
    id: 'AKB15-C566',
    claim: 'AKB48官方於2011-06-12發表「AKB48香港選抜総選挙」結果，並寫開票活動在2011-06-10舉行。官方名次中前田敦子156票、渡辺麻友87票、大島優子84票居前三；榜內另有同票名次。此為香港本地投票活動的結果，不是日本6月9日第3回選抜総選挙的名次。',
    source_ids: ['AKB15-S576'],
    event_date: '2011-06-10',
    known_since: '2011-06-12',
    date_precision: 'Official notice published June 12 says the local count event took place June 10; Nikkansports separately reports public results on June 11.',
    verification_status: 'official_contemporaneous_Hong_Kong_result_page; ranking_and_ties_source_limited',
    scope: 'The official page provides ranked names and votes, not a full candidate roster, ballot mechanics, attendance, or total ballot count. Keep this regional vote distinct from Japanese result totals and the June 9 cinema relay.',
  },
  {
    id: 'AKB15-C567',
    claim: '日刊スポーツ於2011-06-12報道稱香港投票總數為1,045票，並指出這些票不計入6月9日公布的第3回日本總選舉有效票。報道把本地投票描述為回應香港粉絲希望感受選舉氣氛的請求，並稱香港AKB48官方店販售附有特別投票權的「Everyday、カチューシャ」。它沒有給每張唱片對應幾票、購買／投票資格、唱片價格、完整售賣門市地址或応募母數。官方頁面列出的40個名次票數合計為1,013，與日刊スポーツ所報1,045相差32票；差額去向沒有在兩篇來源中解釋，保留unknown。',
    source_ids: ['AKB15-S577', 'AKB15-S576'],
    event_date: '2011-06-10',
    known_since: '2011-06-11',
    date_precision: 'Nikkansports page appears June 12 at 13:48 and says results were announced June 11; the official page says the count event was June 10.',
    verification_status: 'contemporary_report_of_local_ballot_access_and_total; excluded_from_Japan_total; ballot_conversion_rules_unknown',
    scope: 'The request is attributed by one contemporary report and does not establish what all Hong Kong fans wanted. Do not infer one ballot per CD, eligibility, buyer count, or universal access. The local rank list does not alter the main Japanese ranking.',
  },
  {
    id: 'AKB15-C568',
    claim: 'BARKS同期預告把日本武道館總選開票直播列為2011-06-09日本18:00／香港17:00預定開始，地點為MCL JP Cinema、MCL Kornhill Cinema及MCL Telford Cinema三處；香港票價列HK$280並明示可能調整。該頁未見發稿時間，亦只證明當時刊出的預定安排，不證明三場最後均舉行、售票規則、實際價格或觀眾到場。',
    source_ids: ['AKB15-S578'],
    event_date: '2011-06-09',
    known_since: null,
    date_precision: 'The event date, local planned start, venues, and tentative HK price are explicit; page publication timestamp and final operating details remain unknown.',
    verification_status: 'contemporary_pre_event_schedule; final_price_and_completion_unknown',
    scope: 'The source names three MCL venues but supplies no city-level ticket inventory, age rule, language/subtitle, later screening, transport, or player-access evidence.',
  },
  {
    id: 'AKB15-C569',
    claim: 'BARKS另一篇開演前報道指Sony Livespire公布最終中繼規模：日本86個影院、97個銀幕，約35,000張日本場門票已售罄；香港、台灣、韓國合共10個海外銀幕，其中列香港MCL JP、MCL Kornhill、MCL Telford三個場地。這能解釋較早預告的日本83地點其後更新為86地點；不能把日本售罄外推成香港亦售罄。',
    source_ids: ['AKB15-S579', 'AKB15-S578'],
    event_date: '2011-06-09',
    known_since: '2011-06-09',
    date_precision: 'The page says the event is hours away on June 9, but gives no exact article timestamp. Final scope is attributed to a distributor announcement as reported by BARKS.',
    verification_status: 'contemporary_final_scale_report; Japanese_sale_out_not_applied_to_Hong_Kong',
    scope: 'Keep the earlier 83-location plan and later 86-location report as dated planning/final-scale layers. No HK ticket price, capacity, sale result, attendance, or individual access is established by this source.',
  },
];

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
const eventPath = `${milestones}/events.json`;
const sourcesPath = resolve(root, sourcePath);
const claimsPath = resolve(root, claimPath);
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));

const mainEventId = 'akb-3rd-senbatsu-election-result-2011-06-09';
const localEventId = 'akb48-hong-kong-selection-election-2011-06-10';
const events = read(eventPath);
const mainEvent = events.find((row) => row.id === mainEventId);
if (!mainEvent) throw new Error(`Missing Japanese result event ${mainEventId}`);
mainEvent.source_ids = appendUnique(mainEvent.source_ids, ['AKB15-S578', 'AKB15-S579']);
mainEvent.claim_ids = appendUnique(mainEvent.claim_ids, ['AKB15-C568', 'AKB15-C569']);
mainEvent.scope_note = appendOnce(mainEvent.scope_note, 'H103 relay-scope note:', 'H103 relay-scope note: the June 9 Hong Kong cinema relays are access routes to this same Japanese result event; keep the June 10 Hong Kong ballot as a separate local vote and do not transfer its votes into the Japanese totals.');

const localEvent = {
  id: localEventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2011-06-10',
  known_since: '2011-06-11',
  kind: 'Hong_Kong_local_selection_election_counting',
  source_ids: ['AKB15-S576', 'AKB15-S577'],
  claim_ids: ['AKB15-C566', 'AKB15-C567'],
  verification_status: 'official_local_result_and_contemporary_news_report; event_date_and_publication_date_layered',
  actual_attendance: 'not_assumed',
  playability: 'research_only; no local ballot, CD purchase, or player access implemented',
  scope_note: 'This official Hong Kong vote had its own result and was reported as excluded from the June 9 Japanese election totals. The official result page names ranked members, but H103 adds no duplicate individual member-year rows: it records a group-level regional participation route. Counting was held June 10 per the official page; Nikkansports says public results appeared June 11; the official page was posted June 12. The total 1,045 ballots is attributed to Nikkansports; the published rank counts do not reconcile exactly and the difference remains unexplained.',
  related_event_ids: [mainEventId],
};
const finalEvents = upsert(events, [localEvent]);
write(eventPath, finalEvents);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H103',
  title: '2011年第3回選抜総選挙：香港本地投票與影院中繼路徑',
  year_range: '2011',
  claim_ids: claims.map((row) => row.id),
  claim_source: `${milestones}/claims.json`,
  research_status: 'The official AKB page dates a separate Hong Kong local election count to June 10; Nikkansports reports 1,045 local ballots, a special vote entitlement sold with 「Everyday、カチューシャ」 at the Hong Kong official shop, and exclusion from Japan’s June 9 totals. BARKS records three named MCL cinema relays, a tentative HK$280 price, and a later pre-event update from 83 to 86 Japanese sites. Exact ballot conversion, Hong Kong venue inventory, final local price, and Hong Kong sellout remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the June 9 cinema relay and June 10 Hong Kong local count as two related but distinct events; do not merge their event dates, ticket paths, ballot totals, or knowledge dates. The Hong Kong ballots are excluded from the Japanese result; the local winner ranking cannot change the Japanese ranking. Treat the official shop CD special ballot as a reported access route only: the number of ballots per purchase, price, age eligibility, exact shop address, sales stock and application process are unknown. The HK$280 relay price is a pre-event tentative amount subject to change; the final source lists three MCL venues but does not report Hong Kong sellout or attendance. Keep domestic 83-site plan versus 86-site/97-screen final report distinct; the domestic ~35,000 tickets sold out does not imply the HK relay sold out. Fictional routes: an HK resident hears through an official store, school/friend media or dated news; if they have funds/time and access, they may seek the local vote or cinema relay; a school, work, care, distance or household constraint may lead to next-day news; a player outside HK may have another route or no exposure; any player can ignore the campaign. Do not assume every HK resident is a fan, every buyer votes, attendance, universal enthusiasm or a private member response. Do not create duplicate member-year highlights for this group-level access expansion. Research-only; no runtime/save/replay change.',
  evidence: [
    `${milestones}/sources.json#AKB15-S576`,
    `${milestones}/sources.json#AKB15-S577`,
    `${milestones}/sources.json#AKB15-S578`,
    `${milestones}/sources.json#AKB15-S579`,
    ...claims.map((row) => `${milestones}/claims.json#${row.id}`),
    `${milestones}/events.json#${localEventId}`,
    `${milestones}/events.json#${mainEventId}`,
    'docs/research/akb-2011-hong-kong-election-cinema-h103.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H103 adds four sources, four claims, and one distinct Hong Kong group event; the existing Japanese election event receives two relay claims. No member-event candidate, member-year, runtime choice, save field, or replay behavior is added.',
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const report = `# H103：香港本地總選、官方店投票與影院中繼

研究更新：2026-10-27。歷史資料截止日仍為2026-10-23。**Research-only；未接入runtime、存檔或replay。**

## 三條日期不同的路徑

- 日本第3回選抜総選挙在2011-06-09於日本武道館開票。BARKS的同期預告列香港時間17:00的同步影院中繼，地點為MCL JP Cinema、MCL Kornhill Cinema及MCL Telford Cinema，HK$280標作預計價格且可能調整。這是活動前排程，不代表最後價格、售票完成或任何角色到場。[BARKS預告](https://barks.jp/news/658355/)
- 開演前的另一篇BARKS報道寫日本直播最初83個地點後更新至86個影院、97個銀幕，日本場約35,000張票已售罄；香港三個場地列為海外10個銀幕的一部分。日本售罄不能推成香港也售罄；這篇報道沒有列香港實際票房、容量或觀眾數。[BARKS最終規模報道](https://barks.jp/news/659016/)
- 另有一場不是日本票池的「AKB48香港選抜総選挙」：AKB48官方結果頁寫本地開票活動在6月10日舉行，並於6月12日公布名次；日刊スポーツ說結果在6月11日發表，票數不納入6月9日日本總選舉。[AKB48官方結果](https://www.akb48.co.jp/news/detailpage/4752) [日刊スポーツ](https://www.nikkansports.com/entertainment/news/p-et-tp0-20110612-789309.html)
- 日刊スポーツ把香港本地投票描述為回應粉絲希望體驗選舉氣氛的請求，並稱香港AKB48官方店售出的「Everyday、カチューシャ」附有特別投票權。報道給總數1,045票，但沒有交代每張唱片投幾票、年齡／會員資格、唱片售價、可投名額、門市地址或庫存。官方頁面列出的40個名次票數合計為1,013，與日刊スポーツ所報1,045相差32票；來源沒有解釋差額，不推作廢票、漏票或特定候選人的票。

## 玩家故事切入點（創作，不是史實）

香港路線可成為角色本地接觸AKB的具體例子，但仍由當時住址、年齡、家庭與資訊網絡決定是否觸發。以一位1995年香港出生、2011年仍讀中學的虛構角色為例：

1. 她／他在校內聽同學談日本開票，發現附近有MCL中繼公告。週四17:00的時段與課後交通、家庭安排、餘錢及實際票務都會影響是否嘗試購票；HK$280只是當時報道中的暫定價，遊戲不能寫成固定實付價。
2. 角色也可從香港官方店知道本地另有特別投票權。若有意願、資源與可用資訊，可以考慮買碟並投本地票；未購買／未投票不扣粉絲度，而票數不會改變日本的前田敦子／大島優子排名。
3. 住得遠、要補習、打工、照顧家人、未能外出或家中預算不允許時，角色可不去影院，之後看報道或朋友整理。多年後才發現香港本地投票曾與日本主選舉平行，也是可延後觸發的記憶；補看不改寫成當年在場。
4. 角色當時可以不是AKB粉絲、只喜歡一兩首歌、對選舉無感，或完全沒收到消息。可選擇了解日本主選／香港票選的差別、略過或把心力放在學業／其他興趣；沒有一條路必須消費、投票或宣稱代表香港粉絲整體。

以上只列研究用情境候選。它不把用戶的個人經歷擴成香港普遍情形，亦不推定任何成員私下認識玩家、喜歡玩家或會個別回應。若缺少本地官方店準確地址、最終票價、投票資格和場次完成證據，這些欄位繼續標作unknown；所有選項仍未進入runtime或實玩驗收。

## 入庫與計數

- 新增S576–S579、C566–C569與一個2011-06-10香港本地投票群體事件；日本6月9日開票event只增加兩條影院中繼主張。
- 團體事件從462增至463；成員事件候選仍1492、人年仍412。沒有把官方排名逐名拆成40項個人名場面，也沒有新增成員／候選身份。
- H103為研究驗收matrix的新列，仍是runtime gap；沒有修改0.11凍結runtime、存檔或舊版replay。
`;
writeFileSync(resolve(root, 'docs/research/akb-2011-hong-kong-election-cinema-h103.md'), `${report}\n`, 'utf8');

console.log(JSON.stringify({ batch: 'H103', sources_added: sources.length, claims_added: claims.length, group_events_added: 1, existing_main_event_updated: 1, member_event_candidates_added: 0, group_event_count: finalEvents.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap }, null, 2));

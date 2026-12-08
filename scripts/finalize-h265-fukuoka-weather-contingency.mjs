import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json',
  memberEvents: base + '/member-events.json', coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2006-fukuoka-weather-cancellation-handshake-h265.md',
};
const ids = {
  contingency: 'AKB15-S1286', dayOf: 'AKB15-S1287', witness: 'AKB15-S1288',
  contingencyClaim: 'AKB15-C1290', dayOfClaim: 'AKB15-C1291', witnessClaim: 'AKB15-C1292',
  event: 'akb-2006-aitakatta-fukuoka-weather-cancelled-live-handshake-only',
};
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = readJson(paths.sources); const claims = readJson(paths.claims); const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents); const coverage = readJson(paths.coverage); const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix); const summary = readJson(paths.summary);
if (sources.some((row) => row.id === ids.contingency) || events.some((row) => row.id === ids.event)) throw new Error('H265 already exists; inspect current state before rerunning.');
if (sources.length !== 1284 || claims.length !== 1289 || events.length !== 1031 || memberEvents.length !== 3827 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2516 || matrix.counts.rows !== 257 || matrix.counts.gap !== 240) throw new Error('H265 expected the H264 checkpoint; current counts differ.');

const backup = resolve(root, 'output/r15/backups/h265-before-apply');
mkdirSync(backup, { recursive: true });
const targets = [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary, paths.report, 'scripts/validate-r15-research.mjs', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
for (const path of targets) if (existsSync(resolve(root, path))) copyFileSync(resolve(root, path), resolve(backup, path.replaceAll('/', '__')));

sources.push(
  {
    id: ids.contingency, title: 'AKB48 Official Blog「福岡イベント雨天対応について」',
    url: 'https://ameblo.jp/akihabara48/entry-10020361313.html', published_at: '2006-11-22',
    publication_date_status: 'The post text says the notice is current as of 11/22 and the event is tomorrow; no exact posting time is displayed.',
    retrieved_at: '2026-11-06', source_level: 'A_official_event_contingency_notice_directly_opened',
    observed_via: 'Directly opened the official post. It says the Fukuoka Canal City Hakata purchase event was scheduled for 11/23 and could be cancelled in adverse weather; a decision was to be posted around 14:00 on the event day. If the live event were cancelled, handshake-only access for event-ticket holders was planned at another Canal City venue from 16:30. This is a contingency plan, not the final arrangement or proof of execution.',
    content_sensitivity: 'Public event schedule and weather contingency; no private member interaction inferred.',
    rights_status: 'Metadata_and_limited_factual_paraphrase_only', claims: [ids.contingencyClaim],
    retrieval_status: 'official_pre_event_contingency_directly_opened; conditional_plan_only',
  },
  {
    id: ids.dayOf, title: 'AKB48 Official Blog「福岡イベントについてのお知らせ。」',
    url: 'https://ameblo.jp/akihabara48/entry-10020400054.html', published_at: '2006-11-23',
    publication_date_status: 'The post text says the notice concerns the event scheduled for the current day, 11/23; exact posting time is not displayed.',
    retrieved_at: '2026-11-06', source_level: 'A_official_same_day_event_update_directly_opened',
    observed_via: 'Directly opened the official same-day post. It states that the planned purchase event at Canal City Hakata was cancelled because of adverse weather, but the handshake for event-ticket holders would take place at the original Canal City Hakata Sun Plaza Stage from 16:00. This supersedes the previous day’s contingency for a different venue at 16:30; the notice is not a headcount or complete attendee record.',
    content_sensitivity: 'Public operational update and access conditions.',
    rights_status: 'Metadata_and_limited_factual_paraphrase_only', claims: [ids.dayOfClaim],
    retrieval_status: 'official_same_day_update_directly_opened; planned_handshake_confirmed_in_notice',
  },
  {
    id: ids.witness, title: 'mfluderの日記「AKB48『会いたかった』発売記念イベント @ キャナルシティ博多」',
    url: 'https://mfluder.hatenablog.com/entry/20061123/p2', published_at: '2006-11-23',
    publication_date_status: 'The directly opened post is dated 2006-11-23; no reliable exact posting time is shown.',
    retrieved_at: '2026-11-06', source_level: 'C_contemporary_personal_attendee_testimony_directly_opened',
    observed_via: 'Directly opened a same-day personal diary. The author says they learned while on a highway bus that the live stage was cancelled, reached the venue around 15:40 after traffic delay, saw the group enter around 16:05, participated in the handshake, and says it ended after 17:00. These are one attendee’s reported route, timing and opinion; no total attendance, complete member list or general fan reaction is inferred.',
    content_sensitivity: 'Public first-person event testimony; attribute route, timing and evaluations to the author.',
    rights_status: 'Metadata_and_limited_paraphrase_only_no_diary_text_mirrored', claims: [ids.witnessClaim],
    retrieval_status: 'same_day_personal_attendee_account_directly_opened; single_witness_scope',
  },
);

claims.push(
  {
    id: ids.contingencyClaim,
    claim: 'AKB48官方於2006-11-22發布福岡活動雨天應變通知：11月23日キャナルシティ博多原定舉行購買者活動，若遇荒天可能取消，預計當日約14:00公布判斷；如取消舞台活動，持活動參加券者仍預定於キャナルシティ博多內另一會場參加16:30握手會。這是有條件的前一日方案，不是當日最終安排。',
    source_ids: [ids.contingency], event_date: '2006-11-23', known_since: '2006-11-22', valid_from: '2006-11-22', valid_to: '2006-11-23',
    date_precision: 'Event day is stated as 11/23; the post text identifies its notice date as 11/22 but gives no publication time.',
    verification_status: 'official_pre_event_contingency_plan_directly_opened',
    claim_type: '2006_FUKUOKA_WEATHER_CONTINGENCY_FOR_REGIONAL_LIVE', module: 'REGIONAL_EVENT_ACCESS_AND_WEATHER_BRANCH',
    sensitivity: 'normal', content_sensitivity: 'Public event access and contingency facts.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep conditional prior-day plan separate from the same-day update; do not assume a particular fan received the notice.',
  },
  {
    id: ids.dayOfClaim,
    claim: 'AKB48官方於2006-11-23當日公告，キャナルシティ博多的購買者活動因荒天取消；持活動參加券者的握手會仍安排於原定サンプラザステージ16:00舉行。這更新並取代前一日所述「另一會場16:30」的應變方案；公告說明的是當日安排，並非人數或完整出席名單。',
    source_ids: [ids.dayOf], event_date: '2006-11-23', known_since: '2006-11-23', valid_from: '2006-11-23', valid_to: '2006-11-23',
    date_precision: 'Same-day official notice explicitly says the update concerns 11/23; exact publication time is not displayed.',
    verification_status: 'official_same_day_weather_cancellation_and_updated_handshake_plan_directly_opened',
    claim_type: '2006_FUKUOKA_LIVE_CANCELLED_HANDSHAKE_RETAINED', module: 'REGIONAL_EVENT_ACCESS_AND_WEATHER_BRANCH',
    sensitivity: 'normal', content_sensitivity: 'Public event outcome and access conditions.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'The same-day notice states the handshake was to proceed; pair it with one attendee report for a witnessed instance, not a population count.',
  },
  {
    id: ids.witnessClaim,
    claim: '一名2006-11-23現場觀眾在當日日記表示，自己乘高速巴士途中得知live取消，因交通擠塞約15:40到場，約16:05看見成員進入，並參加了握手會；作者稱活動於17:00後才結束。路線、時間及場地觀感均只屬該作者的個人見證，不代表完整成員名單、總人數或一般粉絲體驗。',
    source_ids: [ids.witness], event_date: '2006-11-23', known_since: '2006-11-23', valid_from: '2006-11-23', valid_to: '2006-11-23',
    date_precision: 'Same-day diary entry; reported arrival and end times are the author’s recollection, not independently timed measurements.',
    verification_status: 'single_contemporary_attendee_witness_directly_opened_and_consistent_with_official_same_day_update',
    claim_type: '2006_FUKUOKA_WEATHER_EVENT_SINGLE_ATTENDEE_ROUTE', module: 'FAN_ACCESS_AND_PERSONAL_EVENT_MEMORY',
    sensitivity: 'normal', content_sensitivity: 'Public personal testimony; opinions are attributed and not generalized.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not convert subjective crowd evaluation into an objective safety finding or collective fan reaction.',
  },
);

const event = {
  generation: null, member_ids: [], member_names_ja: [], id: ids.event, event_date: '2006-11-23', known_since: '2006-11-22',
  kind: 'official_weather_cancelled_regional_live_with_handshake_only',
  source_ids: [ids.contingency, ids.dayOf, ids.witness], claim_ids: [ids.contingencyClaim, ids.dayOfClaim, ids.witnessClaim],
  verification_status: 'The official pre-event contingency and same-day update are both directly opened. The live activity was officially cancelled for adverse weather; handshake-only access was scheduled at the original stage for 16:00. One same-day attendee account reports taking part. No full roster or attendance denominator is available.',
  actual_attendance: 'One same-day witness reports reaching the venue at about 15:40, seeing members enter about 16:05 and participating in a handshake that continued past 17:00. This is one person’s account, not a headcount.',
  scope_note: 'Keep the 11/22 alternative-venue 16:30 contingency separate from the 11/23 official 16:00 original-stage update. Only event-ticket holders were named as handshake participants in the official notice. No live performance occurred according to the official same-day cancellation notice. The witness’s travel delay and evaluation are personal. Member roster, total turnout, ticket stock, refund terms and player access remain unknown.',
  status_timeline: [
    { date: '2006-11-22', status: 'conditional_contingency', detail: 'If adverse weather cancelled the live event, handshake-only was planned for ticket holders at another Canal City venue from 16:30; decision expected around 14:00 next day.', source_ids: [ids.contingency] },
    { date: '2006-11-23', status: 'live_cancelled_handshake_scheduled', detail: 'Official same-day update cancels the purchase event because of adverse weather and moves handshake-only access to the original Sun Plaza Stage at 16:00; one witness reports participating.', source_ids: [ids.dayOf, ids.witness] },
  ],
  related_event_ids: ['akb-2006-aitakatta-sapporo-promotion-announced'],
  playability: 'research_only; a fictional player might learn of the weather change before travel, receive it while already en route, use the ticketed handshake-only option, skip or remain home. Work shifts, transport, budget, weather tolerance and whether the player hears the update can change the route. No compensation, refund, guaranteed access, attendance count, player choice or runtime branch is implemented.',
};
events.push(event);

const archive = sources.find((row) => row.id === 'AKB15-S1283');
if (archive) {
  archive.observed_via += ' The same directly opened archive also lists the official 11/22 and 11/23 Fukuoka weather-notice titles; those individual notices were opened separately for this batch.';
  archive.retrieval_status += '; Fukuoka notice titles directly visible in month archive; individual notices directly opened';
}

matrix.rows.push({
  id: 'H265', subject: '2006年福岡《会いたかった》活動：荒天取消live、保留握手會與應變時間改動',
  year_range: '2006-11-22 contingency; 2006-11-23 same-day update and attendee report',
  claim_ids: [ids.contingencyClaim, ids.dayOfClaim, ids.witnessClaim], claim_source: paths.claims,
  research_status: 'Both official AKB48 Blog notices were directly opened. The 11/22 post set a conditional alternate-venue 16:30 handshake plan if the live was cancelled; the 11/23 post states the purchase event was cancelled for adverse weather and handshake-only was to proceed at the original Sun Plaza Stage from 16:00. One same-day personal diary reports travel delay and taking part. Full roster, turnout and other fans’ routes remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve the sequence and exact distinction: prior-day conditional alternate venue at 16:30; same-day official live cancellation and handshake at the original stage at 16:00. Restrict official access wording to holders of event tickets. Attribute arrival, witnessed entry, end time and opinions to one diary author. Do not infer a full member roster, attendance total, ticket availability, refund, general safety or universal fan reaction. A player may miss, skip, travel, turn back or attend only if their fictional conditions permit; all such player scenes remain unimplemented.',
  evidence: [paths.sources + '#' + ids.contingency, paths.sources + '#' + ids.dayOf, paths.sources + '#' + ids.witness, paths.claims + '#' + ids.contingencyClaim, paths.claims + '#' + ids.dayOfClaim, paths.claims + '#' + ids.witnessClaim, paths.events + '#' + ids.event, paths.report],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds three sources, three claims and one group-only event; zero member-topic candidates, person-years or date facts. Weather and work/transport choices remain research-only.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

const report = [
  '# H265 — 2006年福岡《会いたかった》活動遇雨：演出取消、握手安排保留', '',
  '## 查證結果', '',
  'AKB48 Official Blog於2006年11月22日發布雨天應變通知：11月23日キャナルシティ博多的購買者活動可能因荒天取消，預計活動當日約14:00公布決定；若live取消，持活動參加券者仍可到商場另一會場，參加預定16:30開始的握手會。這是一份條件式前案。', '',
  '11月23日官方再發當日更新：購買者活動因荒天取消；握手會仍安排在原定キャナルシティ博多サンプラザステージ，時間改回16:00。它取代前一日所列的「另一會場、16:30」方案。公告只界定持活動券者的安排，沒有出席人數、成員名單或退款說明。', '',
  '一名同日觀眾的日記補上個人路線：作者稱自己在高速巴士上得知舞台取消，因交通擠塞約15:40到場，約16:05看見成員進場並參與握手；作者記錄活動在17:00後結束。這些時間及觀感都只屬一位作者的見證，不能當成全體觀眾情況。成員只以姓氏稱呼，沒有可靠全名名單，因此本批不建立個人成員候選。', '',
  '這個案例提供一個與「成功到場看live」相反、但仍有後續選項的粉絲路線：行前留意公告、路上收到取消消息、仍為握手會繼續前往、或因演出取消而放棄。地方交通、工作／課堂時段、可否請假、持券資格、訊息送達時間和個人對握手形式的興趣，可以改變玩家分支。上述全屬遊戲設計草稿；不假設退費、補償、一定入場、一定參加，亦未接入runtime。', '',
  '## 索引與驗收', '',
  '- 新增S1286–S1288／C1290–C1292／1個group-only活動；沒有新增成員候選、人年或日期事實。',
  '- 累計1,287來源／1,292主張／1,032團體事件／3,827成員候選／977個已核人年／2,516筆日期事實；完整名冊與人年分母仍unknown。',
  '- History matrix 258列／257檢查／241 gap／16 partial／1 reference／0 full；research validator預期267項檢查。H265為research-only；0.11、runtime、存檔及replay未改。', '',
  '## 來源', '',
  '- [AKB48 Official Blog「福岡イベント雨天対応について」](https://ameblo.jp/akihabara48/entry-10020361313.html)：2006-11-22條件式雨天應變方案；另一會場16:30安排只在live取消時生效。',
  '- [AKB48 Official Blog「福岡イベントについてのお知らせ。」](https://ameblo.jp/akihabara48/entry-10020400054.html)：2006-11-23當日公告，確認live因荒天取消、握手會改在原舞台16:00舉行。',
  '- [mfluderの日記「AKB48『会いたかった』発売記念イベント @ キャナルシティ博多」](https://mfluder.hatenablog.com/entry/20061123/p2)：同日一位參加者的交通、到場及握手見證，不代表完整名單或整體觀眾。',
  '- [AKB48 Official Blog 2006年11月月別アーカイブ](https://ameblo.jp/akihabara48/archive-200611.html)：確認雨天通知與當日更新均列在該月檔；細節以各自直讀文章為準。',
].join('\n') + '\n';
writeFileSync(resolve(root, paths.report), report, 'utf8');

const insertBefore = (path, startsWith, lines) => {
  const file = resolve(root, path); const text = readFileSync(file, 'utf8'); const arr = text.replace(/\r\n/g, '\n').split('\n');
  const idx = arr.findIndex((line) => line.startsWith(startsWith)); if (idx < 0) throw new Error('Could not locate insertion point ' + startsWith + ' in ' + path);
  arr.splice(idx, 0, ...lines); writeFileSync(file, arr.join('\n'), 'utf8');
};
const replaceFirst = (path, startsWith, replacement) => {
  const file = resolve(root, path); const text = readFileSync(file, 'utf8'); const arr = text.replace(/\r\n/g, '\n').split('\n');
  const idx = arr.findIndex((line) => line.startsWith(startsWith)); if (idx < 0) throw new Error('Could not locate replacement line ' + startsWith + ' in ' + path);
  arr[idx] = replacement; writeFileSync(file, arr.join('\n'), 'utf8');
};

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.matrix, matrix);
const h265 = '- [x] H265（2026-11-06）：AKB48官方11月22日雨天通知列出荒天取消條件與「另一會場16:30握手」備案；11月23日官方當日更新改為live取消、原サンプラザステージ16:00只辦握手。一位同期觀眾日記補充其巴士延誤、到場及握手見聞，未提供完整成員名單或總人數。新增3來源／3主張／1團體事件／0成員題材／0人年／0日期事實。總數1,287／1,292／1,032／3,827／977／2,516；矩陣258／257／241；research validator 267/267 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H265研究稿](docs/research/akb-2006-fukuoka-weather-cancellation-handshake-h265.md)。';
insertBefore('PROGRESS.md', '- [x] H264（', [h265]);
insertBefore('TASKS.md', '- [x] H264（', [h265]);
insertBefore('DEBUG_HANDOFF.md', '- [x] H264（', [h265]);
insertBefore('SOURCE_INVENTORY.md', '### 第一回ゴングショー', [
  '### 福岡《会いたかった》活動遇雨：演出取消、握手安排保留（H265；S1286–S1288／C1290–C1292）', '',
  '- 官方11月22日雨天備案與11月23日當日更新分開保存：前案是另一會場16:30握手；最終公告為live取消，原サンプラザステージ16:00只辦握手。一位同期觀眾日記支持其個人到場與握手經歷，不作總人數／普遍反應。',
  '- 新增3來源／3主張／1個group-only事件；0成員候選／人年／日期事實。完整名單與出席分母unknown；見[H265研究稿](docs/research/akb-2006-fukuoka-weather-cancellation-handshake-h265.md)。', '',
]);
replaceFirst('SOURCE_INVENTORY.md', '最新總數：', '最新總數：1,287來源、1,292主張、1,032團體事件、3,827成員事件候選；49列cohort索引、977個已核人年、日期事實2,516，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 258列（257檢查／16局部／241缺口／1參考／0完整）；research-only不等於遊戲可玩。');
replaceFirst('README.md', '> 研究狀態（2026-11-06）', '> 研究狀態（2026-11-06）：R15累積1,287來源、1,292主張、1,032團體事件、3,827成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,516筆日期事實。完整名冊及人年分母仍unknown。H239–H265續查2005–2006早期活動、地域接觸、網絡、媒體與粉絲活動入口；H265記錄福岡場因荒天取消live而保留握手的事件分支。History matrix 258列（257檢查／241缺口／16局部／1參考／0完整）；指定研究validator 267/267 PASS（研究資料與0.11凍結檢查）。H244–H265均research-only，runtime／存檔／replay／0.11未改。');
replaceFirst('README.md', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H265續查早期活動、生活地域、媒體入口及參加成本；H265把官方前一日天氣備案、當日live取消／握手時間更新及單一觀眾到場見證分層記錄。現有1,287來源、1,292主張、1,032團體事件、3,827成員候選、977已核人年、日期事實2,516；完整分母unknown。History matrix 258列（257檢查／241缺口／16局部／1參考／0完整）；H265指定研究validator 267/267 PASS。H233–H265仍research-only，runtime／存檔／replay／0.11未改。詳見[H265研究稿](docs/research/akb-2006-fukuoka-weather-cancellation-handshake-h265.md)、[當前交接](CODEX_HANDOFF.md)。');
replaceFirst('CODEX_HANDOFF.md', '- **最新批次：H264。**', '- **最新批次：H265。**官方雨天通知、當日更新及同期觀眾日記分層保存：前一日備案「另一會場16:30」、當日live取消及原舞台16:00握手；單一觀眾報告其個人行程與參加。新增3來源／3主張／1 group-only事件／0成員題材／0人年／0日期事實。總數1287／1292／1032／3827／977／2516；矩陣258／257／241；指定研究validator 267/267 PASS。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-fukuoka-weather-cancellation-handshake-h265.md.');
replaceFirst('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,287來源、1,292主張、1,032團體事件、3,827成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,516筆日期事實；完整名冊與人年分母unknown.');
replaceFirst('CODEX_HANDOFF.md', '- **下一步**：', '- **下一步**：延續2006年秋冬史料，先查同一《会いたかった》宣傳期其他地域場次、官方演後確認與同時代個人記憶；分清安排／完成、現場見證與玩家可及性。沒有名單或獨立成員事件時維持group-only，不為達目標硬湊。');
replaceFirst('DEBUG_HANDOFF.md', '- H264目前總數', '- H265目前總數1,287／1,292／1,032／3,827／977；日期事實2,516，完整分母unknown；矩陣258列／257檢查／241缺口／16局部／1參考／0完整。指定研究validator 267/267 PASS；runtime未改.');
replaceFirst('PROGRESS.md', '- 目前來源累計', '- 目前來源累計1,287、主張1,292；群體事件1,032、成員候選3,827、已核人年977；日期事實2,516。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H265指定研究validator 267/267 PASS。');
replaceFirst('PROGRESS.md', '- **史料庫**：', '- **史料庫**：1,287來源／1,292主張／1,032團體事件／3,827成員事件候選。這些是來源支持的研究記錄，不是同數量的可玩互動；全期事件母數unknown。');
replaceFirst('PROGRESS.md', '- **可玩性**：R15摘要列', '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、241個缺口。H260–H265新增史料／入口研究，沒有接入runtime、觸發條件、選項、成本或存檔。');
const progressPath = resolve(root, 'PROGRESS.md');
const progress = readFileSync(progressPath, 'utf8').replace(/\r\n/g, '\n').split('\n');
const start = progress.findIndex((line) => line === '## Latest working batch'); const end = progress.findIndex((line, index) => index > start && line === '## Session handoff template');
if (start < 0 || end < 0) throw new Error('Could not locate progress latest-batch section.');
progress.splice(start, end - start, '## Latest working batch', '',
  '- Batch: H265 — 2006年福岡《会いたかった》活動遇雨，live取消但握手安排保留。',
  '- 已核實：官方11/22前案為條件式「另一會場16:30」；官方11/23當日公告為live因荒天取消、原舞台16:00握手；同期一位觀眾報告個人交通延誤及參與握手。',
  '- 索引：新增3來源／3主張／1 group-only事件；0成員候選／人年／日期事實。總數1,287／1,292／1,032／3,827／977／2,516，完整分母unknown。',
  '- 驗收：矩陣258列／257檢查／241缺口／16局部／1參考／0完整；指定R15 research validator 267/267 PASS。',
  '- 缺漏：完整出席成員名單、總人數、券數及退款／補償規則、其他粉絲路徑與玩家實際接觸unknown。這批為research-only。',
  '- Runtime/save/replay/0.11：不變。', '',
);
writeFileSync(progressPath, progress.join('\n'), 'utf8');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null; summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest = 'H265 adds a documented 2006 Fukuoka weather branch: the official prior-day contingency proposed handshake-only at another venue at 16:30 if the live was cancelled; the same-day official update cancelled the live and scheduled handshake-only at the original stage at 16:00. One contemporary attendee reports a personal trip and attendance. Adds 3 sources, 3 claims and 1 group-only event; no member candidates, person-years or date facts. Research-only; runtime/save/replay/frozen 0.11 unchanged.';
summary.latest_batch = summary.latest; summary.research_validation_passed = null; summary.research_validation_failed = null;
Object.assign(summary.implementation, { source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length, early_member_event_candidates: memberEvents.length, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap, member_years_verified: coverage.counts.known_verified_member_year_records });
Object.assign(summary.member_year_coverage, { known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null, latest_batch_member_event_rows: 0, latest_batch_new_member_years: 0, latest_batch_sources_added: 3, latest_batch_claims_added: 3, latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 0, latest_batch_completed_member_topics: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [] });
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 3; summary.latest_batch_group_events_added = 1; summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years = 0;
writeJson(paths.summary, summary);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
if (validator.includes("check('H265 keeps the weather contingency and final handshake plan distinct'")) throw new Error('H265 validator check already exists.');
const marker = "check('H264 preserves the official-index, witness and regional-schedule boundaries', () => {";
const at = validator.indexOf(marker); if (at < 0) throw new Error('Could not locate H264 validator insertion marker.');
const block = [
  "check('H265 keeps the weather contingency and final handshake plan distinct', () => {",
  "  const contingency = sources.find((row) => row.id === 'AKB15-S1286');",
  "  const dayOf = sources.find((row) => row.id === 'AKB15-S1287');",
  "  const witness = sources.find((row) => row.id === 'AKB15-S1288');",
  "  const before = claims.find((row) => row.id === 'AKB15-C1290');",
  "  const final = claims.find((row) => row.id === 'AKB15-C1291');",
  "  const attendee = claims.find((row) => row.id === 'AKB15-C1292');",
  "  const event = groupEvents.find((row) => row.id === 'akb-2006-aitakatta-fukuoka-weather-cancelled-live-handshake-only');",
  "  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H265');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-fukuoka-weather-cancellation-handshake-h265.md'), 'utf8');",
  "  requireValue(contingency?.retrieval_status.includes('contingency') && dayOf?.retrieval_status.includes('same_day') && before?.claim.includes('16:30') && final?.claim.includes('16:00'), 'H265 must preserve the prior conditional plan and same-day updated arrangement separately');",
  "  requireValue(final?.claim.includes('取消') && final.claim.includes('原定サンプラザステージ') && final.source_ids.join('|') === 'AKB15-S1287', 'H265 must source the weather cancellation and original-stage handshake from the official day-of notice');",
  "  requireValue(witness?.source_level.includes('attendee_testimony') && attendee?.claim.includes('一名') && attendee?.source_ids.join('|') === 'AKB15-S1288' && attendee.claim.includes('不代表完整成員名單'), 'H265 must scope arrival and attendance to a single witness');",
  "  requireValue(event?.member_ids.length === 0 && event?.actual_attendance.includes('One same-day witness') && event?.playability.startsWith('research_only') && !memberEvents.some((row) => row.related_event_id === event.id), 'H265 must remain group-only without invented member rows');",
  "  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && report.includes('未接入runtime'), 'H265 must remain a research-only runtime gap');",
  "  requireValue(sources.length === 1287 && claims.length === 1292 && groupEvents.length === 1032 && memberEvents.length === 3827 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2516 && historyMatrix.counts.rows === 258 && historyMatrix.counts.checks === 257 && historyMatrix.counts.gap === 241, 'H265 totals must add one research event without changing member-year or date denominators');",
  '});', '',
].join('\n');
validator = validator.slice(0, at) + block + validator.slice(at);
writeFileSync(validatorPath, validator, 'utf8');

const sync = spawnSync(process.execPath, [resolve(root, 'scripts/sync-r15-live-validator-assertions.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(sync.stdout || ''); process.stderr.write(sync.stderr || ''); if (sync.status !== 0) throw new Error('Validator aggregate synchronization failed.');
const validation = spawnSync(process.execPath, [validatorPath], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 20 * 1024 * 1024 });
process.stderr.write(validation.stderr || '');
if (validation.stdout) {
  const result = JSON.parse(validation.stdout);
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: result.failed === 0 ? 'PASS' : 'FAIL', passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json' };
  summary.research_validation_passed = result.passed; summary.research_validation_failed = result.failed; writeJson(paths.summary, summary);
  console.log(JSON.stringify({ batch: 'H265 finalized', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_years_added: 0, date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, validation: result.passed + '/' + (result.passed + result.failed), failures: result.checks.filter((row) => row.status === 'FAIL') }, null, 2));
}
if (validation.status !== 0) throw new Error('R15 research validator failed; inspect output/r15/research-validation.json.');

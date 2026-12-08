import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const snapshot = 'output/recovery/pre-h231-2026-11-03';
const files = [
  `${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'docs/research/akb-2008-anison-grand-prix-performance-h98.md',
  'docs/research/akb-2005-2008-timeline.md', 'SOURCE_INVENTORY.md',
  'output/r15/research-validation.json', 'output/r15-summary.json',
  'PROGRESS.md', 'TASKS.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
];
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const readJson = (file) => JSON.parse(read(file));
const writeJson = (file, value) => write(file, `${JSON.stringify(value, null, 2)}\n`);
const check = (ok, message) => { if (!ok) throw new Error(message); };

const sources = readJson(`${base}/sources.json`);
const claims = readJson(`${base}/claims.json`);
const events = readJson(`${base}/events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
check(sources.length === 1227 && claims.length === 1224 && events.length === 993, 'H231 requires the clean H230 corpus.');
check(matrix.rows.length === 231 && matrix.counts.checks === 230 && matrix.counts.gap === 214, 'H231 requires the H230 matrix baseline.');
check(!sources.some((row) => ['AKB15-S1229', 'AKB15-S1230', 'AKB15-S1231'].includes(row.id)), 'H231 source IDs already exist.');
check(!claims.some((row) => ['AKB15-C1225', 'AKB15-C1226', 'AKB15-C1227'].includes(row.id)), 'H231 claim IDs already exist.');
check(!events.some((row) => row.id === 'akb-2009-anison-grand-prix-expanded-special-month-index-listing'), 'H231 event already exists.');
check(!matrix.rows.some((row) => row.id === 'H231'), 'H231 matrix row already exists.');
check(!resolve(root, snapshot) || !files.some((file) => file.startsWith(snapshot)), 'Invalid H231 snapshot manifest.');
for (const url of [
  'https://ssl.sme.co.jp/artist/himeka/profile/',
  'https://animeanime.jp/article/2008/09/22/3699.html',
  'https://www.mau2.com/list/program/200903',
]) check(!sources.some((row) => row.url === url), `H231 URL already present: ${url}`);

const snapshotPath = resolve(root, snapshot);
mkdirSync(snapshotPath, { recursive: true });
for (const file of files) {
  const target = resolve(snapshotPath, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}

const addedSources = [
  {
    id: 'AKB15-S1229',
    title: 'Sony Music官方：HIMEKA個人簡介與第2回全日本アニソングランプリ勝出紀錄',
    url: 'https://ssl.sme.co.jp/artist/himeka/profile/',
    published_at: null,
    publication_date_status: 'The current Sony Music artist profile does not display its publication or update date.',
    retrieved_at: '2026-11-03',
    source_level: 'A_primary_artist_biography',
    observed_via: 'Directly opened the official Sony Music artist profile. It identifies HIMEKA as a Quebec native, says she entered the second All-Japan Anison Grand Prix after coming to Japan in March 2008, and records that she finished first among 3,186 competitors. The profile is retrospective and does not establish when a particular player could have learned these biographical details.',
    content_sensitivity: 'Public career biography; limited paraphrase only.',
    rights_status: 'Metadata and limited paraphrase only; no profile image or music mirrored.',
    claims: ['AKB15-C1225'],
  },
  {
    id: 'AKB15-S1230',
    title: 'アニメ！アニメ！同期賽後報道：第2回全日本アニソングランプリ得主、J:COM及Animax節目安排',
    url: 'https://animeanime.jp/article/2008/09/22/3699.html',
    published_at: '2008-09-22T21:30:00+09:00',
    publication_date_status: 'The article displays 2008-09-22 21:30 JST.',
    retrieved_at: '2026-11-03',
    source_level: 'B_contemporaneous_post_event_media_report_directly_accessed',
    observed_via: 'Directly read the contemporaneous report. It says the Sep. 21 JCB Hall final was won by Canadian-born Tokyo resident カトリーヌ・セント・オンジュ from 3,186 applications, with 10 groups/11 finalists. It says the final and regional qualifiers would be carried on J:COM community channels and free J:COM On Demand; it supplies no region-by-region service map, exact dates, or completion record. It also prints an Animax slot as “11月16日の21時から11時まで”; the end notation is ambiguous and remains verbatim/unresolved, not normalized to 23:00. These are schedules/plans, not verified transmission or player access.',
    content_sensitivity: 'Public competition and programme information; paraphrase only.',
    rights_status: 'Metadata and limited paraphrase only; no article image or programme footage mirrored.',
    claims: ['AKB15-C1225', 'AKB15-C1226'],
  },
  {
    id: 'AKB15-S1231',
    title: 'アニメ視聴記録：2009年3月アニマックス番組索引中的第2回全日本アニソングランプリ4小時特番條目',
    url: 'https://www.mau2.com/list/program/200903',
    published_at: null,
    publication_date_status: 'The page indexes March 2009 programmes but does not display the index page publication/update date.',
    retrieved_at: '2026-11-03',
    source_level: 'D_aggregated_monthly_programme_index',
    observed_via: 'Directly opened the monthly page and its Animax section. It lists “地方大会から決勝大会まで全部見せます！ 第2回全日本アニソングランプリ4時間拡大スペシャル” under March 2009 and links to a former Animax schedule page. The linked page returned a cache miss when opened. The index does not give a day, time, actual as-run status, programme contents, or whether AKB48 footage was included; this is a discovery/index fact only.',
    content_sensitivity: 'Public programme-index metadata only.',
    rights_status: 'Metadata and limited paraphrase only; no programme content mirrored.',
    claims: ['AKB15-C1227'],
  },
];

const addedClaims = [
  {
    id: 'AKB15-C1225',
    claim: 'アニメ！アニメ！於2008-09-22報道，カトリーヌ・セント・オンジュ在前一日於JCBホール舉行的第2回全日本アニソングランプリ決賽勝出；同期報道列3,186份應募、10組11名決賽者。Sony Music官方人物簡介把該冠軍與歌手HIMEKA相連，並重列3,186名參賽者。這是賽事及得主資料，不代表AKB48成員題材、當年玩家必然知情或社會普遍關注。',
    source_ids: ['AKB15-S1229', 'AKB15-S1230'],
    event_date: '2008-09-21',
    known_since: '2008-09-22',
    date_precision: 'The contemporaneous report is dated 2008-09-22 21:30 JST and reports the prior day’s final; the official artist profile has no visible publication date.',
    verification_status: 'contemporaneous_post_event_report_cross_checked_with_official_artist_biography',
    claim_type: 'ANISON_GRAND_PRIX_WINNER_AND_APPLICANT_COUNT',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep the winner, entrant count and competition outcome separate from AKB48’s guest performance. HIMEKA is not an AKB48 member and no AKB member topic is created from the result.',
  },
  {
    id: 'AKB15-C1226',
    claim: 'アニメ！アニメ！於2008-09-22表示，第2回賽事決賽及各地預選將由J:COM社區頻道播出，並可透過J:COMオンデマンド免費觀看。報道未列各地服務覆蓋、確切播放日／時段、服務期限或實際播出／配信完成證據；這是當時媒體所述的預定接觸路徑，不證明特定玩家可接收或看過，也不保證內容包括AKB48的完整演出。',
    source_ids: ['AKB15-S1230'],
    event_date: '2008-09-22',
    known_since: '2008-09-22',
    date_precision: 'The announcement is reported in an article published 2008-09-22 21:30 JST; programme dates and regional availability are not specified.',
    verification_status: 'contemporaneous_media_report_of_planned_jcom_channels_and_free_vod; transmission_unverified',
    claim_type: 'JCOM_COMMUNITY_CHANNEL_AND_FREE_VOD_PLAN',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Use only as a conditional historical media route. Require the player’s locality, service, schedule awareness and actual choice; do not infer access, availability or viewing.',
  },
  {
    id: 'AKB15-C1227',
    claim: '《アニメ視聴記録》的2009年3月アニマックス月索引列出「地方大会から決勝大会まで全部見せます！ 第2回全日本アニソングランプリ4時間拡大スペシャル」。頁面沒有日／時或實際播出紀錄；其舊アニマックス節目頁連結目前無法讀取。條目可證明該月索引列有此節目名稱，不能裁定它是延期、重播或另一版本，亦不能證明AKB48片段在其中播出或任何玩家看過。',
    source_ids: ['AKB15-S1231'],
    event_date: '2009-03',
    known_since: null,
    date_precision: 'The source is a monthly March 2009 programme index without a displayed page publication date; no day/time or as-run log is available.',
    verification_status: 'verified_third_party_monthly_title_index_only; exact_schedule_and_transmission_unknown',
    claim_type: 'ANIMAX_EXPANDED_SPECIAL_MONTHLY_INDEX_ENTRY',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Retain as a discovery lead and source-attributed index entry only. Do not trigger a dated event or infer the programme contents.',
  },
];

sources.push(...addedSources);
claims.push(...addedClaims);

const performanceId = 'akb-2008-anison-grand-prix-live-and-dai-goe-diamond-first-unveiling';
const performance = events.find((row) => row.id === performanceId);
check(performance, `Existing event not found: ${performanceId}`);
performance.source_ids = [...new Set([...performance.source_ids, 'AKB15-S1229', 'AKB15-S1230'])];
performance.claim_ids = [...new Set([...performance.claim_ids, 'AKB15-C1225', 'AKB15-C1226'])];
performance.verification_status += '; contemporaneous follow-up reports the contest winner and planned J:COM community-channel/free-VOD route; no additional AKB48 performers or member reactions are established.';
performance.scope_note += ' The separately sourced contest outcome names its winner but adds no AKB48 member. J:COM regional/VOD and Animax are only reported/planned distribution routes; neither route proves a specific region’s actual transmission, AKB clip inclusion, player access, or viewing.';
performance.related_event_ids = [...new Set([...(performance.related_event_ids ?? []), 'akb-2009-anison-grand-prix-expanded-special-month-index-listing'])];

events.push({
  id: 'akb-2009-anison-grand-prix-expanded-special-month-index-listing',
  generation: null,
  group_relation: 'A third-party Animax monthly index lists a four-hour expanded special for the second All-Japan Anison Grand Prix; its relationship to the Sep. 2008 Animax listing and inclusion of AKB48 footage are not established.',
  member_ids: [],
  member_names_ja: [],
  event_date: '2009-03',
  known_since: null,
  kind: 'third_party_monthly_broadcast_title_listing_only',
  source_ids: ['AKB15-S1231'],
  claim_ids: ['AKB15-C1227'],
  verification_status: 'The monthly page lists the title under Animax March 2009; no exact broadcast date/time, as-run record, or contents were found.',
  actual_attendance: 'Not applicable; a month-level programme index is not transmission or player-viewing evidence.',
  scope_note: 'Do not resolve the November 2008 planned special’s ambiguous time or infer postponement, rerun, version identity, regional carriage, programme contents, AKB48 performance inclusion, or player exposure from this listing. No AKB48 member is linked.',
  related_event_ids: [performanceId],
  playability: 'research_only; month-level discovery lead only, with no runtime trigger, exact schedule, access, or viewing verified',
});

matrix.rows.push({
  id: 'H231',
  subject: '2008アニソングランプリ得主、J:COM預定媒體路徑與2009四小時特番月索引',
  year_range: '2008–2009',
  claim_ids: ['AKB15-C1225', 'AKB15-C1226', 'AKB15-C1227'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Directly reviewed a contemporaneous Sep. 22 competition report, the official Sony Music artist profile, and an Animax monthly programme index. The report confirms HIMEKA’s contest win and describes J:COM channel/free-VOD plans; a March 2009 index later lists a four-hour special title, but exact transmission and contents remain unverified.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the contest winner separate from AKB48’s member axis. Treat J:COM community-channel and free-VOD access as a reported plan, not verified transmission, regional carriage, AKB clip inclusion or player viewing. Preserve the Animax article’s ambiguous “21時から11時まで” notation verbatim; do not normalize it. Treat the March 2009 title as a month-index discovery only, not proof of delay, rerun, exact date/time or contents. Do not add an AKB member topic from these media records; runtime/save/replay remain unchanged.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1229',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1230',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1231',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1225',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1226',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1227',
    `data/research/2026-10-25-akb-milestones/events.json#${performanceId}`,
    'data/research/2026-10-25-akb-milestones/events.json#akb-2009-anison-grand-prix-expanded-special-month-index-listing',
    'docs/research/akb-2008-anison-grand-prix-broadcast-routes-h231.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds three sources, three claims and one month-level programme-index event; enriches the existing 2008 contest event. Adds no AKB48 member-event rows, member-years, runtime, save, or replay behavior.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;

writeJson(`${base}/sources.json`, sources);
writeJson(`${base}/claims.json`, claims);
writeJson(`${base}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);

const report = `# H231｜第2回全日本アニソングランプリ：得主、J:COM路徑與後續特番索引

**研究日期：2026-11-03。狀態：研究補充，research-only；沒有改runtime、存檔或舊版replay。** 本批延伸H98既有的AKB48來賓演出紀錄，分開處理賽事得主、當時公告的媒體路徑，以及後來月索引中的節目名稱；不另造AKB成員個人名場面。

## 核實到的事實與來源層級

1. **同期賽後報道（B級）**：[アニメ！アニメ！2008-09-22 21:30 JST](https://animeanime.jp/article/2008/09/22/3699.html)報道前一日於東京JCBホール舉行的第2回全日本アニソングランプリ決賽，由加拿大出身、當時居住東京的カトリーヌ・セント・オンジュ勝出。報道列3,186份應募、10組共11名決賽者。Sony Music的[HIMEKA官方人物頁](https://ssl.sme.co.jp/artist/himeka/profile/)同樣記錄她在3,186名參賽者中勝出，並補充她於2008年3月持working-holiday簽證來日。該頁沒有可見刊載／更新日期，故這段人物背景不能當作2008年玩家必然已知。
2. **J:COM接觸路徑（媒體所述預定）**：同一篇賽後報道稱決賽和各地預選會在J:COM社區頻道播出，並透過J:COMオンデマンド免費配信。報道沒有各地頻道覆蓋、確切日期／時段、免費期限、實際完成播出或實際觀眾證據；也沒有說明AKB48演出片段是否完整納入各版本。
3. **Animax預定時段的原文疑點**：アニメ！アニメ！把預定節目寫為「11月16日の21時から11時まで」。這個終點記法含糊，沒有找到原始Animax播出日誌或可讀節目頁裁定。保留來源原句，不擅自改成23時，也不當作實際播出紀錄。
4. **2009年3月月索引（D級探索／索引來源）**：[《アニメ視聴記録》2009年3月Animax列表](https://www.mau2.com/list/program/200903)另列「地方大会から決勝大会まで全部見せます！ 第2回全日本アニソングランプリ4時間拡大スペシャル」。此頁沒有確切日期／時間；連到舊Animax節目頁時，本次無法讀取。它只證明月索引收錄了這個節目名稱，不能裁定它是延期、重播或不同版本，亦不能證明AKB48表演收錄其中。

## 同一場演出，玩家可能走過的不同路徑

這項跨界活動可以讓動畫歌曲興趣與AKB48興趣相遇，但不是所有玩家都會成為兩邊粉絲，也不是所有人都能接觸同一媒體。以下是依證據設計的原創遭遇方向，不是已發生的粉絲個案：

- **原本為AKB48而留意JCB Hall活動的人**：若玩家收到邀請資訊、成功取得名額並到場，可能同時接觸一場動畫歌唱比賽；是否留意競賽和得主由玩家選擇決定。150組／300人是原AKB官方公告的邀請席數，不能當成活動總容量或抽中率。
- **對動畫歌較有興趣的在地觀眾**：若當時所在地能收到相關J:COM服務、家庭有相應設備，並實際得知節目安排，可能透過社區頻道或免費VOD接觸預選／決賽內容。這些是有條件的路徑，不推定玩家地區一定有服務或一定播出AKB片段。
- **不在JCB Hall生活圈、當週要上學或輪班的人**：可以只從報道知道加拿大出身的得主，等候當時所述的媒體路徑、後來搜尋節目索引，或略過此事。2009年3月月索引只能支持「看到特番名稱」這種回憶來源，不能直接生成某日的觀看事件。
- **從AKB轉向其他興趣，或只記得歌曲的人**：可記住活動中自己注意到的表演者／曲目，也可以完全不記HIMEKA或不追賽事結果。得主資訊不會自動增加AKB粉絲度，亦不生成真實成員對玩家的私人反應。

若將來要實裝，需要先補足地區服務覆蓋、精確節目表與實際播出資料，再讓生活作息、設備、家庭安排、媒體興趣和玩家是否追看共同決定遭遇；這次只整理研究材料，沒有接上runtime機制。

## 成員年度矩陣與新增資料

- HIMEKA／カトリーヌ・セント・オンジュ是競賽得主，並非AKB48成員；本批沒有新增任何AKB48個人成員事件列或人年。
- H98原有20名同期觀眾列出的AKB48／SKE48同場演出候選維持不變，仍是單一觀眾所列、非官方完整cast。新的得主與配信資料不會擴大或重排成員名單。
- 本批新增3來源（S1229–S1231）、3主張（C1225–C1227）、1筆2009年3月月索引群體事件；更新既有2008年比賽事件的來源關聯；0新增AKB48成員候選／0人年。
- 累積資料庫：1,230來源、1,227主張、994團體事件、3,684成員事件候選、944個已核人年（完整母數unknown）。矩陣232列／231項檢查：215 gap、16 partial、1 reference-only、0 full。以上均為research-only，不能當作232個已實玩關卡。

## 可驗收界線

- 不把「3,186應募」改寫成獨立參賽人數之外的觀眾數、AKB粉絲數或社會熱潮證據。
- 不假設免費VOD在所有日本地區、海外或所有日期都可使用；不把J:COM服務等同Animax衛星／有線節目。
- 保留「21時から11時まで」原始歧義；2009年3月的四小時特番只是一條月索引，不設精確遊戲觸發日，不宣稱它有AKB演出片段。
- 研究資料沒有實裝到runtime；未做browser、遊戲流程、存檔或replay測試。依專案約定只執行研究validator。
`;
write('docs/research/akb-2008-anison-grand-prix-broadcast-routes-h231.md', report);

{
  const path = 'docs/research/akb-2008-anison-grand-prix-performance-h98.md';
  let text = read(path);
  const heading = '## H231追加查核：得主與延後媒體路徑';
  if (!text.includes(heading)) {
    text += `\n\n${heading}\n\nH231依同期報道及Sony Music人物頁核實第2回得主為カトリーヌ・セント・オンジュ／HIMEKA，應募數3,186；同時補記報道所述J:COM社區頻道與免費J:COMオンデマンド預定路徑。此為賽事／媒體背景，不新增AKB成員名單或個人題材。Animax文章的「11月16日21時から11時まで」保留為未解時間記法；《アニメ視聴記録》2009年3月索引另列四小時擴大特番名稱，但無日期、時間或播出證據。不得宣稱這是延期或重播，也不得推斷AKB48片段一定收入特番。完整來源層級與玩家條件草稿見[H231研究稿](akb-2008-anison-grand-prix-broadcast-routes-h231.md)。\n`;
    write(path, text);
  }
}

{
  const path = 'docs/research/akb-2005-2008-timeline.md';
  let text = read(path);
  const marker = 'H231已補得主與J:COM／2009年特番索引資料';
  if (!text.includes(marker)) {
    const lines = text.split(/\r?\n/);
    const index = lines.findIndex((line) => line.includes('11月16日21:00アニマックス'));
    check(index >= 0, 'H231 timeline insertion point not found.');
    lines[index] += ' H231已補得主與J:COM／2009年特番索引資料：得主及3,186應募由同期報道與Sony Music官方人物頁互證；J:COM免費VOD只是報道中的預定路徑，Animax「21時から11時まで」保留歧義，2009年3月四小時特番僅月索引列名，實播與AKB片段未知；詳見[H231](akb-2008-anison-grand-prix-broadcast-routes-h231.md)。';
    write(path, lines.join('\n'));
  }
}

{
  const path = 'SOURCE_INVENTORY.md';
  let text = read(path);
  const anchor = '### 《AKB1じ59ふん！》地域限定首播與橫濱館藏回看路徑（H230；新增S1226–S1228／C1222–C1224）';
  const section = `### 第2回全日本アニソングランプリ得主與地域媒體路徑（H231；新增S1229–S1231／C1225–C1227）\n\n- 同期[アニメ！アニメ！報道](https://animeanime.jp/article/2008/09/22/3699.html)記2008-09-21決賽得主及3,186份應募，並把J:COM頻道／免費VOD、Animax節目列作預定路徑；Sony Music[官方HIMEKA人物頁](https://ssl.sme.co.jp/artist/himeka/profile/)交叉核對得主。\n- Animax時段原文為「21時から11時まで」，保留歧義；不當作實際播出。2009年3月[月索引](https://www.mau2.com/list/program/200903)列出四小時擴大特番名稱，但沒有日期／時間／as-run／節目內容，舊Animax詳情頁本輪cache miss。\n- 補強H98既有團體演出；新增1個月索引事件、0 AKB成員候選／0人年。research-only。詳見[H231研究稿](docs/research/akb-2008-anison-grand-prix-broadcast-routes-h231.md)。\n\n`;
  if (!text.includes('（H231；新增S1229–S1231／C1225–C1227）')) {
    check(text.includes(anchor), 'H231 inventory insertion point not found.');
    text = text.replace(anchor, `${section}${anchor}`);
    write(path, text);
  }
}

{
  let text = read('scripts/validate-r15-research.mjs');
  text = text.replaceAll('sources.length === 1227', 'sources.length === 1230')
    .replaceAll('claims.length === 1224', 'claims.length === 1227')
    .replaceAll('groupEvents.length === 993', 'groupEvents.length === 994')
    .replaceAll('historyMatrix.counts.rows === 231', 'historyMatrix.counts.rows === 232')
    .replaceAll('historyMatrix.counts.checks === 230', 'historyMatrix.counts.checks === 231')
    .replaceAll('historyMatrix.counts.gap === 214', 'historyMatrix.counts.gap === 215');
  const at = "check('H230 preserves the Kanto-only programme route, unresolved schedule notation, and time-bounded archive access', () => {";
  check(text.includes(at), 'H231 validator insertion point not found.');
  const h231Check = `check('H231 keeps the contest result, conditional J:COM route, and 2009 month-index lead separate', () => {
  const row = historyMatrix.rows.find((entry) => entry.id === 'H231');
  const h231Sources = ['AKB15-S1229', 'AKB15-S1230', 'AKB15-S1231'].map((id) => sources.find((entry) => entry.id === id));
  const h231Claims = ['AKB15-C1225', 'AKB15-C1226', 'AKB15-C1227'].map((id) => claims.find((entry) => entry.id === id));
  const existing = groupEvents.find((entry) => entry.id === 'akb-2008-anison-grand-prix-live-and-dai-goe-diamond-first-unveiling');
  const laterIndex = groupEvents.find((entry) => entry.id === 'akb-2009-anison-grand-prix-expanded-special-month-index-listing');
  const h231Members = memberEvents.filter((entry) => entry.source_ids.some((id) => ['AKB15-S1229', 'AKB15-S1230', 'AKB15-S1231'].includes(id)));
  const report = readFileSync(resolve(root, 'docs/research/akb-2008-anison-grand-prix-broadcast-routes-h231.md'), 'utf8');
  requireValue(h231Sources.every(Boolean) && h231Sources.every((entry) => entry.retrieved_at === '2026-11-03') && h231Claims.every(Boolean) && h231Claims.every((entry) => entry.source_ids.every((id) => sourceIds.has(id))), 'H231 sources and claims must resolve with retrieval dates and provenance');
  requireValue(h231Sources[0].source_level.includes('primary_artist_biography') && h231Sources[1].published_at === '2008-09-22T21:30:00+09:00' && h231Sources[2].source_level.startsWith('D_'), 'H231 must preserve the official bio, dated contemporary report, and lower-tier month index');
  requireValue(h231Claims[0].claim.includes('3,186') && h231Claims[0].claim.includes('HIMEKA') && h231Claims[0].event_date === '2008-09-21' && h231Claims[0].known_since === '2008-09-22', 'H231 winner and entrant count need the sourced event date and contemporaneous knowledge date');
  requireValue(h231Claims[1].claim.includes('J:COMオンデマンド免費') && h231Claims[1].claim.includes('不證明') && h231Claims[1].source_ids.join('|') === 'AKB15-S1230', 'H231 must keep J:COM as a reported plan with access and actual airing unknown');
  requireValue(h231Claims[2].event_date === '2009-03' && h231Claims[2].known_since === null && h231Claims[2].claim.includes('不能裁定') && h231Claims[2].claim.includes('不能證明AKB48片段'), 'H231 later special must remain a month-level index lead without AKB footage inference');
  requireValue(existing?.member_names_ja.length === 20 && existing.source_ids.includes('AKB15-S1229') && existing.source_ids.includes('AKB15-S1230') && existing.claim_ids.includes('AKB15-C1225') && existing.claim_ids.includes('AKB15-C1226') && existing.playability.startsWith('research_only'), 'H231 must enrich the 2008 event without changing its source-limited 20-person roster or playability');
  requireValue(laterIndex?.event_date === '2009-03' && laterIndex.known_since === null && laterIndex.member_ids.length === 0 && laterIndex.source_ids.join('|') === 'AKB15-S1231' && laterIndex.playability.startsWith('research_only'), 'H231 must store the 2009 index only as an undated-content research lead with no member links');
  requireValue(h231Members.length === 0 && row?.claim_ids.join('|') === 'AKB15-C1225|AKB15-C1226|AKB15-C1227' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H231 adds no member candidate and remains one research-only matrix gap');
  requireValue(sources.length === 1230 && claims.length === 1227 && groupEvents.length === 994 && memberEvents.length === 3684 && historyMatrix.counts.rows === 232 && historyMatrix.counts.checks === 231 && historyMatrix.counts.gap === 215, 'H231 corpus and matrix aggregates must synchronize with no member-row increase');
  requireValue(report.includes('21時から11時まで') && report.includes('不擅自改成23時') && report.includes('0新增AKB48成員候選') && report.includes('未做browser'), 'H231 report must preserve schedule ambiguity, cohort boundary, and research-only status');
});
`;
  text = text.replace(at, `${h231Check}${at}`);
  write('scripts/validate-r15-research.mjs', text);
}

console.log('H231 research records, report, evidence matrix, and validator contract applied; snapshots saved under output/recovery/pre-h231-2026-11-03.');

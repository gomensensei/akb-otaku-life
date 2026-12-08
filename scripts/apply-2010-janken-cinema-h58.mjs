import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const mergeIntervals = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.activity_presence_at ?? `${row.valid_from}:${row.valid_to}`, row])).values()];

const sources = [
  {
    id: 'AKB15-S413',
    title: 'AKB48官方：第19張單曲選拔猜拳大會電影院生中繼＋追っかけ中繼公告',
    url: 'https://www.akb48.co.jp/news/detailpage/5374',
    published_at: '2010-09-11',
    publication_date_status: 'Official notice dated 2010-09-11; opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_event_and_cinema_notice',
    observed_via: 'Opened the official notice. It announced the September 21 Budokan janken event cinema relay: live relay planned for 17:30 and same-day delayed relay planned for 19:00, 29 cinemas/42 screens (29 live, 13 delayed), a ¥2,400 tax-included cinema ticket price, and ticket sales planned from September 13. The linked LiveSpire detail page was not available in this review; exact venues, sale completion, local access, remaining seats and completed screenings are not established.',
    content_sensitivity: 'public_event_schedule_and_cinema_ticket_announcement',
    claims: ['AKB15-C395'],
  },
  {
    id: 'AKB15-S414',
    title: 'ORICON：第1回選拔猜拳大會結果與第19張單曲選拔名單',
    url: 'https://www.oricon.co.jp/news/80264/',
    published_at: '2010-09-21',
    publication_date_status: 'Contemporaneous ORICON report dated 2010-09-21 22:00; opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_music_news_result_report',
    observed_via: 'The report says 51 members competed for 16 selection slots in the 19th single janken tournament at Nippon Budokan; 内田眞由美 won, reached senbatsu for the first time and took center, 石田晴香 placed second and 小嶋陽菜 third. It attributes warm applause from 11,000 fans to the event report and notes several regular selections were eliminated. The crowd description is not generalized to all fans; only the explicitly named top three are ingested as member events.',
    content_sensitivity: 'public_tournament_results_and_reported_audience_response',
    claims: ['AKB15-C396'],
  },
  {
    id: 'AKB15-S415',
    title: 'AKB48官方唱片目錄：チャンスの順番劇場盤發售資料',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=26&po=4',
    published_at: null,
    publication_date_status: 'Current official discography page; original publication/update date not stated. Page inspected; release metadata is used only for the product date.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_discography_catalog',
    observed_via: 'The official catalog lists チャンスの順番 theater edition release date as 2010-12-08 and the DVD contents, including the second-half documentary for the 19th single janken tournament. The catalog page date is not treated as contemporaneous evidence that a player knew this information in 2010.',
    content_sensitivity: 'public_release_catalog_metadata',
    claims: ['AKB15-C397'],
  },
  {
    id: 'AKB15-S416',
    title: 'ORICON：チャンスの順番首週銷量及週榜首位報道',
    url: 'https://www.oricon.co.jp/news/82953/full/',
    published_at: '2010-12-14',
    publication_date_status: 'Contemporaneous ORICON chart report dated 2010-12-14; opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_chart_report',
    observed_via: 'ORICON reports that チャンスの順番, released December 8, sold 597,000 copies in its first week and entered the weekly singles chart at number one. It describes the janken-selected 16-member lineup and says 8 were first-time selections. This is ORICON first-week sales wording, not shipments, cumulative sales, unique purchasers, or proof of every fan buying a copy.',
    content_sensitivity: 'public_chart_metric_and_release_metadata',
    claims: ['AKB15-C397'],
  },
];

const claims = [
  {
    id: 'AKB15-C395',
    claim: 'AKB48官方2010-09-11預告，9月21日日本武道館第19張單曲選拔猜拳大會將安排電影院「生＋追っかけ」兩段中繼：生中繼17:30、同日時間差中繼19:00（兩者均為預定開始時間）；29間電影院共42個銀幕，分為生29及時間差13，鑑賞費2,400円含稅，售票預定9月13日開始。連結的LiveSpire詳情頁本次未能取得，實際場館、各地可及性、售票是否如期完成、放映完成及玩家參與未知；不得將「全國」推作每地都有場。',
    source_ids: ['AKB15-S413'], event_date: '2010-09-21', known_since: '2010-09-11',
    date_precision: 'The official notice date and announced event date are distinct; 17:30/19:00 are planned start times, not event end times.',
    verification_status: 'official_advance_notice_with_price_and_two_relay_windows; exact_venues_and_completion_unverified',
    scope: 'Cinema entry is separate from Budokan admission, CDs, voting and handshake tickets. A local player route requires an independently verified accessible venue and ticket terms; no purchase, viewing or attendance is inferred.',
  },
  {
    id: 'AKB15-C396',
    claim: 'ORICON同期報道稱，2010-09-21在日本武道館舉行的第19張單曲猜拳大會由51人競逐16個選拔名額；內田眞由美奪冠、首次入選選拔並任Center，石田晴香第二、小嶋陽菜第三。報道以「1萬1000名粉絲的溫暖掌聲」描述現場反應；此為該篇報道的現場敘述，不外推至全體粉絲。只將有明確名次的三人列為具名成員事件，不補寫未查到的完整賽程或其他參賽者經歷。',
    source_ids: ['AKB15-S414'], event_date: '2010-09-21', known_since: '2010-09-21',
    date_precision: 'Contemporaneous report dated 2010-09-21 22:00; report does not supply individual round-by-round brackets in the inspected text.',
    verification_status: 'contemporaneous_result_report_for_51_competitors_and_top_three; complete_bracket_not_ingested',
    scope: 'The player can observe, follow later coverage, or miss the event; historical tournament results stay fixed. Member-event rows indicate reported result and date-specific event presence, not the player’s attendance or any private reaction.',
  },
  {
    id: 'AKB15-C397',
    claim: 'AKB48官方唱片目錄列「チャンスの順番」劇場盤發售日為2010-12-08，並列入19th單曲猜拳大會後編紀錄片；ORICON於2010-12-14報道單曲首週售出59.7萬枚、登上12月20日付週間單曲榜首，並稱16名猜拳選拔中有8人首次入選。59.7萬是ORICON所報首週銷量，不能代稱出貨量、累計、獨立買家或玩家購買；官方商品目錄頁的原始刊載日期未知。',
    source_ids: ['AKB15-S415', 'AKB15-S416'], event_date: '2010-12-08/2010-12-14', known_since: '2010-12-08',
    date_precision: 'Release date comes from the official catalog; chart report is dated 2010-12-14. Original catalog publication date is unknown.',
    verification_status: 'official_release_date_and_contemporaneous_oricon_first_week_chart_metric',
    scope: 'The product release and chart are group-level facts, not evidence of an individual fan’s awareness, purchase or cultural reach.',
  },
];

const eventRows = [
  {
    id: 'akb-2010-19th-single-janken-tournament-results', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-09-21', known_since: '2010-09-21', kind: '19th_single_janken_selection_tournament_result',
    source_ids: ['AKB15-S414'], claim_ids: ['AKB15-C396'],
    verification_status: 'contemporaneous_report_verifies_51_competitors_16_slots_and_named_top_three; full_bracket_not_ingested',
    actual_attendance: 'The report describes an event at Nippon Budokan and reports an audience of 11,000; this does not identify player attendance.',
    playability: 'research_only; the player may follow the result, watch verified coverage if available, or learn it later; player choices do not alter the historical winner',
    scope_note: '内田眞由美 won and first entered the 19th single senbatsu as center; 石田晴香 placed second and 小嶋陽菜 third. Do not invent unlisted match results, universal fan sentiment, or private member responses.',
  },
  {
    id: 'akb-2010-19th-single-janken-cinema-live-delayed-relays', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-09-21', known_since: '2010-09-11', kind: '19th_single_janken_cinema_live_and_same_day_delayed_relay_advance_notice',
    source_ids: ['AKB15-S413'], claim_ids: ['AKB15-C395'],
    verification_status: 'official_advance_plan_with_scheduled_times_venues_unknown_and_completion_unverified',
    actual_attendance: 'not_verified; official announcement is a plan and no player or member attendance is inferred',
    playability: 'research_only; show a live or 19:00 delayed cinema route only when a source confirms a venue, tickets and time fit the player’s region and schedule; otherwise allow later reports or skip',
    scope_note: 'Official plan: 17:30 live and 19:00 same-day delayed relay start; 29 cinemas/42 screens, 29 live plus 13 delayed; ¥2,400 tax included; tickets planned from Sep 13. Exact cinemas and completed screenings remain unknown. Fee is cinema admission, not Budokan admission or a CD price.',
  },
  {
    id: 'akb-2010-19th-single-chance-no-junban-release', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-12-08/2010-12-14', known_since: '2010-12-08', kind: '19th_single_release_and_first_week_oricon_chart_report',
    source_ids: ['AKB15-S415', 'AKB15-S416'], claim_ids: ['AKB15-C397'],
    verification_status: 'official_catalog_release_date_and_contemporaneous_first_week_chart_report',
    actual_attendance: 'not_applicable; no individual purchase or listening is inferred',
    playability: 'research_only; the player may encounter the release through a record shop, media report, friend, or later discovery depending on location, age, information access and budget; listening or purchase is optional',
    scope_note: 'Official catalog gives 2010-12-08 release; ORICON reports 597,000 first-week sales and weekly No.1 on Dec 14. Do not relabel first-week sales as shipment/cumulative sales or infer the player bought or heard it.',
  },
];

const memberEvents = [
  ['akb15-member-janken-2010-09-21-ff3ba6b79038', 'akb-person:ff3ba6b79038', '内田眞由美', 5, '5期', 'winner_and_first_senbatsu_center'],
  ['akb15-member-janken-2010-09-21-250f9d11106e', 'akb-person:250f9d11106e', '石田晴香', 5, '5期', 'second_place'],
  ['akb15-member-janken-2010-09-21-d49b6f930135', 'akb-person:d49b6f930135', '小嶋陽菜', 1, '1期', 'third_place'],
].map(([id, member_id, member_name_ja, generation, cohort, participation_role]) => ({
  id, generation, cohort, member_id, member_name_ja, event_date: '2010-09-21', announcement_date: '2010-09-21', known_since: '2010-09-21',
  kind: 'janken_tournament_member_result', participation_role,
  topic_group: 'akb_2010_19th_single_janken_tournament_and_selection',
  related_event_id: 'akb-2010-19th-single-janken-tournament-results',
  related_event_ids: ['akb-2010-19th-single-janken-tournament-results'],
  source_ids: ['AKB15-S414'], claim_ids: ['AKB15-C396'],
  verification_status: 'contemporaneous_result_report_names_member_and_rank; report does_not_establish_player_attendance_or_private_response',
  content_sensitivity: 'public_tournament_result', member_year_counted: true,
  research_target_tier: generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
  playability: 'research_only; player may follow result, learn it later or miss it; no private member dialogue or affection is inferred',
  date_precision: 'ORICON contemporaneous report dated 2010-09-21 names the participant and result.',
  scope_note: `The report identifies this member’s tournament result (${participation_role}); one shared tournament topic only. Do not infer player attendance or invent a personal response.`,
}));

const sourcePath = `${base}/sources.json`;
const claimPath = `${base}/claims.json`;
const eventPath = `${base}/events.json`;
const memberEventPath = `${base}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));
write(eventPath, upsert(read(eventPath), eventRows));
write(memberEventPath, upsert(read(memberEventPath), memberEvents));

const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = read(stagedPath);
const ishida = staged.find((person) => person.id === 'akb-person:250f9d11106e');
if (!ishida) throw new Error('Cannot find canonical staged 5期 record for 石田晴香');
const datePresence = {
  valid_from: null, valid_to: null, activity_presence_at: '2010-09-21',
  interval_type: 'date-specific named presence as second-place participant in the 19th single janken tournament; no formal accession or continuous interval inferred',
  source_ids: ['AKB15-S414'],
  verification_status: 'contemporaneous named tournament result supports one-date AKB48 public activity presence only; membership interval remains unknown',
};
ishida.source_ids = [...new Set([...(ishida.source_ids ?? []), 'AKB15-S414'])];
ishida.membership_years_verified = [...new Set([...(ishida.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
ishida.membership_intervals_verified = mergeIntervals(ishida.membership_intervals_verified ?? [], [datePresence]);
const ishidaStatusNote = 'source AKB15-S414 verifies named 2010-09-21 tournament presence only; formal accession and continuous interval remain unknown';
if (!ishida.verification_status.includes(ishidaStatusNote)) ishida.verification_status = `${ishida.verification_status}; ${ishidaStatusNote}`;
ishida.cohort_labels = [...new Set([...(ishida.cohort_labels ?? []), '5期'])];
ishida.cohort_memberships ??= [];
const path = ishida.cohort_memberships.find((row) => row.cohort_label === '5期') ?? {
  cohort_label: '5期', cohort_type: 'numbered_generation', source_ids: [], verification_status: [],
  joined_at: null, last_enrolled_at: null, membership_intervals_verified: [], membership_years_verified: [],
};
path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S414'])];
path.verification_status = [...new Set([...(Array.isArray(path.verification_status) ? path.verification_status : [path.verification_status].filter(Boolean)), 'ORICON 2010-09-21 names her second in the tournament; this is date-specific presence only, not formal accession or a continuous interval'])];
path.membership_intervals_verified = mergeIntervals(path.membership_intervals_verified ?? [], [datePresence]);
path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
if (!ishida.cohort_memberships.some((row) => row.cohort_label === '5期')) ishida.cohort_memberships.push(path);
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
const matrixRow = {
  id: 'H58',
  subject: '2010年第1回選拔じゃんけん大會、影院生／追っかけ中繼與「チャンスの順番」',
  year_range: '2010',
  claim_ids: ['AKB15-C395', 'AKB15-C396', 'AKB15-C397'],
  research_status: 'Official and contemporaneous sources cover scheduled live/delayed cinema relays, their announced price and screen count, the janken tournament result and top three, the release date and ORICON first-week chart metric. Linked cinema venue details and completed local access remain unresolved.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把猜拳賽結果（內田眞由美冠軍／首次選拔Center、石田晴香第二、小嶋陽菜第三）固定為史實；玩家只選看現場報道、在已核實場館看17:30生中繼或19:00同日追っかけ中繼、事後才知道、延期或略過。影院公告列29間／42銀幕、2,400円含稅及9月13日起售安排，但詳細場館未核；不得向未核生活圈提供入場選項。工作／課業／家庭時段、通勤與預算改變可及路線，不改歷史名次，也不預設買票／觀賞。12月8日發售與ORICON首週59.7萬銷量、週榜首位可作後續回響；清楚標明首週口徑，不推玩家購買或普遍知悉。具名成員只記公開名次；不創作私人反應或粉絲普遍情緒。research-only，未接runtime。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json',
    'data/research/2026-10-25-akb-milestones/claims.json',
    'data/research/2026-10-25-akb-milestones/events.json',
    'data/research/2026-10-25-akb-milestones/member-events.json',
    'docs/research/akb-2010-janken-tournament-and-cinema-relay.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Live/delayed cinema schedule and fee are announced, but exact cinema venues and completed local access are unverified; first-week sales remain an ORICON-specific metric.',
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

const report = `# 2010年第1回選拔猜拳大會：生／追っかけ中繼、結果與「チャンスの順番」（H58）

**狀態：來源研究與玩家遭遇草案／research-only，未接入玩法。** 這批把固定史實、同期報道、公告中的預定安排及玩家可能經歷分開保存。歷史賽果不受玩家選擇改寫。

## 史實與來源層次

- AKB48官方於2010-09-11公告，9月21日日本武道館猜拳大會安排電影院「生＋追っかけ」中繼：17:30生中繼、19:00同日時間差中繼均為預定開始時間；29間影院共42個銀幕（生29、時間差13），鑑賞費2,400円含稅，售票預定9月13日開始。公告連往LiveSpire詳情頁，本次未能取得場館名單、完整票務條款或實際上映紀錄；不能推每個城市／生活圈都有場次，也不能推玩家觀看。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5374)
- ORICON於2010-09-21 22:00報道，51人競逐16個第19張單曲選拔名額；內田眞由美奪冠，首次進入選拔並任Center，石田晴香第二、小嶋陽菜第三。報道提及現場1萬1000名粉絲的掌聲，這是該報道的現場描述，不代表所有粉絲看法。[ORICON同期賽果報道](https://www.oricon.co.jp/news/80264/)
- AKB48官方唱片目錄列「チャンスの順番」劇場盤於2010-12-08發售，並包含猜拳大會後編紀錄片；目錄頁原始刊載日期未知。[AKB48官方唱片目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=26&po=4)
- ORICON於2010-12-14報道該單曲首週售出59.7萬枚，登上12月20日付週間單曲榜首，16名猜拳選拔中有8人首次入選。這是ORICON的「首週銷量」口徑，不是出貨量、累計銷量或獨立買家數，也不能證明某個玩家買過或聽過。[ORICON榜單報道](https://www.oricon.co.jp/news/82953/full/)

## 可轉成的玩家遭遇

2010年9月，你在電車、電器店、學校或同事談話中得知猜拳選拔。若玩家當時在日本且附近場館與票務已由來源核實，可以出現17:30生中繼或19:00追っかけ中繼；兩個開場時間給輪班者、放學學生和通勤者不同的可及窗口。已核票價2,400円可與交通和當期零用錢／收入一起判斷。現有資料未提供場館名單，因此本研究稿不指定玩家城市，也不把「全國29館」等同住處附近一定有戲院。

玩家可以選擇查詢場次、配合晚班看延後場、只等翌日報道、在工作／課業／照顧責任中錯過、覺得入場費和交通不合而不去，或當時尚未接觸AKB。這些只是玩法分支提案，不能當作史實粉絲反應。選擇不購買、不參與或延後了解，仍可在12月透過唱片店、朋友、媒體或日後回顧遇到「チャンスの順番」；遊戲只有在玩家的接觸條件符合時才安排此回響。

對成員軸只記可引用的公開賽果：內田眞由美冠軍／首次選拔Center、石田晴香亞軍、小嶋陽菜季軍。玩家日後可把它記成「以為熟面孔會穩居Center，卻看到不同人靠賽制拿到機會」，但此為個人敘事選項，不是對成員或全體粉絲心情的描述；不寫成成員私下回應玩家，也不將三人的名次做成所有參賽者的完整名單。

## 入庫與缺口

- 新增4來源、3主張、3筆團體事件、3筆具名成員事件，以及1列H58驗收矩陣；三位成員同屬一個賽事topic，不以多個名次重複計數。
- 石田晴香在共用5期路徑只新增2010-09-21一日公開活動presence及2010人年；正式加入日、連續在籍區間仍未知。內田眞由美與小嶋陽菜沿用既有在籍資料。
- LiveSpire場館清單、區域可及性、售票是否如期、實際入場／放映未知。官方唱片目錄原始上架日未知。沒有補造完整猜拳對戰表，也沒有假設每年玩家都接觸事件。
- 全部research-only；未修改runtime、存檔或0.11凍結檔，未進行遊戲流程或browser驗收。
`;
writeText('docs/research/akb-2010-janken-tournament-and-cinema-relay.md', report);

console.log(JSON.stringify({ source_ids: sources.map((row) => row.id), claim_ids: claims.map((row) => row.id), group_events_added: eventRows.length, member_events_added: memberEvents.length, member_year_presence_added: '石田晴香@2010 (date-specific only)', matrix: matrix.counts }, null, 2));

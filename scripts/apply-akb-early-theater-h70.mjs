import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S485',
    title: 'Hulu公式AKB48 20周年特設頁：2005年劇場開幕與初次握手會年表',
    url: 'https://www.hulu.jp/static/akb48_20thyear_hulu/',
    published_at: null,
    publication_date_status: 'The anniversary page lists the 2025 20th-year programme and retrospective timeline, but does not display the page’s original publication timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_partner_anniversary_timeline_retrospective',
    observed_via: 'The timeline says AKB48 Theater grand-opened on 2005-12-08 with the first 「PARTYが始まるよ」 stage and initial Team A, and that the first theater handshake event took place on 2005-12-16. This retrospective supports event dates as presented by an official AKB48 anniversary partner; it does not establish when the page first became visible, contemporaneous 2005 fan awareness, individual performers at either event, or the often-repeated equipment-failure explanation for the handshake.',
    content_sensitivity: 'official_partner_anniversary_timeline; original_publication_date_unknown',
    claims: ['AKB15-C471', 'AKB15-C472'],
  },
  {
    id: 'AKB15-S486',
    title: 'Daily Sports 2015劇場百萬觀眾報道：開幕日七名觀眾與250席容量',
    url: 'https://www.daily.co.jp/gossip/akb48/2015/02/26/0007771909.shtml',
    published_at: '2015-02-26',
    publication_date_status: 'Article dated 2015-02-26; retrospective statement about 2005-12-08.',
    retrieved_at: '2026-10-26',
    source_level: 'B_national_press_retrospective',
    observed_via: 'The article says the purpose-built theater had 250 seats and that only seven spectators attended on opening day, 2005-12-08. It is a 2015 retrospective report, not a contemporaneous ticket ledger; “seven spectators” is not a claim about seven paying fans, unique fans, or the whole inaugural cohort.',
    content_sensitivity: 'retrospective_audience_scale_claim; not_a_contemporaneous_attendance_ledger',
    claims: ['AKB15-C471'],
  },
  {
    id: 'AKB15-S487',
    title: 'ORICON同期報道：AKB48劇場第500回及び場內／咖啡店粉絲慶祝',
    url: 'https://www.oricon.co.jp/news/44934/full/',
    published_at: '2007-05-25T17:00:00+09:00',
    publication_date_status: 'ORICON page displays publication at 2007-05-25 17:00 and a later update at 2015-03-04; revision history is unavailable.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_major_entertainment_press_archived_page',
    observed_via: 'ORICON reports that the 500th theater performance occurred on 2007-05-20. It describes a red-and-white celebratory bun handed to each audience member and a surprise high-five with members for fans in the attached café who could not enter the theater. The article attributes growth partly to staff weekend promotion, but does not name the members in the interaction, establish a full attendance list, or show that any player was present. The page also carries a 2015 update and does not expose revision history.',
    content_sensitivity: 'public_group_milestone_and_press_described_fan_interaction; unnamed_members',
    claims: ['AKB15-C473'],
  },
  {
    id: 'AKB15-S488',
    title: 'Real Sound 2021年AKB48黎明期回顧：開幕日總數與一般觀眾口徑',
    url: 'https://realsound.jp/2021/06/post-801282.html/amp',
    published_at: '2021-06-26T10:00:00+09:00',
    publication_date_status: 'Real Sound retrospective article displays 2021-06-26 10:00; the 2005 attendance figures are attributed as reported, not linked to an original attendance ledger.',
    retrieved_at: '2026-10-26',
    source_level: 'B_named_editorial_retrospective',
    observed_via: 'The article says the theater had 250 capacity and 72 people were present at the 2005-12-08 opening, of whom 65 were related parties and seven were general visitors. This reconciles the official chronology search snippet saying 72 customers including people involved with the general-attendance figure. It is retrospective secondary reporting and does not provide the original ticket/attendance record or prove the 2005 public information channel.',
    content_sensitivity: 'retrospective_opening_day_attendance_breakdown; secondary_report_not_original_ledger',
    claims: ['AKB15-C471'],
  },
];

const claims = [
  {
    id: 'AKB15-C471',
    claim: 'Hulu公式AKB48 20周年特設頁回顧AKB48劇場於2005-12-08開幕，首個「PARTYが始まるよ」公演及初代Team A由此開始。AKB官方Chronicle搜尋索引寫「関係者も含めお客様の数は72名」，直連原頁於2026-10-26回傳503；Real Sound 2021-06-26將回顧數字拆為72人在場、65名關係者、7名一般觀眾，Daily Sports 2015-02-26則簡寫為7名觀眾。這些是回顧性媒體／索引，不是同期驗票紀錄；72總數與7名一般觀眾不是兩個互斥答案，也不解讀成72名付費粉絲或具名觀眾。',
    source_ids: ['AKB15-S06', 'AKB15-S485', 'AKB15-S486', 'AKB15-S488'],
    event_date: '2005-12-08',
    known_since: '2015-02-26',
    date_precision: 'Hulu confirms the date retrospectively. The official chronology search index quotes 72 including related parties, but its source page was unavailable on retrieval; Real Sound (2021) gives the 65-related/7-general split, and Daily Sports has the dated 2015 seven-spectator shorthand. This is the earliest dated item in this batch, not a claim that it was the first public account.',
    verification_status: 'official_partner_retrospective_confirms_date; official_chronicle_search_index_reports_72_including_related_parties_but_direct_page_503; 2021_secondary_media_reports_65_related_plus_7_general; 2015_press_reports_7_spectators; original_attendance_ledger_unknown',
    scope: 'This can support an optional later look-back after a dated retrospective becomes available. It cannot be placed as a 2005 real-time news trigger from these sources.',
  },
  {
    id: 'AKB15-C472',
    claim: 'Hulu公式20周年回顧年表將AKB48劇場首次握手會日期列為2005-12-16。該頁未顯示最初刊登時間，故只核實周年頁目前所記的日期，不聲稱玩家可在2005當日知悉，也不採用未由該頁證實的「舞台機材故障後臨時改握手」因果說法。',
    source_ids: ['AKB15-S485'],
    event_date: '2005-12-16',
    known_since: null,
    date_precision: 'Retrospective date in the official partner anniversary timeline; original page publication date and any contemporaneous 2005 notice are unknown.',
    verification_status: 'official_anniversary_retrospective_lists_first_theater_handshake_date; contemporaneous_announcement_and_causal_equipment_failure_story_not_verified',
    scope: 'Keep as a dated historical group fact only. Do not make it an automatic personal handshake encounter or imply each player could attend.',
  },
  {
    id: 'AKB15-C473',
    claim: 'ORICON報道AKB48於2007-05-20在秋葉原劇場完成第500回公演；2007-05-25刊出的報道描述場內觀眾逐一獲成員交付紅白饅頭，而未能進場、留在併設咖啡店的粉絲亦遇到成員驚喜ハイタッチ。文章把平日末宣傳列為成長因素之一，但未具名互動成員，亦不能證明玩家到場；頁面2015年有更新，原始版本差異未知。',
    source_ids: ['AKB15-S487'],
    event_date: '2007-05-20',
    known_since: '2007-05-25',
    date_precision: 'The event date and displayed article publication timestamp are distinct; the article shows a later 2015 update and no revision history.',
    verification_status: 'contemporaneous_press_page_reports_500th_performance_and_cafe_high_five; participating_members_not_named; player_attendance_unknown; archive_revision_unknown',
    scope: 'Use as one group milestone. A fictional player may miss the seat lottery yet later encounter free reporting or, only if already nearby, a public café-side celebration; neither route is a real-member private conversation.',
  },
];

const events = [
  {
    id: 'akb-2005-theater-grand-opening-and-small-audience-retrospective',
    generation: null, member_ids: [], member_names_ja: [], event_date: '2005-12-08', known_since: '2015-02-26',
    kind: 'theater_opening_and_later_reported_opening_day_audience',
    source_ids: ['AKB15-S06', 'AKB15-S485', 'AKB15-S486', 'AKB15-S488'], claim_ids: ['AKB15-C471'],
    verification_status: 'Official anniversary page confirms the opening date and first stage. The official chronology search snippet reports 72 including related parties, but the direct page returned 503; Real Sound later reports 65 related parties and seven general visitors, while Daily Sports gives the seven-spectator shorthand. No contemporaneous attendance ledger or named general audience is known.',
    actual_attendance: 'Retrospective accounts reconcile as 72 people including related parties, with seven general visitors reported (Real Sound says 65 related plus seven general). These are not a contemporaneous ticket ledger or named audience; no player attendance is known.',
    playability: 'research_only; the player can encounter a later retrospective if age, media access and interest allow, or never see it; not a 2005 real-time trigger and not connected to runtime.',
    scope_note: 'Do not turn retrospective “seven spectators” into a 2005 local broadcast, a verified count of paying fans, or a guaranteed player origin story.',
  },
  {
    id: 'akb-2005-first-theater-handshake-retrospective',
    generation: null, member_ids: [], member_names_ja: [], event_date: '2005-12-16', known_since: null,
    kind: 'first_theater_handshake_date_in_anniversary_retrospective',
    source_ids: ['AKB15-S485'], claim_ids: ['AKB15-C472'],
    verification_status: 'The official partner anniversary timeline lists the date; its original publication timestamp and contemporary event notice remain unknown.',
    actual_attendance: 'The timeline confirms a group event date, not any member roster, individual visitor, eligibility rule, or player attendance.',
    playability: 'research_only; no runtime date-trigger until a period-appropriate public notice and audience access are sourced.',
    scope_note: 'Do not infer the unverified equipment-failure explanation, admission/purchase rules, or a personal interaction with a named member.',
  },
  {
    id: 'akb-2007-theater-500th-performance-and-cafe-fan-celebration',
    generation: null, member_ids: [], member_names_ja: [], event_date: '2007-05-20', known_since: '2007-05-25',
    kind: 'theater_milestone_and_public_cafe_side_fan_interaction_report',
    source_ids: ['AKB15-S487'], claim_ids: ['AKB15-C473'],
    verification_status: 'ORICON page reports the completed 500th performance and fan celebration; no members are named in the café interaction; page was later updated in 2015 without revision history.',
    actual_attendance: 'The report describes gifts to people inside and a surprise high-five for fans in the attached café who could not enter. It does not establish the player was present.',
    playability: 'research_only; candidate for conditional later media encounter or a fictional nearby café observation, gated by age, geography, time and the player’s choices; no runtime connection.',
    scope_note: 'This is one shared group event, not a member-specific interaction. Preserve a no-ticket/no-spend route and later-reading, missing, or skipping outcomes.',
  },
];

const sourcesPath = `${pack}/sources.json`;
const claimsPath = `${pack}/claims.json`;
const eventsPath = `${pack}/events.json`;
const priorSources = read(sourcesPath);
const priorClaimsBySource = new Map(priorSources.map((row) => [row.id, row.claims ?? []]));
const savedSources = upsert(priorSources, sources).map((row) => ['AKB15-S486', 'AKB15-S488'].includes(row.id)
  ? { ...row, claims: [...new Set([...(priorClaimsBySource.get(row.id) ?? []), ...(row.claims ?? [])])] }
  : row);
write(sourcesPath, savedSources);
const officialChronicle = savedSources.find((row) => row.id === 'AKB15-S06');
if (officialChronicle && !officialChronicle.observed_via.includes('H70 checked')) {
  officialChronicle.observed_via += '; H70 checked the indexed 2005 entry, which states "関係者も含めお客様の数は72名"; direct page fetch returned HTTP 503 on 2026-10-26, so the indexed snippet is preserved as a retrieval limitation rather than a fresh direct page verification.';
  officialChronicle.claims = [...new Set([...(officialChronicle.claims ?? []), 'AKB15-C471'])];
  write(sourcesPath, savedSources);
}
write(claimsPath, upsert(read(claimsPath), claims));
write(eventsPath, upsert(read(eventsPath), events));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H70',
  title: '2005劇場開幕／首次握手及2007年第500回：初期劇場接觸與場外粉絲路徑',
  year_range: '2005–2007',
  claim_ids: ['AKB15-C471', 'AKB15-C472', 'AKB15-C473'],
  research_status: 'Official partner anniversary retrospective dates the 2005 opening and first handshake; 2015 Daily Sports retrospectively reports seven spectators at the 250-seat opening; 2007 ORICON reports the May 20 500th show and café-side fan celebration. The initial handshake’s contemporaneous notice and equipment-failure story remain unverified.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '分開事件日、公告／回顧可知日及玩家路徑。2005-12-08官方Chronicle搜尋索引寫含關係者共72名，但原頁直連503；Real Sound 2021回顧拆為65名關係者及7名一般觀眾，Daily Sports 2015也簡寫7名觀眾。此為回顧性二手口徑，不是同期驗票記錄；不把七名一般觀眾與72名總數混淆、不做2005即時新聞。2005-12-16首次握手只保留官方周年頁日期，頁面刊登日未知，不把機材故障因果寫成史實。2007-05-20第500場以同期ORICON報道為據，場內紅白饅頭與併設咖啡店未入場粉絲的驚喜ハイタッチ屬未具名群體互動。玩家可錯過、事後讀報、或只有處於附近且有時間才可能目擊；研究情境不代表已接runtime、成員個人出席名單或保證入坑。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S06',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S485',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S486',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S488',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S487',
    'docs/research/akb-2005-2007-theater-opening-and-fan-access.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. This batch adds three group events and no member-year rows because the sources do not name individuals at the events. It does not verify a 2005 fan’s real-time knowledge or player attendance.',
}]);
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'complete' && row.runtime_verified === true).length;
write(matrixPath, matrix);

console.log(JSON.stringify({ sourcesAdded: sources.length, claimsAdded: claims.length, groupEventsAdded: events.length, memberEventsAdded: 0, matrixRows: matrix.rows.length, matrixCounts: matrix.counts }, null, 2));

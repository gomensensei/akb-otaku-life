import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const sourceRows = [
  {
    id: 'AKB15-S956',
    title: 'AKB48官方公告：2011 Request Hour 投票期間、384首候選曲與參與途徑',
    url: 'https://www.akb48.co.jp/news/detailpage/5286',
    published_at: '2010-10-26',
    publication_date_status: 'Official notice indexed with its full text by search on 2026-10-28; direct page open returned HTTP 503. The indexed notice is dated 2010-10-26.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_vote_notice_search_indexed_direct_fetch_unavailable',
    observed_via: 'The official notice says voting for Request Hour Setlist Best 100 2011 opened 2010-10-26 10:00 and closed 2010-11-30 15:00 JST; the 100 songs were selected from 384 eligible AKB48, SKE48, SDN48 and derivative-unit tracks announced by that date. It lists six routes: Beginner 18th-single standard-edition purchasers, Hashira no Kai members, AKB48 Mobile members, AKB48 LIVE!! ON DEMAND monthly unlimited-viewing members, SKE48 Mobile members and SDN48 Mobile members. The official listening site provided short song samples but explicitly did not accept votes. Exact per-route vote limits, fees, account/device eligibility details and overseas access were not available in the indexed notice text reviewed.',
    content_sensitivity: 'public vote rules, music metadata and participation routes',
    rights_status: 'metadata_and_paraphrase_only; no audio, article text or voting interface copied',
    claims: ['AKB15-C952'],
  },
  {
    id: 'AKB15-S957',
    title: 'AKB48官方公告：2011 Request Hour 一般門票抽選申請期',
    url: 'https://www.akb48.co.jp/news/detailpage/3795',
    published_at: '2010-12-29',
    publication_date_status: 'Official news notice dated 2010-12-29; it announces a future application window, not a completed lottery outcome.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_ticket_lottery_notice',
    observed_via: 'The official notice says the general ticket route was an application lottery, not first-come-first-served, through eplus for 2011-01-05 12:00 to 2011-01-07 15:00. It says purchaser identity would be checked on the performance day and points applicants to the application page for limits and terms. The archived application page, draw probability, results, price and the character’s eligibility are not established by this notice.',
    content_sensitivity: 'public ticket access and application-window metadata',
    rights_status: 'metadata_and_paraphrase_only; eplus application page not mirrored',
    claims: ['AKB15-C953'],
  },
  {
    id: 'AKB15-S958',
    title: 'AKB48官方首日報告：2011 Request Hour 票數、384首曲與香港戲院轉播提及',
    url: 'https://www.akb48.co.jp/news/detailpage/6321',
    published_at: '2011-01-20',
    publication_date_status: 'Official AKB48 report dated the first concert day, 2011-01-20; the text is an organization-side contemporary account.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_contemporaneous_event_report',
    observed_via: 'The official first-day report says around 270,000 votes were cast among 384 tracks and states that screenings took place in cinemas across Japan and in Hong Kong. It describes the first day and says 104 members, including graduates and members of SKE48/SDN48, appeared that day; it also cautions that some members may have appeared more than once and some not at all in that report. The vote total is not a count of unique voters, attendees or fans; the report does not identify Hong Kong cinema venues, dates/times per venue, ticket rules or a complete concert roster.',
    content_sensitivity: 'public event report and aggregate vote count',
    rights_status: 'metadata_and_paraphrase_only; no event photos or report text mirrored',
    claims: ['AKB15-C954'],
  },
  {
    id: 'AKB15-S959',
    title: 'AKB48官方商品目錄：2011 Request Hour 排名、演出檔案與MicroSD發售',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=74&po=5',
    published_at: '2011-03-19',
    publication_date_status: 'Official catalog lists a 2011-03-19 release date for the 4days MicroSD product; its page publication timestamp is not displayed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_group_video_product_catalog',
    observed_via: 'The official catalog says the concert ran 2011-01-20 to 01-23 and lists a five-MicroSD product released 2011-03-19 at ¥14,096 before tax. Its day-by-day countdown setlist places Heavy Rotation at No. 1 and Beginner at No. 2. The catalog confirms the archived product and published ranking; it does not establish an individual fan’s vote, attendance, ability to play MicroSD media, purchase or reaction.',
    content_sensitivity: 'public product, price and setlist metadata',
    rights_status: 'metadata_and_brief_titles_only; no product image or event recording mirrored',
    claims: ['AKB15-C955'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C952',
    claim: 'AKB48官方於2010-10-26開放2011 Request Hour Setlist Best 100投票，截止時間為11月30日15:00；384首候選歌曲取自截至公告日已公布的AKB48、SKE48、SDN48及衍生組合曲目。官方列出Beginner通常盤購買者、柱の会、AKB48 Mobile、AKB48 LIVE!! ON DEMAND月額見放題、SKE48 Mobile及SDN48 Mobile六種參與資格；官方試聽網站只供聽歌曲片段，不能投票。公告未足以核對每種途徑的單人票數上限、價格、裝置限制或海外可用性，故不把一張CD推定成某一固定人數或票數。',
    source_ids: ['AKB15-S956'],
    event_date: '2010-10-26/2010-11-30',
    known_since: '2010-10-26',
    date_precision: 'The official notice is dated 2010-10-26; the indexed full text gives start 10:00 and closing 15:00 JST on 2010-11-30. Direct page retrieval returned 503 during this research.',
    verification_status: 'official_indexed_notice_confirms_vote_window_384_tracks_and_six_routes; direct_page_unavailable; per_route_limits_unknown',
    claim_type: 'REQUEST_HOUR_2011_VOTE_WINDOW_ELIGIBILITY_AND_SONG_PREVIEW',
    module: 'OPTIONAL_MUSIC_VOTE_AND_INFORMATION_ACCESS',
    sensitivity: 'public participation rules and candidate song metadata',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Treat each route as available only if that character actually holds the named eligibility; the listening site is not a vote. Do not infer multiple votes, money, a unique voter, or overseas service availability.',
  },
  {
    id: 'AKB15-C953',
    claim: 'AKB48官方於2010-12-29公布2011 Request Hour一般門票抽選申請期為2011年1月5日12:00至1月7日15:00，並明言不是先到先得；公演當日會核對購入者本人。公告未提供抽中率、實際抽選結果、票價或個別角色資格，不能以「有投票」推定「有演唱會門票」。',
    source_ids: ['AKB15-S957'],
    event_date: '2011-01-05/2011-01-07',
    known_since: '2010-12-29',
    date_precision: 'Official notice dated 2010-12-29 gives the future lottery application window in JST.',
    verification_status: 'official_notice_confirms_application_window_lottery_not_first-come_and_day-of-purchase-identity-check; outcomes_unknown',
    claim_type: 'REQUEST_HOUR_2011_GENERAL_TICKET_LOTTERY_WINDOW',
    module: 'LIVE_EVENT_TICKET_ACCESS_AND_LOTTERY',
    sensitivity: 'public ticket application and identity-check metadata',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'The lottery result is unknown; model only an application/possible outcome if the character is eligible and aware, and preserve later cinema/media routes or no attendance.',
  },
  {
    id: 'AKB15-C954',
    claim: 'AKB48官方於2011-01-20首日報告稱，本屆384首歌曲共收到約27萬票，並提及日本各地戲院及香港亦有放映。這是主辦方首日報告中的約數，不等於獨立投票者、入場人數或全體粉絲母數；公告沒有列出香港戲院名稱、場次、票價、售票資格或完整成員出演表。',
    source_ids: ['AKB15-S958'],
    event_date: '2011-01-20',
    known_since: '2011-01-20',
    date_precision: 'The event report is dated 2011-01-20 and describes the first day; aggregate votes refer to the edition, not one day’s ballots.',
    verification_status: 'official_contemporaneous_report_of_approximate_aggregate_votes_and_Hong_Kong_cinema_screening; venue_and_audience_unknown',
    claim_type: 'REQUEST_HOUR_2011_AGGREGATE_VOTES_AND_OVERSEAS_CINEMA_REPORT',
    module: 'CROSS_BORDER_LIVE_RELAY_AND_COUNTDOWN_MEMORY',
    sensitivity: 'public event and approximate aggregate data',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Do not present 270,000 as unique people or infer a Hong Kong player attended; exact venue and screening access remain unknown.',
  },
  {
    id: 'AKB15-C955',
    claim: 'AKB48官方商品目錄記錄2011 Request Hour於1月20日至23日以四日倒數形式演出，並列出3月19日發售的五片MicroSD商品（未稅14,096円）；公開曲序中《ヘビーローテーション》第1位、《Beginner》第2位。排名是投票活動結果，沒有由此資料推算各曲票數、投票者數、單一歌迷投入量或玩家是否有看／買到其後的影像商品。',
    source_ids: ['AKB15-S959'],
    event_date: '2011-01-20/2011-03-19',
    known_since: '2011-03-19',
    date_precision: 'The official catalog dates the event over 2011-01-20–23 and the MicroSD product release to 2011-03-19.',
    verification_status: 'official_product_catalog_confirms_four_day_archive_product_and_rank_order; vote_totals_by_song_and_player_access_unknown',
    claim_type: 'REQUEST_HOUR_2011_RANKING_AND_LATER_ARCHIVE_RELEASE',
    module: 'DELAYED_RESULT_AND_HOME_VIDEO_CATCH_UP',
    sensitivity: 'public ranking and retail metadata',
    rights_status: 'metadata_and_brief_titles_only',
    content_review_status: 'A later archive is an optional access path only; do not presume the character bought it, has compatible equipment, could afford it, or voted for the winning songs.',
  },
];

const groupEventRows = [
  {
    id: 'akb-2010-request-hour-2011-general-ticket-lottery',
    generation: null,
    group_relation: 'General public lottery application for seats at the Request Hour 2011 live performances.',
    member_ids: [], member_names_ja: [],
    event_date: '2011-01-05/2011-01-07', known_since: '2010-12-29',
    kind: 'concert_ticket_lottery_application_window',
    source_ids: ['AKB15-S957'], claim_ids: ['AKB15-C953'],
    verification_status: 'official notice confirms a non-first-come general lottery window and planned day-of purchaser identity check; actual draw and price unknown',
    actual_attendance: 'not_applicable until an individual application and result are sourced; the notice is not proof the character applied or won.',
    playability: 'research_only; if a character knows the announcement and meets the application rules available to them, they can apply and later receive an uncertain result; work leave, travel, caregiving and budget can still make a ticket unusable. A non-applicant can follow song rankings elsewhere.',
    related_event_ids: ['akb-2010-request-hour-next-cycle-voting-opens', 'akb-2011-request-hour-100-vote-result-and-hong-kong-screening'],
    scope_note: 'No lottery odds, winning roster, ticket price or complete application requirements were retrieved. Do not equate a voting qualification with a concert ticket.',
  },
  {
    id: 'akb-2011-request-hour-100-vote-result-and-hong-kong-screening',
    generation: null,
    group_relation: 'Four-day countdown concert selected through votes from a 384-song AKB48/SKE48/SDN48/derived-unit list.',
    member_ids: [], member_names_ja: [],
    event_date: '2011-01-20/2011-01-23', known_since: '2011-01-20',
    kind: 'fan_voted_countdown_concert_with_reported_hong_kong_cinema_screening',
    source_ids: ['AKB15-S958', 'AKB15-S959'], claim_ids: ['AKB15-C954', 'AKB15-C955'],
    verification_status: 'official first-day report gives around 270,000 votes and mentions cinemas in Japan and Hong Kong; official catalog supplies four dates and final rank order',
    actual_attendance: 'The report confirms event and a Hong Kong cinema screening was mentioned, but no venue schedule, complete audience or character attendance is identified.',
    playability: 'research_only; a character may attend after a valid ticket result, hear a delayed ranking report, or encounter a local cinema notice only if a supported source later establishes its details. Overseas location, work leave and transport may block live viewing without blocking later interest.',
    related_event_ids: ['akb-2010-request-hour-next-cycle-voting-opens', 'akb-2010-request-hour-2011-general-ticket-lottery'],
    scope_note: 'The official count is approximately 270,000 ballots, not people. The official catalog ranks Heavy Rotation No. 1 and Beginner No. 2; no per-song vote counts or reason for an individual vote is inferred. Hong Kong cinema screening is reported, but its venue/date/time/price/access are unknown.',
  },
  {
    id: 'akb-2011-request-hour-later-microsd-catch-up-release',
    generation: null,
    group_relation: 'Later official home-video product carrying all four Request Hour countdown days and making-of material.',
    member_ids: [], member_names_ja: [],
    event_date: '2011-03-19', known_since: '2011-03-19',
    kind: 'official_concert_archive_product_release',
    source_ids: ['AKB15-S959'], claim_ids: ['AKB15-C955'],
    verification_status: 'official catalog lists a five-MicroSD product, release date, retail price, day ranges and ranked setlist',
    actual_attendance: 'not_applicable; retail catalog metadata is not evidence of purchase, media access or viewing.',
    playability: 'research_only; a character who missed the live countdown may later find a catalog listing, borrow or purchase a copy only if those access conditions fit; affordability, device compatibility and interest are individual.',
    related_event_ids: ['akb-2011-request-hour-100-vote-result-and-hong-kong-screening'],
    scope_note: 'Catalog price was ¥14,096 before tax for five MicroSDs. No local stock, platform compatibility, later availability or character purchase is inferred; no full media is mirrored.',
  },
];

const historyRow = {
  id: 'H185',
  subject: 'Request Hour 2011：384曲投票、抽選入場、香港戲院報道與延後回看',
  year_range: '2010–2011',
  claim_ids: claimRows.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'An official 2010-10-26 notice, available through its indexed full text although direct fetch returned 503, gives the 2011 Request Hour 384-song list, voting window and six eligibility routes, and says the sample site cannot submit votes. A 2010-12-29 official notice sets a later non-first-come concert-ticket lottery window. The official 2011-01-20 report describes around 270,000 votes and says cinema screenings included Hong Kong, without naming venues or a complete audience. The official 2011-03-19 product catalog confirms the four-day archive, Heavy Rotation at No. 1, Beginner at No. 2 and a five-MicroSD retail product. No unique voter counts, per-song vote totals, lottery odds, HK venue details or individual player access are known.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2010-10-26 voting window and six eligibility routes separate from the 2010-12-29 concert-ticket lottery, the four live days, the reported Hong Kong cinema screening and the 2011-03-19 MicroSD archive. Listening samples do not cast votes; a vote route does not grant concert admission; announced screenings do not establish the player attended. Use the official approximate 270,000 vote total only as ballots, never unique people. Preserve No. 1 Heavy Rotation and No. 2 Beginner as final ranks without inventing per-song totals or motives. Allow already-eligible voting, listening without voting, no vote, lottery application/uncertain outcome, missed event, later news, optional archive access, or no interest. Do not make spending, vote quantity, the winning song, or attendance a friendship/affection score. All encounter writing remains research-only until connected to runtime/save/replay and played.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...groupEventRows.map((row) => `${pack}/events.json#${row.id}`),
    `${pack}/events.json#akb-2010-request-hour-next-cycle-voting-opens`,
    `${pack}/events.json#akb-2010-beginner-single-release`,
    'docs/research/akb-2010-request-hour-2011-voting-countdown-and-catch-up-h185.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Source-backed conditional story design only; no runtime, save/replay, vote eligibility, lottery, Hong Kong venue or media playback is implemented or tested.',
};

const expectedCounts = { sources: 955, claims: 951, events: 771, memberEvents: 2875 };
if (sources.length !== expectedCounts.sources || claims.length !== expectedCounts.claims || events.length !== expectedCounts.events || memberEvents.length !== expectedCounts.memberEvents) throw new Error('H185 base counts changed; re-audit before applying');
if (historyMatrix.rows.some((row) => row.id === 'H185')) throw new Error('H185 already exists; refusing to duplicate the research batch');
if (sourceRows.some((row) => sources.some((existing) => existing.id === row.id))) throw new Error('H185 source IDs already exist');
if (claimRows.some((row) => claims.some((existing) => existing.id === row.id))) throw new Error('H185 claim IDs already exist');
if (groupEventRows.some((row) => events.some((existing) => existing.id === row.id))) throw new Error('H185 group-event IDs already exist');
const nextCycleEvent = events.find((row) => row.id === 'akb-2010-request-hour-next-cycle-voting-opens');
if (!nextCycleEvent?.claim_ids?.includes('AKB15-C456')) throw new Error('H185 expected the existing H67 2011-cycle voting event to extend, not duplicate');

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...groupEventRows);
nextCycleEvent.source_ids = [...new Set([...nextCycleEvent.source_ids, 'AKB15-S956'])];
nextCycleEvent.claim_ids = [...new Set([...nextCycleEvent.claim_ids, 'AKB15-C952'])];
nextCycleEvent.verification_status = 'Official indexed notices confirm the 2011-cycle window, 384 songs and six eligibility routes; direct fetch of the original rule page returned HTTP 503. These 2011 rules remain separate from unknown 2010-cycle ballot eligibility and per-route limits.';
nextCycleEvent.actual_attendance = 'not_applicable; vote eligibility and listening samples are not evidence the character voted, attended, or accessed the site.';
nextCycleEvent.playability = 'research_only; a character can use a route only if already eligible, sample music where accessible, discuss songs without voting, or skip. Do not require a new purchase or infer ballot totals from a player’s purchases.';
nextCycleEvent.related_event_ids = [...new Set([...(nextCycleEvent.related_event_ids ?? []), 'akb-2010-beginner-single-release'])];
nextCycleEvent.scope_note = 'This event is the 2011 ballot cycle announced on 2010-10-26: 384 eligible songs and six listed routes; the official sample site is listening-only, not a vote. The 2010 cycle’s own eligibility remains unknown. Exact per-service vote limits, fees, device or country access are not established; no route proves that a character voted.';
historyMatrix.rows.push(historyRow);
historyMatrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.id !== 'H19').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({
  batch: 'H185', sourcesAdded: sourceRows.length, claimsAdded: claimRows.length,
  groupEventsAdded: groupEventRows.length, groupEventsUpdated: 1, memberEventCandidatesAdded: 0, distinctMemberYearsAdded: 0,
  totalSources: sources.length, totalClaims: claims.length, totalGroupEvents: events.length,
  totalMemberEventCandidates: memberEvents.length, historyMatrixRows: historyMatrix.counts.rows,
  historyMatrixChecks: historyMatrix.counts.checks,
}, null, 2));

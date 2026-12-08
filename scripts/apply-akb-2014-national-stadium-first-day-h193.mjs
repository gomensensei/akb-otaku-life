import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const groupEvents = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const newSourceIds = ['AKB15-S1005', 'AKB15-S1006', 'AKB15-S1007', 'AKB15-S1008'];
const newClaimIds = ['AKB15-C1012', 'AKB15-C1013', 'AKB15-C1014', 'AKB15-C1015'];
const newEventIds = [
  'akb-2014-national-stadium-general-ticket-lottery-2014-03-18',
  'akb-2014-national-stadium-no-cinema-and-weather-notice-2014-03-24',
  'akb-2014-national-stadium-akb-solo-performance-2014-03-29',
];
const h193MemberPrefix = 'akb15-member-h193-';
const priorStadium = groupEvents.find((row) => row.id === 'akb-2014-national-stadium-second-day-cancelled-2014-03-30');
const h192Announcement = groupEvents.find((row) => row.id === 'akb-2013-third-kouhaku-future-concerts-announced-2013-12-17');
if (sources.some((row) => newSourceIds.includes(row.id)) || claims.some((row) => newClaimIds.includes(row.id)) || groupEvents.some((row) => newEventIds.includes(row.id)) || memberEvents.some((row) => row.id.startsWith(h193MemberPrefix)) || !priorStadium || !h192Announcement || matrix.rows.some((row) => row.id === 'H193') || matrix.counts.rows !== 193 || matrix.counts.checks !== 192) {
  throw new Error('H193 apply guard failed: source/event may already be present, prerequisite links are missing, or the baseline matrix changed.');
}

sources.push(
  {
    id: 'AKB15-S1005',
    title: 'AKB48官方索引：國立競技場春コン一般售票公告',
    url: 'https://www.akb48.co.jp/news/detailpage/14977',
    published_at: '2014-03-18',
    publication_date_status: 'Official news index and search result show this ticket notice dated 2014-03-18; direct page retrieval currently returns 404, so terms below are transcribed from the official indexed result.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_ticket_notice_indexed_direct_page_unavailable',
    observed_via: 'Official indexed notice lists the March 29/30 spring concerts, 13:00 doors/16:00 start, Kokuritsu Kasumigaoka stadium, 8,800-yen reserved seat, up to four tickets per application, a March 19 10:00–March 21 10:00 lottery application window and result announcement from March 21 at 20:00. It states selection is by lottery, not first-come-first-served. Direct page retrieval returned 404; do not claim application counts or odds.',
    content_sensitivity: 'public ticket conditions and event schedule',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1012'],
  },
  {
    id: 'AKB15-S1006',
    title: 'AKB48官方：國立競技場完售、無戲院中継及天候指引',
    url: 'https://www.akb48.co.jp/news/detailpage/15030',
    published_at: '2014-03-24',
    publication_date_status: 'Official page directly opened and dated 2014-03-24.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_access_and_weather_notice',
    observed_via: 'Directly opened the official notice. It says reserved seats sold out after applications exceeded expectations, no cinema or other relay was planned, a limited number of restricted-view seats remained open for application until March 25 at 15:00, and the stage could only be seen at Kokuritsu. The notice warns that night temperature might fall to about 10°C, the forecast then showed 40% precipitation, umbrellas were prohibited, raincoats would be freely distributed if it rained, dangerous weather or disaster could cancel the show, food was prohibited inside, and gates differed by ticket. These are notice-time conditions, not proof of actual weather or individual access.',
    content_sensitivity: 'public ticket access, weather and venue rules',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1013'],
  },
  {
    id: 'AKB15-S1007',
    title: 'ORICON同期報道：AKB48首次國立單獨公演與55曲演出',
    url: 'https://www.oricon.co.jp/news/2035764/',
    published_at: '2014-03-29T20:50:00+09:00',
    publication_date_status: 'Contemporaneous ORICON report directly opened; timestamp 2014-03-29 20:50 JST.',
    retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_completed_event_report',
    observed_via: 'Directly opened the report. It describes the completed solo concert, reports four hours and 55 songs, says concerts at the stadium had been held by six groups including AKB48, places renovation start in July, attributes a public statement to Takahashi Minami about the stadium’s 56-year history and reports a crowd of 70,000. The reported audience figure is not ticket scans or a count of unique people.',
    content_sensitivity: 'public concert report and attributed stage statement',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1014'],
  },
  {
    id: 'AKB15-S1008',
    title: '日刊スポーツ同期報道：大島優子的石中登場、粉紅旗與92名成員',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140329-1277354.html',
    published_at: '2014-03-29T20:18:00+09:00',
    publication_date_status: 'Contemporaneous Nikkan Sports report directly opened; timestamp 2014-03-29 20:18 JST.',
    retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_opening_and_stage_detail_report',
    observed_via: 'Directly opened the report. It states that pink flags were distributed to fans, the opening song was「転がる石になれ」, Oshima Yuko emerged from a stone and called「暴れるぞ～」, 92 AKB48 members appeared together, and a large bear plush was part of the central stage set. Its 70,000 audience phrase is explicitly a planned mobilization, so the completed-event count is taken from ORICON’s attributed report instead.',
    content_sensitivity: 'public stage design, named member work and reported attendance plan',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1015'],
  },
);

claims.push(
  {
    id: 'AKB15-C1012',
    claim: 'AKB48官方2014-03-18一般售票索引列3月29／30日國立霞ヶ丘陸上競技場公演，兩日13:00開場、16:00開演；指定席8,800円，每次申請最多4張，3月19日10:00至21日10:00受理、21日20:00後公布結果，申請多時抽選決定，非先到先得。原公告直連現回404，故按官方索引記錄；申請數及中選率unknown。',
    source_ids: ['AKB15-S1005'],
    event_date: '2014-03-18',
    known_since: '2014-03-18',
    date_precision: 'Official indexed ticket notice is dated March 18; source page is currently unavailable directly. The application window and event schedule are reported as stated in the indexed notice.',
    verification_status: 'official_indexed_ticket_notice; direct_page_404; lottery_terms_reported; application_volume_and_odds_unknown',
    claim_type: '2014_NATIONAL_STADIUM_GENERAL_TICKET_WINDOW',
    module: 'EVENT_ACCESS_AND_PLAYER_TIME_BUDGET',
    sensitivity: 'public ticket price and sales conditions',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'A lottery application is an option, not a guaranteed ticket or proof the player applied; do not infer affordability from occupation alone.',
  },
  {
    id: 'AKB15-C1013',
    claim: 'AKB48官方3月24日通知稱指定席已完售、未安排戲院等中継，有限死角席申請至3月25日15:00；場館夜間可能約10°C、當時降雨機率預報40%、禁止場內飲食與雨傘，若下雨預備免費雨衣，若危險荒天或災害可取消。這是通知當時預報與規則，不能推成當日實際天氣或玩家參加。',
    source_ids: ['AKB15-S1006'],
    event_date: '2014-03-24',
    known_since: '2014-03-24',
    date_precision: 'Direct official notice dated March 24; 40% precipitation and temperatures are notice-time forecasts, not observed outcomes.',
    verification_status: 'official_access_notice_directly_opened; no_cinema_relay; forecast_and_conditional_cancellation_not_actual_weather',
    claim_type: '2014_NATIONAL_STADIUM_LIVE_ONLY_ACCESS_AND_WEATHER_NOTICE',
    module: 'GEOGRAPHIC_ACCESS_WEATHER_AND_SCHEDULE_CONSTRAINTS',
    sensitivity: 'public ticket availability and safety guidance',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'The venue-only statement describes official live access at that time, not later home video. Raincoat distribution was conditional; no individual ticket or attendance is inferred.',
  },
  {
    id: 'AKB15-C1014',
    claim: 'ORICON於2014-03-29 20:50報道AKB48首次在國立競技場舉行單獨公演，演出約4小時、55首歌曲，並以約7萬人描述現場觀眾；該報亦稱國立已有六個團體舉辦演唱會、場地預計7月起改修，並記高橋みなみ談及球場56年歷史的公開感言。約7萬是報道口徑，不等於掃票數或獨立觀眾人數。',
    source_ids: ['AKB15-S1007'],
    event_date: '2014-03-29',
    known_since: '2014-03-29T20:50:00+09:00',
    date_precision: 'Same-day completed-event report timestamped 20:50 JST; the report does not provide ticket-scan methodology.',
    verification_status: 'contemporaneous_completed_show_report; audience_count_attributed_to_ORICON; no_unique_attendee_count_inferred',
    claim_type: '2014_NATIONAL_STADIUM_AKB48_SOLO_CONCERT_COMPLETION',
    module: 'GROUP_SCALE_LIVE_MILESTONES',
    sensitivity: 'public event scale and attributed public comment',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep the venue’s planned renovation timing in the report’s attributed wording; do not upgrade it to “last concert ever” or infer the player attended.',
  },
  {
    id: 'AKB15-C1015',
    claim: '日刊スポーツ於2014-03-29 20:18報道：開場演出以「転がる石になれ」開始，大島優子從石形裝置登場並喊「暴れるぞ～」；92名AKB48成員被報道為同時登場，現場觀眾獲派粉紅旗。這些是媒體描述的公共舞台內容，非完整實到名冊或每位觀眾的共同反應。',
    source_ids: ['AKB15-S1008'],
    event_date: '2014-03-29',
    known_since: '2014-03-29T20:18:00+09:00',
    date_precision: 'Contemporaneous report timestamped 20:18 JST; exact stage cue timestamps and complete cast names are not supplied.',
    verification_status: 'contemporaneous_named_opening_report; 92_reported_as_onstage; complete_roster_not_named',
    claim_type: '2014_NATIONAL_STADIUM_OPENING_AND_NAMED_STAGE_MOMENT',
    module: 'MEMBER_SPOTLIGHTS_AND_LIVE_SCENE_MEMORY',
    sensitivity: 'public stage work and named public phrase',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Retain the public quote exactly as attributed; do not invent member dialogue to the player or infer private feelings.',
  },
);

groupEvents.push(
  {
    id: 'akb-2014-national-stadium-general-ticket-lottery-2014-03-18',
    generation: null,
    member_ids: [], member_names_ja: [],
    actual_attendance: 'Ticket application terms were announced; selection was by lottery when applications exceeded availability. No application count, odds or player purchase/selection is inferred.',
    playability: 'research_only; a player may consider price, dates, work/school leave and public transport, apply without guarantee, discover the sold-out notice later, or skip the event.',
    event_date: '2014-03-18',
    known_since: '2014-03-18',
    kind: 'national_stadium_general_ticket_lottery_notice',
    source_ids: ['AKB15-S1005'],
    claim_ids: ['AKB15-C1012'],
    group_relation: 'General ticket route for the March 29 solo concert and March 30 group concert, announced separately from the December 2013 future-date reveal.',
    verification_status: 'official_indexed_notice; direct_detail_page_unavailable; lottery_not_first_come',
    scope_note: 'Use the dated indexed notice for the public ticket terms; the direct page currently returns 404. No chance of winning is calculated.',
  },
  {
    id: 'akb-2014-national-stadium-no-cinema-and-weather-notice-2014-03-24',
    generation: null,
    member_ids: [], member_names_ja: [],
    actual_attendance: 'Official notice says reserved seats sold out, no cinema relay was planned, and applications remained open briefly for restricted-view seats. Forecast and rain rules are not actual weather or proof of player access.',
    playability: 'research_only; a distant player unable to travel can wait for a later legal home-video route or learn from news; no contemporaneous cinema relay option is offered by this notice.',
    event_date: '2014-03-24',
    known_since: '2014-03-24',
    kind: 'national_stadium_last_access_and_weather_notice',
    source_ids: ['AKB15-S1006'],
    claim_ids: ['AKB15-C1013'],
    group_relation: 'Final live-access conditions before the March 29/30 concerts; the next-day March 30 cancellation remains a separate event.',
    verification_status: 'official_notice_directly_opened; no_cinema_relay; forecast_and_conditional_safety_rules',
    scope_note: 'Do not claim restricted-view applications succeeded, forecast rain occurred on March 29, raincoats were actually handed out, or the warning predicted the next-day cancellation.',
  },
  {
    id: 'akb-2014-national-stadium-akb-solo-performance-2014-03-29',
    generation: null,
    member_ids: ['akb-person:1cf17106cc30', 'akb-person:b74d55ad9b06'],
    member_names_ja: ['大島優子', '高橋みなみ'],
    actual_attendance: 'The March 29 AKB48 solo concert was held. ORICON reports a four-hour, 55-song show and describes a 70,000-person audience; Nikkan Sports reports 92 members appearing together and pink flags distributed. These attributed reports do not establish ticket scans, a complete cast, or any particular player’s attendance.',
    playability: 'research_only; possible routes include a venue application, a restricted-view last-chance application, news afterward, lawful later home video, another activity, or no encounter. The official notice offered no cinema relay.',
    event_date: '2014-03-29',
    known_since: '2014-03-29T20:18:00+09:00',
    kind: 'completed_akb48_solo_national_stadium_concert',
    source_ids: ['AKB15-S1007', 'AKB15-S1008'],
    claim_ids: ['AKB15-C1014', 'AKB15-C1015'],
    group_relation: 'The completed March 29 AKB48-only concert is distinct from the scheduled March 30 all-group concert, which was canceled for weather; it fulfills one date in the 2013 announcement.',
    related_event_ids: [h192Announcement.id, priorStadium.id],
    verification_status: 'same_day_reports_confirm_completion; audience_and_cast_details_attributed; day_two_cancellation_is_separate',
    scope_note: 'Do not call March 29 canceled or merge its completed performance with March 30. No complete named roster is reconstructed from a reported 92-person simultaneous appearance.',
  },
);

memberEvents.push(
  {
    id: 'akb15-member-h193-2014-national-stadium-oshima-opening',
    generation: 2, cohort: '2期', member_id: 'akb-person:1cf17106cc30', member_name_ja: '大島優子',
    event_date: '2014-03-29', known_since: '2014-03-29T20:18:00+09:00',
    kind: 'member_named_in_contemporaneous_concert_opening_report',
    topic_group: 'oshima_2014_graduation_weather_rescheduled_sequence',
    related_event_id: 'akb-2014-national-stadium-akb-solo-performance-2014-03-29',
    source_ids: ['AKB15-S1007', 'AKB15-S1008'], claim_ids: ['AKB15-C1014', 'AKB15-C1015'],
    verification_status: 'same_day_reports name Oshima in the opening stage detail; this is public work within the existing 2014 graduation/send-off topic, not a new standalone member narrative.',
    content_sensitivity: 'public stage work; no private player relationship inferred',
    member_year_counted: true,
    research_target_tier: 'Shared dated detail within the existing Oshima 2014 graduation sequence; does not create a duplicate annual topic.',
    participation_role: 'At the opening, Oshima Yuko emerged from a stone-shaped stage prop before「転がる石になれ」and called「暴れるぞ～」, as reported by Nikkan Sports and ORICON.',
    playability: 'research_only; whether the player attended, heard the phrase live or later watched an archive is unknown.',
    date_precision: 'Event date is March 29; Nikkan Sports report timestamp is 20:18 JST and ORICON report timestamp is 20:50 JST.',
    scope_note: 'Keep this performance inside the already established 2014 graduation sequence; do not infer a private response or universal fan reaction.',
  },
  {
    id: 'akb15-member-h193-2014-national-stadium-takahashi-history-quote',
    generation: 1, cohort: '1期', member_id: 'akb-person:b74d55ad9b06', member_name_ja: '高橋みなみ',
    event_date: '2014-03-29', known_since: '2014-03-29T20:50:00+09:00',
    kind: 'member_named_in_contemporaneous_concert_report_public_statement',
    topic_group: 'takahashi_2014_national_stadium_history_statement',
    related_event_id: 'akb-2014-national-stadium-akb-solo-performance-2014-03-29',
    source_ids: ['AKB15-S1007'], claim_ids: ['AKB15-C1014'],
    verification_status: 'ORICON same-day report attributes a public stage comment to Takahashi Minami; wording and context are limited to the published paraphrase.',
    content_sensitivity: 'attributed public stage comment; no private relationship inferred',
    member_year_counted: true,
    research_target_tier: 'One separate source-backed public-statement topic for 2014; does not imply the player heard it live.',
    participation_role: 'ORICON reports that Takahashi Minami expressed happiness at being recorded in the stadium’s 56-year history.',
    playability: 'research_only; the player may encounter the remark through a live experience, same-day report or later archive; access is not inferred.',
    date_precision: 'Event date is March 29; the attributed ORICON report is timestamped 20:50 JST.',
    scope_note: 'Do not extend the press-reported public remark into fictional member-to-player dialogue or claim universal fan memory.',
  },
);

const historyRow = {
  id: 'H193',
  subject: '2014-03-29國立競技場AKB48單獨公演：現場限定路徑、石中登場與翌日取消的時間分界',
  year_range: '2014',
  claim_ids: newClaimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Official sources document a lottery ticket window, sold-out reserved seats, a brief restricted-view application, no cinema relay and weather/cold-weather guidance. Same-day ORICON and Nikkan Sports reports confirm the March 29 concert occurred and describe its 55-song/four-hour scale, reported crowd, pink flags, the stone-opening image and named public moments. The March 30 all-group cancellation is a separate already-recorded event; this batch does not complete or infer the remaining 92-person cast.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the March 29 completed AKB48 solo show distinct from the March 30 canceled group show. Attribute the 70,000 audience description to ORICON and do not convert it to ticket scans. Preserve the official indexed ticket page’s direct-404 limit; do not invent lottery odds or seat access. Preserve the official no-cinema notice, notice-time weather forecast, conditional raincoat and safety rules. Name only Oshima Yuko and Takahashi Minami where reports identify them; the reported 92-person stage is not a complete named roster. Oshima’s opening shares the existing 2014 graduation topic; Takahashi’s 56-year-history remark is a separate public-work topic. Research-only; no runtime, save/replay or player attendance verification.',
  evidence: [
    ...newSourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...newClaimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    ...newEventIds.map((id) => `data/research/2026-10-25-akb-milestones/events.json#${id}`),
    ...[`${h193MemberPrefix}2014-national-stadium-oshima-opening`, `${h193MemberPrefix}2014-national-stadium-takahashi-history-quote`].map((id) => `data/research/2026-10-25-akb-milestones/member-events.json#${id}`),
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds four sources, four claims, three group-event rows and two named-member rows; zero new member-years. The 3/29 concert is completed and separate from the 3/30 cancellation; official live access had no cinema relay. No runtime, save/replay or playthrough change.',
};
matrix.rows.push(historyRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, groupEvents);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ sources: newSourceIds.length, claims: newClaimIds.length, group_events: newEventIds.length, member_event_rows: 2, member_years_added: 0, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, null, 2));

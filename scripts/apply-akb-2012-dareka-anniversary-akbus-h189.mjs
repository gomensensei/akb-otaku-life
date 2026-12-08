import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const staged = read(`${chronology}/staged-members.json`);
const discoveries = read(`${pack}/member-discoveries.json`);
const resolutions = read(`${chronology}/identity-resolutions.json`).resolutions;
const coverage = read(`${chronology}/member-year-coverage.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
const expected = { sources: 979, claims: 981, events: 803, memberEvents: 3019 };
if (Object.keys(expected).some((key) => before[key] !== expected[key])) throw new Error(`H189 base changed: ${JSON.stringify(before)}`);
if (!matrix.rows.some((row) => row.id === 'H188') || matrix.rows.some((row) => row.id === 'H189')) throw new Error('H188 must exist and H189 must not already be applied');
for (let i = 980; i <= 985; i++) if (sources.some((row) => row.id === `AKB15-S${i}`)) throw new Error(`Source already exists: AKB15-S${i}`);
for (let i = 982; i <= 987; i++) if (claims.some((row) => row.id === `AKB15-C${i}`)) throw new Error(`Claim already exists: AKB15-C${i}`);

const names = ['板野友美','大島優子','河西智美','柏木由紀','北原里英','倉持明日香','小嶋陽菜','指原莉乃','篠田麻里子','高城亜樹','高橋みなみ','前田敦子','峯岸みなみ','宮澤佐江','横山由依'];
const normalize = (value) => value.normalize('NFKC').replace(/\s/gu, '');
const personByName = new Map([...staged, ...discoveries].map((person) => [normalize(person.name_ja), person]));
const canonicalId = (person) => resolutions.find((row) => row.source_member_id === person.id)?.canonical_member_id ?? person.id;
const mappedNames = new Map();
for (const name of names) {
  const person = personByName.get(normalize(name));
  if (!person) throw new Error(`H189 named participant is not mapped in the unified member registry: ${name}`);
  mappedNames.set(name, { person, id: canonicalId(person) });
}
if (new Set([...mappedNames.values()].map((row) => row.id)).size !== names.length) throw new Error('H189 member lineup contains duplicate canonical identities');
const yearRows = new Set(coverage.member_years.filter((row) => row.year === 2012).map((row) => row.member_id));
const existingTopicGroups = new Set(memberEvents.map((row) => `${row.member_id}|${row.topic_group}`));
const topicGroup = '2012_akbus_handover_shared_roster';
if ([...mappedNames.values()].some(({ id }) => existingTopicGroups.has(`${id}|${topicGroup}`))) throw new Error('H189 shared roster topic already exists for a participant');

const sourcesAdded = [
  {
    id: 'AKB15-S980', title: 'ORICON同期報道：2012年2月「誰かのために」義援金累計與3月11日劇場公演預告',
    url: 'https://www.oricon.co.jp/news/2007140/full/', published_at: '2012-02-18T16:13:00+09:00',
    publication_date_status: 'Contemporaneous ORICON article dated 2012-02-18 16:13 JST, reporting an announcement at the Seibu Dome handshake event.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_named_entertainment_report',
    observed_via: 'Directly accessed ORICON. It reports a project donation amount of ¥585,259,888 for contributions since the prior September and a cumulative ¥1,254,175,973 total through 2012-02-18, to be sent through the Japanese Red Cross. It also reports a plan for 30 vehicles, ten each for 岩手県, 福島県 and 宮城県, and announces March 11 charity performances at the AKB48, SKE48, NMB48 and HKT48 theaters. Keep the new tranche separate from the cumulative total and do not add either to the already reported 2011 subtotals. The article schedules the anniversary events; it does not prove attendance, affordability or a donation by any individual fan.',
    content_sensitivity: 'public project-fundraising report and event schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C982'],
  },
  {
    id: 'AKB15-S981', title: 'AKB48官方公告索引：3月11日劇場公演YouTube LIVE實施決定',
    url: 'https://ameblo.jp/akihabara48/entry-11187603516.html', published_at: '2012-03-09',
    publication_date_status: 'The official AKB48 news archive lists the notice under 2012-03-09; the linked official blog article is currently unavailable to direct retrieval.',
    retrieved_at: '2026-10-29', source_level: 'A_official_notice_title_recovered_from_official_index',
    observed_via: 'The current official AKB48 news archive filtered to 2012-03-10 lists the 2012-03-09 official notice title「3月11日(日) AKB48劇場公演 YouTubeLIVE 実施決定！」and the related project-performance notice. Search indexing identifies the linked official blog entry as this URL. The original article body was not directly retrieved here, so only the scheduled AKB48 Theater YouTube LIVE route is recorded. The index does not establish the stream actually completed, its precise availability, a complete cast, or access outside Japan.',
    content_sensitivity: 'public online-broadcast announcement title and date', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C983'],
  },
  {
    id: 'AKB15-S982', title: 'ORICON同期報道：2012年3月11日四劇場復興支援特別公演',
    url: 'https://www.oricon.co.jp/news/2008260/full/', published_at: '2012-03-11T22:01:00+09:00',
    publication_date_status: 'Contemporaneous ORICON report published on the event date at 22:01 JST.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_named_event_report',
    observed_via: 'Directly accessed ORICON. It reports simultaneous special performances at the AKB48, SKE48, NMB48 and HKT48 theaters, with a relay link to SDN48 at Tokyo Big Sight, where a handshake event was under way. It attributes a combined 282 members to the five groups and reports the one-minute silence at 14:46. At AKB48 Theater, the report says all 90 members, including trainees, saw off attendees with handshakes after the 90-minute performance; this is not a complete named cast or an inference that other groups had the same send-off. ORICON also reports 21:00 donation closing and the day-total in a separate result claim.',
    content_sensitivity: 'public event report with disaster remembrance and attributed participant count', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C984', 'AKB15-C985'],
  },
  {
    id: 'AKB15-S983', title: '映画.com同期報道：2012年3月11日復興支援特別公演與募金方式',
    url: 'https://eiga.com/news/20120312/11/', published_at: '2012-03-12T18:40:00+09:00',
    publication_date_status: 'Contemporaneous event report published 2012-03-12 18:40 JST, the day after the performance.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_event_report',
    observed_via: 'Directly accessed 映画.com. It corroborates the AKB48 Theater and sister-group event, SDN48 relay, 14:46 moment of silence and 282-person group total. It describes footage of prior Tohoku visits, twelve songs, and a donation collection used in place of a fixed admission fee; the exact admission procedure and any ticket/access eligibility are not stated. It reports ¥2,040,515 across the theaters and official shops; do not split the total among sites or count unique donors.',
    content_sensitivity: 'public event report, fundraising and remembrance context', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C984', 'AKB15-C985'],
  },
  {
    id: 'AKB15-S984', title: 'Deview同期報道：東北握手會公開「AKBus」與山元町交付儀式',
    url: 'https://deview.co.jp/News?am_article_id=2010216&set_cookie=2', published_at: '2012-04-14T20:49:00+09:00',
    publication_date_status: 'Contemporaneous Deview report dated 2012-04-14 20:49 JST about the East Japan-area handshake event and vehicle ceremony.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_entertainment_report_with_named_roster',
    observed_via: 'Directly accessed Deview. At the「フライングゲット」「風は吹いている」East Japan-area handshake event at 日本製紙クリネックススタジアム宮城, the report says the completed wrapped「AKBus」fleet was first shown to fans and a presentation ceremony for 山元町 was held. It names 15 AKB48 members at the event and describes a nine-song performance. The report supports that ceremony and the presented vehicle but does not prove all 30 vehicles were handed over at this single event, all local distributions on that date, or that every attendee could participate in the handshake.',
    content_sensitivity: 'public regional event, named participants and municipal vehicle presentation', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C986'],
  },
  {
    id: 'AKB15-S985', title: 'AKB48官方同期回顧：2013年3月支援訪問中AKBus仍在使用',
    url: 'https://www.akb48.co.jp/news/detailpage/10544', published_at: '2013-04-14',
    publication_date_status: 'Official AKB48 news post dated 2013-04-14, retrospectively reporting on the March 11, 2013 support visit and earlier project activity.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_project_report_with_retrospective_reference',
    observed_via: 'Directly accessed the official 2013-04-14 report. While recounting the March 11, 2013 support visit in 亘理町, it says an「AKBus」given the previous year was still operating. This verifies a later reported use of the bus project but does not show that all 30 vehicles were simultaneously operational, that the bus served every resident, or that each of the 2012 recipients used it in the same way.',
    content_sensitivity: 'public project report and community transport follow-up', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C987'],
  },
];

const claimsAdded = [
  {
    id: 'AKB15-C982', claim: 'ORICON於2012-02-18報道，AKB48宣布將此前9月以來的585,259,888円捐款，連同2011年3月底至2012-02-18的累計1,254,175,973円，經日本赤十字社送交災區；同篇預告3月11日四個劇場舉行慈善公演，並計劃向岩手、福島、宮城三縣各贈10輛車。585,259,888円是後續期間金額，1,254,175,973円是累計，不可互加；也不重加H188記錄的2011年募款子項。三縣各10輛是當時計劃，不是2月18日已交付證明。',
    source_ids: ['AKB15-S980'], event_date: '2012-02-18', known_since: '2012-02-18T16:13:00+09:00', date_precision: 'ORICON同期報道時間；累計期間與新增期間均按報道文字記錄，未推算個人捐款或實際受益者數。',
    verification_status: 'contemporaneous_oricon_report; incremental_and_cumulative_amounts_kept_separate; vehicle_fleet_is_a_plan', claim_type: '2012_DAREKA_FUNDRAISING_UPDATE_AND_VEHICLE_PLAN', module: 'LONG_TERM_GROUP_SUPPORT_WITH_NONSPENDING_PATH', sensitivity: 'public aggregate donation, vehicle pledge and performance announcement', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Amounts do not become player scores or player donation requirements. A plan is not a completed delivery or proof of access.',
  },
  {
    id: 'AKB15-C983', claim: 'AKB48官方新聞索引將「3月11日(日) AKB48劇場公演 YouTubeLIVE 實施決定！」列於2012-03-09。現存可讀證據是官方索引中的公告標題與日期；原始部落格正文未能直接取回，因此只記錄「AKB48劇場」直播曾被預告，不記直播時刻、完成狀況、其他劇場同步直播或海外可及性。',
    source_ids: ['AKB15-S981'], event_date: '2012-03-11', known_since: '2012-03-09', date_precision: '官方新聞索引記錄日期；原始文章正文與具體直播條款未取回。',
    verification_status: 'official_notice_title_and_date_recovered_from_archive_index; original_body_unavailable', claim_type: '2012_AKB_THEATER_YOUTUBE_LIVE_ANNOUNCEMENT', module: 'ONLINE_ACCESS_AND_WORK_SCHEDULE_OPTIONALITY', sensitivity: 'public online event notice', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'A stream announcement does not guarantee device, bandwidth, territorial access or successful viewing. Later discovery or missing the event remain valid.',
  },
  {
    id: 'AKB15-C984', claim: 'ORICON於2012-03-11 22:01報道，AKB48、SKE48、NMB48、HKT48於各自劇場同日舉行「東日本大震災復興支援特別公演」，並與在東京ビッグサイト舉行握手會的SDN48中繼連線；報道把五團合計282人與14時46分的一分鐘默哀連在一起。該報導又稱AKB48劇場由包括研究生在內的90名成員於演出後握手送別觀眾；不據此反推完整姓名名單、各姊妹團送別方式或玩家到場。',
    source_ids: ['AKB15-S982','AKB15-S983'], event_date: '2012-03-11', known_since: '2012-02-18', date_precision: '演出日期與同期演後報道時間；2月18日已公告3月11日四劇場慈善活動。',
    verification_status: 'contemporaneous_same_day_oricon_report_corroborated_by_next_day_movie_com_report', claim_type: '2012_FOUR_THEATER_ANNIVERSARY_PERFORMANCE_AND_RELAY', module: 'MULTI_SITE_EVENT_AND_DATE_BOUND_MEMORY', sensitivity: 'public disaster-remembrance event and group participant count', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Allow a character to learn from news, scheduled online announcement, or not at all; do not make grief, attendance or viewing a reward condition.',
  },
  {
    id: 'AKB15-C985', claim: 'ORICON的2012-03-11演後報道稱，四個劇場及國內外官方商店的募款於21時截止，當日合計2,040,515円，包含四個劇場入場費形式的捐款；映画.com描述其為以募款方式代替固定入場費，並報道活動演出12首歌。保留來源用語，不推算獨立捐款者、各店分額或普遍免票／自由入場條件；金額亦不與2012年2月的累計總額重複相加。',
    source_ids: ['AKB15-S982','AKB15-S983'], event_date: '2012-03-11', known_since: '2012-03-11T22:01:00+09:00', date_precision: 'ORICON當日晚間演後報道；總額為報道統計，沒有分場或去重人數。',
    verification_status: 'contemporaneous_event_result_with_second_report_for_donation_admission_mechanism', claim_type: '2012_ANNIVERSARY_EVENT_DONATION_REPORT', module: 'CHARITY_OPTIONALITY_AND_ACCESS_WITHOUT_SPENDING_SCORE', sensitivity: 'public event donations and nominal entry mechanism', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'The event uses a donation route; do not require contribution, travel, fixed admission, or purchasing to participate in the memory.',
  },
  {
    id: 'AKB15-C986', claim: 'Deview同期報道記錄，2012-04-14在日本製紙クリネックススタジアム宮城舉行的「フライングゲット」「風は吹いている」東北握手會活動中，30輛包裝完成的「AKBus」首次向粉絲公開，並舉行向宮城縣山元町的車輛贈呈儀式；報道列15名參加活動的AKB48成員並記錄九首歌的演出。這只證明該活動與山元町儀式，不代表全部30輛同日交付或所有粉絲都能握手。',
    source_ids: ['AKB15-S984'], event_date: '2012-04-14', known_since: '2012-04-14T20:49:00+09:00', date_precision: 'Deview同期報道時間、活動日期、具名15人名單；車隊在該儀式的完整交付進度未知。',
    verification_status: 'contemporaneous_named_event_report; 15_person_reported_roster; full_fleet_delivery_dates_not_established', claim_type: '2012_AKBUS_REVEAL_AND_YAMAMOTO_PRESENTATION', module: 'REGIONAL_HANDSHAKE_EVENT_AND_LATER_SUPPORT_MEMORY', sensitivity: 'public member lineup, regional event and municipal vehicle presentation', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Member names form one shared reported event topic. Do not add member dialogue beyond sourced statements or imply player access to the ceremony.',
  },
  {
    id: 'AKB15-C987', claim: 'AKB48官方2013-04-14支援活動回顧在敘述2013-03-11亘理町訪問時，稱前一年贈送的「AKBus」仍在運行。這是2013年官方報告中的一台／一例後續使用回響，不證明2012年贈出的30輛車全數仍運作，也不推斷居民普遍使用或受益程度。',
    source_ids: ['AKB15-S985'], event_date: '2013-03-11', known_since: '2013-04-14', date_precision: '官方2013-04-14報告回述2013-03-11訪問；用車狀況只按該文措辭保留。',
    verification_status: 'official_followup_report_about_one_year_later; fleetwide_use_unknown', claim_type: '2013_FOLLOWUP_REPORT_ON_AKBUS_OPERATION', module: 'DELAYED_CAUSAL_ECHO_AND_REVISIT', sensitivity: 'public transport-support follow-up', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'This is a delayed report, not an automatic real-time player event or proof of universal effect.',
  },
];

const supportEvents = [
  {
    generation: null, member_ids: [], member_names_ja: [], actual_attendance: 'No player attendance or individual donation inferred; ORICON reports aggregate project amounts and a planned 30-vehicle gift.',
    playability: 'research_only; a character may encounter the dated announcement through a handshake-event news report, local media, a friend, or a later archive; skipping, not donating, or learning years later remain valid.',
    id: 'akb-2012-dareka-fundraising-update-and-vehicle-plan-2012-02-18', group_relation: 'ORICON reports a project fundraising update and plans for vehicle support and March 11 performances.',
    event_date: '2012-02-18', known_since: '2012-02-18T16:13:00+09:00', kind: 'support_project_cumulative_fundraising_and_vehicle_announcement', source_ids: ['AKB15-S980'], claim_ids: ['AKB15-C982'], verification_status: 'contemporaneous ORICON announcement report; vehicle fleet is scheduled/planned',
    related_event_ids: ['akb-2011-dareka-project-aggregate-donation-reported-2011-03-25','akb-2012-dareka-support-special-theater-performance-2012-03-11'],
    scope_note: 'Keep ¥585,259,888 as the later-period figure and ¥1,254,175,973 as the cumulative figure; neither is a player donation or a number of fans. The thirty vehicles are a plan here, not a completed 2012-02-18 delivery.',
  },
  {
    generation: null, member_ids: [], member_names_ja: [], actual_attendance: 'No viewership or completed transmission is confirmed by the archive listing.',
    playability: 'research_only; the character may see the March 9 notice, try to tune in on March 11, miss it due to work/school, have access limitations, or only discover the announcement later. No global reach or successful stream is assumed.',
    id: 'akb-2012-dareka-youtube-live-announced-2012-03-09', group_relation: 'Official archive listing titles a YouTube LIVE announcement for the AKB48 Theater special performance.',
    event_date: '2012-03-11', known_since: '2012-03-09', kind: 'official_youtube_live_schedule_announcement', source_ids: ['AKB15-S981'], claim_ids: ['AKB15-C983'], verification_status: 'official index title and date recovered; original notice body and stream outcome not retrieved',
    related_event_ids: ['akb-2012-dareka-support-special-theater-performance-2012-03-11'],
    scope_note: 'The announcement concerns the AKB48 Theater stream, not a verified online broadcast from all four theaters. Do not infer stream success, replay, regional/device availability, or that the player watched.',
  },
  {
    generation: null, member_ids: [], member_names_ja: [], actual_attendance: 'ORICON reports a day-total of ¥2,040,515, including the four theaters’ admission contributions; it does not establish unique donors or per-site totals.',
    playability: 'research_only; this is an optional public follow-up report. The player may notice it, miss it, donate or not donate; no moral score or member affection is assigned.',
    id: 'akb-2012-dareka-anniversary-donation-result-2012-03-11', group_relation: 'Contemporaneous reports summarize donations collected for the anniversary performances and at official shops.',
    event_date: '2012-03-11', known_since: '2012-03-11T22:01:00+09:00', kind: 'anniversary_event_donation_report', source_ids: ['AKB15-S982','AKB15-S983'], claim_ids: ['AKB15-C985'], verification_status: 'same-day report with next-day corroborating account',
    related_event_ids: ['akb-2012-dareka-support-special-theater-performance-2012-03-11','akb-2012-dareka-fundraising-update-and-vehicle-plan-2012-02-18'],
    scope_note: 'This event-day sum is distinct from the February cumulative project total and earlier 2011 sub-totals. Keep the source’s donation wording and do not invent a free open-entry rule or donor count.',
  },
  {
    generation: null, member_ids: [...mappedNames.values()].map(({ id }) => id), member_names_ja: names, actual_attendance: 'Deview reports a nine-song performance and names these 15 participants; the report does not establish access or handshake eligibility for every attendee.',
    playability: 'research_only; a player in Japan may consider regional travel around work, school, family and transport; a far-away or overseas fan may encounter the bus presentation through media or years-later review. Attendance, handshake access and a specific member conversation are not assumed.',
    id: 'akb-2012-akbus-public-unveiling-and-yamamoto-presentation-2012-04-14', group_relation: 'The wrapped AKBus fleet was unveiled at an East Japan handshake event; the report describes a vehicle presentation ceremony for 山元町.',
    event_date: '2012-04-14', known_since: '2012-04-14T20:49:00+09:00', kind: 'regional_handshake_event_and_vehicle_presentation', source_ids: ['AKB15-S984'], claim_ids: ['AKB15-C986'], verification_status: 'contemporaneous named roster and event report; full 30-vehicle delivery schedule unknown',
    related_event_ids: ['akb-2012-dareka-fundraising-update-and-vehicle-plan-2012-02-18','akb-2013-dareka-akbus-in-service-reported-2013-03-11'],
    scope_note: 'Fifteen source-named members share one event topic. The ceremony for 山元町 does not prove all 30 vehicles were handed over on this day. No invented speech, private feelings, fan access or individual handshake is attached.',
  },
  {
    generation: null, member_ids: [], member_names_ja: [], actual_attendance: 'The official report describes the project in retrospect; it does not provide an attendance count or a complete member roster for the March 11, 2013 visit.',
    playability: 'research_only; a character can discover the later use through a follow-up report, connect it to the 2012 announcement, or never encounter that information.',
    id: 'akb-2013-dareka-akbus-followup-visit-2013-03-11', group_relation: 'Official April 2013 report says an AKBus gifted the previous year remained in operation while recounting the 2013 visit to 亘理町.',
    event_date: '2013-03-11', known_since: '2013-04-14', kind: 'official_followup_report_of_community_vehicle_use', source_ids: ['AKB15-S985'], claim_ids: ['AKB15-C987'], verification_status: 'official report published one month after the visit; one reported bus, not fleetwide status',
    related_event_ids: ['akb-2012-akbus-public-unveiling-and-yamamoto-presentation-2012-04-14'],
    scope_note: 'One reported bus only: this is a concrete delayed echo connecting the 2012 vehicle plan to a later report. Do not generalize the use to all 30 vehicles or claim a measured community-wide outcome.',
  },
];

const existingSpecial = events.find((row) => row.id === 'akb-2012-dareka-support-special-theater-performance-2012-03-11');
if (!existingSpecial) throw new Error('H188 2012 special-performance record is missing');
const unique = (values) => [...new Set(values)];
existingSpecial.known_since = '2012-02-18';
existingSpecial.source_ids = unique([...(existingSpecial.source_ids ?? []), 'AKB15-S980','AKB15-S981','AKB15-S982','AKB15-S983']);
existingSpecial.claim_ids = unique([...(existingSpecial.claim_ids ?? []), 'AKB15-C984']);
existingSpecial.group_relation = 'Official historical chronology, the February 18 advance announcement and same-day reporting establish a four-theater anniversary performance, linked SDN48 relay and the reported combined group participation.';
existingSpecial.actual_attendance = 'ORICON reports a combined count of 282 members across five groups and says 90 AKB48 Theater members, including trainees, saw off attendees. A full named lineup, individual player attendance and other-theater send-off format are not established.';
existingSpecial.verification_status = 'official historical event date enriched by contemporaneous advance announcement, same-day ORICON report and next-day event report; no full roster or completed-stream proof';
existingSpecial.related_event_ids = unique([...(existingSpecial.related_event_ids ?? []), 'akb-2012-dareka-fundraising-update-and-vehicle-plan-2012-02-18','akb-2012-dareka-youtube-live-announced-2012-03-09','akb-2012-dareka-anniversary-donation-result-2012-03-11']);
existingSpecial.scope_note = 'H189 adds contemporaneous evidence to H188’s date-only official retrospective record: four group theaters, SDN48 relay from Tokyo Big Sight, reported combined total 282 and a one-minute silence at 14:46. The official March 9 archive lists an AKB Theater YouTube LIVE announcement, but successful transmission and regional access remain unverified. The 90-person AKB post-show handshake is a reported theater-specific send-off, not a complete cast or a universal access rule. Player attendance remains unknown.';

events.push(...supportEvents);
const memberRowsAdded = [];
for (const name of names) {
  const { person, id } = mappedNames.get(name);
  const canonical = [...staged, ...discoveries].find((row) => canonicalId(row) === id) ?? person;
  const generation = Number(canonical.generation ?? Number(String(canonical.cohort ?? '').match(/^([0-9]+)期/)?.[1]));
  const cohort = canonical.cohort ?? canonical.cohort_labels?.[0] ?? (Number.isFinite(generation) ? `${generation}期` : 'unresolved_cohort');
  const row = {
    id: `akb15-member-h189-akbus-${id.replace(/^akb-(?:person|candidate):/, '')}`,
    generation: Number.isFinite(generation) ? generation : null, cohort, member_id: id, member_name_ja: name,
    event_date: '2012-04-14', known_since: '2012-04-14T20:49:00+09:00', kind: 'member_named_in_regional_akbus_presentation_event_report',
    topic_group: topicGroup, related_event_id: 'akb-2012-akbus-public-unveiling-and-yamamoto-presentation-2012-04-14',
    source_ids: ['AKB15-S984'], claim_ids: ['AKB15-C986'],
    verification_status: 'Deview’s contemporaneous report names this member among 15 AKB48 participants at the East Japan-area event; no individual dialogue or private reaction inferred.',
    content_sensitivity: 'public event roster and activity only', member_year_counted: yearRows.has(id),
    research_target_tier: 'One shared regional event topic for each source-named participant; no standalone personal highlight is required.',
    participation_role: 'Named among the 15 AKB48 members at the 2012-04-14 East Japan handshake event where the wrapped AKBus fleet was unveiled and a presentation ceremony for 山元町 was reported.',
    playability: 'research_only; the player may encounter local event coverage, travel near the event if life circumstances permit, or learn about it later. No access or individual handshake is assumed.',
    date_precision: 'Contemporaneous report names event date and 15 participants; exact individual schedule and handshake access are not separately documented.',
    scope_note: 'Shared group work only. No invented member speech, personal feelings, fan interaction, private affection, or claim that all 30 vehicles were handed over at this one event.',
  };
  memberRowsAdded.push(row);
  memberEvents.push(row);
}

const sourcePaths = sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`);
const claimPaths = claimsAdded.map((row) => `${pack}/claims.json#${row.id}`);
const eventPaths = [...supportEvents.map((row) => `${pack}/events.json#${row.id}`), `${pack}/events.json#${existingSpecial.id}`];
const memberPaths = memberRowsAdded.map((row) => `${pack}/member-events.json#${row.id}`);
const matrixRow = {
  id: 'H189', subject: '2012–2013年「誰かのために」：周年公演、募款、AKBus交付與後續使用回響', year_range: '2012–2013',
  claim_ids: claimsAdded.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'The 2012-02-18 report separates a ¥585,259,888 later-period donation from the ¥1,254,175,973 cumulative amount and announces 30 vehicles plus the March 11 theater performances. A dated official index lists an AKB Theater YouTube LIVE announcement; actual delivery is unverified. Same-day and next-day reports document four theater performances, SDN48 relay, a reported group count of 282, the 14:46 silence, and a ¥2,040,515 event-day donation total. Deview documents the April 14 AKBus unveiling and Yamamoto Town presentation with 15 named members. An April 2013 official report later says an AKBus remained in service. All member and player routes remain research-only.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Do not add the ¥585,259,888 tranche to the ¥1,254,175,973 cumulative figure or re-add 2011 component reports. Keep the March 9 official-index YouTube notice as a scheduled AKB Theater stream only; no completed broadcast or universal access inference. Preserve simultaneous AKB/SKE/NMB/HKT theater locations, SDN relay from Tokyo Big Sight, the reported 282 cross-group count, 14:46 one-minute silence and the separate event-day donation total. Do not infer unique donors, full member cast or player access from reports. The 2012-04-14 source lists 15 participants at the stadium handshake event and a presentation ceremony for 山元町, but not all-fleet handover that day. Treat the 2013 official account as one delayed use report, not proof of 30 operational vehicles or measured community impact. Fifteen named members share one sourced activity topic; no invented dialogue, grief spectacle, private feeling, purchase reward, member affection, runtime, save/replay or playable status.',
  evidence: [...sourcePaths, ...claimPaths, ...eventPaths, ...memberPaths], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds six sources, six claims, five group events and fifteen shared member event rows; enriches the existing H188 2012 performance record. Adds no verified member-years and does not implement the broadcast, event-access, donation or memory branches.',
};
matrix.rows.push(matrixRow);
matrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

const reportPath = 'docs/research/akb-2012-dareka-anniversary-and-akbus-h189.md';
const report = `# H189 — 2012–2013年「誰かのために」：周年公演、AKBus與延後回響\n\n**狀態：research-only。** 本批補上H188提到的2012周年公演與募款線，再沿同一批車輛追到2013年官方回顧。未接runtime、存檔或replay；沒有遊戲實玩證據。\n\n## 史實時間線\n\n- **2012-02-18：捐款總額與後續承諾。** ORICON在西武ドーム全国握手会當日報道：2011年9月後的新一輪捐款為585,259,888円，2011年3月底至當日累計1,254,175,973円，將透過日本赤十字社送往災區。同篇預告岩手、福島、宮城三縣各10輛車，以及3月11日在AKB48、SKE48、NMB48、HKT48各劇場舉辦慈善公演。新增期間金額與累計額不可互加；2011年已報告的子項亦不可再加一次。車輛在這日仍是計劃。\n- **2012-03-09：線上觀看公告。** AKB48官方新聞索引列出「3月11日(日) AKB48劇場公演 YouTubeLIVE 實施決定！」。原始部落格正文未能直接取回，因此只確認官方索引列出該公告；它只說AKB48劇場直播預定，不證明直播順利完成、全姊妹劇場同播或日本以外可看。\n- **2012-03-11：多個場地同時舉行周年公演。** ORICON同日報道AKB48、SKE48、NMB48、HKT48在各自劇場演出，與正在東京ビッグサイト握手的SDN48中繼連線；報道稱五團合計282人，並記錄14時46分一分鐘默哀。ORICON另稱AKB48劇場90名成員（包括研究生）在90分鐘演出後握手送別觀眾，沒有列全體姓名。映画.com報道演出包括十二首歌，募款方式取代固定入場費；沒有足夠資料補完票務資格或自由入場規則。\n- **2012-03-11：當日募款統計。** ORICON報道四個劇場和官方商店在21時截止收款，當日合計2,040,515円，包含四劇場入場費形式的捐款。這是活動日統計，與2月的累計捐款及2011年的子項分開，不換算獨立捐款者或各場地份額。\n- **2012-04-14：AKBus在宮城公開。** Deview報道「フライングゲット」「風は吹いている」東北握手會在日本製紙クリネックススタジアム宮城舉行，包裝完成的AKBus車隊首度公開，並舉行向山元町的車輛贈呈儀式。報道列15名活動成員並記有九首歌演出。它不證明全部30輛車同日在同一儀式交付，也沒有建立每位到場者都能參加握手。\n- **2013-03-11活動、2013-04-14官方回顧：** 官方回顧描述2013年3月11日亘理町的支援訪問，稱前一年贈送的AKBus仍在運行。這是官方報告的一個延後使用紀錄，不代表30輛車全數仍運作或已測得全社區影響。\n\n## 可衍生的玩家遭遇（未進runtime）\n\n1. **從握手會新聞得知累計捐款：** 角色可能在2月握手會後看新聞、從朋友處聽到、只注意到握手名單，或完全沒看到。捐款額是團體統計，不要求玩家捐款或購買唱片。\n2. **錯過直播也算一種記憶：** 3月9日公告後，學生可能有補習、照顧者要顧家、輪班工作者無法離崗；海外角色可能缺少可用頻寬或服務。角色可嘗試觀看、只看到公告、錯過、或多年後在檔案中發現；不假設直播成功、地區支援或有可回看的存檔。\n3. **場地與交通會改變活動選項：** 3月11日是四個城市劇場、東京ビッグサイト握手活動及線上公告交錯的一天。地點、工作／學校、家庭責任和票務資訊會影響角色選擇，但不把城市內距離等同必能入場。默哀、到場與捐款均非忠誠度測驗。\n4. **地方握手會看到實際支援物件：** 4月14日接觸AKBus報道的角色可能關心握手活動，也可能只記得新歌、工作或交通新聞；有空的人可考慮前往東北、沒時間的人可從報道得知、其他人可不接觸。15位成員只共享一項有來源的活動題材，不追加私人對話。\n5. **一年後才看見用途回響：** 角色可以在2013年官方回顧中讀到一台AKBus仍在運作，再把它連回去年新聞；也可只看到新聞標題，或永遠不發現。這種延後回響不推成30車全數成功，也不以捐款金額作個人結局。\n\n## 成員與證據邊界\n\n- Deview在4月14日同期報道列出15名參與成員：${names.join('、')}。每人共用「地方握手活動／AKBus公開與山元町贈呈」這一個題材；沒有補寫個人台詞、握手內容或私下感受。15人的2012年已在覆蓋索引中有已核年記錄，所以本批新增0個已核人年；完整人年分母仍unknown。\n- 2012年3月11日報道的282是五團合計數；90是AKB48劇場的演後握手送別人數，不是成員姓名清單。前田敦子、岩田華怜、大島優子及高橋みなみ的公開情緒／發言只在報道中被歸因記錄，未改編成可消費的悲傷橋段或個人獎勵。\n- YouTube公告來自官方索引的標題和日期；原文未取回。沒有把預告寫成成功直播，亦無推定海外地區、裝置、收看回放或玩家出席。\n- AKBus於2月是計劃，4月有公開與山元町贈呈儀式，2013官方報道只說一台仍在運行。30輛逐台交付日期、各自治體使用情況及社區結果母數unknown。\n- History matrix新增H189；本批所有情境仍research-only，未改0.11 runtime、存檔或replay。\n\n## 來源\n\n${sourcePaths.map((path) => `- \`${path}\``).join('\n')}\n- [ORICON：2月18日累計義援金與3月11日公演公告](https://www.oricon.co.jp/news/2007140/full/)\n- [AKB48官方新聞索引：YouTubeLIVE公告列於2012年3月9日](https://www.akb48.co.jp/news/?date=2012-03-10)\n- [ORICON：3月11日四劇場同時舉行復興支援公演](https://www.oricon.co.jp/news/2008260/full/)\n- [映画.com：周年公演、募款方式與十二首歌](https://eiga.com/news/20120312/11/)\n- [Deview：AKBus公開與山元町贈呈儀式](https://deview.co.jp/News?am_article_id=2010216&set_cookie=2)\n- [AKB48官方：2013年亘理町回訪與AKBus後續使用](https://www.akb48.co.jp/news/detailpage/10544)\n- [AKB48官方「誰かのために」專案歷史頁](https://www.akb48.co.jp/darekanotameni/)\n\n**新增資料：** 6個來源、6條主張、5個新團體事件（更新H188的2012特別公演一列）、15筆共享成員題材、0個新核實人年。玩法與玩家記憶分支尚未接runtime。\n`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

for (const source of sourcesAdded) sources.push(source);
for (const claim of claimsAdded) claims.push(claim);
write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);

console.log(JSON.stringify({
  batch: 'H189', before,
  after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length },
  added: { sources: sourcesAdded.length, claims: claimsAdded.length, groupEvents: supportEvents.length, sharedMemberRows: memberRowsAdded.length, verifiedMemberYears: 0 },
  updated: { existingSpecialPerformance: existingSpecial.id },
  roster: memberRowsAdded.map(({ member_name_ja, member_id, member_year_counted }) => ({ member_name_ja, member_id, member_year_counted })),
  matrix: matrix.counts,
}, null, 2));

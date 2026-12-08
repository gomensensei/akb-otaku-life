import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const findPerson = (name) => {
  const matches = stagedMembers.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error('Expected exactly one canonical identity for ' + name + '; found ' + matches.length);
  return matches[0];
};
const ids = (names) => names.map((name) => findPerson(name).id);

const theaterDebuts = ['野田陽菜乃', '平野ひかる', '髙橋彩香', '寺田美咲', '山田杏華'];
const bandMembers = ['岡部麟', '髙橋彩音', '長久玲奈', '高岡薫', '山田菜々美', '舞木香純', '下青木香鈴'];
const ssaNamedRoles = [...new Set([...bandMembers, '髙橋彩音', '山田杏華', '中野郁海'])];

const newSources = [
  {
    id: 'AKB15-S839', title: 'AKB48 Team 8官方：2017 Request Hour「47の素敵な街へ」第2位及三周年公演宣布',
    url: 'https://www.akb48team8.jp/news/list/20170122-136911222334755.php', published_at: '2017-01-22',
    publication_date_status: 'Official notice dated January 22, 2017; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_result_and_future_event_announcement_directly_opened',
    observed_via: 'The official notice says 「47の素敵な街へ」 ranked second at the January 22 Request Hour final performance. It attributes a short stage remark about Team 8 performing like number one to 倉野尾成美, then reports a surprise announcement of the April 3 AKB48 Theater third-anniversary performance and the April 2 Saitama Super Arena eve event. This is a reported member statement and event announcement, not a universal fan response or proof of anyone’s attendance.',
    content_sensitivity: 'public stage result and attributed member remark; player knowledge/access not inferred', claims: ['AKB15-C839'],
  },
  {
    id: 'AKB15-S840', title: 'AKB48 Team 8官方：三周年前夜祭標題、兩場時刻及節目預告',
    url: 'https://www.akb48team8.jp/news/kanto/20170302-160954873398644.php', published_at: '2017-03-02',
    publication_date_status: 'Official notice dated March 2, 2017; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_event_schedule_directly_opened',
    observed_via: 'The notice schedules two April 2 concerts at Saitama Super Arena, with all Team 8 members planned for the main concert. It describes school-club-style booths, a pre-show stage hosted by Topリード with Team A guest 田北香世子, a 「なつかしブンブンソング」 matinee and a nine-member Kanto-area evening performance. The notice is a plan, not evidence that every announced segment completed.',
    content_sensitivity: 'public event schedule; named scheduled roles are not treated as completed attendance', claims: ['AKB15-C840'],
  },
  {
    id: 'AKB15-S841', title: 'AKB48 Team 8官方：三周年前夜祭售票、隨機祭典分區及參加規則',
    url: 'https://www.akb48team8.jp/news/kanto/20170316-591438971039211.php', published_at: '2017-03-16',
    publication_date_status: 'Official notice dated March 16, 2017; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_ticketing_and_booth_access_notice_directly_opened',
    observed_via: 'The notice lists ¥7,800 reserved seats, up to two tickets per application, March 17–19 applications, lottery if oversubscribed, result timing, identity checks, and no transfer. At event entry, a randomly distributed pass assigned one of four zones; each participant could choose one booth within that zone. Booths were planned for one hour after doors opened, and a queue would close at the stated end time. The notice supplies no applicant denominator or success probability. The assignment is described as random; equal odds are not stated.',
    content_sensitivity: 'public ticketing and timed booth rules; no personal outcome or lottery odds inferred', claims: ['AKB15-C841'],
  },
  {
    id: 'AKB15-S842', title: 'AKB48 Team 8官方：三周年前夜祭埼玉超級競技場完場回顧',
    url: 'https://www.akb48team8.jp/report/kanto/20170427-358811657695090.php', published_at: '2017-04-27',
    publication_date_status: 'Official retrospective dated April 27 for the April 2 event; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_post_event_report_directly_opened',
    observed_via: 'The official report confirms the April 2 event and says all 47 Team 8 members assembled. It reports 20 club-themed booths, including wheelchair basketball and boccia, the matinee nostalgic-song segment, a musical collaboration with 東京ゲゲゲイ whose performers were selected by audition, and the first live-band challenge by 「ザ・エイトルズ」. It names 髙橋彩音 as center for 「シュートサイン」 and documents her local Saitama role; the article also schedules the musical feature for a May CS Family Gekijo broadcast, but no exact air date or completed broadcast was verified here.',
    content_sensitivity: 'public event report, named stage roles and attributed scenes; no individual player access inferred', claims: ['AKB15-C842'],
  },
  {
    id: 'AKB15-S843', title: 'AKB48 Team 8官方：三周年記念特別公演及五位成員劇場初出演',
    url: 'https://www.akb48team8.jp/report/kanto/20170502-875586714734653.php', published_at: '2017-05-02',
    publication_date_status: 'Official retrospective dated May 2 for the April 3 performance; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_theater_anniversary_post_event_report_directly_opened',
    observed_via: 'The report confirms that the third-anniversary special performance took place at AKB48 Theater on April 3, that this was the first time all 47 Team 8 members gathered there, and that 野田陽菜乃、平野ひかる、髙橋彩香、寺田美咲、山田杏華 made their theater debuts. It names 「7時12分の初恋」 as their unit song and reports that 野田陽菜乃 showed tears during self-introduction. This is one official report’s account; no generalized audience reaction, private dialogue or player attendance is inferred.',
    content_sensitivity: 'public performance and attributed onstage scene; no private motive or player access inferred', claims: ['AKB15-C843'],
  },
  {
    id: 'AKB15-S844', title: 'AKB48 Team 8官方：3rd Anniversary Book先行及一般發售安排',
    url: 'https://www.akb48team8.jp/news/list/20170317-773415114366764.php', published_at: '2017-03-17',
    publication_date_status: 'Official-site search result exposed the notice text and publication date; direct page fetch returned cache miss.', retrieved_at: '2026-10-28',
    source_level: 'A_official_anniversary_book_schedule_search_index_only',
    observed_via: 'The official indexed notice schedules an April 2 Saitama pre-sale and April 10 general release of a 132-page Team 8 third-anniversary book at ¥1,300 tax included. The indexed contents list an individual directory, member essays/questionnaires, a 2016 April–2017 March chronicle and memorable scenes, plus a newcomer conversation. The page body was not directly retrieved in this review; stock, actual release, regional availability and player purchase or reading remain unknown.',
    content_sensitivity: 'public publication schedule and product metadata; purchase/access not inferred', claims: ['AKB15-C844'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C839', claim: 'AKB48 Team 8官方2017年1月22日公告記錄〈AKB48グループ リクエストアワー セットリストベスト100 2017〉最終公演中「47の素敵な街へ」獲第2位，並公告4月3日AKB48劇場三周年公演及4月2日埼玉超級競技場前夜祭。公告歸因倉野尾成美一段台上說話；不把它推成全場觀眾一致信念，也不推定玩家知情或到場。',
    source_ids: ['AKB15-S839'], event_date: '2017-01-22', known_since: '2017-01-22', date_precision: 'Official result and announcement dated January 22; no individual vote count or player participation inferred.',
    verification_status: 'verified_official_request_hour_result_and_future_announcements; attributed remark only', claim_type: 'GROUP_SONG_RESULT_AND_ANNIVERSARY_ANNOUNCEMENT', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official report summarized; no lyrics reproduced',
  },
  {
    id: 'AKB15-C840', claim: 'Team 8官方2017年3月2日將4月2日埼玉超級競技場前夜祭排為晝、夜兩場，公告兩場主場演出預定全員參與，並列入場前祭典攤位、Topリード主持的前座、晝場「なつかしブンブンソング」及夜場關東九人演出。此為計劃；僅由4月27日完場回顧能確認當日活動。',
    source_ids: ['AKB15-S840'], event_date: '2017-03-02', scheduled_event_date: '2017-04-02', known_since: '2017-03-02', date_precision: 'Official schedule announcement; scheduled cast/segments remain separate from April 27 outcome report.',
    verification_status: 'verified_official_schedule; no completion or player attendance inferred', claim_type: 'ANNIVERSARY_EVE_SCHEDULE', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official notice summarized',
  },
  {
    id: 'AKB15-C841', claim: 'Team 8官方2017年3月16日票務公告列埼玉前夜祭指定席7,800円、每次最多申請兩張、3月17日至19日受理、超額時抽選及身分核對規則。場內祭典入場時隨機分派四區參加證，持證者可在指定區內選一個攤位；攤位時間為各場開場後一小時，排隊未完成亦按時結束。公告未列申請人數、席位分母或中選率，且沒有說明四區等機率。',
    source_ids: ['AKB15-S841'], event_date: '2017-03-16', scheduled_event_date: '2017-04-02', known_since: '2017-03-16', date_precision: 'Ticket and booth conditions are from a pre-event notice; actual applications, results, and player eligibility are unknown.',
    verification_status: 'verified_official_ticket_rules_and_random_zone_one_booth_time_limit; no odds inferred', claim_type: 'TICKET_AND_TIMED_BOOTH_ACCESS_RULES', module: 'EVENT_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official notice summarized; no probability invented',
  },
  {
    id: 'AKB15-C842', claim: 'Team 8官方4月27日回顧確認4月2日前夜祭在埼玉超級競技場舉行、全47名成員集結，包含20種部活主題攤位、輪椅籃球／ボッチャ體驗、前座歌曲及「ザ・エイトルズ」首次樂隊挑戰。報告另記錄中野郁海擔任與東京ゲゲゲイ合作音樂劇女主角、該演出經試鏡選出，以及髙橋彩音在當地場次的中心角色和鋼琴／鍵盤等台上位置。音樂劇只預告5月CS放送，確切日期及播出完成狀態未核。',
    source_ids: ['AKB15-S842'], event_date: '2017-04-02', known_since: '2017-04-27', date_precision: 'The official retrospective confirms the April 2 event; it schedules a May broadcast without an exact date or proof of completion.',
    verification_status: 'verified_official_completed_ssa_event_and_named_roles; later_broadcast_schedule_only', claim_type: 'COMPLETED_ANNIVERSARY_EVE_EVENT_AND_MEMBER_ROLES', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official report summarized; audience response attributed to report',
  },
  {
    id: 'AKB15-C843', claim: 'Team 8官方5月2日回顧確認2017年4月3日在AKB48劇場舉行三周年特別公演，並稱該日是47名成員首次全員聚集於該劇場。野田陽菜乃、平野ひかる、髙橋彩香、寺田美咲、山田杏華五人當日劇場初出演，於「7時12分の初恋」同台；文章另報野田陽菜乃在自我介紹時落淚。此為被報道的公開台上場面，不補造原因以外的私情、觀眾共識或玩家到場。',
    source_ids: ['AKB15-S843'], event_date: '2017-04-03', known_since: '2017-05-02', date_precision: 'The May 2 retrospective confirms the April 3 completed performance and named theater-debut group.',
    verification_status: 'verified_official_completed_theater_event_and_five_named_debuts', claim_type: 'COMPLETED_THEATER_ANNIVERSARY_AND_FIRST_APPEARANCE', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official article summarized; no private dialogue reproduced',
  },
  {
    id: 'AKB15-C844', claim: 'Team 8官方2017年3月17日網站索引預告《AKB48 Team 8 3rd Anniversary Book》於4月2日前夜祭先行發售、4月10日一般發售，132頁、定價1,300円含稅，並預告2016年4月至2017年3月編年回顧與新人對談等內容。原頁本次cache miss；只記錄發售安排，不確認實際發售、庫存、海外／地域供應或玩家購買與閱讀。',
    source_ids: ['AKB15-S844'], event_date: '2017-03-17', scheduled_event_date: '2017-04-02/2017-04-10', known_since: '2017-03-17', date_precision: 'Official search-index text only; actual publication and access not independently confirmed.',
    verification_status: 'official_search_index_publication_schedule_only; direct page and player access unknown', claim_type: 'ANNIVERSARY_BOOK_PUBLICATION_SCHEDULE', module: 'MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official search-index text reviewed; direct page unavailable',
  },
];

const ev = (row) => ({ generation: null, playability: 'research_only', ...row });
const newEvents = [
  ev({
    id: 'akb-2017-team8-request-hour-rank-and-anniversary-announcement', group_relation: '「47の素敵な街へ」於2017 Request Hour排名、倉野尾成美的官方歸因台上發言及雙周年活動公布。',
    member_ids: ids(['倉野尾成美']), member_names_ja: ['倉野尾成美'], event_date: '2017-01-22', known_since: '2017-01-22', kind: 'request_hour_song_result_and_team8_anniversary_announcement',
    source_ids: ['AKB15-S839'], claim_ids: ['AKB15-C839'], verification_status: 'Official notice reports the number-two result and future April 2/3 events.',
    actual_attendance: 'Source documents the result/show and announcement, not any individual fan’s attendance or knowledge.',
    scope_note: '倉野尾成美的短句為官方文章歸因的台上說話；不可泛化為所有粉絲的共同反應。',
    announced_event_ids: ['akb-2017-team8-ssa-third-anniversary-eve-scheduled', 'akb-2017-team8-theater-third-anniversary-scheduled'],
  }),
  ev({
    id: 'akb-2017-team8-ssa-third-anniversary-eve-scheduled', group_relation: 'さいたまスーパーアリーナ三周年前夜祭的預定兩場演出與祭典攤位、前座內容。',
    member_ids: [], member_names_ja: [], event_date: '2017-03-02', known_since: '2017-03-02', scheduled_event_date: '2017-04-02', kind: 'team8_third_anniversary_eve_schedule',
    source_ids: ['AKB15-S840', 'AKB15-S841'], claim_ids: ['AKB15-C840', 'AKB15-C841'], verification_status: 'Official March schedule and ticket notice; completion is separately established by the April 27 retrospective.',
    actual_attendance: 'Planned show only. No ticket draw success, travel, entry, selected zone, or player participation is inferred.',
    scope_note: 'Two performances at 11:00 and 17:30 were scheduled; ticket terms and booth rules belong to the event access path, not a guaranteed player route.',
    related_event_ids: ['akb-2017-team8-ssa-third-anniversary-eve-completed'],
  }),
  ev({
    id: 'akb-2017-team8-ssa-third-anniversary-eve-completed', group_relation: '2017年4月2日Team 8三周年前夜祭於さいたまスーパーアリーナ舉行；官方報告稱47人集結。',
    member_ids: ids(ssaNamedRoles), member_names_ja: ssaNamedRoles, reported_participant_count: 47, event_date: '2017-04-02', known_since: '2017-04-27', kind: 'team8_third_anniversary_ssa_festival_concert_completed',
    source_ids: ['AKB15-S842'], claim_ids: ['AKB15-C842'], verification_status: 'Official retrospective confirms the event and all-47 gathering; named IDs here represent only the cited featured roles, not a complete cast roster.',
    actual_attendance: 'The report confirms group event completion and states 47 Team 8 members gathered; no individual attendee list beyond named roles, ticket outcomes, booth selection or player access is inferred.',
    scope_note: 'Twenty booths, a one-zone/one-booth limited event path, a selected musical, a local Saitama center role and the first 「ザ・エイトルズ」 band challenge are distinct public segments. All 47 is a reported headcount, not a reconstructed personal roster.',
    named_roles: [
      { member_name_ja: '中野郁海', role: '東京ゲゲゲイ collaboration musical heroine; performers selected by audition' },
      { member_name_ja: '髙橋彩音', role: 'Saitama-area role; center for 「シュートサイン」; keyboard/piano roles noted in the report' },
      { members: bandMembers, role: '「ザ・エイトルズ」 first live-band challenge; instruments are only assigned where named in the report' },
      { member_name_ja: '山田杏華', role: 'matinee performance of 「FIRST LOVE」' },
    ],
    related_event_ids: ['akb-2017-team8-ssa-third-anniversary-eve-scheduled', 'akb-2017-team8-theater-third-anniversary-completed', 'akb-2017-team8-anniversary-book-scheduled', 'akb-2017-team8-musical-broadcast-scheduled'],
  }),
  ev({
    id: 'akb-2017-team8-theater-third-anniversary-scheduled', group_relation: '2017年1月22日先行公告的4月3日AKB48劇場三周年特別公演。',
    member_ids: [], member_names_ja: [], event_date: '2017-01-22', known_since: '2017-01-22', scheduled_event_date: '2017-04-03', kind: 'team8_theater_anniversary_performance_announcement',
    source_ids: ['AKB15-S839'], claim_ids: ['AKB15-C839'], verification_status: 'Official future event announcement; completed performance and debut roster are established separately by the May 2 retrospective.',
    actual_attendance: 'Schedule only. No fan ticket route or individual player access is documented in this source.',
    scope_note: 'Do not conflate the announcement with the April 3 completed show or its five theater debuts.',
    related_event_ids: ['akb-2017-team8-theater-third-anniversary-completed'],
  }),
  ev({
    id: 'akb-2017-team8-theater-third-anniversary-completed', group_relation: '2017年4月3日AKB48劇場三周年特別公演；官方報告稱首次有47名Team 8成員全員在該劇場集結。',
    member_ids: ids(theaterDebuts), member_names_ja: theaterDebuts, reported_participant_count: 47, event_date: '2017-04-03', known_since: '2017-05-02', kind: 'team8_theater_third_anniversary_and_five_theater_debuts',
    source_ids: ['AKB15-S843'], claim_ids: ['AKB15-C843'], verification_status: 'Official retrospective confirms the completed show, the first all-47 gathering at AKB48 Theater, and the five named theater debuts.',
    actual_attendance: 'The article confirms a completed group event and five named stage debuts; no individual fan entry, ticket result or viewing is inferred.',
    scope_note: 'Only the five named debut members are attached as member IDs. Forty-seven is the official reported gathering count; this event record does not claim a reconstructed full personal roster. 「7時12分の初恋」 is their named unit song.',
    unit_song: '7時12分の初恋', debut_member_ids: ids(theaterDebuts), debut_member_names_ja: theaterDebuts,
    related_event_ids: ['akb-2017-team8-theater-third-anniversary-scheduled', 'akb-2017-team8-ssa-third-anniversary-eve-completed'],
  }),
  ev({
    id: 'akb-2017-team8-anniversary-book-scheduled', group_relation: 'Team 8 3rd Anniversary Book先行與一般發售安排，可能為周年活動的延後回看入口。',
    member_ids: [], member_names_ja: [], event_date: '2017-03-17', known_since: '2017-03-17', scheduled_event_date: '2017-04-02/2017-04-10', kind: 'team8_third_anniversary_book_publication_schedule',
    source_ids: ['AKB15-S844'], claim_ids: ['AKB15-C844'], verification_status: 'Official-site search-index notice only; direct page, release completion, stock and access are unverified.',
    actual_attendance: 'A product and publication schedule, not evidence of purchase, delivery or player reading.',
    scope_note: 'The index describes a 132-page book with an April 2016–March 2017 chronicle and newcomer conversation. It is an optional hypothetical way to encounter past scenes later; do not imply the player owns it.',
  }),
  ev({
    id: 'akb-2017-team8-musical-broadcast-scheduled', group_relation: '官方前夜祭回顧預告東京ゲゲゲイ合作音樂劇於5月在CS Family Gekijo播出。',
    member_ids: ids(['中野郁海']), member_names_ja: ['中野郁海'], event_date: '2017-04-27', known_since: '2017-04-27', scheduled_event_date: '2017-05', kind: 'team8_anniversary_musical_cs_broadcast_schedule',
    source_ids: ['AKB15-S842'], claim_ids: ['AKB15-C842'], verification_status: 'A May broadcast was scheduled in an official post-event report; exact date, completion, regional access and reception remain unknown.',
    actual_attendance: 'Broadcast schedule only; no air date, subscription access, local carriage or player viewing is established.',
    scope_note: 'This is a possible delayed media route, not proof the program aired on schedule or reached every region.',
  }),
];

const makeMemberRow = (info) => {
  const person = findPerson(info.name);
  const theater = info.date === '2017-04-03';
  return {
    id: 'akb15-member-h147-' + info.slug + '-' + person.id.slice('akb-person:'.length),
    generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: info.name,
    event_date: info.date, known_since: theater ? '2017-05-02' : '2017-04-27',
    kind: info.kind, topic_group: info.topicGroup, related_event_id: info.eventId,
    source_ids: info.sourceIds, claim_ids: info.claimIds,
    verification_status: 'H147 official Team 8 report supports this dated public activity for ' + info.name + '. ' + info.note,
    content_sensitivity: 'public_group_event_or_named_stage_role; no private dialogue or player access inferred',
    member_year_counted: true, research_target_tier: 'other_generation_8_topic_research_reference',
    playability: 'research_only; the player may be in another region or life stage, miss the event, see partial coverage later, follow another member, defer or skip; no member-to-player feeling is inferred',
    date_precision: 'Official retrospective confirms a date-specific 2017 performance/role; this does not establish a formal accession date or continuous membership interval.',
    scope_note: info.note,
  };
};
const newMemberEvents = [
  ...bandMembers.map((name) => makeMemberRow({
    name, slug: 'ssa-band', date: '2017-04-02', eventId: 'akb-2017-team8-ssa-third-anniversary-eve-completed',
    topicGroup: 'akb_2017_team8_ssa_first_live_band_shared_topic', kind: 'official_named_member_first_live_band_challenge',
    sourceIds: ['AKB15-S842'], claimIds: ['AKB15-C842'],
    note: 'Named by the official report as part of 「ザ・エイトルズ」 first live-band challenge; instruments are not assigned beyond the report’s explicit credits. Shared group topic, not an invented individual highlight.',
  })),
  makeMemberRow({
    name: '髙橋彩音', slug: 'ssa-saitama-center', date: '2017-04-02', eventId: 'akb-2017-team8-ssa-third-anniversary-eve-completed',
    topicGroup: 'akb_2017_team8_ssa_saitama_home_stage_center', kind: 'official_named_local_center_stage_role',
    sourceIds: ['AKB15-S842'], claimIds: ['AKB15-C842'],
    note: 'The report calls her the Saitama representative and says she centered 「シュートサイン」, chose songs for the Kanto-area members, and received a letter from her parents during the night show. These are article-reported stage details, not a private player relationship.',
  }),
  makeMemberRow({
    name: '山田杏華', slug: 'ssa-first-love', date: '2017-04-02', eventId: 'akb-2017-team8-ssa-third-anniversary-eve-completed',
    topicGroup: 'akb_2017_team8_ssa_new_member_first_love_role', kind: 'official_named_new_member_solo_song_role',
    sourceIds: ['AKB15-S842'], claimIds: ['AKB15-C842'],
    note: 'The official report identifies 「FIRST LOVE」 as her first performance and names her in the song. This dated stage role does not establish formal accession timing.',
  }),
  makeMemberRow({
    name: '中野郁海', slug: 'ssa-musical-heroine', date: '2017-04-02', eventId: 'akb-2017-team8-ssa-third-anniversary-eve-completed',
    topicGroup: 'akb_2017_team8_ssa_tokyo_gegegay_musical_audition', kind: 'official_named_musical_heroine_role',
    sourceIds: ['AKB15-S842'], claimIds: ['AKB15-C842'],
    note: 'The official report names her as the musical heroine and says performers were chosen by audition. The full participant roster and individual audition result for other members are not inferred.',
  }),
  ...theaterDebuts.map((name) => makeMemberRow({
    name, slug: 'theater-debut', date: '2017-04-03', eventId: 'akb-2017-team8-theater-third-anniversary-completed',
    topicGroup: 'akb_2017_team8_first_47_theater_gathering_and_five_debuts', kind: 'official_member_first_akb48_theater_performance',
    sourceIds: ['AKB15-S843'], claimIds: ['AKB15-C843'],
    note: 'The official May 2 report names ' + name + ' among five members making an AKB48 Theater debut on April 3 and lists 「7時12分の初恋」 as their shared unit song. This is one shared debut topic, not a personal reaction invented for the member.',
  })),
];

if (newSources.length !== 6 || newClaims.length !== 6 || newEvents.length !== 7 || newMemberEvents.length !== 15) {
  throw new Error('H147 row contract mismatch: ' + newSources.length + ' sources, ' + newClaims.length + ' claims, ' + newEvents.length + ' events, ' + newMemberEvents.length + ' member rows.');
}
if (newClaims.some((row) => row.source_ids.some((id) => !newSources.some((source) => source.id === id)))) throw new Error('H147 claim references missing source.');
if (newEvents.some((row) => row.claim_ids.some((id) => !newClaims.some((claim) => claim.id === id)))) throw new Error('H147 event references missing claim.');
if (newMemberEvents.some((row) => !findPerson(row.member_name_ja))) throw new Error('H147 member row has no canonical identity.');

const oldSourceIds = new Set(sources.map((row) => row.id));
const oldClaimIds = new Set(claims.map((row) => row.id));
const oldEventIds = new Set(events.map((row) => row.id));
const oldMemberIds = new Set(memberEvents.map((row) => row.id));
const sourcesUpserted = upsert(sources, newSources);
const claimsUpserted = upsert(claims, newClaims);
const eventsUpserted = upsert(events, newEvents);
const memberEventsUpserted = upsert(memberEvents, newMemberEvents);
const countedRows = newMemberEvents.filter((row) => row.member_year_counted);
for (const row of countedRows) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2017])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific Team 8 ' + row.kind + '; no formal accession, departure or continuous interval inferred',
    source_ids: row.source_ids, verification_status: row.verification_status,
    scope: 'This source supports activity on the stated 2017 date only; it does not establish formal accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H147'), {
  id: 'H147', subject: '2017年Team 8三周年前夜祭與AKB48劇場五位成員初出演', year_range: '2017',
  claim_ids: newClaims.map((row) => row.id), claim_source: pack + '/claims.json',
  research_status: 'Six official sources cover the January Request Hour result/future announcement, the scheduled April 2 two-show event, ticket/identity rules and randomized four-zone one-booth time limit, the completed SSA event with its 47-person reported gathering and named stages, the April 3 completed theater show and five named theater debuts, and an indexed-only anniversary book schedule. A seventh group-event row separates the May CS broadcast plan from a completed broadcast. Fifteen sourced member rows cover a shared band challenge, selected named SSA roles, and the five theater debuts; they do not reconstruct an unnamed 47-person roster. Ticket results, exact booth assignment distribution, player travel/entry, full personal attendance roster, book release/access, and CS broadcast completion remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保留AKB15-S839–S844／C839–C844與7項群體事件；分開1月22日Request Hour第2名與周年活動公布、4月2日預定及完場、4月3日劇場公告及完成演出。售票7,800円、每次最多兩張、超額抽選、本人核對、入場隨機四區選一攤位及一小時結束按官方原規則記載，不推中選率或等分機率。前夜祭全47人是官方報告的人數，不反向拼造完整姓名名冊。記錄「ザ・エイトルズ」、髙橋彩音、山田杏華、中野郁海的具名舞台角色；劇場五位初出演者為野田陽菜乃、平野ひかる、髙橋彩香、寺田美咲、山田杏華，並列「7時12分の初恋」。書籍索引原頁cache miss、5月CS播出只見預告；玩家購票／赴場／選區／購書／收看均unknown。只新增來源支持的日期活動切片，不推定連續在籍區間；內容仍research-only，不接runtime／存檔／replay。',
  evidence: [pack + '/sources.json', pack + '/claims.json', pack + '/events.json', pack + '/member-events.json', 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2017-team8-third-anniversary-h147.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. The source’s 47-person gathering count is preserved without manufacturing a full named roster. Member rows are limited to 15 sourced roles/topics; the five theater debuts share one event topic. Schedules, completed shows, later media plans and player access remain distinct.',
}];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(pack + '/sources.json', sourcesUpserted);
write(pack + '/claims.json', claimsUpserted);
write(pack + '/events.json', eventsUpserted);
write(pack + '/member-events.json', memberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h147-apply-summary.json', {
  batch: 'H147', sources_added: 6, claims_added: 6, group_events_added: 7, member_event_rows_added: newMemberEvents.length,
  sources_inserted_this_run: newSources.filter((row) => !oldSourceIds.has(row.id)).length,
  claims_inserted_this_run: newClaims.filter((row) => !oldClaimIds.has(row.id)).length,
  group_events_inserted_this_run: newEvents.filter((row) => !oldEventIds.has(row.id)).length,
  member_event_rows_inserted_this_run: newMemberEvents.filter((row) => !oldMemberIds.has(row.id)).length,
  counted_member_rows: countedRows.length, distinct_counted_members: new Set(countedRows.map((row) => row.member_id)).size,
  theater_debut_members: theaterDebuts, shared_band_members: bandMembers,
  batch_member_year_pairs: [...new Set(countedRows.map((row) => row.member_id + ':' + row.event_date.slice(0, 4)))].length,
  official_reported_ssa_roster_count: 47, full_named_roster_reconstructed: false,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, research_only: true,
});
console.log(JSON.stringify({ batch: 'H147', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h147_rows: newMemberEvents.length, distinct_counted_members: new Set(countedRows.map((row) => row.member_id)).size, theaterDebuts, matrix: matrix.counts }));

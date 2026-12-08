import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const personId = (name) => `akb-person:${createHash('sha256').update(name).digest('hex').slice(0, 12)}`;

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');

const newSources = [
  {
    id: 'AKB15-S782',
    title: 'AKB48 Team 8官方：全国巡演逐場檔案及「公演終了」狀態',
    url: 'https://www.akb48team8.jp/news/list/20141222-03.php',
    published_at: '2014-12-22',
    publication_date_status: 'The official archive page is dated December 22, 2014 but contains later additions, including 2021 updates; individual entry update dates are not exposed.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_maintained_tour_archive_directly_opened',
    observed_via: 'The official Team 8 tour archive labels the first five announced stops—Komatsu on Dec 23, Nagasaki on Dec 28, Kofu on Jan 12, Kurayoshi on Feb 14 and Asahikawa on Mar 1—as 公演終了, and also lists the later Hyogo show and April 3 anniversary concert. This is a currently maintained retrospective index; the date when each completion label was added is not shown, and the index alone gives no full cast or player attendance.',
    content_sensitivity: 'public_tour_completion_index; retrospective knowledge date and individual access remain unknown',
    claims: ['AKB15-C771'],
  },
  {
    id: 'AKB15-S783',
    title: 'AKB48 Team 8官方：石川全國巡演初日完成報告',
    url: 'https://www.akb48team8.jp/report/list/20141226-01.php',
    published_at: '2014-12-26',
    publication_date_status: 'Official Team 8 post-event report is dated December 26, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_first_tour_show_report_directly_opened',
    observed_via: 'The official recap says the Dec 23 Komatsu opening had two full-house shows and 16 named Team 8 participants. It reports 29 songs, local representative 北玲名 leading MC, 長久玲奈 playing guitar on 「GIVE ME FIVE!」, 横道侑里 using tap dance in 「RIVER」, 岡部麟 doing an impromptu portrait performance, and a phone-only filming segment during 「制服の羽根」. Images taken in that section were later requested for a planned original video; the report does not establish the resulting video was completed or that every attendee supplied images.',
    content_sensitivity: 'public_group_performance; crowd claim attributed to official report; no private reactions inferred',
    claims: ['AKB15-C772', 'AKB15-C773'],
  },
  {
    id: 'AKB15-S784',
    title: 'AKB48 Team 8官方：甲府公演現場公布第六站兵庫',
    url: 'https://www.akb48team8.jp/news/list/20150112-01.php',
    published_at: '2015-01-12',
    publication_date_status: 'Official Team 8 announcement is dated January 12, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_additional_tour_stop_announcement_directly_opened',
    observed_via: 'The official notice says a sixth tour location, Kobe, was announced during the Jan 12 Kofu concert. A life-size panel of Hyogo representative 山田菜々美 appeared during the final greeting to reveal the location; the report does not say the member herself was physically present for that reveal. The March 8 date was announced while its start time remained undecided.',
    content_sensitivity: 'public_schedule_announcement; no physical appearance inferred from a standee/panel',
    claims: ['AKB15-C774'],
  },
  {
    id: 'AKB15-S785',
    title: 'AKB48 Team 8官方：兵庫全國巡演完場、具名節目及名單',
    url: 'https://www.akb48team8.jp/report/list/20150312-01.php',
    published_at: '2015-03-12',
    publication_date_status: 'Official Team 8 post-event report is dated March 12, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_hyogo_tour_post_event_report_directly_opened',
    observed_via: 'The official report confirms the March 8 Kobe concert, attributes about 2,000 visitors to that report, and lists 16 performers. It notes a shoe flying from 山田菜々美 during 「ヘビーローテーション」, a 27-song setlist, and an official on-stage announcement for the Kyoto tour stop. The audience count and description are the publisher’s report, not an independently audited count or a universal fan reaction.',
    content_sensitivity: 'public_group_performance; light stage mishap retained as reported context, not humiliation or penalty',
    claims: ['AKB15-C775'],
  },
  {
    id: 'AKB15-S786',
    title: 'AKB48 Team 8官方：結成1周年記念公演完成報告',
    url: 'https://www.akb48team8.jp/report/list/20150409-01.php',
    published_at: '2015-04-09',
    publication_date_status: 'Official Team 8 post-event report is dated April 9, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_team8_anniversary_completed_report_directly_opened',
    observed_via: 'The official recap confirms the April 3 Tokyo Dome City Hall anniversary concert, states all Team 8 members gathered and attributes more than 2,000 attendees. It records 山田菜々美 performing her AKBINGO!-originated self-composed 「15の春」 with 太田奈緒 on piano, 小栗有以 centering 「47の素敵な街へ」, 吉田華恋’s first public appearance as the newly selected Fukuoka representative, and ten named members first performing 「汚れている真実」. A one-year short documentary screened after the concert; the full version was only planned for later YouTube release in this report.',
    content_sensitivity: 'public_group_anniversary_and_member_work; reported attendance attributed; no viewer access inferred',
    claims: ['AKB15-C777', 'AKB15-C778'],
  },
  {
    id: 'AKB15-S787',
    title: 'AKB48 Team 8官方：結成1周年公演預告與成員公開留言',
    url: 'https://www.akb48team8.jp/news/list/20150214-01.php',
    published_at: '2015-02-14',
    publication_date_status: 'Official Team 8 announcement is dated February 14, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_anniversary_schedule_and_attributed_comments_directly_opened',
    observed_via: 'The official notice schedules an April 3, 2015 Tokyo Dome City Hall concert and says all members are planned to participate. It publishes attributed comments from 京都府 representative 太田奈緒 and 鳥取県 representative 中野郁海. These are public comments about the scheduled concert, not proof of attendance or a guarantee that the full cast ultimately appeared.',
    content_sensitivity: 'public_schedule_and_attributed_member_comments; not reused as player-directed dialogue',
    claims: ['AKB15-C776'],
  },
  {
    id: 'AKB15-S788',
    title: 'AKB48 Team 8官方：1st Anniversary Book規格及發售安排',
    url: 'https://www.akb48team8.jp/news/list/20150330-01.php',
    published_at: '2015-03-30',
    publication_date_status: 'Official Team 8 announcement is dated March 30, 2015 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_anniversary_book_product_announcement_directly_opened',
    observed_via: 'The official notice announces a 100-page full-colour 「AKB48 Team 8 1st Anniversary Book」 at 1,000 yen before tax, first sale at the April 3 anniversary venue and planned later AKS mail order, AKB Shop and tour-venue availability. Its listed sections include a 365-day photo chronicle, member introductions, hometown notes, fashion checks, quotes and anecdotes; the announcement does not prove a player bought or read a copy.',
    content_sensitivity: 'public_product_metadata; no purchase or individual fan access inferred',
    claims: ['AKB15-C779'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C771',
    claim: 'Team 8官方巡演檔案目前把2014-12-23石川、12-28長崎、2015-01-12山梨、02-14鳥取及03-01北海道五個最初公布場次標為「公演終了」；這是後來維護的檔案完成標記，更新日期未逐項列明。',
    source_ids: ['AKB15-S780', 'AKB15-S782'],
    event_date: '2014-12-23/2015-03-01',
    known_since: 'unknown; current official archive includes retrospective completion labels and was updated through 2021',
    date_precision: 'The five original event dates are published in the November 2014 announcement; the maintained archive marks them complete without per-entry update dates.',
    verification_status: 'official_schedule_crosschecked_against_current_official_completed_status_index; index update timing unknown',
    scope: 'Use the archive to distinguish completed tour stops from the original schedule. Do not use its later page state as proof that fans knew the completion outcomes in 2014–2015.',
  },
  {
    id: 'AKB15-C772',
    claim: 'AKB48 Team 8官方2014-12-26完場報告稱，12月23日石川小松首演舉行13:00及17:00兩場，兩場均「滿員御礼」，16名成員列入出演名單，合計演出29曲。觀眾數與滿場描述按官方報告歸因。',
    source_ids: ['AKB15-S783'],
    event_date: '2014-12-23',
    known_since: '2014-12-26',
    date_precision: 'The post-event report gives the show date, both start times and a 16-name cast; it does not give a separately audited attendance count.',
    verification_status: 'official_post_event_report_directly_opened; publisher-reported full-house status retained as attribution',
    scope: 'Treat the two-show opening as completed history, not proof of any player ticket, travel or sightline.',
  },
  {
    id: 'AKB15-C773',
    claim: '石川首演報告具名記錄北玲名帶領地元MC、長久玲奈在「GIVE ME FIVE!」彈結他、横道侑里以踢踏舞帶領「RIVER」、岡部麟即興畫肖像；「制服の羽根」設手機限定拍攝環節並徵求照片製作原創影片，報告只證明企劃提出，未證成品完成。',
    source_ids: ['AKB15-S783'],
    event_date: '2014-12-23',
    known_since: '2014-12-26',
    date_precision: 'All named moments are in the official report published three days after the event.',
    verification_status: 'officially_named_public_stage_roles; photo-to-video completion not established',
    scope: 'Share a single group-stage topic across named performers; do not imply every attendee took a photo, provided an image, or appeared in a later video.',
  },
  {
    id: 'AKB15-C774',
    claim: 'Team 8官方2015-01-12公告在甲府公演尾聲宣布全國巡演第六站為兵庫縣神戶，預定3月8日舉行；揭曉時出現的是山田菜々美等身大立牌，公告未稱她本人在台上。',
    source_ids: ['AKB15-S784'],
    event_date: '2015-01-12',
    known_since: '2015-01-12',
    date_precision: 'The official notice dates the announcement and lists the March 8 date; start time was still pending.',
    verification_status: 'official_additional_stop_schedule_directly_opened; panel appearance not treated as member physical presence',
    scope: 'Use the hometown reveal as a scheduling story only; avoid assigning Yamada a stage performance at the announcement.',
  },
  {
    id: 'AKB15-C775',
    claim: 'AKB48 Team 8官方2015-03-12回顧確認3月8日神戶兵庫公演完成，報告稱約2,000人入場並列16名出演者；山田菜々美代表兵庫參與，官方亦以「ヘビーローテーション」演出中鞋飛出的插曲描述現場，並公布下一站京都。',
    source_ids: ['AKB15-S785'],
    event_date: '2015-03-08',
    known_since: '2015-03-12',
    date_precision: 'The official follow-up report is dated four days after the completed concert and supplies a named 16-member cast.',
    verification_status: 'official_completed_performance_report; attendance estimate attributed to official publisher',
    scope: 'Retain the shoe incident as one reported live-stage mishap; do not turn it into ridicule, harm, a penalty or a universal audience reaction.',
  },
  {
    id: 'AKB15-C776',
    claim: 'Team 8官方2015-02-14公布4月3日於TOKYO DOME CITY HALL舉行結成一周年公演，當時預定全員參加；太田奈緒及中野郁海的公開留言只反映各自當時對預定公演的說法。',
    source_ids: ['AKB15-S787'],
    event_date: '2015-04-03',
    known_since: '2015-02-14',
    date_precision: 'The scheduled concert date and venue are clear; the announcement explicitly says all-member attendance was planned.',
    verification_status: 'official_scheduled_full_team_concert_and_attributed_comments; actual completion verified separately',
    scope: 'Keep announcement, member comment, final performance and player access as separate knowledge states.',
  },
  {
    id: 'AKB15-C777',
    claim: 'AKB48 Team 8官方2015-04-09回顧確認4月3日一周年公演在TOKYO DOME CITY HALL完成，報告記全體47名成員集結及超過2,000名觀眾；46名成員參與學園短劇，新福岡代表吉田華恋其後首次公開登台並唱「ロマンスかくれんぼ」。',
    source_ids: ['AKB15-S786'],
    event_date: '2015-04-03',
    known_since: '2015-04-09',
    date_precision: 'The official recap provides the concert date and distinguishes the 46-member skit from the later 47-member group performance.',
    verification_status: 'official_completed_anniversary_report; audience count and group wording attributed to publisher',
    scope: 'A one-year group milestone is not proof that every player attended or knew the new member’s identity on the event day.',
  },
  {
    id: 'AKB15-C778',
    claim: '一周年公演回顧記錄山田菜々美演唱由《AKBINGO!》企劃誕生的自作曲「15の春」，太田奈緒伴奏，小栗有以擔任「47の素敵な街へ」Center；十名具名成員首次披露「汚れている真実」，官方列該曲收錄於5月20日發售的40th單曲「僕たちは戦わない」。',
    source_ids: ['AKB15-S786'],
    event_date: '2015-04-03',
    known_since: '2015-04-09',
    date_precision: 'The report directly names the performers/roles and dates the future single release.',
    verification_status: 'officially_named_member_work_and_first_performance; no member-private interpretation inferred',
    scope: 'Preserve the publicly documented creative and performance roles as one event; do not infer personal relationships or unsourced rehearsal stories.',
  },
  {
    id: 'AKB15-C779',
    claim: 'Team 8官方2015-03-30公布一周年紀念書為100頁全彩、定價1,000円未稅，先於4月3日公演場地發售，之後預定網購、秋葉原店及巡演場次供應；內容包含365日相片編年、成員介紹與家鄉資料、名言及逸事等，公告不證明玩家購買或讀過。',
    source_ids: ['AKB15-S788'],
    event_date: '2015-03-30',
    known_since: '2015-03-30',
    date_precision: 'The official product announcement supplies publication date, price, format and planned distribution channels.',
    verification_status: 'official_product_announcement_directly_opened; availability outcomes not inferred',
    scope: 'Use as optional delayed memory/archive access; do not require purchase or treat a later book as what a fan knew in 2014.',
  },
];

const findPerson = (name) => stagedMembers.find((row) => row.name_ja === name);
const ota = findPerson('太田奈緒');
if (!ota) {
  stagedMembers.push({
    id: personId('太田奈緒'), name_ja: '太田奈緒', source_ids: ['AKB15-S783', 'AKB15-S785', 'AKB15-S786', 'AKB15-S787'],
    source_row: null, cohort: 'チーム8', source_membership_status: 'unknown', visible_from: null, joined_at: null,
    last_enrolled_at: null, last_enrolled_original: null, departure_type: 'unknown', promotion_date_original: null,
    verification_status: 'H135 official Team 8 reports identify 太田奈緒 as Kyoto representative and document dated public activity in 2014–2015; no formal accession, departure or continuous interval inferred',
    eligible_for_runtime: false, content_sensitivity: 'public_member_metadata', valid_from: null, valid_to: null,
    membership_years_verified: [], membership_intervals_verified: [],
  });
}

const ishikawaNames = ['岡部麟', '本田仁美', '藤村菜月', '横道侑里', '服部有菜', '山本亜依', '橋本陽菜', '北玲名', '長久玲奈', '近藤萌恵里', '永野芹佳', '太田奈緒', '山田菜々美', '山本瑠香', '大西桃香', '濵咲友菜'];
const hyogoNames = ['岡部麟', '本田仁美', '清水麻璃亜', '髙橋彩音', '吉川七瀬', '小栗有以', '小田えりな', '佐藤栞', '左伴彩佳', '近藤萌恵里', '永野芹佳', '太田奈緒', '山田菜々美', '山本瑠香', '大西桃香', '濵咲友菜'];
const anniversaryNames = ['坂口渚沙', '横山結衣', '谷川聖', '佐藤七海', '本田仁美', '横道侑里', '永野芹佳', '山田菜々美', '中野郁海', '倉野尾成美', '太田奈緒', '小栗有以', '吉田華恋'];
for (const name of [...ishikawaNames, ...hyogoNames, ...anniversaryNames]) if (!findPerson(name)) throw new Error(`Missing canonical Team 8 identity: ${name}`);

const newEvents = [
  {
    id: 'akb-2014-2015-team8-first-tour-five-original-stops-completion-index', generation: null,
    group_relation: 'Team 8首輪全國巡演最初五站，由2014年末跨入2015年。',
    member_ids: [], member_names_ja: [], event_date: '2014-12-23/2015-03-01', known_since: 'unknown',
    kind: 'official_tour_archive_marks_original_five_stops_completed', source_ids: ['AKB15-S782'], claim_ids: ['AKB15-C771'],
    verification_status: 'Current official tour archive marks all five originally announced stops as 公演終了; per-entry update/knowledge dates are not shown.',
    actual_attendance: 'The maintained official archive labels the five dated stops as completed. It does not supply final casts or prove any individual player attended.',
    playability: 'research_only; local venue proximity, leave, family plans and lottery outcomes may shape a fictional route; archive discovery can happen later and non-attendance remains valid',
    scope_note: 'The page is a later maintained archive, not evidence that a fan knew every result at the original schedule date. Hyogo was announced later as an additional sixth location and is recorded separately.',
    related_event_ids: ['akb-2014-team8-first-national-tour-ishikawa-opening', 'akb-2015-team8-hyogo-tour-show'],
  },
  {
    id: 'akb-2014-team8-first-national-tour-ishikawa-opening', generation: null,
    group_relation: 'Team 8「47の素敵な街へ」首輪全國巡演於石川小松開幕，安排兩場、地方代表MC、演奏與觀眾手機拍攝段落。',
    member_ids: ishikawaNames.map(personId), member_names_ja: ishikawaNames, event_date: '2014-12-23', known_since: '2014-12-26',
    kind: 'completed_first_tour_show_with_full_reported_cast', source_ids: ['AKB15-S783'], claim_ids: ['AKB15-C772', 'AKB15-C773'],
    verification_status: 'Official post-event report confirms two shows, full-house status as publisher-reported, 16 named performers and the reported setlist.',
    actual_attendance: 'The official report describes both shows as full and lists a 16-member cast; it does not identify an individual player, ticket result or whether the planned audience-photo video was completed.',
    playability: 'research_only; a nearby Hokuriku fan may consider the holiday shows, follow an official photo segment, or only read a later recap; travel and ticket access remain personal and uncertain',
    scope_note: '近藤萌恵里 is listed but the official report says she appeared for only part of the show. Other listed members share one group topic; highlighted stage roles remain source-attributed.',
    related_event_ids: ['akb-2014-2015-team8-first-tour-five-original-stops-completion-index'],
  },
  {
    id: 'akb-2015-team8-hyogo-sixth-tour-stop-announced', generation: null,
    group_relation: '甲府公演尾聲公布兵庫為全國巡演第六站，使用兵庫代表山田菜々美的等身大立牌揭曉地點。',
    member_ids: [], member_names_ja: [], event_date: '2015-01-12', known_since: '2015-01-12',
    kind: 'official_sixth_tour_location_announcement', source_ids: ['AKB15-S784'], claim_ids: ['AKB15-C774'],
    verification_status: 'Official announcement directly opened; panel/standee is not counted as a physical member appearance.',
    actual_attendance: 'The official notice records the added Kobe date and says the reveal used a life-size panel; it does not document a member personally appearing at the announcement.',
    playability: 'research_only; a Hyogo fan can hear a hometown stop is coming, decide whether to try for a future ticket, or wait for schedule details',
    scope_note: 'Do not count a standee as a member appearance. This is a venue announcement, not the March concert itself.',
    related_event_ids: ['akb-2015-team8-hyogo-tour-show'],
  },
  {
    id: 'akb-2015-team8-hyogo-tour-show', generation: null,
    group_relation: 'Team 8兵庫公演於神戶完成；官方報告寫約2,000人入場，山田菜々美代表兵庫，並公布下一站京都。',
    member_ids: hyogoNames.map(personId), member_names_ja: hyogoNames, event_date: '2015-03-08', known_since: '2015-03-12',
    kind: 'completed_hyogo_tour_show_and_next_stop_announcement', source_ids: ['AKB15-S785', 'AKB15-S782'], claim_ids: ['AKB15-C775'],
    verification_status: 'Official post-event report confirms completion and lists 16 performers; approximately 2,000 attendance is attributed to the official recap.',
    actual_attendance: 'The official recap reports the March 8 concert, about 2,000 visitors and a 27-song setlist. It documents a shoe flying during 山田菜々美’s 「ヘビーローテーション」 performance and a Kyoto stop announcement; these are the report’s public-stage account.',
    playability: 'research_only; a Hyogo resident may have a local route, while a distant fan may follow the later report or miss the announcement; no ticket odds or player reaction is known',
    scope_note: 'Treat the shoe incident as one reported live mishap, not a source of ridicule or a penalty. Shared cast does not mean every player met or watched every performer.',
    related_event_ids: ['akb-2015-team8-hyogo-sixth-tour-stop-announced', 'akb-2015-team8-first-anniversary-concert'],
  },
  {
    id: 'akb-2015-team8-first-anniversary-concert-scheduled', generation: null,
    group_relation: 'Team 8官方預告於TOKYO DOME CITY HALL舉行一周年特別公演，當時計劃全員出演。',
    member_ids: [], member_names_ja: [], event_date: '2015-04-03', known_since: '2015-02-14',
    kind: 'official_anniversary_concert_announcement', source_ids: ['AKB15-S787'], claim_ids: ['AKB15-C776'],
    verification_status: 'Official scheduled event and attributed comments; actual performance is separately confirmed by April follow-up.',
    actual_attendance: 'The February notice says all Team 8 members were planned to participate and publishes two attributed comments. It does not establish tickets, attendance or the final performance.',
    playability: 'research_only; a first-year fan may treat the anniversary as a checkpoint, try for a ticket, follow a live-viewing option if later verified, wait for recap, or skip it',
    scope_note: 'Do not turn the member comments into authentic dialogue with the player or a guarantee about the final cast.',
    related_event_ids: ['akb-2015-team8-first-anniversary-concert', 'akb-2015-team8-anniversary-book-announced'],
  },
  {
    id: 'akb-2015-team8-first-anniversary-concert', generation: null,
    group_relation: 'Team 8一周年公演把地方代表、AKBINGO!企劃延伸、劇場曲、新成員初披露及成長紀錄影像放在同一場演出。',
    member_ids: anniversaryNames.map(personId), member_names_ja: anniversaryNames, event_date: '2015-04-03', known_since: '2015-04-09',
    kind: 'completed_first_anniversary_concert_and_new_unit_debut', source_ids: ['AKB15-S786'], claim_ids: ['AKB15-C777', 'AKB15-C778'],
    verification_status: 'Official report confirms the completed show, all 47 Team 8 members gathered, named stage roles, a first performance by a ten-member unit, and a date-limited debut by new Fukuoka representative 吉田華恋.',
    actual_attendance: 'The official report attributes more than 2,000 attendees and says all 47 gathered. It distinguishes 46 members in the opening school skit from the later performance with 吉田華恋. A one-year short documentary screened after the concert; its full online release was only planned in the report.',
    playability: 'research_only; a fan can follow the team as a whole, focus on a hometown representative, learn about a new member later, or encounter the anniversary through recap/book rather than attend',
    scope_note: 'Only individually named roles in the report are candidate member topics; the remaining full-team roster is not reconstructed from this summary.',
    related_event_ids: ['akb-2015-team8-first-anniversary-concert-scheduled', 'akb-2015-team8-anniversary-book-announced'],
  },
  {
    id: 'akb-2015-team8-anniversary-book-announced', generation: null,
    group_relation: 'Team 8官方公布一周年紀念書，提供活動後可自行選擇的成員介紹及一年相片編年入口。',
    member_ids: [], member_names_ja: [], event_date: '2015-03-30', known_since: '2015-03-30',
    kind: 'official_anniversary_book_product_announcement', source_ids: ['AKB15-S788'], claim_ids: ['AKB15-C779'],
    verification_status: 'Official product notice directly opened; the announcement does not confirm an individual player purchase or reading.',
    actual_attendance: 'This is a product and distribution announcement, not evidence of a purchase, a later online release date, or any player’s knowledge.',
    playability: 'research_only; the player may save a purchase for later, borrow or find a review if available, or skip the book without losing event progress',
    scope_note: 'Keep the 1,000-yen pre-tax price and planned sales channels specific to the announcement. A later archive must not be backdated as a fan’s 2014 knowledge.',
    related_event_ids: ['akb-2015-team8-first-anniversary-concert'],
  },
];

const roleNotes = {
  'ishikawa-opening': {
    '北玲名': 'The official report names her as the Ishikawa representative and says she led the hometown MC.',
    '長久玲奈': 'The official report names her playing acoustic guitar during 「GIVE ME FIVE!」.',
    '横道侑里': 'The official report names her tap-dance performance leading 「RIVER」.',
    '岡部麟': 'The official report names her improvised portrait-drawing performance; do not infer later audience submissions.',
  },
  'hyogo-performance': {
    '山田菜々美': 'The official report attributes one public stage mishap during 「ヘビーローテーション」; keep it as bounded stage context, not ridicule or an individual penalty.',
  },
  'anniversary-concert': {
    '太田奈緒': 'The report names her as Kyoto representative and Team 8’s oldest member at the anniversary; she also played piano for 「15の春」.',
    '小栗有以': 'The official anniversary report names her as center for 「47の素敵な街へ」.',
    '吉田華恋': 'The official report identifies her first public appearance as the newly selected Fukuoka representative and names her solo song.',
    '坂口渚沙': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '横山結衣': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '谷川聖': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '佐藤七海': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '本田仁美': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '永野芹佳': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '中野郁海': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '倉野尾成美': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '横道侑里': 'The official report lists her among the ten members at the first performance of 「汚れている真実」.',
    '山田菜々美': 'The report documents her AKBINGO!-originated self-composed 「15の春」 and lists her in the first performance of 「汚れている真実」.',
  },
};

const buildMemberEvents = (names, eventId, prefix, date, announcementDate, sourceId, claimIds, topicGroup, title) => names.map((name) => {
  const member = findPerson(name);
  const role = roleNotes[prefix]?.[name];
  return {
    id: `akb15-member-h135-${prefix}-${member.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: name,
    event_date: date, announcement_date: announcementDate, known_since: announcementDate,
    kind: `official_named_member_topic_${prefix}`, topic_group: topicGroup,
    related_event_id: eventId, source_ids: [sourceId], claim_ids: claimIds,
    verification_status: `H135 official Team 8 report names ${name} in this dated group event; ${role ?? 'shared public group-stage presence only; no separate personal moment inferred'}`,
    content_sensitivity: 'public_member_performance_metadata', member_year_counted: true,
    research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; the player may focus on this member, follow the group, notice later, defer a 推し choice or skip without losing a route',
    date_precision: 'The official retrospective names this member in the completed event; formal accession and continuity are not inferred.',
    scope_note: `${title} ${role ?? 'This is one shared group topic, not an individual highlight.'} No player attendance, private response, affection or universal fan reaction is inferred.`,
  };
});

const newMemberEvents = [
  ...buildMemberEvents(ishikawaNames, 'akb-2014-team8-first-national-tour-ishikawa-opening', 'ishikawa-opening', '2014-12-23', '2014-12-26', 'AKB15-S783', ['AKB15-C772', 'AKB15-C773'], 'akb_2014_team8_first_national_tour_ishikawa_opening', '石川小松首演'),
  ...buildMemberEvents(hyogoNames, 'akb-2015-team8-hyogo-tour-show', 'hyogo-performance', '2015-03-08', '2015-03-12', 'AKB15-S785', ['AKB15-C775'], 'akb_2015_team8_hyogo_tour_show', '神戶兵庫公演'),
  ...buildMemberEvents(anniversaryNames, 'akb-2015-team8-first-anniversary-concert', 'anniversary-concert', '2015-04-03', '2015-04-09', 'AKB15-S786', ['AKB15-C777', 'AKB15-C778'], 'akb_2015_team8_first_anniversary_concert', '一周年公演'),
];

const newSourcesUpserted = upsert(sources, newSources);
const newClaimsUpserted = upsert(claims, newClaims);
const newEventsUpserted = upsert(events, newEvents);
const newMemberEventsUpserted = upsert(memberEvents, newMemberEvents);

for (const row of newMemberEvents) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  const year = Number(row.event_date.slice(0, 4));
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), year])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific official public AKB48 Team 8 activity presence; no formal accession or continuous interval inferred',
    source_ids: row.source_ids,
    verification_status: `H135 official report names ${row.member_name_ja} at the ${row.event_date} group event; activity presence only`,
    scope: 'This dated public activity proves presence in this year only; it does not establish formal accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
  if (!person.verification_status?.includes(`H135 official report names ${row.member_name_ja}`)) {
    person.verification_status = `${person.verification_status ?? 'staged_secondary_requires_interval_review'}; H135 official report names ${row.member_name_ja} in dated 2014–2015 activity; no formal interval inferred`;
  }
}

const h135 = {
  id: 'H135',
  subject: '2014–2015 Team 8首輪全國巡演完成、兵庫加場與一周年成長公演',
  year_range: '2014–2015',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'Seven official sources verify five initially announced tour stops as completed in the maintained archive, the two-show Ishikawa opening with 16 named performers and audience-photo plan, the later sixth Hyogo location, the completed Kobe report, the scheduled and completed anniversary events, a named creative/member roster, the first performance of a new unit song, and an optional book route. Fifteen existing Team 8 identities plus one newly sourced canonical identity receive date-specific 2014–2015 presence only; no complete accession/departure interval is inferred.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '分清2014-11初始五站公告、12-23石川首演完場、維護型巡演索引的事後終了狀態、2015-01-12以立牌宣布兵庫、03-08兵庫完成及04-03周年預告／完成。首場16人名單、具名公開演出、手機拍攝與照片徵集按官方報告記錄；不假設每位觀眾拍照或官方成品已發布。周年公演區分46人短劇與47人後續表演；只為具名角色／10人歌曲組合建共享團體題材，完整名冊不由摘要重建。太田奈緒新增至統一チーム8成員主檔，身份來源與來源支持的活動日期清楚，但入團、離隊與連續區間仍unknown。玩家可住附近／遠方、學生／輪班、請假／不能請假、參與拍攝／不拍、當年追團／多年後回看或略過；沒有玩家個人票務及普遍反應資料。所有內容research-only，沒有runtime、存檔、replay或browser實玩證據。',
  evidence: [
    `${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`,
    'data/research/2026-10-25-member-chronology/staged-members.json',
    'docs/research/akb-2014-15-team8-tour-and-anniversary-h135.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. The completed tour archive is retrospective; official member roles are shared group topics, not invented private interactions. Preserve date-only membership evidence and unknown full denominators.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H135'), h135];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.date = '2026-10-27';

write(`${pack}/sources.json`, newSourcesUpserted);
write(`${pack}/claims.json`, newClaimsUpserted);
write(`${pack}/events.json`, newEventsUpserted);
write(`${pack}/member-events.json`, newMemberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h135-apply-summary.json', {
  batch: 'H135', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_event_rows_added: newMemberEvents.length,
  newly_dated_members: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  new_canonical_members_added: ota ? 0 : 1,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H135', sources: newSourcesUpserted.length, claims: newClaimsUpserted.length, group_events: newEventsUpserted.length, member_events: newMemberEventsUpserted.length, identities: stagedMembers.length, matrix: matrix.counts }));

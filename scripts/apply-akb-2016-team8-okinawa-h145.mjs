import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const findPerson = (name) => {
  const person = stagedMembers.find((row) => row.name_ja === name);
  if (!person) throw new Error(`Missing canonical member identity: ${name}`);
  return person;
};
const personIds = (names) => names.map((name) => findPerson(name).id);

const westFestival = [
  '永野芹佳','太田奈緒','山田菜々美','山本瑠香','大西桃香','濵咲友菜','中野郁海','阿部芽唯',
  '人見古都音','谷優里','下尾みう','濵松里緒菜','行天優莉奈','高岡薫','廣瀬なつき','吉田華恋',
  '福地礼奈','岩﨑萌花','倉野尾成美','吉野未優','谷口もか','下青木香鈴','宮里莉羅',
];
const eastFestival = [
  '坂口渚沙','横山結衣','谷川聖','佐藤七海','早坂つむぎ','佐藤朱','舞木香純','岡部麟',
  '本田仁美','清水麻璃亜','髙橋彩音','吉川七瀬','小栗有以','小田えりな','佐藤栞','左伴彩佳',
  '藤村菜月','横道侑里','服部有菜','山本亜依','橋本陽菜','北玲名','長久玲奈','近藤萌恵里','宮里莉羅',
];
const scheduled = [...new Set([...westFestival, ...eastFestival])];
if (westFestival.length !== 23 || eastFestival.length !== 25 || scheduled.length !== 47) {
  throw new Error('H145 planned regional festival lists must be 23 + 25 rows and 47 unique identities.');
}
const day1Absent = ['横山結衣','佐藤栞','谷優里'];
const day2Absent = ['岩﨑萌花'];
if (day1Absent.some((name) => !scheduled.includes(name)) || day2Absent.some((name) => !scheduled.includes(name)) || day1Absent.some((name) => day2Absent.includes(name))) {
  throw new Error('H145 day-specific absence lists must be disjoint members of the scheduled 47.');
}
const day1Participants = scheduled.filter((name) => !day1Absent.includes(name));
const day2Participants = scheduled.filter((name) => !day2Absent.includes(name));
const announcedGraduations = ['藤村菜月','山本亜依','岩﨑萌花'];

const newSources = [
  {
    id: 'AKB15-S827', title: 'AKB48 Team 8官方：沖繩結成2周年祭典公告與47人計劃名單',
    url: 'https://www.akb48team8.jp/news/kyushu/20160202-208537757701261.php', published_at: '2016-02-02',
    publication_date_status: 'Official announcement dated February 2, 2016; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_okinawa_second_anniversary_notice_directly_opened',
    observed_via: 'The notice schedules an outdoor two-day second-anniversary concert at 中城城跡, says all 47 Team 8 members were planned for the concerts, gives separate West/East member festival lists with 沖縄 representative 宮里莉羅 in both, and warns members might not participate. Its times and access details were later changed by official updates.',
    content_sensitivity: 'public_future_event_notice; schedule is not attendance', claims: ['AKB15-C827'],
  },
  {
    id: 'AKB15-S828', title: 'AKB48 Team 8官方：沖繩公演追加席與抽選規則',
    url: 'https://www.akb48team8.jp/news/list/20160229-514204788447170.php', published_at: '2016-02-29',
    publication_date_status: 'Official announcement dated February 29, 2016; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_okinawa_additional_ticket_rules_directly_opened',
    observed_via: 'The notice announces a small number of additional designated concert seats at ¥4,800 tax included, up to two per application, with a stated application window and result-notice time. It says the sale is not first-come-first-served and oversubscription would be decided by lottery, with a separate cancellation-wait second lottery. Application counts, available-seat count, odds and anyone’s outcome are not stated.',
    content_sensitivity: 'public_ticket_rules; no applicant data or personal outcome inferred', claims: ['AKB15-C828'],
  },
  {
    id: 'AKB15-S829', title: 'AKB48 Team 8官方：沖繩會場交通及開場時間更新',
    url: 'https://www.akb48team8.jp/news/kyushu/20160325-717816445984779.php', published_at: '2016-03-25',
    publication_date_status: 'Official update dated March 25, 2016; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_okinawa_access_and_schedule_change_directly_opened',
    observed_via: 'The official update says the venue’s existing sightseeing parking could not be used that day and no nearby parking was available, recommends public transport or a JTB direct shuttle, moves both-day opening from 15:30 to 12:00, and changes the festival to 13:00–15:00 while keeping the concert at 17:00. The newer times supersede the earlier notice.',
    content_sensitivity: 'public_event_access_and_schedule_update; individual transport is unknown', claims: ['AKB15-C829'],
  },
  {
    id: 'AKB15-S830', title: 'AKB48 Team 8官方：沖繩2周年首日完場回顧',
    url: 'https://www.akb48team8.jp/report/kyushu/20160414-453729425806147.php', published_at: '2016-04-14',
    publication_date_status: 'Official retrospective dated April 14, 2016 for the April 2 event; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_okinawa_day_one_post_event_report_directly_opened',
    observed_via: 'The report describes the April 2 festival and concert, the cross-two-day 47-member gathering, and explicitly lists 横山結衣, 佐藤栞 and 谷優里 as not participating on April 2. It describes the booths, car presentation, 長久玲奈 guitar performance, Eisa and regional stages, video premiere, and the April 2 graduation announcements by 藤村菜月, 山本亜依 and 岩﨑萌花; 山本亜依’s theater graduation performance is described as planned, not completed.',
    content_sensitivity: 'public_group_event_and_departure_announcements; no private correspondence reproduced', claims: ['AKB15-C830'],
  },
  {
    id: 'AKB15-S831', title: 'AKB48 Team 8官方：沖繩2周年第二日完場回顧',
    url: 'https://www.akb48team8.jp/report/kyushu/20160414-555647836604027.php', published_at: '2016-04-14',
    publication_date_status: 'Official retrospective dated April 14, 2016 for the April 3 event; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_okinawa_day_two_post_event_report_directly_opened',
    observed_via: 'The report explicitly lists 岩﨑萌花 as not participating on April 3; records 藤村菜月’s last greeting as a Team 8 member at this concert, first performance of 「夢へのルート」 with 山田菜々美 as Center, 下尾みう’s fifteenth birthday, a public letter from 宮里莉羅’s mother, and an organizer-reported attendance total of about 2,400 that day and 4,800 over two days. These are source-attributed report details, not unique attendance counts or universal audience reactions.',
    content_sensitivity: 'public_group_event_and_summarized_public_family_letter; attendance is publisher-reported', claims: ['AKB15-C831'],
  },
  {
    id: 'AKB15-S832', title: 'AKB48 Team 8官方：2周年紀念書發售公告',
    url: 'https://www.akb48team8.jp/news/list/20160331-874970595502399.php', published_at: '2016-03-31',
    publication_date_status: 'Official announcement dated March 31, 2016; directly opened and reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_anniversary_book_release_notice_directly_opened',
    observed_via: 'The notice says the book would first be sold at the April 2 Okinawa concert venue, lists a ¥1,204 pre-tax price and one photo bonus, and describes a 47-member directory and second-year activity record. It does not establish stock, purchaser eligibility or later distribution.',
    content_sensitivity: 'public_optional_merchandise_notice; no purchase inferred', claims: ['AKB15-C832'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C827',
    claim: 'Team 8官方於2016年2月2日公布4月2、3日在中城城跡野外特設舞台舉行結成2周年演唱會，當時計劃全47名成員參加；開場前祭典列4月2日西日本組23人、4月3日東日本組25人，沖繩代表宮里莉羅兩日均在名單，兩組重疊後共47個身份。這是預定安排，公告明示成員可能缺席；原時間後來另有官方更新。',
    source_ids: ['AKB15-S827'], event_date: '2016-02-02', scheduled_event_date: '2016-04-02/2016-04-03', known_since: '2016-02-02',
    date_precision: 'Official February 2 notice for the two-day April 2–3 event; later access/timing update is separately recorded.',
    verification_status: 'verified_official_two_day_event_and_regional_festival_plan_only', claim_type: 'SCHEDULED_MEMBER_LINEUP', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed; schedule remains distinct from completion',
  },
  {
    id: 'AKB15-C828',
    claim: '官方於2016年2月29日公告沖繩公演少量追加指定席，每席4,800円（含稅），每次申請最多兩張；3月1日10:00至3月5日10:00受理，3月7日14:00後通知。公告寫明並非先到先得，申請超額時抽選，另有取消候補二次抽選；申請數、名額總數、中選率、個人結果及實際入場均未知。',
    source_ids: ['AKB15-S828'], event_date: '2016-02-29', scheduled_event_date: '2016-03-01/2016-03-10', known_since: '2016-02-29',
    date_precision: 'Announcement and application/result windows are printed in the official notice.',
    verification_status: 'verified_official_additional_seat_application_rules_not_lottery_odds', claim_type: 'TICKET_APPLICATION_RULES', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed; individual eligibility and result unknown',
  },
  {
    id: 'AKB15-C829',
    claim: '官方於2016年3月25日更新沖繩活動安排：中城城跡既有觀光停車場當日不可用，附近沒有停車場，建議公共交通或JTB直達接駁；兩日開場改為12:00、祭典改為13:00–15:00、演唱會17:00開演，取代原公告15:30開場及12:00–14:00祭典時間。個人交通方式、行程是否因此改變及車費未知。',
    source_ids: ['AKB15-S829', 'AKB15-S827'], event_date: '2016-03-25', scheduled_event_date: '2016-04-02/2016-04-03', known_since: '2016-03-25',
    date_precision: 'The March 25 update explicitly lists both the superseded and revised times.',
    verification_status: 'verified_official_access_and_schedule_change', claim_type: 'EVENT_ACCESS_UPDATE', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed; no transport reach or cost inferred',
  },
  {
    id: 'AKB15-C830',
    claim: '官方於2016年4月14日回顧4月2日首日活動，記錄當日横山結衣、佐藤栞、谷優里不參加；亦描述粉絲參與屋台、車輛揭幕、長久玲奈吉他演出、エイサー與地域演出、影片初披露，以及藤村菜月、山本亜依、岩﨑萌花三人宣布畢業。官方稱2日及3日活動合計47名Team 8成員集結，需與日別缺席名單一併閱讀。山本亜依的劇場畢業公演在該文只列為預定，沒有提供三人的實際離隊日期。',
    source_ids: ['AKB15-S830', 'AKB15-S831'], event_date: '2016-04-02', known_since: '2016-04-14',
    date_precision: 'The post-event retrospective is dated April 14 and describes the April 2 programme.',
    verification_status: 'verified_official_day_one_report_and_announcement; actual departure dates not established', claim_type: 'GROUP_EVENT_AND_PUBLIC_DEPARTURE_ANNOUNCEMENT', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed; no family letter text reproduced',
  },
  {
    id: 'AKB15-C831',
    claim: '官方於2016年4月14日回顧4月3日第二日活動，列岩﨑萌花當日不參加，記載藤村菜月在演唱會作為Team 8成員最後致意、「夢へのルート」首次演出及山田菜々美Center、下尾みう15歲生日與宮里莉羅母親公開信。標題及正文所列約2,400名當日、兩日合計「延べ4,800人」保留為官方報道口徑，不作售票數或去重觀眾數。',
    source_ids: ['AKB15-S831'], event_date: '2016-04-03', known_since: '2016-04-14',
    date_precision: 'The post-event retrospective is dated April 14 and describes the April 3 programme.',
    verification_status: 'verified_official_day_two_report_and_attributed_attendance_estimate', claim_type: 'GROUP_EVENT_AND_REPORTED_ATTENDANCE', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed; public family letter summarized only',
  },
  {
    id: 'AKB15-C832',
    claim: 'Team 8官方於2016年3月31日宣布《AKB48 Team 8 2nd Anniversary Book》先於4月2日沖繩公演會場發售，定價1,204円（未稅）、附一張生写真，內容包括47人名鑑及第二年活動記錄。實際庫存、個人能否購買、後續銷售地點及玩家購買均未知。',
    source_ids: ['AKB15-S832'], event_date: '2016-03-31', scheduled_event_date: '2016-04-02', known_since: '2016-03-31',
    date_precision: 'Official release notice states the planned first sale date and listed price.',
    verification_status: 'verified_official_optional_merchandise_notice_only', claim_type: 'MERCHANDISE_RELEASE_NOTICE', module: 'GROUP_EVENTS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'publisher_text_reviewed; no purchase or inventory inferred',
  },
];

const plannedEventId = 'akb-2016-team8-okinawa-anniversary-scheduled';
const ticketEventId = 'akb-2016-team8-okinawa-additional-seat-lottery';
const accessEventId = 'akb-2016-team8-okinawa-access-schedule-updated';
const day1EventId = 'akb-2016-team8-okinawa-day1-completed';
const day2EventId = 'akb-2016-team8-okinawa-day2-completed';
const bookEventId = 'akb-2016-team8-anniversary-book-announced';
const event = (row) => ({ generation: null, playability: 'research_only', ...row });
const newEvents = [
  event({
    id: plannedEventId, group_relation: 'Team 8結成2周年の二日間イベント。公告列全47名為計劃演唱會出演者，開場祭典按西日本／東日本分日；兩者均為預定資料。',
    member_ids: personIds(scheduled), member_names_ja: scheduled, event_date: '2016-02-02', known_since: '2016-02-02', scheduled_event_date: '2016-04-02/2016-04-03', kind: 'okinawa_second_anniversary_scheduled_roster',
    source_ids: ['AKB15-S827'], claim_ids: ['AKB15-C827'],
    verification_status: 'Official notice lists a planned 47-member two-day concert and two regional festival lists; later reports separately identify day-specific absences.',
    actual_attendance: 'Schedule evidence only; later completion evidence is stored in separate day records. No player ticket, attendance, local awareness or viewing is established.',
    scope_note: 'The 23-person West list and 25-person East list overlap at 沖縄代表宮里莉羅; 47 unique scheduled identities are not 47 daily attendees.',
    festival_rosters: [
      { event_date: '2016-04-02', region_group: '西日本', member_ids: personIds(westFestival), member_names_ja: westFestival },
      { event_date: '2016-04-03', region_group: '東日本', member_ids: personIds(eastFestival), member_names_ja: eastFestival },
    ],
    related_event_ids: [day1EventId, day2EventId],
  }),
  event({
    id: ticketEventId, group_relation: '沖繩公演少量追加席的指定席申請與抽選規則。', member_ids: [], member_names_ja: [], event_date: '2016-02-29', known_since: '2016-02-29', scheduled_event_date: '2016-03-01/2016-03-10', kind: 'okinawa_additional_ticket_application_lottery',
    source_ids: ['AKB15-S828'], claim_ids: ['AKB15-C828'],
    verification_status: 'Official terms state price, application cap, application window and lottery procedure; no applicant totals or selection probability.',
    actual_attendance: 'An application path only; winning, payment, travel and entry remain unknown.', scope_note: 'Do not invent an application probability or turn ticket expenditure into an affection score.',
  }),
  event({
    id: accessEventId, group_relation: '會場停車限制、接駁／公共交通建議及兩日開場與祭典時刻更新。', member_ids: [], member_names_ja: [], event_date: '2016-03-25', known_since: '2016-03-25', scheduled_event_date: '2016-04-02/2016-04-03', kind: 'okinawa_access_and_schedule_update',
    source_ids: ['AKB15-S829'], claim_ids: ['AKB15-C829'], related_event_ids: [plannedEventId],
    verification_status: 'Official update supersedes the earlier opening/festival schedule and describes venue-area parking constraints.',
    actual_attendance: 'A public planning update; no individual transport mode, cost, journey time, schedule disruption or attendance is established.',
  }),
  event({
    id: day1EventId, group_relation: '4月2日「2年目最後の夜」完成活動。官方回顧明列三位當日不參加者，其他預定名單成員依公告的全體口徑留在該日群體活動紀錄。',
    member_ids: personIds(day1Participants), member_names_ja: day1Participants, event_date: '2016-04-02', known_since: '2016-04-14', kind: 'okinawa_anniversary_day_one_reported_participants',
    source_ids: ['AKB15-S830'], claim_ids: ['AKB15-C830'], related_event_ids: [plannedEventId],
    verification_status: 'The official retrospective describes day one and names 横山結衣, 佐藤栞 and 谷優里 as absent that day; it also reports group programme details and three public graduation announcements.',
    actual_attendance: 'Official group report, not player attendance. The 44 names are the planned roster minus the three explicit day-one absences; no individual setlist or venue access is inferred.',
    scope_note: 'Shared group-event evidence only; graduation announcements do not provide formal departure dates.',
  }),
  event({
    id: day2EventId, group_relation: '4月3日「ハイサイ！3年目！」完成活動。官方回顧明列岩﨑萌花當日不參加，並記錄藤村菜月的最後成員致意及新曲首演。',
    member_ids: personIds(day2Participants), member_names_ja: day2Participants, event_date: '2016-04-03', known_since: '2016-04-14', kind: 'okinawa_anniversary_day_two_reported_participants',
    source_ids: ['AKB15-S831'], claim_ids: ['AKB15-C831'], related_event_ids: [plannedEventId, day1EventId],
    verification_status: 'The official retrospective describes day two, names 岩﨑萌花 as absent, and reports the final greeting, new song/Center and public programme topics.',
    actual_attendance: 'Official report attributes approximately 2,400 attendees to the day and 延べ4,800 across both days; not audited ticket sales or unique visitors, and does not establish any player’s presence.',
    scope_note: 'Shared group topic; one absence plus the scheduled cohort supports reported day-level participation records without inventing a per-song cast.',
  }),
  event({
    id: bookEventId, group_relation: 'Team 8 2nd Anniversary Book公布為可選的活動回看商品入口。', member_ids: [], member_names_ja: [], event_date: '2016-03-31', known_since: '2016-03-31', scheduled_event_date: '2016-04-02', kind: 'okinawa_anniversary_book_release_announced',
    source_ids: ['AKB15-S832'], claim_ids: ['AKB15-C832'], related_event_ids: [plannedEventId],
    verification_status: 'Official notice lists the planned first venue-sale date, pre-tax price, photo bonus and broad contents.',
    actual_attendance: 'Optional information/merchandise path; actual stock, purchase, access and player viewing are not inferred.',
    scope_note: 'The listed 47-person directory does not mean every player owned or read the book.',
  }),
];

const roleNotes = {
  '坂口渚沙': 'The day-one retrospective names her among the three members at the G’s AQUA reveal; one shared event topic only.',
  '佐藤七海': 'The day-one retrospective names her among the three members at the G’s AQUA reveal; one shared event topic only.',
  '小栗有以': 'The day-one retrospective names her among the three members at the G’s AQUA reveal; one shared event topic only.',
  '長久玲奈': 'The official retrospectives describe her guitar-front performances on both days; this row remains one shared two-day group-topic credit.',
  '宮里莉羅': 'The official retrospectives identify her as the Okinawa representative and describe public festival/stage roles; no private reaction is inferred.',
  '藤村菜月': 'The April 2 report names her public graduation announcement; the April 3 report records her last greeting as a Team 8 member. Neither fixes the formal departure date.',
  '山田菜々美': 'The April 3 report names her as Center for the first performance of 「夢へのルート」.',
  '下尾みう': 'The April 3 report notes her fifteenth birthday in the public event coverage.',
  '岩﨑萌花': 'The April 2 report names her public graduation announcement; the April 3 report explicitly lists her as absent that day.',
  '山本亜依': 'The April 2 report names her public graduation announcement and says a theater graduation performance was planned; actual departure date remains unknown.',
};
const makeMemberRow = ({ name, type, day }) => {
  const person = findPerson(name);
  const eventId = type === 'scheduled' ? plannedEventId : type === 'graduation' ? day1EventId : (day === 1 ? day1EventId : day2EventId);
  const sourceIds = type === 'scheduled' ? ['AKB15-S827'] : type === 'graduation' ? ['AKB15-S830'] : (day === 1 ? ['AKB15-S830'] : ['AKB15-S831']);
  const claimIds = type === 'scheduled' ? ['AKB15-C827'] : type === 'graduation' ? ['AKB15-C830'] : (day === 1 ? ['AKB15-C830'] : ['AKB15-C831']);
  const counted = type === 'participant';
  return {
    id: `akb15-member-h145-${type}-${person.id.slice('akb-person:'.length)}`,
    generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: name,
    event_date: type === 'scheduled' ? '2016-04-02/2016-04-03' : type === 'graduation' ? '2016-04-02' : `2016-04-0${day}`,
    known_since: type === 'scheduled' ? '2016-02-02' : type === 'graduation' ? '2016-04-14' : '2016-04-14',
    kind: type === 'scheduled' ? 'official_named_member_scheduled_okinawa_anniversary_candidate' : type === 'graduation' ? 'official_named_member_graduation_announcement_topic' : 'official_member_shared_topic_okinawa_anniversary',
    topic_group: type === 'graduation' ? `akb_2016_team8_okinawa_graduation_announcement_${person.id.slice('akb-person:'.length)}` : type === 'scheduled' ? `akb_2016_team8_okinawa_scheduled_${person.id.slice('akb-person:'.length)}` : 'akb_2016_team8_okinawa_anniversary_shared_group_event',
    related_event_id: eventId, source_ids: sourceIds, claim_ids: claimIds,
    verification_status: type === 'scheduled'
      ? `H145 official February 2 notice includes ${name} in the two-day planned cohort; schedule only, not attendance.`
      : type === 'graduation'
        ? `H145 official April 2 report, published April 14, names ${name} in a public graduation announcement; no effective departure date is inferred. ${roleNotes[name] ?? ''}`
        : `H145 official report supports ${name} as part of the shared Team 8 group event on April ${day}; day-specific absence exclusions are preserved. ${roleNotes[name] ?? 'No individual highlight beyond the shared group topic is claimed.'}`,
    content_sensitivity: type === 'graduation' ? 'public_departure_announcement; effective date unknown' : type === 'scheduled' ? 'public_scheduled_lineup_only_not_attendance' : 'public_group_performance_shared_topic',
    member_year_counted: counted,
    research_target_tier: type === 'scheduled' ? 'scheduled_member_candidate_unconfirmed' : type === 'graduation' ? 'public_announcement_topic_not_presence' : 'other_generation_2_topic_research_reference',
    playability: 'research_only; the player may attend if separately eligible, encounter later coverage, defer a推し decision, choose another interest, or skip',
    date_precision: type === 'scheduled'
      ? 'The official February 2 notice is a plan for April 2–3; it does not establish actual attendance.'
      : type === 'graduation'
        ? 'The official retrospective dates the public announcement to April 2 and publication to April 14; it does not set a final membership date.'
        : `The official retrospective supports group-level participation on April ${day}, 2016, after excluding the members it names as absent that day; this is not a formal membership interval.`,
    scope_note: type === 'scheduled'
      ? 'Scheduled candidate only; not counted as attendance, membership interval or player access.'
      : type === 'graduation'
        ? `Public announcement only. ${roleNotes[name] ?? ''} No departure date or member-to-player feeling inferred.`
        : `沖縄結成2周年祭典／コンサート shared group topic. ${roleNotes[name] ?? 'A shared group credit is not an independent personal highlight.'}`,
  };
};
const newMemberEvents = [
  ...scheduled.map((name) => makeMemberRow({ name, type: 'scheduled' })),
  ...day1Participants.map((name) => makeMemberRow({ name, type: 'participant', day: 1 })),
  ...day2Participants.filter((name) => day1Absent.includes(name)).map((name) => makeMemberRow({ name, type: 'participant', day: 2 })),
  ...announcedGraduations.map((name) => makeMemberRow({ name, type: 'graduation' })),
];
const participantRows = newMemberEvents.filter((row) => row.member_year_counted);
if (participantRows.length !== 47 || newMemberEvents.length !== 97 || new Set(participantRows.map((row) => row.member_id)).size !== 47) {
  throw new Error(`H145 member rows mismatch: ${newMemberEvents.length} total, ${participantRows.length} completed.`);
}

const oldSourceIds = new Set(sources.map((row) => row.id));
const oldClaimIds = new Set(claims.map((row) => row.id));
const oldEventIds = new Set(events.map((row) => row.id));
const oldMemberIds = new Set(memberEvents.map((row) => row.id));
const sourcesUpserted = upsert(sources, newSources);
const claimsUpserted = upsert(claims, newClaims);
const eventsUpserted = upsert(events, newEvents);
const memberEventsUpserted = upsert(memberEvents, newMemberEvents);
for (const row of participantRows) {
  const person = findPerson(row.member_name_ja);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2016])].sort((a, b) => a - b);
  const interval = {
    valid_from: null, valid_to: null, activity_presence_at: row.event_date,
    interval_type: 'date-specific official two-day Team 8 anniversary participation; no formal accession, final departure or continuous interval inferred',
    source_ids: row.source_ids,
    verification_status: `H145 official retrospective supports ${row.member_name_ja} as part of the Team 8 event on ${row.event_date}; day-specific named absences are excluded.`,
    scope: 'This dated group-event evidence supports activity presence only; it does not establish accession, departure or uninterrupted membership.',
  };
  person.membership_intervals_verified = [...new Map([...(person.membership_intervals_verified ?? []), interval].map((entry) => [JSON.stringify(entry), entry])).values()];
}

const h145 = {
  id: 'H145', subject: '2016年Team 8沖繩2周年兩日活動、票務變更與畢業宣布', year_range: '2016',
  claim_ids: newClaims.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Six official pages cover the planned 47-person two-day event, additional-seat lottery rules, revised venue access and schedule, separate April 2 and April 3 reports, and the optional anniversary book. The two daily retrospectives name three day-one absences and one different day-two absence; 47 shared member rows use the non-overlapping dated reports, while the 47 planned rows remain uncounted scheduled candidates. Three separate rows preserve April 2 public graduation announcements without converting planned ceremonies into departure dates. The reported attendance of about 2,400 on April 3 and 延べ4,800 over two days is attributed to the official retrospective, not treated as unique visitors or ticket sales. Ticket odds, applicant totals, actual player access, individual transport, weather outcome, full setlist participation and formal departure dates remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保存2月2日全47人預告及西／東祭典名單；分開2月29日追加席抽選規則、3月25日交通／時間修訂、4月2日與4月3日完成回顧、3月31日紀念書公告。按日保留横山結衣／佐藤栞／谷優里與岩﨑萌花的缺席；跨兩日共用47名成員活動題材，排程47筆不計人年，畢業宣布3筆亦不當作離隊日。將官方報道的約2,400與延べ4,800標明口徑，不換成售票／獨立觀眾。票務機率、玩家入場、交通實際成本、天候、完整逐曲cast與正式離隊日unknown；遭遇草稿research-only，不改runtime／存檔／replay。',
  evidence: [`${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`, 'data/research/2026-10-25-member-chronology/staged-members.json', 'docs/research/akb-2016-team8-okinawa-second-anniversary-h145.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Scheduled members are not evidence of attendance. Group-level daily participation is sourced from official retrospective summaries and explicit day-specific absences; no individual ticket, travel, reaction, formal departure interval or member-to-player relationship is inferred.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H145'), h145];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sourcesUpserted);
write(`${pack}/claims.json`, claimsUpserted);
write(`${pack}/events.json`, eventsUpserted);
write(`${pack}/member-events.json`, memberEventsUpserted);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h145-apply-summary.json', {
  batch: 'H145', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_event_rows_added: newMemberEvents.length,
  sources_inserted_this_run: newSources.filter((row) => !oldSourceIds.has(row.id)).length,
  claims_inserted_this_run: newClaims.filter((row) => !oldClaimIds.has(row.id)).length,
  group_events_inserted_this_run: newEvents.filter((row) => !oldEventIds.has(row.id)).length,
  member_event_rows_inserted_this_run: newMemberEvents.filter((row) => !oldMemberIds.has(row.id)).length,
  confirmed_member_rows: participantRows.length, scheduled_only_member_rows: scheduled.length,
  public_graduation_announcement_rows: announcedGraduations.length,
  distinct_names: [...new Set(newMemberEvents.map((row) => row.member_name_ja))],
  batch_member_year_pairs: [...new Set(participantRows.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`))].length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, research_only: true,
});
console.log(JSON.stringify({ batch: 'H145', sources: sourcesUpserted.length, claims: claimsUpserted.length, group_events: eventsUpserted.length, member_events: memberEventsUpserted.length, h145_rows: newMemberEvents.length, completed: participantRows.length, scheduled_only: scheduled.length, graduation_announcements: announcedGraduations.length, identities: stagedMembers.length, matrix: matrix.counts }));

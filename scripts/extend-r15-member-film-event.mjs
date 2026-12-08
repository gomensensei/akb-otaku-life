import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const load = (name) => JSON.parse(readFileSync(resolve(root, base + name), 'utf8'));
const save = (name, data) => writeFileSync(resolve(root, base + name), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
function appendUnique(rows, additions) {
  const ids = new Set(rows.map((row) => row.id));
  for (const row of additions) if (!ids.has(row.id)) { rows.push(row); ids.add(row.id); }
  return rows;
}

const sources = load('sources.json');
appendUnique(sources, [
  {
    id: 'AKB15-S22', title: '日活官方電影資料：《あしたの私のつくり方》',
    url: 'https://www.nikkatsu.com/movie/32262.html', published_at: null,
    publication_date_status: 'living distributor catalogue; page states original 2007-04-28 release, catalogue posting date unknown',
    retrieved_at: '2026-10-25', source_level: 'A_distributor_film_archive',
    observed_via: 'Nikkatsu page opened and reviewed; release date, distributor, cast, and initial/rolling-release wording checked',
    claims: ['Nikkatsu lists the film release as 2007-04-28 and names 前田敦子 in its cast; its page says シネ・リーブル池袋ほか全国順次公開.'],
  },
  {
    id: 'AKB15-S23', title: '日活官方：電影初日舞台問候公告與現場報告',
    url: 'https://www.nikkatsu.com/report/archives/200704/000172.html', published_at: '2007-04-28',
    publication_date_status: 'event report is dated 2007-04-28; announcement archive separately lists a 2007-04-19 preview notice',
    retrieved_at: '2026-10-25', source_level: 'A_distributor_contemporary_event_report',
    observed_via: 'official Nikkatsu report opened and reviewed; it states greetings occurred at Shibuya Amuse CQN, Cine Libre Ikebukuro, and 109 Cinemas Kawasaki, and its detailed Ikebukuro report names 前田敦子 among speakers after the 12:40 screening',
    claims: ['The 2007-04-28 film opening-day greeting was held at three listed theaters; the detailed Ikebukuro report records 前田敦子, 成海璃子, and director 市川準 greeting attendees after the 12:40 screening. This is session-specific and not player attendance.'],
  },
  {
    id: 'AKB15-S24', title: '日活官方：2007年電影初日舞台問候預告',
    url: 'https://www.nikkatsu.com/news/archives/200704/000153.html', published_at: '2007-04-19',
    publication_date_status: 'official archive entry states 2007-04-19 and says greeting participants were scheduled for opening day April 28',
    retrieved_at: '2026-10-25', source_level: 'A_distributor_contemporary_announcement',
    observed_via: 'official Nikkatsu notice opened and reviewed; it names 成海璃子, 前田敦子, and 市川準 as scheduled guests and refers readers to the film site for venue, schedule, and ticket purchase details',
    claims: ['Nikkatsu announced on 2007-04-19 that 成海璃子, 前田敦子, and director 市川準 were scheduled for the film’s April 28 opening-day greeting; the archive notice itself does not enumerate venue-specific access or admission rules.'],
  },
]);
const chronology = sources.find((row) => row.id === 'AKB15-S01');
chronology.claims = [...new Set([...(chronology.claims ?? []), '2007年4月前田敦子電影參演及初日舞台問候以日活官方影片資料與同期活動報告核對'])];
save('sources.json', sources);

const claims = load('claims.json');
appendUnique(claims, [
  {
    id: 'AKB15-C32', claim: '日活官方資料列《あしたの私のつくり方》於2007-04-28上映，並列前田敦子為演出者；該頁稱於シネ・リーブル池袋等地全國順次公開。',
    source_ids: ['AKB15-S22'], event_date: '2007-04-28', known_since: null,
    date_precision: 'day on the current distributor catalogue; historical announcement date is not established by this page',
    verification_status: 'verified_distributor_film_archive',
    scope: 'Film appearance is a public career topic; the source does not give the first public notice or a complete regional opening schedule.',
  },
  {
    id: 'AKB15-C33', claim: '日活的2007-04-28同期報告記錄《あしたの私のつくり方》初日舞台問候於渋谷アミューズCQN、シネ・リーブル池袋及109シネマズ川崎舉行；池袋場12:40放映後的詳報列前田敦子、成海璃子與市川準導演出席。',
    source_ids: ['AKB15-S23'], event_date: '2007-04-28', known_since: '2007-04-19',
    date_precision: 'official archive separately dates the advance notice to April 19 and the event report to April 28',
    verification_status: 'verified_contemporary_distributor_event_report',
    scope: 'The report covers the listed opening-day sessions and a specific Ikebukuro screening; it does not establish player eligibility or attendance.',
  },
  {
    id: 'AKB15-C34', claim: '日活於2007-04-19預告《あしたの私のつくり方》4月28日初日舞台問候，預定由成海璃子、前田敦子與市川準導演登壇；公告要求讀者查看官方網站的場地、時間及購票詳情，本來源本身沒有列明票務規則。',
    source_ids: ['AKB15-S24'], event_date: '2007-04-28', known_since: '2007-04-19',
    date_precision: 'dated distributor announcement gives scheduled event date and planned participants',
    verification_status: 'verified_contemporary_distributor_announcement',
    scope: 'Advance notice only; no player access, successful attendance, or eligibility is assumed.',
  },
]);
save('claims.json', claims);

const events = load('events.json');
appendUnique(events, [{
  id: 'akb-maeda-film-opening-event-2007', generation: 1,
  member_ids: ['akb-person:6df6b6046973'], member_names_ja: ['前田敦子'],
  event_date: '2007-04-28', known_since: '2007-04-19', kind: 'film_appearance_and_opening_day_greeting',
  source_ids: ['AKB15-S22', 'AKB15-S23', 'AKB15-S24'], verification_status: 'verified_distributor_film_archive_and_contemporary_event_report',
  actual_attendance: 'not_assumed', playability: 'optional_public_career_news_candidate',
  scope_note: 'Film release plus three opening-day greeting venues; the cited report’s detailed session is only the 12:40 Cine Libre Ikebukuro screening. No player access/attendance, complete local screening schedule, or whole-year member topic coverage is inferred.',
}]);
save('events.json', events);

const memberEvents = load('member-events.json');
appendUnique(memberEvents, [{
  id: 'akb15-member-film-maeda-2007-04-28', generation: 1,
  member_id: 'akb-person:6df6b6046973', member_name_ja: '前田敦子',
  event_date: '2007-04-28', known_since: '2007-04-19', kind: 'film_appearance_and_opening_day_stage_greeting',
  source_ids: ['AKB15-S22', 'AKB15-S23', 'AKB15-S24'], verification_status: 'event_facts_verified_in_distributor_archive_and_contemporary_report; full_membership_interval_not_ingested',
  content_sensitivity: 'public_member_metadata', member_year_counted: false,
  playability: 'research_only_for_member_year_until_roster_interval_is_verified',
  date_precision: 'official Nikkatsu advance notice dated 2007-04-19; event report dated 2007-04-28',
  scope_note: 'One distinct member-related 2007 public-work candidate; does not complete the two-to-three-topic member-year target or prove a player attended.',
}]);
save('member-events.json', memberEvents);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length }, null, 2));

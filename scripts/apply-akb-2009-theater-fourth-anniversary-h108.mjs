import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const sources = readJson(`${milestones}/sources.json`);
const claims = readJson(`${milestones}/claims.json`);
const events = readJson(`${milestones}/events.json`);
const memberEvents = readJson(`${milestones}/member-events.json`);
const discoveries = readJson(`${milestones}/member-discoveries.json`);
const staged = readJson(`${chronology}/staged-members.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const reportPath = resolve(root, 'docs/research/akb-2009-theater-fourth-anniversary-h108.md');

const roster = [
  ['岩佐美咲', '7期'], ['菊地あやか', '7期'], ['小森美果', '7期'], ['佐藤すみれ', '7期'], ['鈴木まりや', '7期'], ['前田亜美', '7期'], ['松井咲子', '7期'],
  ['高城亜樹', '6期'], ['野中美郷', '6期'],
  ['宮崎美穂', '5期'], ['北原里英', '5期'], ['指原莉乃', '5期'], ['仁藤萌乃', '5期'], ['小原春香', '5期'], ['中塚智実', '5期'], ['近野莉菜', '5期'], ['石田晴香', '5期'], ['内田眞由美', '5期'],
  ['倉持明日香', '4期'], ['藤江れいな', '4期'], ['佐藤亜美菜', '4期'], ['中田ちさと', '4期'], ['大家志津香', '4期'],
  ['多田愛佳', '3期'], ['柏木由紀', '3期'], ['片山陽加', '3期'], ['田名部生来', '3期'], ['仲川遥香', '3期'], ['仲谷明香', '3期'], ['米沢瑠美', '3期'], ['渡辺麻友', '3期'],
  ['秋元才加', '2期'], ['梅田彩佳', '2期'], ['大島優子', '2期'], ['大堀恵', '2期'], ['奥真奈美', '2期'], ['小野恵令奈', '2期'], ['河西智美', '2期'], ['小林香菜', '2期'], ['佐藤夏希', '2期'], ['野呂佳代', '2期'], ['増田有華', '2期'], ['松原夏海', '2期'], ['宮澤佐江', '2期'],
  ['板野友美', '1期'], ['浦野一美', '1期'], ['小嶋陽菜', '1期'], ['佐藤由加理', '1期'], ['篠田麻里子', '1.5期'], ['高橋みなみ', '1期'], ['平嶋夏海', '1期'], ['前田敦子', '1期'], ['峯岸みなみ', '1期'],
];
const teamPB = ['多田愛佳', '宮崎美穂', '高城亜樹', '柏木由紀', '宮澤佐江', '仁藤萌乃', '前田亜美'];
const teamYJ = ['北原里英', '仲川遥香', '河西智美', '倉持明日香', '峯岸みなみ', '菊地あやか', '指原莉乃'];
const identities = [...staged, ...discoveries];
const byName = new Map(identities.map((person) => [person.name_ja, person]));
const addUnique = (list, value) => [...new Set([...(list ?? []), value])];
const upsert = (list, row) => {
  const index = list.findIndex((entry) => entry.id === row.id);
  if (index >= 0) list[index] = row;
  else list.push(row);
};
const sourceIds = ['AKB15-S610', 'AKB15-S611', 'AKB15-S612', 'AKB15-S613', 'AKB15-S614', 'AKB15-S615'];
const claimIds = ['AKB15-C599', 'AKB15-C600', 'AKB15-C601', 'AKB15-C602', 'AKB15-C603', 'AKB15-C604'];
const eventIds = [
  'akb-2009-theater-fourth-anniversary-300mvp-announcement',
  'akb-2009-theater-fourth-anniversary-300mvp-event',
  'akb-2009-team-pb-first-reveal-performance',
  'akb-2009-team-yj-first-reveal-performance',
];
const requiredData = [
  ['sources', sources, sourceIds], ['claims', claims, claimIds], ['events', events, eventIds],
];
for (const [label, rows, ids] of requiredData) {
  const present = new Set(rows.map((row) => row.id));
  const existing = ids.filter((id) => present.has(id));
  if (existing.length !== 0 && existing.length !== ids.length) throw new Error(`Partial H108 ${label} state; refusing to mix batch versions: ${existing.join(', ')}`);
}
if (!matrix.rows.some((row) => row.id === 'H108') && matrix.counts.rows !== matrix.rows.length) throw new Error('History matrix row count is inconsistent before H108');
if (roster.length !== 53 || new Set(roster.map(([name]) => name)).size !== 53) throw new Error('Expected 53 unique member names from the dated attendee report');
for (const [name, cohort] of roster) {
  const person = byName.get(name);
  if (!person) throw new Error(`No canonical identity for event-reported member: ${name}`);
  if (person.cohort !== cohort) throw new Error(`Cohort mismatch for ${name}: expected ${cohort}, got ${person.cohort}`);
}
for (const name of [...teamPB, ...teamYJ]) if (!roster.some(([memberName]) => memberName === name)) throw new Error(`Unit member is absent from event roster: ${name}`);

const sourceRows = [
  {
    id: 'AKB15-S610', title: 'AKB48 Official Blog: 〖重要〗お知らせ（2009-04-29 MVP制度更新）',
    url: 'https://ameblo.jp/akihabara48/entry-10251304955.html', published_at: '2009-04-29', publication_date_status: 'Official blog notice; the entry date is recorded in the URL and contemporary archive context.',
    retrieved_at: '2026-10-27', source_level: 'A_official_blog_notice_directly_accessed',
    observed_via: 'Directly opened the official AKB48 blog page. It describes attendance growth and additional member work as management context; lists 100/200/300MVP tiers, explicitly says 300MVP had not yet been implemented, sets 200/300MVP application/use through 2009, and says the planned member drive would be replaced with another benefit to be announced later. This is a contemporaneous policy statement, not proof of fan-wide reaction or the final December benefit.',
    content_sensitivity: 'public historical event and policy metadata; paraphrase only; no member private response inferred', claims: ['AKB15-C599'],
  },
  {
    id: 'AKB15-S611', title: 'AKB48 Official Blog: 300MVP（2009-11-21 event notice）',
    url: 'https://ameblo.jp/akihabara48/entry-10393561657.html', published_at: '2009-11-21', publication_date_status: 'Official notice date exposed by the page metadata and contemporaneous attendee account.',
    retrieved_at: '2026-10-27', source_level: 'A_official_event_notice_directly_accessed',
    observed_via: 'Direct HTTP retrieval succeeded. The notice asks qualifying 300MVP attendees to reserve December 8, the theater fourth anniversary; says a theater event would begin at 18:00, its title was still undecided, and 53 AKB48 members were planned. It does not list names, public ticket access, number of eligible fans, or attendance.',
    content_sensitivity: 'public schedule and planned group participation; no player eligibility beyond later notice inferred', claims: ['AKB15-C600'],
  },
  {
    id: 'AKB15-S612', title: 'AKB48 Official Blog: AKB48劇場4周年記念イベントのご案内（2009-12-07）',
    url: 'https://ameblo.jp/akihabara48/entry-10405754587.html', published_at: '2009-12-07', publication_date_status: 'Official notice identifies the event as the next day, 2009-12-08; same-night timestamp is retained as the posted date.',
    retrieved_at: '2026-10-27', source_level: 'A_official_event_access_notice_directly_accessed',
    observed_via: 'Direct HTTP retrieval succeeded. The notice says participation is for customers who achieved 300MVP; asks them to show photo ID and their 300MVP card at information desk check-in from 16:30 to 17:30; says lottery admission is planned from 17:40; late entry is possible but reception ends at 20:00. It does not state that a missed event cancels the underlying MVP status.',
    content_sensitivity: 'public eligibility and same-day access rules; no ticket lottery odds, capacity, cost, or forfeiture inferred', claims: ['AKB15-C601'],
  },
  {
    id: 'AKB15-S613', title: 'AKB48＠メモリスト: AKB48劇場4周年「古参でよかった」300MVPイベント（09/12/08）',
    url: 'https://akb48.blog.fc2.com/blog-entry-2845.html', published_at: '2009-12-10', publication_date_status: 'The report is dated 2009-12-10 17:45 and describes the 2009-12-08 event.',
    retrieved_at: '2026-10-27', source_level: 'B_contemporaneous_attendee_report_directly_accessed',
    observed_via: 'The report body and named greetings were directly retrieved by HTTP and opened through web search once; later direct web opens returned HTTP 403. It describes 53 members greeting in 7期生-to-1期生 order, the event title, a retrospective, Team PB and Team YJ song introductions, and an estimated seating/attendance scene. Treat the attendance figures and all reported impressions as one observer account, not audited totals or population sentiment. Names are counted only as a shared dated event roster.',
    content_sensitivity: 'contemporaneous fan observation; quote no long dialogue; no private member-player relationship or universal reaction', claims: ['AKB15-C602', 'AKB15-C603'],
  },
  {
    id: 'AKB15-S614', title: 'AKB48 Official Discography: 桜の栞【通常盤/Type-A】',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/media_id-32/', published_at: '2010-02-17', publication_date_status: 'Official discography lists the release date and Type-A contents.',
    retrieved_at: '2026-10-27', source_level: 'A_official_discography_directly_accessed',
    observed_via: 'Directly retrieved the current official static discography page. It lists the 2010-02-17 release and 遠距離ポスター（歌：チームPB） on Type-A, including its music clip. This supports a later, optional song-recognition callback; it does not establish player purchase or listening.',
    content_sensitivity: 'public release metadata; no lyrics, cover art, or media copied', claims: ['AKB15-C604'],
  },
  {
    id: 'AKB15-S615', title: 'AKB48 Official Discography: 桜の栞【通常盤/Type-B】',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/media_id-32/po-2/', published_at: '2010-02-17', publication_date_status: 'Official discography lists the release date and Type-B contents.',
    retrieved_at: '2026-10-27', source_level: 'A_official_discography_directly_accessed',
    observed_via: 'Directly retrieved the current official static discography page. It lists the 2010-02-17 release and Choose me!（歌：チームYJ） on Type-B, including its music clip. This supports a later, optional song-recognition callback; it does not establish player purchase or listening.',
    content_sensitivity: 'public release metadata; no lyrics, cover art, or media copied', claims: ['AKB15-C604'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C599', claim: 'The official AKB48 notice of 2009-04-29 lists 100/200/300MVP tiers and explicitly says the 300MVP benefit had not yet been implemented at that time. It limits the application/use period for 200/300MVP to the end of 2009 and says the previously planned member-drive benefit would be replaced, with details to follow. The notice frames rising theater attendance and increased member work as management context; this is not a fan-population survey.',
    source_ids: ['AKB15-S610'], event_date: '2009-04-29', known_since: '2009-04-29', date_precision: 'Official notice date; prospective policy statement.',
    verification_status: 'official_contemporaneous_policy_notice_directly_accessed', valid_from: '2009-04-29', valid_to: '2009-12-31', content_sensitivity: 'public institutional policy; attributed management context',
    scope: 'Do not project the later 300MVP event backward as an already operating benefit in April. This source does not establish the exact attendance counting or card administration rules.',
  },
  {
    id: 'AKB15-C600', claim: 'The official 2009-11-21 notice scheduled an AKB48 theater fourth-anniversary event on 2009-12-08 at 18:00, asked qualifying 300MVP attendees to reserve that date, said 53 members were planned, and left the event title undecided. This is a schedule and planned cast, not proof of individual fan receipt, attendance, or public access.',
    source_ids: ['AKB15-S611'], event_date: '2009-12-08', known_since: '2009-11-21', date_precision: 'Day and 18:00 start are stated in the official notice.',
    verification_status: 'official_schedule_notice_directly_accessed; planned_53_member_count_only', valid_from: '2009-11-21', valid_to: '2009-12-08', content_sensitivity: 'public event schedule',
    scope: 'Keep “title undecided” as the state of the November notice. “古参でよかった” is a title reported at the event, not known from this announcement.',
  },
  {
    id: 'AKB15-C601', claim: 'The official 2009-12-07 access notice limited participation to customers who had achieved 300MVP, required photo ID and the 300MVP card at information desk check-in from 16:30 to 17:30, planned lottery admission from 17:40, allowed late entry, and closed reception at 20:00. The notice says nothing about ticket cost, selection odds, total eligible people, or loss of MVP status after missing the event.',
    source_ids: ['AKB15-S612'], event_date: '2009-12-08', known_since: '2009-12-07', date_precision: 'Same-day event instructions posted the preceding evening; 17:40 is marked planned.',
    verification_status: 'official_access_instructions_directly_accessed', valid_from: '2009-12-07', valid_to: '2009-12-08', content_sensitivity: 'public eligibility and access procedure',
    scope: 'Eligibility is a documented event gate; do not model attendance as purchasable or infer a miss cancels the separately earned MVP status.',
  },
  {
    id: 'AKB15-C602', claim: 'A contemporaneous attendee report dated 2009-12-10 describes the 2009-12-08 event as “古参でよかった”, reports 53 members greeting in 7期生-to-1期生 order, and describes a retrospective and a shared anniversary programme. The report estimates the audience/seating in approximate terms; those figures are one observer’s account, not audited capacity or an official attendee count.',
    source_ids: ['AKB15-S613', 'AKB15-S611', 'AKB15-S612'], event_date: '2009-12-08', known_since: '2009-12-10', date_precision: 'Event date corroborated by official notices; detailed programme and roster come from one report.',
    verification_status: 'official_schedule_plus_one_contemporaneous_attendee_report; event_details_attributed; audience_estimates_unverified', valid_from: '2009-12-08', valid_to: '2009-12-08', content_sensitivity: 'public event account and bounded observer reaction',
    scope: 'The reported roster supports one shared event topic for 53 named members. No separate personal highlight, private affection, audience consensus, or player attendance is inferred.',
  },
  {
    id: 'AKB15-C603', claim: 'The same attendee report describes Team PB performing 「遠距離ポスター」 and Team YJ performing 「チューズ・ミー」 at the anniversary event, and names seven participants for each unit. The roster and first-performance framing are attributed to that report; they are not 14 independent personal highlights.',
    source_ids: ['AKB15-S613'], event_date: '2009-12-08', known_since: '2009-12-10', date_precision: 'One contemporaneous event report; subsequent official discography separately confirms the 2010 tracks and release.',
    verification_status: 'one_contemporaneous_attendee_report_for_event_performance_and_unit_rosters; later_official_discography_crosscheck', valid_from: '2009-12-08', valid_to: '2009-12-08', content_sensitivity: 'public performance metadata; paraphrase only',
    scope: 'Team PB: 多田愛佳、宮崎美穂、高城亜樹、柏木由紀、宮澤佐江、仁藤萌乃、前田亜美. Team YJ: 北原里英、仲川遥香、河西智美、倉持明日香、峯岸みなみ、菊地あやか、指原莉乃. Unit membership is attached to the shared event topic, not counted as another topic for those members.',
  },
  {
    id: 'AKB15-C604', claim: 'AKB48’s official discography lists 桜の栞 Type-A and Type-B for release on 2010-02-17; Type-A includes 「遠距離ポスター」（歌：チームPB） and Type-B includes 「Choose me!」（歌：チームYJ）. This supports an optional 2010 delayed recognition path without assuming a player bought, heard, or owned either edition.',
    source_ids: ['AKB15-S614', 'AKB15-S615'], event_date: '2010-02-17', known_since: '2010-02-17', date_precision: 'Official discography date.',
    verification_status: 'two_official_discography_pages_directly_accessed', valid_from: '2010-02-17', valid_to: null, content_sensitivity: 'public release metadata; no lyrics or media copied',
    scope: 'The callback is free to skip and must not imply that learning a song requires purchasing a CD.',
  },
];
for (const row of sourceRows) upsert(sources, row);
for (const row of claimRows) upsert(claims, row);

const people = roster.map(([name]) => byName.get(name));
const idsByName = new Map(people.map((person) => [person.name_ja, person.id]));
const announcement = {
  id: eventIds[0], generation: null, member_ids: [], member_names_ja: [], event_date: '2009-11-21', known_since: '2009-11-21',
  kind: 'official_300mvp_fourth_anniversary_event_notice', source_ids: ['AKB15-S611'], claim_ids: ['AKB15-C600'],
  verification_status: 'official_schedule_notice_directly_accessed; event_planned_for_2009-12-08; title_then_undecided',
  actual_attendance: 'Announcement only. The official notice plans a December 8 event at 18:00 and 53 member participants; no audience attendance, recipient notification, or ticket access is established.',
  playability: 'research_only; notice may be encountered by a qualifying 300MVP holder, missed, or learned later; no runtime trigger verified',
  scope_note: 'This row records the announcement date, not a second participant topic. Preserve the then-undecided title and the eligibility details from the separate December 7 notice.',
};
const mainEvent = {
  id: eventIds[1], generation: null, member_ids: people.map((person) => person.id), member_names_ja: people.map((person) => person.name_ja),
  event_date: '2009-12-08', known_since: '2009-11-21', kind: 'theater_fourth_anniversary_300mvp_eligible_event',
  source_ids: ['AKB15-S611', 'AKB15-S612', 'AKB15-S613'], claim_ids: ['AKB15-C600', 'AKB15-C601', 'AKB15-C602'],
  verification_status: 'official_announcement_and_access_rules_directly_accessed; one_contemporaneous_report_names_53_members_present; detailed cast and estimated audience remain report-attributed',
  actual_attendance: 'Official notice planned 53 AKB48 members. One December 10 attendee report says 53 members greeted from 7期生 to 1期生 and describes an estimated seating/audience scene. The player’s presence is never inferred.',
  playability: 'research_only; if the player is 300MVP-qualified, access still depends on valid ID/card, check-in timing, travel, work and personal constraints; otherwise they may encounter the announcement or later account but cannot enter this historical event',
  scope_note: 'Admission is restricted by the official 300MVP notice. Do not invent leave approval, travel origin, cost, odds, total eligible fans, missed-event forfeiture, participant recognition, or universal nostalgia. Count one shared 2009-12-08 topic per named member.',
};
const unitEvent = (id, names, kind, claimId, song, unit) => ({
  id, generation: null, member_ids: names.map((name) => idsByName.get(name)), member_names_ja: names,
  event_date: '2009-12-08', known_since: '2009-12-10', kind,
  source_ids: ['AKB15-S613'], claim_ids: [claimId],
  verification_status: 'one_contemporaneous_attendee_report_describes_the_unit_performance_and_named_roster; official_2010_discography_later_confirms_song_release',
  actual_attendance: `The attendee report describes ${unit} performing 「${song}」 during the anniversary programme. This is a subevent of the same evening, not an extra topic count for its members.`,
  playability: 'research_only; later official release metadata supports optional song recognition, not assumed purchase/listening',
  scope_note: 'Unit roster and event performance are report-attributed. Do not infer individual reactions or private fan relationships.',
});
for (const row of [announcement, mainEvent, unitEvent(eventIds[2], teamPB, 'team_pb_reported_first_reveal_and_event_performance', 'AKB15-C603', '遠距離ポスター', 'Team PB'), unitEvent(eventIds[3], teamYJ, 'team_yj_reported_first_reveal_and_event_performance', 'AKB15-C603', 'チューズ・ミー', 'Team YJ')]) upsert(events, row);

const topicGroup = 'akb_2009_theater_fourth_anniversary_300mvp_shared_event';
const addDatedPresence = (person) => {
  person.membership_years_verified = addUnique(person.membership_years_verified, 2009).sort((a, b) => a - b);
  person.source_ids = addUnique(person.source_ids, 'AKB15-S613');
  const interval = (person.membership_intervals_verified ?? []).find((row) => row.activity_presence_at === '2009-12-08');
  if (interval) {
    interval.source_ids = addUnique(interval.source_ids, 'AKB15-S613');
    interval.verification_status = 'one_date_named_presence_in_contemporaneous_attendee_report_of_2009_theater_fourth_anniversary; no continuous interval inferred';
    interval.scope = 'The report names this person in the evening’s 53-member greeting roster; it does not prove activity on other dates or a full membership interval.';
  } else {
    person.membership_intervals_verified.push({
      valid_from: null, valid_to: null, activity_presence_at: '2009-12-08',
      interval_type: 'one_date_named_presence in a contemporaneous attendee report; no continuous AKB48 membership interval inferred',
      source_ids: ['AKB15-S613'], verification_status: 'one_date_named_presence_in_contemporaneous_attendee_report; not an official complete membership roster',
      scope: 'The report names this person in the evening’s 53-member greeting roster; it does not prove activity on other dates or a full membership interval.',
    });
  }
  if (person.cohort_memberships?.length === 1) {
    const path = person.cohort_memberships[0];
    path.membership_years_verified = addUnique(path.membership_years_verified, 2009).sort((a, b) => a - b);
    path.membership_intervals_verified ??= [];
    const topInterval = person.membership_intervals_verified.find((row) => row.activity_presence_at === '2009-12-08');
    const pathInterval = path.membership_intervals_verified.find((row) => row.activity_presence_at === '2009-12-08');
    if (pathInterval) {
      pathInterval.source_ids = addUnique(pathInterval.source_ids, 'AKB15-S613');
      pathInterval.verification_status = topInterval.verification_status;
      pathInterval.scope = topInterval.scope;
    } else {
      path.membership_intervals_verified.push(structuredClone(topInterval));
    }
  }
};
const makeMemberRow = (person) => {
  const pb = teamPB.includes(person.name_ja);
  const yj = teamYJ.includes(person.name_ja);
  const related = [eventIds[1], ...(pb ? [eventIds[2]] : []), ...(yj ? [eventIds[3]] : [])];
  return {
    id: `akb15-member-h108-300mvp-${person.id.replace(/[^a-zA-Z0-9-]/g, '-')}`,
    generation: Number(person.cohort.match(/^\d+(?:\.\d+)?/)?.[0]), cohort: person.cohort, member_id: person.id, member_name_ja: person.name_ja,
    event_date: '2009-12-08', announcement_date: '2009-11-21', known_since: '2009-12-10',
    kind: 'member_named_in_contemporaneous_attendee_report_for_300mvp_anniversary_event',
    participation_role: 'one of 53 members reported as greeting at the shared anniversary programme; no individual highlight inferred',
    topic_group: topicGroup, related_event_id: eventIds[1], related_event_ids: related,
    source_ids: ['AKB15-S611', 'AKB15-S613'], claim_ids: ['AKB15-C600', 'AKB15-C602', ...(pb || yj ? ['AKB15-C603'] : [])],
    verification_status: 'official_notice_planned_53_member_participants; contemporaneous_report_names_this_person_in_the_53_member_event_roster; date-specific_presence_only',
    content_sensitivity: 'public event metadata; no invented member reaction, player recognition, or parasocial reward', member_year_counted: true,
    research_target_tier: '1–7期 five-topic reference is non-mandatory; shared group topic only',
    playability: 'research_only; player must meet 300MVP access gate to attend this event; awareness, work leave, travel and later song contact are separate optional routes',
    date_precision: '2009-12-08 event; the named roster was reported on 2009-12-10; no exact individual stage time is assigned',
    scope_note: 'One shared event topic for all 53 source-named members. Team PB/YJ subevent links do not create additional member-year topic counts. No complete-year membership or personal reaction is inferred.',
  };
};

const existingH108MemberRows = new Set(memberEvents.filter((row) => row.id.startsWith('akb15-member-h108-300mvp-')).map((row) => row.member_id));
for (const person of people) {
  addDatedPresence(person);
  upsert(memberEvents, makeMemberRow(person));
}

const h108 = {
  id: 'H108', title: '2009 AKB48劇場4周年與300MVP限定活動：資格、時間窗與同夜Team PB/YJ', year_range: '2009–2010',
  claim_ids: claimIds, claim_source: `${milestones}/claims.json`,
  research_status: 'Six directly retrieved sources document the April policy status, November announcement, December 7 eligibility/time rules, one contemporaneous event report with 53 named members and two unit performances, and official 2010 discography entries. The event report’s attendance estimates and participant reactions remain attributed to one observer.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the April 29 notice’s “300MVP not yet implemented” state separate from the December event; the November 21 notice announces a Dec 8 18:00 event with 53 members planned and no title yet; the Dec 7 notice gates entry to achieved 300MVP holders with photo ID and card, 16:30–17:30 check-in, planned 17:40 lottery entry and reception to 20:00. Event eligibility is historical attendance status, never purchase, hidden affection, or a random reward. Work shifts, leave approval, commute, family care, notice timing and travel can change a qualifying player’s access; non-qualified newcomers may notice the story or choose a later optional report/song path, but cannot attend the event. A missed opportunity does not imply that 300MVP status is forfeited. The attendee report’s 53-member cast is one shared event topic; PB/YJ song premieres are subevents and do not double-count. Keep the event observer’s estimates and feelings attributed; no universal fan reaction, invented member-player recognition, odds, price, cap or player attendance. Optional 2010 song callbacks need not involve CD purchase. Research-only; no runtime/save/replay changes.',
  evidence: [
    ...sourceIds.map((id) => `${milestones}/sources.json#${id}`),
    ...claimIds.map((id) => `${milestones}/claims.json#${id}`),
    ...eventIds.map((id) => `${milestones}/events.json#${id}`),
    ...people.map((person) => `${milestones}/member-events.json#akb15-member-h108-300mvp-${person.id.replace(/[^a-zA-Z0-9-]/g, '-')}`),
    reportPath.replace(`${root}\\`, '').replaceAll('\\', '/'),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds six sources, six claims, four group timeline rows and 53 one-topic shared member candidates. Member dates are event-specific slices; complete membership intervals and the denominator remain unknown. Story branches are research seeds only.',
};
const matrixIndex = matrix.rows.findIndex((row) => row.id === 'H108');
if (matrixIndex >= 0) matrix.rows[matrixIndex] = h108;
else matrix.rows.push(h108);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = 107;
matrix.counts.gap = 91;
matrix.counts.partial_mechanism = 16;
matrix.counts.reference_study_only = 1;
matrix.counts.fully_verified_contracts = 0;
matrix.date = '2026-10-27';

const report = `# H108｜2009年 AKB48劇場4周年、300MVP 與工作時間窗

## 研究範圍與證據層級

本批把一場有明確資格門檻的限定活動，整理成「累積劇場經歷 → 留意公告 → 核對資格 → 班表／交通衝突 → 當晚或錯過 → 後來接觸歌曲」的候選互動鏈。官方公告與官方唱片目錄為第一手來源；2009年觀眾報告只代表一位目擊者。所有玩法構想都仍是 research-only，沒有接入模擬器。

## 可核對時間線

- **2009-04-29：制度狀態。** 官方公告同列100／200／300MVP，但明確寫300MVP尚未實施；200／300MVP申請與使用限於年內，原計劃的成員兜風改成其他特典、細節待後公布。這代表不能把12月活動倒寫成4月已存在的常規活動。公告另以劇場到訪增加及成員劇場外工作增加作營運背景，這是官方說明，不是粉絲人口調查。
- **2009-11-21：預告。** 官方通知300MVP達成者預留12月8日，18:00在劇場舉行四周年活動；預計53名成員參加，但活動名稱尚未定。公告不證明每名合資格者收到個別通知，也沒有公開名額或中選率。
- **2009-12-07：入口規則。** 前一晚官方才列明只限達成300MVP者；須在16:30–17:30到Information核對身分證明及300MVP紀念卡，17:40起預定抽選入場；可遲到，但20:00截止受理。沒有公告說缺席會令既有MVP資格作廢。
- **2009-12-08：活動。** 觀眾報告說53名成員由7期生到1期生依次致意，並記錄劇場四年回顧。報告約估170個椅位、其中53席留給成員，並以「200人弱」描述到場者；這些是單一目擊者的估算，不當作正式場館容量或核實總人數。
- **同一晚的分支題材。** 同一報告記錄Team PB演出「遠距離ポスター」，Team YJ演出「チューズ・ミー」，各列七名成員。這兩段是同一晚的子事件，不重複增加十四人的年度題材數。報告中的觀眾情緒／互動只可作該作者觀察，不代表全場共識。
- **2010-02-17：可選延後回響。** 官方唱片目錄核實《桜の栞》Type-A收錄「遠距離ポスター」（Team PB），Type-B收錄「Choose me!」（Team YJ）。玩家可以其後免費聽到、從朋友／媒體得知、略過或完全沒有接觸；不以購買任何CD作為理解故事的必要條件。

## 玩家遭遇設計草稿（未實作）

1. **長期劇場觀眾，12月仍做輪班工作：** 玩家已達300MVP，因此有資格；但公佈的報到窗與工作班次重疊。可嘗試換班／請假（成功率及代價由人物工作狀態決定）、接受不能出席、或在不改變自己身份的情況下稍後看報道。選擇不應消除累積的劇場記憶，也不能假設活動缺席令資格失效。
2. **住得遠或要照顧家人的合資格者：** 16:30報到、17:40抽選、18:00活動連同交通與照顧安排構成實際成本。玩家可以計算旅程、尋找替代照顧、選擇只看之後的公開回顧，或放棄這一晚；沒有票價、住宿費或抽選率的來源時不寫具體數值。
3. **2009年才認識AKB的中學生／海外粉絲：** 看見「300MVP限定」可能感到好奇、覺得遙遠、轉而關注新歌，或無興趣略過。歷史活動本身不能因玩家想去而放寬資格。2010年歌曲可成為後來接觸，並非所有人都必然聽過。
4. **已淡出但仍合資格的人：** 個人粉絲記錄提到公告時間晚，並以作者觀點提出上班者需請半日假及擔心缺席是否失去資格。這可化成玩家的疑問／回憶，不可寫成官方確有沒收資格或所有上班族都無法參與。
5. **粉絲回顧與團體歷史：** 出席者可能把當晚視為見到熟面孔的聚會；其他玩家可能只記得一首歌、同朋友交換資訊、或多年後才知道活動。稱號可依玩家實際參與形成，例如「300回の向こう側」（資格／出席須按不同條件記錄）或「前夜のシフト表」；不把課金、成員私人好感或消費多寡變成成功指標。

## 成員資料處理

觀眾報告明列53名成員。本批在統一成員表中新增53筆共享活動候選，每位只計一個 topic_group，並加上2009-12-08日期限定的出席切片。Team PB／YJ的14名參與者連到同場子事件但不多計題；沒有為任何人虛構個人反應、名言或對玩家的認知。這是有來源的團體工作共享資料，不表示每位成員都另有代表性個人名場面。1–7期每人5題只是非強制研究參考；本批僅提供其中一個共享題材。完整在籍起訖日及年度人年分母仍未知。

## 資料與驗收界線

- 新增6來源、6主張、4個團體時間線事件、53筆共享成員題材；1.5期篠田麻里子仍在同一 canonical 成員表中。
- 53名成員都以來源報告中的一期別核對至現有 canonical identity；日期只表示該晚報告列名，不推斷加入日或完整在籍期間。
- H108 在驗收矩陣列為 runtime_status=gap、runtime_verified=false。不代表玩法已可實玩；0.11 凍結 runtime、存檔和舊版 replay 不變。
- 觀眾數字、當晚情緒、缺席後資格、票價、抽選勝率、具體玩家通知方式及每位成員的個別舞台片段仍未知或未由官方證實。

## 來源

1. [AKB48官方公告：2009-04-29 MVP制度更新](https://ameblo.jp/akihabara48/entry-10251304955.html)
2. [AKB48官方公告：300MVP與12月8日活動（2009-11-21）](https://ameblo.jp/akihabara48/entry-10393561657.html)
3. [AKB48官方公告：劇場4周年活動入場安排（2009-12-07）](https://ameblo.jp/akihabara48/entry-10405754587.html)
4. [AKB48＠メモリスト：劇場4周年「古参でよかった」目擊報告（2009-12-10）](https://akb48.blog.fc2.com/blog-entry-2845.html)
5. [AKB48官方唱片目錄：《桜の栞》Type-A](https://www.akb48.co.jp/about/discography/detail_cd/media_id-32/)
6. [AKB48官方唱片目錄：《桜の栞》Type-B](https://www.akb48.co.jp/about/discography/detail_cd/media_id-32/po-2/)
`;
writeFileSync(reportPath, report, 'utf8');

for (const person of people) upsert(memberEvents, makeMemberRow(person));
matrix.rows[matrix.rows.length - 1] = h108;
writeJson(`${milestones}/sources.json`, sources);
writeJson(`${milestones}/claims.json`, claims);
writeJson(`${milestones}/events.json`, events);
writeJson(`${milestones}/member-events.json`, memberEvents);
writeJson(`${chronology}/staged-members.json`, staged);
writeJson(`${milestones}/member-discoveries.json`, discoveries);
writeJson('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({
  batch: 'H108', sources: sourceIds.length, claims: claimIds.length, groupEvents: eventIds.length,
  memberCandidates: people.length, newCanonicalRows: new Set(people.map((person) => person.id)).size,
  rosterByCohort: Object.fromEntries([...new Set(roster.map(([, cohort]) => cohort))].map((cohort) => [cohort, roster.filter(([, value]) => value === cohort).length])),
  priorH108Rows: existingH108MemberRows.size, matrix: matrix.counts, report: 'docs/research/akb-2009-theater-fourth-anniversary-h108.md',
}));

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
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };

const ids = {
  officialShuffle: 'AKB15-S911', oriconShuffle: 'AKB15-S912', team4Debut: 'AKB15-S913',
  assignmentClaim: 'AKB15-C908', scheduleClaim: 'AKB15-C909', debutClaim: 'AKB15-C910', mcClaim: 'AKB15-C911',
};
const assignments = [
  ['Team A', ['谷川聖','早坂つむぎ','岡部麟','小栗有以','長久玲奈','人見古都音','奥本陽菜','下尾みう','吉田華恋','下青木香鈴']],
  ['Team K', ['横山結衣','小田えりな','左伴彩佳','横道侑里','橋本陽菜','山田菜々美','中野郁海','春本ゆき','寺田美咲','倉野尾成美','山田杏華','谷口もか']],
  ['Team B', ['佐藤朱','本田仁美','清水麻璃亜','吉川七瀬','佐藤栞','服部有菜','太田奈緒','山本瑠香','奥原妃奈子','川原美咲']],
  ['Team 4', ['坂口渚沙','佐藤七海','髙橋彩音','歌田初夏','野田陽菜乃','平野ひかる','髙橋彩香','永野芹佳','大西桃香','濵咲友菜','行天優莉奈','高岡薫','宮里莉羅']],
];
const team4FirstDay = ['坂口渚沙','佐藤七海','髙橋彩音','永野芹佳','大西桃香','濵咲友菜','行天優莉奈'];
const people = [...new Map(assignments.flatMap(([team, names]) => names.map((name) => [name, { name, team }]))).values()];
if (people.length !== 45 || new Set(people.map((person) => person.name)).size !== 45) throw new Error('H169 assignment roster must contain 45 distinct members');
const memberFor = (name) => {
  const member = stagedMembers.find((row) => row.name_ja === name);
  if (!member) throw new Error(`No canonical staged identity for ${name}`);
  return member;
};
for (const person of people) memberFor(person.name);
for (const name of team4FirstDay) if (!people.some((person) => person.name === name && person.team === 'Team 4')) throw new Error(`Team 4 debut member not in assignment roster: ${name}`);

function upsert(rows, row, key, label) {
  const index = rows.findIndex((item) => item[key] === row[key]);
  if (index === -1) rows.push(row);
  else if (JSON.stringify(rows[index]) !== JSON.stringify(row)) rows[index] = row;
  if (rows.filter((item) => item[key] === row[key]).length !== 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
}
const sourceRows = [
  {
    id: ids.officialShuffle,
    title: 'AKB48 Team 8官方：劇場12周年公演宣布Team 8成員兼任四隊（2017-12-11回顧）',
    url: 'https://www.akb48team8.jp/news/list/20171211-934476200679161.php',
    published_at: '2017-12-11',
    publication_date_status: 'Official Team 8 archive page dated 2017-12-11; it identifies the theater anniversary show as held on 2017-12-08.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_team8_announcement_recap_and_assignment_roster',
    observed_via: 'Opened the complete official recap. It says the 2017-12-08 AKB48 Theater 12th-anniversary performance ended with a surprise shuffle announcement. It lists 45 Team 8 members assigned to concurrent positions across Teams A/K/B/4, excluding 舞木香純 and 廣瀬なつき because they had announced graduation. The article says Team 8 activity would continue. The roster proves announced assignment, not that every listed member attended the theater announcement or the effective date of each assignment. The source page spells 奧本陽菜; the unified identity table uses 奥本陽菜.',
    content_sensitivity: 'official group assignment announcement and team roster',
    rights_status: 'metadata_and_limited_paraphrase_only; no photographs or full article mirrored',
    claims: [ids.assignmentClaim],
  },
  {
    id: ids.oriconShuffle,
    title: 'ORICON NEWS：2017年12月8日AKB48組閣及新體制預定於春季開始',
    url: 'https://www.oricon.co.jp/news/2101966/',
    published_at: '2017-12-08',
    publication_date_status: 'Contemporaneous ORICON report published at 20:25 on 2017-12-08.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_news_report',
    observed_via: 'Opened the report. It describes the 12th-anniversary show and shuffle announcement, reports that the new system was expected to begin from spring 2018, and says Team 8 would continue while its 45 members held concurrent positions. “Expected from spring” is the report’s contemporaneous plan, not the effective date of every assignment or proof that each player knew it.',
    content_sensitivity: 'contemporaneous report of public team restructuring',
    rights_status: 'metadata_and_limited_paraphrase_only; no article text or image mirrored',
    claims: [ids.scheduleClaim],
  },
  {
    id: ids.team4Debut,
    title: 'AKB48 Team 8官方：Team 4「手をつなぎながら」初日有七名Team 8兼任成員出演（2018-06-07回顧）',
    url: 'https://www.akb48team8.jp/report/kanto/20180607-501754740491190.php',
    published_at: '2018-06-07',
    publication_date_status: 'Official Team 8 report dated 2018-06-07 describes the opening performance held on 2018-06-06.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_post_event_stage_report',
    observed_via: 'Opened the full official report. It identifies the 2018-06-06 opening performance of the new Team 4 “手をつなぎながら” stage and names seven Team 8 concurrent members as opening-day performers: 坂口渚沙、佐藤七海、髙橋彩音、永野芹佳、大西桃香、濵咲友菜、行天優莉奈. The article’s comments about performance and MC are its own report, not measured audience response. The description is scoped to this Team 4 stage and these seven members.',
    content_sensitivity: 'official public theater performance and event report',
    rights_status: 'metadata_and_limited_paraphrase_only; no performance images or full report mirrored',
    claims: [ids.debutClaim, ids.mcClaim],
  },
];

const claimRows = [
  {
    id: ids.assignmentClaim,
    claim: 'AKB48 Team 8官方回顧記錄，2017-12-08劇場12周年特別公演中公布組閣：除已宣布畢業的舞木香純及廣瀬なつき外，45名Team 8成員被列入Team A、K、B、4的兼任名單；Team 8活動仍會繼續。這是公告名冊，不證明45人都在場或兼任於該日已生效。',
    source_ids: [ids.officialShuffle], event_date: '2017-12-08', known_since: '2017-12-08',
    date_precision: 'The official recap was published Dec. 11 and identifies the announcement as occurring during the Dec. 8 theater anniversary performance; ORICON reported it contemporaneously on Dec. 8.',
    verification_status: 'verified_official_assignment_roster_and_concurrent_team8-continuity_statement; physical attendance and effective start date not established',
    claim_type: 'TEAM8_2017_ALL_45_CONCURRENT_TEAM_ASSIGNMENTS_ANNOUNCED',
    module: 'GROUP_RESTRUCTURE_AND_MEMBER_FOLLOWING', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Treat named teams as announced concurrent assignments. Do not say all 45 attended the announcement, infer an exact effective date, or treat the reported applause as universal fan response.',
  },
  {
    id: ids.scheduleClaim,
    claim: 'ORICON於2017-12-08報道組閣公布，並把新體制開始時間描述為「預計翌年春季」；同篇稱Team 8活動會持續。這保存當時媒體所報的預期，並不等於逐一確認各隊新制度的實際生效日期。',
    source_ids: [ids.oriconShuffle], event_date: '2017-12-08', known_since: '2017-12-08',
    date_precision: 'Contemporaneous report published on announcement day; spring 2018 is phrased as an expectation.',
    verification_status: 'verified_contemporaneous_plan_wording; actual effective date not established by this report',
    claim_type: 'TEAM_SHUFFLE_EXPECTED_START_SEASON',
    module: 'GROUP_RESTRUCTURE_AND_MEMBER_FOLLOWING', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep “expected from spring” as attributed contemporaneous planning, not an exact implementation date or universal player knowledge.',
  },
  {
    id: ids.debutClaim,
    claim: 'AKB48 Team 8官方演後報導確認，新生Team 4「手をつなぎながら」公演於2018-06-06迎來初日；報導點名Team 8兼任成員坂口渚沙、佐藤七海、髙橋彩音、永野芹佳、大西桃香、濵咲友菜、行天優莉奈為初日出演者。這只確認該場及七人，不外推其他三隊的首次出演或全員履歷。',
    source_ids: [ids.team4Debut], event_date: '2018-06-06', known_since: '2018-06-07',
    date_precision: 'The official post-event article dated June 7 confirms the June 6 opening performance and named performers.',
    verification_status: 'verified_official_post_event_report_for_named_Team4_opening_day_performers',
    claim_type: 'TEAM8_MEMBERS_TEAM4_STAGE_OPENING_PERFORMANCE',
    module: 'THEATER_STAGE_ACCESS_AND_MEMBER_FOLLOWING', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Use the seven named performers only. Do not infer access, ticket result, audience reaction, or the first appearance dates for A/K/B.',
  },
  {
    id: ids.mcClaim,
    claim: '同一官方演後報導另記錄Team 4初日MC中的一段公開互動：大西桃香提及自己對腰部線條有自信後，濵咲友菜接續介紹即將推出的大西桃香首本寫真集。這是報導記錄的舞台橋段，不代表玩家在場、全體觀眾反應或兩人的私下關係。',
    source_ids: [ids.team4Debut], event_date: '2018-06-06', known_since: '2018-06-07',
    date_precision: 'Reported in the official June 7 post-event recap of the June 6 stage.',
    verification_status: 'verified_official_recap_of_public_MC_exchange; reception and player access unknown',
    claim_type: 'TEAM4_OPENING_MC_PHOTOBOOK_PROMOTION',
    module: 'MEMBER_PUBLIC_WORK_AND_STAGE_MOMENTS', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Paraphrase only. Keep the moment attributed to the official recap; do not convert it into private affection, fan consensus, or an unqualified personality trait.',
  },
];

const memberRows = [];
for (const person of people) {
  const member = memberFor(person.name);
  const suffix = member.id.replace('akb-person:', '');
  memberRows.push({
    id: `akb15-member-h169-announcement-${suffix}`, generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: person.name,
    event_date: '2017-12-08', known_since: '2017-12-08', kind: 'officially_announced_concurrent_team_assignment',
    topic_group: 'akb_2017_team8_45_concurrent_team_assignments_announced', related_event_id: 'akb-2017-team8-concurrent-team-assignment-announced',
    source_ids: [ids.officialShuffle, ids.oriconShuffle], claim_ids: [ids.assignmentClaim, ids.scheduleClaim],
    verification_status: `Official Team 8 roster lists ${person.name} for concurrent ${person.team} assignment; announcement date is established, physical attendance and effective date are not.`,
    content_sensitivity: 'public group assignment; no private facts inferred', member_year_counted: true,
    research_target_tier: 'one shared official roster topic; non-mandatory annual references; shared group topics accepted',
    participation_role: `Named in the official announced ${person.team} concurrent-assignment roster; this is not attendance evidence.`,
    playability: 'research_only; fictional player knowledge, selection of one concurrent team to follow, access and memory are not implemented',
    date_precision: 'Announcement event dated 2017-12-08; official recap published Dec. 11; no individual assignment effective date asserted.',
    scope_note: 'An announced concurrent-team roster can create a shared member topic without implying the member attended the announcement, that the player learned it immediately, or that the assignment started that day.',
  });
}
for (const name of team4FirstDay) {
  const member = memberFor(name);
  const suffix = member.id.replace('akb-person:', '');
  memberRows.push({
    id: `akb15-member-h169-team4-opening-${suffix}`, generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: name,
    event_date: '2018-06-06', known_since: '2018-06-07', kind: 'official_team4_new_stage_opening_day_performer',
    topic_group: 'akb_2018_team4_tewotsunaginagara_opening_day_team8_concurrent_performers', related_event_id: 'akb-2018-team4-tewotsunaginagara-opening',
    source_ids: [ids.team4Debut], claim_ids: [ids.debutClaim],
    verification_status: 'Official Team 8 post-event report names this member as an opening-day performer.',
    content_sensitivity: 'public theater performance only; no private traits or audience reaction inferred', member_year_counted: true,
    research_target_tier: 'one sourced shared stage topic; annual research targets remain non-mandatory',
    participation_role: 'Named among seven Team 8 concurrent members who performed on Team 4 stage opening day.',
    playability: 'research_only; player attendance, ticket outcome, schedule conflict, replay, and later discovery are not implemented',
    date_precision: 'Official article dated 2018-06-07 confirms the stage on 2018-06-06.',
    scope_note: 'Only the seven named Team 4 opening-day performers are included; do not extrapolate to first appearance dates for other teams or other members.',
  });
}
for (const name of ['大西桃香','濵咲友菜']) {
  const member = memberFor(name);
  const suffix = member.id.replace('akb-person:', '');
  memberRows.push({
    id: `akb15-member-h169-opening-mc-${suffix}`, generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: name,
    event_date: '2018-06-06', known_since: '2018-06-07', kind: 'officially_reported_team4_opening_mc_exchange',
    topic_group: 'akb_2018_team4_opening_mc_oonishi_photobook_promotion', related_event_id: 'akb-2018-team4-opening-mc-photobook-exchange',
    source_ids: [ids.team4Debut], claim_ids: [ids.mcClaim],
    verification_status: 'Official recap records a brief public MC exchange and a photo-book promotion; no audience response is measured.',
    content_sensitivity: 'public stage statement only; no private relationship or trait inferred', member_year_counted: true,
    research_target_tier: 'one specific publicly reported stage topic; annual research targets remain non-mandatory',
    participation_role: name === '大西桃香' ? 'Mentioned her confidence in her waistline during the reported MC.' : 'Followed the reported MC exchange by promoting 大西桃香’s upcoming first photo book.',
    playability: 'research_only; no player access, purchase, parasocial response, or member-to-player affection implemented',
    date_precision: 'Official article dated 2018-06-07 reports the exchange during the June 6 opening performance.',
    scope_note: 'Keep this specific exchange attributed to the official recap; paraphrase it and do not treat it as proof of private personality or audience consensus.',
  });
}

const eventRows = [
  {
    id: 'akb-2017-team8-concurrent-team-assignment-announced', generation: null,
    group_relation: 'At the Dec. 8, 2017 theater anniversary performance, a shuffle was announced. The official Team 8 recap lists 45 members for concurrent assignments across Teams A/K/B/4, excluding the two who had announced graduation, and says Team 8 activity would continue. Assignment announcement is not proof of attendance or effective date.',
    member_ids: people.map((person) => memberFor(person.name).id), member_names_ja: people.map((person) => person.name),
    scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2017-12-08', known_since: '2017-12-08',
    kind: 'official_team8_concurrent_team_assignment_announcement', source_ids: [ids.officialShuffle, ids.oriconShuffle], claim_ids: [ids.assignmentClaim, ids.scheduleClaim],
    verification_status: 'Official Team 8 assignment roster and same-day contemporaneous report; no claim that all listed members attended.',
    actual_attendance: 'The announcement occurred during the anniversary performance; individual attendance of the 45 listed members is not established by these sources.',
    playability: 'research_only; player knowledge, choice of one team to follow, school/work access, media exposure, and memory are not implemented',
    scope_note: 'One shared event for 45 publicly listed assignments. The contemporaneous “expected from spring” phrase is a plan, not a verified effective date. Team 8 activity continued.',
    related_event_ids: ['akb-2017-team8-hirose-mougi-separate-graduation-announcements'],
  },
  {
    id: 'akb-2018-team4-tewotsunaginagara-opening', generation: null,
    group_relation: 'The official Team 8 report says the new Team 4 “手をつなぎながら” stage opened on June 6, 2018 and names seven Team 8 concurrent members among the opening-day performers.',
    member_ids: team4FirstDay.map((name) => memberFor(name).id), member_names_ja: team4FirstDay,
    scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2018-06-06', known_since: '2018-06-07',
    kind: 'official_team4_stage_opening_with_team8_concurrent_members', source_ids: [ids.team4Debut], claim_ids: [ids.debutClaim],
    verification_status: 'Official post-event report identifies the opening day and seven named Team 8 performers.',
    actual_attendance: 'The report confirms these seven performed; no player attendance or ticket result is implied.',
    playability: 'research_only; follow one Team 8 member across Team 8/Team 4, attend, miss, replay later or remain unaware are not implemented',
    scope_note: 'This is scoped to one Team 4 opening-day stage and its seven named Team 8 performers; it does not confirm first performances for Teams A/K/B.',
    related_event_ids: ['akb-2017-team8-concurrent-team-assignment-announced'],
  },
  {
    id: 'akb-2018-team4-opening-mc-photobook-exchange', generation: null,
    group_relation: 'The official recap records a short opening-day MC exchange in which 大西桃香 spoke about a performance feature and 濵咲友菜 then promoted 大西桃香’s upcoming first photo book.',
    member_ids: ['大西桃香','濵咲友菜'].map((name) => memberFor(name).id), member_names_ja: ['大西桃香','濵咲友菜'],
    scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2018-06-06', known_since: '2018-06-07',
    kind: 'officially_reported_team4_opening_mc_exchange', source_ids: [ids.team4Debut], claim_ids: [ids.mcClaim],
    verification_status: 'Official recap reports this public MC moment; no audience response or private relationship inferred.',
    actual_attendance: 'This was a segment in the reported opening performance; player access is unknown.',
    playability: 'research_only; no player reaction, access, purchase or personal connection is implemented',
    scope_note: 'Use as one attributed group-stage moment; do not invent individualized fan reactions or private member dialogue.',
    related_event_ids: ['akb-2018-team4-tewotsunaginagara-opening'],
  },
];

for (const row of sourceRows) upsert(sources, row, 'id', 'source');
for (const row of claimRows) upsert(claims, row, 'id', 'claim');
for (const row of eventRows) upsert(events, row, 'id', 'event');
for (const row of memberRows) upsert(memberEvents, row, 'id', 'member event');

const memberActivityById = new Map();
for (const person of people) {
  const target = memberFor(person.name);
  const activity = memberActivityById.get(target.id) ?? { member: target, records: [] };
  activity.records.push({ year: 2017, date: '2017-12-08', sourceIds: [ids.officialShuffle], text: `2017 official concurrent assignment to ${person.team}; announcement roster presence only, not physical attendance.` });
  memberActivityById.set(target.id, activity);
}
for (const name of team4FirstDay) {
  const target = memberFor(name);
  const activity = memberActivityById.get(target.id) ?? { member: target, records: [] };
  activity.records.push({ year: 2018, date: '2018-06-06', sourceIds: [ids.team4Debut], text: 'Officially reported as a Team 4 opening-day performer.' });
  memberActivityById.set(target.id, activity);
}
for (const name of ['大西桃香','濵咲友菜']) {
  const target = memberFor(name);
  const activity = memberActivityById.get(target.id) ?? { member: target, records: [] };
  activity.records.push({ year: 2018, date: '2018-06-06', sourceIds: [ids.team4Debut], text: 'Official report names her in a public opening-day MC exchange.' });
  memberActivityById.set(target.id, activity);
}
for (const { member, records } of memberActivityById.values()) {
  const yearSources = new Map();
  for (const row of records) yearSources.set(row.year, [...new Set([...(yearSources.get(row.year) ?? []), ...row.sourceIds])]);
  const newPresence = [...yearSources].map(([year, sourceIds]) => ({
    year_presence_only: year, valid_from: null, valid_to: null, source_ids: sourceIds,
    interval_type: 'date-specific official announcement roster or named public performance; does not establish a continuous membership interval',
    verification_status: `H169 official record supports ${member.name_ja} as a named 2017 roster assignment or 2018 public stage participant only`,
    scope: year === 2017
      ? 'Officially named on the Dec. 8 concurrent-assignment roster; this supports 2017 group membership status only, not attendance or the exact assignment effective date.'
      : 'Officially named in the June 6 Team 4 opening performance; this date-specific presence does not establish a continuous membership interval.',
  }));
  const signatures = new Set(newPresence.map((interval) => `${interval.year_presence_only}|${interval.source_ids.join('|')}`));
  member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((interval) => !signatures.has(`${interval.year_presence_only}|${(interval.source_ids ?? []).join('|')}`));
  member.membership_intervals_verified.push(...newPresence);
  member.membership_intervals_verified.sort((a, b) => Number(a.year_presence_only ?? String(a.activity_presence_at ?? '').slice(0, 4)) - Number(b.year_presence_only ?? String(b.activity_presence_at ?? '').slice(0, 4)) || String(a.activity_presence_at ?? '').localeCompare(String(b.activity_presence_at ?? '')));
  member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), ...records.map((row) => row.year)])].sort((a, b) => a - b);
  member.source_ids = [...new Set([...(member.source_ids ?? []), ...records.flatMap((row) => row.sourceIds)])];
  const note = 'H169 Team 8 assignment notice and/or named Team 4 opening-stage appearance added as dated/year-specific public evidence; no unreported attendance or continuous interval inferred';
  if (!member.verification_status.includes(note)) member.verification_status = `${member.verification_status}; ${note}`;
}

const matrixRow = {
  id: 'H169', subject: 'Team 8 45人四隊兼任名單公布及2018年Team 4新公演初日', year_range: '2017-2018',
  claim_ids: claimRows.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Official Team 8 recap and contemporaneous ORICON coverage document the Dec. 8, 2017 shuffle announcement, its 45 announced concurrent assignments, Team 8 continuity, and the expectation of a spring 2018 start. A later official report confirms seven Team 8 members performed on Team 4 “手をつなぎながら” opening day June 6, 2018, plus one attributed MC/photo-book promotion. The announcement roster is not attendance evidence; the actual assignment start dates for all four teams remain outside this batch.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Represent the 2017 announcement as a shared roster topic for 45 members across A/K/B/4, excluding the two publicly announced graduates; do not imply all 45 attended the announcement or that assignments began that day. Preserve ORICON’s “expected from spring” as contemporaneous planning. In 2018, count only the seven named Team 4 opening-day performers; keep the public MC/photo-book moment attributed to the official recap. Player branches may choose one concurrent team to follow, only follow Team 8, miss the event due to work/school/travel, or learn through later coverage, but all branches remain research-only and no access is assumed. Runtime/save/replay/frozen 0.11 untouched.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`), ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...eventRows.map((row) => `${pack}/events.json#${row.id}`), ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
    'docs/research/akb-2017-team8-shuffle-and-2018-team4-debut-h169.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One 45-member shared announcement, seven named opening-stage performers and one sourced MC moment provide a group-following arc. All player scheduling, access and memory branches are research-only; no runtime mechanism is implemented.',
};
upsert(historyMatrix.rows, matrixRow, 'id', 'history matrix row');
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({ batch: 'H169', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, sourcesAdded: sourceRows.length, claimsAdded: claimRows.length, eventsAdded: eventRows.length, memberEventRowsAdded: memberRows.length, assignmentRoster: people.length, team4OpeningDayMembers: team4FirstDay.length, identities: memberActivityById.size, matrix: historyMatrix.counts }));

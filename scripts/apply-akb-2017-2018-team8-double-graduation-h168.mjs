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
  announcementSource: 'AKB15-S905',
  scheduleSource: 'AKB15-S906',
  changeIndexSource: 'AKB15-S907',
  mougiEndSource: 'AKB15-S908',
  hiroseEndSource: 'AKB15-S909',
  localPressSource: 'AKB15-S910',
  announcementClaim: 'AKB15-C904',
  scheduleClaim: 'AKB15-C905',
  mougiEndClaim: 'AKB15-C906',
  hiroseEndClaim: 'AKB15-C907',
};
const people = [
  { name: '舞木香純', id: 'akb-person:c1192cbf226a' },
  { name: '廣瀬なつき', id: 'akb-person:32e61e9531a7' },
];
const sourceRows = [
  {
    id: ids.announcementSource,
    title: 'AKB48 Team 8官方：舞木香純與廣瀬なつき在不同公演宣布畢業（2017-11-26）',
    url: 'https://www.akb48team8.jp/news/list/20171126-199499966400642.php',
    published_at: '2017-11-26',
    publication_date_status: 'The official Team 8 archive page is dated 2017-11-26 and states the announcement dates and showtimes.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_team8_announcement_and_member_statements',
    observed_via: 'Opened the full official Team 8 notice. It says 廣瀬なつき announced during the 14:15 show and 舞木香純 during the 17:45 show on 2017-11-26. The notice title uses 活動辞退; its text says each announced 卒業 and that the final dates were not yet decided. The included public statements describe 廣瀬’s plan to pursue an overseas goal and 舞木’s stated modeling goal. These are attributed public reasons, not proof of subsequent careers or private motives.',
    content_sensitivity: 'official public graduation announcements and member statements',
    rights_status: 'metadata_and_limited_paraphrase_only; no full announcement or extended quotation mirrored',
    claims: [ids.announcementClaim],
  },
  {
    id: ids.scheduleSource,
    title: 'AKB48 Team 8官方：舞木香純與廣瀬なつき握手會最終參加日及畢業公演預定日期（2017-12-09）',
    url: 'https://www.akb48team8.jp/news/list/20171209-438386533789256.php',
    published_at: '2017-12-09',
    publication_date_status: 'Official Team 8 archive page dated 2017-12-09.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_schedule_notice',
    observed_via: 'Opened the full official notice. It lists 舞木香純’s last handshake-event participation date as 2018-02-04 and graduation stage as 2018-02-17; for 廣瀬なつき it lists 2018-03-03 and 2018-03-10. These are scheduled dates, not proof that a member attended a handshake event or that the stage dates remained unchanged.',
    content_sensitivity: 'public schedule and ticket-holder service notice',
    rights_status: 'metadata_and_limited_paraphrase_only',
    claims: [ids.scheduleClaim],
  },
  {
    id: ids.changeIndexSource,
    title: 'AKB48官方新聞索引：列出「廣瀬なつき卒業公演日変更のお知らせ」（2018-01-30）',
    url: 'https://org.akb48.co.jp/news/?date=2018-02-03',
    published_at: '2018-01-30',
    publication_date_status: 'The official news archive index places the titled change notice among items dated 2018-01-30; the original detail body was not retrieved in this batch.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_archive_index_only',
    observed_via: 'Opened the official AKB48 news index and confirmed an entry titled 廣瀬なつき卒業公演日変更のお知らせ under 2018-01-30. This index alone does not provide the revised date or reason.',
    content_sensitivity: 'official notice metadata only; no body text inferred',
    rights_status: 'title_and_metadata_only',
    claims: [ids.hiroseEndClaim],
  },
  {
    id: ids.mougiEndSource,
    title: 'AKB48 Team 8官方：舞木香純於2018-02-18結束Team 8活動',
    url: 'https://www.akb48team8.jp/news/hokkaido_tohoku/20180219-982880440821438.php',
    published_at: '2018-02-19',
    publication_date_status: 'Official Team 8 notice dated 2018-02-19 describes the 2018-02-17 graduation performance and 2018-02-18 regional fair appearance as the activities marking departure.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_completion_notice',
    observed_via: 'Opened the full official Team 8 notice. It confirms the AKB48 Theater graduation stage on 2018-02-17 and the 2018-02-18 第3回 いいね！地方の暮らしフェア appearance, after which 舞木香純 graduated from Team 8. It does not establish general audience access or fan attendance.',
    content_sensitivity: 'official public activity-end notice and member comment',
    rights_status: 'metadata_and_limited_paraphrase_only; no full statement mirrored',
    claims: [ids.mougiEndClaim],
  },
  {
    id: ids.hiroseEndSource,
    title: 'AKB48 Team 8官方：廣瀬なつき於2018-03-04公演後結束活動',
    url: 'https://www.akb48team8.jp/news/chugoku_shikoku/20180304-127829116379438.php',
    published_at: '2018-03-04',
    publication_date_status: 'Official notice dated 2018-03-04 says the day’s graduation performance marked the end of her Team 8 activities.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_completion_notice',
    observed_via: 'Opened the full official Team 8 notice. It confirms 廣瀬なつき’s AKB48 Theater graduation performance and end of Team 8 activity on 2018-03-04. The original 2017-12-09 schedule had listed 2018-03-10; the official archive index lists a change-notice title on 2018-01-30, but the detail body and reason are not available in this batch.',
    content_sensitivity: 'official public activity-end notice and member comment',
    rights_status: 'metadata_and_limited_paraphrase_only; no full statement mirrored',
    claims: [ids.hiroseEndClaim],
  },
  {
    id: ids.localPressSource,
    title: 'Music Culture：舞木香純最後的粉絲前公開活動與福島地方推廣（2018-02-18）',
    url: 'https://www.music-culture.info/1117',
    published_at: '2018-02-22',
    publication_date_status: 'The article is dated 2018-02-22 and describes the event as held on 2018-02-18.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_event_report',
    observed_via: 'Opened the full report. It describes 舞木香純 appearing at the 福島県 booth during 第3回 いいね！地方の暮らしフェア, helping with 赤べこ sales and promoting Fukushima. The reporter calls it her last public appearance in front of fans and says fans came to see her; those crowd characterizations remain the reporter’s account, not a measured attendance count or universal fan response.',
    content_sensitivity: 'public regional-promotion event and attributed media account',
    rights_status: 'metadata_and_limited_paraphrase_only; no event photographs or full statement mirrored',
    claims: [ids.mougiEndClaim],
  },
];

const claimRows = [
  {
    id: ids.announcementClaim,
    claim: 'AKB48 Team 8官方公告記錄，2017-11-26高知県代表・廣瀬なつき於14:15場、福島県代表・舞木香純於17:45場，分別宣布畢業。公告標題為「活動辞退のお知らせ」，內文使用「卒業」並稱最後活動日未定；兩人的公開說明分別提到海外目標及模特兒志向。這是兩場分開公演中的兩次公告，不是同一舞台同時宣布，也不證明後續職涯或私下原因。',
    source_ids: [ids.announcementSource],
    event_date: '2017-11-26',
    known_since: '2017-11-26',
    date_precision: 'The official announcement identifies separate Team 8 shows at 14:15 and 17:45 on 2017-11-26.',
    verification_status: 'verified_official_announcement_and_attributed_public_reasons; activity-end dates were explicitly undecided at announcement time',
    claim_type: 'TEAM8_TWO_SEPARATE_GRADUATION_ANNOUNCEMENTS',
    module: 'MEMBER_ANNOUNCEMENT_AND_FAN_FOLLOWING',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Attribute the public reasons to each member statement. Do not invent reactions from other members or fans, infer personal intimacy, or describe the two separate shows as one combined announcement.',
  },
  {
    id: ids.scheduleClaim,
    claim: 'AKB48 Team 8官方於2017-12-09公告，舞木香純的握手會最終參加日預定為2018-02-04、畢業公演預定為2月17日；廣瀬なつき的對應預定日為3月3日及3月10日。公告亦列出舞木之後兩場握手會不參加及持券者後續指引。這些是當時安排，不證明實際出席或日期最終不變。',
    source_ids: [ids.scheduleSource],
    event_date: '2017-12-09',
    known_since: '2017-12-09',
    date_precision: 'This claim records when the official schedule was published; its listed future dates remain planned dates.',
    verification_status: 'verified_official_schedule_as_published; participation and later schedule changes require separate evidence',
    claim_type: 'TEAM8_GRADUATION_AND_HANDSHAKE_LAST_PARTICIPATION_SCHEDULE',
    module: 'HANDSHAKE_PARTICIPATION_AND_GRADUATION_SCHEDULE',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Never treat a listed last-participation date as proof of attendance or a successful ticket-holder visit; preserve the stated cancellations/refund follow-up as its own service context.',
  },
  {
    id: ids.mougiEndClaim,
    claim: '官方公告確認舞木香純於2018-02-17舉行劇場畢業公演，並在2月18日參加第3回「いいね！地方の暮らしフェア」後結束Team 8活動。同期報道描述她在福島ブース介紹地方特色並協助赤べこ販售，稱該日為最後一次面向粉絲的公開活動；報道對到場粉絲的描述屬記者觀察，不是量化人數。舞木的劇場公演日與最後活動日相隔一天。',
    source_ids: [ids.mougiEndSource, ids.localPressSource],
    event_date: '2018-02-18',
    known_since: '2018-02-19',
    date_precision: 'Official notice published 2018-02-19 explicitly dates the graduation stage to Feb. 17 and the final regional fair appearance to Feb. 18.',
    verification_status: 'verified_official_activity_end_and_contemporaneous_regional_event_report; press characterization of the audience remains attributed',
    claim_type: 'TEAM8_MOUGI_GRADUATION_STAGE_AND_FINAL_PUBLIC_REGIONAL_EVENT',
    module: 'MEMBER_DEPARTURE_AND_REGIONAL_FAN_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep graduation performance, final activity, and press-described final fan-facing appearance distinct. Do not turn reporter’s crowd description into a count or consensus. Player travel and access are fictional branches, not observed history.',
  },
  {
    id: ids.hiroseEndClaim,
    claim: 'AKB48 Team 8官方2017-12-09曾把廣瀬なつき畢業公演排在2018-03-10；官方新聞索引顯示2018-01-30有一則「廣瀬なつき卒業公演日変更のお知らせ」，而官方2018-03-04公告確認她當日完成畢業公演並結束活動。故實際日期為3月4日；改期公告本文及改期原因未在本批取得，不作推論。',
    source_ids: [ids.scheduleSource, ids.changeIndexSource, ids.hiroseEndSource],
    event_date: '2018-03-04',
    known_since: '2018-03-04',
    date_precision: 'The scheduled date appears in the Dec. 9, 2017 official notice; a Jan. 30, 2018 official archive index lists a date-change notice; the Mar. 4 official completion notice confirms the actual performance/end date.',
    verification_status: 'verified_actual_official_performance_and_end_date; change-notice body and reason not retrieved',
    claim_type: 'TEAM8_HIROSE_RESCHEDULED_GRADUATION_AND_ACTIVITY_END',
    module: 'MEMBER_DEPARTURE_SCHEDULE_CHANGE_AND_FAN_PLANNING',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Distinguish planned, amended and actual dates. Do not infer why the date changed, that a fan had already bought travel, or any universal emotional reaction.',
  },
];

const personByName = new Map(stagedMembers.map((person) => [person.name_ja, person]));
for (const person of people) {
  if (personByName.get(person.name)?.id !== person.id) throw new Error(`Canonical identity mismatch for ${person.name}`);
}
const eventRows = [
  {
    id: 'akb-2017-team8-hirose-mougi-separate-graduation-announcements',
    generation: null,
    group_relation: 'On 2017-11-26, two Team 8 members announced graduation during separate theater performances: 廣瀬なつき at 14:15 and 舞木香純 at 17:45. The official notice uses 活動辞退 in its title, reports their public announcement of 卒業, and says final dates were not yet set.',
    member_ids: people.map((person) => person.id), member_names_ja: people.map((person) => person.name),
    scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2017-11-26', known_since: '2017-11-26',
    kind: 'two_separate_team8_graduation_announcements_in_birthday_performances',
    source_ids: [ids.announcementSource], claim_ids: [ids.announcementClaim],
    verification_status: 'Official announcement and member statements; two distinct showtimes, no shared stage inferred.',
    actual_attendance: 'The announcement occurred during public theater performances; no player attendance, ticket result or viewing is implied.',
    playability: 'research_only; event discovery, fan response, travel, work/school conflicts and follow-through are not implemented',
    scope_note: 'Share one dated announcement topic across the two members but preserve the distinct shows and separately attributed career goals. Do not narrate other members’ reactions or private relationships.',
    related_event_ids: ['akb-2018-team8-mougi-graduation-stage', 'akb-2018-team8-mougi-last-regional-event', 'akb-2018-team8-hirose-graduation-stage-and-end'],
  },
  {
    id: 'akb-2018-team8-mougi-graduation-stage', generation: null,
    group_relation: '舞木香純 held her AKB48 Theater graduation performance on 2018-02-17. The official Dec. 2017 schedule had published this date in advance.',
    member_ids: [people[0].id], member_names_ja: [people[0].name], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2018-02-17', known_since: '2018-02-19', kind: 'official_team8_graduation_theater_performance',
    source_ids: [ids.scheduleSource, ids.mougiEndSource], claim_ids: [ids.scheduleClaim, ids.mougiEndClaim],
    verification_status: 'Official schedule followed by official completion notice.', actual_attendance: 'The official page confirms the performance occurred; no player attendance or ticket result is implied.',
    playability: 'research_only; ticket probability, attendance, media replay and fan memory are not implemented',
    scope_note: 'This is the graduation-stage date, not the last Team 8 activity date; the official page states she also appeared at a public event the following day.',
    related_event_ids: ['akb-2017-team8-hirose-mougi-separate-graduation-announcements', 'akb-2018-team8-mougi-last-regional-event'],
  },
  {
    id: 'akb-2018-team8-mougi-last-regional-event', generation: null,
    group_relation: 'The official Team 8 notice says 舞木香純’s appearance at the 2018-02-18 第3回 いいね！地方の暮らしフェア marked the end of her Team 8 activity. A contemporaneous report describes her helping at the 福島県 booth and promoting local life and 赤べこ.',
    member_ids: [people[0].id], member_names_ja: [people[0].name], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2018-02-18', known_since: '2018-02-19', kind: 'official_team8_final_activity_at_regional_lifestyle_fair',
    source_ids: [ids.mougiEndSource, ids.localPressSource], claim_ids: [ids.mougiEndClaim],
    verification_status: 'Official source confirms this appearance as the activity-end marker; contemporaneous media supplies the attributed booth details.',
    actual_attendance: 'The performer’s appearance is officially confirmed. The press report describes fans at the booth but supplies no audited count; no player attendance is implied.',
    playability: 'research_only; regional-event discovery, journey costs, work schedules and player attendance are not implemented',
    scope_note: 'Preserve the distinction between the graduation stage on Feb. 17 and the final public event on Feb. 18. Reporter’s fan-crowd characterization is attributed, not a population claim.',
    related_event_ids: ['akb-2017-team8-hirose-mougi-separate-graduation-announcements', 'akb-2018-team8-mougi-graduation-stage'],
  },
  {
    id: 'akb-2018-team8-hirose-graduation-stage-and-end', generation: null,
    group_relation: '廣瀬なつき completed her AKB48 Theater graduation performance and ended Team 8 activity on 2018-03-04. The 2017 schedule had listed Mar. 10, and the official news index shows a Jan. 30 date-change notice; the change notice body and reason were not retrieved.',
    member_ids: [people[1].id], member_names_ja: [people[1].name], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2018-03-04', known_since: '2018-03-04', kind: 'official_team8_graduation_stage_after_schedule_change',
    source_ids: [ids.scheduleSource, ids.changeIndexSource, ids.hiroseEndSource], claim_ids: [ids.hiroseEndClaim],
    verification_status: 'Official published plan, official index record of a change notice and official actual completion notice; the change rationale is unknown.',
    actual_attendance: 'The official page confirms the performance occurred; no player attendance or ticket result is implied.',
    playability: 'research_only; date-change notification, travel adjustment, attendance, replay and long-term memory are not implemented',
    scope_note: 'Keep planned Mar. 10 separate from actual Mar. 4. Do not invent the reason for the schedule change or imply that a player had planned travel.',
    related_event_ids: ['akb-2017-team8-hirose-mougi-separate-graduation-announcements'],
  },
];

const memberRows = [
  { id: `akb15-member-h168-announcement-${people[0].id.split(':')[1]}`, person: people[0], date: '2017-11-26', event: eventRows[0], kind: 'official_graduation_announcement_during_separate_1745_birthday_show', claimId: ids.announcementClaim, sourceIds: [ids.announcementSource], role: 'Announced graduation during the 17:45 show; the official statement names a modeling goal. Separate from the 14:15 show announcement.', confidence: 'Officially attributed announcement and stated reason; final activity date was then undecided.' },
  { id: `akb15-member-h168-announcement-${people[1].id.split(':')[1]}`, person: people[1], date: '2017-11-26', event: eventRows[0], kind: 'official_graduation_announcement_during_separate_1415_birthday_show', claimId: ids.announcementClaim, sourceIds: [ids.announcementSource], role: 'Announced graduation during the 14:15 show; the official statement names an overseas goal. Separate from the 17:45 show announcement.', confidence: 'Officially attributed announcement and stated reason; final activity date was then undecided.' },
  { id: `akb15-member-h168-mougi-theater-${people[0].id.split(':')[1]}`, person: people[0], date: '2018-02-17', event: eventRows[1], kind: 'official_graduation_theater_performance', claimId: ids.mougiEndClaim, sourceIds: [ids.mougiEndSource], role: 'Official notice confirms the AKB48 Theater graduation performance.', confidence: 'Official activity-end notice confirms the stage date; attendance and ticket access for a player are not established.' },
  { id: `akb15-member-h168-mougi-fair-${people[0].id.split(':')[1]}`, person: people[0], date: '2018-02-18', event: eventRows[2], kind: 'official_final_team8_activity_regional_promotion', claimId: ids.mougiEndClaim, sourceIds: [ids.mougiEndSource, ids.localPressSource], role: 'Officially recorded final activity at the regional fair; contemporaneous press describes her at the 福島県 booth promoting local attractions and 赤べこ.', confidence: 'Official end-date marker plus attributed press report; no audience total or consensus inferred.' },
  { id: `akb15-member-h168-hirose-end-${people[1].id.split(':')[1]}`, person: people[1], date: '2018-03-04', event: eventRows[3], kind: 'official_graduation_theater_performance_and_activity_end', claimId: ids.hiroseEndClaim, sourceIds: [ids.hiroseEndSource], role: 'Official notice confirms her graduation performance and end of Team 8 activity on this date.', confidence: 'Official actual date; original detail text for the date-change announcement and its reason remain unavailable.' },
];

function upsert(rows, row, label) {
  const old = rows.find((item) => item.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`Refusing to overwrite different ${label} ${row.id}`);
  if (!old) rows.push(row);
}
for (const row of sourceRows) upsert(sources, row, 'source');
for (const row of claimRows) upsert(claims, row, 'claim');
for (const row of eventRows) upsert(events, row, 'event');
for (const row of memberRows) {
  const { id, person, date, event, kind, claimId, sourceIds, role, confidence } = row;
  upsert(memberEvents, {
    id, generation: null, cohort: 'チーム8', member_id: person.id, member_name_ja: person.name, event_date: date,
    known_since: date === '2018-02-17' || date === '2018-02-18' ? '2018-02-19' : date,
    kind, topic_group: date === '2017-11-26' ? 'akb_2017_team8_separate_mougi_hirose_graduation_announcements' : `akb_${date.slice(0, 4)}_team8_${person.name === '舞木香純' ? 'mougi' : 'hirose'}_${date.slice(5)}_${kind}`,
    related_event_id: event.id, source_ids: sourceIds, claim_ids: [claimId], verification_status: confidence,
    content_sensitivity: 'public announcement or documented public performance only; no private traits, private contact or member-to-player affection inferred',
    member_year_counted: true, research_target_tier: 'one sourced public topic; shared group context is valid and annual topic targets remain non-mandatory',
    participation_role: role, playability: 'research_only; fictional player access, schedule conflicts, choices and memory are not implemented',
    date_precision: `Officially documented public event date ${date}; this is a date-specific presence slice and does not establish a continuous membership interval.`,
    scope_note: 'Share group context where appropriate without inventing a unique personal highlight. Distinguish announcement, scheduled date, graduation-stage date and final activity date. Player life paths remain fictional and are not claims about actual fans.',
  }, 'member event');
}

for (const source of sourceRows) {
  const old = sources.find((row) => row.id === source.id);
  if (old.claims.join('|') !== source.claims.join('|')) throw new Error(`Source claim mismatch ${source.id}`);
}

const activityDatesById = new Map();
for (const row of memberRows) {
  const list = activityDatesById.get(row.person.id) ?? [];
  list.push({ name: row.person.name, date: row.date, sourceIds: row.sourceIds, kind: row.kind, role: row.role });
  activityDatesById.set(row.person.id, list);
}
for (const person of people) {
  const activityRows = activityDatesById.get(person.id);
  const newIntervals = activityRows.map((row) => ({
    valid_from: null, valid_to: null, activity_presence_at: row.date,
    interval_type: 'date-specific official public announcement or performance/activity; does not establish continuous membership interval',
    source_ids: row.sourceIds,
    verification_status: `H168 official record supports ${row.name} at this dated public announcement/activity only`,
    scope: 'This dated public activity slice does not establish original accession date, uninterrupted membership, or any unrecorded interim activity.',
  }));
  const updated = stagedMembers.find((entry) => entry.id === person.id);
  const otherIntervals = updated.membership_intervals_verified.filter((interval) => !activityRows.some((row) => interval.activity_presence_at === row.date && interval.source_ids?.some((id) => row.sourceIds.includes(id))));
  updated.membership_intervals_verified = [...otherIntervals, ...newIntervals].sort((a, b) => String(a.activity_presence_at).localeCompare(String(b.activity_presence_at)));
  updated.membership_years_verified = [...new Set([...updated.membership_years_verified, ...activityRows.map((row) => Number(row.date.slice(0, 4)))])].sort((a, b) => a - b);
  updated.source_ids = [...new Set([...(updated.source_ids ?? []), ...activityRows.flatMap((row) => row.sourceIds)])];
  const verificationNote = 'H168 official dated public announcement and end-date records added; no continuous membership interval inferred from these event slices';
  if (!updated.verification_status.includes(verificationNote)) updated.verification_status = `${updated.verification_status}; ${verificationNote}`;
}

const matrixRow = {
  id: 'H168',
  subject: 'Team 8舞木香純與廣瀬なつき分開宣布畢業、握手會／公演預定與實際最後活動日期',
  year_range: '2017-2018',
  claim_ids: Object.values(ids).filter((id) => id.startsWith('AKB15-C')),
  claim_source: `${pack}/claims.json`,
  research_status: 'Official sources document two separate 2017-11-26 announcements, their public reasons, planned handshake/graduation dates, later completion notices and the different final-activity sequences. 舞木香純’s graduation stage was Feb. 17, followed by a final official regional-fair appearance Feb. 18. 廣瀬なつき’s originally planned Mar. 10 graduation date was changed; the official index lists a Jan. 30 change notice, and the official completion page confirms Mar. 4 as the actual performance and end date. The change-notice body and reason remain unknown. A contemporaneous press report adds attributed 福島県 booth details and fan-crowd description, not an attendance count.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Represent two separate show announcements and distinguish announcement day, scheduled handshake participation, scheduled graduation performance, changed planned date and actual final activity. Attribute each public career goal to the member’s official statement. Keep the official archive-index-only change notice limited to title/date; do not infer its contents or reason. Preserve the official public-event details and reporter attribution without turning fan attendance into consensus. Create only date-specific member activity slices; do not infer continuous membership. Fictional player branches may include notice seen late, travel/work conflict, one/both/no attendance, media/replay or later discovery, but remain research-only and do not claim actual fans followed any route. Runtime/save/replay/frozen 0.11 untouched.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...eventRows.map((row) => `${pack}/events.json#${row.id}`),
    ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
    'docs/research/akb-2017-2018-team8-hirose-mougi-double-graduation-h168.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The sourced contrast between graduation stage and final activity, plus a changed scheduled date, can support original player-life paths about how work, travel and media affect following an announcement. No runtime mechanism is implemented.',
};
upsert(historyMatrix.rows, matrixRow, 'history matrix row');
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
console.log(JSON.stringify({ batch: 'H168', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, sourcesAdded: sourceRows.length, claimsAdded: claimRows.length, eventsAdded: eventRows.length, memberEventRowsAdded: memberRows.length, identities: people.map((person) => person.name), matrix: historyMatrix.counts }));

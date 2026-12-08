import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, value, label) => {
  const old = rows.find((row) => row.id === value.id);
  if (old && JSON.stringify(old) !== JSON.stringify(value)) throw new Error(label + ' ' + value.id + ' exists with different contents');
  if (!old) rows.push(value);
};

const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const discoveries = read(pack + '/member-discoveries.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const member = (name) => {
  const rows = [...staged, ...discoveries].filter((row) => row.name_ja === name);
  if (rows.length !== 1) throw new Error('Expected one canonical identity for ' + name + '; found ' + rows.length);
  return rows[0];
};
const lineup = ['岡部麟', '長久玲奈', '倉野尾成美'].map((name) => ({ name, identity: member(name) }));
const sourceIds = ['AKB15-S880', 'AKB15-S881', 'AKB15-S882'];
const claimIds = ['AKB15-C879', 'AKB15-C880', 'AKB15-C881'];
const noticeId = 'akb-2017-kiinsai-team8-scheduled-notice';
const performanceId = 'akb-2017-kiinsai-team8-single-attendee-performance-report';
const contextId = 'akb-2017-kiinsai-68th-festival-context';
const topicGroup = 'akb_2017_kiinsai_team8_guest_stage';

const sourceRows = [
  {
    id: sourceIds[0],
    title: 'AKB48 Team 8官方：第68回徽音祭出演公告',
    url: 'https://www.akb48team8.jp/news/kanto/20171109-944766564446693.php',
    published_at: '2017-11-09',
    publication_date_status: 'The directly opened Team 8 archive dates this notice November 9, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_team_owned_event_notice_directly_opened',
    observed_via: 'The Team 8 notice schedules 岡部麟, 長久玲奈 and 倉野尾成美 for the Fair Play campaign at the 68th 徽音祭 on November 12, at 17:20, on お茶の水女子大学 special stage. It lists festival dates November 11–12, the Bunkyo campus address and subway approaches, says admission is free, and warns that schedules or members may change. This is an announcement, not evidence that each person appeared.',
    content_sensitivity: 'public event schedule, named planned participants and access statement; paraphrased; no event image copied',
    rights_status: 'metadata_and_paraphrase_only; no photographs, music, or video copied',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: '徽音祭Team 8舞台的一位參加者事後記錄（個人觀察）',
    url: 'https://ameblo.jp/ymo1980/entry-12327900814.html',
    published_at: '2017-11-13',
    publication_date_status: 'The directly opened public blog entry is dated November 13, 2017 and describes the previous day.',
    retrieved_at: '2026-10-28',
    source_level: 'C_single_attendee_first_person_blog_directly_opened',
    observed_via: 'One attendee says the three members appeared; the post lists two songs sung with 長久玲奈 accompanying herself on guitar, followed by an additional 「47の素敵な街へ」, then a photo period. The author estimates the event lasted about 20 minutes and says the start was roughly five minutes late after movement into the viewing area. These are one observer’s notes, not an organizer’s report, an official set list, audience count, or common fan response. Images and unrelated personal / interpersonal details are not used.',
    content_sensitivity: 'public first-person fan account; extract only event schedule and stage observations; omit author identity, third-party images, and unrelated details; privacy review required before public narrative reuse',
    rights_status: 'metadata_and_limited_paraphrase_only; no full post, image, song lyrics, or video copied',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2],
    title: 'Dip株式会社：Best of 学園祭2017賽後報告中的第68回徽音祭資料',
    url: 'https://prtimes.jp/main/html/rd/p/000000374.000002302.html',
    published_at: '2017-12-15',
    publication_date_status: 'The directly opened PR TIMES release is dated December 15, 2017 and was issued by Dip, a Best of 学園祭2017 sponsor.',
    retrieved_at: '2026-10-28',
    source_level: 'B_event_contest_sponsor_post_event_report_directly_opened',
    observed_via: 'The sponsor’s post-event release lists the 68th 徽音祭 on November 11–12, its theme 「TEA PARTY～KI IN wonderland～」, and festival-wide activities. It reports more than 25,000 visitors and a guide tour with 90 people from ten countries. Those are the release’s retrospective figures and context for the campus festival as a whole; they are not Team 8 audience or event-specific counts.',
    content_sensitivity: 'public university-festival context and sponsor-reported aggregate figures; no visitor identities inferred',
    rights_status: 'metadata_and_paraphrase_only; no photographs or copied release text',
    claims: [claimIds[2]],
  },
];

const claimRows = [
  {
    id: claimIds[0],
    claim: 'AKB48 Team 8於2017-11-09公告，預定11月12日17:20在お茶の水女子大学第68回徽音祭特設舞台參與「フェアプレイで大学祭を元気に」企劃；預定出演者為岡部麟、長久玲奈、倉野尾成美。公告列徽音祭在11月11–12日舉行、入場免費，並明示活動或成員可能變更／中止。此來源只證明預告、公布名單與公告中的入場說明。',
    source_ids: [sourceIds[0]],
    event_date: '2017-11-12',
    known_since: '2017-11-09',
    date_precision: 'The announcement is dated November 9 and schedules the Team 8 segment for November 12 at 17:20; the announced time is not proof of actual start.',
    verification_status: 'team_owned_notice_directly_opened; event time, three planned names, festival dates, free-admission statement, location and cancellation caveat verified as announcement details only',
    claim_type: 'TEAM8_KIINSAI_FAIR_PLAY_CAMPAIGN_SCHEDULE',
    module: 'REGIONAL_CAMPUS_EVENT',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Keep the listed trio scheduled until after-event evidence is applied. Do not infer actual free stage capacity, seat reservation rules, transportation cost, or player access.',
  },
  {
    id: claimIds[1],
    claim: '一位在場者於2017-11-13刊出前一日徽音祭Team 8活動筆記，說明岡部麟、長久玲奈、倉野尾成美實際登台；筆記稱長久玲奈以結他伴奏演唱《11月のアンクレット》與《365日の紙飛行機》，之後臨時加演《47の素敵な街へ》，並有拍攝時間。作者估計活動約20分鐘，記述觀賞區移動後約遲五分鐘開始。這些是單一觀察者的敘述，沒有找到主辦方逐項播後名單；其等待體驗不代表所有人，個人感受不代表粉絲共識。',
    source_ids: [sourceIds[1], sourceIds[0]],
    event_date: '2017-11-12',
    known_since: '2017-11-13',
    date_precision: 'The source is a next-day attendee post. Event duration, start delay, and stage sequence are the author’s approximate recollection.',
    verification_status: 'single_first_person_attendee_report_directly_opened and linked to prior team notice; supports only the listed observer’s report of trio appearance and stage sequence; no organizer performance log or audience survey located',
    claim_type: 'TEAM8_KIINSAI_SINGLE_ATTENDEE_STAGE_OBSERVATION',
    module: 'FAN_EXPERIENCE_AND_CAMPUS_STAGE',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not copy photos, private details, or verbatim text; attribute event-specific observations to one attendee and require privacy review before public narrative reuse.',
  },
  {
    id: claimIds[2],
    claim: 'Dip株式会社作為「Best of 学園祭2017」協賛者於2017-12-15發布賽後資料，將第68回徽音祭列為2017-11-11至12舉行，並記錄主題「TEA PARTY～KI IN wonderland～」、逾25,000名全祭訪客及來自10個國家90人的國際導覽團。訪客數與團體人數只按該協賛者新聞稿的全祭口徑保存，沒有獨立統計方法，也不能用作Team 8舞台人數。',
    source_ids: [sourceIds[2]],
    event_date: '2017-11-11',
    known_since: '2017-12-15',
    date_precision: 'The retrospective identifies the two festival dates as November 11–12, 2017; the press release was published December 15.',
    verification_status: 'event-contest sponsor release directly opened; dates, theme and reported aggregate figures are attributed to the release, not independently audited',
    claim_type: 'KIINSAI_68TH_SPONSOR_REPORTED_FESTIVAL_CONTEXT',
    module: 'CAMPUS_FESTIVAL_CONTEXT',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Never merge the campus-wide 25,000+ figure or 90-person tour count into the AKB stage audience.',
  },
];

const eventRows = [
  {
    id: noticeId,
    generation: null,
    group_relation: 'AKB48 Team 8於11月9日公告，三位成員預定在兩日徽音祭中的11月12日17:20出演「フェアプレイで大学祭を元気に」特設舞台。公告稱徽音祭免費入場，並保留日程／成員變更可能；不代表特定玩家留意公告或能到場。',
    member_ids: [],
    member_names_ja: [],
    scheduled_member_ids: lineup.map((row) => row.identity.id),
    scheduled_member_names_ja: lineup.map((row) => row.name),
    event_date: '2017-11-09',
    known_since: '2017-11-09',
    scheduled_event_date: '2017-11-12',
    kind: 'team8_kiinsai_fair_play_pre_event_notice',
    source_ids: [sourceIds[0]],
    claim_ids: [claimIds[0]],
    verification_status: 'Team 8 notice directly opened; this is the announced schedule and lineup only.',
    actual_attendance: 'No appearance or player attendance is inferred from the notice.',
    playability: 'research_only; announcement exposure, travel, time off, queues, stage capacity, and player participation are not implemented',
    scope_note: 'The 17:20 time and free-admission statement are notice details. The source does not specify whether the individual stage had reserved viewing, a queue cap, or free space at arrival.',
    related_event_ids: [performanceId, contextId],
  },
  {
    id: performanceId,
    generation: null,
    group_relation: '一位參加者的次日筆記稱三位預定成員均登台，記錄長久玲奈自彈自唱兩曲、其後追加「47の素敵な街へ」及拍攝時間。約20分鐘與約五分鐘延遲是該作者的估算／記憶，不作主辦方時間記錄或普遍等待規則。',
    member_ids: lineup.map((row) => row.identity.id),
    member_names_ja: lineup.map((row) => row.name),
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-11-12',
    known_since: '2017-11-13',
    kind: 'team8_kiinsai_single_attendee_after_event_report',
    source_ids: [sourceIds[1], sourceIds[0]],
    claim_ids: [claimIds[0], claimIds[1]],
    verification_status: 'A directly opened next-day attendee post names all three performers and describes the sequence; this remains one observer’s report, not a full organizer report.',
    actual_attendance: 'One account reports attending. The source gives no validated count of distinct spectators and does not establish that all attendees waited the same length of time.',
    playability: 'research_only; work/school schedule, travel, queue, arrival timing, sightline, memory, and later discovery are narrative-design options, not implemented mechanics',
    scope_note: 'Use one shared Team 8 campus-stage topic. Preserve the individual report’s limits; no member-to-player dialogue, private reaction, or audience consensus.',
    related_event_ids: [noticeId, contextId],
  },
  {
    id: contextId,
    generation: null,
    group_relation: 'Dip株式会社的2017年12月賽後新聞稿記錄第68回徽音祭日期、主題和校園活動，並報告全祭訪客總數及國際導覽團。這是大學祭環境脈絡，不能當作Team 8表演觀眾數或個人參與證據。',
    member_ids: [],
    member_names_ja: [],
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-11-11',
    known_since: '2017-12-15',
    kind: 'kiinsai_68th_sponsor_retrospective_context',
    source_ids: [sourceIds[2]],
    claim_ids: [claimIds[2]],
    verification_status: 'Directly opened sponsor release; reported festival dates and context are attributed to the release.',
    actual_attendance: 'Release reports 25,000+ festival visitors overall; method and unique-person definition are not supplied and the figure is not Team 8 stage attendance.',
    playability: 'research_only; campus festival activities, guide tour schedule, eligibility, and player presence are not implemented',
    scope_note: 'The festival’s international guide tour is a separate event context; no causal link to idol exposure or foreign fandom is asserted.',
    related_event_ids: [noticeId, performanceId],
  },
];

const memberRows = lineup.map((row) => ({
  id: 'akb15-member-h159-kiinsai-' + row.identity.id.replace(/[^A-Za-z0-9-]/g, '-'),
  generation: null,
  cohort: 'チーム8',
  member_id: row.identity.id,
  member_name_ja: row.name,
  event_date: '2017-11-12',
  known_since: '2017-11-13',
  kind: 'single_attendee_reported_team8_university_festival_performance',
  topic_group: topicGroup,
  related_event_id: performanceId,
  source_ids: [sourceIds[0], sourceIds[1]],
  claim_ids: [claimIds[0], claimIds[1]],
  verification_status: 'One attendee’s next-day report names this member among the three performers; the team-owned page supplies the announced lineup, not independent performance confirmation.',
  content_sensitivity: 'public stage observation, paraphrased and attributed to one attendee; no private characterization or player relationship inferred',
  member_year_counted: true,
  research_target_tier: 'team8_shared_campus_festival_topic; one shared event, not an independent individual highlight',
  participation_role: row.name === '長久玲奈'
    ? 'The attendee report attributes guitar accompaniment and vocals on two songs to 長久玲奈, followed by a third group song; this is a single observer’s stage note.'
    : 'The attendee report names this member as one of the three stage performers; no separate solo or private interaction is asserted.',
  playability: 'research_only; this source does not establish player awareness, travel, work/school leave, queue conditions for every attendee, viewing position, or memory; attend, visit the wider festival, miss, or learn later are unimplemented choices',
  date_precision: 'Event date is November 12 from the official schedule and attendee account; the performance details are the attendee’s next-day recollection.',
  scope_note: 'The three members share one campus-stage topic. No one is forced to attend; no private member response or fan consensus is inferred.',
}));

const matrixRow = {
  id: 'H159',
  subject: '2017年第68回徽音祭 Team 8「フェアプレイで大学祭を元気に」校園舞台',
  year_range: '2017',
  claim_ids: claimIds,
  claim_source: pack + '/claims.json',
  research_status: 'Team 8’s November 9 notice directly opened and lists a November 12 17:20 free-entry stage with three planned members. A next-day first-person account names the three as performers and describes a short set; it is one attendee’s memory, not an organizer’s log. Dip’s sponsor release provides the broader festival dates and aggregate context, not a Team 8 audience count.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the Team 8 notice, one attendee’s completed-stage account, and sponsor-reported festival-wide context separate. Count one shared topic for the three named performers; preserve the 17:20 announcement, free-admission wording, and cancellation caveat. Attribute the approximate 20-minute duration, roughly five-minute start delay, reported wait, guitar accompaniment, additional third song, and photo period to the attendee. Do not infer queue rules, stage capacity, individual attendance, the aggregate 25,000+ visitors as the idol audience, player awareness or access. Omit author identity, images and unrelated personal details; public narrative reuse requires privacy review. Research-only; runtime, save/replay and frozen 0.11 remain untouched.',
  evidence: [
    ...sourceIds.map((id) => pack + '/sources.json#' + id),
    ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...[noticeId, performanceId, contextId].map((id) => pack + '/events.json#' + id),
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2017-kiinsai-team8-campus-stage-h159.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'A free-entry campus festival stage with short-notice discovery and one person’s attendance account; not a playable mechanic or representative audience survey.',
};

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of eventRows) addExact(events, row, 'group event');
for (const row of memberRows) addExact(memberEvents, row, 'member event');
const oldMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (oldMatrix && JSON.stringify(oldMatrix) !== JSON.stringify(matrixRow)) throw new Error('H159 exists with different contents');
if (!oldMatrix) {
  matrix.rows.push(matrixRow);
  matrix.counts.rows += 1;
  matrix.counts.checks += 1;
  matrix.counts.gap += 1;
}

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h159-apply-summary.json', {
  batch: 'H159',
  sources_added: sourceIds,
  claims_added: claimIds,
  group_events_added: eventRows.map((row) => row.id),
  member_event_rows_added: memberRows.map((row) => row.id),
  member_event_row_count_added: memberRows.length,
  counted_shared_member_topics: memberRows.length,
  member_years_added: null,
  member_year_delta: 'pending coverage rebuild',
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_event_rows: memberEvents.length,
  matrix_rows: matrix.counts.rows,
  matrix_checks: matrix.counts.checks,
  research_only: true,
  runtime_changed: false,
});
console.log(JSON.stringify({
  batch: 'H159',
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_event_rows: memberEvents.length,
  shared_members: memberRows.map((row) => row.member_name_ja),
  matrix: matrix.counts,
}));

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  stagedMembers: 'data/research/2026-10-25-member-chronology/staged-members.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const stagedMembers = read(paths.stagedMembers);
const matrix = read(paths.matrix);
const initialCounts = { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length };
const unique = (items) => [...new Set(items)];
const upsert = (rows, row) => {
  const index = rows.findIndex((item) => item.id === row.id);
  if (index < 0) rows.push(row);
  else rows[index] = { ...rows[index], ...row };
};
const link = (sourceId, claimId) => {
  const source = sources.find((row) => row.id === sourceId);
  const claim = claims.find((row) => row.id === claimId);
  if (!source || !claim) throw new Error(`Missing reference ${sourceId}/${claimId}`);
  source.claims = unique([...(source.claims ?? []), claimId]);
  claim.source_ids = unique([...(claim.source_ids ?? []), sourceId]);
};

const announcementUrl = 'https://www.akb48.co.jp/news/detailpage/17115';
const reportUrl = 'https://www.akb48team8.jp/report/list/20140806-01.php';
upsert(sources, {
  id: 'AKB15-S1262',
  title: 'AKB48公式ニュース：長岡まつり2014 Team 8参加予定メンバー16名の発表',
  url: announcementUrl,
  published_at: '2014-07-28',
  publication_date_status: 'Official page directly displays 2014-07-28.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary_event_announcement',
  retrieval_status: 'directly_opened',
  observed_via: 'Direct AKB48 official news page. It announces the August 2–3, 2014 Nagaoka Festival appearance at Aore Nagaoka, scheduled stage times, free admission, and sixteen planned Team 8 participants; it explicitly warns that health and other reasons may change participation.',
  content_sensitivity: 'Public group-work schedule and regional affiliations; no personal inference.',
  rights_status: 'Metadata and limited paraphrase only; no photos, article body, or song lyrics mirrored.',
  claims: ['AKB15-C1251'],
});
upsert(sources, {
  id: 'AKB15-S1263',
  title: 'AKB48 Team 8公式活動日記：長岡まつり2014、兩日演出與具名成員回顧',
  url: reportUrl,
  published_at: '2014-08-06',
  publication_date_status: 'Official archive page directly displays 2014-08-06.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary_post_event_report',
  retrieval_status: 'directly_opened',
  observed_via: 'Direct Team 8 official post-event activity diary. It confirms the August 2–3 Nagaoka Festival stages and a total of sixteen participants without publishing the complete final named roll call, describes an approximately one-hour stage and eight performed songs, reports a combined two-day attendance figure of about 4,000 for Team 8’s standalone stage, and publishes six named member reflections. The attendance wording is not evidence of 4,000 unique individuals.',
  content_sensitivity: 'Public group work and attributable public member comments; paraphrase neutrally and do not present as private or universally representative.',
  rights_status: 'Metadata and limited paraphrase only; no photos, article body, or song lyrics mirrored.',
  claims: ['AKB15-C1252', 'AKB15-C1253'],
});

upsert(claims, {
  id: 'AKB15-C1251',
  claim: 'AKB48公式ニュース於2014年7月28日公告：Team 8預定於8月2、3日在新潟県長岡市アオーレ長岡參加〈長岡まつり2014〉，公告分別列出15:00及15:15演出時段、免費入場及16名預定參加成員，並提醒可能因健康等原因變更。這是活動前安排，不單獨證明最終到場名單或實際演出時間。',
  source_ids: ['AKB15-S1262'],
  event_date: '2014-08-02/2014-08-03',
  known_since: '2014-07-28',
  date_precision: 'Official advance announcement gives the two event dates and planned stage times; times may change and are not treated as confirmed actual start times.',
  verification_status: 'verified_direct_official_pre_event_announcement; planned participants and free entry confirmed, actual completion separately verified by later report',
  claim_type: 'TEAM8_NAGAOKA_FESTIVAL_2014_ADVANCE_SCHEDULE_AND_PLANNED_CAST',
  module: 'AKB48_PUBLIC_HISTORY_AND_FAN_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Keep announced schedule distinct from completed performance; eligibility and access are not guaranteed to an individual player.',
});
upsert(claims, {
  id: 'AKB15-C1252',
  claim: 'AKB48 Team 8官方活動日記於2014年8月6日回顧8月2至3日〈長岡まつり2014〉舞台，確認關東九名、中部七名合共16位成員參與，兩日合計演出約一小時並披露八首歌曲；報導稱Team 8單獨舞台兩日合計約4,000人到場。此數字是報導中的兩日入場人次／到場量級，不能解讀成4,000名獨立人士、AKB粉絲人口或某位玩家必然入場。官網亦記錄公開特技環節和《AKB48》首次披露；時間表公告與實際曲目分開保存。',
  source_ids: ['AKB15-S1262', 'AKB15-S1263'],
  event_date: '2014-08-02/2014-08-03',
  known_since: '2014-08-06',
  date_precision: 'Announcement and post-event report agree on the event dates; the report gives aggregate duration and attendance but not exact actual stage start times.',
  verification_status: 'verified_direct_official_announcement_and_post_event_report; actual two-day performance, participant count and reported aggregate attendance confirmed; unique attendee count unknown',
  claim_type: 'TEAM8_NAGAOKA_FESTIVAL_2014_COMPLETED_STAGE_AND_REPORTED_ATTENDANCE',
  module: 'AKB48_PUBLIC_HISTORY_AND_FAN_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Attribute the approx. 4,000 figure to the official retrospective and Team 8 stage across two days; do not count unique people or imply player presence. The event announcement schedule was subject to change.',
});
upsert(claims, {
  id: 'AKB15-C1253',
  claim: '同一篇AKB48 Team 8官方事後活動日記刊出佐藤栞、吉川七瀬、小田えりな、服部有菜、橋本陽菜及北玲名六位成員對長岡舞台的具名公開回顧，涉及地方代表與MC、タンバリン、ギター／特技環節、初次跨成員同台、觀眾應援及個人緊張／表演經驗。這些只代表官網刊載的個別自述，不是全體成員、觀眾或粉絲的共同反應，也不證明特定玩家曾在場。',
  source_ids: ['AKB15-S1263'],
  event_date: '2014-08-02/2014-08-03',
  known_since: '2014-08-06',
  date_precision: 'Official article is dated August 6 and retrospectively attributes comments to named members; exact interview times are not given.',
  verification_status: 'verified_direct_official_post_event_member_comments; statements are source-attributed public recollections, not universal or private facts',
  claim_type: 'TEAM8_NAGAOKA_FESTIVAL_2014_NAMED_PUBLIC_MEMBER_REFLECTIONS',
  module: 'MEMBER_PUBLIC_WORK_AND_ATTRIBUTED_COMMENTS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Paraphrase only; preserve attribution to each published speaker and do not invent dialogue or player/member interaction.',
});

const roster = [
  ['岡部麟', 'akb-person:a19bc4e95a37', 'Performed as one of the sixteen Team 8 participants listed in the official post-event account; no separately named solo feature is assigned.'],
  ['本田仁美', 'akb-person:daf78d3cf03a', 'The report describes her cheer-dance challenge and a backflip during the group stage.'],
  ['清水麻璃亜', 'akb-person:9f90241ec256', 'Performed as one of the sixteen Team 8 participants listed in the official post-event account; no separately named solo feature is assigned.'],
  ['髙橋彩音', 'akb-person:3727e64ae29f', 'Performed as one of the sixteen Team 8 participants listed in the official post-event account; no separately named solo feature is assigned.'],
  ['吉川七瀬', 'akb-person:d844972331b0', 'Her published reflection mentions playing tambourine as a backing “hype team” member for the three musicians on the second day.'],
  ['小栗有以', 'akb-person:0e3a383ff464', 'Performed as one of the sixteen Team 8 participants listed in the official post-event account; no separately named solo feature is assigned.'],
  ['小田えりな', 'akb-person:bf65e0a53ba3', 'The report names her guitar performance; her published reflection also recalls feeling nervous before it.'],
  ['佐藤栞', 'akb-person:b443df9c1990', 'The report identifies her as Niigata representative and MC; her published reflection recalls local support and her drawing segment.'],
  ['左伴彩佳', 'akb-person:0b4f1b4adee3', 'The report names her piano performance during the stage feature.'],
  ['横道侑里', 'akb-person:9856d3239057', 'Performed as one of the sixteen Team 8 participants listed in the official post-event account; no separately named solo feature is assigned.'],
  ['服部有菜', 'akb-person:d503ffec3a49', 'Performed as one of the sixteen Team 8 participants listed in the official post-event account; her published reflection recalls her first multi-member stage with this lineup.'],
  ['山本亜依', 'akb-person:ce748ea27821', 'The report names her guitar performance during the stage feature.'],
  ['橋本陽菜', 'akb-person:4e6a39710b7a', 'The report names her Rubik’s Cube feature; her published reflection recalls nervousness and the official article’s two-day attendance figure.'],
  ['北玲名', 'akb-person:163192be0850', 'The report names her high-speed blinking feature; her published reflection recalls the audience response.'],
  ['長久玲奈', 'akb-person:770fda837046', 'Performed as one of the sixteen Team 8 participants listed in the official post-event account; no separately named solo feature is assigned.'],
  ['近藤萌恵里', 'akb-person:9f2c628f6141', 'Performed as one of the sixteen Team 8 participants listed in the official post-event account; no separately named solo feature is assigned.'],
];
const eventId = 'akb-2014-team8-nagaoka-festival-two-day-stage';
const reflectionNames = new Set(['佐藤栞', '吉川七瀬', '小田えりな', '服部有菜', '橋本陽菜', '北玲名']);
for (const [name, id, role] of roster) {
  const person = stagedMembers.find((row) => row.id === id && row.name_ja === name);
  if (!person) throw new Error(`Missing canonical identity for ${name} (${id})`);
  const yearSlice = memberEvents.some((row) => row.member_id === id && row.member_year_counted === true && String(row.event_date).startsWith('2014-'));
  if (!yearSlice) throw new Error(`No existing 2014 member-year evidence for ${name}; do not create an interval from this event without review.`);
  const suffix = id.split(':')[1];
  upsert(memberEvents, {
    id: `akb15-member-h237-nagaoka-stage-${suffix}`,
    generation: null,
    cohort: 'チーム8',
    member_id: id,
    member_name_ja: name,
    event_date: '2014-08-02/2014-08-03',
    announcement_date: '2014-07-28',
    known_since: '2014-08-06',
    kind: 'scheduled_member_inclusion_in_team8_nagaoka_festival_announcement',
    topic_group: 'akb_2014_team8_nagaoka_festival_scheduled_cast',
    related_event_id: eventId,
    source_ids: ['AKB15-S1262', 'AKB15-S1263'],
    claim_ids: ['AKB15-C1251', 'AKB15-C1252'],
    verification_status: 'Direct advance announcement names this planned participant; the post-event report confirms sixteen total participants but does not publish the complete final named roll call, so this record is not proof that this named member attended.',
    content_sensitivity: 'public_member_professional_work; no private-life inference',
    member_year_counted: false,
    research_target_tier: 'scheduled-cast lead only; excluded from completed-work topic counts unless final participation is independently sourced',
    participation_role: 'Named in the advance notice as a planned participant. ' + role,
    playability: 'research_only; an announced local event may enter a player’s awareness, but this row does not establish this member’s final attendance or player access',
    date_precision: 'The advance notice lists planned times subject to change; the later official diary confirms performances on August 2 and 3 but gives no exact actual start times.',
    scope_note: 'This person is in the sixteen-name pre-event planned cast, not a source-confirmed final participant list. The post-event report confirms sixteen participants but omits their complete names. Do not count the scheduled inclusion as completed member work or infer player attendance.',
  });
}

const reflections = [
  ['佐藤栞', 'akb-person:b443df9c1990', 'Her published recollection identifies the event as a local appearance, mentions MC duties, support from people calling her name, and the illustration segment.'],
  ['吉川七瀬', 'akb-person:d844972331b0', 'Her published recollection mentions playing tambourine behind the musicians on day two and seeing their performance come together.'],
  ['小田えりな', 'akb-person:bf65e0a53ba3', 'Her published recollection describes the large stage, the guitar feature, pre-performance nerves and relief at completing it.'],
  ['服部有菜', 'akb-person:d503ffec3a49', 'Her published recollection describes nerves on day one, trying again on day two, and standing on stage with this lineup for the first time.'],
  ['橋本陽菜', 'akb-person:4e6a39710b7a', 'Her published recollection mentions surprise at the official attendance figure, nervous hands during the Rubik’s Cube feature, and a sign ball that fell short.'],
  ['北玲名', 'akb-person:163192be0850', 'Her published recollection remembers the first-day cheers and reflects on whether the fast-blinking feature was visible to the audience.'],
];
for (const [name, id, role] of reflections) {
  const suffix = id.split(':')[1];
  upsert(memberEvents, {
    id: `akb15-member-h237-nagaoka-reflection-${suffix}`,
    generation: null,
    cohort: 'チーム8',
    member_id: id,
    member_name_ja: name,
    event_date: '2014-08-02/2014-08-03',
    announcement_date: '2014-08-06',
    known_since: '2014-08-06',
    kind: 'official_public_member_reflection_after_nagaoka_festival',
    topic_group: 'akb_2014_team8_nagaoka_festival_public_reflections',
    related_event_id: eventId,
    source_ids: ['AKB15-S1263'],
    claim_ids: ['AKB15-C1252', 'AKB15-C1253'],
    verification_status: 'Official post-event article names this member and attributes a public retrospective comment; paraphrase only, not a statement of universal feeling or private personality.',
    content_sensitivity: 'public_member_career_comment; no private-life inference',
    member_year_counted: true,
    research_target_tier: 'one distinct attributed public reflection after the group-work event; no private response or quota filler',
    participation_role: role,
    playability: 'research_only; could be encountered through an official archive or secondary coverage if available and personally noticed; no guaranteed event attendance, broadcast access or member interaction',
    date_precision: 'The performances occurred August 2–3 and the official retrospective is dated August 6; comment times are not specified.',
    scope_note: 'Attributed public statement is kept distinct from the stage participation topic. Do not infer other members’ feelings, unique audience count, player attendance, or personal relationship.',
  });
}

upsert(events, {
  id: eventId,
  generation: null,
  group_relation: 'Team 8於〈長岡まつり2014〉連續兩日參與アオーレ長岡活動舞台；官網事前公告免費入場與16名預定成員，事後日記確認兩日完成約一小時／八首歌曲的單獨舞台，並刊出六位成員的具名公開回顧。',
  member_ids: [],
  member_names_ja: [],
  named_cohort_member_ids: roster.map(([, id]) => id),
  scheduled_member_ids: roster.map(([, id]) => id),
  scheduled_member_names_ja: roster.map(([name]) => name),
  post_event_named_member_ids: reflections.map(([, id]) => id),
  event_date: '2014-08-02/2014-08-03',
  known_since: '2014-07-28',
  kind: 'completed_team8_nagaoka_festival_two_day_group_stage',
  source_ids: ['AKB15-S1262', 'AKB15-S1263'],
  claim_ids: ['AKB15-C1251', 'AKB15-C1252', 'AKB15-C1253'],
  verification_status: 'Direct official event announcement names sixteen planned members; the post-event report confirms sixteen total participants but does not publish the complete final named roll call. Six members are individually named in public retrospective comments. Individual audience access remains unknown.',
  actual_attendance: 'The official post-event report says about 4,000 people attended Team 8’s standalone stage in total over the two days. This is a reported attendance figure, not a verified count of unique individuals, all-festival visitors, fan population, or player attendance. The identities of all sixteen actual participants are not given.',
  playability: 'research_only; could support a local free-entry festival or later media-discovery encounter; actual access depends on location, age, family, schedule, mobility and interest, and no player attendance is guaranteed',
  scope_note: 'Keep July 28 advance notice separate from August 6 retrospective. Announced times 15:00/15:15 were subject to change and are not verified actual start times. The advance notice names sixteen planned members; the report confirms sixteen participants in total but does not name the complete final cast. Six commenters are individually named. Exact daily participant split and unique-attendee count are not given. Reported stage duration is about one hour, and it lists eight songs. No inference about an individual player or 4,000 distinct people.',
});

const h20 = matrix.rows.find((row) => row.id === 'H20');
if (!h20) throw new Error('History matrix row H20 is missing.');
h20.claim_ids = unique([...(h20.claim_ids ?? []), 'AKB15-C1251', 'AKB15-C1252', 'AKB15-C1253']);
h20.evidence = unique([...(h20.evidence ?? []), `${paths.sources}#AKB15-S1262`, `${paths.sources}#AKB15-S1263`, `${paths.claims}#AKB15-C1251`, `${paths.claims}#AKB15-C1252`, `${paths.claims}#AKB15-C1253`, `${paths.events}#${eventId}`]);
const contract = ' The 2014 Nagaoka Festival case may support a regionally accessible, free-entry Team 8 event lead. Keep the sixteen-name announced cast unconfirmed at individual level, separate the completed two-day stage and the aggregate count of sixteen unlisted participants, retain six attributed public reflections, and keep the approx. 4,000 two-day stage-attendance statement as non-unique attendance. Player attendance, media access, exact actual start times and individual exposure remain unknown; do not make the event mandatory or runtime-playable without implementation and play verification.';
if (h20.acceptance_contract.includes('the complete sixteen-person reported cast')) h20.acceptance_contract = h20.acceptance_contract.replace('the complete sixteen-person reported cast', 'the sixteen-name announced cast flagged unconfirmed individually and the post-event report’s unnamed sixteen-person total');
if (!h20.acceptance_contract.includes('2014 Nagaoka Festival case')) h20.acceptance_contract += contract;

for (const [path, value] of [[paths.sources, sources], [paths.claims, claims], [paths.events, events], [paths.memberEvents, memberEvents], [paths.matrix, matrix]]) write(path, value);
console.log(JSON.stringify({ batch: 'H237', added: { sources: sources.length - initialCounts.sources, claims: claims.length - initialCounts.claims, groupEvents: events.length - initialCounts.groupEvents, memberEventCandidates: memberEvents.length - initialCounts.memberEventCandidates }, scheduledCastRows: roster.length, namedReflectionRows: reflections.length, completedMemberYearsAdded: 0, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length } }, null, 2));

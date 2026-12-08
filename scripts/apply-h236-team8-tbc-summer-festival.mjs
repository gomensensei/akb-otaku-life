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

const reportUrl = 'https://www.akb48team8.jp/report/list/20140731-01.php';
upsert(sources, {
  id: 'AKB15-S1261',
  title: 'AKB48 Team 8公式活動日記：TBC夏まつり2014／服部有菜初お披露目と各メンバーの公開コメント',
  url: reportUrl,
  published_at: '2014-07-31',
  publication_date_status: 'Official archive page directly displays 2014-07-31.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary_post_event_report',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly read the official Team 8 activity diary. It reports the July 26–27 TBC Summer Festival in Sendai, public live-broadcast talk and mini-live, six Hokkaido/Tohoku and nine Chugoku/Shikoku members, and Hattori Yuina’s first presentation on day two. It names songs, a self-introduction lottery, the editorial label “TBCの神6”, and public retrospective comments from seven named members. The full fifteen-member regional stage roster is not enumerated.',
  content_sensitivity: 'Public group work and attributable public member comments; paraphrase neutrally and do not present as private or universally representative.',
  rights_status: 'Metadata and limited paraphrase only; no photos, article body, or song lyrics mirrored.',
  claims: ['AKB15-C1249', 'AKB15-C1250'],
});

upsert(claims, {
  id: 'AKB15-C1249',
  claim: 'AKB48 Team 8官方活動日記記錄：2014年7月26至27日，Team 8在宮城県仙台市參加TBC夏まつり2014，進行公開生放送談話與迷你演出；報道將其中15人描述為北海道・東北六人及中国・四国九人，服部有菜則於第二天首次公開。日記提及首日演出《ポニーテールとシュシュ》及《恋する充電プリウス 〜恋するフォーチュンクッキー2〜》，並以抽籤決定部分成員可作自我介紹；第二天Team 8首次演出AKB48第37張單曲《心のプラカード》。來源沒有列出完整15人姓名／逐日完整演出表，亦沒有觀眾人數、電視覆蓋範圍或個別玩家接觸證據。',
  source_ids: ['AKB15-S1261'],
  event_date: '2014-07-26/2014-07-27',
  known_since: '2014-07-31',
  date_precision: 'Official post-event report dated July 31 covers the two-day festival July 26–27; Hattori’s first presentation is specifically assigned to day two, but some group-stage details are not split by day.',
  verification_status: 'verified_direct_official_post_event_report; event completion and selected stage content confirmed; full performer roster and individual player access unknown',
  claim_type: 'TEAM8_TBC_SUMMER_FESTIVAL_2014_STAGE_AND_FIRST_TEAM_PERFORMANCE',
  module: 'AKB48_PUBLIC_HISTORY_AND_FAN_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Keep event date range, day-two Hattori debut, regional group counts, self-introduction lottery and song debuts distinct; do not infer a complete cast, broadcast reach, attendance count, or player exposure.',
});
upsert(claims, {
  id: 'AKB15-C1250',
  claim: '同一篇AKB48 Team 8官方活動日記刊出佐藤朱、横山結衣、谷川聖、佐藤七海、早坂つむぎ、舞木香純及服部有菜對TBC夏まつり／夏季合宿的公開回顧：內容涉及生放送緊張與觀眾支持、抽籤自我介紹、練習方式、地方連結、觀眾應援、歌曲感想及新成員融入。這些是具名成員在官方刊物上的個別公開說法；不代表全體成員或粉絲共識，也不作私人心理、持續人際關係或特定粉絲反應的證據。',
  source_ids: ['AKB15-S1261'],
  event_date: '2014-07-26/2014-07-27',
  known_since: '2014-07-31',
  date_precision: 'The report is dated July 31 and retrospectively attributes comments to named members; exact interview/comment times are not given.',
  verification_status: 'verified_direct_official_post_event_member_comments; statements are source-attributed public recollections, not group-wide fact or private characterization',
  claim_type: 'TEAM8_TBC_SUMMER_FESTIVAL_2014_NAMED_PUBLIC_MEMBER_REFLECTIONS',
  module: 'MEMBER_PUBLIC_WORK_AND_ATTRIBUTED_COMMENTS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Paraphrase only; preserve attribution to each published speaker and do not invent dialogue or a fan/member exchange.',
});

const eventId = 'akb-2014-team8-tbc-summer-festival-sendai';
upsert(events, {
  id: eventId,
  generation: null,
  group_relation: 'Team 8於仙台TBC夏まつり2014進行公開生放送談話與迷你演出；官方回顧記錄跨區成員舞台、抽籤自我介紹，以及服部有菜在第二天首次公開。',
  member_ids: [],
  member_names_ja: [],
  named_cohort_member_ids: [
    'akb-person:da6c57dc1e5a',
    'akb-person:e0c64bf28fab',
    'akb-person:15dcea7b238f',
    'akb-person:bc2f7bc85cf2',
    'akb-person:a0ba450ad26e',
    'akb-person:c1192cbf226a',
    'akb-person:d503ffec3a49',
  ],
  event_date: '2014-07-26/2014-07-27',
  known_since: '2014-07-31',
  kind: 'completed_team8_tbc_summer_festival_2014_regional_stage_and_hattori_first_presentation',
  source_ids: ['AKB15-S1261'],
  claim_ids: ['AKB15-C1249', 'AKB15-C1250'],
  verification_status: 'Direct official post-event activity diary; the report gives regional group counts but not all fifteen names. The seven stored names are only members individually named in this event/debut report, not the full cast.',
  actual_attendance: 'Official report confirms the public live-broadcast talk/minilive and identifies Hattori’s first presentation on day two. It also records selected named members’ retrospective comments; no audience total, complete daily cast list, household broadcast reach, or player attendance is known.',
  playability: 'research_only; possible local summer-event and media-discovery inspiration, with access conditioned by historical broadcast reach, household media, location, age, schedule and interest; no guaranteed viewing, attendance or self-introduction lottery success',
  scope_note: 'Do not turn the report’s “TBCの神6” editorial label into a universal fan term; do not treat the six Hokkaido/Tohoku plus nine Chugoku/Shikoku counts as a named complete roster. Keep the day-two Hattori debut and the later article publication date separate.',
  related_event_ids: ['akb-2014-team8-hattori-gifu-representative-debut'],
});

const reflections = [
  { name: '佐藤朱', id: 'akb-person:da6c57dc1e5a', role: 'Her published reflection recalls having watched the festival broadcast in prior years and describes pressure and a sense of accomplishment at standing on that stage.' },
  { name: '横山結衣', id: 'akb-person:e0c64bf28fab', role: 'Her published reflection says the live broadcast made her more nervous than usual and that audience support helped her settle; she also comments on meeting the new member during camp.' },
  { name: '谷川聖', id: 'akb-person:15dcea7b238f', role: 'Her published reflection records missing the self-introduction lottery and describes using video review and vocal practice during camp.' },
  { name: '佐藤七海', id: 'akb-person:bc2f7bc85cf2', role: 'Her published reflection mentions a personal connection to Miyagi from having lived there for a period and comments on the new member joining camp.' },
  { name: '早坂つむぎ', id: 'akb-person:a0ba450ad26e', role: 'Her published reflection mentions family ties to Miyagi and describes seeing local support for the Miyagi representative at the event.' },
  { name: '舞木香純', id: 'akb-person:c1192cbf226a', role: 'Her published reflection discusses her impression of the new single’s choreography, the group’s original song, and the shared summer camp.' },
];
for (const reflection of reflections) {
  const person = stagedMembers.find((row) => row.id === reflection.id && row.name_ja === reflection.name);
  if (!person) throw new Error(`Missing canonical identity for ${reflection.name}`);
  const suffix = reflection.id.split(':')[1];
  upsert(memberEvents, {
    id: `akb15-member-h236-tbc-reflection-${suffix}`,
    generation: null,
    cohort: 'チーム8',
    member_id: reflection.id,
    member_name_ja: reflection.name,
    event_date: '2014-07-26/2014-07-27',
    announcement_date: '2014-07-31',
    known_since: '2014-07-31',
    kind: 'official_public_member_reflection_after_tbc_summer_festival',
    topic_group: 'akb_2014_team8_tbc_summer_festival_public_reflections',
    related_event_id: eventId,
    source_ids: ['AKB15-S1261'],
    claim_ids: ['AKB15-C1249', 'AKB15-C1250'],
    verification_status: 'Official post-event article names this member and attributes a public retrospective comment; paraphrase only, not a statement of universal feeling or private personality.',
    content_sensitivity: 'public_member_career_comment; no private-life inference',
    member_year_counted: true,
    research_target_tier: 'one shared documented group-work/reflection topic; no quota filler or individual fame claim',
    participation_role: reflection.role,
    playability: 'research_only; could be encountered through event coverage or a later archive if historically available and personally noticed; no guaranteed broadcast access, attendance, lottery result, or private response',
    date_precision: 'The event occurred July 26–27 and the official retrospective was published July 31; comment timestamps are not specified.',
    scope_note: 'Named public comment is attributed to this member and kept as one shared event topic. Do not invent additional dialogue, fan reactions, attendance by a specific player, or full event cast.',
  });
}

const hattoriTopic = memberEvents.find((row) => row.id === 'akb15-member-h134-hattori-yuna-gifu-debut-2014-07-27');
const hattoriEvent = events.find((row) => row.id === 'akb-2014-team8-hattori-gifu-representative-debut');
if (!hattoriTopic || !hattoriEvent) throw new Error('Expected the existing Hattori debut topic and event.');
hattoriTopic.source_ids = unique([...(hattoriTopic.source_ids ?? []), 'AKB15-S1261']);
hattoriTopic.claim_ids = unique([...(hattoriTopic.claim_ids ?? []), 'AKB15-C1250']);
if (!hattoriTopic.verification_status.includes('July 31 official post-event report')) hattoriTopic.verification_status += '; the July 31 official post-event report also attributes a public retrospective to Hattori about her first presentation, camp adjustment and smile; no private interaction is inferred';
if (!hattoriTopic.scope_note.includes('same-event public reflection')) hattoriTopic.scope_note += ' The later report adds a same-event public reflection and is linked here rather than counted as a second Hattori topic.';
hattoriEvent.source_ids = unique([...(hattoriEvent.source_ids ?? []), 'AKB15-S1261']);
hattoriEvent.claim_ids = unique([...(hattoriEvent.claim_ids ?? []), 'AKB15-C1249', 'AKB15-C1250']);
hattoriEvent.related_event_ids = unique([...(hattoriEvent.related_event_ids ?? []), eventId]);

const h20 = matrix.rows.find((row) => row.id === 'H20');
if (!h20) throw new Error('History matrix row H20 is missing.');
matrix.date = '2026-11-06';
h20.date = '2026-11-06';
h20.claim_ids = unique([...(h20.claim_ids ?? []), 'AKB15-C1249', 'AKB15-C1250']);
h20.evidence = unique([...(h20.evidence ?? []), `${paths.sources}#AKB15-S1261`, `${paths.claims}#AKB15-C1249`, `${paths.claims}#AKB15-C1250`, `${paths.events}#${eventId}`]);
const h236Contract = ' The 2014 Sendai TBC Summer Festival report may support a dated regional/media discovery branch: retain the July 26–27 event range, July 31 report date, day-two Hattori first presentation, partial named member reflections and self-introduction lottery as separate facts; require player location/media access and exposure evidence, do not infer complete cast or broadcast reach, and keep this research-only until implemented and tested.';
if (!h20.acceptance_contract.includes('2014 Sendai TBC Summer Festival report')) h20.acceptance_contract += h236Contract;

for (const path of [paths.sources, paths.claims, paths.events, paths.memberEvents, paths.matrix]) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.memberEvents ? memberEvents : matrix;
  write(path, value);
}
console.log(JSON.stringify({
  batch: 'H236',
  source: 'AKB15-S1261',
  claims: ['AKB15-C1249', 'AKB15-C1250'],
  groupEvent: eventId,
  newMemberRows: reflections.length,
  enrichedMemberRows: 1,
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length },
}, null, 2));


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
const sourceId = 'AKB15-S918';
const firstClaimId = 'AKB15-C917';
const prankClaimId = 'AKB15-C918';
const source = sources.find((row) => row.id === sourceId);
if (!source || source.url !== 'https://www.oricon.co.jp/news/2108644/full/') throw new Error('H171 must reuse the verified ORICON 2018-04-01 concert report S918');
const lookup = (name) => {
  const member = stagedMembers.find((row) => row.name_ja === name);
  if (!member) throw new Error(`H171 identity unresolved: ${name}`);
  return member;
};
const concurrentPerformers = ['宮脇咲良','矢吹奈子','白間美瑠','渋谷凪咲','北川綾巴'];
const prankParticipants = ['柏木由紀','高橋朱里'];
for (const name of [...concurrentPerformers, ...prankParticipants]) lookup(name);

function upsert(rows, row, key, label) {
  const index = rows.findIndex((item) => item[key] === row[key]);
  if (index === -1) rows.push(row);
  else if (JSON.stringify(rows[index]) !== JSON.stringify(row)) rows[index] = row;
  if (rows.filter((item) => item[key] === row[key]).length !== 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
}

source.claims = [...new Set([...(source.claims ?? []), firstClaimId, prankClaimId])];
source.observed_via = 'Opened the full report. It says the concert video announced planned opening dates of Team 4 June 6, Team A June 12, Team K June 24 and Team B June 26; these are the schedule as publicly reported on April 1, not subsequent actual performance dates. The same report describes five still-concurrent sister-group members opening with “炎上路線,” an on-screen apology/affirmation, and says some fans objected; this is the reporter’s bounded description, not universal opinion. It also recounts an April Fool joke by 高橋朱里 to 柏木由紀 about the first song changing; the banter is attributed to that report. The listed setlist names “家出の夜” by 16期生, “夢へのルート” by Team 8選抜16人, “47の素敵な街へ” by Team 8, and “10年桜” in the encore; those group-level listings do not identify every performer.';

const claimRows = [
  {
    id: firstClaimId,
    claim: 'ORICON報導記錄2018-04-01「AKB48単独コンサート」以五名尚在姊妹團兼任的成員宮脇咲良、矢吹奈子、白間美瑠、渋谷凪咲、北川綾巴演唱「炎上路線」開場，畫面並出現道歉及肯定兼任成員的訊息。報導稱部分粉絲對兼任成員出場感到反感；這是記者對部分聲音的描述，不是普遍共識。舊隊劇場千秋樂當時尚未完成，故過渡期的「單獨」標籤與實際成員構成有張力。',
    source_ids: [sourceId], event_date: '2018-04-01', known_since: '2018-04-01',
    date_precision: 'Contemporaneous ORICON report published on the concert date.',
    verification_status: 'verified_contemporaneous_report_of_opening_performance_and_attributed_partial_fan-reaction_summary',
    claim_type: '2018_SOLO_CONCERT_SISTER_GROUP_CONCURRENT_OPENING_AND_REPORTED_REACTION', module: 'GROUP_TRANSITION_AND_FAN_INTERPRETATION',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Attribute “some fans” to the report; do not generalize to the whole audience, claim motives for each fan, or infer private member feelings.',
  },
  {
    id: prankClaimId,
    claim: 'ORICON同場報導記錄一段愚人節玩笑：高橋朱里告訴柏木由紀，演唱會第一首歌臨時改成「ヘビーローテーション」，柏木由紀信以為真並作準備，之後才發現被捉弄。這是記者對台上／公開談話的轉述，不作逐字引言，也不推作兩人私下關係或長期性格。',
    source_ids: [sourceId], event_date: '2018-04-01', known_since: '2018-04-01',
    date_precision: 'Contemporaneous ORICON report published on the concert date; the item is described as an April Fool anecdote.',
    verification_status: 'verified_contemporaneous_report_of_public_april_fools_banter; paraphrased, not treated as a verbatim transcript',
    claim_type: '2018_APRIL_FOOLS_KASHIWAGI_TAKAHASHI_CONCERT_BANTER', module: 'MEMBER_PUBLIC_MOMENT_AND_FAN_MEMORY',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Paraphrase the reporter’s anecdote. Do not invent further dialogue, private intent, or a member-to-player response.',
  },
];
for (const row of claimRows) upsert(claims, row, 'id', 'claim');

const eventRows = [
  {
    id: 'akb-2018-april-solo-concert-concurrent-sister-group-opening', generation: null,
    group_relation: 'At the Apr. 1 “AKB48単独コンサート,” five members still concurrently affiliated with HKT48/NMB48/SKE48 opened with “炎上路線.” The report describes an on-screen apology/affirmation and says some fans objected. At that point the old theater teams had not all completed their final performances. Both the “solo” label and the reported partial reaction are kept in their source context.',
    member_ids: concurrentPerformers.map((name) => lookup(name).id), member_names_ja: concurrentPerformers,
    scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2018-04-01', known_since: '2018-04-01',
    kind: 'contemporaneous_report_sister_group_concurrent_members_opening_akb_solo_concert', source_ids: [sourceId], claim_ids: [firstClaimId],
    verification_status: 'Contemporaneous ORICON report; named performers are cross-group concurrent members and reaction wording is attributed to the writer.',
    actual_attendance: 'The report confirms the opening performance; no player attendance or individual viewer reaction is implied.',
    playability: 'research_only; player interpretation, social circle reaction, event attendance, and timing of exposure are not implemented',
    scope_note: 'Five cross-group members appear in the sourced group event. “Some fans objected” is a bounded report description, not a consensus statistic. No AKB home-cohort member-year records are created for the five in this batch.',
    related_event_ids: ['akb-2017-team8-concurrent-team-assignment-announced','akb-2018-team4-tewotsunaginagara-opening'],
  },
  {
    id: 'akb-2018-april-fools-kashiwagi-takahashi-concert-moment', generation: null,
    group_relation: 'The same contemporaneous report recounts 高橋朱里 telling 柏木由紀 the opening song had changed to “ヘビーローテーション” as an April Fool joke; Kashiwagi prepared for the supposed change before discovering it was a prank.',
    member_ids: prankParticipants.map((name) => lookup(name).id), member_names_ja: prankParticipants,
    scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2018-04-01', known_since: '2018-04-01',
    kind: 'publicly_reported_april_fools_concert_banter', source_ids: [sourceId], claim_ids: [prankClaimId],
    verification_status: 'Contemporaneous media paraphrase of a public concert anecdote; no private relationship inferred.',
    actual_attendance: 'Reported as a moment around the public concert; individual player attendance is unknown.',
    playability: 'research_only; any fan memory, later retelling, and personal interpretation are not implemented',
    scope_note: 'Use the paraphrased, attributed anecdote only; no invented dialogue or player-directed reaction.',
    related_event_ids: ['akb-2018-april-solo-concert-concurrent-sister-group-opening'],
  },
];
for (const row of eventRows) upsert(events, row, 'id', 'event');

const memberRows = prankParticipants.map((name) => {
  const member = lookup(name);
  const suffix = member.id.replace('akb-person:', '');
  return {
    id: `akb15-member-h171-april-fools-${suffix}`, generation: null, cohort: member.cohort,
    member_id: member.id, member_name_ja: name, event_date: '2018-04-01', known_since: '2018-04-01',
    kind: 'contemporaneous_media_reported_public_concert_april_fools_moment',
    topic_group: 'akb_2018_saitama_solo_concert_april_fools_opening_song_prank',
    related_event_id: 'akb-2018-april-fools-kashiwagi-takahashi-concert-moment',
    source_ids: [sourceId], claim_ids: [prankClaimId],
    verification_status: 'Contemporaneous report paraphrases a public concert anecdote involving this member.',
    content_sensitivity: 'publicly reported concert anecdote; no private relationship or direct quotation inferred', member_year_counted: true,
    research_target_tier: 'one shared public media topic for both named members; annual references remain non-mandatory',
    participation_role: name === '柏木由紀' ? 'The report says she prepared after being told the opening song had changed, then learned it was an April Fool joke.' : 'The report identifies her as the person who told 柏木由紀 the opening song had changed as an April Fool joke.',
    playability: 'research_only; player interpretation, attendance, later retelling and memory are not implemented',
    date_precision: 'Contemporaneous report dated 2018-04-01.',
    scope_note: 'The anecdote is attributed and paraphrased; it is not an authentic transcript or proof of private personality.',
  };
});
for (const row of memberRows) upsert(memberEvents, row, 'id', 'member event');

for (const name of prankParticipants) {
  const member = lookup(name);
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: '2018-04-01',
    interval_type: 'date-specific public concert appearance/publicly reported anecdote; does not establish continuous membership interval',
    source_ids: [sourceId], verification_status: `H171 contemporaneous report supports ${name} in a public 2018-04-01 concert anecdote only`,
    scope: 'This public concert report supports a 2018 dated presence slice only; it does not establish unreported activity or a continuous membership interval.',
  };
  member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((interval) => !(interval.activity_presence_at === '2018-04-01' && (interval.source_ids ?? []).includes(sourceId)));
  member.membership_intervals_verified.push(presence);
  member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), 2018])].sort((a, b) => a - b);
  member.source_ids = [...new Set([...(member.source_ids ?? []), sourceId])];
  const note = 'H171 contemporary report adds one date-specific 2018 public concert anecdote; no continuous membership interval inferred';
  if (!member.verification_status.includes(note)) member.verification_status = `${member.verification_status}; ${note}`;
}

const matrixRow = {
  id: 'H171', subject: '2018年「AKB48単独コンサート」兼任成員開場與部分粉絲反應的同期報導、柏木由紀與高橋朱里愚人節逸事', year_range: '2018',
  claim_ids: claimRows.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'The reused April 1 ORICON report documents five then-concurrent HKT48/NMB48/SKE48 members opening “AKB48単独コンサート” with “炎上路線,” a screen message, and a bounded description of objections from some fans. It also recounts an April Fool anecdote involving 柏木由紀 and 高橋朱里. These are one reporter’s contemporary descriptions; no universal audience response or private relationship is inferred. Only the latter pair receive date-specific AKB member-year slices in this batch; the other five remain named participants in the group event without new AKB cohort/year rows.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Attribute the “some fans objected” framing to ORICON and do not universalize or attach motives to named fans. Record the opening song and on-screen message as the report describes them, noting the old theater teams had not all finished at the time. Paraphrase the Kashiwagi/Takahashi April Fool story without direct quotation or invented dialogue. Add only the sourced dated slices for 柏木由紀 and 高橋朱里; do not fabricate home-group/AKB cohort paths for the five concurrent sister-group performers. Fictional player responses can include surprise, approval, discomfort, indifference, or no exposure, but remain research-only. Runtime/save/replay/frozen 0.11 untouched.',
  evidence: [
    `${pack}/sources.json#${sourceId}`, ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...eventRows.map((row) => `${pack}/events.json#${row.id}`), ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
    'docs/research/akb-2018-april-solo-concert-and-april-fools-h171.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'This batch adds a sourced transition tension and light member-stage memory, with reporter attribution preserved. The player response and exposure path are not implemented.',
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
console.log(JSON.stringify({ batch: 'H171', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, sourcesAdded: 0, claimsAdded: 2, eventsAdded: 2, memberEventRowsAdded: 2, identities: prankParticipants, crossGroupMembersInSharedEvent: concurrentPerformers, matrix: historyMatrix.counts }));

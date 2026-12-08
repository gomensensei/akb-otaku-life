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
const sourceId = 'AKB15-S921';
const claimId = 'AKB15-C922';
const eventId = 'akb-2018-world-election-final-results';
const topic = 'akb_2018_non_team8_ranked_members_shared_result_topic';
const resultRows = [
  [5,'岡田奈々','Team 4',75067], [6,'横山由依','Team A',67465], [7,'武藤十夢','Team K',62611],
  [12,'高橋朱里','Team B',48100], [13,'向井地美音','Team A',47458], [19,'小嶋真子','Team K',36127],
  [22,'岩立沙穂','Team B',33863], [31,'福岡聖菜','Team B',29235], [32,'峯岸みなみ','Team K',29020],
  [33,'谷口めぐ','Team B',28024], [36,'加藤玲奈','Team A',26710], [41,'川本紗矢','Team 4',25458],
  [44,'佐々木優佳里','Team B',25045], [52,'込山榛香','Team K',22662], [65,'後藤萌咲','Team A',21323],
  [75,'久保怜音','Team B',19009], [88,'大森美優','Team 4',17067], [92,'山内瑞葵','Team 4',15619],
  [94,'篠崎彩奈','Team A',15574], [97,'馬嘉伶','Team 4',15107], [100,'大家志津香','Team B',14488],
];
const sourceUrl = 'https://www.oricon.co.jp/special/51267/';
function upsert(rows, row, key, label) {
  const i = rows.findIndex((item) => item[key] === row[key]);
  if (i === -1) rows.push(row);
  else if (JSON.stringify(rows[i]) !== JSON.stringify(row)) rows[i] = row;
  if (rows.filter((item) => item[key] === row[key]).length !== 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
}
function unique(rows) { return [...new Set(rows)]; }
const idsAndNames = resultRows.map(([rank, name]) => {
  const member = stagedMembers.find((row) => row.name_ja === name);
  if (!member) throw new Error(`H176 unresolved existing shared identity: ${name}`);
  return { rank, name, member };
});

const source = {
  id: sourceId,
  title: 'ORICON NEWS：第10回AKB48世界選抜総選挙全100位報告及各成員公開コメント',
  url: sourceUrl,
  published_at: '2018-06-16',
  publication_date_status: 'ORICON report dated 2018-06-16, with update indicated as 2018-06-21; the result pages cover ranks 1–100.',
  retrieved_at: '2026-10-28',
  source_level: 'B_contemporary_media_full_result_and_member_comment_report',
  observed_via: 'Opened the complete six-page contemporaneous ORICON report (base page and /2 through /6). Its event/result report states that 339 people stood as candidates and presents the final 1–100 ranks with group/team labels, vote totals, and reported stage comments. This batch extracts the 21 AKB48 non-Team-8 members in the top 100; the nine Team 8 members have a separate same-day official result slice in H175. ORICON is contemporaneous media, not the organizer’s official result page. Its vote totals are ballots, not unique voters, purchasers, fan populations, or player actions. Reported comments are paraphrased in project notes, not treated as a verbatim transcript.',
  content_sensitivity: 'public election result and published member remarks; no private sentiment inferred',
  rights_status: 'metadata_and_limited_paraphrase_only; no article text, photo or transcript mirrored',
  claims: [claimId],
};
upsert(sources, source, 'id', 'source');

const rankingSummary = resultRows.map(([rank, name, team, votes]) => `${rank}位${name}（AKB48 ${team}、${votes.toLocaleString('en-US')}票）`).join('、');
const claim = {
  id: claimId,
  claim: `ORICON於2018-06-16刊出的第10回AKB48世界選拔總選舉結果報告列出339名立候補者及最終1至100位結果。當中AKB48非Team 8成員的21個上榜項目為：${rankingSummary}。Team 8九名入榜者另由H175同日官方結果來源記錄。名次按官方活動使用的組別區間構成選拔成員／Under Girls等，但此報告是同期媒體來源；得票為選票數，不是獨立投票者或CD購買量。`,
  source_ids: [sourceId],
  event_date: '2018-06-16',
  known_since: '2018-06-16',
  date_precision: 'ORICON report dated 2018-06-16; the article indicates an update on 2018-06-21.',
  verification_status: 'verified_contemporaneous_media_rankings_and_group_labels; not organizer-primary',
  claim_type: '2018_WORLD_ELECTION_AKB_NON_TEAM8_TOP100_RESULT_SLICE',
  module: 'HISTORICAL_MEMBER_RESULT_AND_PUBLIC_CAREER_CONTEXT',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'One 21-member shared result topic; ranks and group labels are transcribed from contemporaneous media. Team 8 is already covered separately. Do not infer physical attendance for every ranked member, individual voters, player votes, or fan emotions.',
};
upsert(claims, claim, 'id', 'claim');

const election = events.find((row) => row.id === eventId);
if (!election) throw new Error(`H176 expected existing result event ${eventId}`);
election.member_ids = idsAndNames.map(({ member }) => member.id);
election.member_names_ja = resultRows.map(([, name]) => name);
election.source_ids = unique([...(election.source_ids ?? []), sourceId]);
election.claim_ids = unique([...(election.claim_ids ?? []), claimId]);
election.verification_status = 'verified_contemporaneous_result_table_and_ORICON_full_result_report; result group affiliations and same-day rankings sourced; no universal attendance claim';
election.actual_attendance = 'not_inferred; ranked results and published comments do not establish that every member physically attended the venue or that a player did';
election.playability = 'research_only; rankings or member comments may reach different players through media, friends, or later discovery only after those access routes are separately sourced and implemented';
election.scope_note = 'This event row covers the 21 AKB48 non-Team-8 members identified in the contemporaneous ORICON top-100 report; the nine Team 8 ranked members and prefecture labels are a separate H175 result slice. This is not a complete list of all 339 candidates or all AKB48 members. Ballot totals are not unique voter or fan counts. No player location, vote, venue attendance, or reaction is inferred.';

function generationFor(member) {
  const numbered = (member.cohort_labels ?? []).find((label) => /^\d+期$/.test(label));
  if (numbered) return Number(numbered.match(/^\d+/)[0]);
  const prior = memberEvents.find((row) => row.member_id === member.id && Number.isInteger(row.generation));
  return prior?.generation ?? null;
}
function cohortFor(member) {
  const label = (member.cohort_labels ?? []).find((value) => /^\d+期$/.test(value));
  if (label) return label;
  const prior = memberEvents.find((row) => row.member_id === member.id && typeof row.cohort === 'string' && row.cohort.length);
  return prior?.cohort ?? 'AKB48';
}
const stagedPresence = [];
const newRows = [];
for (const [rank, name, team, votes] of resultRows) {
  const member = stagedMembers.find((row) => row.name_ja === name);
  const generation = generationFor(member);
  const cohort = cohortFor(member);
  const id = name === '峯岸みなみ'
    ? 'akb15-member-minegishi-2018-world-election-final-result'
    : `akb15-member-h176-world-election-${member.id.replace('akb-person:', '')}`;
  const row = {
    id, generation, cohort, member_id: member.id, member_name_ja: name,
    event_date: '2018-06-16', known_since: '2018-06-16',
    kind: 'member_world_election_tenth_final_rank_and_shared_result', topic_group: topic,
    related_event_id: eventId, source_ids: unique([...(name === '峯岸みなみ' ? ['AKB15-S118'] : []), sourceId]),
    claim_ids: unique([...(name === '峯岸みなみ' ? ['AKB15-C126'] : []), claimId]),
    verification_status: 'Contemporaneous result report names the AKB48 group/team, final rank and ballot total; one shared result topic only.',
    content_sensitivity: 'public result and published career remarks; do not infer private feelings or member-to-fan relationship',
    member_year_counted: true,
    research_target_tier: generation !== null && generation <= 7 ? 'One shared election-result topic; annual reference target is non-mandatory.' : 'One shared election-result topic; annual reference target is non-mandatory.',
    participation_role: `Listed in the final result as AKB48 ${team}: rank ${rank}; ${votes.toLocaleString('en-US')} ballots. Result listing does not prove physical attendance at the venue.`,
    playability: 'research_only; player exposure, vote, purchase, venue attendance and reaction are unknown',
    date_precision: 'ORICON report dated 2018-06-16; report update date 2018-06-21.',
    scope_note: 'Rank, ballot total and public statement are one shared election-result topic, not separate rewards. Vote total is not unique voters, fan population or player purchases; no result is inferred for unlisted members.',
  };
  upsert(memberEvents, row, 'id', 'member event');
  newRows.push(row);

  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: '2018-06-16',
    interval_type: 'contemporaneous final-result listing with AKB48 group/team affiliation; date-specific evidence only, not physical attendance or a continuous membership interval',
    source_ids: [sourceId],
    verification_status: `ORICON result report names ${name} as an AKB48 ${team} ranked member on the 2018 final-results date; no continuous interval inferred`,
    scope: 'This source supports a date-specific result/group-affiliation slice only; it does not establish exact accession/departure dates or physical presence at the venue.',
  };
  member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((x) => !(x.activity_presence_at === '2018-06-16' && (x.source_ids ?? []).includes(sourceId)));
  member.membership_intervals_verified.push(presence);
  member.membership_years_verified = unique([...(member.membership_years_verified ?? []), 2018]).sort((a,b) => a-b);
  member.source_ids = unique([...(member.source_ids ?? []), sourceId]);
  const cohortLabel = member.cohort ?? member.cohort_labels?.[0] ?? null;
  const cohortPath = (member.cohort_memberships ?? []).find((path) => path.cohort_label === cohortLabel);
  if (cohortPath) {
    cohortPath.membership_intervals_verified = cohortPath.membership_intervals_verified ?? [];
    cohortPath.membership_intervals_verified = cohortPath.membership_intervals_verified.filter((interval) => !(interval.activity_presence_at === '2018-06-16' && (interval.source_ids ?? []).includes(sourceId)));
    cohortPath.membership_intervals_verified.push(presence);
    cohortPath.membership_years_verified = unique([...(cohortPath.membership_years_verified ?? []), 2018]).sort((a,b) => a-b);
    cohortPath.source_ids = unique([...(cohortPath.source_ids ?? []), sourceId]);
    const pathVerification = Array.isArray(cohortPath.verification_status)
      ? cohortPath.verification_status
      : typeof cohortPath.verification_status === 'string' ? [cohortPath.verification_status] : [];
    cohortPath.verification_status = unique([...pathVerification, `${name} has a date-specific 2018 result/group-affiliation slice; no continuous interval inferred`]);
  }
  const note = 'H176 ORICON result report supports a date-specific 2018 result/group-affiliation slice only';
  if (!(member.verification_status ?? '').includes(note)) member.verification_status = `${member.verification_status ?? ''}${member.verification_status ? '; ' : ''}${note}`;
  stagedPresence.push({ member, name });
}

const matrixRow = {
  id: 'H176', subject: '2018世界選拔總選舉：21名非Team 8 AKB48入榜成員共享結果topic與公開職涯脈絡', year_range: '2018',
  claim_ids: [claimId], claim_source: `${pack}/claims.json`,
  research_status: 'A contemporaneous six-page ORICON report lists the final top 100, vote totals, group/team labels, and reported member comments. This batch extracts the 21 AKB48 non-Team-8 entries; H175 independently records the nine Team 8 names and prefecture labels. It does not cover all 339 candidates or all AKB48 members.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Use one shared result topic across the 21 named non-Team-8 AKB48 members and keep ranks/group labels/ballot counts source-faithful. Keep the nine Team 8 results as H175’s separate prefecture-specific slice. Public remarks are paraphrased, attributed, and kept within the same election topic. Do not infer unique voters, player purchase/vote, physical attendance, member sentiment beyond reported remarks, or complete member roster. Add only date-specific 2018 presence slices; do not infer continuous membership. Research-only; runtime/save/replay/frozen 0.11 untouched.',
  evidence: [`${pack}/sources.json#${sourceId}`, `${pack}/claims.json#${claimId}`, `${pack}/events.json#${eventId}`, ...newRows.map((row) => `${pack}/member-events.json#${row.id}`), 'docs/research/akb-2018-world-election-all-akb-ranked-results-h176.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'A result is not a player journey: retain delayed discovery, no-vote, no-event, and different-member-interest routes for later runtime research.',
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
console.log(JSON.stringify({ batch: 'H176', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, newlyAddedMemberEventRows: resultRows.length - 1, updatedExistingMemberRows: 1, rankedMembers: resultRows.length, membershipSlices: stagedPresence.length, names: resultRows.map((row) => row[1]), matrix: historyMatrix.counts }));

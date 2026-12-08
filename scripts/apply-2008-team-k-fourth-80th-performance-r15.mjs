import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronologyPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const sourceId = 'AKB15-S345';
const claimId = 'AKB15-C335';
const eventId = 'akb-2008-team-k-fourth-stage-80th-performance-with-substitutions';
const eventDate = '2008-10-06';
const roster = ['秋元才加','梅田彩佳','大島優子','大堀恵','奥真奈美','倉持明日香','佐藤夏希','成瀬理沙','野呂佳代','早野薫','松原夏海','宮澤佐江'];
const sources = [{
  id: sourceId,
  title: 'AKB48＠メモリスト同期觀覽報告：Team K 4th第80回與代役安排',
  url: 'https://akb48.blog.fc2.com/blog-entry-1519.html',
  published_at: '2008-10-06T23:58:00+09:00',
  publication_date_status: 'page displays 2008-10-06 23:58 JST; first-person contemporaneous performance report',
  retrieved_at: '2026-10-26',
  source_level: 'B_contemporaneous_named_eyewitness_performance_report',
  observed_via: 'Read the full report. It identifies the evening as the 80th performance of Team K 4th Stage「最終ベルが鳴る」and explicitly lists 12 Team K performers, one Team A member, and three trainees. It names four absent Team K members and maps understudies by all-song and unit-song roles. It also describes an improvised-dance segment and a Tokyo Metro quiz. This is one observer’s record of one performance, not a general substitution rule, every show’s lineup, ticket-access rule, or audience-reaction survey.',
  content_sensitivity: 'public_performance_and_named_lineup; paraphrase only and no invented private contact',
  claims: [claimId],
}];
const claims = [{
  id: claimId,
  claim: 'AKB48＠メモリスト於2008-10-06 23:58 JST刊出的同期報告記錄Team K 4th Stage第80回，列出12名Team K出演者：秋元才加、梅田彩佳、大島優子、大堀恵、奥真奈美、倉持明日香、佐藤夏希、成瀬理沙、野呂佳代、早野薫、松原夏海、宮澤佐江；另有Team A北原里英及三名研究生。報告記錄小野恵令奈、河西智美、小林香菜、増田有華休演及分別代役。這是單一場次的觀覽者記錄，不推為固定代役制度、所有場次名單、一般票務或玩家到場。',
  source_ids: [sourceId],
  event_date: eventDate,
  known_since: eventDate,
  date_precision: 'Contemporaneous performance report displays 2008-10-06 23:58 JST and identifies the same-date 80th stage performance.',
  verification_status: 'verified_contemporaneous_named_eyewitness_lineup_and_substitution_account_for_one_performance',
  scope: '只為被同期具名列出的12名Team K成員建立日期限定出演切片及一個共享topic；Team A成員與研究生另記於群體事件，不計入Team K成員軸。四名缺席者沒有個人到場候選。',
}];

const staged = read(chronologyPath);
const discoveries = read(`${base}/member-discoveries.json`);
const allPeople = [...staged, ...discoveries];
const people = roster.map((name) => {
  const matches = allPeople.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error(`${name}: expected one staged/discovered identity, found ${matches.length}`);
  if (!/^[1-7]期$/.test(matches[0].cohort ?? '')) throw new Error(`${name}: expected a numbered early generation, got ${matches[0].cohort}`);
  return matches[0];
});
const event = {
  id: eventId,
  generation: null,
  member_ids: people.map((row) => row.id),
  member_names_ja: roster,
  event_date: eventDate,
  known_since: eventDate,
  kind: 'team_k_fourth_stage_named_performance_and_substitution_roster',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'verified_contemporaneous_named_eyewitness_report_for_one_completed_performance; substitutions are specific to this show',
  actual_attendance: 'not_claimed_for_player; no individual audience access or player attendance is inferred',
  scope_note: '同期觀覽者具名記錄12名Team K出演者、1名Team A成員、3名研究生及4位Team K休演／代役。只有12位Team K具名出演者形成成員軸候選；單一場次不推出固定陣容、一般代役規則或常態公演機率。',
  playability: 'research_only_not_runtime_verified',
};
const topicGroup = '2008-team-k-4th-80th-performance-and-substitutions';
const memberEvents = people.map((person) => ({
  id: `akb15-member-2008-k4-80th-${person.id.split(':')[1]}`,
  generation: Number(person.cohort.match(/^([1-7])期$/)[1]),
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: eventDate,
  announcement_date: null,
  known_since: eventDate,
  kind: 'named_member_presence_at_one_k4_performance_with_understudy_changes',
  topic_group: topicGroup,
  related_event_id: eventId,
  related_event_ids: [eventId],
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'verified_contemporaneous_named_eyewitness_lineup_for_one_completed_performance; not a regular cast or all-show attendance record',
  content_sensitivity: 'public_work_and_performance; no fictionalized member contact or private affect',
  member_year_counted: true,
  research_target_tier: person.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
  playability: 'research_only; no player attendance, ticket draw, or leave approval implemented',
  date_precision: 'The report is dated 2008-10-06 23:58 JST and identifies the same-date performance.',
  scope_note: 'Counts as one shared 2008 topic for this named Team K performer. The single performance does not establish a fixed understudy pattern, later attendance, continuous membership, or the player’s access.',
}));
const suffix = `contemporaneous named eyewitness report confirms Team K performance presence on ${eventDate}; this is a date-specific slice only`;
function addPresence(person) {
  const old = person.membership_intervals_verified ?? [];
  const sameDay = old.filter((row) => row.activity_presence_at === eventDate);
  const intervals = old.filter((row) => row.activity_presence_at !== eventDate);
  intervals.push({
    valid_from: null,
    valid_to: null,
    activity_presence_at: eventDate,
    interval_type: 'date-specific named completed performance presence in one contemporaneous eyewitness report; not formal accession or continuous membership',
    source_ids: [...new Set([sourceId, ...sameDay.flatMap((row) => row.source_ids ?? [])])],
    verification_status: 'verified_contemporaneous_named_performance_presence_for_one_date; broader membership interval remains unknown',
  });
  const priorStatus = String(person.verification_status ?? 'staged identity candidate').replaceAll(`; ${suffix}`, '');
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), sourceId])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2008])].sort((a, b) => a - b),
    membership_intervals_verified: intervals,
    verification_status: `${priorStatus}; ${suffix}`,
  };
}
const personIds = new Set(people.map((row) => row.id));
const updatedStaged = staged.map((row) => personIds.has(row.id) ? addPresence(row) : row);
const updatedDiscoveries = discoveries.map((row) => personIds.has(row.id) ? addPresence(row) : row);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H38',
  subject: '2008-10-06 Team K 4th Stage performance and show-specific understudy lineup',
  year_range: '2008',
  claim_ids: [claimId],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '同期觀覽報告於同日23:58刊出，記錄Team K 4th第80回與12位Team K出演者、1位Team A成員、3名研究生，以及四位休演者與該場代役安排。只為12位具名Team K出演者增加2008-10-06日期限定切片及一個共享topic；四名休演者不建出演候選。這是一場的具名報告，不代表常態缺席／代役機率、固定陣容、普遍粉絲反應或玩家入場。玩家看替補陣容、讀回顧、安排工作或略過仍只是設計方向，未進runtime或browser驗收。',
}]);
matrix.counts = {
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'complete').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), [event]));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberEvents));
write(chronologyPath, updatedStaged);
write(`${base}/member-discoveries.json`, updatedDiscoveries);
write(matrixPath, matrix);
console.log(JSON.stringify({ source: sourceId, claim: claimId, group_event: eventId, member_topics: memberEvents.length, counted_generation_year_topics: memberEvents.map((row) => `${row.generation}期:${row.member_name_ja}`), matrix: matrix.counts }, null, 2));
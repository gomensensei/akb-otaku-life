import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const dataDir = 'data/research/2026-10-25-akb-milestones';
const chronologyPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const sourceId = 'AKB15-S329';
const claimId = 'AKB15-C319';
const eventId = 'akb-2007-team-b-second-stage-aitakatta';
const period = '2007-10-07/2008-02-21';
const roster = [
  '井上奈瑠', '浦野一美', '多田愛佳', '柏木由紀', '片山陽加', '菊地彩香', '早乙女美樹', '田名部生来',
  '仲川遥香', '仲谷明香', '野口玲菜', '平嶋夏海', '松岡由紀', '米沢瑠美', '渡邊志穂', '渡辺麻友',
];

const source = {
  id: sourceId,
  title: 'AKB48公式：Team B 2nd stage「会いたかった」公演期間與錄音成員',
  url: 'https://www.akb48.co.jp/studio_recordings_collection/b2/index.php',
  published_at: null,
  publication_date_status: 'living official archive; page states the historical stage period and 2013-01-01 recording-release date, but does not give the archive page’s original publication date',
  retrieved_at: '2026-10-26',
  source_level: 'A_official_retrospective_stage_archive_period_and_recording_cast',
  observed_via: 'Read the official AKB48 Team B 2nd stage archive. It lists the period 2007-10-07 through 2008-02-21, 16 recording members, and the setlist including「会いたかった」. The page says the recording was released on 2013-01-01. It does not establish each member’s first-night appearance, every performance lineup, when a player learned this, or formal accession dates.',
  content_sensitivity: 'public_performance_metadata',
  claims: [claimId],
};

const claim = {
  id: claimId,
  claim: 'AKB48官方公演檔案把Team B 2nd stage「会いたかった」期間列為2007-10-07至2008-02-21，並列16位收錄成員及曲目；頁面標示錄音於2013-01-01發售。它證明該公演系列的期間及錄音名單，不證明每位成員在首日或每場出演，亦未提供玩家何時得知此檔案。',
  source_ids: [sourceId],
  event_date: period,
  known_since: null,
  date_precision: 'Official archive gives the run period; original archive publication/knowledge date unknown. The recording release is listed as 2013-01-01.',
  verification_status: 'verified_official_retrospective_stage_period_and_recording_cast; individual show attendance and archive knowledge date unknown',
  scope: '「会いたかった」及曲目可作劇場換季的研究題材；玩家故事須標明為設計推演。不能將收錄名單改寫為首演名單、每場出勤、每人當年已知的資訊，或完整加入／離隊區間。2008年延續期不建立個人出席日期切片。',
};

const people = [...read(chronologyPath), ...read(`${dataDir}/member-discoveries.json`)];
const byName = new Map(people.map((person) => [person.name_ja, person]));
const eventPeople = roster.map((name) => {
  const person = byName.get(name);
  if (!person) throw new Error(`${name}: no staged/discovered identity row`);
  const generation = Number(person.cohort?.match(/^([0-9]+)期$/)?.[1]);
  if (!Number.isInteger(generation) || generation < 1 || generation > 22) throw new Error(`${name}: cohort unresolved`);
  return { person, generation };
});

const event = {
  id: eventId,
  generation: null,
  member_ids: eventPeople.map(({ person }) => person.id),
  member_names_ja: roster,
  event_date: period,
  known_since: null,
  kind: 'team_b_second_stage_recording_cast_period',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'verified_official_stage_period_and_recording_cast; stage run is historical, but individual show attendance and contemporaneous announcement date are unknown',
  actual_attendance: 'not_applicable_to_player; the archive identifies recording members, not a player’s attendance or each member’s appearance at every show',
  scope_note: 'The official archive dates Team B 2nd stage「会いたかった」to 2007-10-07–2008-02-21, names 16 recording members, and lists the songs. The line-up is not promoted to a first-night roster. The single topic is distinct from Team B 1st stage「青春ガールズ」; no additional topic is counted for the same run.',
  playability: 'research_only_not_runtime_verified',
};

const memberDetails = eventPeople.map(({ person, generation }) => ({
  id: `akb15-member-team-b-second-stage-${person.id.split(':')[1]}`,
  generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: period,
  known_since: null,
  kind: 'official_stage_recording_cast_period_candidate',
  topic_group: 'team_b_second_stage_aitakatta_2007-10_to_2008-02',
  related_event_id: eventId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'verified_official_recording_cast_for_stage_period; individual performance dates, first-night attendance, formal accession, and continuous membership interval not inferred',
  content_sensitivity: 'public_performance_metadata',
  member_year_counted: true,
  research_target_tier: person.research_priority_groups?.includes('historical_kami8')
    ? 'historical_kami8_priority_8_topics'
    : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_minimum_2_topics',
  playability: 'research_only; no 2007 information channel or player attendance implemented',
  date_precision: 'historical stage period begins 2007-10-07; archive publication date and individual show dates unknown',
  scope_note: 'This row counts one shared 2007 Team B 2nd-stage topic for a named recording member. It does not count separate songs as topics or infer individual first-night attendance. The stage continued into 2008, but no 2008 member-year presence slice is created from this archive cast alone.',
}));

write(`${dataDir}/sources.json`, upsert(read(`${dataDir}/sources.json`), [source]));
write(`${dataDir}/claims.json`, upsert(read(`${dataDir}/claims.json`), [claim]));
write(`${dataDir}/events.json`, upsert(read(`${dataDir}/events.json`), [event]));
write(`${dataDir}/member-events.json`, upsert(read(`${dataDir}/member-events.json`), memberDetails));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H31',
  subject: '2007 Team B transition from「青春ガールズ」to「会いたかった」stage',
  year_range: '2007–2008',
  claim_ids: [claimId],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'AKB48官方公演檔案核Team B 2nd stage「会いたかった」期間、曲目與16名錄音收錄成員；與1st stage「青春ガールズ」作不同topic，但不將同一公演、setlist歌曲或收錄名單拆題。個人首日／每場出席、同期公布日期、加入日期與2008逐人存在切片未知；2013-01-01只作頁面列出的錄音發售日。玩家何時獲知、能否接觸及如何把舊公演接回記憶均仍待runtime設計與實玩驗收。',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ source: sourceId, claim: claimId, event: eventId, member_candidates: memberDetails.length, acceptance: acceptance.id }, null, 2));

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
const sourceOfficial = 'AKB15-S332';
const sourceWitness = 'AKB15-S333';
const claimOfficial = 'AKB15-C322';
const claimWitness = 'AKB15-C323';
const eventId = 'akb-2008-team-b-pajama-drive-first-original-stage';
const activityDate = '2008-03-01';
const roster = [
  '井上奈瑠', '浦野一美', '多田愛佳', '柏木由紀', '片山陽加', '菊地彩香', '佐伯美香', '早乙女美樹',
  '田名部生来', '仲川遥香', '仲谷明香', '野口玲菜', '平嶋夏海', '松岡由紀', '米沢瑠美', '渡辺麻友',
];

const sources = [
  {
    id: sourceOfficial,
    title: 'AKB48官方Chronicle：Team B 3rd「パジャマドライブ」初日',
    url: 'https://www.akb48.co.jp/about/chronicle/index.php?year=2008',
    published_at: null,
    publication_date_status: 'living official retrospective chronology; search index exposes the 2008-03-01 first-day entry; direct retrieval returned HTTP 503 on 2026-10-26; original publication/update date unknown',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_chronicle_indexed_text_direct_page_503',
    observed_via: 'The official AKB48 Chronicle search-index text for 2008 lists 2008-03-01 as the first day of Team B 3rd「パジャマドライブ」and separately says theater ticket purchase changed to advance email application that day. Direct page open returned HTTP 503 during this batch, so the full page was not independently retrieved. The Chronicle does not name that day’s lineup.',
    content_sensitivity: 'official_public_history_metadata',
    claims: [claimOfficial],
  },
  {
    id: sourceWitness,
    title: 'AKB48＠メモリスト同期觀覽紀錄：Team B 3rd「パジャマドライブ」初日',
    url: 'https://akb48.blog.fc2.com/blog-entry-1025.html',
    published_at: '2008-03-01',
    publication_date_status: 'page displays 2008-03-01 23:58 JST; first-person contemporaneous performance report, with lineup explicitly listed near the end',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_named_eyewitness_performance_report',
    observed_via: 'Read the contemporaneous report dated 2008-03-01 23:58 JST. It identifies the evening show as Team B 3rd Stage’s first performance, labels it a 16-member Team B and 6 trainee show, and lists 16 named performers. It also records that ticket category seating had changed that day and describes the reporter’s own lottery turn. The report supports one eyewitness-attested lineup only, not every performance, general ticket rules, all audience reactions, or the unlisted six trainees’ identities.',
    content_sensitivity: 'public_performance_report; paraphrase only; no private member reactions inferred',
    claims: [claimWitness],
  },
];

const claims = [
  {
    id: claimOfficial,
    claim: 'AKB48官方Chronicle的2008年度索引列出2008-03-01為Team B 3rd「パジャマドライブ」公演初日；同日亦標示劇場票改為事前電郵申請。官方頁面沒有列該場具名演出名單，直頁本輪回應503，索引文字可見內容與原頁更新時間需保留限制。',
    source_ids: [sourceOfficial],
    event_date: activityDate,
    known_since: null,
    date_precision: 'Official living chronology gives the event date; original page publication/update and player knowledge date unknown. Direct page returned HTTP 503 during this batch.',
    verification_status: 'verified_official_indexed_chronology_text; direct-page retrieval unavailable; no named lineup in official entry',
    scope: '官方年表支持首演日期及當日票務流程變更的年表條目，不支持任何具名成員出席。個人名單須依同期觀覽者紀錄另行核實，不能以官方Chronicle本身代替。',
  },
  {
    id: claimWitness,
    claim: 'AKB48＠メモリスト於2008-03-01 23:58 JST刊出當晚Team B 3rd Stage「パジャマドライブ」初日觀覽紀錄，稱該場為16名Team B成員及6名研究生演出，並逐名列出16位Team B演出者：井上奈瑠、浦野一美、多田愛佳、柏木由紀、片山陽加、菊地彩香、佐伯美香、早乙女美樹、田名部生来、仲川遥香、仲谷明香、野口玲菜、平嶋夏海、松岡由紀、米沢瑠美、渡辺麻友。此為一位同期觀覽者對當晚一場的報告，不證明全期固定名單或其他場次出席；未列名的6位研究生身份不由此推定。',
    source_ids: [sourceWitness],
    event_date: activityDate,
    known_since: activityDate,
    date_precision: 'The page displays 2008-03-01 23:58 JST; report concerns the evening first-day performance on the same date.',
    verification_status: 'verified_contemporaneous_named_eyewitness_lineup_for_one_performance; not a universal cast list',
    scope: '只為被同期觀覽紀錄具名列出的16位建立該日活動存在候選。佐伯美香的既有探索名冊把期別列為バイトAKB，與2008報告身份存在衝突；在獨立核實前保留為不計入期別／年度覆蓋的身份待核候選。',
  },
];

const staged = read(chronologyPath);
const discoveries = read(`${dataDir}/member-discoveries.json`);
const people = [...staged, ...discoveries];
const peopleByName = new Map();
for (const person of people) {
  const list = peopleByName.get(person.name_ja) ?? [];
  list.push(person);
  peopleByName.set(person.name_ja, list);
}
const resolved = roster.map((name) => {
  const matches = peopleByName.get(name) ?? [];
  if (matches.length !== 1) throw new Error(`${name}: expected one identity candidate; found ${matches.length}`);
  const person = matches[0];
  const generation = Number(person.cohort?.match(/^([0-9]+)期$/)?.[1]);
  const cohortResolved = Number.isInteger(generation) && generation >= 1 && generation <= 22;
  return { person, generation: cohortResolved ? generation : null, cohortResolved };
});

const updatePerson = (person) => {
  const item = resolved.find(({ person: row }) => row.id === person.id);
  if (!item?.cohortResolved) return person;
  const intervals = person.membership_intervals_verified ?? [];
  const existing = intervals.filter((row) => row.activity_presence_at !== activityDate);
  const interval = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: activityDate,
    interval_type: 'date-specific named appearance in one contemporaneous eyewitness report of the Team B 3rd Stage first performance; confirms activity on 2008-03-01 only, not formal accession or continuous membership',
    source_ids: [sourceOfficial, sourceWitness],
    verification_status: 'verified_named_contemporaneous_performance_presence; broader membership interval and formal accession date remain unknown unless independently sourced',
  };
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), sourceOfficial, sourceWitness])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2008])].sort((a, b) => a - b),
    membership_intervals_verified: [...existing, interval],
    verification_status: `${person.verification_status ?? 'staged identity candidate'}; contemporaneous named eyewitness report verifies a 2008-03-01 performance-presence slice only; no formal accession or continuous interval inferred`,
  };
};
const updatedStaged = staged.map(updatePerson);
const updatedDiscoveries = discoveries.map(updatePerson);

const event = {
  id: eventId,
  generation: null,
  member_ids: resolved.map(({ person }) => person.id),
  member_names_ja: roster,
  event_date: activityDate,
  known_since: activityDate,
  kind: 'team_b_first_original_stage_opening_performance',
  source_ids: [sourceOfficial, sourceWitness],
  claim_ids: [claimOfficial, claimWitness],
  verification_status: 'official chronology index supports the first-day date; one contemporaneous eyewitness report names that evening’s 16 Team B performers; official page direct retrieval returned 503',
  actual_attendance: 'not_applicable_to_player; the report records one witness’s ticket lottery and does not establish the player’s attendance or general eligibility',
  scope_note: 'Team B first original stage「パジャマドライブ」opened on 2008-03-01. Count one shared stage-opening topic for the named performers in the contemporary report; do not count individual songs, infer the six unnamed trainees, extend the 16-member line-up to other dates, or treat one observed ticket process as a universal rule. One named identity has a cohort conflict and is retained as uncounted.',
  playability: 'research_only_not_runtime_verified',
};

const memberDetails = resolved.map(({ person, generation, cohortResolved }) => ({
  id: `akb15-member-pajama-drive-opening-${person.id.split(':')[1]}`,
  generation,
  cohort: cohortResolved ? person.cohort : null,
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: activityDate,
  known_since: activityDate,
  kind: 'contemporaneous_named_performance_presence_candidate',
  topic_group: 'team_b_pajama_drive_first_original_stage_opening_2008-03-01',
  related_event_id: eventId,
  source_ids: [sourceOfficial, sourceWitness],
  claim_ids: [claimOfficial, claimWitness],
  verification_status: cohortResolved
    ? 'verified_named_contemporaneous_performance_presence_on_2008-03-01; this single show does not establish a longer membership interval'
    : 'the same Japanese name appears in the 2008 eyewitness lineup, but the existing staged roster assigns a conflicting cohort; retain identity/cohort unresolved and do not count the year',
  content_sensitivity: 'public_performance_metadata',
  member_year_counted: cohortResolved,
  research_target_tier: !cohortResolved ? 'cohort_or_identity_unresolved_uncounted'
    : person.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_priority_8_topics'
      : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_minimum_2_topics',
  playability: 'research_only; no player entry, ticket eligibility, or member reaction is inferred',
  date_precision: 'same-day witnessed performance presence; source article displays 2008-03-01 23:58 JST; no full-year interval inferred',
  scope_note: cohortResolved
    ? 'Counts one topic for one date-specific performance within Team B’s first original stage. A stage opening is one topic, not one per song. The witness’s ticket turn and audience descriptions are not promoted to player outcomes or general fan opinion.'
    : 'Named in the contemporaneous report, but the existing exploration roster labels this same name as バイトAKB and does not resolve the 2008 identity/cohort. Keep as an uncounted candidate until independently reconciled.',
}));

write(`${dataDir}/sources.json`, upsert(read(`${dataDir}/sources.json`), sources));
write(`${dataDir}/claims.json`, upsert(read(`${dataDir}/claims.json`), claims));
write(`${dataDir}/events.json`, upsert(read(`${dataDir}/events.json`), [event]));
write(`${dataDir}/member-events.json`, upsert(read(`${dataDir}/member-events.json`), memberDetails));
write(chronologyPath, updatedStaged);
write(`${dataDir}/member-discoveries.json`, updatedDiscoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H34',
  subject: '2008 Team B first original stage「パジャマドライブ」opening performance',
  year_range: '2008',
  claim_ids: [claimOfficial, claimWitness],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '官方Chronicle索引文字支持2008-03-01初日與票務變更條目，直頁本輪503；同期觀覽者報告逐名記錄當晚16名Team B演出者。只建立單日活動存在切片，不能推全期名單、其他場次出席、6名未具名研究生或普遍票務資格。佐伯美香的探索名冊期別衝突須維持身份待核、不計年度覆蓋。玩家因年齡、工作、地理、家庭或預算而到場／未能到場的分支仍屬設計推演，未接runtime或browser驗收。',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ sources: sources.map(({ id }) => id), claims: claims.map(({ id }) => id), event: eventId, named_candidates: memberDetails.length, counted_candidates: memberDetails.filter((row) => row.member_year_counted).length, cohort_unresolved: memberDetails.filter((row) => !row.member_year_counted).map((row) => row.member_name_ja), acceptance: acceptance.id }, null, 2));

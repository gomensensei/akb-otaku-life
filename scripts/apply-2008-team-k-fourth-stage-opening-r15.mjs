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

const sourceIds = ['AKB15-S343', 'AKB15-S344'];
const claimIds = ['AKB15-C333', 'AKB15-C334'];
const eventId = 'akb-2008-team-k-fourth-stage-opening-final-bell';
const eventDate = '2008-05-31';
const subjects = [
  { name: '梅田彩佳', cohort: '2期', memberId: 'akb-person:bb56fd47f677', kind: 'stage-return-after-long-absence' },
  { name: '倉持明日香', cohort: '4期', memberId: 'akb-person:341d41227184', kind: 'first-team-k-stage-appearance' },
  { name: '成瀬理沙', cohort: '4期', memberId: 'akb-person:4c2e95c5fd27', kind: 'first-team-k-stage-appearance' },
];

const sources = [
  {
    id: 'AKB15-S343',
    title: 'AKB48官方Stage archive：Team K 4th Stage「最終ベルが鳴る」',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=11',
    published_at: null,
    publication_date_status: 'official studio-recordings archive; recording release is dated 2013-01-01; original archive publication/update date unknown',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_stage_archive',
    observed_via: 'Read the full official AKB48 stage archive. It lists the Team K 4th Stage period as 2008-05-31 through 2009-04-04 and gives 16 recording members. It does not identify which members appeared on the first day, so the recording cast is not used as a dated attendance roster.',
    content_sensitivity: 'public_performance_metadata; no attendance or private reaction inferred',
    claims: ['AKB15-C333'],
  },
  {
    id: 'AKB15-S344',
    title: 'AKB48＠メモリスト：5月31日の日別回顧',
    url: 'https://akb48.blog.fc2.com/blog-entry-4836.html',
    published_at: null,
    publication_date_status: 'retrospective date-index entry; page search result indicates publication approximately 15 years before retrieval, but exact timestamp was not accessible; entry summarizes events dated 2008-05-31',
    retrieved_at: '2026-10-26',
    source_level: 'C_retrospective_fan_archive_summary_not_independently_corroborated',
    observed_via: 'The indexed entry lists a 2008-05-31 Team K 4th Stage first performance and summarizes three member-specific points: Umeda Ayaka returned to the stage after about a year and a half; Asuka Kuramochi and Risa Naruse had their first Team K stage appearances. Direct page retrieval returned HTTP 403 during this batch; the page is a later retrospective, not a contemporaneous report, and the individual details await independent corroboration.',
    content_sensitivity: 'public_member_activity_summary; no private motive or medical detail inferred',
    claims: ['AKB15-C334'],
  },
];

const claims = [
  {
    id: 'AKB15-C333',
    claim: 'AKB48官方Stage archive記載Team K 4th Stage「最終ベルが鳴る」公演期為2008-05-31至2009-04-04，並列16位錄音成員。該頁沒有指出首日具名演出者或每一場出席名單。',
    source_ids: ['AKB15-S343'],
    event_date: '2008-05-31/2009-04-04',
    known_since: null,
    date_precision: 'Official retrospective stage archive gives the performance-period endpoints; original archive publication date unknown.',
    verification_status: 'verified_official_stage_period_and_recording_cast; recording cast is not a first-day lineup',
    scope: '只支持公演期與錄音名單；不以錄音成員名單建立2008某日的個人出席切片。',
  },
  {
    id: 'AKB15-C334',
    claim: 'AKB48＠メモリスト日別回顧把2008-05-31列為Team K 4th Stage初日，並記載梅田彩佳約一年半後回到舞台、倉持明日香與成瀬理沙首次登上Team K舞台。該頁本輪直取403；細節只見索引摘要，尚待獨立來源交叉核對。',
    source_ids: ['AKB15-S344'],
    event_date: eventDate,
    known_since: null,
    date_precision: 'A later date-index retrospective refers to 2008-05-31; publication timestamp and contemporaneous knowledge date unknown.',
    verification_status: 'single_retrospective_indexed_summary; individual details pending independent corroboration',
    scope: '可作分開標示的研究候選；現階段不計入三人的已核2008年度topic或有效在籍切片。',
  },
];

const groupEvent = {
  id: eventId,
  generation: null,
  member_ids: subjects.map((row) => row.memberId),
  member_names_ja: subjects.map((row) => row.name),
  event_date: eventDate,
  known_since: null,
  kind: 'team_k_fourth_original_stage_opening',
  source_ids: sourceIds,
  claim_ids: claimIds,
  verification_status: 'official_archive_confirms_stage_period; retrospective indexed account supplies opening-day and three named-member details pending corroboration',
  actual_attendance: 'not_claimed_for_player; no access, ticket, or individual audience story established',
  scope_note: '「最終ベルが鳴る」公演期間由官方Stage archive支持；首日與三項成員細節來自較後期日別回顧索引，完整頁本輪403。官方16人錄音名單不作首日名單。梅田彩佳、倉持明日香、成瀬理沙各留一筆未計數候選；未驗玩家入場或劇場票務。',
  playability: 'research_only_not_runtime_verified',
};

const memberEvents = subjects.map((person) => ({
  id: `akb15-member-2008-k4-opening-${person.memberId.split(':')[1]}`,
  generation: Number(person.cohort.match(/^(\d+)期$/)?.[1]),
  cohort: person.cohort,
  member_id: person.memberId,
  member_name_ja: person.name,
  event_date: eventDate,
  announcement_date: null,
  known_since: null,
  kind: person.kind,
  topic_group: '2008-team-k-fourth-stage-opening',
  related_event_id: eventId,
  related_event_ids: [eventId],
  source_ids: sourceIds,
  claim_ids: claimIds,
  verification_status: 'single_retrospective_indexed_summary; individual first-day detail pending independent corroboration',
  content_sensitivity: 'public_activity_candidate; no invented member-to-player contact, private motive, or personal emotion',
  member_year_counted: false,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; candidate is not a verified individual appearance slice',
  date_precision: 'event date is given by official stage archive period; individual first-day detail is from an indexed retrospective whose publication timestamp is unknown',
  scope_note: 'Retain as one candidate shared topic only after individual appearance is corroborated. Do not infer continuous membership, formal accession, exact return reason, ticket outcome, or player attendance from this record.',
}));

const people = read(chronologyPath);
for (const person of subjects) {
  if (!people.some((row) => row.id === person.memberId && row.name_ja === person.name && row.cohort === person.cohort)) {
    throw new Error(`staged identity mismatch for ${person.name}`);
  }
}

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H37',
  subject: '2008 Team K 4th Stage「最終ベルが鳴る」opening and named-member candidate details',
  year_range: '2008',
  claim_ids: claimIds,
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '官方Stage archive確認Team K 4th Stage公演期2008-05-31至2009-04-04與16名錄音成員，但不等於某日出演名單。2008-05-31初日及梅田彩佳復歸、倉持明日香／成瀬理沙首次Team K舞台目前只來自直取403的後期日別回顧索引；三名成員各保留未計數topic候選，不加入已核人年或連續在籍切片。需找到可讀原頁或獨立來源後才提升驗證。沒有票務、玩家入場或runtime分支驗收。',
}]);
const counts = {
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'complete').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
matrix.counts = counts;

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), [groupEvent]));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberEvents));
write(matrixPath, matrix);
console.log(JSON.stringify({ sources: sourceIds, claims: claimIds, group_event: eventId, member_candidates: memberEvents.map((row) => ({ name: row.member_name_ja, cohort: row.cohort, counted: row.member_year_counted })), matrix: counts }, null, 2));
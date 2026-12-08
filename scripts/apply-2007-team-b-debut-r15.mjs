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
const sourceId = 'AKB15-S325';
const archiveSourceId = 'AKB15-S326';
const witnessSourceId = 'AKB15-S327';
const retrospectiveSourceId = 'AKB15-S328';
const claimId = 'AKB15-C315';
const archiveClaimId = 'AKB15-C316';
const witnessClaimId = 'AKB15-C317';
const retrospectiveClaimId = 'AKB15-C318';
const eventId = 'akb-2007-team-b-first-stage-opening-day';
const eventDate = '2007-04-08';
const roster = [
  '井上奈瑠', '浦野一美', '多田愛佳', '柏木由紀', '片山陽加', '菊地彩香', '早乙女美樹', '田名部生来',
  '仲川遥香', '仲谷明香', '野口玲菜', '平嶋夏海', '松岡由紀', '米沢瑠美', '渡邊志穂', '渡辺麻友',
];

const sources = [
  {
    id: sourceId,
    title: 'AKB48 Official Blog：AKB48 48人體制與Team B舞台出道',
    url: 'https://ameblo.jp/akihabara48/entry-10030234305.html',
    published_at: eventDate,
    publication_date_status: 'official page JSON-LD datePublished 2007-04-08T17:28:17+09:00; post is later than the reported stage opening',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_group_announcement',
    observed_via: 'Read the AKB48 Official Blog post and its JSON-LD. It says the 48-member goal was reached, each of the three teams had 16 members, and the same day was Team B’s stage debut; it describes regular schedules from mid-month onward as a plan, not a completed attendance or ticketing record.',
    content_sensitivity: 'public_group_history',
    claims: [claimId],
  },
  {
    id: archiveSourceId,
    title: 'AKB48公式：Team B 1st Stage「青春ガールズ」公演期間與收錄成員',
    url: 'https://www.akb48.co.jp/studio_recordings_collection/b1/index.php',
    published_at: null,
    publication_date_status: 'living official archive; it states the stage period and 2013-01-01 recording-release date, but no original page publication date',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_stage_archive_period_and_recording_cast',
    observed_via: 'Opened the official AKB48 archive page. It lists the Team B 1st Stage period as 2007-04-08 through 2007-10-02, a 16-person recording cast, and the songs. Recording-cast credit alone is not a lineup for every performance.',
    content_sensitivity: 'public_performance_metadata',
    claims: [archiveClaimId],
  },
  {
    id: witnessSourceId,
    title: 'AKB48＠メモリスト：チームＢファースト公演ゲネプロ（4/8、チームＢ公演）',
    url: 'https://akb48.blog.fc2.com/blog-entry-487.html',
    published_at: eventDate,
    publication_date_status: 'page displays 2007-04-08 17:23; contemporaneous first-person report, not a complete audience survey or official ticketing policy',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporaneous_firsthand_fan_performance_report',
    observed_via: 'Read the dated eyewitness report. The author labels the occasion a Team B first-stage public rehearsal, records one ticket-draw experience and a 13:02 opening, and names performers across the setlist and MC. It is one observer’s account; it cannot establish general access, all audience reactions, or a player’s presence.',
    content_sensitivity: 'public_performance_report; paraphrase only; individual observation not generalized',
    claims: [witnessClaimId],
  },
  {
    id: retrospectiveSourceId,
    title: 'AKB48 Official Blog：チームB千秋楽（2010年回顧）',
    url: 'https://ameblo.jp/akihabara48/entry-10511524462.html',
    published_at: '2010-04-18',
    publication_date_status: 'official page JSON-LD datePublished 2010-04-18T13:00:00+09:00; retrospective knowledge date, not 2007 contemporaneous reception data',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_retrospective_with_author_attributed_fan_reception',
    observed_via: 'Read the AKB48 Official Blog retrospective. Its author recalls Team B’s 2007-04-08 debut, says the theater was already full daily, attributes critical descriptions such as “different from before” and “like a school play” to some fans, and later frames the team through the author’s own “miracle Team B” interpretation. This is an attributed retrospective, not a representative fan survey.',
    content_sensitivity: 'public_official_retrospective; fan opinions attributed to the author and not generalized',
    claims: [retrospectiveClaimId],
  },
];

const claims = [
  {
    id: claimId,
    claim: 'AKB48 Official Blogの記事は2007-04-08 17:28:17 JSTに公開され、同日をTeam Bのステージデビューとして記し、48人到達・各チーム16人と説明した。4月中旬以降の定期スケジュールと劇場休演日の減少は今後の予定として記され、実施結果や各公演の出演を示すものではない。',
    source_ids: [sourceId],
    event_date: eventDate,
    known_since: eventDate,
    date_precision: 'Official blog JSON-LD publication timestamp is 2007-04-08 17:28:17 JST; it describes the same-day debut after the separately reported 13:02 opening.',
    verification_status: 'verified_contemporaneous_official_group_announcement; later schedule is prospective',
    scope: 'The official post supports a 48-member/three-team snapshot and Team B debut on this date. The planned regular schedule from mid-month and fewer theater off-days are forecasts, not proof of fulfilment. It does not name the exact opening lineup, establish individual attendance, or establish who among overseas or local players heard the news.',
  },
  {
    id: archiveClaimId,
    claim: 'AKB48官方公演檔案把Team B 1st Stage「青春ガールズ」期間列為2007-04-08至2007-10-02，並列16位收錄成員；這是該公演期間及錄音名單，不單獨證明首日逐人出演。',
    source_ids: [archiveSourceId],
    event_date: '2007-04-08/2007-10-02',
    known_since: null,
    date_precision: 'Official archive states the stage period; archive page publication date is unknown.',
    verification_status: 'verified_official_archive_stage_period_and_recording_cast; exact day-by-day attendance not implied',
    scope: 'The 16 recording-cast names are cross-checked against a contemporaneous eyewitness report for the opening-day occasion. The archive alone is not a roster-history record and does not establish formal accession or complete active intervals.',
  },
  {
    id: witnessClaimId,
    claim: 'AKB48＠メモリストの2007-04-08現場報告は、Team B first-stageゲネプロを観覧した一人の体験として、抽選開始・13:02の開演及び舞台上の16名を記録する。これは同日の公開舞台での名指し出演を裏付けるが、一般の申込条件、全観客の感想、全メンバーの全公演出席又はプレイヤーの参加を証明しない。',
    source_ids: [witnessSourceId, archiveSourceId],
    event_date: eventDate,
    known_since: eventDate,
    date_precision: 'Witness report is dated 2007-04-08 17:23; it retrospectively describes the 13:02 opening and the author’s own draw/seat experience.',
    verification_status: 'verified_single_contemporaneous_firsthand_report_of_named_public_stage_presence; access rules and population response unknown',
    scope: 'The report is one fan’s dated account. Use as a documented viewpoint, not a statement about what all fans felt or what every ticket applicant experienced. The public stage performance is historically fixed; player attendance is a separate fictional possibility.',
  },
  {
    id: retrospectiveClaimId,
    claim: 'AKB48 Official Blog於2010-04-18回顧Team B千秋楽時，作者回述Team B（三期生）於2007-04-08出道，並說當時已有部分粉絲批評其表現「與以往不同」或像學藝會；作者在回顧中以「奇跡のチームB」理解其後發展。這些是作者在2010年的回憶與對部分粉絲評價的轉述，不是2007年即時民意調查，也不能代表所有粉絲。',
    source_ids: [retrospectiveSourceId],
    event_date: '2010-04-18',
    known_since: '2010-04-18',
    date_precision: 'Official retrospective published 2010-04-18 13:00 JST; the timing of the recalled fan criticism is not independently dated.',
    verification_status: 'verified_official_2010_retrospective; attributed audience opinions and retrospective framing, not population-level facts',
    scope: 'A later article can create a delayed-memory encounter for a player in 2010 or later. Do not place the quoted fan judgements into 2007 player knowledge without a dated source; do not imply every Team B member or fan shared the author’s framing.',
  },
];

const people = [
  ...read(chronologyPath),
  ...read(`${dataDir}/member-discoveries.json`),
];
const byName = new Map();
for (const person of people) byName.set(person.name_ja, [...(byName.get(person.name_ja) ?? []), person]);
const eventPeople = roster.map((name) => {
  const matches = byName.get(name) ?? [];
  if (matches.length !== 1) throw new Error(`${name}: expected exactly one staged/discovered identity row, found ${matches.length}`);
  const person = matches[0];
  const generation = Number(person.cohort?.match(/^([0-9]+)期$/)?.[1]);
  if (!Number.isInteger(generation) || generation < 1 || generation > 22) throw new Error(`${name}: cohort remains unresolved`);
  return { person, generation };
});

const presenceInterval = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: eventDate,
  interval_type: 'date-specific public stage presence from one contemporaneous named eyewitness report; this confirms member activity on 2007-04-08 only and does not establish formal accession, opening-lineup completeness, or a continuous interval',
  source_ids: [sourceId, archiveSourceId, witnessSourceId],
  verification_status: 'verified_contemporary_named_member_event_presence; full membership interval unresolved unless independently established elsewhere',
};

function addPresence(person) {
  const oldIntervals = person.membership_intervals_verified ?? [];
  const sameDay = oldIntervals.filter((row) => row.activity_presence_at === eventDate);
  const mergedInterval = {
    ...presenceInterval,
    source_ids: [...new Set([...presenceInterval.source_ids, ...sameDay.flatMap((row) => row.source_ids ?? [])])],
  };
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), ...presenceInterval.source_ids])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2007])].sort((a, b) => a - b),
    membership_intervals_verified: [...oldIntervals.filter((row) => row.activity_presence_at !== eventDate), mergedInterval],
    verification_status: `${String(person.verification_status ?? 'staged_identity_requires_interval_review').replaceAll('; contemporaneous named eyewitness report verifies 2007-04-08 stage presence only; formal accession and continuous interval remain unknown', '')}; contemporaneous named eyewitness report verifies 2007-04-08 stage presence only; formal accession and continuous interval remain unknown`,
  };
}

const nameSet = new Set(roster);
const updatedStaged = read(chronologyPath).map((person) => nameSet.has(person.name_ja) ? addPresence(person) : person);
const updatedDiscoveries = read(`${dataDir}/member-discoveries.json`).map((person) => nameSet.has(person.name_ja) ? addPresence(person) : person);

const event = {
  id: eventId,
  generation: null,
  member_ids: eventPeople.map(({ person }) => person.id),
  member_names_ja: roster,
  event_date: eventDate,
  known_since: eventDate,
  kind: 'team_b_first_stage_and_48_member_snapshot',
  source_ids: [sourceId, archiveSourceId, witnessSourceId],
  claim_ids: [claimId, archiveClaimId, witnessClaimId],
  verification_status: 'official_same_day_team_debut_and_48_member_snapshot; one contemporaneous fan report names 16 performers at the public stage; prospective schedule separated from completed events',
  actual_attendance: 'A single contemporaneous report names the stage participants and records one observer’s arrival/draw experience; no player presence or general audience response is assumed.',
  scope_note: 'Official blog states 48 members and 16 per team and calls 2007-04-08 Team B’s stage debut. Official archive gives the stage period and recording cast. A contemporaneous report, labelled a public rehearsal, supplies named event-day presence for these 16 people. The forecast regular schedule after mid-month is not treated as completed. No formal accession day or continuous membership interval is inferred from this one event.',
  playability: 'research_only_not_runtime_verified',
};
const retrospectiveEvent = {
  id: 'akb-2010-team-b-retrospective-and-fan-perceptions',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2010-04-18',
  known_since: '2010-04-18',
  kind: 'team_b_official_retrospective_and_attributed_fan_evaluations',
  source_ids: [retrospectiveSourceId],
  claim_ids: [retrospectiveClaimId],
  verification_status: 'verified_official_retrospective; 2007 debut recall and attributed partial fan criticism remain distinct from 2010 publication date',
  actual_attendance: 'not_applicable_retrospective; no individual attendance inferred',
  scope_note: 'This source supports what the official author recalled and how that author framed Team B in April 2010. It does not establish how widespread the reported criticism was or what every fan thought in 2007.',
  playability: 'research_only_not_runtime_verified',
};

const memberDetails = eventPeople.map(({ person, generation }) => ({
  id: `akb15-member-team-b-opening-${person.id.split(':')[1]}`,
  generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: eventDate,
  known_since: eventDate,
  kind: 'contemporaneous_team_b_first_stage_participation',
  topic_group: 'team_b_first_stage_opening_2007-04-08',
  related_event_id: eventId,
  source_ids: [sourceId, archiveSourceId, witnessSourceId],
  claim_ids: [claimId, archiveClaimId, witnessClaimId],
  verification_status: 'verified_contemporary_named_public_stage_presence_on_2007-04-08; no formal accession or continuous interval inferred',
  content_sensitivity: 'public_performance_metadata; contemporaneous fan account paraphrased, not generalized',
  member_year_counted: true,
  research_target_tier: person.research_priority_groups?.includes('historical_kami8')
    ? 'historical_kami8_priority_8_topics'
    : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_minimum_2_topics',
  playability: 'research_only; no runtime choice, ticket rule, or player attendance implemented',
  date_precision: 'one dated event-presence slice only; no exact membership start/end date inferred',
  scope_note: 'This row counts one shared Team B opening-stage topic for a source-named 2007 member-year. Official and contemporaneous sources support the public event and name; this does not establish formal accession, continuous status, an individual response, later schedules, or player attendance.',
}));

write(`${dataDir}/sources.json`, upsert(read(`${dataDir}/sources.json`), sources));
write(`${dataDir}/claims.json`, upsert(read(`${dataDir}/claims.json`), claims));
write(`${dataDir}/events.json`, upsert(read(`${dataDir}/events.json`), [event, retrospectiveEvent]));
write(`${dataDir}/member-events.json`, upsert(read(`${dataDir}/member-events.json`), memberDetails));
write(chronologyPath, updatedStaged);
write(`${dataDir}/member-discoveries.json`, updatedDiscoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H30',
  subject: '2007 Team B first-stage debut, 48-member snapshot, and event-day audience access',
  year_range: '2007',
  claim_ids: [claimId, archiveClaimId, witnessClaimId, retrospectiveClaimId],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '同日AKB官方Blog核48人體制、每隊16人及Team B舞台出道；官方錄音頁核公演期間與16人收錄名單；同期一名觀覽者報告核當日公演與16名舞台參與者。只為這16名建立2007-04-08單日活動存在切片，不推正式加入日或完整在籍區間。2010官方回顧只作當年首次可知的後見記憶，所轉述的部分粉絲評價不代表全體。未把17:28公布的後續排期當成已完成場次；玩家當日接觸、抽票資格、工作／地域差異及延後回響均仍待runtime實玩驗收。',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  sources: sources.map((row) => row.id),
  claims: claims.map((row) => row.id),
  events: [event.id, retrospectiveEvent.id],
  named_stage_participants: memberDetails.length,
  member_year_candidates: memberDetails.map(({ member_name_ja, generation, research_target_tier }) => ({ member_name_ja, generation, research_target_tier })),
  acceptance: acceptance.id,
}, null, 2));

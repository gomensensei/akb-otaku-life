import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const sourceIds = Array.from({ length: 4 }, (_, index) => `AKB15-S${1021 + index}`);
const claimIds = Array.from({ length: 4 }, (_, index) => `AKB15-C${1027 + index}`);
const eventId = 'akb-2014-37th-election-final-results-2014-06-07';
const resultEvent = events.find((row) => row.id === eventId);
const memberRowIds = ['akb15-member-h196-watanabe-2014-election-title', 'akb15-member-h196-sashihara-2014-runner-up'];
if (sources.some((row) => sourceIds.includes(row.id)) || claims.some((row) => claimIds.includes(row.id)) ||
    memberEvents.some((row) => memberRowIds.includes(row.id)) || matrix.rows.some((row) => row.id === 'H196') ||
    matrix.counts.rows !== 196 || matrix.counts.checks !== 195 || !resultEvent ||
    !resultEvent.related_event_ids.includes('akb-2014-37th-election-voting-window-2014-05-20') ||
    !events.some((row) => row.id === 'akb-2013-senbatsu-election-final-results-and-center-transition')) {
  throw new Error('H196 apply guard failed: duplicate rows, missing H195 baseline, or changed election prerequisites.');
}

sources.push(
  {
    id: sourceIds[0], title: 'AKB48官方：2014年第6回37th單曲選抜総選挙開票結果（1–80位）',
    url: 'https://www.akb48.co.jp/news/detail.php?id=16439', published_at: '2014-06-07',
    publication_date_status: 'Official result page directly opened and dated 2014-06-07.', retrieved_at: '2026-10-29',
    source_level: 'A_official_final_results_and_group_affiliations',
    observed_via: 'The official result page lists all five rank bands and places 1–80 with group/team labels and votes. It lists Watanabe Mayu first (159,854), Sashihara Rino second (141,954), and Kashiwagi Yuki third (104,364). These are ballot totals, not unique fan counts. This source does not prove that a player watched or voted.',
    content_sensitivity: 'public election results and member affiliations', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  },
  {
    id: sourceIds[1], title: 'ORICON 2014-06-07同期報道：渡辺麻友第六次參選首次奪冠',
    url: 'https://www.oricon.co.jp/news/2038346/full/', published_at: '2014-06-07T17:58:00+09:00',
    publication_date_status: 'Contemporaneous article directly opened and timestamped 2014-06-07 17:58 JST.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_full_ranking_and_result_context',
    observed_via: 'ORICON reports Watanabe won first place after six election challenges and Sashihara placed second after being the previous-year winner. The article also notes the 65–80 Up-and-coming Girls band was newly added. These are attributed contemporary report details; no universal fan reaction is inferred.',
    content_sensitivity: 'public rank results and contemporary commentary', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1]],
  },
  {
    id: sourceIds[2], title: 'Billboard Japan 2014-06-07報道：渡辺麻友得獎發言摘要',
    url: 'https://www.billboard-japan.com/d_news/detail/20432/2', published_at: '2014-06-07T20:47:00+09:00',
    publication_date_status: 'Contemporaneous Billboard Japan page directly opened and timestamped 2014-06-07 20:47 JST.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_attributed_public_speech_summary',
    observed_via: 'Billboard Japan describes the winner speech as reflecting on senior members Watanabe had followed and hoping to become a member whom juniors would want to follow while looking toward AKB48’s future. This stores a short paraphrase of public stage remarks, not a private message or an exact transcript.',
    content_sensitivity: 'public on-stage statement; no private motive inferred', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[2]],
  },
  {
    id: sourceIds[3], title: '日刊スポーツ 2014-06-07同期報道：總投票數',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140607-1313436.html', published_at: '2014-06-07T23:37:00+09:00',
    publication_date_status: 'Contemporaneous Nikkansports article directly opened and timestamped 2014-06-07 23:37 JST.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_total_ballots_report',
    observed_via: 'Nikkansports reports 2,689,427 total votes and describes the figure as a record at that time. The report’s total counts ballots, not distinct people, and does not identify a player contribution or election effect.',
    content_sensitivity: 'public aggregate ballot total', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[3]],
  },
);

claims.push(
  {
    id: claimIds[0],
    claim: 'AKB48官方2014-06-07開票結果列渡辺麻友第1位159,854票、指原莉乃第2位141,954票、柏木由紀第3位104,364票；官方表格涵蓋五個名次區間共80位。票數是選舉票，不等於獨立粉絲人數或玩家個人影響。',
    source_ids: [sourceIds[0]], event_date: '2014-06-07', known_since: '2014-06-07', date_precision: 'Official result notice dated the event day.',
    verification_status: 'official_full_result_page_directly_opened; vote totals are ballot counts; viewer and personal ballot unknown',
    claim_type: '2014_SIXTH_ELECTION_TOP_RESULTS_AND_EIGHTY_RANKED_PLACES', module: 'PUBLIC_ELECTION_RESULTS_AND_FAN_MEMORY',
    sensitivity: 'public election rank and votes; no voter identity', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep rank groups and ballot totals separate from distinct voters, group membership-year completeness, or player action.',
  },
  {
    id: claimIds[1],
    claim: 'ORICON同期報道稱渡辺麻友經第六次參選首次獲第1位，前一屆冠軍指原莉乃本屆列第2位。這是賽果前後對照，不代表玩家或粉絲群體有一致反應。',
    source_ids: [sourceIds[1], sourceIds[0]], event_date: '2014-06-07', known_since: '2014-06-07T17:58:00+09:00', date_precision: 'ORICON article timestamped 17:58 JST; official final result dated the same day.',
    verification_status: 'official_rank_and_contemporaneous_media_context; individual and collective fan reaction unknown',
    claim_type: '2014_WATANABE_FIRST_ELECTION_TITLE_AND_SASHIHARA_RUNNER_UP', module: 'GENERATIONAL_HANDOFF_AND_PUBLIC_RESULT',
    sensitivity: 'public competition result and media description', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not turn the changed rank into a universal supporter emotion or a private relationship with the player.',
  },
  {
    id: claimIds[2],
    claim: 'Billboard Japan同期報道摘要渡辺麻友在冠軍發言中回望曾追隨的前輩，並表達希望成為後輩願意追隨、面向AKB48未來的成員。這是公開舞台發言摘要，不是對玩家的私訊或逐字稿。',
    source_ids: [sourceIds[2]], event_date: '2014-06-07', known_since: '2014-06-07T20:47:00+09:00', date_precision: 'Contemporaneous report timestamped 20:47 JST.',
    verification_status: 'public_speech_paraphrase_attributed_to_contemporaneous_report; no private response inferred',
    claim_type: '2014_WATANABE_WINNER_SPEECH_PUBLIC_FUTURE_ORIENTATION', module: 'PUBLIC_MEMBER_WORK_AND_FAN_MEMORY',
    sensitivity: 'public stage statement paraphrase', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Paraphrase only; do not script audience-wide reception, private motives, or direct member/player interaction.',
  },
  {
    id: claimIds[3],
    claim: '日刊スポーツ於2014-06-07報道本屆總投票數為2,689,427，並稱當時創新高。該數字代表累計投票，不是獨立投票者、粉絲人口或任何一名玩家可造成的結果。',
    source_ids: [sourceIds[3]], event_date: '2014-06-07', known_since: '2014-06-07T23:37:00+09:00', date_precision: 'Contemporaneous result article timestamped 23:37 JST.',
    verification_status: 'contemporaneous_reported_ballot_total; source-specific record characterization; unique-voter count unknown',
    claim_type: '2014_SIXTH_ELECTION_REPORTED_TOTAL_BALLOTS', module: 'BALLOT_SCALE_AND_NON_ATTRIBUTABLE_OUTCOME',
    sensitivity: 'public aggregate result; no personal data', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not substitute ballots for people or use aggregate votes as proof of player influence.',
  },
);

const resultRow = events.find((row) => row.id === eventId);
resultRow.source_ids = [...new Set([...(resultRow.source_ids ?? []), ...sourceIds])];
resultRow.claim_ids = [...new Set([...(resultRow.claim_ids ?? []), ...claimIds])];
resultRow.scope_note = 'The group result includes the official 1–80 record and the attributed winner transition/speech context. member_ids/member_names_ja remain limited to the three previously verified AKB48 member rows; this list is not the full election cast or a complete membership roster. Group and sister-team results are not converted into player attendance or member-year completeness.';
resultRow.actual_attendance = 'Official result records Watanabe Mayu first, Sashihara Rino second and Kashiwagi Yuki third, within an 80-place result. ORICON describes Watanabe as first-time winner after six contests and Sashihara as the previous-year champion; total ballots are 2,689,427 according to Nikkansports. None of these records establishes player voting or viewing.';

memberEvents.push(
  {
    id: memberRowIds[0], generation: 3, cohort: '3期', member_id: 'akb-candidate:g3-watanabe-mayu', member_name_ja: '渡辺麻友',
    event_date: '2014-06-07', announcement_date: '2014-06-07', known_since: '2014-06-07',
    kind: '2014_sixth_election_first_place_and_winner_speech', topic_group: '2014_sixth_election_watanabe_first_title_and_public_speech',
    related_event_id: eventId, related_event_ids: [eventId, 'akb-2014-37th-election-voting-window-2014-05-20'],
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]], claim_ids: [claimIds[0], claimIds[1], claimIds[2]],
    verification_status: 'official_first_place_and_contemporaneous_first_title_and_public_speech_reports; identity_remains_provisional_member_candidate',
    content_sensitivity: 'public election result and speech paraphrase; no private motive or fan response inferred',
    member_year_counted: false, member_year_count_reason: 'This identity remains an exploratory generation-3 candidate rather than a canonical member-year row in the current chronology. Preserve the dated public event but do not add a verified member-year until the identity/interval table is reconciled.',
    research_target_tier: 'historical_kami8_priority_8_topics',
    participation_role: 'Official result lists her first; ORICON reports the first election title after six challenges and Billboard Japan summarizes her public winner speech.',
    playability: 'research_only; no player vote, broadcast access, private member response, or runtime choice is implemented',
    date_precision: 'Official result and contemporaneous media articles identify the public event on June 7, 2014.',
    scope_note: 'The member identity remains provisional in the cohort index. Result and speech are public; do not attribute the outcome to a player or invent a direct acknowledgement.',
  },
  {
    id: memberRowIds[1], generation: 5, cohort: '5期', member_id: 'akb-person:5c726a530349', member_name_ja: '指原莉乃',
    event_date: '2014-06-07', announcement_date: '2014-06-07', known_since: '2014-06-07',
    kind: '2014_sixth_election_second_place_after_2013_first', topic_group: '2014_sixth_election_sashihara_runner_up_transition',
    related_event_id: eventId, related_event_ids: [eventId, 'akb-2013-senbatsu-election-final-results-and-center-transition'],
    source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0], claimIds[1]],
    verification_status: 'official_second_place_and_contemporaneous_previous_year_champion_context',
    content_sensitivity: 'public election result only; no private motive or supporter reaction inferred',
    member_year_counted: false, member_year_count_reason: 'The official 2014 result lists Sashihara as HKT48 Team H. This is a related 48 Group public event, not a verified AKB48 member-year for 2014.',
    research_target_tier: 'generation_1_to_7_5_topics',
    participation_role: 'The official result lists second place; ORICON identifies her as the previous-year first-place member.',
    playability: 'research_only; no player vote, broadcast access, private member response, or runtime choice is implemented',
    date_precision: 'Official result and contemporaneous ORICON report identify June 7, 2014.',
    scope_note: 'Preserve her 2014 HKT48 Team H affiliation and second-place result; do not count this event as an AKB48 in-membership year.',
  },
);

matrix.rows.push({
  id: 'H196', subject: '2014年第6回選抜総選挙：渡辺麻友首位、指原莉乃交棒與得獎發言', year_range: '2014', claim_ids: claimIds,
  claim_source: `${pack}/claims.json`,
  research_status: 'Official full results confirm Watanabe Mayu first (159,854 votes), Sashihara Rino second (141,954) and 80 ranked places. ORICON describes Watanabe as a first-time winner after six election challenges and Sashihara as the prior-year champion. Billboard Japan summarizes Watanabe’s public speech. Nikkansports reports 2,689,427 total ballots as a record at that time; distinct voter count is unknown. Two dated member topics are stored, but Watanabe remains a provisional identity and Sashihara is HKT48 in 2014, so neither adds an AKB48 member-year.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the official first/second/third ranks and vote totals separate from unique voters. Attribute the first-time-after-six-attempts phrasing and speech summary to the contemporaneous media sources. Do not infer player access, individual fan reactions, a player effect, or direct member acknowledgement. Keep Watanabe’s provisional candidate identity uncounted and Sashihara’s 2014 HKT48 result out of AKB48 member-year totals. No runtime, save/replay or playthrough is established.',
  evidence: [
    ...sourceIds.map((id) => `${pack}/sources.json#${id}`),
    ...claimIds.map((id) => `${pack}/claims.json#${id}`),
    `${pack}/events.json#${eventId}`,
    ...memberRowIds.map((id) => `${pack}/member-events.json#${id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds four sources and claims, updates the existing result event, and stores two dated public member topics without adding member-years. Runtime and 0.11 freeze unchanged.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ added_sources: sourceIds, added_claims: claimIds, updated_event: eventId, member_rows: memberRowIds, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, null, 2));

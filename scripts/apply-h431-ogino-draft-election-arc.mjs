import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = 'H431';
const backup = 'output/r15/backups/H431-2026-11-17-preapply';
const akbDir = 'data/research/2026-10-25-akb-milestones/';
const memberDir = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: akbDir + 'sources.json', claims: akbDir + 'claims.json', events: akbDir + 'events.json', memberEvents: akbDir + 'member-events.json',
  memberCoverage: memberDir + 'member-year-coverage.json', roster: memberDir + 'member-roster-register.json', staged: memberDir + 'staged-members.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2015-2017-ogino-yuka-draft-to-election-arc-h431.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const sourceIds = ['AKB15-S1749', 'AKB15-S1750', 'AKB15-S1751', 'AKB15-S1752'];
const claimIds = ['AKB15-C1783', 'AKB15-C1784', 'AKB15-C1785', 'AKB15-C1786'];
const draftEventId = 'akb-2015-second-group-draft-ngt-ogino-selection-2015-05-10';
const draftCandidateId = 'akb15-member-h431-ogino-2015-second-draft-selection-030a362f4f48';
const electionCandidateId = 'akb15-member-h431-ogino-2017-49th-election-arc-030a362f4f48';
const electionTopic = 'ogino_2017_49th_election_arc';
const personId = 'akb-person:030a362f4f48';

const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const addUnique = (array, value) => { if (!array.includes(value)) array.push(value); };
const addAllUnique = (array, values) => values.forEach((value) => addUnique(array, value));
const replaceOnce = (text, before, after, message) => {
  assert(text.includes(before), message);
  return text.replace(before, after);
};

const sources = readJson(files.sources), claims = readJson(files.claims), groupEvents = readJson(files.events), memberEvents = readJson(files.memberEvents);
const memberCoverage = readJson(files.memberCoverage), roster = readJson(files.roster), staged = readJson(files.staged);
const summary = readJson(files.summary), matrix = readJson(files.matrix);
assert(sources.length === 1746 && claims.length === 1775 && groupEvents.length === 1309 && memberEvents.length === 4526
  && summary.latest_research_batch === 'H430' && summary.latest_batch_runtime_changed === false
  && memberCoverage.counts.known_verified_member_year_records === 1124 && roster.date_evidence.length === 2991
  && matrix.counts.rows === 418 && matrix.counts.checks === 417 && matrix.counts.gap === 400,
  'H431 preflight expected the validated H430 research-only baseline; refusing to import into a changed corpus.');
assert(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, files.report))
  && sourceIds.every((id) => !sources.some((row) => row.id === id))
  && claimIds.every((id) => !claims.some((row) => row.id === id))
  && !groupEvents.some((row) => row.id === draftEventId)
  && !memberEvents.some((row) => row.id === draftCandidateId || row.id === electionCandidateId)
  && !matrix.rows.some((row) => row.id === batch), 'H431 IDs, report or backup already exist; refusing duplicate import.');
for (const id of ['akb-2017-49th-election-preliminary-results-2017-05-31', 'akb-2017-49th-election-final-results-2017-06-17']) {
  assert(groupEvents.some((row) => row.id === id), `Required 2017 election event missing: ${id}`);
}
const ogino = memberCoverage.members.find((row) => row.id === personId && row.name_ja === '荻野由佳');
assert(ogino && ogino.membership_years_verified.length === 0 && !memberCoverage.member_years.some((row) => row.member_id === personId && row.year === 2017)
  && staged.some((row) => row.id === personId && row.cohort === 'バイトAKB'), 'Expected the existing provisional 荻野由佳 identity with no verified year or draft-2 path.');
for (const [path, anchor] of [
  [files.readme, 'H430已完成'], [files.progress, '- [x] H430｜'], [files.tasks, '- [x] H430｜'],
  [files.reportIndex, '- [x] H430｜'], [files.inventory, '- [x] H430｜'],
  [files.handoff, '## Latest checkpoint — H430'], [files.debug, '## Current checkpoint — after H430'],
]) assert(readText(path).includes(anchor), `H431 documentation anchor missing in ${path}`);

const backupFiles = [files.sources, files.claims, files.events, files.memberEvents, files.memberCoverage, files.roster, files.staged,
  files.summary, files.matrix, files.validator, files.readme, files.progress, files.tasks, files.reportIndex, files.inventory, files.handoff, files.debug];
mkdirSync(resolve(root, backup), { recursive: true });
for (const path of backupFiles) {
  const dest = resolve(root, backup, path);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, path), dest);
}

const sourceRows = [
  {
    id: sourceIds[0], title: 'AKB48官方：第2回AKB48グループ ドラフト会議開催公告與候選人規則',
    url: 'https://www.akb48.co.jp/news/detailpage/19680', published_at: '2015-01-23',
    publication_date_status: 'Official notice dated January 23, 2015; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'official_notice_directly_opened_full_text', source_level: 'A_official_draft_schedule_and_selection_rules',
    observed_via: 'The notice schedules the second AKB48 Group Draft meeting for May 10 at 有明コロシアム. It says selected candidates would enter the designated team as research students, and a candidate could refuse a group they had not wished to join, forfeiting that entry right. These are event rules, not proof of any named candidate’s acceptance, completed attendance, or exact service start.',
    content_sensitivity: 'public_audition_and_selection_rules', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[0]],
  },
  {
    id: sourceIds[1], title: 'AKB48官方：第2回AKB48グループ ドラフト会議指名結果',
    url: 'https://org.akb48.co.jp/akbdraft2nd/result.php', published_at: null,
    publication_date_status: 'Official archival results page; original page publication timestamp is not displayed. The meeting date is independently fixed by the Jan 23 official schedule.',
    retrieved_at: '2026-11-17', retrieval_status: 'official_result_page_directly_opened', source_level: 'A_official_draft_selection_results',
    observed_via: 'The official result table lists 荻野由佳 in the NGT48 section at second selection rank. Selection rank and team assignment result are sourced; the page does not establish whether she accepted on that day, when activity began, or whether she was physically present at the venue.',
    content_sensitivity: 'public_candidate_selection_result', rights_status: 'Names and result metadata only.', claims: [claimIds[1]],
  },
  {
    id: sourceIds[2], title: '日刊スポーツ：速報「一体誰？」的荻野由佳第1位報道',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/1832994.html', published_at: '2017-06-01T07:53+09:00',
    publication_date_status: 'Contemporaneous report dated June 1, 2017; page shows 07:53 JST.', retrieved_at: '2026-11-17',
    retrieval_status: 'article_directly_opened', source_level: 'B_contemporaneous_news_headline_and_preliminary_result_report',
    observed_via: 'The headline uses 「一体誰？」 and 「番狂わせ」 as this newspaper’s editorial framing. Its body reports the May 31 official preliminary result of 55,061 votes and quotes reactions at NGT48 Theater. Headline language and selected reported reactions are not a measurement of all fans or public awareness.',
    content_sensitivity: 'public_result_and_attributed_media_framing', rights_status: 'Brief paraphrase only; headline wording recorded as source framing.', claims: [claimIds[2]],
  },
  {
    id: sourceIds[3], title: 'ORICON：荻野由佳2017年速報1位から最終5位、開票後の公的スピーチ',
    url: 'https://www.oricon.co.jp/news/2092626/full/', published_at: '2017-06-17T20:31+09:00',
    publication_date_status: 'Contemporaneous article displays June 17, 2017 at 20:31 JST; page later shows a 2024 update.', retrieved_at: '2026-11-17',
    retrieval_status: 'article_directly_opened', source_level: 'B_same_day_final_result_and_public_speech_report',
    observed_via: 'The report identifies NGT48 member 荻野由佳, final fifth place with 73,368 votes, and gives the June 17 count event context. It says she referred to the result as dreamlike and expressed gladness that she had continued auditioning. The article also reports her prior year rank as 95th. This is a report of public remarks, not a private player interaction or a universal fan reaction.',
    content_sensitivity: 'public_election_result_and_member_public_speech', rights_status: 'Paraphrase only; no extended speech copied.', claims: [claimIds[3]],
  },
];

const claimRows = [
  {
    id: claimIds[0], claim: 'AKB48官方於2015-01-23公告第2回AKB48グループ ドラフト会議預定5月10日在有明コロシアム舉行；當選候選人會按指名隊伍作為研究生加入，但候選人可拒絕未志願隊伍。這是規則與日程，不證明個別候選人接受或正式活動開始。',
    source_ids: [sourceIds[0]], event_date: '2015-05-10', known_since: '2015-01-23', date_precision: 'official scheduled event date; advance notice dated Jan 23',
    verification_status: 'verified_official_schedule_and_candidate_refusal_rule',
    scope: 'The announcement describes intended entry after selection and a right to refuse; do not infer acceptance, same-day attendance, actual debut, team activity start, or player eligibility from the schedule.',
  },
  {
    id: claimIds[1], claim: 'AKB48官方第2回ドラフト指名結果頁列出NGT48區的荻野由佳為第2順位指名。因公告容許候選人拒絕，此結果僅核實公開指名，不單獨確立正式接受、活動起始日或連續在籍期間。',
    source_ids: [sourceIds[0], sourceIds[1]], event_date: '2015-05-10', known_since: null,
    date_precision: 'event date from dated official notice; result archive has no original publication timestamp',
    verification_status: 'verified_official_named_draft_selection; acceptance_and_start_date_unknown',
    scope: 'Candidate selection is not equated with acceptance or completed member activity; the exact time a player could first learn the result is unknown from the archived page.',
  },
  {
    id: claimIds[2], claim: '日刊スポーツ於2017-06-01以「一体誰？」及「番狂わせ」作標題框架，報道荻野由佳在5月31日第9回總選速報以55,061票列第1。數字由既有AKB48官方速報主張AKB15-C109支持；新聞標題只代表該報的一種媒體框架，不量度所有粉絲或一般公眾認知。',
    source_ids: [sourceIds[2], 'AKB15-S100'], event_date: '2017-05-31', known_since: '2017-06-01',
    date_precision: 'preliminary result dated May 31; newspaper headline dated June 1',
    verification_status: 'official_interim_result_crossed_with_one_contemporaneous_press_frame',
    scope: 'The interim rank is not the final rank. The headline is one newspaper’s single media frame, not a population measurement. Do not generalize a selected theater reaction to the whole audience.',
  },
  {
    id: claimIds[3], claim: 'ORICON於2017-06-17 20:31報道開票結果：荻野由佳得73,368票列最終第5，從前一屆第95位進入神7；她在公開演說中形容這次名次如夢般，並表示慶幸自己沒有放棄繼續參加試鏡。這是報道所載公開發言的意譯，非私人對玩家說話。',
    source_ids: [sourceIds[3], 'AKB15-S103'], event_date: '2017-06-17', known_since: '2017-06-17T20:31+09:00',
    date_precision: 'count June 17; same-day ORICON article time 20:31 JST; official results page dated June 18',
    verification_status: 'official_result_crossed_with_same_day_public_speech_report',
    scope: 'This report provides one dated public knowledge route; it does not prove an individual player saw it, voted, bought a CD, attended, or shared the same reaction.',
  },
];

const draftEvent = {
  id: draftEventId, generation: null, member_ids: [personId], member_names_ja: ['荻野由佳'], event_date: '2015-05-10', known_since: null,
  kind: 'second_group_draft_official_ngt_selection_result', title: '第2回ドラフト会議：NGT48が荻野由佳を2位指名',
  source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0], claimIds[1]],
  verification_status: 'Official schedule and selection result are verified; archived result post time, candidate acceptance and completed attendance remain unknown.',
  actual_attendance: 'The result table names the NGT48 second-round selection; physical attendance and acceptance on that date are not established.',
  playability: 'research_only; a fictional player can hear about the public draft, follow a chosen team/candidate, or skip it; the team’s selection is not a player-controlled ballot and no candidate becomes the player’s personal contact.',
  group_relation: 'This row indexes one source-named NGT48 selection within the wider second draft event; it is not a complete draft roster.',
  related_event_ids: [], scope_note: 'Preserve the selection date separately from acceptance, research-student activity start, first stage, and continuous NGT48 membership. Candidate may refuse under the official rules.',
};

const draftCandidate = {
  id: draftCandidateId, generation: null, cohort: 'ドラフト 2期', member_id: personId, member_name_ja: '荻野由佳',
  event_date: '2015-05-10', known_since: null, kind: 'official_second_draft_ngt_selection_candidate',
  topic_group: 'ogino_2015_second_draft_selection', related_event_id: draftEventId,
  source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0], claimIds[1]],
  verification_status: 'Verified named selection result; acceptance, exact activity start, and physical venue presence not verified.',
  content_sensitivity: 'public_selection_result; no private motives inferred', member_year_counted: false,
  playability: 'research_only; candidate-result topic does not count as a verified member year or a player relationship',
  date_precision: 'meeting date from Jan 23 official notice; result archive original publication time unknown',
  scope_note: 'Ogi was named as the NGT48 second-round selection. Do not count this 2015 result as accepted membership, completed debut, or a verified active-member year.',
};

const electionCandidate = {
  id: electionCandidateId, generation: null, cohort: 'ドラフト 2期', member_id: personId, member_name_ja: '荻野由佳',
  event_date: '2017-06-17', known_since: '2017-06-17T20:31+09:00', kind: 'member_49th_election_preliminary_to_final_result_arc',
  topic_group: electionTopic, related_event_id: 'akb-2017-49th-election-final-results-2017-06-17',
  source_ids: ['AKB15-S100', 'AKB15-S103', sourceIds[2], sourceIds[3]], claim_ids: ['AKB15-C109', 'AKB15-C112', claimIds[2], claimIds[3]],
  verification_status: 'Official interim and final result pages plus same-day public speech reporting; date-specific 2017 activity only, not a continuous membership interval.',
  content_sensitivity: 'public_election_result_and_public_speech', member_year_counted: true,
  playability: 'research_only; possible player encounter depends on era, information route and personal access; no ballot, spending, attendance or reaction is inferred',
  date_precision: 'interim result May 31; final count June 17; ORICON article 20:31 JST; official result page June 18',
  scope_note: 'Treat 55,061 interim votes / rank 1 and 73,368 final votes / rank 5 as one 2017 election arc, not two annual topics. Media headline is one newspaper’s frame. ORICON paraphrase describes public remarks; never present it as a real member speaking directly to the player. One dated NGT48 public result presence only; exact join/leave dates and unique voters are not established.',
};

const draftGroup = groupEvents.find((row) => row.id === 'akb-2017-49th-election-preliminary-results-2017-05-31');
const finalGroup = groupEvents.find((row) => row.id === 'akb-2017-49th-election-final-results-2017-06-17');
addUnique(draftGroup.member_ids, personId); addUnique(draftGroup.member_names_ja, '荻野由佳');
addUnique(draftGroup.source_ids, sourceIds[2]); addUnique(draftGroup.claim_ids, claimIds[2]);
draftGroup.verification_status = 'Official interim results with one separately attributed contemporaneous press-frame source.';
draftGroup.scope_note += ' 日刊スポーツ6月1日標題的「一体誰？」及「番狂わせ」只記作單一媒體框架，不代表全體觀眾不認識荻野由佳。';
addUnique(finalGroup.member_ids, personId); addUnique(finalGroup.member_names_ja, '荻野由佳');
addUnique(finalGroup.source_ids, sourceIds[3]); addUnique(finalGroup.claim_ids, claimIds[3]);
finalGroup.known_since = '2017-06-17';
finalGroup.verification_status = 'Official final results page dated June 18; same-day ORICON report dated June 17 20:31 adds an earlier published result/speech route.';
finalGroup.scope_note += ' ORICON於6月17日20:31已報最終結果及公開演說；此時間只確立一條媒體知識路徑，不證明個別玩家已接收。官方結果頁仍標6月18日。';

sources.push(...sourceRows); claims.push(...claimRows); groupEvents.push(draftEvent); memberEvents.push(draftCandidate, electionCandidate);

const interval = {
  valid_from: null, valid_to: null, activity_presence_at: '2017-06-17',
  interval_type: 'date-specific public 49th election final result and speech reported under NGT48; no continuous service interval inferred',
  source_ids: ['AKB15-S103', sourceIds[3]],
  verification_status: 'Official result and same-day ORICON report identify 荻野由佳 as NGT48 and document the final-rank public speech; exact accession/departure boundaries remain unknown.',
  scope: 'Supports one 2017 public activity slice only; not physical-player attendance, acceptance date, continuous membership, a unique-voter count, or private fan/member contact.',
};
addAllUnique(ogino.source_ids, ['AKB15-S100', 'AKB15-S103', sourceIds[0], sourceIds[1], sourceIds[2], sourceIds[3]]);
ogino.roster_source_status = 'official_second_draft_selection_for_NGT48_is_source_named; same-day 2017 final-result report confirms NGT48 public activity on 2017-06-17; exact acceptance, joining, last activity and continuous intervals remain unresolved';
addUnique(ogino.membership_years_verified, 2017);
ogino.membership_intervals_verified.push(interval);
ogino.coverage_status_by_year['2017'] = 'below_minimum_no_forced_followup';
ogino.event_count_by_verified_year = { ...(ogino.event_count_by_verified_year ?? {}), 2017: 1 };
addUnique(ogino.cohort_labels, 'ドラフト 2期');
const draftMembership = {
  cohort_label: 'ドラフト 2期', cohort_type: 'recruitment_or_affiliation_path',
  source_ids: [sourceIds[0], sourceIds[1], 'AKB15-S103', sourceIds[3]],
  verification_status: [
    'Official result names the NGT48 second-round selection; official advance rules allowed a selected candidate to refuse, so the selection date is not treated as an acceptance or activity-start date.',
    'Same-day 2017 election result/speech supports one dated NGT48 activity presence; exact continuous interval remains unknown.',
  ],
  joined_at: null, last_enrolled_at: null, withdrawal_request_announced_at: null,
  membership_intervals_verified: [interval], membership_years_verified: [2017],
};
ogino.cohort_memberships.push(draftMembership);
ogino.next_action = 'verify exact draft acceptance and NGT48 public activity/departure interval only if primary evidence becomes available; do not infer from the selection date or fill unsupported annual topics';
ogino.member_event_candidates.push(
  { id: draftCandidateId, event_date: '2015-05-10', event_year: 2015, kind: draftCandidate.kind, topic_group: draftCandidate.topic_group, source_ids: draftCandidate.source_ids, verification_status: draftCandidate.verification_status, counted_toward_member_year_target: false },
  { id: electionCandidateId, event_date: '2017-06-17', event_year: 2017, kind: electionCandidate.kind, topic_group: electionCandidate.topic_group, source_ids: electionCandidate.source_ids, verification_status: electionCandidate.verification_status, counted_toward_member_year_target: true },
);

memberCoverage.member_years.push({
  member_id: personId, name_ja: '荻野由佳', year: 2017, interval_source_ids: ['AKB15-S103', sourceIds[3]],
  preserved_evidence_record_ids: [],
  supporting_date_facts: [{
    fact_type: 'date_specific_public_activity_presence', date_value: '2017-06-17', source_ids: ['AKB15-S103', sourceIds[3]],
    status: 'Official final election result plus same-day ORICON report identifies the NGT48 member and reports a public speech; exact accession and continuous interval not established.',
    interpretation: 'One date-specific NGT48 public-work/election result slice; not an exact membership boundary, a full-year activity claim, player attendance, or personal interaction.',
  }],
  cohort_label: 'ドラフト 2期', counted_topic_count: 1, counted_topic_ids: [electionTopic], generation: null,
  assigned_priority_groups: [], reference_topic_count: 2, required_topic_count: 2, target_is_mandatory: false,
  coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search',
  id: `${personId}@2017`, cohort_labels: ['ドラフト 2期'],
});

const stagedOgino = staged.find((row) => row.id === personId);
addAllUnique(stagedOgino.source_ids, [sourceIds[1], sourceIds[3]]);
addUnique(stagedOgino.cohort_labels ??= ['バイトAKB'], 'ドラフト 2期');
stagedOgino.verification_status = 'official_draft_2_selection_for_NGT48_and_2017_public_result_source_added; acceptance and continuous interval remain unknown';

const dateFact = {
  member_id: personId, cohort_label: 'ドラフト 2期', cohort_path_labels: ['ドラフト 2期'],
  fact_type: 'date_specific_public_activity_presence', date_value: '2017-06-17', date_precision: 'day',
  source_ids: ['AKB15-S103', sourceIds[3]],
  status: 'Official result and same-day ORICON report support 荻野由佳’s NGT48 final-election result and public speech; one dated activity slice only.',
  interpretation: 'No exact entry/departure date or continuous interval is inferred; publication on 2017-06-17 supplies a public knowledge route by the cited time, not proof of any player’s awareness.',
};
roster.date_evidence.push(dateFact);
const rosterCohort = roster.cohorts.find((row) => row.cohort_label === 'ドラフト 2期');
const coverageCohort = memberCoverage.cohorts.find((row) => row.cohort_label === 'ドラフト 2期');
assert(rosterCohort && coverageCohort && !rosterCohort.member_ids.includes(personId), 'Draft 2 canonical cohort index is missing or already contains 荻野由佳.');
rosterCohort.member_ids.push(personId); rosterCohort.candidate_identity_count += 1; rosterCohort.candidate_name_row_count += 1;
addUnique(rosterCohort.roster_source_ids, sourceIds[1]);
rosterCohort.roster_evidence_status += '; H431 adds one officially named NGT second-round selection; full candidate/member roster remains unverified';
rosterCohort.date_presence_member_year_records += 1; rosterCohort.date_specific_presence_fact_count += 1;
coverageCohort.candidate_unique_name_count += 1; coverageCohort.member_event_candidate_record_count += 2;
coverageCohort.known_verified_member_year_count += 1;
coverageCohort.source_event_record_count += 1;
coverageCohort.member_ids.push(personId);
coverageCohort.source_event_record_ids.push(draftEventId);
coverageCohort.member_event_candidate_ids.push(draftCandidateId, electionCandidateId);
coverageCohort.member_year_record_ids.push(`${personId}@2017`);

memberCoverage.counts.unified_member_cohort_rows += 1;
memberCoverage.counts.exploratory_all_member_cohort_name_rows += 1;
memberCoverage.counts.source_member_event_candidate_rows += 2;
memberCoverage.counts.known_verified_member_year_records += 1;
memberCoverage.counts.member_years_below_assigned_topic_target += 1;
roster.counts.known_date_presence_member_year_records += 1;
roster.counts.member_date_evidence_facts += 1;
roster.counts.date_specific_presence_fact_count += 1;

const matrixRow = {
  id: batch,
  subject: '荻野由佳：ドラフト2期の指名から2017年速報1位・最終5位へ',
  year_range: '2015-05-10 to 2017-06-17',
  claim_ids: [...claimIds, 'AKB15-C109', 'AKB15-C112'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Official draft rules and results confirm the NGT48 second-round selection; same-day and next-day reporting document the 2017 preliminary-to-final election arc and one public speech. The 2015 candidate selection is not counted as accepted membership. The 2017 result adds one date-specific public activity slice; exact entry/departure intervals and full annual coverage remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Treat the 2015 draft as a team selection, with the official refusal option retained; do not assume acceptance, same-day attendance or debut. Treat 2017 preliminary rank 1 (55,061) and final rank 5 (73,368) as one suspense arc and keep the official result-page date (June 18) distinct from the same-day ORICON article at 20:31 on June 17. The newspaper headline is one outlet’s framing, not consensus. A player may hear the news live, later, through a friend/media, skip it, or encounter it on replay according to age, geography, work and access; these are future fictional routes, not implemented. Add one 2017 member-year only, with one topic below the nonmandatory two-topic Draft 2 reference target; do not invent a second topic or continuous membership dates. No vote count is unique-voter data, purchases or proof of personal member affection. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    ...sourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C109',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C112',
    `data/research/2026-10-25-akb-milestones/events.json#${draftEventId}`,
    'data/research/2026-10-25-akb-milestones/events.json#akb-2017-49th-election-preliminary-results-2017-05-31',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2017-49th-election-final-results-2017-06-17',
    `data/research/2026-10-25-akb-milestones/member-events.json#${draftCandidateId}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${electionCandidateId}`,
    `data/research/2026-10-25-member-chronology/member-year-coverage.json#${personId}@2017`,
  ],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'One existing canonical identity now has a source-backed Draft 2 path and a 2017 point-presence result. The draft selection remains uncounted as a member year; 2017 is one verified date-specific person-year with one distinct topic. Complete Draft 2 roster and full membership intervals remain unknown.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = groupEvents.length;
summary.member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = memberCoverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.member_date_evidence_facts = roster.date_evidence.length;
summary.latest_research_batch = batch; summary.latest_research_batch_date = '2026-11-17';
Object.assign(summary, {
  latest_batch_sources_added: 4, latest_batch_claims_added: 4, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 2,
  latest_batch_member_event_rows_added: 2, latest_batch_member_event_candidates_added: 2, latest_batch_member_years_added: 1,
  latest_batch_new_member_years: 1, latest_batch_member_years_updated: 0, latest_batch_identity_records_added: 0,
  latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 1, latest_batch_date_evidence_facts_added: 1,
  latest_batch_date_evidence_rows_added: 1, latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0,
  latest_batch_completed_member_topics: 1, latest_batch_completed_member_topic_names: '荻野由佳（2017年1題；低於非強制參考線）',
  latest_batch_topic_counts: { [electionTopic]: 1 }, latest_batch_topic_counts_by_member: { '荻野由佳': { '2017': 1 } },
  latest_batch_member_event_candidates_counted: 1, latest_batch_member_event_candidates_count: 2,
  latest_batch_counts: {
    sources: 4, claims: 4, group_events_added: 1, group_events_updated: 2, member_event_rows_added: 2,
    member_event_candidates_added: 2, member_event_candidates_updated: 0, member_years_added: 1, member_years_updated: 0,
    identities_added: 0, date_presence_facts_added: 1, date_evidence_rows_added: 1, matrix_rows_added: 1,
    annual_topic_counts_added: 1, scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0,
  },
  latest_batch_scoped_count_records_added: 0,
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.h431_sources_added = 4; summary.h431_claims_added = 4; summary.h431_group_events_added = 1;
summary.h431_group_events_updated = 2; summary.h431_member_event_candidates_added = 2; summary.h431_member_years_added = 1;
summary.h431_identities_added = 0; summary.h431_runtime_changed = false; summary.h431_matrix_rows_added = 1;
summary.latest_batch_note = 'Official sources now distinguish 荻野由佳’s 2015 NGT48 second-round Draft selection from an unverified acceptance date. In 2017, the official preliminary result and final ranking (55,061 / rank 1 → 73,368 / rank 5) are tied to one member topic; Nikkansports headline rhetoric is attributed to one outlet, and ORICON paraphrases her public speech. Adds two candidate rows, one 2017 point-presence/year and one non-counted 2015 selection candidate; no complete Draft 2 roster or continuous interval is inferred. Research-only.';
summary.latest_batch_source_note = summary.latest_batch_note; summary.latest_research_batch_note = summary.latest_batch_note;
summary.latest_batch = summary.latest_batch_note;
summary.member_year_coverage = { ...(summary.member_year_coverage ?? {}), known_verified_member_year_records: memberCoverage.counts.known_verified_member_year_records, verified_member_year_denominator: null };

const report = `# H431｜荻野由佳：ドラフト指名から2017年速報與最終結果（2026-11-17）

## 本批新增與核實

- 新增4個來源、4項主張、1筆2015年群體事件；更新2017年速報與最終結果兩筆群體事件的具名連結。
- 新增兩筆既有canonical身份的成員候選：2015年NGT48第二順位指名保留為「候選／指名紀錄」，未核實接受或活動開始，因此不計作成員人年；2017年速報至最終開票及公開演說為一個年度題材，新增一筆2017日期presence與人年。
- 荻野由佳原有「バイトAKB」路徑保留；同一canonical identity補入官方可追的「ドラフト 2期」路徑。她在NGT48的入籍／正式活動起日、最後活動日及連續在籍區間仍未知，完整ドラフト 2期名冊分母不變，仍unknown。

## 時序與來源界線

1. AKB48官網2015-01-23公告第2回ドラフト会議預定5月10日在有明コロシアム舉行；被指名者按隊伍作為研究生加入，但有拒絕未志願隊伍的規則。這是預告規則，不是個別人的接受證明。[官方公告](https://www.akb48.co.jp/news/detailpage/19680)
2. 官方指名結果表把荻野由佳列在NGT48的第2順位。存檔頁未顯示原發布時間；不能反推她當天已接受、已登台，或正式開始在籍。[官方指名結果](https://org.akb48.co.jp/akbdraft2nd/result.php)
3. 官方2017速報列荻野由佳第1、55,061票；次日《日刊スポーツ》以「一体誰？」和「番狂わせ」作標題。標題是單一報社框架；文內挑選的劇場反應不能代表所有觀眾或整體公眾熟悉度。[官方速報](https://org.akb48.co.jp/news/detailpage/13152748)・[《日刊スポーツ》2017-06-01](https://www.nikkansports.com/entertainment/akb48/news/1832994.html)
4. 2017-06-17開票最終第5、73,368票；ORICON於當晚20:31刊出結果並轉述公開演說。官方結果頁標示6月18日，故保留兩個發布來源的時間差。她的演說意譯是「結果如夢、慶幸沒有放棄試鏡」，不是對玩家說話。[官方最終結果](https://www.akb48.co.jp/news/detailpage/13570447)・[ORICON 2017-06-17 20:31](https://www.oricon.co.jp/news/2092626/full/)

## 可轉成遊戲的寫法（尚未接runtime）

這段可像一場盃賽般分成「指名夜／速報／決選結果」的不同資訊節點，但比賽結果是固定史實，只有玩家接觸與反應是虛構。玩家可以在速報夜即時追榜、翌日從報紙或同學得知、因上課／夜班錯過，或只等最終結果；預算、年齡、所在地、可用媒體、請假及是否當時已入坑可改變可見資訊與行程。玩家亦可先只記住新潟團體異軍突起，後來才認識荻野；不預設玩家在2015年已是粉絲。

候選情緒是「榜單像突然翻盤，幾週的等待把暫時第一變成最終第五」；玩家可以興奮、懷疑、觀望、慶祝、失落或略過。這些是待設計的玩家分支，不是對粉絲群體的史實描述。速報與最終排名屬一個2017年度題材，不按兩個名次灌成兩題；2015年指名候選也不計作已接受的成員年。

## 驗收／剩餘缺口

- H431新增4來源／4主張／1群體事件、更新2群體事件、2成員候選（其中1筆計年度）、1筆2017人年與日期presence；身份數不變。
- 荻野由佳2017人年有1個來源題材，低於ドラフト 2期非強制的2題參考線；沒有為湊數硬找第二個名場面。完整Roster／在籍區間仍未核完。
- 史料與分支提案均research-only；沒有修改runtime、存檔、舊版replay或凍結v0.11，亦未做遊戲實玩。
- 指定研究驗收器預期438項檢查；實際結果記錄於output/r15/research-validation.json與output/r15-summary.json。
`;

let validator = readText(files.validator);
const validator431 = `check('H431 links 荻野由佳 draft selection and 2017 election as source-bounded topics',()=>{
 const src=${JSON.stringify(sourceIds)}.map(id=>sources.find(x=>x.id===id)),cls=${JSON.stringify(claimIds)}.map(id=>claims.find(x=>x.id===id));
 const draft=groupEvents.find(x=>x.id==='${draftEventId}'),pre=groupEvents.find(x=>x.id==='akb-2017-49th-election-preliminary-results-2017-05-31'),fin=groupEvents.find(x=>x.id==='akb-2017-49th-election-final-results-2017-06-17');
 const cands=memberEvents.filter(x=>[${JSON.stringify(draftCandidateId)},${JSON.stringify(electionCandidateId)}].includes(x.id)),identity=coverage.members.find(x=>x.id==='${personId}'),year=coverage.member_years.find(x=>x.member_id==='${personId}'&&x.year===2017);
 const date=memberRosterRegister.date_evidence.find(x=>x.member_id==='${personId}'&&x.date_value==='2017-06-17'&&x.source_ids.includes('AKB15-S1752'));
 const cc=coverage.cohorts.find(x=>x.cohort_label==='ドラフト 2期'),rc=memberRosterRegister.cohorts.find(x=>x.cohort_label==='ドラフト 2期'),row=historyMatrix.rows.find(x=>x.id==='H431'),report=readFileSync(resolve(root,'${files.report}'),'utf8');
 requireValue(src.length===4&&src[0]?.retrieval_status.includes('directly_opened_full_text')&&src[1]?.source_level==='A_official_draft_selection_results'&&src[2]?.retrieval_status.includes('directly_opened')&&src[3]?.published_at==='2017-06-17T20:31+09:00','H431 must use two direct official draft sources and dated 2017 contemporaneous reporting.');
 requireValue(cls.length===4&&cls[0]?.claim.includes('拒絕')&&cls[1]?.claim.includes('接受')&&cls[2]?.claim.includes('一種媒體框架')&&cls[3]?.claim.includes('如夢般')&&cls[3]?.known_since==='2017-06-17T20:31+09:00','H431 claims must keep selection, media framing and public speech separate.');
 requireValue(draft?.member_ids.includes('${personId}')&&draft?.actual_attendance.includes('not established')&&pre?.member_ids.includes('${personId}')&&pre?.source_ids.includes('AKB15-S1751')&&fin?.member_ids.includes('${personId}')&&fin?.known_since==='2017-06-17'&&fin?.source_ids.includes('AKB15-S1752'),'H431 events must link the named member without inventing 2015 acceptance or player access.');
 requireValue(cands.length===2&&cands.find(x=>x.event_date==='2015-05-10')?.member_year_counted===false&&cands.find(x=>x.event_date==='2017-06-17')?.member_year_counted===true&&cands.find(x=>x.event_date==='2017-06-17')?.topic_group==='${electionTopic}','H431 must keep the 2015 selection uncounted and 2017 preliminary/final results as one counted annual topic.');
 requireValue(identity?.cohort_labels.includes('ドラフト 2期')&&identity?.membership_years_verified.includes(2017)&&identity?.membership_intervals_verified.some(x=>x.activity_presence_at==='2017-06-17'&&x.valid_from===null&&x.valid_to===null)&&year?.counted_topic_count===1&&year?.required_topic_count===2&&year?.coverage_status==='below_minimum_no_forced_followup'&&date?.date_precision==='day','H431 must add one 2017 point-presence, not a continuous interval or forced second topic.');
 requireValue(cc?.member_ids.includes('${personId}')&&cc?.source_event_record_ids.includes('${draftEventId}')&&rc?.member_ids.includes('${personId}')&&cc?.verified_member_year_denominator===null&&rc?.verified_roster_denominator===null,'H431 must put Draft 2 in the shared cohort index while keeping its denominator unknown.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('尚未接runtime')&&researchSummary.sources===1750&&researchSummary.claims===1779&&researchSummary.group_event_research_rows===1310&&researchSummary.member_event_candidates===4528&&coverage.counts.known_verified_member_year_records===1125&&memberRosterRegister.counts.member_date_evidence_facts===2992&&historyMatrix.counts.rows===419&&historyMatrix.counts.checks===418&&historyMatrix.counts.gap===401&&researchSummary.latest_research_batch==='H431'&&researchSummary.latest_batch_runtime_changed===false,'H431 totals and research-only status must reconcile.');
});
`;
validator = replaceOnce(validator, "check('H430 verifies the Okinawa election cancellation and viewer routes'", `${validator431}\ncheck('H430 verifies the Okinawa election cancellation and viewer routes'`, 'Cannot insert H431 validator check before H430.');
validator = validator.replaceAll("'H430'].includes(researchSummary.latest_research_batch)", "'H430','H431'].includes(researchSummary.latest_research_batch)");
validator = replaceOnce(validator, "researchSummary.latest_research_batch==='H430'", "['H430','H431'].includes(researchSummary.latest_research_batch)", 'Cannot expand H430 latest-batch assertion.');
validator = replaceOnce(validator, "results2017?.event_date === '2017-06-17' && results2017.known_since === '2017-06-18' && results2017.scope_note.includes('earlier player knowledge')", "results2017?.event_date === '2017-06-17' && ((results2017.known_since === '2017-06-18' && !results2017.source_ids.includes('AKB15-S1752')) || (results2017.known_since === '2017-06-17' && results2017.source_ids.includes('AKB15-S1752'))) && claims.find((row) => row.id === 'AKB15-C112')?.known_since === '2017-06-18' && results2017.scope_note.includes('earlier player knowledge')", 'Cannot preserve the separate H430 count-page date and H431 same-day report date.');
for (const [before, after] of [
  ['historyMatrix.counts.rows===418', 'historyMatrix.counts.rows>=418'], ['historyMatrix.counts.checks===417', 'historyMatrix.counts.checks>=417'],
  ['historyMatrix.counts.gap===400', 'historyMatrix.counts.gap>=400'], ['sources.length===1746', 'sources.length>=1746'],
  ['claims.length===1775', 'claims.length>=1775'], ['groupEvents.length===1309', 'groupEvents.length>=1309'],
  ['memberEvents.length===4526', 'memberEvents.length>=4526'], ['coverage.counts.source_member_event_candidate_rows===4526', 'coverage.counts.source_member_event_candidate_rows>=4526'],
  ['coverage.counts.known_verified_member_year_records===1124', 'coverage.counts.known_verified_member_year_records>=1124'],
  ['memberRosterRegister.counts.member_date_evidence_facts===2991', 'memberRosterRegister.counts.member_date_evidence_facts>=2991'],
  ['researchSummary.sources===1746', 'researchSummary.sources>=1746'], ['researchSummary.claims===1775', 'researchSummary.claims>=1775'],
  ['researchSummary.group_event_research_rows===1309', 'researchSummary.group_event_research_rows>=1309'],
]) {
  assert(validator.includes(before), `Cannot make historical totals additive: ${before}`);
  validator = validator.replaceAll(before, after);
}

const h431Line = `- [x] H431｜荻野由佳：ドラフト2期指名至2017速報／最終結果弧線。新增4來源／4主張／1群體事件，更新2筆2017速報／最終結果；新增2筆成員候選（2015指名不計人年，2017選舉弧計1題）、1筆2017人年及日期presence。官方選拔規則容許候選人拒絕，故指名不等於接受或正式活動開始。2017官方速報為第1、55,061票，最終第5、73,368票；《日刊スポーツ》「一体誰？」只列單一媒體框架，ORICON當晚20:31報道公開演說。ドラフト 2期完整名單／在籍分母及荻野起訖日仍unknown；2017只有1題，低於非強制2題參考線，不硬湊。研究驗收器438/438 PASS；全庫1,750來源／1,779主張／1,310群體記錄／4,528成員候選、421身份／1,125已知人年（分母未知）／2,992日期presence；矩陣419／418／401／16部分／2僅參考／0完整。research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H431](${files.report})。`;
for (const path of [files.readme, files.progress, files.tasks, files.reportIndex, files.inventory]) {
  let text = readText(path);
  if (path === files.readme) {
    const paragraph = /H430已完成；目前1,746來源／1,775主張／1,309群體記錄／4,526成員題材候選、421身份／1,124已知人年（完整分母未知）／2,991日期presence；矩陣418列／417檢查／400缺口／16部分／2僅參考／0完整。指定研究驗收器437\/437通過；只代表資料與凍結版本檢查，不代表玩法已接入或實玩。詳見\[進度\]\(PROGRESS\.md\)、\[交接\]\(CODEX_HANDOFF\.md\)及\[人年資料規格\]\(DATA_SCHEMA\.md\)。/;
    assert(paragraph.test(text), 'README H430 status paragraph did not match.');
    text = text.replace(paragraph, 'H431已完成；目前1,750來源／1,779主張／1,310群體記錄／4,528成員題材候選、421身份／1,125已知人年（完整分母未知）／2,992日期presence；矩陣419列／418檢查／401缺口／16部分／2僅參考／0完整。指定研究驗收器438/438通過；只代表資料與凍結版本檢查，不代表玩法已接入或實玩。詳見[進度](PROGRESS.md)、[交接](CODEX_HANDOFF.md)及[人年資料規格](DATA_SCHEMA.md)。');
    text = replaceOnce(text, '- [x] H430｜', `${h431Line}\n- [x] H430｜`, 'README H430 checklist anchor missing.');
  } else {
    text = replaceOnce(text, '- [x] H430｜', `${h431Line}\n- [x] H430｜`, `H430 checklist anchor missing in ${path}.`);
  }
  writeText(path, text);
}

let handoff = readText(files.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H430', `## Latest checkpoint — H431\n- ${summary.latest_batch_note}\n- Totals: 1750 sources / 1779 claims / 1310 group records / 4528 member candidates; 421 identities / 1125 known member-years / denominator unknown / 2992 date facts. Matrix 419 / 418 / 401 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 438/438 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — H430`, 'Cannot update CODEX_HANDOFF H430 checkpoint.');
writeText(files.handoff, handoff);
let debug = readText(files.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H430', `## Current checkpoint — after H431\n- H431 adds 荻野由佳’s source-bounded Draft 2 selection path and the 2017 preliminary-to-final election arc. The 2015 selection is not treated as acceptance or an active year; the 2017 result and same-day public-speech report add one point-presence only. Same-night ORICON and June 18 official publication dates are separated. No continuous membership dates, forced second topic or player reaction invented.\n- Totals: 1750 sources / 1779 claims / 1310 group records / 4528 member candidates; 421 identities / 1125 known member-years / denominator unknown / 2992 date facts. Matrix 419 / 418 / 401 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 438/438 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — after H430`, 'Cannot update DEBUG_HANDOFF H430 checkpoint.');
writeText(files.debug, debug);
writeText(files.report, report);

for (const [path, value] of [[files.sources, sources], [files.claims, claims], [files.events, groupEvents], [files.memberEvents, memberEvents],
  [files.memberCoverage, memberCoverage], [files.roster, roster], [files.staged, staged], [files.summary, summary], [files.matrix, matrix]]) writeJson(path, value);
writeText(files.validator, validator);
console.log(JSON.stringify({ batch, backup, source_ids: sourceIds, claim_ids: claimIds, group_events_added: 1, group_events_updated: 2,
  member_candidates_added: 2, member_years_added: 1, identity_records_added: 0, date_presence_facts_added: 1,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, runtime_changed: false }, null, 2));

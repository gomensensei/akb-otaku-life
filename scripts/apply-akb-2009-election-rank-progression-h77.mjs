import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S510',
    title: 'AKB48官方Blog：第13張單曲選拔總選舉速報公告',
    url: 'https://ameblo.jp/akihabara48/entry-10286819041.html',
    published_at: '2009-06-24',
    publication_date_status: 'Official Ameblo archive post is dated 2009-06-24; its body says the 6月24日分速報 had just been announced at the theater. The page embeds the ranking image; the image itself was not transcribed in this record.',
    retrieved_at: '2026-10-26',
    source_level: 'A_group_official_theater_announcement_of_first_tally',
    observed_via: 'The official post states that the AKB48 13th single selection-election tally for June 24 had just been announced at the theater. It establishes the public announcement and date label, but the embedded image is not treated as independently extracted ranking text.',
    content_sensitivity: 'official_public_campaign_announcement; no attendance_or_audience_size_inference',
    claims: ['AKB15-C495'],
  },
  {
    id: 'AKB15-S511',
    title: '音楽ナタリー同期報道：6月24日總選舉速報前30名',
    url: 'https://natalie.mu/music/news/17998',
    published_at: '2009-06-24T22:42:00+09:00',
    publication_date_status: 'Article timestamp: 2009-06-24 22:42 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_music_news_report_transcribing_initial_top_30',
    observed_via: 'Natalie reports the official blog’s first-election snapshot, states the election began June 23, identifies 前田敦子 at 1,661 votes and reports the top 30. It also notes that names including 佐藤亜美菜, 高城亜樹 and 浦野一美 had not previously entered the selection group; this is attributed to the report, not generalized to wider media visibility.',
    content_sensitivity: 'contemporaneous_rank_report; rank_is_a_temporary_tally_not_member_worth_or_private_fan_sentiment',
    claims: ['AKB15-C495'],
  },
  {
    id: 'AKB15-S512',
    title: 'AKB48官方Blog：第13張單曲選拔總選舉中間結果公告',
    url: 'https://ameblo.jp/akihabara48/entry-10291344201.html',
    published_at: '2009-07-01',
    publication_date_status: 'Official Ameblo archive post is dated 2009-07-01; its body says the July 1 interim tally had been announced at the theater. The page embeds the ranking image; the image itself was not transcribed in this record.',
    retrieved_at: '2026-10-26',
    source_level: 'A_group_official_theater_announcement_of_interim_tally',
    observed_via: 'The official post confirms that the July 1 interim results of the AKB48 13th single selection election were announced at the theater. The post embeds an image; the text-level rank details in this record are attributed to the contemporaneous Natalie report.',
    content_sensitivity: 'official_public_campaign_announcement; no attendance_or_audience_size_inference',
    claims: ['AKB15-C496'],
  },
  {
    id: 'AKB15-S513',
    title: '音樂ナタリー同期報道：7月1日總選舉中間前30名及順位變動',
    url: 'https://natalie.mu/music/news/18259',
    published_at: '2009-07-01T22:41:00+09:00',
    publication_date_status: 'Article timestamp: 2009-07-01 22:41 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_music_news_report_transcribing_interim_top_30',
    observed_via: 'Natalie reports the July 1 interim top 30, says voting began June 23, 前田敦子 remained first with 3,489 votes and the top four positions matched the June 24 snapshot. 中田ちさと and 米沢瑠美 entered the reported top 30 at positions 25 and 26 after not appearing in the earlier top-30 list. The article says the stated voting cutoff was July 7 at 19:00.',
    content_sensitivity: 'contemporaneous_rank_report; absence_from_published_top_30_is_not_zero_votes_or_absence_from_all_media',
    claims: ['AKB15-C496'],
  },
];

const claims = [
  {
    id: 'AKB15-C495',
    claim: '2009-06-24，AKB48官方Blog記錄第13張單曲選拔總選舉的6月24日速報已在劇場公布；同日音樂ナタリー轉述前30名，報道選舉自6月23日開始，並記前田敦子以1,661票暫列首位、佐藤亜美菜暫列15位、松井珠理奈暫列20位。速報只反映當時公布的暫時排名，不代表最終結果、投票者人口、支持度變化或全體粉絲的感受。',
    source_ids: ['AKB15-S510', 'AKB15-S511'],
    event_date: '2009-06-24',
    known_since: '2009-06-24',
    date_precision: 'Official blog and contemporaneous report date the first snapshot to June 24; the official post says it had just been announced at the theater. No precise announcement time or in-person attendance evidence is asserted.',
    verification_status: 'Official post confirms the dated theater announcement; contemporaneous Natalie article provides the text-level ranking data and says voting had started June 23. The official post’s embedded image was not separately transcribed.',
    scope: 'Do not infer that all players saw the ranking, were at the theater, voted, or held a particular opinion. H49 covers the eventual result separately.',
  },
  {
    id: 'AKB15-C496',
    claim: '2009-07-01，AKB48官方Blog記錄總選舉中間結果已在劇場公布；同日音樂ナタリー報道前田敦子以3,489票維持首位，前四位次序與6月24日速報相同，而中田ちさと、米沢瑠美首次出現在該報道所列前30名單的第25、26位。這只表示兩份公開榜單的名次差異；不能解讀成任何人票數減少、此前完全沒有得票或當事人知名度高低。',
    source_ids: ['AKB15-S512', 'AKB15-S513'],
    event_date: '2009-07-01',
    known_since: '2009-07-01',
    date_precision: 'Official post dates the theater-announced interim report July 1; Natalie reported at 22:41 JST the same day. Exact announcement time and on-site audience are not established.',
    verification_status: 'Official post confirms the interim announcement; contemporaneous Natalie report supplies rank details and the stated July 7 19:00 deadline.',
    scope: 'A published rank is not a vote count trajectory for an individual unless separate counts are shown. “New entry” means newly present in the reported top-30 list only. H49 final results remain a separate dated fact.',
  },
];

const groupEvents = [
  {
    id: 'akb-2009-election-first-ranked-snapshot', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-06-24', known_since: '2009-06-24', kind: 'first_election_tally_top_30_publication',
    source_ids: ['AKB15-S510', 'AKB15-S511'], claim_ids: ['AKB15-C495'],
    verification_status: 'Official post confirms the June 24 theater announcement; contemporaneous report transcribes the published top 30 and says voting began June 23.',
    actual_attendance: 'Announcement at the theater is confirmed; attendance, ticket route, live access, and individual player discovery are unknown.',
    playability: 'research_only; an optional news or theater-information encounter can appear to a player already following the campaign, while other characters may only hear a classmate mention it, see it later, or never encounter it.',
    scope_note: 'This is the first public tally snapshot, not a final result. Do not infer that a player attended, voted, purchased a CD, or adopted a particular推し. H49 contains the separate July 8 final result.',
  },
  {
    id: 'akb-2009-election-interim-ranked-snapshot', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-07-01', known_since: '2009-07-01', kind: 'election_interim_tally_top_30_publication',
    source_ids: ['AKB15-S512', 'AKB15-S513'], claim_ids: ['AKB15-C496'],
    verification_status: 'Official post confirms a July 1 theater announcement; contemporaneous Natalie report transcribes the interim top 30 and notes two new names in that list.',
    actual_attendance: 'Announcement at the theater and subsequent same-day media coverage are documented; no player attendance or universal public attention is established.',
    playability: 'research_only; a return encounter can compare the stored first snapshot with the new interim list. If the character missed the first item, the update can instead be their first exposure; skipping remains valid.',
    scope_note: 'The changed rank positions are not votes gained/lost. Missing the earlier top 30 is not zero votes or proof of no prior fanbase. Keep the July 8 final outcome separate and preserve each character’s prior choices.',
  },
];

const memberEvents = [
  ['akb15-member-2009-election-rank-progress-maeda','前田敦子','akb-person:6df6b6046973',1,'1期','Remained first in the June 24 and July 1 published snapshots; the list reports 1,661 then 3,489 votes. This is one campaign-progress topic, shared with the H49 final-results topic group; no player reaction is inferred.'],
  ['akb15-member-2009-election-rank-progress-sato-amina','佐藤亜美菜','akb-person:4be98a066377',4,'4期','Appeared at 15th in the June 24 top 30 and 18th in the July 1 top 30. Rank movement alone does not show her vote count declined.'],
  ['akb15-member-2009-election-rank-progress-matsui-jurina','松井珠理奈','akb-person:d6bade0931c7',null,'SKE48 1期','Appeared at 20th in the June 24 top 30 and 14th in the July 1 top 30. Preserve her SKE48 affiliation at the time; do not map her into AKB48期 numbering.'],
  ['akb15-member-2009-election-rank-progress-nakata-chisato','中田ちさと','akb-person:f000fa7cb0c4',4,'4期','Was not listed in the June 24 top-30 snapshot and appeared at 25th in the July 1 reported top 30. This does not establish zero votes or first public visibility.'],
  ['akb15-member-2009-election-rank-progress-yonezawa-rumi','米沢瑠美','akb-person:a899b22c255e',3,'3期','Was not listed in the June 24 top-30 snapshot and appeared at 26th in the July 1 reported top 30. This dated public ranking slice does not establish a complete continuous membership interval.'],
].map(([id, member_name_ja, member_id, generation, cohort, verification_status]) => ({
  id, generation, cohort, member_id, member_name_ja,
  event_date: '2009-06-24/2009-07-01', known_since: '2009-07-01', announcement_date: '2009-07-01',
  kind: '2009_election_provisional_rank_progression',
  topic_group: 'akb_2009_senbatsu_election_rank_progression',
  source_ids: ['AKB15-S511', 'AKB15-S513'],
  claim_ids: ['AKB15-C495', 'AKB15-C496'],
  verification_status,
  content_sensitivity: 'public_campaign_rank_metadata; no private member response or fan sentiment inferred',
  member_year_counted: true,
  playability: 'research_only; optional public-information encounter conditioned by the character’s access and existing interest, with no spending, attendance, or voting required.',
  date_precision: 'Two distinct snapshots were published June 24 and July 1. The rank sequence is one election-campaign topic, not multiple annual topics.',
  scope_note: 'All five candidates share one 2009 rank-progression topic. H49’s final-result rows use the same topic group to prevent repeated campaign snapshots from inflating annual topic coverage.',
}));

write(`${pack}/sources.json`, upsert(read(`${pack}/sources.json`), sources));
write(`${pack}/claims.json`, upsert(read(`${pack}/claims.json`), claims));
write(`${pack}/events.json`, upsert(read(`${pack}/events.json`), groupEvents));
write(`${pack}/member-events.json`, upsert(read(`${pack}/member-events.json`), memberEvents));

// Treat initial/interim/final rankings as one campaign arc for annual topic counting.
const fullMemberEvents = read(`${pack}/member-events.json`);
for (const row of fullMemberEvents) {
  if (row.topic_group === 'akb_2009_senbatsu_election_final_results') {
    row.topic_group = 'akb_2009_senbatsu_election_rank_progression';
    row.scope_note = `${row.scope_note ?? ''} H77 groups this final snapshot with the same campaign’s first and interim rankings so repeated results count as one topic.`.trim();
  }
}
write(`${pack}/member-events.json`, fullMemberEvents);

// The July 1 contemporary ranking report is a date-specific public member-presence record.
// It supports that year only and must not be expanded into a continuous membership interval.
const chronologyPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const chronologyMembers = read(chronologyPath);
for (const [name, id] of [
  ['松井珠理奈', 'akb-person:d6bade0931c7'],
  ['中田ちさと', 'akb-person:f000fa7cb0c4'],
  ['米沢瑠美', 'akb-person:a899b22c255e'],
]) {
  const person = chronologyMembers.find((row) => row.id === id && row.name_ja === name);
  if (!person) throw new Error(`Missing canonical identity for ${name}`);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2009])].sort((a, b) => a - b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), 'AKB15-S513'])];
  const statusNote = 'contemporaneous 2009-07-01 ranking report names this member in the election top 30, confirming a date-specific 2009 campaign-presence slice only; no formal accession or continuous interval inferred';
  if (!String(person.verification_status ?? '').includes(statusNote)) {
    person.verification_status = `${person.verification_status ?? ''}; ${statusNote}`.replace(/^; /, '');
  }
  person.membership_intervals_verified ??= [];
  const dateSlice = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2009-07-01',
    interval_type: 'date-specific public campaign-list presence; contemporaneous report names the person in the July 1 election top 30, not evidence of formal accession or continuous membership',
    source_ids: ['AKB15-S513'],
    verification_status: 'verified_contemporaneous_named_member_rank_presence; no complete membership interval inferred',
  };
  if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === '2009-07-01' && row.source_ids?.includes('AKB15-S513'))) {
    person.membership_intervals_verified.push(dateSlice);
  }
  for (const path of person.cohort_memberships ?? []) {
    if (path.cohort_label !== person.cohort) continue;
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2009])].sort((a, b) => a - b);
    path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S513'])];
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((row) => row.activity_presence_at === '2009-07-01' && row.source_ids?.includes('AKB15-S513'))) {
      path.membership_intervals_verified.push(dateSlice);
    }
  }
}
write(chronologyPath, chronologyMembers);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H77',
  title: '2009第一屆總選舉：速報至中間排名的變化',
  year_range: '2009',
  claim_ids: ['AKB15-C495', 'AKB15-C496'],
  research_status: 'The official blog records theater announcements for the June 24 first tally and July 1 interim tally. Contemporaneous Natalie reports give the text-level top-30 tables: 前田敦子 remained first; the top four matched; 佐藤亜美菜 moved from 15th to 18th, 松井珠理奈 from 20th to 14th, and 中田ちさと／米沢瑠美 newly appeared in the reported top 30 at 25th/26th. Two same-day contemporary reports say voting began June 23; H76 retains one July 8 report that says June 24. The final result remains H49.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '將6月24速報、7月1中間排名與H49的7月8最終結果視為同一競選進程中的不同知情時點。官方頁確認兩次劇場公告，同期音樂ナタリー提供名次表。排名上落不等同票數增減、好感、成員實力或全體飯圈反應；榜外不等於零票／沒有人支持。玩家可因追看、學校同學、同事、新聞或稍後回顧接觸，也可只看到其中一份、略過或未入坑；不假設有門票、投票、買CD或即時網絡，海外即時可及性仍待研究。以一個rank-progression topic涵蓋同一輪速報／中間／最終結果，避免重複湊年度題材。H76保留6月23日／24日來源用語差異，並指出兩篇同期速報報道支持6月23日起，但確切開放時刻仍未查明。全部research-only，無runtime機制。',
  evidence: [`${pack}/sources.json#AKB15-S510`, `${pack}/sources.json#AKB15-S511`, `${pack}/sources.json#AKB15-S512`, `${pack}/sources.json#AKB15-S513`, 'docs/research/akb-2009-election-rank-progression.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Five named member snapshots share one campaign topic; H49 final-result candidates now use the same topic group. No election ranking or fan-interest mechanics added to runtime.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'complete' && row.runtime_verified === true).length;
write(matrixPath, matrix);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
const summary = read('output/r15-summary.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const countable = fullMemberEvents.filter((row) => row.member_year_counted === true);
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
summary.implementation.source_count = read(`${pack}/sources.json`).length;
summary.implementation.claim_count = read(`${pack}/claims.json`).length;
summary.implementation.early_group_event_research_rows = read(`${pack}/events.json`).length;
summary.implementation.early_member_event_candidates = fullMemberEvents.length;
summary.implementation.early_member_event_candidates_counted = countable.length;
summary.implementation.early_member_event_candidates_counted_before_2026 = countable.filter((row) => !row.id.startsWith('akb15-member-2026-')).length;
summary.implementation.early_member_event_candidates_counted_in_2026 = countable.filter((row) => row.id.startsWith('akb15-member-2026-')).length;
summary.implementation.history_matrix_rows = matrix.counts.rows;
summary.implementation.history_matrix_checks = matrix.counts.checks;
summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
summary.implementation.history_matrix_gap = matrix.counts.gap;
summary.implementation.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_at_least_two_topics = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.implementation.member_years_through_2022 = through2022.length;
summary.implementation.member_years_through_2022_at_least_two_topics = through2022.filter((row) => row.counted_topic_count >= 2).length;
summary.implementation.member_years_through_2022_below_two_topics = through2022.filter((row) => row.counted_topic_count < 2).length;
summary.implementation.latest_batch = 'H77: 2009 first-election preliminary and interim rank progression; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.denominator_unknown = true;
write('output/r15-summary.json', summary);

console.log(JSON.stringify({ batch: 'H77', sources: sources.length, claims: claims.length, groupEvents: groupEvents.length, memberCandidates: memberEvents.length, totals: { sources: summary.implementation.source_count, claims: summary.implementation.claim_count, groupEvents: summary.implementation.early_group_event_research_rows, memberCandidates: summary.implementation.early_member_event_candidates, countedCandidates: summary.implementation.early_member_event_candidates_counted, memberYears: coverage.counts.known_verified_member_year_records, meets: coverage.counts.member_years_meeting_assigned_topic_target, below: coverage.counts.member_years_below_assigned_topic_target, atLeast2: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline }, matrix: matrix.counts }, null, 2));

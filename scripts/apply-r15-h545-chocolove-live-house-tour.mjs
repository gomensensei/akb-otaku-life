import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H545-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2007-chocolove-first-live-house-tour-h545.md';
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => [...new Set(values)];

const sources = json(p.sources);
const claims = json(p.claims);
const events = json(p.events);
const memberEvents = json(p.memberEvents);
const coverage = json(p.coverage);
const staged = json(p.staged);
const roster = json(p.roster);
const matrix = json(p.matrix);
const summary = json(p.summary);
ensure(summary.latest_research_batch === 'H544' && summary.h544_validated === true && summary.h544_validation_passed === 551 && summary.h544_validation_failed === 0, 'H545 requires the validated H544 baseline.');
ensure(sources.length === 2130 && claims.length === 2241 && events.length === 1592 && memberEvents.length === 5564 && coverage.members.length === 421 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3676 && matrix.counts.rows === 529 && matrix.counts.checks === 528 && matrix.counts.gap === 511, 'H545 baseline changed; inspect the current checkpoint before applying.');
ensure(!existsSync(backup) && !existsSync(resolve(root, reportPath)) && !sources.some((row) => row.id === 'AKB15-S2135' || row.url === 'https://news.livedoor.com/article/detail/3404221/') && !claims.some((row) => row.id === 'AKB15-C2250') && !events.some((row) => row.id === 'akb-chocolove-first-live-house-tour-2007-11-23-25') && !memberEvents.some((row) => row.topic_group === '2007_chocolove_november_live_house_tour') && !matrix.rows.some((row) => row.id === 'H545'), 'H545 already exists or its backup/report path is occupied.');
const performers = [
  { id: 'akb-person:b264a34e48ed', name: '秋元才加', generation: 2, cohort: '2期', expectedTopics: 7, expectedRowId: 'akb15-member-h544-women-only-chocolove-b264a34e48ed' },
  { id: 'akb-person:34c54e5ca901', name: '中西里菜', generation: 1, cohort: '1期', expectedTopics: 6, expectedRowId: 'akb15-member-h544-women-only-chocolove-34c54e5ca901' },
  { id: 'akb-person:6e30a19da54e', name: '宮澤佐江', generation: 2, cohort: '2期', expectedTopics: 9, expectedRowId: 'akb15-member-h544-women-only-chocolove-6e30a19da54e' },
];
for (const person of performers) {
  const member = coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2007);
  const stagedMember = staged.find((row) => row.id === person.id && row.name_ja === person.name);
  const cohortPath = member?.cohort_memberships?.find((row) => row.cohort_label === person.cohort);
  ensure(member && year && stagedMember && cohortPath && year.counted_topic_count === person.expectedTopics && member.event_count_by_verified_year?.['2007'] === person.expectedTopics && year.counted_topic_ids.includes('2007_first_women_only_theater_chocolove_performance'), `H545 member-year path changed for ${person.name}.`);
  ensure(!year.counted_topic_ids.includes('2007_chocolove_november_live_house_tour') && !member.member_event_candidates.some((row) => row.topic_group === '2007_chocolove_november_live_house_tour') && !member.membership_intervals_verified.some((row) => row.activity_presence_at === '2007-11-23' && row.source_ids.includes('AKB15-S2135')), `Duplicate H545 topic/date presence for ${person.name}.`);
}
ensure(coverage.counts.verified_member_year_denominator === null, 'H545 must preserve the unknown full member-year denominator.');

mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(p), ...docs]) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const source = {
  id: 'AKB15-S2135',
  title: 'Livedoor News：Chocolove from AKB48「バンドに興味を持ちました」',
  url: 'https://news.livedoor.com/article/detail/3404221/',
  published_at: '2007-11-26T22:30:00+09:00',
  publication_date_status: 'Direct article timestamp: 2007-11-26 22:30 JST, the day after the reported tour finale.',
  retrieved_at: '2026-11-19',
  source_level: 'B_contemporaneous_music_media_event_report_directly_opened',
  retrieval_status: 'Directly opened Livedoor News article with explicit 2007-11-26 22:30 JST timestamp; event details are a contemporaneous media account.',
  observed_via: 'The report identifies the three Chocolove from AKB48 members 中西里菜、秋元才加、宮澤佐江. It describes their first live-house tour starting at Fukuoka BEAT STATION on Nov 23, Osaka SUNHALL on Nov 24, and a Nov 25 triple-live day: 11:00 at Nagoya Imaike Tiny 7, 17:00 at Musashi Institute of Technology Setagaya campus school festival, and 20:00 at Takadanobaba CLUB PHASE. It describes the final CLUB PHASE show as full with about 300 people, the songs「メールの涙」「明日は明日の君が生まれる」「チョコレート」, a quiz segment and a final「Waves」with three-piece band Photograph. The reporter recounts a cake and attributed member reflections about the unusually mobile itinerary, interest in playing instruments, and appreciation for live-house audiences. It says a tour documentary DVD was planned for Dec 26; this is a release plan, not proof of delivery or viewer access.',
  content_sensitivity: 'Public group work and attributed public interview; no private or parasocial interaction inferred.',
  rights_status: 'Dates, venues, setlist metadata, and concise paraphrases only; no full article, lyrics, image, video, or full interview transcript copied.',
  claims: ['AKB15-C2250'],
};
sources.push(source);

const claim = {
  id: 'AKB15-C2250',
  claim: 'A directly opened Livedoor News report timestamped 2007-11-26 22:30 JST identifies Chocolove from AKB48 as 中西里菜、秋元才加、宮澤佐江 and reports the unit’s first live-house tour: Fukuoka BEAT STATION on Nov 23, Osaka SUNHALL on Nov 24, and a Nov 25 triple-live itinerary at 11:00 Nagoya Imaike Tiny 7, 17:00 Musashi Institute of Technology Setagaya campus school festival, then 20:00 Takadanobaba CLUB PHASE. The report describes the final CLUB PHASE show as full with approximately 300 people, mentions a quiz and「メールの涙」「明日は明日の君が生まれる」「チョコレート」, and says the final「Waves」was backed by Photograph, a three-piece band. It attributes reflections to the members: 秋元才加 enjoyed the unusually active schedule compared with theater performances, 宮澤佐江 said the band encounters made her interested in instruments, and 中西里菜 thanked the live-house audience and asked for continued support. A tour-documentary DVD was planned for Dec 26; this report does not prove its later release or access. The audience estimate is not an audited headcount, and the report supplies no ticket price, eligibility, sales totals, other-stop attendance counts, or individual fan attendance.',
  source_ids: ['AKB15-S2135'],
  event_date: '2007-11-23/2007-11-25',
  known_since: '2007-11-26T22:30:00+09:00',
  valid_from: null,
  valid_to: null,
  date_precision: 'The directly timestamped report dates the tour stops Nov 23–25, including three appearances on Nov 25. The article was published at 22:30 JST on Nov 26, 2007.',
  verification_status: 'One directly opened contemporaneous Livedoor News event report names the unit, dates, venues, reported schedule, final-show details and attributed public reflections. It is a media report, not an official attendance ledger or ticket record.',
  claim_type: 'AKB48_2007_CHOCOLOVE_FIRST_LIVE_HOUSE_TOUR_AND_TRIPLE_LIVE_DAY',
  module: 'REGIONAL_LIVE_WORK_AND_MEMBER_YEAR_TOPICS',
  sensitivity: 'normal',
  content_sensitivity: 'Public work and attributed public remarks only; no private thoughts or member-player relationship inferred.',
  rights_status: 'Factual metadata and paraphrase only; no full article, lyrics, artwork, video, or full interview reproduced.',
  content_review_status: 'One shared tour topic for the three named members, with three dated work-presence slices per person (Nov 23, 24 and 25). The five reported stops are one member-year topic, not five independent annual topics. Keep the approximate 300 figure tied to the final Takadanobaba show and the outlet; no other-stop attendance, ticket mechanism, personal player journey, audience census, or DVD availability is inferred. Research-only.',
};
claims.push(claim);

const eventId = 'akb-chocolove-first-live-house-tour-2007-11-23-25';
const topic = '2007_chocolove_november_live_house_tour';
const relatedEventIds = ['akb-2007-spring-tour-osaka-finale-chocolove-reveal', 'akb-women-only-theater-performance-2007-06-03', 'akb-chocolove-debut-song-online-stream-2007-06-06'];
const memberIds = performers.map((row) => row.id);
const names = performers.map((row) => row.name);
const factsByDate = [
  { date: '2007-11-23', venue: '福岡BEAT STATION', label: 'Fukuoka opening live-house stop' },
  { date: '2007-11-24', venue: '大阪SUNHALL', label: 'Osaka live-house stop' },
  { date: '2007-11-25', venue: '名古屋・今池Tiny 7 11:00；武蔵工業大学 世田谷キャンパス学園祭 17:00；高田馬場CLUB PHASE 20:00', label: 'Nagoya-to-Tokyo triple-live final day' },
];

events.push({
  id: eventId,
  generation: null,
  member_ids: memberIds,
  member_names_ja: names,
  event_date: '2007-11-23/2007-11-25',
  event_end_date: '2007-11-25',
  known_since: '2007-11-26T22:30:00+09:00',
  date_precision: 'The contemporaneous report gives calendar dates Nov 23, Nov 24 and Nov 25 and times for the three final-day appearances.',
  kind: 'contemporaneous_media_reported_first_live_house_tour_and_triple_live_final_day',
  title: 'Chocolove from AKB48 初ライブハウスツアー：福岡・大阪・名古屋・世田谷・高田馬場',
  venue: '福岡BEAT STATION／大阪SUNHALL／名古屋・今池Tiny 7／武蔵工業大学 世田谷キャンパス学園祭／高田馬場CLUB PHASE',
  source_ids: [source.id],
  claim_ids: [claim.id],
  related_event_ids: relatedEventIds,
  verification_status: 'A directly opened Livedoor News report published the day after the finale describes the three-day Chocolove tour, five performance stops and the Nov 25 triple-live itinerary. All as-run itinerary and audience details remain attributed to this report.',
  actual_attendance: 'Livedoor News describes the final Takadanobaba CLUB PHASE show as full with about 300 people. This is the outlet’s approximate report, not an audited count; attendance numbers for Fukuoka, Osaka, Nagoya, and the campus festival are not supplied.',
  event_access: 'The report does not provide ticket price, admission eligibility, application rules, draw odds, sold-out timing, or an individual fan’s route. It only describes the reported venues and itinerary.',
  scope_note: 'One shared three-day tour event with five reported stops; the Nov 25 route has three performances in Nagoya/Tokyo. Do not count each stop as a separate member-year topic or convert the final-show estimate to an audience census.',
  playability: 'research_only; a fictional fan might choose one nearby stop, attempt a multi-city trip if time and budget allow, attend only the campus/live-house part of the Nov 25 itinerary, follow the group through a later article, or miss the tour because of school, work, distance, or other interests. The source supplies no player access rules, travel duration, ticket odds, or later DVD availability.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The tour begins in Fukuoka, continues to Osaka, then ends with three reported Nov 25 appearances: Nagoya at 11:00, a Setagaya campus festival at 17:00, and Takadanobaba CLUB PHASE at 20:00. The final show includes a media-reported approximate audience of 300, a song quiz, three named songs, a band-backed「Waves」and a cake marking the end of the tour.',
    optional_player_paths: ['choose a single local date or venue', 'try to attend more than one stop if the character’s own time and funds permit', 'go only to the school festival or only to the Tokyo live house', 'learn about the tour from the Nov 26 article', 'notice the planned Dec 26 documentary release without assuming it arrived or was viewable', 'decline or miss the tour and retain a different fan interest'],
    boundaries: ['No ticket price, eligibility, draw odds, or personal player attendance is sourced.', 'The approximate 300 figure applies only to the final Takadanobaba report.', 'Member remarks are paraphrased as public media attribution, not generated dialogue.', 'Three Nov 25 shows do not create three annual member topics.', 'The planned DVD is not evidence of later release, ownership, or viewer access.', 'All player routes and emotional reactions are fictional and optional.'],
  },
});

for (const performer of performers) {
  const member = coverage.members.find((row) => row.id === performer.id);
  const year = coverage.member_years.find((row) => row.member_id === performer.id && row.year === 2007);
  const stagedMember = staged.find((row) => row.id === performer.id && row.name_ja === performer.name);
  const cohortPath = member.cohort_memberships.find((row) => row.cohort_label === performer.cohort);
  const coverageCohort = coverage.cohorts.find((row) => row.cohort_label === performer.cohort);
  const rosterCohort = roster.cohorts.find((row) => row.cohort_label === performer.cohort);
  ensure(coverageCohort && rosterCohort, `Canonical cohort index missing for ${performer.name}.`);
  const rowId = `akb15-member-h545-chocolove-tour-${performer.id.split(':')[1]}`;
  const memberRow = {
    id: rowId,
    generation: performer.generation,
    cohort: performer.cohort,
    member_id: performer.id,
    member_name_ja: performer.name,
    event_date: '2007-11-23/2007-11-25',
    announcement_date: null,
    known_since: '2007-11-26T22:30:00+09:00',
    kind: 'named_member_shared_live_house_tour_work_and_triple_live_day_2007',
    participation_role: 'Named as one of the three Chocolove from AKB48 members in the contemporaneous tour report. This is one shared tour-work topic covering the reported Fukuoka, Osaka, Nagoya, Setagaya campus and Takadanobaba appearances; not a solo highlight.',
    topic_group: topic,
    related_event_id: eventId,
    related_event_ids: relatedEventIds,
    source_ids: [source.id],
    claim_ids: [claim.id],
    verification_status: 'Directly opened Livedoor News, timestamped 2007-11-26 22:30 JST, names the unit and reports its three-day as-run route. The final-show audience size is approximate media wording; no personal fan attendance inferred.',
    content_sensitivity: 'Public group work and attributed public remarks only; no private member-player interaction inferred.',
    member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; this shared member-work topic can be discovered through local live access, a multi-stop trip, a later media report, or not at all depending on the fictional player’s dates, geography, work/school, funds and interests. No ticket outcome or member response is assumed.',
    date_precision: 'The article is timestamped Nov 26, 2007 at 22:30 JST and reports dated appearances on Nov 23, 24 and 25; Nov 25 includes three performances.',
    scope_note: 'One shared member-year topic with three verified reported activity dates. The five stops, including the Nov 25 triple-live, are not five member-year topics and do not establish individual audience contact.',
  };
  memberEvents.push(memberRow);

  member.source_ids = unique([...(member.source_ids ?? []), source.id]);
  const presenceRows = factsByDate.map((fact) => ({
    valid_from: null,
    valid_to: null,
    activity_presence_at: fact.date,
    interval_type: `date-specific public shared-unit performance presence reported at ${fact.venue}; not formal accession or continuous membership`,
    source_ids: [source.id],
    verification_status: 'Livedoor News reports Chocolove’s tour performance at this dated stop; activity presence is attributed to one contemporaneous media report.',
    scope: 'One dated public work point only; no continuous membership interval or individual fan encounter inferred.',
  }));
  member.membership_intervals_verified.push(...presenceRows);
  member.membership_years_verified = unique([...(member.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
  member.roster_source_status += '; H545 adds three source-limited Nov 23–25, 2007 Chocolove tour performance points; no continuous interval inferred.';
  member.event_count_by_verified_year['2007'] = (member.event_count_by_verified_year['2007'] ?? 0) + 1;
  member.member_event_candidates.push({ id: rowId, event_date: memberRow.event_date, event_year: 2007, kind: memberRow.kind, topic_group: topic, source_ids: memberRow.source_ids, verification_status: memberRow.verification_status, counted_toward_member_year_target: true });

  year.interval_source_ids = unique([...(year.interval_source_ids ?? []), source.id]);
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(topic);
  for (const fact of factsByDate) {
    year.supporting_date_facts.push({ fact_type: 'date_specific_public_activity_presence', date_value: fact.date, source_ids: [source.id], event_kind: memberRow.kind, topic_group: topic, status: 'Livedoor News contemporaneously reports the shared-unit tour performance at this dated stop.', interpretation: `${fact.label}; one shared annual topic only. The Nov 25 date includes three reported performances; no ticket or player access inferred.` });
  }
  year.supporting_date_facts.sort((a, b) => String(a.date_value).localeCompare(String(b.date_value)));
  const target = year.required_topic_count ?? year.reference_topic_count ?? 2;
  year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  year.coverage_status = year.counted_topic_count >= target ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';

  cohortPath.source_ids = unique([...(cohortPath.source_ids ?? []), source.id]);
  cohortPath.membership_intervals_verified ??= [];
  cohortPath.membership_intervals_verified.push(...presenceRows);
  cohortPath.membership_years_verified = unique([...(cohortPath.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
  cohortPath.verification_status ??= [];
  const pathNote = 'H545: three dated Chocolove live-house tour performance points, Nov 23–25, 2007; no continuous membership interval inferred.';
  if (Array.isArray(cohortPath.verification_status)) cohortPath.verification_status.push(pathNote);
  else cohortPath.verification_status += `; ${pathNote}`;

  stagedMember.source_ids = unique([...(stagedMember.source_ids ?? []), source.id]);
  stagedMember.membership_intervals_verified ??= [];
  stagedMember.membership_intervals_verified.push(...presenceRows);
  stagedMember.membership_years_verified = unique([...(stagedMember.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
  stagedMember.verification_status += `; ${pathNote}`;

  coverageCohort.member_event_candidate_record_count += 1;
  coverageCohort.member_event_candidate_ids.push(rowId);
  rosterCohort.roster_source_ids = unique([...(rosterCohort.roster_source_ids ?? []), source.id]);
  rosterCohort.date_specific_presence_fact_count += factsByDate.length;
  for (const fact of factsByDate) {
    roster.date_evidence.push({ member_id: performer.id, cohort_label: performer.cohort, cohort_path_labels: [performer.cohort], fact_type: 'date_specific_public_activity_presence', date_value: fact.date, date_precision: 'day', source_ids: [source.id], event_kind: memberRow.kind, topic_group: topic, status: `Contemporaneous Livedoor News report names Chocolove’s ${fact.label}.`, interpretation: `${fact.venue}; one dated public-work presence only. The Nov 25 triple-live is not three annual member topics; no individual attendance or continuous membership inferred.` });
  }
}

for (const member of coverage.members.filter((row) => performers.some((person) => person.id === row.id))) {
  const year = coverage.member_years.find((row) => row.member_id === member.id && row.year === 2007);
  ensure(member.event_count_by_verified_year?.['2007'] === year?.counted_topic_count, `H545 member-year and identity topic counts diverged for ${member.name_ja}.`);
}
coverage.member_years.sort((a, b) => a.year - b.year || a.member_id.localeCompare(b.member_id));
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.length - coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
coverage.updated_at = '2026-11-19';

roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((row) => row.fact_type === 'date_specific_public_activity_presence').length;
roster.counts.full_member_year_denominator = null;
roster.counts.full_roster_denominator = null;
roster.updated_at = '2026-11-19';
for (const cohort of roster.cohorts) cohort.date_presence_member_year_records = coverage.member_years.filter((row) => row.cohort_label === cohort.cohort_label || row.cohort_labels?.includes(cohort.cohort_label)).length;

const matrixRow = {
  id: 'H545',
  subject: 'Chocolove from AKB48首次live-house tour與11月25日同日三場演出',
  year_range: '2007-11-23/2007-11-25; Livedoor News report dated 2007-11-26 22:30 JST',
  claim_ids: [claim.id],
  claim_source: p.claims,
  research_status: '直接開啟同期Livedoor News完整報道／1來源／1主張／1三日tour事件／三位成員各1共享topic與3個日期presence，共9 date facts；0新identity/member-year。11月25日名古屋、世田谷及高田馬場三場；約300只指最終場媒體估算。',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Livedoor News 2007-11-26 22:30 JST報道Chocolove於11/23福岡BEAT STATION、11/24大阪SUNHALL演出；11/25 11:00名古屋今池Tiny 7、17:00武蔵工業大学世田谷校園學園祭、20:00高田馬場CLUB PHASE。最終場約300人及滿場為媒體說法，非核數；曲目、Photograph伴奏、成員公開回應及12/26 DVD預定均按報道歸屬。三人共享一個member-year topic，各有11/23、24、25三項date-presence；5個stop不拆成5個人年題材。0新identity/member-year、1 matrix gap；research-only，凍結v0.11/runtime/save/replay不變。',
  evidence: [
    `${p.sources}#AKB15-S2135`,
    `${p.claims}#AKB15-C2250`,
    `${p.events}#${eventId}`,
    `${p.memberEvents}#${topic}-three-members`,
    `${p.coverage}#2007-three-members-shared-tour-topic-and-nine-date-points`,
    `${p.roster}#2007-11-23-to-25-nine-date-points`,
    reportPath,
  ],
  note: '可讓玩家按出生地／所在地域、工作班表、學校日程與旅行預算選一場、多場或不參加；沒有實際票務條件、旅程用時或DVD後續可用性，所有玩家路徑仍未實作。',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const report = `# H545｜Chocolove from AKB48 首次 live-house tour 與同日三場演出

研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。

## 同期報道記錄的三日路線

Livedoor News於2007年11月26日22:30（JST）刊出翌日報道，辨識Chocolove from AKB48的三位成員為中西里菜、秋元才加、宮澤佐江，並記述她們的首次live-house tour在11月23日由福岡BEAT STATION開始，11月24日到大阪SUNHALL。11月25日行程尤其密集：11:00在名古屋・今池Tiny 7演出，之後前往東京，17:00參與武蔵工業大学世田谷校園學園祭，20:00在高田馬場CLUB PHASE演出。

報道稱高田馬場最終場約有300名觀眾且滿場；這是Livedoor News的約數與描述，沒有票房、場地核數或其他四場的入場數。最終場的報道曲目包括「メールの涙」、「明日は明日の君が生まれる」、「チョコレート」，另稱歌間穿插問答，最後由三人與三人編制樂隊Photograph合奏「Waves」。文中記錄巡演完結蛋糕及三位成員各自的公開回應：秋元才加表示這次比劇場演出更頻繁地移動、但很享受；宮澤佐江談到因此對樂隊和樂器產生興趣；中西里菜感謝live-house觀眾並請大家來年繼續支持。以上是媒體轉述，不延伸為私下性格或對玩家的對白。

文章亦稱巡演紀錄DVD預定12月26日發售，這只證明當時報道了發售計畫，不等於DVD如期推出、玩家買到或任何地區都可觀看。

## 成員年題材與資料分母

秋元才加、中西里菜、宮澤佐江各增加一筆共同的「首次live-house tour」2007題材，以及11月23、24、25三個有來源的活動日期點。11月25日雖然報道三場演出，仍只算同一個member-year topic；資料共加9筆date-presence，不增加identity或member-year記錄。三人的正式入團／離隊日期與連續在籍區間均未因此修改。

可玩敘事提案可讓人物按所在地、班表、課業與預算考慮選一站、嘗試多站、只去東京校園演出／live-house，或讀到事後報道而錯過現場。研究資料不提供票價、資格、抽選或轉乘用時，故不設固定成功率、不宣稱某種工作必然無法出席，也不以消費或疲勞作成就門檻；此提案尚未接入runtime。

## 來源界線與未知

- 唯一活動來源是2007-11-26 22:30 JST的同期Livedoor News報道；本文所有五站行程、場上內容、約300人及成員回應都明確歸屬該媒體。
- 約300人只指高田馬場CLUB PHASE最終場的媒體約數；沒有其他各站人數或完整旅客／粉絲名單。
- 沒有票價、入場資格、販售狀況、演出取消／變更紀錄、各地觀眾數或個別玩家可及性的資料。
- 12月26日DVD是刊文時的預定發售消息；其後發售、播放地區、購買與觀看狀況不在本批核證範圍。
- 成員反應只以簡短轉述保留媒體歸因，不重製訪談全文或推演私下感情。

## 入庫與驗收

新增1來源／1主張／1群體tour事件／3名共享member-work候選；每人新增一項2007題材及三個日期presence，共9 facts；不新增身份／member-year。新增1矩陣gap。累計2131 sources／2242 claims／1593群體事件資料列／5567 member candidates；421 identities／1304已知member-years（完整分母unknown）／3685 date facts；矩陣530列／529 checks／512 gaps／16 partial／2 reference-only／0 full／0 runtime-verified。指定驗證待跑。

## 來源

- [Livedoor News：Chocolove from AKB48「バンドに興味を持ちました」](https://news.livedoor.com/article/detail/3404221/)（2007-11-26 22:30 JST；同期活動報道。）
`;
write(reportPath, report);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
Object.assign(summary, {
  latest_research_batch: 'H545',
  latest_research_batch_note: 'H545 records the three-day Chocolove live-house tour from a directly opened Nov 26, 2007 media report. Each of the three named members receives one shared annual topic and dated presence slices for Nov 23–25; the Nov 25 triple-live is not split into three annual topics. Approximate 300 attendance is limited to the final Takadanobaba show and attributed to the outlet.',
  sources: 2131,
  claims: 2242,
  group_event_research_rows: 1593,
  member_event_candidates: 5567,
  history_matrix_rows: 530,
  history_matrix_checks: 529,
  history_matrix_gaps: 512,
  history_matrix_gap: 512,
  h545_sources_added: 1,
  h545_claims_added: 1,
  h545_group_events_added: 1,
  h545_member_event_candidates_added: 3,
  h545_shared_member_topic_rows_added: 3,
  h545_new_member_years_added: 0,
  h545_date_evidence_facts_added: 9,
  h545_identity_records_added: 0,
  h545_matrix_rows_added: 1,
  h545_runtime_changed: false,
  h545_validated: false,
  h545_validation_passed: 0,
  h545_validation_failed: 0,
  h545_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2131,
  latest_batch_claim_count: 2242,
  latest_batch_group_event_count: 1593,
  latest_batch_member_event_candidate_count: 5567,
  latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1,
  latest_batch_sources_reused: 0,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 3,
  latest_batch_new_member_years: 0,
  latest_batch_date_evidence_facts_added: 9,
  latest_batch_runtime_changed: false,
  latest_batch_save_changed: false,
  latest_batch_replay_changed: false,
  latest_batch_runtime_verified: false,
  latest_batch_counts: {
    sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0,
    member_event_rows_added: 3, member_event_rows_updated: 0, member_event_candidates_added: 3,
    member_event_candidates_counted: 3, member_years_added: 0, member_years_updated: 3,
    identities_added: 0, identities_updated: 3, date_presence_facts_added: 9, date_evidence_rows_added: 9,
    matrix_rows_added: 1, annual_topic_counts_added: 3,
  },
});

put(p.sources, sources);
put(p.claims, claims);
put(p.events, events);
put(p.memberEvents, memberEvents);
put(p.coverage, coverage);
put(p.staged, staged);
put(p.roster, roster);
put(p.matrix, matrix);
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H545', backup, added: { sources: 1, claims: 1, groupEvents: 1, memberEventRows: 3, memberYearTopics: 3, dateFacts: 9, matrixRows: 1 }, totals: { sources: 2131, claims: 2242, groupEvents: 1593, memberCandidates: 5567, dateFacts: 3685, matrixRows: 530, checks: 529, gaps: 512 }, runtimeChanged: false }));

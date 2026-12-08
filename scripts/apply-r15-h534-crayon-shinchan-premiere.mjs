import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root = process.cwd();
const batch = 'H534';
const backup = resolve(root, 'output/r15/backups/H534-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  inventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md', codex: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md', readme: 'README.md', report: 'docs/research/akb-2007-crayon-shinchan-premiere-stage-greeting-h534.md',
};
const backupPaths = Object.values(paths).filter((path) => path !== paths.report);
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const writeJson = (path, value) => writeText(path, JSON.stringify(value, null, 2) + '\n');
const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const prepend = (path, block) => {
  const previous = readText(path), content = block.trim();
  if (!previous.startsWith(content + '\n\n')) writeText(path, content + '\n\n' + previous);
};

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents), staged = readJson(paths.staged);
const coverage = readJson(paths.coverage), roster = readJson(paths.roster);
const matrix = readJson(paths.matrix), summary = readJson(paths.summary);
let validator = readText(paths.validator);
assert(summary.latest_research_batch === 'H533' && summary.h533_validated === true && summary.h533_validation_passed === 540,
  'H534 requires the validated H533 checkpoint (540/540).');
assert(sources.length === 2118 && claims.length === 2228 && events.length === 1584 && memberEvents.length === 5481 &&
  coverage.members.length === 421 && coverage.member_years.length === 1303 && coverage.counts.verified_member_year_denominator === null &&
  roster.date_evidence.length === 3645 && matrix.counts.rows === 518 && matrix.counts.checks === 517 && matrix.counts.gap === 500 && matrix.counts.runtime_verified_contracts === 0,
  'H534 pre-apply corpus counts changed; inspect and reconcile before continuing.');
assert(!matrix.rows.some((row) => row.id === batch) && !sources.some((row) => row.id === 'AKB15-S2123' || row.url === 'https://ameblo.jp/akihabara48/entry-10031124195.html') &&
  !claims.some((row) => row.id === 'AKB15-C2237') && !events.some((row) => row.id === 'akb-2007-crayon-shinchan-premiere-stage-greeting') &&
  !memberEvents.some((row) => row.id?.startsWith('akb15-member-h534-crayon-shinchan-')) && !existsSync(resolve(root, paths.report)),
  'H534 source, claim, event, member rows, matrix or report already exists; inspect instead of overwriting.');

if (existsSync(backup)) {
  for (const relative of backupPaths) {
    const saved = resolve(backup, relative.replaceAll('/', '__'));
    assert(existsSync(saved), 'H534 backup is incomplete: ' + relative);
    if (relative !== paths.validator) assert(hash(saved) === hash(resolve(root, relative)), 'H534 existing backup differs from unchanged pre-apply file: ' + relative);
  }
} else {
  mkdirSync(backup, { recursive: true });
  for (const relative of backupPaths) {
    const destination = resolve(backup, relative.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, relative), destination);
  }
}

const sourceId = 'AKB15-S2123', claimId = 'AKB15-C2237';
const eventId = 'akb-2007-crayon-shinchan-premiere-stage-greeting';
const topic = '2007_crayon_shinchan_movie_premiere_stage_greeting';
const people = [
  { name: '大島麻衣', id: 'akb-person:69638ebca3fb', cohortLabel: '1期', generation: 1 },
  { name: '今井優', id: 'akb-person:696e6351652c', cohortLabel: '2期', generation: 2 },
  { name: '浦野一美', id: 'akb-person:5b8b5d01ccba', cohortLabel: '1期', generation: 1 },
  { name: '野呂佳代', id: 'akb-person:956c0ecc3696', cohortLabel: '2期', generation: 2 },
].map((person) => {
  const member = coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  const stagedMember = staged.find((row) => row.id === person.id && row.name_ja === person.name);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohortLabel);
  const rosterCohort = roster.cohorts.find((row) => row.cohort_label === person.cohortLabel);
  const cohortPath = member?.cohort_memberships?.find((row) => row.cohort_label === person.cohortLabel);
  assert(member && stagedMember && cohort && rosterCohort && cohortPath, 'Cannot resolve canonical identity/cohort path for ' + person.name);
  assert(!member.member_event_candidates.some((row) => row.topic_group === topic), 'Duplicate H534 member topic for ' + person.name);
  assert(!member.membership_intervals_verified.some((row) => row.activity_presence_at === '2007-04-21'), 'Duplicate H534 dated presence for ' + person.name);
  return { ...person, member, stagedMember, cohort, rosterCohort, cohortPath, memberTopicId: 'akb15-member-h534-crayon-shinchan-' + person.id.split(':')[1] };
});
const imai = people.find((person) => person.name === '今井優');
assert(!imai.member.membership_years_verified.includes(2007) && !coverage.member_years.some((row) => row.member_id === imai.id && row.year === 2007),
  'H534 expects the dated 2007 public-activity point to add 今井優@2007 as a new source-limited member-year.');
assert(people.filter((person) => person.cohortLabel === '1期').length === 2 && people.filter((person) => person.cohortLabel === '2期').length === 2,
  'H534 active-name-to-cohort mapping changed.');

const source = {
  id: sourceId, title: 'AKB48 Official Blog：映画「クレヨンしんちゃん」初日舞台挨拶のお知らせ',
  url: 'https://ameblo.jp/akihabara48/entry-10031124195.html', published_at: null,
  publication_date_status: 'The opened post displays no individual publication timestamp; do not infer when a player could first have seen it.',
  retrieved_at: '2026-11-19', source_level: 'A_official_contemporaneous_event_announcement_directly_opened',
  observed_via: 'Directly opened on 2026-11-19. The AKB48 Official Blog names the film as 「映画 クレヨンしんちゃん 嵐を呼ぶ 歌うケツだけ爆弾！」, lists クレヨンフレンズ from AKB48 as 折井あゆみ、大島麻衣、今井優、浦野一美、野呂佳代, and announces an April 21 first-day 10:10am screening followed by a stage greeting at 日劇２（有楽町マリオン9階）. The announcement gives the screening time, not an exact stage-greeting start time, ticket price, booking route or access rules. AKB48 current official Chronicle S01 independently records the April 21 release and says all five participated in the premiere greeting.',
  retrieval_status: 'Directly opened official advance notice; named film, five planned participants, April 21 first-day 10:10am screening and 日劇２ venue visible. The post timestamp and ticket/access terms are not established.',
  content_sensitivity: 'public_group_film_promotion_and_stage_greeting; no private fan-member interaction asserted.',
  rights_status: 'Metadata and concise factual paraphrase only; no film still, blog image or full text copied.', claims: [claimId],
};
sources.push(source);
const officialChronicle = sources.find((row) => row.id === 'AKB15-S01');
assert(officialChronicle, 'Existing official AKB Chronicle source AKB15-S01 is required for as-run corroboration.');
officialChronicle.claims = Array.from(new Set([...(officialChronicle.claims ?? []), claimId]));
officialChronicle.observed_via = (officialChronicle.observed_via ?? '') + ' H534 directly reopened the current official chronology on 2026-11-19: its 2007-04-21 entry says the five named Crayon Friends from AKB48 participated in the premiere stage greeting. This is a current official retrospective, not a same-day as-run roster.';

const claim = {
  id: claimId,
  claim: 'AKB48 Official Blog的同期預告稱，電影「嵐を呼ぶ 歌うケツだけ爆弾！」在2007-04-21首映日，折井あゆみ、大島麻衣、今井優、浦野一美、野呂佳代五人以「クレヨンフレンズ from AKB48」名義出演日劇２一場10:10開始放映場次後的舞台問候。AKB48現行官方Chronicle另記電影於同日上映，並回顧五人實際參與首映舞台問候；兩者合併可支持活動完成及五人具名參與。預告沒有顯示刊登時間、票價、售票／抽選方法、容納人數或個別玩家到場。Chronicle另記折井あゆみ已於2007-01-25從AKB48畢業，因此本批不把她列為2007年現役AKB成員候選；其餘四人只作一項共享、日期限定的公開工作題材，不推定完整在籍區間、對粉絲發言或私人互動。',
  source_ids: [sourceId, 'AKB15-S01'], event_date: '2007-04-21', known_since: null,
  valid_from: null, valid_to: null,
  date_precision: 'Official current chronology dates the film premiere/release and stage-greeting participation to 2007-04-21. The contemporaneous announcement says the 10:10am screening was followed by the greeting; it does not give the greeting start time. The individual notice publication timestamp is unavailable.',
  verification_status: 'Directly opened contemporaneous AKB48 official advance notice and current official Chronicle retrospective. The notice names five participants and the venue/screening slot; the retrospective confirms all five participated. Access, ticketing, player exposure and exact greeting time remain unknown.',
  claim_type: 'AKB48_2007_CRAYON_SHINCHAN_FILM_PREMIERE_STAGE_GREETING', module: 'PUBLIC_MEDIA_WORK_AND_MEMBER_YEAR_TOPICS',
  sensitivity: 'normal', content_sensitivity: 'public_group_film_promotion; no private relationship inferred.',
  rights_status: 'Factual metadata and concise paraphrase only; no film, music, image or full announcement copied.',
  content_review_status: 'Use one shared group topic for the four members with source-supported AKB48 presence in 2007. Record 折井あゆみ as a named former member/unit participant because the official chronology records her graduation on 2007-01-25; do not count her as active in 2007. Do not invent cast dialogue, member-to-player response, fan consensus, admission odds, ticket price, booking route or attendance. Any character seeing the notice or going to the cinema is fictional and conditional; gameplay remains research-only.',
};
claims.push(claim);

const activeNames = people.map((person) => person.name);
const event = {
  id: eventId, generation: null, member_ids: people.map((person) => person.id), member_names_ja: activeNames,
  former_member_participant_names_ja: ['折井あゆみ'], event_date: '2007-04-21', known_since: null,
  kind: 'crayon_shinchan_movie_premiere_and_akb48_stage_greeting',
  title: '映画「クレヨンしんちゃん 嵐を呼ぶ 歌うケツだけ爆弾！」初日舞台挨拶',
  venue: '日劇２（有楽町マリオン9階）', source_ids: [sourceId, 'AKB15-S01'], claim_ids: [claimId],
  verification_status: 'The contemporaneous AKB48 Official Blog announces an April 21 first-day 10:10am screening followed by a stage greeting at 日劇２ and names five クレヨンフレンズ from AKB48; current official AKB48 Chronicle says the five participated. The screening time is not the greeting start time.',
  actual_attendance: 'The official retrospective confirms the five named unit participants took part. It does not state audience size or whether any fictional player attended.',
  event_access: 'The notice identifies a 10:10am screening and venue only. Ticket price, booking method, eligibility, capacity, seat allocation, sold-out status and individual access remain unknown.',
  scope_note: 'The event record links the four names with supported AKB48 activity presence in 2007. 折井あゆみ is preserved separately as a named クレヨンフレンズ participant/former member; the official chronology records her AKB48 graduation on 2007-01-25. This batch does not assert a complete unit roster or individual dialogue.',
  playability: 'research_only; a fictional character could conditionally notice a public cinema notice through an already established media route, compare a Saturday-morning screening with school, work, care and travel, seek ordinary film information, defer, decline, or encounter the event later through a permitted archive. No historical ticket route, price, player access, member contact or outcome is implemented or implied.',
};
events.push(event);

const memberTopics = people.map((person) => ({
  id: person.memberTopicId, generation: person.generation, cohort: person.cohortLabel, member_id: person.id,
  member_name_ja: person.name, event_date: '2007-04-21', announcement_date: null, known_since: null,
  kind: 'named_member_participation_in_crayon_shinchan_movie_premiere_stage_greeting',
  participation_role: 'The AKB48 Official Blog advance notice names this member among the five クレヨンフレンズ from AKB48 planned for the premiere stage greeting; the current official Chronicle confirms participation.',
  topic_group: topic, related_event_id: eventId, related_event_ids: [eventId], source_ids: [sourceId, 'AKB15-S01'], claim_ids: [claimId],
  verification_status: 'One source-linked shared 2007 public-work topic; official advance notice plus official retrospective. This does not establish a solo role, member dialogue or a player encounter.',
  content_sensitivity: 'public_group_film_promotion_and_stage_greeting; no private member-player relation or universal fan reaction inferred.',
  member_year_counted: true, research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; an eligible fictional character may encounter this through a sourced future media path, may be unavailable for a morning screening, live far away, defer or skip. No admission route, ticket economics or personal interaction is asserted.',
  date_precision: 'Official Chronicle dates the premiere and confirms participation on 2007-04-21. Official Blog says the 10:10am screening precedes the stage greeting; no exact greeting time is stated.',
  scope_note: 'One shared group work topic. Count one topic for each of the four active-year AKB48 participants; do not count former member 折井あゆみ as a 2007 active member. No continuous membership interval or complete unit roster is inferred.',
}));
memberEvents.push(...memberTopics);

const dateStatus = 'AKB48 Official Chronicle retrospectively names this member among the five participants in the 2007-04-21 film-premiere stage greeting; the same-day official blog announcement names the five-member unit. One date-specific public-work presence only; no formal accession or continuous interval inferred.';
for (const person of people) {
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: '2007-04-21',
    interval_type: 'named participation in one dated public film-premiere stage greeting; not a formal accession or continuous membership interval',
    source_ids: [sourceId, 'AKB15-S01'], verification_status: dateStatus,
    scope: 'One named public activity point only; does not establish formal membership boundaries, other event attendance, or a complete unit cast.',
  };
  person.member.source_ids = Array.from(new Set([...(person.member.source_ids ?? []), sourceId, 'AKB15-S01']));
  person.member.roster_source_status += '; H534 official 2007-04-21 film-premiere chronology names this member among participants; one dated public-work slice only, no continuous interval inferred';
  person.member.membership_intervals_verified.push(presence);
  person.member.membership_years_verified = Array.from(new Set([...(person.member.membership_years_verified ?? []), 2007])).sort((a, b) => a - b);
  person.member.event_count_by_verified_year['2007'] = (person.member.event_count_by_verified_year['2007'] ?? 0) + 1;
  person.member.member_event_candidates.push({ id: person.memberTopicId, event_date: '2007-04-21', event_year: 2007,
    kind: 'named_member_participation_in_crayon_shinchan_movie_premiere_stage_greeting', topic_group: topic,
    source_ids: [sourceId, 'AKB15-S01'], verification_status: memberTopics.find((row) => row.id === person.memberTopicId).verification_status,
    counted_toward_member_year_target: true });
  person.stagedMember.source_ids = Array.from(new Set([...(person.stagedMember.source_ids ?? []), sourceId, 'AKB15-S01']));
  person.stagedMember.verification_status += '; H534 official 2007-04-21 chronology records this member in the movie-premiere stage greeting; a date-specific public-activity point only';
  person.stagedMember.membership_intervals_verified ??= [];
  person.stagedMember.membership_intervals_verified.push(presence);
  person.stagedMember.membership_years_verified = Array.from(new Set([...(person.stagedMember.membership_years_verified ?? []), 2007])).sort((a, b) => a - b);
  person.cohortPath.source_ids = Array.from(new Set([...(person.cohortPath.source_ids ?? []), sourceId, 'AKB15-S01']));
  person.cohortPath.verification_status ??= [];
  if (Array.isArray(person.cohortPath.verification_status)) person.cohortPath.verification_status.push('H534: official chronology records one named 2007-04-21 film-premiere stage-greeting participation; no continuous membership interval inferred.');
  else person.cohortPath.verification_status += '; H534: official chronology records one named 2007-04-21 film-premiere stage-greeting participation; no continuous membership interval inferred.';
  person.cohortPath.membership_years_verified = Array.from(new Set([...(person.cohortPath.membership_years_verified ?? []), 2007])).sort((a, b) => a - b);
  person.cohortPath.membership_intervals_verified ??= [];
  person.cohortPath.membership_intervals_verified.push(presence);
  person.cohort.member_event_candidate_record_count += 1;
  person.cohort.member_event_candidate_ids.push(person.memberTopicId);
  person.rosterCohort.roster_source_ids = Array.from(new Set([...(person.rosterCohort.roster_source_ids ?? []), sourceId, 'AKB15-S01']));
  person.rosterCohort.date_specific_presence_fact_count += 1;
  person.rosterCohort.date_presence_member_year_records += person.name === '今井優' ? 1 : 0;
  roster.date_evidence.push({ member_id: person.id, cohort_label: person.cohortLabel, cohort_path_labels: [person.cohortLabel],
    fact_type: 'date_specific_public_activity_presence', date_value: '2007-04-21', date_precision: 'day',
    source_ids: [sourceId, 'AKB15-S01'], event_kind: 'named_member_participation_in_crayon_shinchan_movie_premiere_stage_greeting', topic_group: topic,
    status: dateStatus, interpretation: 'One source-linked shared public-work topic for this member in 2007; not formal accession, continuous membership, a solo role, dialogue or personal encounter.' });
}

for (const person of people) {
  const yearRow = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2007);
  if (yearRow) {
    yearRow.interval_source_ids = Array.from(new Set([...(yearRow.interval_source_ids ?? []), sourceId, 'AKB15-S01']));
    yearRow.counted_topic_count += 1;
    yearRow.counted_topic_ids.push(topic);
  } else {
    assert(person.name === '今井優', 'Unexpected missing 2007 member-year for ' + person.name);
    coverage.member_years.push({
      member_id: person.id, name_ja: person.name, year: 2007, interval_source_ids: [sourceId, 'AKB15-S01'], cohort_label: person.cohortLabel,
      counted_topic_count: 1, counted_topic_ids: [topic], generation: person.generation, assigned_priority_groups: [],
      reference_topic_count: 5, required_topic_count: 5, target_is_mandatory: false,
      coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search',
      id: person.id + '@2007', cohort_labels: [person.cohortLabel],
    });
    person.cohort.member_year_record_ids = Array.from(new Set([...(person.cohort.member_year_record_ids ?? []), person.id + '@2007']));
  }
}
coverage.member_years.sort((a, b) => a.year - b.year || a.member_id.localeCompare(b.member_id));
for (const cohort of coverage.cohorts) {
  cohort.known_verified_member_year_count = coverage.member_years.filter((row) => row.cohort_label === cohort.cohort_label || row.cohort_labels?.includes(cohort.cohort_label)).length;
}
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.length - coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
coverage.updated_at = '2026-11-19';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null;
roster.counts.full_roster_denominator = null;
roster.updated_at = '2026-11-19';
for (const cohort of roster.cohorts) cohort.date_presence_member_year_records = coverage.member_years.filter((row) => row.cohort_label === cohort.cohort_label || row.cohort_labels?.includes(cohort.cohort_label)).length;

const matrixRow = {
  id: batch, subject: '映画「クレヨンしんちゃん 嵐を呼ぶ 歌うケツだけ爆弾！」首映舞台問候：早場電影、成員公開工作與粉絲生活時間',
  year_range: '2007-04-21', claim_ids: [claimId], claim_source: paths.claims,
  research_status: '1同期AKB48官方Blog預告＋沿用官方Chronicle回顧／1主張／1首映舞台問候群體事件／4名具名現役年份成員共享題材／1新日期限定人年（今井優@2007）／4個日期presence事實；折井あゆみ保存為前成員出演名單，不列入現役人年。',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: '官方同期公告列出2007-04-21首映日10:10場次、上映後舞台問候、日劇２與五名クレヨンフレンズ；官方Chronicle回顧確認五人參與。10:10是電影放映場次時間，不是舞台問候開始時間。折井あゆみ已在2007-01-25畢業，留在前成員出演名單，不算2007現役AKB成員；只為大島麻衣、今井優、浦野一美、野呂佳代建立同一共享題材。今井優只有這一點可新增來源限定2007人年，其餘三人擴充既有人年。售票、票價、資格、容量、收看／到場及玩家得知時間unknown；角色可以因媒體可達、住址、學業／輪班／照護、交通與預算選擇留意、查詢、延期、略過或事後讀回憶，但全屬research-only。無成員對玩家的台詞／好感、無消費獎勵；runtime、存檔、replay及凍結v0.11未變。',
  evidence: [paths.sources + '#' + sourceId, paths.sources + '#AKB15-S01', paths.claims + '#' + claimId,
    paths.events + '#' + eventId, paths.memberEvents + '#4-shared-active-member-topics', paths.coverage + '#akb-person:696e6351652c@2007', paths.roster + '#2007-04-21-date-presence', paths.report],
  note: '同期預告的刊登時間、售票／抽選方法、價錢、場內座席與觀眾人數、個人玩家是否有消息或到場均unknown。',
};
matrix.rows.push(matrixRow);
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

const report = [
  '# H534｜映画「クレヨンしんちゃん」首映舞台問候：AKB48成員的電影公開工作', '',
  '**研究日期：2026-11-19｜狀態：research-only，沒有接入遊戲runtime、存檔或replay。**', '',
  '## 可核實史實', '',
  'AKB48 Official Blog的同期公告寫明電影「嵐を呼ぶ 歌うケツだけ爆弾！」於2007-04-21首映，列出「クレヨンフレンズ from AKB48」五名出演者：折井あゆみ、大島麻衣、今井優、浦野一美、野呂佳代。公告安排在日劇２（有楽町マリオン9階）10:10開始放映的場次結束後舉行舞台問候。這是放映場次時間；公告沒有說舞台問候確切幾點開始，也沒有顯示原始刊登時間、票價、售票／抽選規則或入場資格。', '',
  'AKB48現行官方Chronicle把電影上映與五人參與首映舞台問候列在同一個2007-04-21條目，因而可用官方回顧確認問候確實舉行及五人參與。Chronicle同一頁記載折井あゆみ於2007-01-25畢業；所以她留作該表演單位的具名出演者，但本批不把她列為當日現役AKB成員或新增2007人年。', '',
  '## 成員軸與索引', '',
  '新增大島麻衣、今井優、浦野一美、野呂佳代四筆共用團體題材。四人都由同期官方公告與現行官方回顧具名；沒有新增個人台詞、對粉絲的反應或私下互動。今井優的既有來源限定在籍證據截至2006年，本次官方具名參與提供一個2007-04-21日期點，新增一筆今井優@2007人年；不把單日活動延伸成連續在籍期。另三人只補進已核2007人年的題材。', '',
  '## 可轉化為玩家人生的原創遭遇草稿（未實作）', '',
  '若角色在2007年真的透過可建立的媒體或朋友路線看到預告，早場電影與放映後的舞台問候可以成為一道時間選擇：星期六上午是否有空、工作是否輪班、照護責任會否改變交通安排、遠距離交通與生活預算是否容許，可能比角色是不是AKB粉絲更先決定能否追查場次。角色也可以只為蠟筆小新電影留意、看過電影但不知道有AKB出演、無法確認入場辦法而放棄、延期再查、或多年後看官方年表補回記憶。', '',
  '這些選項是虛構玩家處境，不是2007觀眾調查，也不證明當年有任何特定售票渠道。除「預告」及「舞台問候曾舉行」外，玩家看到消息、買到票或到場均不成立為史實；事件暫不具備可實玩條件。', '',
  '## 登錄、驗收與缺口', '',
  '新增1來源／1主張／1群體事件／4名共享成員候選／1個新來源限定人年／4筆日期presence／1個矩陣缺口；0新身份。成員完整分母仍unknown。故事分支、角色曝光、售票與交通門檻仍research-only；沒有改runtime、0.11凍結資料、存檔或replay。', '',
  '來源：',
  '- [AKB48 Official Blog：電影初日舞台挨拶公告](https://ameblo.jp/akihabara48/entry-10031124195.html)（同期官方預告；刊登時間及售票規則未顯示）',
  '- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（現行官方回顧；2007-04-21列出上映及五人參與舞台問候，並列折井あゆみ於2007-01-25畢業）',
].join('\n');
writeText(paths.report, report + '\n');

// Extend cumulative windows so historical batch checks remain valid after H534.
let patchedValidator = validator.replaceAll("latestResearchBatch==='H533'", "(latestResearchBatch==='H533'||latestResearchBatch==='H534')");
patchedValidator = patchedValidator.replace("latestResearchBatch === 'H533') researchSummary.latest_research_batch", "latestResearchBatch === 'H533' || latestResearchBatch === 'H534') researchSummary.latest_research_batch");
patchedValidator = patchedValidator.replace(
  "requireValue(sources.length===2118&&claims.length===2228&&groupEvents.length===1584&&historyMatrix.counts.rows===518&&historyMatrix.counts.checks===517&&historyMatrix.counts.gap===500&&(latestResearchBatch==='H533'||latestResearchBatch==='H534')&&researchSummary.h533_sources_added===2",
  "requireValue(sources.length>=2118&&claims.length>=2228&&groupEvents.length>=1584&&memberEvents.length>=5481&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1303&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length>=3645&&historyMatrix.counts.rows>=518&&historyMatrix.counts.checks>=517&&historyMatrix.counts.gap>=500&&(latestResearchBatch==='H533'||latestResearchBatch==='H534')&&researchSummary.h533_sources_added===2");
const h534Check = [
  "check('H534 verifies the Crayon Shin-chan premiere stage greeting and distinguishes the former-member participant',()=>{",
  "const a=sources.find(x=>x.id==='AKB15-S2123'),official=sources.find(x=>x.id==='AKB15-S01'),c=claims.find(x=>x.id==='AKB15-C2237');",
  "const e=groupEvents.find(x=>x.id==='akb-2007-crayon-shinchan-premiere-stage-greeting'),r=historyMatrix.rows.find(x=>x.id==='H534');",
  "const rows=memberEvents.filter(x=>x.topic_group==='2007_crayon_shinchan_movie_premiere_stage_greeting');",
  "const report=readFileSync(resolve(root,'docs/research/akb-2007-crayon-shinchan-premiere-stage-greeting-h534.md'),'utf8');",
  "requireValue(a?.url==='https://ameblo.jp/akihabara48/entry-10031124195.html'&&a?.published_at===null&&a?.retrieval_status.includes('10:10am screening')&&a?.retrieval_status.includes('ticket/access terms are not established'),'H534 must preserve the directly opened official announcement limits.');",
  "requireValue(official?.source_level==='A_official_retrospective'&&official?.claims.includes('AKB15-C2237')&&official?.observed_via.includes('H534 directly reopened'),'H534 must reuse the official chronology as an explicitly retrospective confirmation.');",
  "requireValue(c?.event_date==='2007-04-21'&&c?.known_since===null&&c?.source_ids.join('|')==='AKB15-S2123|AKB15-S01'&&c?.claim.includes('折井あゆみ已於2007-01-25')&&c?.content_review_status.includes('do not count her as active in 2007'),'H534 claim must distinguish the former member and date certainty.');",
  "requireValue(e?.event_date==='2007-04-21'&&e?.member_ids.length===4&&e?.member_names_ja.join('|')==='大島麻衣|今井優|浦野一美|野呂佳代'&&e?.former_member_participant_names_ja.join('|')==='折井あゆみ'&&e?.playability.startsWith('research_only;')&&e?.event_access.includes('remain unknown'),'H534 event must list four active-year participants and separately preserve the former member.');",
  "requireValue(rows.length===4&&rows.every(x=>x.member_year_counted===true&&x.event_date==='2007-04-21'&&x.related_event_id===e.id&&x.source_ids.includes('AKB15-S2123')&&x.source_ids.includes('AKB15-S01'))&&rows.map(x=>x.member_name_ja).sort().join('|')==='今井優|大島麻衣|浦野一美|野呂佳代','H534 must add one shared, source-linked topic for exactly four active-year participants.');",
  "const i=coverageRaw.members.find(x=>x.id==='akb-person:696e6351652c'),y=coverageRaw.member_years.find(x=>x.id==='akb-person:696e6351652c@2007');",
  "requireValue(i?.membership_years_verified.includes(2007)&&i?.membership_intervals_verified.some(x=>x.activity_presence_at==='2007-04-21'&&x.source_ids.includes('AKB15-S2123'))&&y?.counted_topic_count===1&&y?.counted_topic_ids.includes('2007_crayon_shinchan_movie_premiere_stage_greeting'),'H534 must add only a source-limited 2007 person-year for Imai, not a continuous interval.');",
  "const facts=memberRosterRegister.date_evidence.filter(x=>x.topic_group==='2007_crayon_shinchan_movie_premiere_stage_greeting');",
  "requireValue(facts.length===4&&facts.every(x=>x.date_value==='2007-04-21'&&x.source_ids.includes('AKB15-S01'))&&coverageRaw.members.find(x=>x.name_ja==='折井あゆみ')?.membership_years_verified.includes(2007)!==true,'H534 must keep four date-specific facts and not add a 2007 active-year fact for Orii.');",
  "requireValue(r?.claim_ids.join('|')==='AKB15-C2237'&&r?.runtime_status==='gap'&&r?.runtime_verified===false&&r?.partial_mechanism_verified===false&&r?.tested_engine===null&&report.includes('research-only'),'H534 matrix/report must remain an unimplemented, research-only gap.');",
  "requireValue(sources.length===2119&&claims.length===2229&&groupEvents.length===1585&&memberEvents.length===5485&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1304&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3649&&historyMatrix.counts.rows===519&&historyMatrix.counts.checks===518&&historyMatrix.counts.gap===501&&latestResearchBatch==='H534'&&researchSummary.h534_sources_added===1&&researchSummary.h534_claims_added===1&&researchSummary.h534_group_events_added===1&&researchSummary.h534_member_event_candidates_added===4&&researchSummary.h534_new_member_years_added===1&&researchSummary.h534_date_evidence_facts_added===4&&researchSummary.h534_identity_records_added===0&&researchSummary.h534_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H534 totals and frozen runtime/save/replay boundary must match.');",
  '});',
].join('\n') + '\n';
assert(!patchedValidator.includes("latestResearchBatch === 'H533') researchSummary.latest_research_batch"), 'Could not extend validator latest-batch allowlist to H534.');
patchedValidator = patchedValidator.replace('const result = {', h534Check + 'const result = {');
patchedValidator = patchedValidator.replace('summary.h533_validation_scope = result.scope;',
  'summary.h533_validation_scope = result.scope;\nsummary.h534_validated = result.failed === 0;\nsummary.h534_validation_passed = result.passed;\nsummary.h534_validation_failed = result.failed;\nsummary.h534_validation_scope = result.scope;');
assert(patchedValidator !== validator && patchedValidator.includes("check('H534 verifies the Crayon Shin-chan premiere stage greeting"), 'Could not construct the H534 research-validator extension.');

const stats = '**現時總數：** ' + sources.length + '來源／' + claims.length + '主張／' + events.length + '群體事件／' + memberEvents.length + '成員候選；' + coverage.members.length + '身份／' + coverage.member_years.length + '已知人年（完整分母unknown）／' + roster.date_evidence.length + '日期事實；矩陣' + matrix.counts.rows + '列／' + matrix.counts.checks + ' checks／' + matrix.counts.gap + ' gap／' + matrix.counts.partial_mechanism + ' partial／' + matrix.counts.reference_study_only + ' reference-only／' + matrix.counts.fully_verified_contracts + ' full／0 runtime-verified。';
Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: batch, latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H534 records the 2007-04-21 Crayon Shin-chan film premiere stage greeting. The contemporaneous AKB48 blog notice lists five クレヨンフレンズ from AKB48 and a 10:10am screening followed by the greeting at 日劇２; current official Chronicle confirms all five participated. Former member 折井あゆみ is not counted in the 2007 active-member year. Four shared member topics, one new dated member-year for 今井優, four date facts; admission and player access remain unknown.',
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 4, shared_member_topic_groups: 1, member_years_added: 1, identities_added: 0, date_evidence_facts_added: 4, runtime_changed: false },
  latest_batch_sources_added: 1, latest_batch_sources_reused: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 4, latest_batch_member_event_rows_added: 4, latest_batch_member_event_candidates_added: 4, latest_batch_member_event_candidates_count: 4,
  latest_batch_member_event_candidates_counted: 4, latest_batch_member_years_added: 1, latest_batch_new_member_years: 1,
  latest_batch_new_member_year_names: ['今井優'], latest_batch_member_year_names: ['今井優'], latest_batch_member_year_pairs: ['今井優@2007'],
  latest_batch_member_topic_names: activeNames, latest_batch_existing_member_topic_year_pairs: ['大島麻衣@2007','浦野一美@2007','野呂佳代@2007'], latest_batch_completed_member_topics: 4,
  latest_batch_member_topic_groups_added: 1, latest_batch_topic_counts: { [topic]: 4 }, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0,
  latest_batch_date_evidence_facts_added: 4, latest_batch_date_presence_facts_added: 4, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Directly opened the contemporaneous AKB48 Official Blog notice and the current official AKB48 Chronicle retrospective; the retrospective confirms the five named participants. The blog timestamp and ticket/access route are not established.',
  latest_batch_note: 'Four active-year AKB48 members share one sourced topic; 折井あゆみ is preserved as a former-member participant. One 2007 member-year is added for 今井優 from this dated activity point only. Research-only.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.member_years.length, verified_member_year_denominator: null, member_date_evidence_facts: roster.date_evidence.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_partial_mechanism: matrix.counts.partial_mechanism,
  history_matrix_reference_only: matrix.counts.reference_study_only, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts, current_history_matrix: { ...matrix.counts },
  h534_sources_added: 1, h534_claims_added: 1, h534_group_events_added: 1, h534_member_event_candidates_added: 4,
  h534_new_member_years_added: 1, h534_date_evidence_facts_added: 4, h534_identity_records_added: 0, h534_runtime_changed: false,
  h534_validated: false, h534_validation_passed: null, h534_validation_failed: null,
  h534_validation_scope: 'R15 source/claim/event/member-year/member-candidate/matrix and frozen-version integrity only; not simulation or browser gameplay tests',
});
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.member_year_coverage.topic_target_distribution = Object.fromEntries([2, 5, 8].map((count) => [
  'target_' + count, coverage.member_years.filter((row) => row.required_topic_count === count).length,
]));
summary.member_year_coverage.pre_2023_member_years = coverage.member_years.filter((row) => row.year < 2023).length;
summary.member_year_coverage.pre_2023_member_years_with_at_least_two_topics = coverage.member_years.filter((row) => row.year < 2023 && row.counted_topic_count >= 2).length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.implementation.source_count = sources.length; summary.implementation.claim_count = claims.length; summary.implementation.early_group_event_research_rows = events.length;

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.memberEvents, memberEvents);
writeJson(paths.staged, staged); writeJson(paths.coverage, coverage); writeJson(paths.roster, roster); writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary); writeText(paths.validator, patchedValidator);
const reportLink = '[H534](docs/research/akb-2007-crayon-shinchan-premiere-stage-greeting-h534.md)';
const progress = '# H534｜映画「クレヨンしんちゃん」首映舞台問候（研究資料；待驗收）\n\n- ' + stats + '\n- 同期AKB48官方Blog公告與官方Chronicle回顧互相分工：前者提供五人、10:10場次、日劇２及上映後問候；後者回顧五人確實參與。折井あゆみ在2007-01-25已畢業，分列前成員；四名仍有2007活動證據的成員共用一個題材。\n- 新增1來源／1主張／1群體事件／4名成員候選／1個新人年（今井優@2007）／4日期presence／1矩陣gap；0新身份。票價、售票、資格、觀眾數、個人曝光與出席未知。\n- 研究稿：' + reportLink + '；套用前備份：output/r15/backups/H534-2026-11-19-preapply/。Research-only，runtime／存檔／replay／凍結v0.11不變。\n- 指定 `node scripts/validate-r15-research.mjs` 待執行；不得以研究驗收聲稱已接入可玩流程。\n\n### 未完成／下一步\n\n- 先跑指定研究驗證器；其後去重並續查2007年不同公開媒介／地域工作，不能硬湊獨立成員名場面。';
const task = '## H534｜映画「クレヨンしんちゃん」首映舞台問候\n\n- [x] 核對同期AKB48官方公告及官方Chronicle回顧，分清預告／實際舉行與五名出演者。\n- [x] 新增1來源／1主張／1群體事件／4筆共享成員題材／今井優@2007新來源限定人年／4個date-presence／1矩陣gap；折井あゆみ單列前成員，不計2007現役人年。\n- [x] 更新canonical成員、cohort、日期及交接索引，建立套用前備份與可重跑批次腳本；runtime／save／replay／0.11未改。\n- [ ] 執行 `node scripts/validate-r15-research.mjs` 並記錄實際結果。\n\n';
const inventory = '## H534新增來源｜電影首映舞台問候與AKB48成員公開工作\n\n- **AKB15-S2123**：[AKB48 Official Blog：映画「クレヨンしんちゃん」初日舞台挨拶のお知らせ](https://ameblo.jp/akihabara48/entry-10031124195.html)；A級同期官方預告，直讀確認2007-04-21、10:10電影場次後問候、日劇２及五名クレヨンフレンズ；原頁刊登時間、票務及門票未知。\n- 沿用**AKB15-S01**官方Chronicle現行回顧確認五人參與、折井あゆみ已於2007-01-25畢業。\n- H534新增1來源／1主張／1群體事件／4成員候選／1新人年／4日期事實／1矩陣gap；0新身份，research-only。研究稿：' + reportLink + '\n\n';
const handoff = '## Latest research checkpoint — H534 (validator pending)\n\nH534 researches the 2007-04-21 premiere stage greeting for 映画「クレヨンしんちゃん 嵐を呼ぶ 歌うケツだけ爆弾！」. The contemporaneous AKB48 Official Blog directly lists five クレヨンフレンズ, a 10:10am screening followed by the greeting, and 日劇２; current official Chronicle confirms the five participated. It also records 折井あゆみ’s Jan. 25 graduation, so she remains a former-member participant and is not counted as an active 2007 member. Four shared topic rows were added for 大島麻衣、今井優、浦野一美、野呂佳代; one point-in-time member-year was added for 今井優 and four date-presence facts. Totals: ' + stats + '\n\nReport: ' + reportLink + '. Pre-apply backup: output/r15/backups/H534-2026-11-19-preapply/. Run only `node scripts/validate-r15-research.mjs`; its result is pending. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next resume by running the designated validator, then continue to a deduplicated 2007 public media or regional topic.\n';
prepend(paths.progress, progress); prepend(paths.tasks, task); prepend(paths.inventory, inventory);
prepend(paths.researchReport, handoff); prepend(paths.codex, handoff); prepend(paths.debug, handoff); prepend(paths.readme, handoff);
console.log(JSON.stringify({ batch, backup, source: sourceId, claim: claimId, event: eventId, memberTopics: memberTopics.length, newMemberYears: 1, dateFacts: 4, totals: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateEvidence: roster.date_evidence.length, matrix: matrix.counts } }, null, 2));

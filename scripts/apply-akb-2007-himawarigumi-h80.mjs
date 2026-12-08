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

const dir = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const S = { concept: 'AKB15-S518', schedule: 'AKB15-S519', witness: 'AKB15-S520' };
const C = { concept: 'AKB15-C500', schedule: 'AKB15-C501', witness: 'AKB15-C502' };
const ids = {
  concept: 'akb-2007-himawarigumi-double-standby-announcement',
  schedule: 'akb-2007-himawarigumi-boku-no-taiyo-opening-schedule-and-ticket-change',
  opening: 'akb-2007-himawarigumi-boku-no-taiyo-opening-performance',
  birthday: 'akb-2007-sato-natsuki-opening-night-birthday-segment',
};

const newSources = [
  {
    id: S.concept,
    title: 'AKB48 Official Blog：ひまわり組公演の仕組みとダブルスタンバイ',
    url: 'https://ameblo.jp/akihabara48/entry-10035630766.html',
    published_at: '2007-06-04',
    publication_date_status: 'Official blog post date verified from the contemporaneous page record; date only is stored because the retrieved text does not expose a stable timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_performance_format_announcement',
    observed_via: 'Read the official AKB48 blog announcement. It defines ひまわり組 as Team A and Team K members in one performance, with 16 performers and double standby for all unit songs; paired members learned the same choreography and the onstage performers could differ by date. The manager presents new unit/MC combinations and coverage during media work as the rationale. The post also says some theater research students from a recent audition would take part after graduation-related schedule changes. These are official statements and a stated rationale, not independently measured quality or a complete cast list.',
    content_sensitivity: 'public_professional_performance_format; no private reactions inferred',
    claims: [C.concept],
  },
  {
    id: S.schedule,
    title: 'AKB48 Official Blog：ひまわり組「僕の太陽」初日メンバー、日程及び劇場入場規則',
    url: 'https://ameblo.jp/akihabara48/entry-10037698564.html',
    published_at: '2007-06-24',
    publication_date_status: 'Official blog contemporaneous publication date verified; the source record stores date-level precision.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_performance_schedule_and_ticket_notice',
    observed_via: 'Read the official schedule and ticket notice. It gives the 2007-07-01 18:00 first performance of 「僕の太陽」, names 16 planned opening performers, lists additional dates, and states that theater ticket prices change from July 1 and that the purchaser must be the person entering. This proves the published schedule and announced rule, not that every named person appeared, that any player bought a ticket, or that a ticket was available to a particular player.',
    content_sensitivity: 'public_schedule_and_historical_ticket_rule; no access probability inferred',
    claims: [C.schedule],
  },
  {
    id: S.witness,
    title: 'AKB48＠メモリスト：2007年7月1日ひまわり組「僕の太陽」初日速報レポート',
    url: 'https://akb48.blog.fc2.com/blog-entry-618.html',
    published_at: '2007-07-01T23:50:00+09:00',
    publication_date_status: 'The page displays a 2007-07-01 23:50 JST publication timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_single_attendee_report',
    observed_via: 'Read the same-night fan report. It says the performance took place and describes a 佐藤夏希 birthday segment; the reporter also notes 小嶋陽菜 appeared despite not being on the published opening-day list. The report contains uncertainty markers and subjective stage reviews. Use it only as one attendee’s dated account: it is not a full cast ledger, universal fan reaction, or an authentic quotation source for new dialogue.',
    content_sensitivity: 'single_attendee_testimony; preserve attribution and uncertainty; paraphrase; do not infer private interaction',
    claims: [C.witness],
  },
];

const newClaims = [
  {
    id: C.concept,
    claim: 'AKB48 Official Blogの2007-06-04告知は、ひまわり組をTeam A・Team K合同の公演とし、16人で出演、全ユニット曲をダブルスタンバイにする計画を説明する。ペアが同じ振付を覚え、出演者は公演日によって異なる。運営は新しいユニット／MCの組合せと、取材・収録時も16人編成を保つことを導入理由として記した。また、卒業等の予定変更を受け、直近のオーディション合格者から劇場研究生も参加すると予告した。これは公式の仕組みと説明であり、個々の全公演出演や効果を実証する資料ではない。',
    source_ids: [S.concept],
    event_date: '2007-06-04',
    known_since: '2007-06-04',
    date_precision: 'official contemporaneous announcement; date-level precision',
    verification_status: 'verified_official_announcement_of_mixed_team_format_and_double_standby; complete_cast_and_outcome_not_established',
    scope: 'Count the format announcement as one group topic. Do not infer every Team A/K member participated, that the stated stability goal was achieved at every show, or that a particular player could attend. Keep the official rationale attributed to the theater manager.',
  },
  {
    id: C.schedule,
    claim: 'AKB48 Official Blogは2007-06-24、ひまわり組「僕の太陽」初日を7月1日18時と告知し、初日出演予定16人を列記した。7月1日からの劇場公演料金変更（一般男性3,000円、一般女性・小中高生2,000円）と、チケット購入者本人のみ入場可という規則も告知した。これは公演前の公式予定・規則であり、列記された全員が実際に出演したこと、購入可能性、プレイヤーの当落を示すものではない。',
    source_ids: [S.schedule],
    event_date: '2007-07-01',
    known_since: '2007-06-24',
    date_precision: 'event date and start time announced in a 2007-06-24 official post; event completion verified separately',
    verification_status: 'verified_official_schedule_and_historical_price_identity_entry_rule; individual attendance_unverified',
    scope: 'Preserve the 16 names as the announced opening lineup. Historical prices are the published categories for this notice only. The purchaser-identity rule means no invented transfer workaround. Do not infer a lottery, ticket availability, actual purchase, or attendance.',
  },
  {
    id: C.witness,
    claim: '2007-07-01 23:50 JSTに公開された同日観演レポートは、ひまわり組「僕の太陽」初日公演が行われたと記し、公式告知の18時予定に対して筆者は19時10分開始、20時59分終了と記録する。差の理由は未確認である。同記事は佐藤夏希の生誕祭段落を掲載し、小嶋陽菜が初日予定リストにいなかったにもかかわらず一部に登場したと報告する。後者は単独観演者の記録であり、全出演者一覧ではない。曲名メモには暫定／不確実の表示があり、舞台評価は筆者個人の感想である。',
    source_ids: [S.witness],
    event_date: '2007-07-01',
    known_since: '2007-07-01',
    date_precision: 'same-day attendee report timestamped 23:50 JST; exact time of the described moments is not separately recorded',
    verification_status: 'single_contemporaneous_attendee_report; event_occurrence_and_described_moments_attributed; start_time_conflict_with_advance_notice_unresolved; full_cast_and_other_audience_reactions_unknown',
    scope: 'Use the birthday segment and unscheduled appearance as attributed fan-report memories, not universal fan experience. Do not reproduce dialogue as verified quotation, make a real member address the player, or use one report as a complete attendance or cast record.',
  },
];

const lineup = ['秋元才加', '板野友美', '大島優子', '小野恵令奈', '河西智美', '倉持明日香', '佐藤亜美菜', '佐藤夏希', '篠田麻里子', '高橋みなみ', '中西里菜', '野呂佳代', '前田敦子', '増田有華', '峯岸みなみ', '宮澤佐江'];
const allPeople = [
  ...read(`${chronology}/staged-members.json`),
  ...read(`${dir}/member-discoveries.json`),
];
const personByName = new Map(allPeople.map((person) => [person.name_ja, person]));
const lineupPeople = lineup.map((name) => personByName.get(name));
const kojiharu = personByName.get('小嶋陽菜');
const nacchi = personByName.get('佐藤夏希');
if (lineupPeople.some((person) => !person) || !kojiharu || !nacchi) throw new Error('An officially listed or contemporaneously reported member is missing from the shared 1–22 cohort roster.');

const scheduledNames = new Set(lineup);
const eventSchedule = {
  id: ids.schedule,
  generation: null,
  member_ids: lineupPeople.map((person) => person.id),
  member_names_ja: lineup,
  event_date: '2007-07-01',
  known_since: '2007-06-24',
  kind: 'himawarigumi_first_stage_schedule_and_theater_ticket_rule',
  source_ids: [S.schedule],
  claim_ids: [C.schedule],
  verification_status: 'officially_announced_date_time_scheduled_lineup_price_change_and_purchaser_identity_rule; individual_performance_not_proven_by_schedule',
  actual_attendance: 'not_applicable_to_schedule_notice; source is an advance schedule, not a ticket ledger or attendance report',
  scope_note: 'The 16 named members are the official planned opening lineup. A same-night attendee later recorded 小嶋陽菜 appearing despite her absence from that list, so keep plan and reported actual cast distinct.',
  playability: 'research_only; a future runtime could expose a date choice, fare/time-off constraints and an after-the-fact report, but historical ticket availability and player eligibility are unknown',
};
const groupEvents = [
  {
    id: ids.concept,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2007-06-04',
    known_since: '2007-06-04',
    kind: 'team_a_team_k_mixed_himawarigumi_double_standby_announcement',
    source_ids: [S.concept],
    claim_ids: [C.concept],
    verification_status: 'verified_official_announcement_of_16_person_mixed_format_and_daily_double_standby_plan',
    actual_attendance: 'not_applicable_announcement',
    scope_note: 'The announcement describes a plan and its stated rationale; it does not establish a complete participating roster or show-by-show completion.',
    playability: 'research_only; could support a choice to sample a mixed-team show, wait for a familiar performer, or follow later reports; no path is implemented in runtime',
  },
  eventSchedule,
  {
    id: ids.opening,
    generation: null,
    member_ids: [kojiharu.id, nacchi.id],
    member_names_ja: ['小嶋陽菜', '佐藤夏希'],
    event_date: '2007-07-01',
    known_since: '2007-07-01',
    kind: 'himawarigumi_boku_no_taiyo_first_performance_reported_completed',
    source_ids: [S.schedule, S.witness],
    claim_ids: [C.schedule, C.witness],
    verification_status: 'official_advance_notice_plus_one_same_night_attendee_report; no complete_actual_cast_or_ticket_ledger',
    actual_attendance: 'One attendee reports the performance began at 19:10 and ended at 20:59, compared with the official 18:00 advance schedule; the reason for the discrepancy is unknown. The report also says 小嶋陽菜 appeared though she was not listed for the opening date. This is not an audited performance log.',
    scope_note: 'Event completion is supported by a same-night public report. The difference between the announced 18:00 and attendee-reported 19:10 start remains unresolved. The attendee account includes uncertain song notes and subjective evaluation; the official lineup is a schedule, not a claim that all sixteen named people appeared.',
    playability: 'research_only; player may attend if independently eligible and able, hear of it later, miss it because of school/work/travel, or remain uninterested; no player attendance is presumed',
  },
  {
    id: ids.birthday,
    generation: 2,
    member_ids: [nacchi.id],
    member_names_ja: ['佐藤夏希'],
    event_date: '2007-07-01',
    known_since: '2007-07-01',
    kind: 'member_birthday_celebration_reported_during_himawarigumi_opening',
    source_ids: [S.witness],
    claim_ids: [C.witness],
    verification_status: 'single_same_night_attendee_report_of_public_stage_segment; no official transcript or second witness added',
    actual_attendance: 'The attendee describes a birthday segment; do not generalize the crowd response or transcribe dialogue as verified quotation.',
    scope_note: 'This is a separate public celebration topic for 佐藤夏希 within the same opening performance, not a claim of a private member-player relationship.',
    playability: 'research_only; the moment can be learned through the show or a later report, or missed; do not force a birthday encounter for every player',
  },
];

const generationOf = (person) => Number(String(person.cohort).match(/^([\d.]+)期$/)?.[1] ?? 0);
const memberCandidate = (person, { kind, sourceId, claimId, topicGroup, eventId, knownSince, verification, scope }) => {
  const generation = generationOf(person);
  if (!generation) throw new Error(`No numeric intake generation for ${person.name_ja} (${person.cohort}).`);
  const priority = (person.research_priority_groups ?? []).includes('historical_kami8');
  return {
    id: `akb15-member-2007-himawarigumi-${topicGroup}-${person.id.split(':')[1]}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: person.name_ja,
    event_date: '2007-07-01',
    known_since: knownSince,
    kind,
    topic_group: topicGroup,
    related_event_id: eventId,
    source_ids: [sourceId],
    claim_ids: [claimId],
    verification_status: verification,
    content_sensitivity: 'public_professional_performance_or_public_fan_report; no private response, familiarity or member affection inferred',
    member_year_counted: true,
    research_target_tier: priority
      ? 'historical_kami8_priority_8_topics'
      : generation >= 1 && generation <= 7
        ? 'generation_1_to_7_5_topics'
        : 'other_generations_2_topics',
    playability: 'research_only; player exposure, eligibility, ticket availability, attendance and runtime choice are unverified',
    date_precision: 'scheduled or reported performance date 2007-07-01; distinguish announcement time from the later attendee report',
    scope_note: scope,
  };
};

const openingTopic = 'himawarigumi_boku_no_taiyo_opening_2007-07-01';
const memberEvents = lineupPeople.map((person) => memberCandidate(person, {
  kind: 'named_member_in_official_first_day_performance_schedule_candidate',
  sourceId: S.schedule,
  claimId: C.schedule,
  topicGroup: openingTopic,
  eventId: ids.schedule,
  knownSince: '2007-06-24',
  verification: 'official_advance_schedule_names_member_for_opening; schedule_vs_actual_appearance_unresolved',
  scope: 'This row records a dated public schedule topic for the member and supports only the announced lineup. It does not claim the member personally appeared, that the player attended, or that the player could obtain entry.',
}));
memberEvents.push(memberCandidate(kojiharu, {
  kind: 'named_member_in_same_night_attendee_performance_report_candidate',
  sourceId: S.witness,
  claimId: C.witness,
  topicGroup: openingTopic,
  eventId: ids.opening,
  knownSince: '2007-07-01',
  verification: 'single_same_night_attendee_reports_member_appeared_despite_not_being_on_the_official_opening_schedule; no independent cast ledger',
  scope: 'One attendee reports 小嶋陽菜 appearing during the performance though she was not on the advance list. Keep this attributed report distinct from the official scheduled lineup; it is not a complete cast record.',
}));
memberEvents.push(memberCandidate(nacchi, {
  kind: 'member_public_birthday_stage_segment_report_candidate',
  sourceId: S.witness,
  claimId: C.witness,
  topicGroup: 'sato_natsuki_birthday_segment_2007-07-01',
  eventId: ids.birthday,
  knownSince: '2007-07-01',
  verification: 'single_same_night_attendee_reports_public_birthday_segment; details_and_dialogue_not_independently_corroborated',
  scope: 'A separate public birthday-celebration topic during the opening show, as described by one attendee. Paraphrase only; do not make a real member address the player or imply a private bond.',
}));

const presenceFor = (person, sourceId, verification, scope) => ({
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2007-07-01',
  interval_type: 'date-specific public performance schedule or attendee report; no continuous membership interval inferred',
  source_ids: [sourceId],
  verification_status: verification,
  scope,
});
const appendUniqueText = (prior, addition) => [...new Set([...(Array.isArray(prior) ? prior : prior ? [prior] : []), addition])].join('; ');
const mergePresence = (intervals, addition) => {
  const previous = intervals.filter((row) => row.activity_presence_at === addition.activity_presence_at);
  const merged = previous.length ? {
    ...previous[0],
    source_ids: [...new Set([...previous.flatMap((row) => row.source_ids ?? []), ...addition.source_ids])],
    verification_status: appendUniqueText(previous.flatMap((row) => row.verification_status ? [row.verification_status] : []), addition.verification_status),
    scope: appendUniqueText(previous.flatMap((row) => row.scope ? [row.scope] : []), addition.scope),
  } : addition;
  return [...intervals.filter((row) => row.activity_presence_at !== addition.activity_presence_at), merged];
};
const stagedPeople = read(`${chronology}/staged-members.json`);
const discoveredPeople = read(`${dir}/member-discoveries.json`);
for (const name of new Set([...lineup, '小嶋陽菜', '佐藤夏希'])) {
  const person = stagedPeople.find((row) => row.name_ja === name) ?? discoveredPeople.find((row) => row.name_ja === name);
  if (!person) throw new Error(`Expected shared roster or source-discovered member record for ${name}.`);
  const sourceId = scheduledNames.has(name) ? S.schedule : S.witness;
  const verification = scheduledNames.has(name)
    ? 'official_2007-06-24_opening_schedule_names_the_member_for_2007-07-01; planned_cast_only_not_individual_attendance'
    : 'single_2007-07-01_attendee_report_names_the_member_as_appearing; individual_presence_reported_not_independently_corroborated';
  const scope = scheduledNames.has(name)
    ? 'The official advance schedule is a date-specific public-activity record. It supports the announced role and membership year only; it does not prove the member actually performed or any continuous membership interval.'
    : 'One contemporaneous attendee reports this date-specific appearance. Preserve attribution; do not infer continuous membership before or after this date.';
  const interval = presenceFor(person, sourceId, verification, scope);
  const intervals = person.membership_intervals_verified ?? [];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2007])].sort((a, b) => a - b);
  person.membership_intervals_verified = mergePresence(intervals, interval);
  person.source_ids = [...new Set([...(person.source_ids ?? []), sourceId])];
  person.verification_status = appendUniqueText(person.verification_status, `H80 ${verification}`);

  for (const path of person.cohort_memberships ?? []) {
    if (path.cohort_label !== person.cohort) continue;
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2007])].sort((a, b) => a - b);
    path.membership_intervals_verified = mergePresence(path.membership_intervals_verified ?? [], interval);
    path.source_ids = [...new Set([...(path.source_ids ?? []), sourceId])];
    path.verification_status = [...new Set([...(Array.isArray(path.verification_status) ? path.verification_status : path.verification_status ? [path.verification_status] : []), `H80 ${verification}`])];
  }
}
write(`${chronology}/staged-members.json`, stagedPeople);
write(`${dir}/member-discoveries.json`, discoveredPeople);

write(`${dir}/sources.json`, upsert(read(`${dir}/sources.json`), newSources));
write(`${dir}/claims.json`, upsert(read(`${dir}/claims.json`), newClaims));
write(`${dir}/events.json`, upsert(read(`${dir}/events.json`), groupEvents));
write(`${dir}/member-events.json`, upsert(read(`${dir}/member-events.json`), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H80',
  subject: '2007 ひまわり組「僕の太陽」混編、首演排程與不同出演記錄',
  year_range: '2007',
  claim_ids: [C.concept, C.schedule, C.witness],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '官方告知只作Team A／Team K混編、16人與double standby制度；6月24日官方首日名單是排程，不視作每人已登台。7月1日單一同期觀演者確認演出及佐藤夏希生誕祭，並稱小嶋陽菜有出場但不在公告名單；此差異必須保留來源層級，不作完整cast。官方排程18時與觀演者記錄19時10分開演並列，原因unknown。官方同時列出票價變更及購票本人入場規則。日期、生活／工作可行性可形成自由選擇；玩家是否知道、買到票或到場皆未知，保持免費旁觀、延期、錯過及不觸發。18筆候選是18個人／題材群組（首演題材17名，佐藤夏希生日段另列），倉持明日香與佐藤亜美菜只新增2007日期存在切片，不推入團日／連續年資。research-only，runtime及browser未驗收。',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length - 1;
matrix.counts.rows = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  sources_added: newSources.map((row) => row.id),
  claims_added: newClaims.map((row) => row.id),
  group_events_added: groupEvents.map((row) => row.id),
  member_event_candidate_rows_added: memberEvents.length,
  unique_member_topic_groups_added: new Set(memberEvents.map((row) => `${row.member_id}|${row.topic_group}`)).size,
  '2007_presence_slices': [...new Set([...lineup, '小嶋陽菜', '佐藤夏希'])].length,
  newly_added_member_year_names: ['倉持明日香', '佐藤亜美菜'],
  acceptance: acceptance.id,
}, null, 2));

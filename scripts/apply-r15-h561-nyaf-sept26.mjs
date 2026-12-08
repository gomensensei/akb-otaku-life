import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const backup = resolve(root, 'output/r15/backups/H561-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-nyaf-javits-q-and-a-mini-live-h561.md';
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`, memberEvents: `${data}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, staged: `${chronology}/staged-members.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const allPaths = [...Object.values(paths), reportPath, ...docs];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), memberEvents = json(paths.memberEvents);
const coverage = json(paths.coverage), staged = json(paths.staged), roster = json(paths.roster), matrix = json(paths.matrix), summary = json(paths.summary);
ensure(summary.latest_research_batch === 'H560' && summary.h560_validated === true && summary.h560_validation_passed === 567 && summary.h560_validation_failed === 0, 'H561 requires the validated H560 baseline.');
ensure(sources.length === 2160 && claims.length === 2264 && events.length === 1607 && memberEvents.length === 5586 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3704 && matrix.counts.rows === 545 && matrix.counts.checks === 544 && matrix.counts.gap === 527, 'H561 baseline changed; inspect before applying.');
ensure(!sources.some((row) => ['AKB15-S2165', 'AKB15-S2166'].includes(row.id)) && !claims.some((row) => row.id === 'AKB15-C2273') && !events.some((row) => row.id === 'akb-2009-new-york-anime-festival-javits-sept26') && !memberEvents.some((row) => row.topic_group === 'akb_2009_nyaf_javits_sept26_shared_topic') && !matrix.rows.some((row) => row.id === 'H561'), 'H561 destination is occupied.');

mkdirSync(backup, { recursive: true });
for (const path of unique(allPaths)) {
  if (!existsSync(resolve(root, path))) continue;
  const target = resolve(backup, path);
  mkdirSync(dirname(target), { recursive: true });
  if (existsSync(target)) ensure(readFileSync(target).equals(readFileSync(resolve(root, path))), `H561 backup differs from the current baseline: ${path}`);
  else copyFileSync(resolve(root, path), target);
}

const officialId = 'AKB15-S2165', reportId = 'AKB15-S2166', claimId = 'AKB15-C2273';
const eventId = 'akb-2009-new-york-anime-festival-javits-sept26';
const topic = 'akb_2009_nyaf_javits_sept26_shared_topic';
const names = ['板野友美', '北原里英', '小嶋陽菜', '佐藤亜美菜', '高橋みなみ', '前田敦子', '峯岸みなみ', '宮崎美穂', '秋元才加', '小野恵令奈', '大島優子', '宮澤佐江'];
const ids = {
  '板野友美': 'akb-person:58aae5951bd8', '北原里英': 'akb-person:b44351c409fd', '小嶋陽菜': 'akb-person:d49b6f930135', '佐藤亜美菜': 'akb-person:4be98a066377',
  '高橋みなみ': 'akb-person:b74d55ad9b06', '前田敦子': 'akb-person:6df6b6046973', '峯岸みなみ': 'akb-person:268d09987699', '宮崎美穂': 'akb-person:10c4d382c1d4',
  '秋元才加': 'akb-person:b264a34e48ed', '小野恵令奈': 'akb-person:d97b20b602bd', '大島優子': 'akb-person:1cf17106cc30', '宮澤佐江': 'akb-person:6e30a19da54e',
};
const qAndA = new Set(['高橋みなみ', '小嶋陽菜', '前田敦子', '秋元才加', '大島優子', '宮澤佐江']);
const members = names.map((name) => ({ name, id: ids[name], row: `akb15-member-h561-nyaf-javits-${ids[name].split(':')[1]}` }));
for (const member of members) {
  const identity = coverage.members.find((row) => row.id === member.id && row.name_ja === member.name);
  const year = coverage.member_years.find((row) => row.member_id === member.id && row.year === 2009);
  ensure(identity && year && !year.counted_topic_ids.includes(topic) && !memberEvents.some((row) => row.member_id === member.id && row.topic_group === topic), `Canonical identity/year unavailable or duplicate topic exists: ${member.name}`);
}
ensure(sources.some((row) => row.id === 'AKB15-S506' && row.url === 'https://newyork-tokyo.com/akb48/') && events.some((row) => row.id === 'akb-2009-new-york-webster-hall-concert-completed'), 'H561 requires the existing, separate Webster Hall record.');

sources.push(
  {
    id: officialId, title: 'AKB48 Official Blog：「秋のAKB48」—NYAF與紐約遠征預告',
    url: 'https://ameblo.jp/akihabara48/entry-10337710158.html', published_at: null,
    publication_date_status: 'The article body says the fall schedule was announced on the final day of the Budokan concert; no original blog timestamp is displayed. The associated Budokan final date is recorded separately as 2009-08-23; do not infer a publication time.',
    retrieved_at: '2026-11-19', source_level: 'A_official_group_blog_directly_opened',
    retrieval_status: 'Directly opened AKB48 Official Blog schedule. It announces a September 26 NYAF Q&A, autograph session and mini-live, plus a separate September 27 Webster Hall overseas solo concert. It says NYAF attendees receive priority entry for Webster Hall; this is not a guarantee of entry. The 16-person New York travel list is expressly subject to change and is not an as-run roster.',
    observed_via: 'The official post states the fall schedule was announced on the final day of the Budokan concert. It names September 25–27 at Jacob Javits Center as NYAF dates and schedules AKB48 as Special Musical Guest on September 26 for Q&A, autograph session and mini-live. It separately plans a September 27 Webster Hall concert, says NYAF attendees receive priority entry, excludes under-18s for that Webster Hall venue rule, requires passport or other ID at entry, and says the listed 16-person travel roster may change. The NYAF article body does not show its original post timestamp or give NYAF admission/mini-live ticket terms.',
    content_sensitivity: 'Public official group schedule and planned member names.',
    rights_status: 'Factual metadata and concise paraphrase only; no full blog text, images, footage or lyrics reproduced.', claims: [claimId],
  },
  {
    id: reportId, title: 'livedoorニュース同期記事：AKB48のNYAF Q&A・サイン会・ミニライブ',
    url: 'https://news.livedoor.com/article/detail/4367953/', published_at: '2009-09-28',
    publication_date_status: 'The directly opened page displays 2009-09-28 23:00; the page does not specify the timezone or an original author/source attribution.',
    retrieved_at: '2026-11-19', source_level: 'B_contemporaneous_news_report_directly_opened_attribution_unstated',
    retrieval_status: 'Directly opened contemporary Livedoor News article published after the event. It describes the September 26 NYAF activities, names six Q&A participants and a twelve-name NYAF participant list, and reports attendance/reception figures without methods. Treat as one report, not an audited census or independently corroborated complete roster.',
    observed_via: 'The page dated 2009-09-28 says AKB48 appeared at the September 26 NYAF at Jacob Javits Center for Q&A, autograph session and mini-live. It names 高橋みなみ、小嶋陽菜、前田敦子、秋元才加、大島優子、宮澤佐江 for the Q&A. It says the festival special-stage mini-live had 12 selected members and reports more than 1,000 local fans had gathered before the start; its separate participant list names 12 AKB48 members. The text says six songs and its list has Overture plus five named songs, so do not reinterpret this as six original songs. Its 350 Q&A audience and 1,000-plus mini-live crowd are unmethodologized reported figures, not audited attendance. Post-event remarks attributed to 前田敦子 and 秋元才加 are paraphrased only; they do not establish audience conversion or a general public reaction.',
    content_sensitivity: 'Contemporary report of public performance, participants and attributed public remarks.',
    rights_status: 'Factual metadata and concise paraphrase only; no article text, photographs, audio, video or lyrics reproduced.', claims: [claimId],
  },
);

claims.push({
  id: claimId,
  claim: 'AKB48官方Blog預告2009年9月26日以Special Musical Guest身分參加紐約NEW YORK ANIME FESTIVAL（NYAF），安排Q&A、簽名會與迷你演出；翌日Webster Hall為另一場獨立海外單獨公演。該官方公告說NYAF參加者可優先進入Webster Hall，並明示Webster Hall場館的未滿18歲限制及入場ID要求；「優先」不等於保證入場。livedoor於9月28日的同期文章回顧9月26日活動，點名六位Q&A成員，並在「NYAF參加成員」名單中列出12名成員；以這篇報道支持一個日期限定的共享公開工作題材，不宣稱名單為完整出席總表。文章報稱Q&A有350名、迷你演出前有逾1,000名本地觀眾，缺乏計算方法，並稱演出六個曲目位、列表為Overture加五首歌；保留報道口徑，不當作核數、六首歌曲或普遍反應。官方預告頁原始刊登時間、NYAF票務／簽名規則、個人觀眾接觸、成員完整實演名單及玩家知情／出席均未核。',
  source_ids: [officialId, reportId], event_date: '2009-09-26', known_since: '2009-08-23', valid_from: null, valid_to: null,
  date_precision: 'The official blog gives the Sep 26 scheduled NYAF date and says the schedule was announced on the Budokan concert final day; the matching final day is recorded as 2009-08-23. Its page timestamp is absent. The contemporaneous Livedoor report is dated Sep 28 and retrospectively describes the Sep 26 event.',
  verification_status: 'Official direct announcement establishes the planned NYAF programme and its relation to a separate Webster Hall event; the directly opened contemporaneous Livedoor report establishes that the Sep 26 activities were reported as having taken place and supplies a source-limited list/roles. Its attendance estimates lack a method; its six programme entries are Overture plus five listed songs. No complete as-run roster or individual fan participation is inferred.',
  claim_type: 'AKB48_2009_NYAF_QA_AUTOGRAPH_MINILIVE_AND_SHARED_MEMBER_PARTICIPATION',
  module: 'GROUP_EVENT_ARCHIVE_AND_INTERNATIONAL_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'Public overseas group appearance and publicly named performers.',
  rights_status: 'Factual metadata and concise paraphrase only; no article text, photography, lyrics or footage copied.',
  content_review_status: 'Separate Sep 26 convention appearance from Sep 27 Webster Hall solo concert. Add one shared member topic only for the 12 names in the contemporaneous report list; six Q&A names are role-specific. This list is source-limited, not asserted as a complete event cast. Counts and audience descriptions remain attributed; no individual fan awareness/access or international popularity is inferred. Research-only; runtime/save/replay unchanged.',
});

const memberIds = members.map((row) => row.id);
events.push({
  id: eventId, generation: null, member_ids: memberIds, member_names_ja: names, event_date: '2009-09-26', event_end_date: null, known_since: '2009-08-23',
  date_precision: 'Official schedule states September 26 at NYAF and says the fall programme was announced on the Budokan concert final day; original page timestamp is absent. Livedoor’s September 28 report retrospectively describes the event.',
  kind: 'akb48_nyaf_q_and_a_autograph_mini_live_report', title: 'AKB48 at New York Anime Festival 2009：Q&A、簽名會與迷你演出',
  venue: 'Jacob Javits Center, New York City（NYAF）', source_ids: [officialId, reportId], claim_ids: [claimId],
  related_event_ids: ['akb-2009-new-york-webster-hall-show-announced', 'akb-2009-new-york-webster-hall-concert-completed'],
  verification_status: 'The official blog schedules the September 26 NYAF activities and the contemporary Livedoor report describes them as held. The latter names six Q&A members and a twelve-person NYAF participant list; treat the list as source-limited and not necessarily complete. No independently corroborated final full roster is available here.',
  actual_attendance: 'Livedoor reports 350 people at the Q&A and more than 1,000 local fans gathered before the mini-live. These are attributed, unmethodologized report figures, not audited counts. No individual player attendance is established.',
  event_access: 'The official blog schedules Q&A, autograph session and mini-live but does not provide NYAF admission price, badge requirements, capacity, autograph queue rules or stage access mechanics. Its distinct Webster Hall notice says NYAF attendees receive priority entry, requires ID and excludes under-18s under the venue rule; priority does not guarantee entry. RSVPs or other admission requirements are not inferred from this NYAF notice.',
  scope_note: 'One shared Sep 26 NYAF appearance. The contemporary report identifies 12 named NYAF participants and six Q&A members, but does not establish a complete event roster or each person’s role across autographing and mini-live. Overture plus five named songs appear in a list following a sentence that says six songs; preserve the reporting difference without calling them six original songs. Keep this convention appearance separate from the Sep 27 Webster Hall concert.',
  playability: 'research_only; a New York-area character might encounter the convention notice or learn through anime/music circles; a Japan-based fan faces a different travel/time decision. School, work, age/guardian arrangements, family duties, other convention interests and finances can shape whether the character attends, waits, reads the Sep 28 report, delays interest or skips. NYAF ticket/access conditions are unknown, so no entry is guaranteed. A Sep 26 attendee may have a priority path for the next day’s separate Webster Hall event, subject to its age, ID, RSVP/entry and capacity conditions; priority is not guaranteed admission. Runtime/save/replay unchanged.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The official notice plans Q&A, autograph and mini-live at NYAF on September 26 and a separate Webster Hall concert the next day; the latter notice gives NYAF attendees priority entry. A September 28 report names six Q&A participants and a twelve-name NYAF participant list, with attributed but unaudited crowd figures.',
    optional_player_paths: ['a local anime-festival visitor may see the event listing and decide whether the music stage fits their existing convention interests', 'a Japan-based fan may weigh a long international trip against school, work, family and budget, or choose later news instead', 'an under-18 character may need guardian and event-specific access details before any route is considered; the official under-18 restriction applies to the separate Webster Hall venue and must not be transferred to NYAF', 'a NYAF attendee may consider the separate next-day Webster Hall concert while checking its own age, ID and entry conditions; priority is not guaranteed access', 'a character may be curious about the group, focus on another festival programme, read the post-event report or remain unaware'],
    boundaries: ['The official scheduled itinerary is not an as-run roster; use only the 12 names in the contemporary report list as source-limited shared participants, with six Q&A roles explicitly named.', '350 and 1,000-plus are reported figures without a counting method; no audience total or conversion rate is created.', 'The report says six performance entries but lists Overture plus five songs; do not normalize this into six distinct songs.', 'NYAF ticket price, badge/queue rules, capacity, actual player access, member-by-member mini-live roles and complete final cast are unknown.', 'Do not treat a reported warm reaction or member remarks as universal fan sentiment or proof that attendees became fans. All routes remain research-only; frozen v0.11/runtime/save/replay unchanged.'],
  },
});

for (const member of members) {
  const identity = coverage.members.find((row) => row.id === member.id);
  const year = coverage.member_years.find((row) => row.member_id === member.id && row.year === 2009);
  const cohortLabel = year.cohort_label;
  const memberPath = identity.cohort_memberships?.find((row) => row.cohort_label === cohortLabel);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === cohortLabel);
  const rosterCohort = roster.cohorts.find((row) => row.cohort_label === cohortLabel);
  const stagedMember = staged.find((row) => row.id === member.id);
  const researchTarget = (year.assigned_priority_groups ?? []).includes('historical_kami8') || year.required_topic_count === 8
    ? 'historical_kami8_8_topics'
    : year.generation >= 1 && year.generation <= 7 ? 'generation_1_to_7_5_topics' : 'standard_research_topic_target';
  const role = qAndA.has(member.name) ? ' The contemporary report specifically names this member among the six Q&A participants.' : '';
  const row = {
    id: member.row, generation: year.generation, cohort: cohortLabel, member_id: member.id, member_name_ja: member.name,
    event_date: '2009-09-26', known_since: '2009-08-23', kind: 'member_named_in_contemporaneous_nyaf_participant_list',
    topic_group: topic, related_event_id: eventId, source_ids: [officialId, reportId], claim_ids: [claimId], member_year_counted: true,
    research_target_tier: researchTarget,
    verification_status: `The contemporaneous Livedoor report published September 28 includes this name in its NYAF participant list.${role} This supports one shared date-specific public-work topic only; the list is not assumed to be a complete cast or proof of private fan interaction.`,
    date_precision: 'The report identifies the activity date as September 26, 2009; the source was published September 28.',
    content_sensitivity: 'Public group event and named public performer only.', rights_status: 'Factual metadata and concise paraphrase only.',
    playability: 'research_only; individual fan awareness, access, travel, autograph participation and attendance are not established.',
    scope_note: 'One shared NYAF participation topic. Only the six Q&A roles are individually specified; no specific mini-live or autograph role, complete cast, private interaction or player access is inferred.',
  };
  memberEvents.push(row);
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: '2009-09-26',
    interval_type: 'one date-specific NYAF public-work presence named in a contemporaneous report; no continuous membership interval inferred',
    source_ids: [reportId], verification_status: 'The directly opened September 28 contemporary report names this person in the NYAF participant list; this is a source-limited point record, not a complete cast or continuous interval.',
    scope: 'One shared NYAF date-specific public-work topic only; role details are limited to the six Q&A names. No individual fan access or other activity is inferred.',
  };
  identity.source_ids = unique([...(identity.source_ids ?? []), officialId, reportId]);
  identity.membership_intervals_verified ??= [];
  identity.membership_intervals_verified.push(presence);
  identity.membership_years_verified = unique([...(identity.membership_years_verified ?? []), 2009]).sort((a, b) => a - b);
  identity.event_count_by_verified_year['2009'] = (identity.event_count_by_verified_year['2009'] ?? 0) + 1;
  identity.member_event_candidates.push({ id: member.row, event_date: '2009-09-26', event_year: 2009, kind: row.kind, topic_group: topic, source_ids: [reportId], verification_status: row.verification_status, counted_toward_member_year_target: true });
  identity.roster_source_status = `${identity.roster_source_status ?? ''}; H561 records one shared Sep 26, 2009 NYAF topic named in a contemporary report; the source-limited participant list is not treated as a full cast.`.replace(/^; /, '');
  year.interval_source_ids = unique([...(year.interval_source_ids ?? []), officialId, reportId]);
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(topic);
  year.supporting_date_facts.push({ fact_type: 'date_specific_public_activity_presence', date_value: '2009-09-26', source_ids: [reportId], event_kind: row.kind, topic_group: topic, status: 'The directly opened contemporary report names this person in the NYAF participant list; role scope remains limited and source-bounded.', interpretation: 'One shared event date only; no other New York activity, continuous membership interval, complete cast or player attendance is inferred.' });
  year.supporting_date_facts.sort((a, b) => String(a.date_value).localeCompare(String(b.date_value)));
  const target = year.required_topic_count ?? year.reference_topic_count ?? 2;
  year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  year.coverage_status = year.counted_topic_count >= target ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  if (memberPath) {
    memberPath.source_ids = unique([...(memberPath.source_ids ?? []), officialId, reportId]);
    memberPath.membership_intervals_verified ??= [];
    memberPath.membership_intervals_verified.push(presence);
    memberPath.membership_years_verified = unique([...(memberPath.membership_years_verified ?? []), 2009]).sort((a, b) => a - b);
    memberPath.verification_status ??= [];
    const pathNote = 'H561: one date-specific 2009-09-26 NYAF participant topic named in a directly opened contemporary report; no full cast or continuous interval inferred.';
    if (Array.isArray(memberPath.verification_status)) memberPath.verification_status.push(pathNote); else memberPath.verification_status += `; ${pathNote}`;
  }
  if (stagedMember) {
    stagedMember.source_ids = unique([...(stagedMember.source_ids ?? []), officialId, reportId]);
    stagedMember.membership_intervals_verified ??= [];
    stagedMember.membership_intervals_verified.push(presence);
    stagedMember.membership_years_verified = unique([...(stagedMember.membership_years_verified ?? []), 2009]).sort((a, b) => a - b);
    stagedMember.verification_status = `${stagedMember.verification_status ?? ''}; H561: source-limited 2009-09-26 NYAF participant topic.`.replace(/^; /, '');
    const stagedPath = stagedMember.cohort_memberships?.find((item) => item.cohort_label === cohortLabel);
    if (stagedPath) {
      stagedPath.source_ids = unique([...(stagedPath.source_ids ?? []), officialId, reportId]);
      stagedPath.membership_intervals_verified ??= [];
      stagedPath.membership_intervals_verified.push(presence);
      stagedPath.membership_years_verified = unique([...(stagedPath.membership_years_verified ?? []), 2009]).sort((a, b) => a - b);
      stagedPath.verification_status ??= [];
      if (Array.isArray(stagedPath.verification_status)) stagedPath.verification_status.push('H561: date-specific NYAF participant topic only; no full cast or continuous interval inferred.');
    }
  }
  if (cohort) { cohort.member_event_candidate_record_count += 1; cohort.member_event_candidate_ids.push(member.row); }
  if (rosterCohort) {
    rosterCohort.roster_source_ids = unique([...(rosterCohort.roster_source_ids ?? []), officialId, reportId]);
    rosterCohort.date_specific_presence_fact_count = (rosterCohort.date_specific_presence_fact_count ?? 0) + 1;
  }
  roster.date_evidence.push({ member_id: member.id, cohort_label: cohortLabel, cohort_path_labels: [cohortLabel], fact_type: 'date_specific_public_activity_presence', date_value: '2009-09-26', date_precision: 'day', source_ids: [reportId], event_kind: row.kind, topic_group: topic, status: 'The contemporary report names this member in the NYAF participant list; no full cast or activity outside this date is inferred.', interpretation: 'One shared public-work point only. The six Q&A roles are specifically named; autograph/mini-live individual roles, continuous membership bounds and fan access are not inferred.' });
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
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((row) => row.fact_type === 'date_specific_public_activity_presence').length;
roster.counts.full_member_year_denominator = null;
roster.counts.full_roster_denominator = null;
for (const cohort of roster.cohorts) cohort.date_presence_member_year_records = coverage.member_years.filter((row) => row.cohort_label === cohort.cohort_label || row.cohort_labels?.includes(cohort.cohort_label)).length;
roster.updated_at = '2026-11-19';

const report = [
  '# H561｜New York Anime Festival 2009：Q&A、簽名會與迷你演出', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 獨立於翌日Webster Hall的展會入口', '',
  '[AKB48官方Blog「秋のAKB48」](https://ameblo.jp/akihabara48/entry-10337710158.html)安排AKB48於2009年9月26日在Jacob Javits Center舉行的NYAF參與Q&A、簽名會與迷你演出；翌日9月27日另有Webster Hall海外單獨演唱會。官方說明NYAF參加者可優先進入翌日場，但「優先」不是保證入場；同一公告列出的16人紐約行程名單明示可能變動，故不把它當實際完整陣容。', '',
  '[livedoor於2009年9月28日刊出的同期文章](https://news.livedoor.com/article/detail/4367953/)回述9月26日Q&A、簽名會與迷你演出。文章點名六位Q&A成員：高橋みなみ、小嶋陽菜、前田敦子、秋元才加、大島優子、宮澤佐江；「NYAF參加成員」名單另列12人。本批為這12人各記一筆共享活動題材，但不說它是完整總名冊，也不替每人補上同一個人際角色。', '',
  'livedoor文章報稱Q&A有350人、迷你演出前有逾1,000名本地粉絲等候；沒有計算方法，不當作核數人數。文章說迷你演出有六個曲目位，但列出的是Overture加五首歌；保留兩種原文口徑，不把Overture改寫成第六首歌曲。前田敦子與秋元才加的演後說法只按文章歸因為公開感想，不能推成所有觀眾反應或新飯轉化率。', '',
  '官方行程頁正文說秋季安排於武道館演唱會最後一天公布，但本次頁面未顯示原始刊登時間；相關最後一日記作2009年8月23日，保留日期而不補精確發文時刻。livedoor顯示2009年9月28日23時，頁面未標時區或原始採訪來源。', '',
  '## 可轉成的玩家生活遭遇（未實作）', '',
  '- 紐約附近的展會參加者可能先為動漫／漫畫等其他活動購票，再考慮把AKB48的舞台加進行程；NYAF票價、badge資格、容量、簽名排隊及舞台入場規則未核，不能保證入場。',
  '- 日本本地粉絲面對跨境交通、工作、上學、家庭與旅費取捨，亦可能只在9月28日新聞出現後才得知；新聞接觸不自動形成粉絲興趣。',
  '- 當日參加NYAF的人，翌日可能有官方所述的Webster Hall優先入場路徑；仍須另行符合該場規則。18歲限制與ID要求只套用到官方明確指明的Webster Hall場館，不倒灌成NYAF限制。',
  '- 玩家可以看報道、只記住歌曲、因其他節目而錯過、延期再看或一直無感；文章中的觀眾數及個別成員感想不代替角色自己的記憶。', '',
  '## 入庫與驗收', '',
  '新增2來源／1主張／1群體事件／12名既有成員各1筆共享題材及日期presence／0新身份、member-year或完整分母；驗收矩陣新增H561一列。source IDs：AKB15-S2165、AKB15-S2166；claim：AKB15-C2273。指定validator待跑。所有故事仍research-only；runtime、存檔、replay與凍結v0.11未改。',
].join('\n');
writeFileSync(resolve(root, reportPath), `${report}\n`, 'utf8');

matrix.rows.push({
  id: 'H561', subject: '2009 New York Anime Festival：海外展會媒體／Q&A／mini-live與翌日入場回響',
  year_range: '2009-08-23 announcement context / 2009-09-26 NYAF / 2009-09-27 separate Webster Hall event / 2009-09-28 contemporary report',
  claim_ids: [claimId], claim_source: paths.claims,
  research_status: '2 directly opened sources / 1 claim / 1 group event / 12 shared member topics and date-presence points / 0 new identities or member-years.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Record the September 26 NYAF Q&A, autograph session and mini-live separately from the September 27 Webster Hall overseas solo concert. Use the directly opened official schedule for the planned programme and next-day priority-access notice; use the September 28 contemporary report for the held event, six named Q&A members and twelve-name NYAF participant list. Treat the list as source-limited, not complete; count one shared topic for those 12 only. Attribute 350 and 1,000-plus audience figures to the article without audit claims. Preserve six listed performance entries as Overture plus five songs. Keep NYAF ticket/badge/queue access unknown; do not transfer Webster Hall age/ID rules to NYAF. The official next-day priority rule does not guarantee entry. Player location, work/study/family, interest, awareness and attendance remain optional fictional paths, not implemented gameplay. Frozen v0.11/runtime/save/replay unchanged.',
  evidence: [`${paths.sources}#${officialId}`, `${paths.sources}#${reportId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, `${paths.memberEvents}#${topic}`, reportPath],
  note: '海外展會可作本地動漫觀眾與日本遠征粉絲的不同入口；成員角色、報稱人數、進場規則和玩家記憶分層處理。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), `${lines.join('\n').trim()}\n\n${read(path)}`, 'utf8');
prepend('PROGRESS.md', [
  '## H561｜New York Anime Festival 2009：Q&A、簽名會與mini-live（指定研究驗收待跑）', '',
  '- 將9月26日Jacob Javits Center的NYAF行程與翌日Webster Hall獨立演出分開；官方行程直讀，livedoor 9月28日同期報道直讀。官方公告提供NYAF參加者翌日優先入場資訊，但不是保證入場。',
  '- 同期文章點名6位Q&A成員及12人NYAF參加者表；只加12筆共享題材／日期presence，不稱完整總名冊。350人、逾1,000人及六曲位均按報道歸因；曲目列表為Overture+5首歌，未當成6首原創歌曲。',
  '- 新增2來源／1主張／1群體事件／12成員候選／12 date facts／0新身份與人年；總庫2162來源／2265主張／1608事件／5598成員候選；421身份／1304已知member-years（分母unknown）；3716日期facts；矩陣546列／545 checks／528 gaps。runtime、存檔、replay、v0.11未改。稿：' + reportPath + '。',
]);
prepend('TASKS.md', [
  '## H561｜2009 NYAF展會出演與翌日Webster Hall入場回響', '',
  '- [x] 直讀AKB48官方NYAF／Webster Hall行程及livedoor 9月28日同期活動報道；分開展會舞台與翌日單獨公演。',
  '- [x] 依來源列出12名NYAF參與者及6名Q&A成員；只加共享工作題材，保留未核完整名單、觀眾數方法及NYAF入場條件。',
  '- [x] 加入NYAF日期事件與翌日Webster Hall event links；將「優先入場」與保證入場、NYAF規則與Webster Hall規則分開。',
  '- [ ] 執行指定 `node scripts/validate-r15-research.mjs`，檢查H561與H538–H560累積相容性及12個人年更新。',
  '- [ ] 下一個去重入口沿2009成員公共工作或其他媒體／地方活動查證；如只得團體來源就保留團體層。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H561 (designated validator pending)', '',
  'H561 adds the September 26, 2009 New York Anime Festival appearance as a distinct group event from the September 27 Webster Hall concert. The directly opened official AKB48 blog schedules Q&A, signing and mini-live, and says NYAF attendees receive priority entry at the separate next-day Webster Hall event (not guaranteed admission); NYAF admission terms are absent. A directly opened September 28 Livedoor report names six Q&A members and lists twelve NYAF participants; it reports 350 Q&A attendees, 1,000-plus people before mini-live, and six performance entries while listing Overture plus five songs. Crowd counts are not audited; the participant list is source-limited, not a complete final roster. Adds 2 sources / 1 claim / 1 group event / 12 shared member rows and date facts / 0 identities or member-years.',
  '',
  'Expected totals: 2162 sources / 2265 claims / 1608 group events / 5598 member candidates; 421 identities / 1304 known member-years (full denominator unknown); 3716 date facts; matrix 546 rows / 545 checks / 528 gaps. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H561-2026-11-19-preapply/. Apply script: scripts/apply-r15-h561-nyaf-sept26.mjs. Run only `node scripts/validate-r15-research.mjs`; no build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H561 validation checkpoint — pending', '',
  '- Adds 2 sources / 1 claim / 1 group event / 12 counted shared member-topic rows and point-presence facts; no identities or member-years. Full denominator remains unknown.',
  '- Expected totals: 2162 sources, 2265 claims, 1608 events, 5598 member candidates, 3716 date facts; matrix 546 / 545 / 528.',
  '- Run only `node scripts/validate-r15-research.mjs`. Do not infer a complete as-run cast, audience census, NYAF access rules, or guaranteed Webster Hall entry from priority access; preserve the six-entry/Oveture-plus-five-song report difference.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H561來源使用｜2009 NYAF展會Q&A／簽名／mini-live', '',
  '- 直讀[AKB48 Official Blog「秋のAKB48」](https://ameblo.jp/akihabara48/entry-10337710158.html)：支持NYAF預定日程、翌日Webster Hall分場、NYAF來場者優先入場及預定行程名單可能變更；未提供NYAF票務規則或原頁刊登時間。',
  '- 直讀[livedoor 2009-09-28同期文章](https://news.livedoor.com/article/detail/4367953/)：回述NYAF活動、點名6位Q&A成員與12人參加名單，報稱350／逾1,000人，並列Overture及5首歌；人數未核數，文章未顯示原始採訪來源。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H561｜2009 NYAF海外展會Q&A與mini-live', '',
  '- 官方直讀安排9月26日NYAF活動及翌日Webster Hall優先入場路徑；livedoor同期文章直讀回述活動，列6位Q&A成員及12人參與名單。12筆成員題材均為共享群體事件，不是完整cast或私人互動。',
  '- 350／逾1,000為文章報稱、無計法；「六曲」文本的曲目表為Overture+五首歌。NYAF票務／badge／舞台准入未知；Webster Hall限制不倒灌到NYAF。新增2來源／1主張／1事件／12共享成員題材與日期fact；研究稿：[H561](' + reportPath + ')。',
]);
prepend('README.md', [
  '## Latest research update — H561', '',
  'H561 separates the September 26 NYAF convention appearance from the next-day Webster Hall solo concert. An official blog schedules Q&A, signing and mini-live and gives NYAF attendees priority for the separate Webster Hall entry; a directly opened contemporaneous report names six Q&A members and lists twelve NYAF participants. Crowd estimates are not audited; NYAF admission details and a complete as-run roster remain unknown. Twelve shared member-year topic candidates were added; all content remains research-only and runtime/save/replay/frozen v0.11 are unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H561', latest_research_batch_note: 'H561 adds the separate 2009-09-26 NYAF Q&A/autograph/mini-live group event and 12 source-named shared member topics. Crowd figures remain attributed and unverified; event list is not declared complete; NYAF admission is unknown. No new identity/member-year or runtime contract.',
  sources: 2162, claims: 2265, group_event_research_rows: 1608, member_event_candidates: 5598, known_verified_member_year_records: 1304, verified_member_year_denominator: null,
  history_matrix_rows: 546, history_matrix_checks: 545, history_matrix_gaps: 528, history_matrix_gap: 528,
  h561_sources_added: 2, h561_claims_added: 1, h561_group_events_added: 1, h561_member_event_candidates_added: 12, h561_member_years_added: 0,
  h561_date_evidence_facts_added: 12, h561_identity_records_added: 0, h561_identity_records_updated: 12, h561_matrix_rows_added: 1,
  h561_runtime_changed: false, h561_validated: false, h561_validation_passed: 0, h561_validation_failed: 0,
  h561_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not gameplay or browser tests',
  latest_batch_source_count: 2162, latest_batch_claim_count: 2265, latest_batch_group_event_count: 1608, latest_batch_member_event_candidate_count: 5598, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 2, latest_batch_sources_reused: 0, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 12, latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 12, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 2, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 12, member_event_rows_updated: 0, member_event_candidates_added: 12, member_event_candidates_counted: 12, member_years_added: 0, member_years_updated: 12, identities_added: 0, identities_updated: 12, date_presence_facts_added: 12, date_evidence_rows_added: 12, matrix_rows_added: 1, annual_topic_counts_added: 12 },
  latest_research_batch_counts: { sources: 2, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 12, shared_member_topic_groups: 1, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 12, runtime_changed: false },
});

for (const [path, value] of [[paths.sources, sources], [paths.claims, claims], [paths.events, events], [paths.memberEvents, memberEvents], [paths.coverage, coverage], [paths.staged, staged], [paths.roster, roster], [paths.matrix, matrix], [paths.summary, summary]]) put(path, value);
console.log(JSON.stringify({ batch: 'H561', backup, added: { sources: 2, claims: 1, groupEvents: 1, memberRows: 12, newMemberYears: 0, dateFacts: 12, matrixRows: 1 }, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, dateFacts: roster.date_evidence.length, matrixRows: matrix.counts.rows, checks: matrix.counts.checks, gaps: matrix.counts.gap }, runtimeChanged: false }));

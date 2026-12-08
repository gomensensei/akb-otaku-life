import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const backup = resolve(root, 'output/r15/backups/H558-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-bunshin-no-jutsu-team-b-nagoya-h558.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`, memberEvents: `${data}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, staged: `${chronology}/staged-members.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), memberEvents = json(paths.memberEvents);
const coverage = json(paths.coverage), staged = json(paths.staged), roster = json(paths.roster), matrix = json(paths.matrix), summary = json(paths.summary);
const rosterSourceId = 'AKB15-S2159', witnessSourceId = 'AKB15-S2160', claimId = 'AKB15-C2270';
const eventId = 'akb-2009-bunshin-no-jutsu-team-b-zepp-nagoya-2009-08-12';
const topic = 'akb_2009_bunshin_no_jutsu_team_b_nagoya_0812';
const members = [
  ['浦野一美', 'akb-person:5b8b5d01ccba'], ['多田愛佳', 'akb-person:e339e66c49e4'], ['柏木由紀', 'akb-person:d05fc2cc24fd'],
  ['片山陽加', 'akb-person:f1ddb5551ebd'], ['指原莉乃', 'akb-person:5c726a530349'], ['田名部生来', 'akb-person:46bb449f25c1'],
  ['仲川遥香', 'akb-person:d1345d339665'], ['中塚智実', 'akb-person:4d6f30258f7a'], ['仲谷明香', 'akb-person:fcb20afe6315'],
  ['仁藤萌乃', 'akb-person:1a789dea6896'], ['小原春香', 'akb-person:c468b55668cd'], ['平嶋夏海', 'akb-person:4d0591b9bcdb'],
  ['米沢瑠美', 'akb-person:a899b22c255e'], ['渡辺麻友', 'akb-candidate:g3-watanabe-mayu'], ['小森美果', 'akb-person:ecafea03dcdf'],
  ['内田眞由美', 'akb-person:ff3ba6b79038'],
].map(([name, id]) => ({ name, id, row: `akb15-member-h558-bunshin-team-b-nagoya-${id.split(':')[1]}` }));
const reusedScheduleId = 'AKB15-S504';
const reportAbsolute = resolve(root, reportPath);
ensure(summary.latest_research_batch === 'H557' && summary.h557_validated === true && summary.h557_validation_passed === 564 && summary.h557_validation_failed === 0, 'H558 requires the validated H557 baseline.');
ensure(sources.length === 2154 && claims.length === 2261 && events.length === 1604 && memberEvents.length === 5570 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3688 && matrix.counts.rows === 542 && matrix.counts.checks === 541 && matrix.counts.gap === 524, 'H558 baseline changed; inspect before applying.');
ensure((!existsSync(backup) || JSON.parse(readFileSync(resolve(backup, paths.summary), 'utf8')).latest_research_batch === 'H557') && !sources.some((row) => [rosterSourceId, witnessSourceId].includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !memberEvents.some((row) => row.topic_group === topic) && !matrix.rows.some((row) => row.id === 'H558'), 'H558 destination is occupied or baseline changed.');
ensure(sources.some((row) => row.id === reusedScheduleId && row.url === 'https://ameblo.jp/akihabara48/entry-10249558281.html'), 'H558 requires the existing directly opened official tour announcement.');
for (const member of members) {
  const identity = coverage.members.find((row) => row.id === member.id && row.name_ja === member.name);
  const year = coverage.member_years.find((row) => row.member_id === member.id && row.year === 2009);
  ensure(identity && year && !year.counted_topic_ids.includes(topic), `Missing canonical 2009 member-year or duplicate topic for ${member.name}.`);
}

const backupPaths = unique([...Object.values(paths), reportPath, ...docs]);
mkdirSync(backup, { recursive: true });
for (const path of backupPaths) {
  if (!existsSync(resolve(root, path))) continue;
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  if (existsSync(destination)) {
    ensure(readFileSync(destination).equals(readFileSync(resolve(root, path))), `H558 pre-apply backup differs from the current baseline: ${path}`);
  } else {
    copyFileSync(resolve(root, path), destination);
  }
}

const schedule = sources.find((row) => row.id === reusedScheduleId);
schedule.retrieved_at = '2026-11-19';
schedule.claims = unique([...(schedule.claims ?? []), claimId]);
sources.push(
  {
    id: rosterSourceId, title: 'AKB48 Official Blog：「分身の術ツアー」出演メンバー決定',
    url: 'https://ameblo.jp/akihabara48/entry-10309858930.html', published_at: null,
    publication_date_status: 'The directly opened official post body does not display an original publication timestamp; it is a forward-looking lineup notice for August 2009.',
    retrieved_at: '2026-11-19', source_level: 'A_official_group_blog_scheduled_lineup_directly_opened',
    retrieval_status: 'Directly opened AKB48 Official Blog lineup notice for the Osaka, Nagoya and Fukuoka 「分身の術ツアー」 dates. It names 16 planned AKB48 members per stop, says SKE48 members would guest in Osaka and Nagoya, and warns that health or other conditions could cause last-minute changes. It is a planned lineup, not a complete as-run report.',
    observed_via: 'The official post lists 2009-08-11 Osaka なんばHatch, 2009-08-12 愛知 Zepp Nagoya and 2009-08-15 Fukuoka Zepp Fukuoka. It schedules Team K for Osaka, Team B for Nagoya and Team A for Fukuoka, names 16 AKB48 performers for each listed city, adds unnamed SKE48 guests to Osaka and Nagoya, and warns that health or other reasons may trigger last-minute changes. No exact post timestamp, ticket terms or as-run lineup is supplied.',
    content_sensitivity: 'Public group tour schedule and planned performer names only.',
    rights_status: 'Factual event metadata and concise paraphrase only; no photographs, lyrics or full notice reproduced.', claims: [claimId],
  },
  {
    id: witnessSourceId, title: 'michinao「AKB48 チームB＠Zepp Nagoyaに行ってきた」單一觀眾記錄',
    url: 'https://michinao.hatenablog.com/entry/20090812/p3', published_at: '2009-08-12',
    publication_date_status: 'The Hatena page displays 2009-08-12; no publication time is used, and the event-specific account establishes only day precision.',
    retrieved_at: '2026-11-19', source_level: 'C_single_attendee_firsthand_blog_directly_opened',
    retrieval_status: 'Directly opened one attendee’s dated account of the 2009-08-12 Team B Nagoya tour. The author says they attended the 18:30 evening performance, records an 18:33 start and 20:23 end, notes a separate 14:30 performance, and provides an 「出演メンバー」 list. It is one person’s observation, not an official census or venue-wide report.',
    observed_via: 'The post dated 2009-08-12 says the writer attended the 18:30 Zepp Nagoya Team B show, which they record as starting at 18:33 and ending at 20:23; it mentions a separate 14:30 matinee but says the author attended only the evening show. Its performer list names the 16 AKB48 Team B members in the official planned roster. The writer’s estimate of about 1,500 attendees is explicitly their impression, not a measured count. The account also describes crowding and blocked sightlines in one section; those conditions are not generalized to every attendee or performance.',
    content_sensitivity: 'Public fan event testimony and event-day venue observations; no private information used.',
    rights_status: 'Metadata and brief paraphrase only; no full diary text, photographs, lyrics or set list reproduced.', claims: [claimId],
  },
);

claims.push({
  id: claimId,
  claim: 'AKB48 Official Blog最初公布2009年8月11日大阪・なんばHatch、8月12日愛知・Zepp Nagoya、8月15日福岡・Zepp Fukuoka的「分身の術ツアー」日程；其後官方出演者預告分別列Team K、Team B、Team A各16名，並稱大阪與名古屋會有未具名SKE48成員作guest，且保留因健康等狀況臨時變更的可能。2009-08-12單一觀眾的第一身Blog稱其只看了名古屋18:30公演，記錄18:33開始、20:23結束及另一場14:30日場，並在出演名單列出該Team B的16名AKB48成員；這是單一觀眾的現場記錄，不是官方完整as-run roster。其估計約1,500名觀眾屬個人印象，不能當容量、售票數或人數統計；視線／擠迫描述亦只代表該觀眾與其所處區域。票價、售票／中選規則、容量與其他城市的實際名單／出席均未由本批來源核實。',
  source_ids: [reusedScheduleId, rosterSourceId, witnessSourceId], event_date: '2009-08-12', known_since: null,
  valid_from: null, valid_to: null,
  date_precision: 'Official schedule and roster pages identify each planned date; the directly opened single-attendee record identifies the 2009-08-12 Nagoya evening show and day-only page date. Official lineup-post timestamp is unavailable.',
  verification_status: 'Reused directly opened official schedule plus directly opened official planned lineup and one contemporaneous attendee’s as-run account. Separate planned roster from one witnessed Nagoya show; do not generalize its lineup, crowd estimate, sightline or access conditions to other dates or all attendees.',
  claim_type: 'AKB48_2009_BUNSHIN_TEAM_B_NAGOYA_ATTENDEE_REPORT_AND_REGIONAL_TOUR',
  module: 'GROUP_EVENT_ARCHIVE_AND_REGIONAL_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'Public group-tour schedules, named public performers and one attendee’s venue account.',
  rights_status: 'Factual metadata and concise paraphrase only; no full post, photographs, lyrics or footage reproduced.',
  content_review_status: 'Create one shared 2009 public-work topic for the 16 AKB48 members named in both the official planned Team B Nagoya roster and one dated attendee account. Count only that Nagoya date-specific topic; do not count the separate Osaka/Fukuoka planned rosters as completed work. The SKE48 guest identity list is not resolved in this batch. All player routes remain research-only.',
});

const memberIds = members.map((row) => row.id);
const memberNames = members.map((row) => row.name);
events.push({
  id: eventId, generation: null, member_ids: memberIds, member_names_ja: memberNames,
  event_date: '2009-08-12', event_end_date: null, known_since: null,
  date_precision: 'Official sources schedule Team B at Zepp Nagoya on August 12; one attendee account records the evening show’s 18:33–20:23 as-run time and day-only publication date.',
  kind: 'team_b_bunshin_no_jutsu_nagoya_concert_single_attendee_report', title: 'AKB48「分身の術ツアー」Team B：Zepp Nagoya 2009-08-12',
  venue: '愛知・Zepp Nagoya（現場記録列14:30日場、觀眾本人參加18:30夜場）',
  source_ids: [reusedScheduleId, rosterSourceId, witnessSourceId], claim_ids: [claimId], related_event_ids: [],
  verification_status: 'The official AKB48 Blog announced the regional dates and planned Team B roster; one attendee’s dated report records the August 12 Nagoya evening show and its named performer list. Official announcements warn lineups may change. The report’s audience estimate and viewing/sightline conditions are one-person observations, not a census or universal experience.',
  actual_attendance: 'One identified-as-a-single-attendee blog account says its author attended the 18:30 evening show; it records an 18:33 start and 20:23 end. It separately mentions a 14:30 matinee but does not say the author attended it. No venue attendance total or official final roster is established.',
  event_access: 'The sources establish city/venue, the official planned Team B roster and the witnessed show windows. Ticket price, sales channel, capacity, lottery odds, entry policy and general eligibility were not located. One attendee mentions a ticket number in the 900s and a crowded rear section; those details are individual testimony only.',
  scope_note: 'Count one shared date-specific public-performance topic for the 16 named AKB48 Team B performers. The official notice adds unnamed SKE48 guest appearances to the Osaka/Nagoya plans, but this batch does not create SKE48 member rows or an independently verified guest roster. Do not treat Osaka/Fukuoka scheduled rosters as completed appearances.',
  playability: 'research_only; a fictional fan may be closer to Osaka, Nagoya or Fukuoka, prefer a particular team, have a weekday shift/class or family duty, or be able to travel only on a weekend. The Nagoya date has two reported showtimes and one attendee account of crowding, but ticket rules, prices, capacity and general sightlines are unknown. Player travel, ticket access, attendance, emotions and later discovery are unimplemented fictional routes.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The official blog frames the three regional shows as separate Team K, Team B and Team A dates; a contemporaneous attendee report records one Team B Nagoya evening show, including a distinct matinee and one local viewer’s experience.',
    optional_player_paths: ['choose whether to follow the nearby city or the team whose public roster interests the character', 'try to arrange a weekday shift or school absence for Osaka or Nagoya', 'consider the Saturday Fukuoka date only if travel and household conditions permit', 'choose the daytime or evening Nagoya show if the character has verified access', 'skip the trip and remain unaware, or encounter the tour only through a later source that is separately dated'],
    boundaries: ['The official lineup is planned and explicitly subject to last-minute changes; only the 16 Team B names also appear in the one attendee account are counted here.', 'The attendee’s approximately 1,500-person estimate, ticket-number position, crowding and sightline are individual observations, not capacity, attendance totals or universal audience conditions.', 'Ticket prices, capacity, purchase rules, lottery results, SKE guest names and Osaka/Fukuoka as-run rosters remain unknown.', 'Do not reward bypassing blocked sections or frame unsafe crowd movement as a valid route; the attendee described one personal action that is not an official access rule.', 'All regional, work/school, family, budget and viewing paths remain research-only; runtime/save/replay/frozen v0.11 unchanged.'],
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
  const row = {
    id: member.row, generation: year.generation, cohort: cohortLabel, member_id: member.id, member_name_ja: member.name,
    event_date: '2009-08-12', known_since: null, kind: 'member_named_in_official_team_b_roster_and_contemporaneous_nagoya_attendee_account',
    topic_group: topic, related_event_id: eventId, source_ids: [rosterSourceId, witnessSourceId], claim_ids: [claimId], member_year_counted: true,
    research_target_tier: year.generation >= 1 && year.generation <= 7 ? 'generation_1_to_7_5_topics' : (identity.assigned_priority_groups ?? []).includes('historical_kami8') ? 'historical_kami8_8_topics' : 'standard_research_topic_target',
    verification_status: 'The official pre-event Team B roster names this performer for Zepp Nagoya, with possible changes noted; one dated attendee account independently lists the performer for the reported 2009-08-12 show. Counts one shared public-work topic, not proof of broader tour attendance or individual player access.',
    date_precision: 'Both the official lineup notice and attendee report identify the August 12 Nagoya date; no exact publication time for the official roster notice is visible.',
    content_sensitivity: 'Public group performance only.', rights_status: 'Factual metadata and concise paraphrase only.',
    playability: 'research_only; player knowledge, travel, ticket outcome and attendance are optional and unimplemented.',
    scope_note: 'One shared Team B Nagoya performance topic for this date only. The member is not assumed to have attended Osaka, Fukuoka, both Nagoya shows, or any other tour stop.',
  };
  memberEvents.push(row);
  ensure(identity && year && memberPath && cohort && rosterCohort, `Canonical identity/year/cohort path missing for ${member.name}.`);
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: '2009-08-12',
    interval_type: 'one date-specific public performance point named in a contemporaneous attendee account; no continuous interval inferred',
    source_ids: [rosterSourceId, witnessSourceId],
    verification_status: 'Official planned Team B roster and one dated attendee account both name this performer at the 2009-08-12 Nagoya stop; as-run lineup remains single-witness supported.',
    scope: 'One shared date-specific performance only; does not establish formal accession, continuous activity, other stops or individual fan access.',
  };
  identity.source_ids = unique([...(identity.source_ids ?? []), rosterSourceId, witnessSourceId]);
  identity.membership_intervals_verified ??= [];
  identity.membership_intervals_verified.push(presence);
  identity.membership_years_verified = unique([...(identity.membership_years_verified ?? []), 2009]).sort((a, b) => a - b);
  identity.event_count_by_verified_year['2009'] = (identity.event_count_by_verified_year['2009'] ?? 0) + 1;
  identity.member_event_candidates.push({ id: member.row, event_date: '2009-08-12', event_year: 2009, kind: row.kind, topic_group: topic, source_ids: [rosterSourceId, witnessSourceId], verification_status: row.verification_status, counted_toward_member_year_target: true });
  identity.roster_source_status = `${identity.roster_source_status ?? ''}; H558 records one shared 2009-08-12 Team B Nagoya performance named by the official planned roster and a contemporaneous attendee account; no other tour-stop appearance inferred.`.replace(/^; /, '');

  year.interval_source_ids = unique([...(year.interval_source_ids ?? []), rosterSourceId, witnessSourceId]);
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(topic);
  year.supporting_date_facts.push({ fact_type: 'date_specific_public_activity_presence', date_value: '2009-08-12', source_ids: [rosterSourceId, witnessSourceId], event_kind: row.kind, topic_group: topic, status: 'Official planned Team B lineup and one contemporaneous attendee report name this member at the Nagoya stop; scope remains one date.', interpretation: 'One shared date-specific public performance only; no other tour stop, continuous membership interval or player attendance inferred.' });
  year.supporting_date_facts.sort((a, b) => String(a.date_value).localeCompare(String(b.date_value)));
  const target = year.required_topic_count ?? year.reference_topic_count ?? 2;
  year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  year.coverage_status = year.counted_topic_count >= target ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';

  memberPath.source_ids = unique([...(memberPath.source_ids ?? []), rosterSourceId, witnessSourceId]);
  memberPath.membership_intervals_verified ??= [];
  memberPath.membership_intervals_verified.push(presence);
  memberPath.membership_years_verified = unique([...(memberPath.membership_years_verified ?? []), 2009]).sort((a, b) => a - b);
  memberPath.verification_status ??= [];
  const pathNote = 'H558: official planned Team B roster and one attendee account name this member at the 2009-08-12 Nagoya stop; no other stop or continuous interval inferred.';
  if (Array.isArray(memberPath.verification_status)) memberPath.verification_status.push(pathNote);
  else memberPath.verification_status += `; ${pathNote}`;
  if (stagedMember) {
    stagedMember.source_ids = unique([...(stagedMember.source_ids ?? []), rosterSourceId, witnessSourceId]);
    stagedMember.membership_intervals_verified ??= [];
    stagedMember.membership_intervals_verified.push(presence);
    stagedMember.membership_years_verified = unique([...(stagedMember.membership_years_verified ?? []), 2009]).sort((a, b) => a - b);
    stagedMember.verification_status = `${stagedMember.verification_status ?? ''}; ${pathNote}`.replace(/^; /, '');
    const stagedPath = stagedMember.cohort_memberships?.find((item) => item.cohort_label === cohortLabel);
    if (stagedMember.cohort_memberships?.length === 1) ensure(stagedPath, `Staged single-cohort path mismatch for ${member.name}.`);
    if (stagedPath) {
      stagedPath.source_ids = unique([...(stagedPath.source_ids ?? []), rosterSourceId, witnessSourceId]);
      stagedPath.membership_intervals_verified ??= [];
      stagedPath.membership_intervals_verified.push(presence);
      stagedPath.membership_years_verified = unique([...(stagedPath.membership_years_verified ?? []), 2009]).sort((a, b) => a - b);
      stagedPath.verification_status ??= [];
      if (Array.isArray(stagedPath.verification_status)) stagedPath.verification_status.push(pathNote);
      else stagedPath.verification_status += `; ${pathNote}`;
    }
  }
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(member.row);
  rosterCohort.roster_source_ids = unique([...(rosterCohort.roster_source_ids ?? []), rosterSourceId, witnessSourceId]);
  rosterCohort.date_specific_presence_fact_count += 1;
  roster.date_evidence.push({ member_id: member.id, cohort_label: cohortLabel, cohort_path_labels: [cohortLabel], fact_type: 'date_specific_public_activity_presence', date_value: '2009-08-12', date_precision: 'day', source_ids: [rosterSourceId, witnessSourceId], event_kind: row.kind, topic_group: topic, status: 'Official planned lineup and contemporaneous single-attendee report name this Team B performer at Zepp Nagoya; one dated stop only.', interpretation: 'One shared date-specific public performance only; no other stop, formal membership bounds or individual fan attendance inferred.' });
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
roster.counts.date_facts_with_unresolved_provenance_refs = roster.date_evidence.filter((row) => !(row.source_ids?.length)).length;
for (const cohort of roster.cohorts) cohort.date_presence_member_year_records = coverage.member_years.filter((row) => row.cohort_label === cohort.cohort_label || row.cohort_labels?.includes(cohort.cohort_label)).length;
roster.updated_at = '2026-11-19';

const report = [
  '# H558｜「分身の術ツアー」Team B：Zepp Nagoya觀眾實況', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 三地分隊巡演：先看計畫，再核單場', '',
  '[AKB48官方Blog最初公布的全國巡演日程](https://ameblo.jp/akihabara48/entry-10249558281.html)列大阪・なんばHatch（8月11日）、名古屋・Zepp名古屋（8月12日）、福岡・Zepp福岡（8月15日），其後還列日本武道館兩日。[官方出演者預告](https://ameblo.jp/akihabara48/entry-10309858930.html)把前三站分別排為Team K、Team B、Team A，各列16名AKB48成員；大阪與名古屋另有未具名SKE48成員作guest，公告亦明言健康等因素可能令名單臨時變更。官方原頁沒有顯示這份名單預告的刊登時間。', '',
  '[michinao於2009-08-12刊出的名古屋觀眾記錄](https://michinao.hatenablog.com/entry/20090812/p3)稱作者參加當日18:30場，記錄18:33開始、20:23結束；另有14:30日場，但作者稱自己只看了夜場。文章列出的Team B 16人與官方計畫名單一致，足以建立一個單一觀眾有來源的名古屋演出題材；仍不是官方完整as-run名冊。文章估計「約1,500人」是作者印象，並描述其所在區域的擠迫與視線；不當成容量、統計數字或所有觀眾的共同體驗。', '',
  '## 玩家路徑與資源條件（未實作）', '',
  '- 這種分隊巡演把東京以外的地方變成不同入口：住近大阪的玩家可以考慮Team K日程；住愛知附近的人可能首次在地見Team B並聽到SKE48作guest；福岡玩家則有另一個星期六的Team A選項。角色偏好和出生地不鎖定選擇，玩家仍可不入場或無從得知。',
  '- 8月11日星期二、12日星期三、15日星期六，工作班表、暑假／考試、照顧家人、交通與可用預算可分別改變遠征可行性。來源沒有票價、售票渠道、中選規則、容量或完整交通成本，不能捏造歷史門檻。',
  '- 名古屋當日有兩個由觀眾文章記錄的場次。較早場、夜場、只選一個地點、放棄遠征或等日後接觸，都可成為不同的人生分支；不保證抽中、不假設玩家可以連看兩場。',
  '- 一篇觀眾記錄可提供具體的現場感，但它不是普遍飯圈心情或完整場館規則；玩家的興奮、失望、視線與旅程回憶均屬角色個人經歷。', '',
  '## 成員題材與資料界線', '',
  '本批只為官方預告與觀眾記錄都列名的16名Team B成員各加一筆共享2009公開演出題材：浦野一美、多田愛佳、柏木由紀、片山陽加、指原莉乃、田名部生来、仲川遥香、中塚智実、仲谷明香、仁藤萌乃、小原春香、平嶋夏海、米沢瑠美、渡辺麻友、小森美果、内田眞由美。每人只計一個Team B名古屋日期題材，沒有新增身份或member-year；並未把Team K、Team A的預定名單當作完成演出。SKE48客演名單未在本批加入成員軸，因目前一致身份路徑尚未全部核實。', '',
  '## 入庫與驗收', '',
  '重用AKB48官方初始巡演日程；新增1份直接開啟的官方出演者預告、1份日期清楚的單一觀眾記事、1項主張、1個Team B名古屋群體事件、16筆共享成員候選與日期presence，以及1個research-only矩陣缺口。沒有修改身份母數、已知member-year數、runtime、存檔、replay或凍結v0.11。研究稿與玩法路徑仍屬research-only，尚未實玩。',
].join('\n');
writeFileSync(reportAbsolute, report + '\n', 'utf8');

matrix.rows.push({
  id: 'H558', subject: '「分身の術ツアー」Team B名古屋站的單場觀眾記錄與三地班表差異',
  year_range: '2009-08-11 Osaka Team K schedule / 2009-08-12 Nagoya Team B planned and attendee-reported show / 2009-08-15 Fukuoka Team A schedule',
  claim_ids: [claimId], claim_source: paths.claims,
  research_status: '1 reused official tour schedule + 2 new directly opened sources / 1 claim / 1 group event / 16 shared member rows and date-presence facts / 0 new identities or member-years.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Represent only the 2009-08-12 Team B Zepp Nagoya performance as one attendee-reported as-run event. Preserve the official first schedule, the later planned roster and its change warning, and the one attendee’s evening-show report as separate evidence. Count one shared topic for the 16 AKB48 names appearing in both the official planned Nagoya roster and the attendee list; do not count Team K/Team A planned stops or unnamed SKE48 guests as completed member work. Keep the attendee estimate and sightline anecdote local, not a census or universal reaction. Ticket price, capacity, lottery, transport cost and broader eligibility remain unknown. Work/school/region/family/budget routes are optional, research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [`${paths.sources}#${reusedScheduleId}`, `${paths.sources}#${rosterSourceId}`, `${paths.sources}#${witnessSourceId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, ...members.map((row) => `${paths.memberEvents}#${row.row}`), reportPath],
  note: '把分隊巡演當地域入口；不同觀眾只看一場、錯過、受工作／學業限制、稍後才接觸或不感興趣都可保留，單一目擊者不能代表全場。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H558｜2009「分身の術ツアー」Team B名古屋站（指定研究驗收待跑）', '',
  '- 重用官方最初三地日程，新增官方分隊出演預告及一位2009-08-12名古屋觀眾的第一身記事。分開預定Team K／Team B／Team A名單與Team B夜場實況；官方預告明示可能因健康等因素變動。',
  '- 單一觀眾記錄14:30日場、自己參加18:30夜場（記錄實際18:33開始、20:23完場），但其約1,500人估算及視線／擠迫只屬個人觀察。',
  '- 新增2來源／重用1來源／1主張／1群體事件／16名既有成員共享工作題材及16日期presence／1矩陣gap；0新身份／人年。總庫預期2156來源／2262主張／1605群體事件／5586成員候選／3704日期facts；矩陣543／542 checks／525 gaps；完整member-year分母unknown。研究稿：' + reportPath + '。runtime、存檔、replay、v0.11未改。',
]);
prepend('TASKS.md', [
  '## H558｜2009「分身の術ツアー」Team B名古屋站', '',
  '- [x] 直讀官方初始巡演日程及官方分隊出演預告，分別保存大阪／名古屋／福岡與Team K／B／A預定資訊；保留官方臨時變更警告。',
  '- [x] 直讀2009-08-12單一名古屋觀眾記錄；只將18:30夜場列為該作者親自參與，將14:30日場、名單、時間、觀眾估計及視線感受分層。',
  '- [x] 為兩份資料都列名的16名Team B成員新增同一共享公開工作題材；0新人年／身份，更新16個既有人年與日期presence。',
  '- [ ] 執行指定研究驗收器：核對H538–H558累積斷言、16個member-year及日期索引；只跑研究validator。',
  '- [ ] 後續尋找去重2009其他region／media／work入口；未有個別證據時保留團體題材或缺口。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H558 (designated validator pending)', '',
  'H558 records one August 12, 2009 Team B Nagoya stop within the three-city 「分身の術ツアー」. Reused official initial schedule and a directly opened official planned-lineup notice distinguish the Osaka Team K, Nagoya Team B and Fukuoka Team A dates; the latter notice warns that lineups may change and does not name SKE guests. One directly opened attendee post says the writer attended only the 18:30 Nagoya show, records a reported 18:33 start and 20:23 finish, and lists 16 Team B performers. The same post mentions a separate 14:30 show. Its roughly 1,500 crowd estimate and sightline/crowding comments are one person’s impressions, not counts or universal access conditions. Adds 2 sources / reuses 1 / 1 claim / 1 group event / 16 shared member rows and date facts / 0 identities or member-years.',
  '',
  'Expected totals: 2156 sources / 2262 claims / 1605 group events / 5586 member candidates / 3704 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 543 rows / 542 checks / 525 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H558-2026-11-19-preapply/. Apply script: scripts/apply-r15-h558-bunshin-team-b-nagoya.mjs. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H558 validation checkpoint — pending', '',
  '- Adds 2 new sources / reuses 1 schedule source / 1 claim / 1 group event / 16 shared member rows and date-presence points / 1 matrix gap. No identity or member-year added; exact full member-year denominator remains unknown.',
  '- Expected totals: 2156 sources, 2262 claims, 1605 events, 5586 member candidates, 3704 date facts; matrix 543 / 542 / 525.',
  '- Run only `node scripts/validate-r15-research.mjs`. No build/game/browser tests. Verify the official planned roster remains separate from the one attendee’s 2009-08-12 as-run report; do not elevate the attendee’s estimate or sightline to general facts.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H558來源使用｜2009「分身の術ツアー」Team B名古屋站', '',
  '- 重用[AKB48官方最初巡演日程](https://ameblo.jp/akihabara48/entry-10249558281.html)；新增[官方分隊出演預告](https://ameblo.jp/akihabara48/entry-10309858930.html)及[michinao單一觀眾記事](https://michinao.hatenablog.com/entry/20090812/p3)。官方名單是預定並保留臨時變更；日記僅支持作者參與18:30場、該作者列出的Team B名單與個人場內體驗。',
  '- 同一觀眾約1,500人估算及擠迫／視線印象不作統計或普遍結論；未核票價、容量、抽選與交通成本。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H558｜「分身の術ツアー」Team B：名古屋Zepp一場觀眾記錄', '',
  '- AKB48官方先列大阪／名古屋／福岡三地日程，後列Team K／B／A各站預定陣容並明示可能臨時變更。2009-08-12一位名古屋觀眾記錄自己看18:30 Team B夜場（18:33–20:23），並列16名Team B成員；另提及14:30場。其約1,500人估計和擠迫／視線描述只作該觀眾的印象，不代表場館統計或全場感受。',
  '- 新增2來源／重用1來源／1主張／1群體事件／16共享成員題材與日期facts／1 matrix gap；0新身份／人年。research-only：[H558研究稿](' + reportPath + ')。',
]);
prepend('README.md', [
  '## Latest research update — H558', '',
  'H558 documents one Team B Nagoya stop within AKB48’s 2009 「分身の術ツアー」. The official regional schedule and planned roster remain separate from one attendee’s report of the August 12 evening show. Sixteen shared member topics are supported by both the planned lineup and the attendee list; the attendee’s crowd estimate and sightline remain personal observations. Ticket terms, capacity and lottery results are unknown. Designated validation pending; research-only, runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H558', latest_research_batch_note: 'H558 adds a source-bounded account of one 2009 Team B Nagoya stop within the three-city 「分身の術ツアー」. Official planned rosters and one attendee’s as-run report stay separate; 16 shared member topics are date-specific. Preserve unknown ticket terms, capacity, results, SKE guest identities and other-city as-run rosters.',
  sources: 2156, claims: 2262, group_event_research_rows: 1605, member_event_candidates: 5586,
  source_discovered_member_candidates: 17, known_verified_member_year_records: 1304, verified_member_year_denominator: null,
  history_matrix_rows: 543, history_matrix_checks: 542, history_matrix_gaps: 525, history_matrix_gap: 525,
  h558_sources_added: 2, h558_sources_reused: 1, h558_claims_added: 1, h558_group_events_added: 1,
  h558_member_event_candidates_added: 16, h558_shared_member_topic_rows_added: 16, h558_new_member_years_added: 0,
  h558_date_evidence_facts_added: 16, h558_identity_records_added: 0, h558_identity_records_updated: 16,
  h558_matrix_rows_added: 1, h558_runtime_changed: false, h558_validated: false,
  h558_validation_passed: 0, h558_validation_failed: 0,
  h558_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2156, latest_batch_claim_count: 2262, latest_batch_group_event_count: 1605,
  latest_batch_member_event_candidate_count: 5586, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 2, latest_batch_sources_reused: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 16,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 16, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 2, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 16, member_event_rows_updated: 0, member_event_candidates_added: 16, member_event_candidates_counted: 16, member_years_added: 0, member_years_updated: 16, identities_added: 0, identities_updated: 16, date_presence_facts_added: 16, date_evidence_rows_added: 16, matrix_rows_added: 1, annual_topic_counts_added: 16 },
  latest_research_batch_counts: { sources: 2, sources_reused: 1, claims: 1, group_events_added: 1, group_event_updates: 0, member_event_candidates_added: 16, shared_member_topic_groups: 1, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 16, runtime_changed: false },
});
for (const path of unique([...Object.values(paths), `${chronology}/sources.json`, `${chronology}/member-year-evidence-overrides.json`])) {
  if (![paths.sources, paths.claims, paths.events, paths.memberEvents, paths.coverage, paths.staged, paths.roster, paths.matrix, paths.summary].includes(path)) continue;
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.memberEvents ? memberEvents : path === paths.coverage ? coverage : path === paths.staged ? staged : path === paths.roster ? roster : path === paths.matrix ? matrix : summary;
  put(path, value);
}
console.log(JSON.stringify({ batch: 'H558', backup, added: { sources: 2, reusedSources: 1, claims: 1, groupEvents: 1, memberRows: 16, memberYears: 0, dateFacts: 16, matrixRows: 1 }, totals: { sources: 2156, claims: 2262, groupEvents: 1605, memberCandidates: 5586, dateFacts: 3704, matrixRows: 543, checks: 542, gaps: 525 }, runtimeChanged: false }));

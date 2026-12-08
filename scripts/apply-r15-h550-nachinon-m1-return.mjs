import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const backup = resolve(root, 'output/r15/backups/H550-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2008-nachinon-m1-second-round-return-h550.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: data + '/sources.json', claims: data + '/claims.json', events: data + '/events.json', memberEvents: data + '/member-events.json',
  coverage: chronology + '/member-year-coverage.json', staged: chronology + '/staged-members.json', roster: chronology + '/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), memberEvents = json(paths.memberEvents);
const coverage = json(paths.coverage), staged = json(paths.staged), roster = json(paths.roster), matrix = json(paths.matrix), summary = json(paths.summary);
const sourceIds = ['AKB15-S2145', 'AKB15-S2146'];
const claimId = 'AKB15-C2262';
const eventId = 'akb-2008-nachinon-m1-second-round-return';
const topic = 'akb_2008_nachinon_m1_second_round_return';
const members = [
  { id: 'akb-person:1db386f46abf', name: '佐藤夏希', row: 'akb15-member-h550-m1-return-sato-natsuki' },
  { id: 'akb-person:956c0ecc3696', name: '野呂佳代', row: 'akb15-member-h550-m1-return-noro-kayo' },
];
const reportAbsolute = resolve(root, reportPath);
const backupPaths = [...Object.values(paths), 'data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/claims.json', 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json', ...docs];
ensure(summary.latest_research_batch === 'H549' && summary.h549_validated === true && summary.h549_validation_passed === 556 && summary.h549_validation_failed === 0, 'H550 requires the validated H549 baseline.');
ensure(sources.length === 2140 && claims.length === 2253 && events.length === 1596 && memberEvents.length === 5568 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3686 && matrix.counts.rows === 534 && matrix.counts.checks === 533 && matrix.counts.gap === 516, 'H550 baseline changed; inspect before applying.');
ensure(!existsSync(backup) && !sources.some((row) => sourceIds.includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !memberEvents.some((row) => row.topic_group === topic) && !matrix.rows.some((row) => row.id === 'H550'), 'H550 destination already exists.');
for (const member of members) {
  const y = coverage.member_years.find((row) => row.member_id === member.id && row.year === 2008);
  ensure(coverage.members.some((row) => row.id === member.id && row.name_ja === member.name) && y && !y.counted_topic_ids.includes(topic), `Missing 2008 member-year path or duplicate topic for ${member.name}.`);
}

mkdirSync(backup, { recursive: true });
for (const path of unique([...Object.values(paths), ...docs])) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

sources.push(
  {
    id: sourceIds[0], title: 'M-1グランプリ2008官方檔案：11月3日東京第二回戰參賽者名單',
    url: 'https://www.m-1gp.com/archive/2008/1103.htm', published_at: null,
    publication_date_status: 'Official dated event-archive page; page publication timestamp is not displayed.', retrieved_at: '2026-11-19',
    source_level: 'A_official_event_archive_directly_opened',
    retrieval_status: 'Directly opened official M-1 Grand Prix 2008 Tokyo second-round list for Nov 3 at Laforet Museum Harajuku. The contestant page says passing names are red; text extraction loses colour, so advancement is not asserted.',
    observed_via: 'The page title identifies 11/3 Monday, second round Tokyo 5 at Laforet Museum Harajuku. Its contestant list includes なちのん（㈱ＡＫＳ）. The archive labels red text as pass but extracted text contains no recoverable color, so no pass/fail result is assigned.',
    content_sensitivity: 'Public competition entry list only; no private or sensitive detail.',
    rights_status: 'Factual metadata and concise paraphrase only; no contestant list or copyrighted graphics reproduced.', claims: [claimId],
  },
  {
    id: sourceIds[1], title: 'M-1グランプリ2008公式日程：東京第二回戰11月3日12時',
    url: 'https://www.m-1gp.com/archive/2008/index.htm', published_at: null,
    publication_date_status: 'Official annual schedule page; page publication timestamp is not displayed.', retrieved_at: '2026-11-19',
    source_level: 'A_official_event_schedule_directly_opened',
    retrieval_status: 'Directly opened official M-1 2008 schedule page; it lists the Nov 3 Tokyo second-round start time and venue. It is schedule metadata, not an independent as-run report.',
    observed_via: 'The schedule lists the 11/3 Tokyo second round at 12:00 at Laforet Museum Harajuku. It does not list contestants or an individual fan access route.',
    content_sensitivity: 'Public competition schedule metadata only.',
    rights_status: 'Factual metadata and concise paraphrase only.', claims: [claimId],
  },
);

claims.push({
  id: claimId,
  claim: 'M-1グランプリ官方2008年11月3日「東京5」第二回戰出場者檔案列有「なちのん（㈱ＡＫＳ）」；官方日程頁列當日12:00於東京・ラフォーレミュージアム原宿舉行。ORICON於2007年同期報道曾記錄佐藤夏希與野呂佳代當時希望翌年再挑戰；2008官方名單證實翌年再次列名。參賽名單的合格者顏色在文字擷取中遺失，故不推定晉級結果或實際表演、觀眾、票務、轉播及玩家觀看。',
  source_ids: [...sourceIds, 'AKB15-S1340'], event_date: '2008-11-03', known_since: null,
  valid_from: null, valid_to: null,
  date_precision: 'Official M-1 pages identify the dated round, scheduled start and venue; publication timestamps are absent. The 2007 ORICON report predates the listed 2008 return.',
  verification_status: 'Direct official 2008 contestant list and schedule plus an earlier contemporaneous ORICON report of the duo’s stated intention to return; official list color unavailable in text extraction, so outcome remains unknown.',
  claim_type: 'AKB48_NACHINON_2008_M1_SECOND_ROUND_RETURN_LISTING',
  module: 'MEMBER_PUBLIC_WORK_AND_CROSS_GENRE_ACTIVITY', sensitivity: 'normal',
  content_sensitivity: 'Public contest listing and attributed prior-year intention only.', rights_status: 'Metadata and concise paraphrase only.',
  content_review_status: 'Count one shared 2008 public-work topic for the two listed members. Do not infer advancement from missing text color, actual performance, access, audience, or player attendance.',
});

events.push({
  id: eventId, generation: null,
  member_ids: members.map((member) => member.id), member_names_ja: members.map((member) => member.name),
  event_date: '2008-11-03', event_end_date: null, known_since: null,
  date_precision: 'Official archive labels the round Nov 3, Monday; official schedule lists a 12:00 start. Page publication date and as-run report are absent.',
  kind: 'named_contestant_roster_entry_m1_second_round_return', title: 'M-1グランプリ2008 東京5 第二回戰：なちのん名單列載',
  venue: '東京・ラフォーレミュージアム原宿（官方日程列12:00開演）',
  source_ids: sourceIds, claim_ids: [claimId], related_event_ids: ['akb-2007-m1-grand-prix-nachinon-second-round'],
  verification_status: 'Official 2008 M-1 second-round contestant list includes なちのん（㈱ＡＫＳ）; official annual schedule supplies time and venue. The source text loses the red pass/fail formatting, so result and as-run performance remain unknown.',
  actual_attendance: 'The official archive lists the duo among the round’s contestants. It does not establish an individual player’s attendance or the crowd size.',
  event_access: 'The official schedule provides date/time/venue only; ticketing, public entry, broadcasting, recording and fan access were not located.',
  scope_note: 'One shared competition-entry topic for 佐藤夏希 and 野呂佳代. Keep the 2007 attempt as a separate prior-year event; do not infer a pass/fail outcome from inaccessible text colour or claim this was a group-wide activity.',
  playability: 'research_only; a fictional fan who recalls the previous year may recognize the returning duo in a public competitor list; another may be busy, live far away, skip comedy competitions, learn later, or never encounter it. These optional routes are not implemented.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The 2007 ORICON report records the duo’s stated wish to try again the following year; the official 2008 M-1 archive lists なちのん in the November 3 Tokyo second round.',
    optional_player_paths: ['recognize the duo from the previous year’s report', 'see only the official competitor listing and not attend', 'be occupied by work, school, distance or family responsibilities', 'learn about the return in a later retrospective', 'have no interest and continue another route'],
    boundaries: ['The 2008 official list does not establish advancement because its pass/fail color is not recoverable in the text extraction.', 'No live performance footage, ticket terms, broadcast, audience count or player attendance is established.', 'All player routes remain research-only; runtime/save/replay/frozen v0.11 unchanged.'],
  },
});

for (const member of members) {
  const row = {
    id: member.row, generation: 2, cohort: '2期', member_id: member.id, member_name_ja: member.name,
    event_date: '2008-11-03', known_since: null, kind: 'member_named_in_official_2008_m1_second_round_contestant_list',
    topic_group: topic, related_event_id: eventId, source_ids: [...sourceIds], claim_ids: [claimId], member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    verification_status: 'The official M-1 2008 Tokyo second-round contestant list names なちのん（㈱ＡＫＳ）; the duo identity is linked to the contemporaneous 2007 ORICON report. Counts one shared 2008 topic, not proof of performance outcome or player access.',
    date_precision: 'Official list labels 2008-11-03 Tokyo second round; annual schedule gives 12:00 and venue. Publication timestamp not shown.',
    content_sensitivity: 'Public contest listing only.', rights_status: 'Factual metadata and concise paraphrase only.',
    playability: 'research_only; fictional player awareness and access are optional and unimplemented.',
    scope_note: 'One shared return-entry topic for this duo only. Advancement, actual performance, admission and player attendance remain unknown.',
  };
  memberEvents.push(row);
  const identity = coverage.members.find((item) => item.id === member.id);
  const year = coverage.member_years.find((item) => item.member_id === member.id && item.year === 2008);
  const memberPath = identity.cohort_memberships?.find((item) => item.cohort_label === '2期');
  const cohort = coverage.cohorts.find((item) => item.cohort_label === '2期');
  const rosterCohort = roster.cohorts.find((item) => item.cohort_label === '2期');
  const stagedMember = staged.find((item) => item.id === member.id);
  ensure(identity && year && memberPath && cohort && rosterCohort, `Canonical member/year/cohort index missing for ${member.name}.`);
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: '2008-11-03',
    interval_type: 'one official 2008 M-1 contestant-list presence point; not a continuous membership interval',
    source_ids: [...sourceIds],
    verification_status: 'Official M-1 2008 second-round contestant list includes the duo; name listing only, with no advancement or as-run detail.',
    scope: 'One date-specific competitor-list entry; no formal accession, ongoing membership or individual player access inferred.',
  };
  identity.source_ids = unique([...(identity.source_ids ?? []), ...sourceIds]);
  identity.membership_intervals_verified ??= [];
  identity.membership_intervals_verified.push(presence);
  identity.membership_years_verified = unique([...(identity.membership_years_verified ?? []), 2008]).sort((a, b) => a - b);
  identity.event_count_by_verified_year['2008'] = (identity.event_count_by_verified_year['2008'] ?? 0) + 1;
  identity.member_event_candidates.push({ id: member.row, event_date: '2008-11-03', event_year: 2008, kind: row.kind, topic_group: topic, source_ids: [...sourceIds], verification_status: row.verification_status, counted_toward_member_year_target: true });
  identity.roster_source_status = `${identity.roster_source_status ?? ''}; H550 adds one 2008-11-03 M-1 second-round contestant-list fact for なちのん; no result or continuous interval inferred.`.replace(/^; /, '');
  year.interval_source_ids = unique([...(year.interval_source_ids ?? []), ...sourceIds]);
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(topic);
  year.supporting_date_facts.push({ fact_type: 'date_specific_public_activity_presence', date_value: '2008-11-03', source_ids: [...sourceIds], event_kind: row.kind, topic_group: topic, status: 'Official M-1 2008 second-round contestant archive lists なちのん（㈱ＡＫＳ）; result color not recovered.', interpretation: 'One date-specific list entry only; no advancement, performance result, formal membership or player attendance inferred.' });
  year.supporting_date_facts.sort((a, b) => String(a.date_value).localeCompare(String(b.date_value)));
  const target = year.required_topic_count ?? year.reference_topic_count ?? 2;
  year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  year.coverage_status = year.counted_topic_count >= target ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  memberPath.source_ids = unique([...(memberPath.source_ids ?? []), ...sourceIds]);
  memberPath.membership_intervals_verified ??= [];
  memberPath.membership_intervals_verified.push(presence);
  memberPath.membership_years_verified = unique([...(memberPath.membership_years_verified ?? []), 2008]).sort((a, b) => a - b);
  memberPath.verification_status ??= [];
  const pathNote = 'H550: official M-1 2008 archive lists なちのん in the Nov 3 Tokyo second round; no result or continuous interval inferred.';
  if (Array.isArray(memberPath.verification_status)) memberPath.verification_status.push(pathNote);
  else memberPath.verification_status += `; ${pathNote}`;
  if (stagedMember) {
    stagedMember.source_ids = unique([...(stagedMember.source_ids ?? []), ...sourceIds]);
    stagedMember.membership_intervals_verified ??= [];
    stagedMember.membership_intervals_verified.push(presence);
    stagedMember.membership_years_verified = unique([...(stagedMember.membership_years_verified ?? []), 2008]).sort((a, b) => a - b);
    stagedMember.verification_status = `${stagedMember.verification_status ?? ''}; ${pathNote}`.replace(/^; /, '');
  }
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(member.row);
  rosterCohort.roster_source_ids = unique([...(rosterCohort.roster_source_ids ?? []), ...sourceIds]);
  rosterCohort.date_specific_presence_fact_count += 1;
  roster.date_evidence.push({ member_id: member.id, cohort_label: '2期', cohort_path_labels: ['2期'], fact_type: 'date_specific_public_activity_presence', date_value: '2008-11-03', date_precision: 'day', source_ids: [...sourceIds], event_kind: row.kind, topic_group: topic, status: 'Official M-1 second-round roster lists なちのん; text extraction loses pass/fail color.', interpretation: 'One date-specific competition-list entry only; no advancement, performance, continuous membership or player attendance inferred.' });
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
roster.updated_at = '2026-11-19';
for (const cohort of roster.cohorts) cohort.date_presence_member_year_records = coverage.member_years.filter((row) => row.cohort_label === cohort.cohort_label || row.cohort_labels?.includes(cohort.cohort_label)).length;

const report = [
  '# H550｜なちのん再次參加M-1グランプリ：2008年第二回戰名單', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 名單記錄與前一年延續', '',
  '[M-1グランプリ官方2008年11月3日「東京5」第二回戰檔案](https://www.m-1gp.com/archive/2008/1103.htm)將「なちのん（㈱ＡＫＳ）」列於出場者名單。[官方日程頁](https://www.m-1gp.com/archive/2008/index.htm)另列當日12:00在東京・ラフォーレミュージアム原宿舉行第二回戰。該隊名單中的「紅字為合格者」格式在本次文字擷取中遺失，因此本記錄只確認名單列載；不推測她們當日是否晉級、表演內容或結果。', '',
  'ORICON於2007年11月報道佐藤夏希與野呂佳代曾以「なちのん」名義參加上一屆第二回戰，並記錄兩人當時表示希望翌年再挑戰。這只是當時的公開意向；2008年官方名單才是翌年再次列名的依據。兩年是兩次不同的年度賽事，不把它們合併成一次長期事件。', '',
  '## 玩家遭遇設計（未實作）', '',
  '- 2007年曾看過相關新聞的玩家，翌年可能在M-1參賽名單中認出「なちのん」；當年尚未入坑的人，可能只從比賽名單或稍後回顧認識她們。',
  '- 東京居民可比較當日工作／上課與中午賽程；遠方角色、輪班者或照顧家庭者可以不前往、只看公開名單、事後聽朋友提起，或完全沒遇到此事。官方頁沒有提供門票與入場方式，不能假定玩家可入場。',
  '- 也可以對漫才無興趣而略過。任何分支都不改寫她們的實際公開履歷，也不推定所有粉絲的反應。', '',
  '## 成員與資料界線', '',
  '將佐藤夏希與野呂佳代列為同一個2008共享公開工作題材，每人一筆11月3日的名單列載日期事實；她們的2008 member-year早已存在，本批不新增身份或人年。主張只說官方參賽者檔案列出組合，不說實際演出、晉級、現場觀眾、直播或玩家觀看。成員反應與玩家記憶均未有2008同期個別報道支持。', '',
  '## 入庫與驗收', '',
  '新增2個官方M-1頁面來源、1條主張、1個群體級年度比賽記錄、2筆共享成員候選與日期presence、1列研究矩陣；不新增人年／身份。指定研究驗證器只驗研究索引與凍結版本，不能證明runtime或實玩；runtime、存檔、replay與凍結v0.11未改。'
].join('\n');
writeFileSync(reportAbsolute, report + '\n', 'utf8');

matrix.rows.push({
  id: 'H550', subject: 'なちのん的2008年M-1グランプリ第二回戰再次列名',
  year_range: '2008-11-03; official 2008 contest pages have no publication timestamp', claim_ids: [claimId], claim_source: paths.claims,
  research_status: '2 directly opened official M-1 archive/schedule pages plus 1 reused 2007 contemporaneous ORICON report / 1 claim / 1 group event / 2 shared member rows / 2 date-presence facts; 0 new identities or member-years.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Count one shared 2008 topic for 佐藤夏希 and 野呂佳代 based on the official Nov 3 Tokyo second-round contestant list. Preserve the scheduled noon and venue; do not infer performance or advancement because red pass/fail styling is unavailable in extracted text. No ticketing, broadcast, audience, player attendance or runtime access is established; frozen v0.11/save/replay unchanged.',
  evidence: [...sourceIds.map((id) => `${paths.sources}#${id}`), `${paths.sources}#AKB15-S1340`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, ...members.map((member) => `${paths.memberEvents}#${member.row}`), ...members.map((member) => `${paths.coverage}#${member.id}@2008`), reportPath],
  note: '同一搭檔跨年再次參賽可成為玩家回想／重新注意的入口；可觀看名單、錯過、略過或不感興趣，所有玩家路徑仍是research-only。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H550｜なちのん再次列入2008年M-1第二回戰名單（指定研究驗收待跑）', '',
  '- 直讀M-1官方2008年11月3日東京5第二回戰名單及年度日程頁；用2007同期ORICON報道只作前一年參賽與翌年意向背景。',
  '- 只確認2008官方名單列有「なちのん」；不推定文字擷取遺失顏色所代表的晉級結果，也不推定演出／觀眾／票務／轉播。',
  '- 新增2來源／1主張／1群體事件／2名既有成員共享候選／2日期presence／1矩陣gap；0身份／人年。runtime、存檔、replay與v0.11未改。',
  '- 研究稿：docs/research/akb-2008-nachinon-m1-second-round-return-h550.md；備份：output/r15/backups/H550-2026-11-19-preapply/。',
  '- 預期2142來源／2254主張／1597群體事件／5570成員候選／3688日期facts；矩陣535列／534 checks／517 gaps；完整member-year分母unknown。'
]);
prepend('TASKS.md', [
  '## H550｜なちのん2008 M-1第二回戰名單與再次參賽', '',
  '- [x] 直讀官方2008年第二回戰名單及日程，核對11月3日、東京、12:00及なちのん列名。',
  '- [x] 將2007年同期報道中的「翌年再挑戰」只作前一年意向；不把遺失的合格標色解讀為通過／敗退。',
  '- [x] 新增2008共享工作題材至佐藤夏希與野呂佳代既有年度路徑；0新人年／身份，補2日期presence。',
  '- [ ] 執行指定研究驗收器，確認2007–2008歷史累積斷言及成員索引通過。',
  '- [ ] 從2008年其他公開工作、媒體、地域入口中繼續找去重且有來源的題材。'
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H550 (designated validator pending)', '',
  'H550 records なちのん’s return listing in the official 2008 M-1 Grand Prix Nov. 3 Tokyo second-round roster. The official annual schedule gives the noon start and Laforet Museum Harajuku. A reused 2007 ORICON report supplies only prior-year context: the duo said they hoped to try again; the 2008 official list establishes that they were listed the next year. Text extraction loses the roster’s red pass/fail styling, so advancement, as-run performance, audience, tickets and viewing stay unknown. Adds 2 sources / 1 claim / 1 group event / 2 shared member rows / 2 date facts / 1 matrix gap; 0 identities or member-years.',
  '',
  'Expected totals: 2142 sources / 2254 claims / 1597 group events / 5570 member candidates / 3688 date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 535 rows / 534 checks / 517 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: docs/research/akb-2008-nachinon-m1-second-round-return-h550.md. Pre-apply snapshot: output/r15/backups/H550-2026-11-19-preapply/. Apply script: scripts/apply-r15-h550-nachinon-m1-return.mjs. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.'
]);
prepend('DEBUG_HANDOFF.md', [
  '## H550 validation checkpoint — pending', '',
  '- H550 adds 2 sources / 1 claim / 1 group event / 2 member-event rows and date-presence facts / 1 matrix gap. It updates two existing 2008 member-years; adds no identity or member-year.',
  '- Expected totals: 2142 sources, 2254 claims, 1597 events, 5570 member candidates, 3688 date facts; matrix 535 / 534 / 517. Full denominator remains unknown.',
  '- Run only node scripts/validate-r15-research.mjs. Do not run build/game/browser tests. Preserve frozen v0.11; advancement and as-run remain unknown.'
]);
prepend('SOURCE_INVENTORY.md', [
  '## H550來源使用｜なちのん2008年M-1再次參賽名單', '',
  '- 兩個直接開啟的M-1グランプリ官方2008頁面分別支持11月3日東京第二回戰參賽者名單，以及12:00／ラフォーレミュージアム原宿排程；再用H303已收ORICON來源作前一年意向背景。',
  '- 新增2來源／1主張／1群體event／2成員共享題材與presence；名單合格紅字無法從文字擷取還原，故不記晉級結果。',
  '- 範圍及缺口見docs/research/akb-2008-nachinon-m1-second-round-return-h550.md。'
]);
prepend('RESEARCH_REPORT.md', [
  '## H550｜なちのん再次列入M-1グランプリ2008第二回戰名單', '',
  '- 官方M-1參賽者頁列有「なちのん（㈱ＡＫＳ）」；官方日程頁列2008-11-03 12:00東京・ラフォーレミュージアム原宿。2007 ORICON只作她們曾表示翌年再挑戰的背景。',
  '- 本次文字擷取遺失通過名單的紅色格式，故晉級、實際演出、觀眾、入場、轉播和個人接觸均unknown。',
  '- 新增2來源／1主張／1群體事件／2共享member rows／2日期facts／1 matrix gap；0新身份／人年。Research-only：docs/research/akb-2008-nachinon-m1-second-round-return-h550.md。'
]);
prepend('README.md', [
  '## Latest research update — H550', '',
  'H550 adds the official 2008 M-1 second-round roster listing for なちのん, with the annual schedule and prior-year intention kept separate. The pass/fail text styling was not recoverable, so no advancement result is asserted.',
  'Adds 2 sources / 1 claim / 1 group event / 2 member rows; totals 2142 sources / 2254 claims / 1597 group events / 5570 member candidates / 3688 date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 535 rows / 534 checks / 517 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.',
  'Validation is pending. Research-only; runtime/save/replay/frozen v0.11 unchanged. Report: docs/research/akb-2008-nachinon-m1-second-round-return-h550.md.'
]);

Object.assign(summary, {
  latest_research_batch: 'H550', latest_research_batch_note: 'H550 adds the official 2008 M-1 contestant-list return for なちのん; pass/fail color and as-run result are not recoverable, so it remains a roster-listing fact.',
  sources: 2142, claims: 2254, group_event_research_rows: 1597, member_event_candidates: 5570,
  history_matrix_rows: 535, history_matrix_checks: 534, history_matrix_gaps: 517, history_matrix_gap: 517,
  h550_sources_added: 2, h550_claims_added: 1, h550_group_events_added: 1, h550_member_event_candidates_added: 2,
  h550_shared_member_topic_rows_added: 2, h550_new_member_years_added: 0, h550_date_evidence_facts_added: 2,
  h550_identity_records_added: 0, h550_matrix_rows_added: 1, h550_runtime_changed: false,
  h550_validated: false, h550_validation_passed: 0, h550_validation_failed: 0,
  h550_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2142, latest_batch_claim_count: 2254, latest_batch_group_event_count: 1597,
  latest_batch_member_event_candidate_count: 5570, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 2, latest_batch_sources_reused: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 2,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 2, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 2, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 2, member_event_rows_updated: 0, member_event_candidates_added: 2, member_event_candidates_counted: 2, member_years_added: 0, member_years_updated: 2, identities_added: 0, identities_updated: 2, date_presence_facts_added: 2, date_evidence_rows_added: 2, matrix_rows_added: 1, annual_topic_counts_added: 1 },
  latest_research_batch_counts: { sources: 2, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 2, shared_member_topic_groups: 1, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 2, runtime_changed: false },
});

for (const path of unique(Object.values(paths))) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.memberEvents ? memberEvents : path === paths.coverage ? coverage : path === paths.staged ? staged : path === paths.roster ? roster : path === paths.matrix ? matrix : path === paths.summary ? summary : null;
  if (value !== null) put(path, value);
}
console.log(JSON.stringify({ batch: 'H550', backup, added: { sources: 2, claims: 1, groupEvents: 1, memberRows: 2, memberYears: 0, dateFacts: 2, matrixRows: 1 }, totals: { sources: 2142, claims: 2254, groupEvents: 1597, memberCandidates: 5570, dateFacts: 3688, matrixRows: 535, checks: 534, gaps: 517 }, runtimeChanged: false }));

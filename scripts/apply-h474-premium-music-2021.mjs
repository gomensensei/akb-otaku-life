import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  validationArtifact: 'output/r15/research-validation.json',
};
const backup = 'output/r15/backups/H474-2026-11-17-preapply-final';
const reportPath = 'docs/research/akb-2021-premium-music-flying-get-new-center-h474.md';
const docs = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const touched = [...Object.values(P), ...docs, reportPath];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), memberEvents = json(P.members);
const coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H473', 'H474 requires the validated H473 baseline.');
must(sources.length === 2001 && claims.length === 2098 && events.length === 1518 && memberEvents.length === 5346, 'H474 source/event baseline changed; reconcile before applying.');
must(coverage.members.length === 421 && coverage.member_years.length === 1280 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3545, 'H474 member chronology baseline changed; reconcile before applying.');
must(matrix.counts.rows === 461 && matrix.counts.checks === 460 && matrix.counts.gap === 443, 'H474 history matrix baseline changed.');
must(!existsSync(resolve(root, backup)), 'H474 backup already exists; inspect it before retrying.');
must(!existsSync(resolve(root, reportPath)), 'H474 report already exists; inspect before retrying.');

const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const file of touched) {
  if (!existsSync(resolve(root, file))) continue;
  const target = resolve(backupRoot, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}

const sourceDefs = [
  {
    id: 'AKB15-S2004', title: 'AKB48 Team 8官方：東北新代表三人於ABA番組祭初披露',
    url: 'https://www.akb48team8.jp/news/hokkaido_tohoku/20191013-768957761203956.php', published_at: '2019-10-13',
    publication_date_status: 'Official Team 8 archive directly opened; dated 2019-10-13.',
    retrieval_status: 'directly_opened_official_same_day_event_and_member_statement', source_level: 'A_official_group_event_and_member_statement',
    observed_via: 'The official page says three new Tohoku representatives, including 福島県代表・長谷川百々花, were unveiled at ABA番組祭 on 2019-10-13; it describes her first public talk/performance context with a six-member Tohoku Team 8 unit performing「47の素敵な街へ」and reproduces her public thanks. The page does not establish player access, the complete festival program or a formal contract start date.',
    retrieved_at: '2026-11-17', content_sensitivity: 'public_member_first_appearance_and_group_performance',
    rights_status: 'Factual metadata and paraphrase only; no image, song, choreography or full statement mirrored.', claims: ['AKB15-C2106'],
  },
  {
    id: 'AKB15-S2005', title: 'AKB48 Team 8官方：Premium Music 2021預告四名成員出演',
    url: 'https://www.akb48team8.jp/news/list/20210322-448596371623840.php', published_at: '2021-03-22',
    publication_date_status: 'Official Team 8 archive entry dated 2021-03-22 and indexed with its full text; direct open returned a provider cache miss on 2026-11-17.',
    retrieval_status: 'official_archive_search_index_text_direct_open_cache_miss', source_level: 'A_official_advance_broadcast_notice',
    observed_via: 'The official Team 8 archive search result states that「Premium Music 2021」was scheduled for 2021-03-24 from 19:00 to 22:54 and names 長谷川百々花、岡部麟、小栗有以、下尾みう as planned appearances. This is a schedule, not proof that all four appeared in the same segment or a complete AKB48 as-run cast.',
    retrieved_at: '2026-11-17', content_sensitivity: 'public_group_broadcast_schedule',
    rights_status: 'Factual schedule metadata and paraphrase only; no image or broadcast material mirrored.', claims: ['AKB15-C2108'],
  },
  {
    id: 'AKB15-S2006', title: 'ENCOUNT：Premium Music 2021「フライングゲット」與長谷川百々花',
    url: 'https://encount.press/archives/153707/', published_at: '2021-03-24',
    publication_date_status: 'Contemporaneous editorial report directly opened; dated 2021-03-24.',
    retrieval_status: 'directly_opened_same_day_as_run_and_social_reaction_report', source_level: 'B_contemporaneous_editorial_report_with_embedded_public_post',
    observed_via: 'ENCOUNT reports that AKB48 performed「フライングゲット」as the first song in a hit medley and identifies 長谷川百々花 as center; it describes past performance footage mixed into the presentation. The report quotes a selected sample of social posts and embeds Hasegawa’s same-day public post saying she felt nervous about many firsts and was glad to finish the performance. These are source-attributed samples, not universal fan consensus or private interaction.',
    retrieved_at: '2026-11-17', content_sensitivity: 'public_minor_member_performance_and_limited_social_reaction',
    rights_status: 'Metadata and paraphrase only; no article text, image, social post image, music, lyrics or footage mirrored.', claims: ['AKB15-C2109', 'AKB15-C2110'],
  },
  {
    id: 'AKB15-S2007', title: 'AKB48 Team 8官方：長谷川百々花活動終了公告',
    url: 'https://www.akb48team8.jp/news/hokkaido_tohoku/20210326-107803016160181.php', published_at: '2021-03-26',
    publication_date_status: 'Official Team 8 archive entry dated 2021-03-26 and indexed with the statement text; direct open returned a provider cache miss on 2026-11-17.',
    retrieval_status: 'official_archive_search_index_text_direct_open_cache_miss', source_level: 'A_official_member_activity_end_announcement',
    observed_via: 'The official statement says that following 長谷川百々花’s stated intention to end activities and discussions, the exclusive management agreement ended by mutual agreement on 2021-03-26 and her Team 8 activity ended. It does not disclose further personal reasons; none are inferred.',
    retrieved_at: '2026-11-17', content_sensitivity: 'public_member_activity_end; no reason speculation',
    rights_status: 'Factual official status and paraphrase only; no private or unverified explanation mirrored.', claims: ['AKB15-C2111'],
  },
];
must(sourceDefs.every((row) => !sources.some((existing) => existing.id === row.id || existing.url === row.url)), 'H474 source ID or URL collision; reconcile instead of duplicating.');
const existingChronicle = sources.find((row) => row.id === 'AKB15-S2001' && row.url === 'https://www.akb48.co.jp/about/chronicle/');
must(existingChronicle, 'H474 requires the already catalogued official AKB Chronicle source AKB15-S2001.');

const claimDefs = [
  {
    id: 'AKB15-C2106', claim: 'AKB48 Team 8官方2019-10-13報道指出，秋田、岩手、福島三名東北新代表於ABA番組祭披露；福島代表長谷川百々花與既有東北成員同台參與公開錄影及Team 8曲目演出。這證明該日公開活動存在，不等於合約開始日、所有觀眾入場資格或任何玩家曾在場。',
    source_ids: ['AKB15-S2004'], event_date: '2019-10-13', known_since: '2019-10-13', date_precision: 'official same-day event report; public unveiling/activity date, not formal accession date',
    verification_status: 'directly opened official Team 8 report names Hasegawa and the activity; exact accession date and player access are not established',
    scope: 'Count one named public activity slice for 長谷川百々花 in 2019. Do not infer uninterrupted membership, player presence, or a universal fan response.', content_sensitivity: 'public_member_first_appearance_and_group_performance',
  },
  {
    id: 'AKB15-C2107', claim: 'AKB48官方Chronicle在2021-03-24列出「日テレ音楽特番」。年表條目本身只支持日期與團體時間線，節目名稱、預定時間與成員名單由官方Team 8公告另行支持。',
    source_ids: ['AKB15-S2001'], event_date: '2021-03-24', known_since: 'unknown', date_precision: 'undated official chronology item placed under 2021-03-24',
    verification_status: 'directly opened official Chronicle; use only for the date-level group entry',
    scope: 'Do not infer the individual AKB48 segment start or full as-run cast from Chronicle.', content_sensitivity: 'public_group_broadcast_chronology',
  },
  {
    id: 'AKB15-C2108', claim: 'AKB48 Team 8官方2021-03-22預告稱「Premium Music 2021」將於3月24日19:00–22:54播出，並列長谷川百々花、岡部麟、小栗有以、下尾みう出演。這是四人的預告名單與節目總時段；不能推成四人同一段落的完整實演名單。',
    source_ids: ['AKB15-S2005'], event_date: '2021-03-24', known_since: '2021-03-22', date_precision: 'official advance notice; whole-program scheduled window',
    verification_status: 'official archive search-index text preserved; direct page retrieval returned a cache miss',
    scope: 'Keep announced names separate from the as-run evidence. Actual AKB segment time and full participating roster remain unknown.', content_sensitivity: 'public_group_broadcast_schedule',
  },
  {
    id: 'AKB15-C2109', claim: 'ENCOUNT於2021-03-24當晚報道指，AKB48在「Premium Music 2021」的ヒットメドレー以「フライングゲット」開場，長谷川百々花擔任該曲Center，並採用混合過往影像的演出。此為具名同日媒體報道的實演事實；不代表所有AKB成員均已逐一核名。',
    source_ids: ['AKB15-S2006'], event_date: '2021-03-24', known_since: '2021-03-24', date_precision: 'same-day editorial report of completed broadcast segment',
    verification_status: 'contemporaneous report directly opened; individual as-run center role identified, complete cast unknown',
    scope: 'One sourced 2021 public-performance topic for Hasegawa; do not assume a viewer watched live or had access to a replay.', content_sensitivity: 'public_minor_member_performance',
  },
  {
    id: 'AKB15-C2110', claim: '同一當時報道摘錄數則觀眾社群貼文並提及「#AKB48」趨勢，同時嵌入長谷川百々花當日公開貼文；她表示面對許多第一次感到不安，並慶幸順利完成演出。這只證明報道收錄了這些個別反應及公開貼文，不代表全體觀眾或粉絲的共同情緒。',
    source_ids: ['AKB15-S2006'], event_date: '2021-03-24', known_since: '2021-03-24', date_precision: 'same-day report embeds a dated public post and a selected set of posts',
    verification_status: 'public posts are attributed through the contemporaneous article; sample not treated as population data',
    scope: 'Fan-reaction memory is optional and source-attributed; do not invent a specific player/member exchange, trend scale or consensus.', content_sensitivity: 'public_minor_member_post_and_limited_social_sample',
  },
  {
    id: 'AKB15-C2111', claim: 'AKB48 Team 8官方2021-03-26公告表示，接獲長谷川百々花活動辭退意向並協議後，專屬管理合約於當日合意解約，Team 8活動亦於當日結束。公告沒有公開更多個人原因；本研究不引用網絡傳聞、不判定因果，也不把活動終了改寫成普通卒業。',
    source_ids: ['AKB15-S2007'], event_date: '2021-03-26', known_since: '2021-03-26', date_precision: 'official announcement and stated effective date',
    verification_status: 'official statement preserved in archive search-index text; direct page returned a cache miss',
    scope: 'This is a separate status update two days after the broadcast; temporal proximity does not establish causation. No motive, misconduct or private dialogue is inferred.', content_sensitivity: 'public_member_activity_end; no reason speculation; optional skip if used in future narrative',
  },
];
must(claimDefs.every((row) => !claims.some((existing) => existing.id === row.id)), 'H474 claim ID collision.');
sources.push(...sourceDefs);
claims.push(...claimDefs);
existingChronicle.observed_via += ' The same undated evolving official chronology also lists「日テレ音楽特番」under 2021-03-24; this supports only that date-level group entry, not the segment time or a complete as-run roster.';
existingChronicle.claims ||= [];
if (!existingChronicle.claims.includes('AKB15-C2107')) existingChronicle.claims.push('AKB15-C2107');

const person = coverage.members.find((row) => row.id === 'akb-person:1c6d97006275' && row.name_ja === '長谷川百々花');
must(person, 'H474 canonical identity for 長谷川百々花 missing; do not create a duplicate.');
const topic2019 = 'akb48_team8_2019_tohoku_representative_unveiling';
const topic2021Center = 'akb48_2021_premium_music_flying_get_center';
const topic2021End = 'hasegawa_momoka_2021_activity_end_notice';
const event2019Id = 'akb-2019-team8-tohoku-new-members-aba-debut-2019-10-13';
const event2021Id = 'akb-2021-premium-music-2021-ntv-hitmedley-2021-03-24';
const eventEndId = 'akb-2021-hasegawa-momoka-activity-ended-2021-03-26';
must(!events.some((row) => [event2019Id, event2021Id, eventEndId].includes(row.id)), 'H474 group event ID collision.');

const groupEvents = [
  {
    id: event2019Id, generation: null, member_ids: [], member_names_ja: ['AKB48 Team 8', '長谷川百々花'],
    event_date: '2019-10-13', known_since: '2019-10-13', title: 'Team 8東北新代表於ABA番組祭首次披露',
    kind: 'team8_new_tohoku_representatives_public_unveiling_and_performance', source_ids: ['AKB15-S2004'], claim_ids: ['AKB15-C2106'],
    verification_status: 'Official same-day report identifies the three new representatives and describes one six-member Tohoku Team 8 program segment; the wider festival roster is not claimed.',
    actual_attendance: 'The official report says the three newly unveiled representatives joined three existing Tohoku members for a recorded program segment and performed「47の素敵な街へ」. No player attendance, festival access terms, complete day schedule or later archive availability is established.',
    playability: 'research_only; a future story may encounter the local report, a regional TV/program mention or later group history. In-person access and replay are unknown; seeing the notice, missing it, or passing it by are all valid.',
    scope_note: 'One public activity date for 長谷川百々花, not a formal Team 8 accession date or a continuous tenure interval.',
  },
  {
    id: event2021Id, generation: null, member_ids: [], member_names_ja: ['AKB48'],
    event_date: '2021-03-24', known_since: '2021-03-22', title: '日本テレビ「Premium Music 2021」AKB48ヒットメドレー',
    kind: 'ntv_music_special_hit_medley_with_young_member_centering_a_classic', source_ids: ['AKB15-S2001', 'AKB15-S2005', 'AKB15-S2006'], claim_ids: ['AKB15-C2107', 'AKB15-C2108', 'AKB15-C2109', 'AKB15-C2110'],
    verification_status: 'Official Chronicle dates the NTV special; official Team 8 notice lists four planned appearances and the whole-program window; same-day media reporting confirms Hasegawa centered「フライングゲット」. Complete as-run roster and AKB segment time remain unknown.',
    actual_attendance: 'The source-supported completed segment is「フライングゲット」with 長谷川百々花 at center and archival imagery mixed into the presentation. The official scheduled names were 長谷川百々花、岡部麟、小栗有以、下尾みう; the notice does not prove the exact on-air context for each, and this is not a complete AKB48 roster.',
    playability: 'research_only; possible future encounters include catching a song during the 19:00–22:54 whole-program window, hearing about the younger center at school/work the next day, recognizing the older song without learning the member name, or skipping. No exact AKB segment time, replay, overseas live access or player viewing is established.',
    access: { scheduled_program_window_jst: '19:00–22:54', actual_akb_segment_time: 'unknown', scheduled_team8_names: ['長谷川百々花', '岡部麟', '小栗有以', '下尾みう'], as_run_complete_roster: 'unknown', replay_access: 'unknown', overseas_live_eligibility: 'unknown', individual_viewing: 'unknown' },
    content_sensitivity: 'public_member_spotlight; social response is a reported sample and optional, not a universal reaction',
    scope_note: 'The change from a familiar 2011 song to a newly visible center can inspire a later player memory. It does not guarantee interest, a new 推し, replay availability, or any fan reaction.',
  },
  {
    id: eventEndId, generation: null, member_ids: ['akb-person:1c6d97006275'], member_names_ja: ['長谷川百々花'],
    event_date: '2021-03-26', known_since: '2021-03-26', title: '長谷川百々花活動終了公告',
    kind: 'official_member_activity_end_notice_following_public_broadcast', source_ids: ['AKB15-S2007'], claim_ids: ['AKB15-C2111'],
    verification_status: 'Official Team 8 notice gives the activity-end date and public statement. No private reason or causal link to the broadcast is established.',
    actual_attendance: 'This is an official status announcement, not a scheduled performance or a member appearance. The reported agreement and group activity end are limited to the notice wording.',
    playability: 'research_only; if a future story presents the public update, keep it neutral, optional and skippable. Do not imply cause, grant loss/reward points, add rumors, or create private member-to-player dialogue.',
    content_sensitivity: 'public_member_activity_end; optional skip required for any future narrative',
    scope_note: 'Separate from the March 24 music program. The two-day sequence is chronology only; no causal inference.',
  },
];
events.push(...groupEvents);

const memberSpecs = [
  { id: 'akb15-member-h474-hasegawa-2019-team8-unveiling', year: 2019, date: '2019-10-13', known: '2019-10-13', cohort: 'チーム8', topic: topic2019, kind: 'member_named_team8_public_introduction_and_first_stage_2019', sourceIds: ['AKB15-S2004'], claimIds: ['AKB15-C2106'], eventId: event2019Id, role: '官方同日報道列長谷川百々花為福島県代表的新成員，並記錄她參與公開披露活動。她在官方回顧中談到首次公開演出時的緊張與感謝；此為公開內容，不能推成所有觀眾或玩家的共同反應。', sensitivity: 'public_member_first_appearance', factType: 'date_specific_public_member_debut_activity_in_team8_2019', factStatus: 'Official same-day report names Hasegawa in the public unveiling/performance; this establishes activity presence only, not a formal accession date or continuous membership.', factInterpretation: 'Count one 2019 Team 8 public-activity topic for this member; no player attendance or full membership interval is inferred.' },
  { id: 'akb15-member-h474-hasegawa-2021-flying-get-center', year: 2021, date: '2021-03-24', known: '2021-03-24', cohort: 'チーム8', topic: topic2021Center, kind: 'member_named_center_in_premium_music_2021_hit_medley', sourceIds: ['AKB15-S2005', 'AKB15-S2006'], claimIds: ['AKB15-C2108', 'AKB15-C2109', 'AKB15-C2110'], eventId: event2021Id, role: '官方公告預告其出演；當日媒體報道確認她在「フライングゲット」擔任Center，並摘錄部分觀眾留言及她本人公開發文。報道樣本不代表粉絲共識；本列不寫私人互動或普遍反應。', sensitivity: 'public_minor_member_performance_and_optional_social_reaction', factType: 'date_specific_public_member_center_role_in_2021_ntv_premium_music', factStatus: 'Official advance notice names the member; same-day reporting confirms the completed center role. This is a single event date, not a full 2021 membership interval.', factInterpretation: 'Count one 2021 public performance topic; do not assume the player watched live or had access to a replay.' },
  { id: 'akb15-member-h474-hasegawa-2021-activity-end', year: 2021, date: '2021-03-26', known: '2021-03-26', cohort: 'チーム8', topic: topic2021End, kind: 'member_named_official_activity_end_announcement_2021', sourceIds: ['AKB15-S2007'], claimIds: ['AKB15-C2111'], eventId: eventEndId, role: '官方公告記錄其活動辭退意向、協議及2021-03-26活動終了。公告未公開其他個人原因；這與兩日前的電視演出只存在時間先後關係，不作因果推論。', sensitivity: 'public_member_activity_end; optional skip; no motive speculation', factType: 'official_activity_end_date_for_team8_member_2021', factStatus: 'Official statement states that Team 8 activity ended on 2021-03-26 after an activity-withdrawal intention and agreement; no further motive is inferred.', factInterpretation: 'Count one distinct 2021 status-update topic; do not conflate with the earlier TV performance or describe it as ordinary graduation.' },
];
const memberRows = [];
for (const spec of memberSpecs) {
  const yearId = person.id + '@' + spec.year;
  let year = coverage.member_years.find((row) => row.member_id === person.id && row.year === spec.year);
  if (!year) {
    year = {
      member_id: person.id, name_ja: person.name_ja, year: spec.year, interval_source_ids: [], preserved_evidence_record_ids: [], supporting_date_facts: [],
      cohort_label: spec.cohort, counted_topic_count: 0, counted_topic_ids: [], generation: null, assigned_priority_groups: [],
      reference_topic_count: 2, required_topic_count: 2, target_is_mandatory: false, coverage_status: 'below_minimum_no_forced_followup',
      assigned_target_status: 'below_assigned_target_no_forced_search', id: yearId, cohort_labels: [spec.cohort],
    };
    must(!coverage.member_years.some((row) => row.id === yearId), 'H474 point-year ID collision: ' + yearId);
    coverage.member_years.push(year);
  }
  must(!year.counted_topic_ids.includes(spec.topic), 'H474 topic already counted: ' + spec.topic);
  must(!memberEvents.some((row) => row.id === spec.id), 'H474 member-event ID collision: ' + spec.id);
  const fact = {
    member_id: person.id, cohort_label: spec.cohort, cohort_path_labels: [spec.cohort], fact_type: spec.factType,
    date_value: spec.date, date_precision: 'source-dated public activity/status on this date; not a full membership interval',
    source_ids: spec.sourceIds, status: spec.factStatus, interpretation: spec.factInterpretation,
  };
  year.counted_topic_ids.push(spec.topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.supporting_date_facts ||= [];
  year.supporting_date_facts.push(fact);
  for (const sourceId of spec.sourceIds) if (!year.interval_source_ids.includes(sourceId)) year.interval_source_ids.push(sourceId);
  year.preserved_evidence_record_ids ||= [];
  if (!year.preserved_evidence_record_ids.includes(yearId)) year.preserved_evidence_record_ids.push(yearId);
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  roster.date_evidence.push({ ...fact, cohort_path_labels: [spec.cohort] });
  person.coverage_status_by_year ||= {};
  person.coverage_status_by_year[String(spec.year)] = year.coverage_status;
  memberRows.push({
    id: spec.id, generation: null, cohort: spec.cohort, member_id: person.id, member_name_ja: person.name_ja,
    event_date: spec.date, event_year: spec.year, announcement_date: spec.known, known_since: spec.known, kind: spec.kind,
    topic_group: spec.topic, related_event_id: spec.eventId, related_event_ids: [spec.eventId], source_ids: spec.sourceIds, claim_ids: spec.claimIds,
    verification_status: 'Named public activity/status is source-supported for this date; no full continuous membership interval or player presence is inferred.',
    content_sensitivity: spec.sensitivity, member_year_counted: true, research_target_tier: 'one sourced member/topic in a year; non-mandatory reference target',
    participation_role: spec.role,
    playability: 'research_only; future portrayal is an optional source-based encounter, not a verified playable event. No member-to-player private response, universal fan reaction, guaranteed live viewing or replay is inferred.',
    date_precision: 'dated public activity/status record; no continuous interval inferred',
    scope_note: spec.year === 2021 && spec.topic === topic2021End ? 'Distinct official status notice two days after the broadcast; chronological proximity does not imply causality.' : 'One source-supported public activity topic; no player attendance or universal reaction is inferred.',
  });
}
memberEvents.push(...memberRows);

// Keep the returning member's separate Team 8 path and 22期 return in one identity record.
const team8Membership = person.cohort_memberships.find((row) => row.cohort_label === 'チーム8');
const team8Facts = [
  { valid_from: null, valid_to: null, activity_presence_at: '2019-10-13', interval_type: 'officially documented Team 8 public unveiling and stage activity', source_ids: ['AKB15-S2004'], verification_status: 'Official same-day report names the member at a Team 8 public activity; this is not a formal accession date.', scope: 'One public activity slice only; do not infer the contract start or continuous service period.' },
  { valid_from: null, valid_to: null, activity_presence_at: '2021-03-24', interval_type: 'named center role in a completed NTV music-special segment', source_ids: ['AKB15-S2006'], verification_status: 'Same-day editorial report confirms the completed public performance role.', scope: 'One appearance date only; no exact continuous interval inferred.' },
  { valid_from: null, valid_to: '2021-03-26', activity_presence_at: '2021-03-26', interval_type: 'official Team 8 activity-end date', source_ids: ['AKB15-S2007'], verification_status: 'Official statement says Team 8 activity ended on this date; formal accession date remains unknown.', scope: 'Use as the publicly stated activity end for this Team 8 path; do not infer private reason or preceding continuous participation.' },
];
if (!team8Membership) {
  person.cohort_memberships.push({ cohort_label: 'チーム8', cohort_type: 'recruitment_or_affiliation_path', source_ids: ['AKB15-S2004', 'AKB15-S2006', 'AKB15-S2007'], verification_status: ['Officially documented 2019 public unveiling, 2021 broadcast role and 2021 activity end; formal accession date and continuous interval are unknown.'], joined_at: null, last_enrolled_at: '2021-03-26', withdrawal_request_announced_at: null, membership_intervals_verified: team8Facts, membership_years_verified: [2019, 2021] });
} else {
  for (const fact of team8Facts) if (!team8Membership.membership_intervals_verified.some((row) => row.activity_presence_at === fact.activity_presence_at && row.interval_type === fact.interval_type)) team8Membership.membership_intervals_verified.push(fact);
  for (const year of [2019, 2021]) if (!team8Membership.membership_years_verified.includes(year)) team8Membership.membership_years_verified.push(year);
}
person.cohort_labels = [...new Set([...(person.cohort_labels ?? []), 'チーム8'])];
person.source_ids ||= [];
for (const id of ['AKB15-S2004', 'AKB15-S2006', 'AKB15-S2007']) if (!person.source_ids.includes(id)) person.source_ids.push(id);
person.membership_intervals_verified ||= [];
for (const fact of team8Facts) if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === fact.activity_presence_at && row.scope === fact.scope)) person.membership_intervals_verified.push({ ...fact, cohort_label: 'チーム8' });
person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2019, 2021])].sort((a, b) => a - b);
person.runtime_data ||= {};
person.runtime_data.previous_public_team8_unveiling = '2019-10-13';
person.runtime_data.previous_team8_activity_end = '2021-03-26';

const byNameYear = (name, year) => coverage.member_years.find((row) => row.name_ja === name && row.year === year);
const newYearCount = memberRows.filter((row, index, all) => all.findIndex((item) => item.event_year === row.event_year) === index && coverage.member_years.find((x) => x.member_id === person.id && x.year === row.event_year)?.counted_topic_ids.length === 1).length;
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;

matrix.rows.unshift({
  id: 'H474', subject: '長谷川百々花：Team 8初披露、Premium Music 2021的《フライングゲット》Center與兩日後活動終了公告',
  year_range: '2019-10-13 to 2021-03-26', claim_ids: claimDefs.map((row) => row.id), claim_source: P.claims,
  research_status: 'Four new sources plus one reused official chronology / six claims / three group timeline rows / three Hasegawa member-topic rows; 2019 and 2021 point-years; Team 8 path and 22期 return share one identity, formal 2019 start and continuous interval unknown.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate the 2019 Team 8 public unveiling from the 2021 NTV special and the 2021-03-26 official activity-end notice. Keep the four planned broadcast names distinct from the confirmed Hasegawa center role; leave the AKB segment time, complete as-run cast, replay, overseas access and individual player viewing unknown. Preserve this member as one identity with a documented Team 8 path and 22期 return, but do not infer a formal first accession date or uninterrupted interval. Treat selected social posts as a media sample, not a fan consensus. Any future narrative about the two-day sequence must be optional and neutral, with no reason speculation, causal link, private dialogue, reward or penalty. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [P.sources + '#AKB15-S2001', ...sourceDefs.map((row) => P.sources + '#' + row.id), ...claimDefs.map((row) => P.claims + '#' + row.id), ...groupEvents.map((row) => P.events + '#' + row.id), ...memberRows.map((row) => P.members + '#' + row.id)],
  note: 'Unknown: formal Team 8 accession date; continuous membership intervals; complete on-air AKB48 roster; exact AKB segment time; individual broadcast/replay/overseas access; size and representativeness of reported social reaction; motive beyond the official activity-end notice; player outcomes and future runtime.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(`${backup}/${P.validator}`);
validator = validator.replaceAll("'H473'].includes(researchSummary.latest_research_batch)", "'H473','H474'].includes(researchSummary.latest_research_batch)");
must(validator.includes("'H473','H474'].includes(researchSummary.latest_research_batch)"), 'H474 compatibility allowlist update is missing.');
const h474Check = [
  "check('H474 records the sourced 2019–2021 Hasegawa Team 8 timeline and Premium Music center role without inventing access or motive',()=>{",
  " const ids=['AKB15-S2001','AKB15-S2004','AKB15-S2005','AKB15-S2006','AKB15-S2007'],cs=['AKB15-C2106','AKB15-C2107','AKB15-C2108','AKB15-C2109','AKB15-C2110','AKB15-C2111'],broadcast=groupEvents.find(x=>x.id==='akb-2021-premium-music-2021-ntv-hitmedley-2021-03-24'),end=groupEvents.find(x=>x.id==='akb-2021-hasegawa-momoka-activity-ended-2021-03-26'),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h474-hasegawa-')),row=historyMatrix.rows.find(x=>x.id==='H474'),report=readFileSync(resolve(root,'docs/research/akb-2021-premium-music-flying-get-new-center-h474.md'),'utf8'),h=coverageRaw.members.find(x=>x.id==='akb-person:1c6d97006275');",
  " requireValue(ids.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&broadcast&&end&&rows.length===3,'H474 sources, claims, separate dated group records and three member activity rows exist.');",
  " requireValue(broadcast.access.scheduled_program_window_jst==='19:00–22:54'&&broadcast.access.actual_akb_segment_time==='unknown'&&broadcast.access.as_run_complete_roster==='unknown'&&broadcast.access.replay_access==='unknown'&&broadcast.access.overseas_live_eligibility==='unknown'&&broadcast.access.scheduled_team8_names.length===4,'H474 keeps the whole-program window, four planned appearances and unknown individual access/cast separate.');",
  " requireValue(rows.find(x=>x.event_year===2019)?.cohort==='チーム8'&&rows.find(x=>x.topic_group==='akb48_2021_premium_music_flying_get_center')?.member_year_counted===true&&rows.find(x=>x.topic_group==='hasegawa_momoka_2021_activity_end_notice')?.member_year_counted===true&&rows.filter(x=>x.event_year===2021).length===2,'H474 counts the public center and separate official status notice as distinct sourced topics, without adding private motives.');",
  " requireValue(h&&h.cohort_memberships.some(x=>x.cohort_label==='チーム8'&&x.last_enrolled_at==='2021-03-26')&&h.cohort_memberships.some(x=>x.cohort_label==='22期')&&h.joined_at===null&&h.membership_years_verified.includes(2019)&&h.membership_years_verified.includes(2021)&&h.membership_years_verified.includes(2026),'H474 preserves one returning member identity while leaving the formal first accession date unknown.');",
  " requireValue(row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&historyMatrix.counts.rows>=462&&historyMatrix.counts.checks>=461&&historyMatrix.counts.gap>=444&&researchSummary.h474_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('unknown')&&report.includes('不作因果推論'),'H474 is research-only and preserves access, causality, membership and runtime unknowns.');",
  '});',
].join('\n');
must(validator.includes('const result = {'), 'H474 validator insertion point is missing.');
validator = validator.replace('const result = {', h474Check + '\nconst result = {');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.member_years.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.latest_research_batch = 'H474';
summary.latest_research_batch_note = 'H474 links 長谷川百々花’s documented 2019 Team 8 public activity, the 2021 Premium Music「フライングゲット」center role, and a separate official activity-end notice; no cause or live/replay access is inferred. Research-only.';
summary.latest_batch_sources_added = sourceDefs.length; summary.latest_batch_sources_reused = 1; summary.latest_batch_claims_added = claimDefs.length; summary.latest_batch_group_events_added = groupEvents.length; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = memberRows.length; summary.latest_batch_member_event_candidates_added = memberRows.length; summary.latest_batch_member_event_candidates_counted = memberRows.length;
summary.latest_batch_member_years_added = 2; summary.latest_batch_member_years_updated = 0; summary.latest_batch_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = memberRows.length; summary.latest_batch_runtime_changed = false;
summary.latest_batch_member_year_names = ['長谷川百々花']; summary.latest_batch_new_member_year_names = ['長谷川百々花 (2019)', '長谷川百々花 (2021)']; summary.latest_batch_member_year_names_updated = [];
summary.latest_research_batch_counts = { sources: 4, sources_reused: 1, claims: 6, group_events_added: 3, group_events_updated: 0, member_event_rows_added: 3, member_event_candidates_added: 3, member_event_candidates_counted: 3, member_years_added: 2, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 3, matrix_rows_added: 1, annual_topic_counts_added: 3 };
summary.h474_sources_added = 4; summary.h474_sources_reused = 1; summary.h474_claims_added = 6; summary.h474_group_events_added = 3; summary.h474_member_rows_added = 3;
summary.h474_point_years_added = 2; summary.h474_date_facts_added = 3; summary.h474_identities_added = 0; summary.h474_runtime_changed = false; summary.h474_backup = backup;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
summary.research_validation_passed = null; summary.research_validation_failed = null; summary.research_validation_note = 'Pending H474; research-data and frozen-v0.11 integrity only, not gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: P.validationArtifact };
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, memberEvents); put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix); write(P.validator, validator);

const stats = `2005來源（本批新增4、重用1）／2104主張／1521群體事件／5349成員候選；421身份／1282點狀人年（完整分母unknown）／3548日期；矩陣462/461/444 gap。`;
const reportBody = `# H474｜熟悉的《フライングゲット》與突然出現的新Center\n\n研究驗收：待跑指定研究驗收器；目前只保存史料及研究草稿，不代表遊戲實玩。\n\n## 來源核對與年代\n\n- 2019-10-13：AKB48 Team 8官方同日報道記錄東北三名新代表於ABA番組祭披露；福島代表長谷川百々花與東北前輩同台參加公開錄影，並由六人演出「47の素敵な街へ」。這是Team 8公開活動日期，不是正式合約起始日；現場入場條件及完整節目存檔未知。\n- 2021-03-24：AKB48官方Chronicle列出「日テレ音楽特番」。Team 8官方預告列長谷川百々花、岡部麟、小栗有以、下尾みう四人，節目預定整體時段19:00–22:54；這不等於四人同一段落都已證實實演。\n- ENCOUNT同日報道確認AKB48在ヒットメドレー演出「フライングゲット」，長谷川百々花擔任Center，並描述過往影像混入演出的畫面。文章摘錄的數則社群留言與她自己的公開貼文，只代表被報道的樣本，不作全體粉絲共識。\n- 2021-03-26：Team 8官方公告記錄活動辭退意向、協商及當日活動終了。這與電視演出相隔兩日，但只有時間先後，沒有證據可推斷兩者因果；官方以外的私人原因與網絡傳聞不納入。活動終了保留原分類，不改寫成一般卒業。\n\n## 成員／人年紀錄\n\n- 沿用長谷川百々花既有唯一身份，新增Team 8路徑及2019、2021兩個來源支持的人年；保留2026年22期回歸記錄。\n- 2019-10-13、2021-03-24、2021-03-26只作各自日期的公開活動／狀態事實；正式初加入日及2019至2021連續在籍區間仍為unknown。\n- 2019新代表披露、2021電視Center、2021官方活動終了分為不同事件；2021兩題各自有可核對來源。没有補造同台成員個人台詞，也沒有創造對玩家的私下回應。\n\n## 可發展的玩家遭遇（未實作）\n\n一位熟悉2011年歌曲的日本學生，可能在課後看見電視預告，因家中選台、功課或播放時段只撞到一首歌；另一位輪班者可能下班後只讀到「誰在Center」的新聞，未曾看過完整節目；住在海外的角色可由日文新聞或朋友轉述認識這個瞬間，但本批沒有證明其能收看日本直播或合法回看。玩家可以認出歌而不記成員、因新面孔而查閱公開資料、只記得舞台畫面、錯過後不追、或把注意力放回自己的生活。\n\n如果角色先前留意了該演出，3月26日的官方活動更新可以成為後續時間線；若角色未接觸或不想繼續追，消息不必變成強制情緒戲。玩家可略過、稍後讀到、保持普通好奇或完全無感。不得把活動終了當成前次Center的後果，不出現傳聞、不給消費／受苦／傷心獎勵，亦不假定成員認得或回應玩家。此處都是寫作提案，未接入runtime。\n\n## 驗收與缺口\n\n- 已新增5來源、6主張、3個日期分開的團體時間線紀錄、3筆長谷川百々花具名活動列；新增2019與2021人年、3筆成員日期事實、0身份。\n- 確認未知：正式Team 8加入日、完整在籍區間、節目中AKB段落精確時刻、完整實演成員表、官方回看入口／期限／海外資格、報道社群反應的代表性、玩家收視結果。\n- 歷史矩陣H474為runtime gap；所有事件仍research-only。未修改runtime、存檔、replay或凍結v0.11。\n\n`;
write(reportPath, reportBody.replace('已新增5來源', '已新增4筆來源並重用既有官方Chronicle 1筆').replace('沒有證據可推斷兩者因果；', '沒有證據可推斷兩者因果，因此不作因果推論；'));

const pendingBlocks = {
  'PROGRESS.md': `## H474｜《フライングゲット》新Center與短時段歷史回響（資料已寫入，驗收待跑）\n\n- 新增5來源／6主張／3個團體時間線列／3個長谷川百々花具名活動列；新增2019、2021點狀人年與3筆日期證據，0身份。${stats}\n- 串起2019 Team 8公開披露、2021「Premium Music 2021」的《フライングゲット》Center、3月26日官方活動終了公告；正式初加入日、完整cast、播出access與因果均保留unknown。\n- 保持同一身份下Team 8與22期回歸兩條歷史路徑；不宣稱連續在籍。H474為research-only，validator待跑。詳見[H474研究稿](${reportPath})。\n\n`,
  'TASKS.md': `## H474｜熟悉歌曲的新Center與兩日後活動公告（資料已寫入，驗收待跑）\n\n- [x] 以官方Chronicle、Team 8官方公告、同日媒體報道核對2019披露、節目預告、實演Center及3月26日活動終了。\n- [x] 保留四名預告出演與實際只核實長谷川百々花Center的界線；不推定節目精確段落、完整cast或回看權限。\n- [x] Team 8舊路徑與22期回歸保留同一identity；formal join date及continuous interval維持unknown。\n- [x] 將媒體樣本、粉絲反應、玩家推論分開，活動終了不作因果或獎勵。\n- [ ] 只跑指定研究驗收器並同步完成報告；無runtime／存檔／replay／實玩改動。\n\n`,
  'README.md': `## Latest research checkpoint — H474 (research applied; validator pending)\n\nH474 records 長谷川百々花’s 2019 Team 8 public activity, her 2021「フライングゲット」center role on「Premium Music 2021」and a separate March 26 activity-end notice. The event-time sequence is not causal; access, replay, complete cast and formal first accession date remain unknown. One identity retains both Team 8 and 22期 paths. Research-only; no runtime or save/replay changes.\n\n`,
  'SOURCE_INVENTORY.md': `## H474來源｜Team 8披露、Premium Music與活動終了（AKB15-S2004–S2008）\n\n| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n| AKB15-S2004 | AKB48 Team 8官方：ABA番組祭與東北新代表披露 | https://www.akb48team8.jp/news/hokkaido_tohoku/20191013-768957761203956.php | A；直接開啟；只證公開披露／活動日期，不證正式合約開始或玩家入場。 |\n| AKB15-S2005 | AKB48官方Chronicle | https://www.akb48.co.jp/about/chronicle/ | A；直接開啟；列2021-03-24「日テレ音楽特番」，不證段落時刻或個人觀看。 |\n| AKB15-S2006 | AKB48 Team 8官方：Premium Music 2021出演預告 | https://www.akb48team8.jp/news/list/20210322-448596371623840.php | A；索引保存全文、直頁cache miss；四人為預告名單，節目整體時段不是AKB段落時段。 |\n| AKB15-S2007 | ENCOUNT同日報道 | https://encount.press/archives/153707/ | B；直接開啟；確認Hasegawa Center並摘錄部分社群貼文；非完整出演名冊／粉絲民調。 |\n| AKB15-S2008 | AKB48 Team 8官方：長谷川百々花活動終了公告 | https://www.akb48team8.jp/news/hokkaido_tohoku/20210326-107803016160181.php | A；索引保存公告內容、直頁cache miss；僅記官方活動終了及合約說法，不推私人原因。 |\n\n`,
  'RESEARCH_REPORT.md': `# H474研究摘要｜《フライングゲット》Center與時間線回響\n\n5 sources / 6 claims / 3 group timeline rows / 3 member rows; new 2019 and 2021 point-years; 3 date facts; 0 identities. ${stats} Research-only; validator pending. See [H474研究稿](${reportPath}).\n\n`,
  'CODEX_HANDOFF.md': `## Latest checkpoint — H474 (research applied; validator pending)\n- Backup: ${backup}.\n- 2019 Team 8 public introduction, 2021 NTV broadcast and 2021-03-26 activity end are separate dates. One identity preserves Team 8 and 22期 paths; formal first accession and continuous interval remain unknown.\n- Keep the four scheduled Team 8 names separate from the confirmed Hasegawa center role. Do not infer cause, full as-run cast, replay/overseas access or individual viewing.\n- Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`,
  'DEBUG_HANDOFF.md': `## Current checkpoint — H474 (research applied; validator pending)\n- Backup: ${backup}; no runtime changes.\n- Dates and status: 2019-10-13 public activity, 2021-03-24 broadcast performance, 2021-03-26 official activity end. The two-day sequence is not causal.\n- Only confirmed broadcast role is 長谷川百々花 at center of「フライングゲット」; exact segment time, full as-run roster, replay and overseas access remain unknown.\n- Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n\n`,
};
pendingBlocks['PROGRESS.md'] = pendingBlocks['PROGRESS.md'].replace('新增5來源', '新增4筆來源並重用既有官方Chronicle 1筆');
pendingBlocks['RESEARCH_REPORT.md'] = pendingBlocks['RESEARCH_REPORT.md'].replace('5 sources /', '4 new sources + 1 reused source /');
pendingBlocks['SOURCE_INVENTORY.md'] = pendingBlocks['SOURCE_INVENTORY.md']
  .replace('AKB15-S2004–S2008', '重用S2001；新增S2004–S2007')
  .replace('| AKB15-S2005 | AKB48官方Chronicle |', '| AKB15-S2001（重用） | AKB48官方Chronicle |')
  .replace('| AKB15-S2006 | AKB48 Team 8官方：Premium Music 2021出演預告 |', '| AKB15-S2005 | AKB48 Team 8官方：Premium Music 2021出演預告 |')
  .replace('| AKB15-S2007 | ENCOUNT同日報道 |', '| AKB15-S2006 | ENCOUNT同日報道 |')
  .replace('| AKB15-S2008 | AKB48 Team 8官方：長谷川百々花活動終了公告 |', '| AKB15-S2007 | AKB48 Team 8官方：長谷川百々花活動終了公告 |');
for (const [file, block] of Object.entries(pendingBlocks)) write(file, block + read(file));

console.log(JSON.stringify({ batch: 'H474', backup, sources: sourceDefs.length, claims: claimDefs.length, groupEvents: groupEvents.length, memberRows: memberRows.length, newPointYears: 2, dateFacts: memberRows.length, identitiesAdded: 0, matrix: matrix.counts, validator: 'pending', researchOnly: true, runtimeChanged: false }, null, 2));

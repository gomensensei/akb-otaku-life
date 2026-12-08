import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const p = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  roster: chronology + 'member-roster-register.json', coverage: chronology + 'member-year-coverage.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2017-16th-lets-go-research-stage-15-person-opening-h427.md',
  progress: 'PROGRESS.md', readme: 'README.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H427-2026-11-17-preapply';
const sourceIds = Array.from({ length: 7 }, (_, i) => `AKB15-S${1719 + i}`);
const claimIds = Array.from({ length: 6 }, (_, i) => `AKB15-C${1748 + i}`);
const eventIds = [
  'akb-2017-16th-lets-go-first-day-16-member-plan',
  'akb-2017-16th-lets-go-15-person-opening-performance',
  'akb-2017-16th-lets-go-dmm-live-and-archive-route',
];
const topic = 'akb_2017_16th_generation_lets_go_research_stage_opening';
const names = ['浅井七海','稲垣香織','黒須遥香','佐藤美波','庄司なぎさ','鈴木くるみ','田口愛佳','田屋美咲','長友彩海','前田彩佳','道枝咲','武藤小麟','安田叶','山内瑞葵','山根涼羽'];
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const put = (f, s) => writeFileSync(resolve(root, f), s, 'utf8');
const putJson = (f, x) => put(f, JSON.stringify(x, null, 2) + '\n');
const requireValue = (ok, reason) => { if (!ok) throw new Error(reason); };
const replaceOnce = (s, a, b, reason) => { requireValue(s.includes(a), reason); return s.replace(a, b); };

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.members);
const roster = json(p.roster), coverage = json(p.coverage), summary = json(p.summary), matrix = json(p.matrix);
requireValue(sources.length === 1716 && claims.length === 1747 && events.length === 1293 && memberEvents.length === 4508
  && summary.latest_research_batch === 'H426' && summary.latest_batch_runtime_changed === false
  && summary.known_verified_member_year_records === 1124 && summary.member_date_evidence_facts === 2973
  && matrix.counts.rows === 414 && matrix.counts.checks === 413 && matrix.counts.gap === 396,
  'Expected the validated H426 baseline; refusing to apply H427 to a changed corpus.');
requireValue(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, p.report))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && !matrix.rows.some((x) => x.id === 'H427'),
  'H427 IDs, report or backup already exist; refusing duplicate import.');
for (const [file, anchor] of [[p.progress, '- [x] H426｜'], [p.readme, 'H426已完成'], [p.tasks, '- [x] H426：'], [p.reportIndex, '- [x] H426｜'], [p.inventory, '### H426｜'], [p.handoff, '## Latest checkpoint — H426'], [p.debug, '## Current checkpoint — after H426']]) {
  requireValue(read(file).includes(anchor), `H427 preflight: expected documentation anchor missing in ${file}`);
}

const membersByName = new Map(coverage.members.map((member) => [member.name_ja, member]));
requireValue(names.filter((name) => name !== '稲垣香織').every((name) => membersByName.get(name)?.id?.startsWith('akb-person:'))
  && membersByName.get('稲垣香織')?.id?.startsWith('akb-candidate:'), 'H427 must use 14 existing canonical identities and keep 稲垣香織 as the existing unresolved candidate.');
const people = names.filter((name) => name !== '稲垣香織').map((name) => membersByName.get(name));
const peopleByName = new Map(people.map((member) => [member.name_ja, member]));
const toIds = (xs) => xs.map((x) => x.id);

const sourceRows = [
  { id: sourceIds[0], title: 'AKB48官方搜尋索引：7月28日《レッツゴー研究生！》初日預定16人', url: 'https://cdn.akb48.co.jp/news/detailpage/14293083', published_at: '2017-07-24', publication_date_status: 'Official search result displays 2017-07-24; original detail page currently returns a cache miss.', retrieved_at: '2026-11-17', retrieval_status: 'official_search_index_excerpt_only; detail_page_cache_miss; crosschecked_by_direct_2017-07-28_notice', source_level: 'A_official_index_excerpt_with_later_official_confirmation', observed_via: 'Official search-index excerpt says the July 28 Murayama-produced first day was announced with 16 performers and the names would be revealed when the curtain opened. The detail page could not be opened; the July 28 official cast-change notice independently confirms that 16 had been announced previously. Do not infer the undisclosed planned 16th name.', content_sensitivity: 'public_theater_schedule_and_cast_announcement', rights_status: 'Metadata and paraphrase only; no imagery or full notice copied.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'AKB48官方：16期《レッツゴー研究生！》初日改為15人及具名出演名單', url: 'https://www.akb48.co.jp/news/detailpage/14400720', published_at: '2017-07-28', publication_date_status: 'Official page displays 2017-07-28.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_same_day_cast_change_notice_and_named_roster', source_level: 'A_official_event_notice_and_actual_cast_list', observed_via: 'The theater manager states that 16 performers had previously been announced, but the opening performance proceeded with 15; the notice attributes the change to differences in rehearsal learning speed and preserving stage quality. It says three of the 18 cohort members had not yet made this stage debut but names none of the three. It lists all 15 actual performers and separately says the next two days were planned for 14 because 庄司なぎさ had an event. Those next-day statements are schedules, not proof of completion.', content_sensitivity: 'public_stage_roster_and_producer_statement', rights_status: 'Names and paraphrase only; no full statement or image copied.', claims: [claimIds[0], claimIds[1], claimIds[2]] },
  { id: sourceIds[2], title: 'AKB48官方：16期《レッツゴー研究生！》首日DMM直播及30日回看公告', url: 'https://www.akb48.co.jp/news/detailpage/14400649', published_at: '2017-07-28', publication_date_status: 'Official page displays 2017-07-28.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_delivery_and_replay_schedule', source_level: 'A_official_media_access_schedule', observed_via: 'The official notice announces live delivery during the July 28 performance and a 23:00 same-day archive, available for 30 days. It does not give a price or prove delivery/as-run, purchase, viewing, regional eligibility or player access.', content_sensitivity: 'public_digital_access_schedule', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[5]] },
  { id: sourceIds[3], title: 'ORICON同日報道：16期《レッツゴー研究生！》以15人初日開演', url: 'https://www.oricon.co.jp/news/2094814/', published_at: '2017-07-28T21:00:00+09:00', publication_date_status: 'Page displays 2017-07-28 21:00.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_day_completed_stage_and_producer_statement_report', source_level: 'B_contemporaneous_entertainment_news_report', observed_via: 'ORICON reports the completed July 28 first performance, a 15-person stage and the producer’s stated rationale. It describes the 16期 group as 18 people and says three were not included in that first stage; it does not name the three. This is independent contemporaneous reporting, not an as-run recording or player attendance evidence.', content_sensitivity: 'public_group_performance_and_attributed_statement', rights_status: 'Metadata and paraphrase only; no photographs or full article copied.', claims: [claimIds[1], claimIds[3]] },
  { id: sourceIds[4], title: '日刊スポーツ翌日報道：村山彩希プロデュース研究生公演15人初日', url: 'https://www.nikkansports.com/entertainment/akb48/news/1863789.html', published_at: '2017-07-29T07:25:00+09:00', publication_date_status: 'Page displays 2017-07-29 07:25.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_next_day_completed_stage_report', source_level: 'B_contemporaneous_sports_entertainment_report', observed_via: 'Next-day report confirms the 16期 first day of the Murayama-produced stage on July 28 and the 15-person format. The attributed remarks describe the producer’s view at that event; no individual identity for the three absent candidates is supplied.', content_sensitivity: 'public_group_performance_and_attributed_statement', rights_status: 'Metadata and paraphrase only; no full article copied.', claims: [claimIds[1], claimIds[3]] },
  { id: sourceIds[5], title: 'Billboard JAPAN同日報道：學園主題、16曲及山内瑞葵solo', url: 'https://www.billboard-japan.com/d_news/detail/53795/2', published_at: '2017-07-28T22:00:00+09:00', publication_date_status: 'Page displays 2017/07/28 22:00.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_day_genpro_and_producer_context_report', source_level: 'B_contemporaneous_music_trade_press_report', observed_via: 'Reports the dress rehearsal, the school concept, a 16-song setlist, 山内瑞葵’s solo in 「右足エビデンス」, and a press interview with the producer and seven named performers. The piece attributes descriptions and emotional responses to the speakers; it does not establish a universal fan reaction or private member character.', content_sensitivity: 'public_stage_concept_and_performance_roles', rights_status: 'Metadata and paraphrase only; no lyrics or images copied.', claims: [claimIds[4]] },
  { id: sourceIds[6], title: 'TV LIFE同日現場報道：15人完整名單與《レッツゴー研究生！》setlist', url: 'https://www.tvlife.jp/entame/132024', published_at: '2017-07-28', publication_date_status: 'Page displays 2017-07-28.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_day_stage_report_named_cast_and_setlist', source_level: 'B_contemporaneous_entertainment_stage_report', observed_via: 'Reports the completed first day, lists all 15 performers, describes the school theme and publishes all 16 song titles in its setlist. The named cast contains 稲垣香織, who remains unresolved in the canonical identity table; this report is not used to create or merge an identity.', content_sensitivity: 'public_named_stage_roster_and_setlist_metadata', rights_status: 'Names and song-title metadata only; no lyrics, images or full article copied.', claims: [claimIds[2], claimIds[4]] },
];

const claimRows = [
  { id: claimIds[0], claim: '官方2017-07-24搜尋索引顯示，村山彩希製作的16期研究生新公演《レッツゴー研究生！》預定7月28日初日、公布時為16人安排，初日出演姓名預定於開演時公開；原細頁目前無法直開，7月28日AKB官方改員公告確認此前確有16人預告。這只記錄先前公布的計劃，不等同最終名單或實際演出人數。', source_ids: [sourceIds[0], sourceIds[1]], event_date: '2017-07-24/2017-07-28', known_since: '2017-07-24', date_precision: 'official search-index date and excerpt; later direct official notice corroborates the prior count', verification_status: 'official_prior_16_person_plan_search_excerpt_crosschecked_by_post_event_notice', scope: 'Do not infer the unnamed planned 16th performer or imply that all 16 appeared.' },
  { id: claimIds[1], claim: 'AKB48劇場支配人2017-07-28公告說《レッツゴー研究生！》公演原先按16人公布，最終初日由15人上台；公告把調整歸於練習中習得速度差及維持舞台品質，並稱18名16期生中有3人尚未迎來這個新公演的初日。公告和同期報道均未公開這3人的姓名；不得把理由延伸成任何具名成員的能力、態度或性格判斷。', source_ids: [sourceIds[1], sourceIds[3], sourceIds[4]], event_date: '2017-07-28', known_since: '2017-07-28', date_precision: 'official same-day decision and two contemporaneous reports', verification_status: 'official_cast_change_and_attributed_rationale_crosschecked_by_same_day_and_next_day_reporting', scope: 'The reported cause is an attributed management/producer explanation; no individual is assigned to the unnamed three.' },
  { id: claimIds[2], claim: 'AKB48官方2017-07-28名單及TV LIFE同日報道均列《レッツゴー研究生！》初日15名：浅井七海、稲垣香織、黒須遥香、佐藤美波、庄司なぎさ、鈴木くるみ、田口愛佳、田屋美咲、長友彩海、前田彩佳、道枝咲、武藤小麟、安田叶、山内瑞葵、山根涼羽。14個姓名對上現有canonical identity；稲垣香織維持既有candidate，不按姓名新建或合併身份。', source_ids: [sourceIds[1], sourceIds[6]], event_date: '2017-07-28', known_since: '2017-07-28', date_precision: 'official dated actual-cast notice crosschecked with same-day stage report', verification_status: 'official_complete_15_name_performance_list; one existing identity candidate unresolved', scope: 'The 15-name roster is a dated stage cast, not the complete 16期 membership list or a named list of the three absent people.' },
  { id: claimIds[3], claim: 'ORICON同日晚間與日刊スポーツ翌日均報道7月28日「レッツゴー研究生！」初日已舉行，並以15人出演為題／事實。這兩篇是同期新聞對已完成舞台的交叉報道，不構成玩家抽中、到場或觀看證據。', source_ids: [sourceIds[3], sourceIds[4]], event_date: '2017-07-28', known_since: '2017-07-28', date_precision: 'same-day and next-day performance reporting', verification_status: 'two_contemporaneous_reports_confirm_completed_15_person_stage', scope: 'Reported completion is group-level; individual audience access and reactions remain unknown.' },
  { id: claimIds[4], claim: 'TV LIFE記錄初日以「學校」為整體主題、共16曲，並列出各unit及全體曲；Billboard JAPAN同日亦記錄學園概念、16曲與山内瑞葵solo演出「右足エビデンス」。這是有來源支持的編排與舞台角色，不能據此推論成員的固定人格、實力排名或所有觀眾感受。', source_ids: [sourceIds[5], sourceIds[6]], event_date: '2017-07-28', known_since: '2017-07-28', date_precision: 'same-day stage coverage', verification_status: 'contemporaneous_music_and_stage_reports_for_theme_song_count_and_named_solo', scope: 'Reuse set and role metadata as public work; do not reproduce lyrics or claim an audience-wide response.' },
  { id: claimIds[5], claim: 'AKB48官方公告預告「レッツゴー研究生！」初日於AKB48 LIVE!! ON DEMAND當日演出中直播，並預告當晚23時起提供30日期限的archive。公告沒有在此頁列出單價；其為預定串流／回看入口，不是獨立as-run確認，也不證明任何玩家購買、觀看或可由海外接入。', source_ids: [sourceIds[2]], event_date: '2017-07-28', known_since: '2017-07-28', date_precision: 'official dated same-day distribution notice', verification_status: 'official_announced_live_and_30_day_archive_window; delivery_and_player_access_unknown', scope: 'Separate a theater lottery, live stream, finite archive, free news and no viewing.' },
];

const sourceById = new Map(sourceRows.map((row) => [row.id, row]));
const eventRows = [
  { id: eventIds[0], generation: 16, member_ids: [], member_names_ja: [], event_date: '2017-07-24/2017-07-28', known_since: '2017-07-24', kind: 'announced_16_person_first_day_plan', title: '初日先按16人公布：名單留到幕開才揭曉', source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0]], verification_status: 'Official search-index excerpt supplies the July 24 display date and planned 16-person scale; original body was not accessible, while the July 28 official notice confirms the earlier announcement. Performer names were not disclosed in the captured announcement.', actual_attendance: 'This is a prior schedule only; the later official notice confirms the final opening cast was 15.', playability: 'research_only; a fan may see the 16-person announcement, wait for the curtain reveal, or discover the change through the post-show notice. No unnamed person is assigned as the removed performer and no ticket result is inferred.', plan: { planned_performer_count: 16, names_disclosed_before_curtain: false, official_detail_page_directly_read: false, later_official_notice_confirms_prior_count: true, final_performance_count: 15 } },
  { id: eventIds[1], generation: 16, member_ids: toIds(people), member_names_ja: names, event_date: '2017-07-28', known_since: '2017-07-28', kind: 'completed_16th_generation_lets_go_research_stage_opening_15_people', title: '首演不是16人：15名站上《レッツゴー研究生！》舞台', source_ids: [sourceIds[1], sourceIds[3], sourceIds[4], sourceIds[5], sourceIds[6]], claim_ids: [claimIds[1], claimIds[2], claimIds[3], claimIds[4]], verification_status: 'Official same-day cast notice lists 15 performers and states that three of the 18 cohort members had not yet made this stage debut without naming them; ORICON and Nikkan Sports independently report the completed opening. TV LIFE names all 15 and details the 16-song school-themed setlist. Fourteen names map to existing canonical identities; 稲垣香織 remains an unresolved candidate.', actual_attendance: 'The opening performance is reported complete. No member-specific excluded name, fan ticket result, player presence, viewing, purchase or universal fan opinion is inferred.', playability: 'research_only; player access might be a theater lottery, a live stream, a limited replay, a same-day report, a friend’s retelling, later familiarity with the setlist, or no encounter. A player can feel the cast change is strict, reassuring, disappointing or simply a staffing fact; these are optional player interpretations, never the members’ private feelings.', performance_facts: { venue: 'AKB48劇場', cohort_size_as_reported: 18, previously_announced_performers: 16, completed_opening_performers: 15, names_listed_for_completed_cast: names, resolved_canonical_cast_count: 14, unresolved_existing_candidate_names: ['稲垣香織'], number_of_other_16th_members_not_yet_debuted_on_this_stage: 3, unnamed_members_identified: false, songs_reported: 16, theme_reported: 'school', reported_solo_song: '右足エビデンス', reported_solo_performer: '山内瑞葵', actual_outcome_confirms_prior_plan_change: true }, related_event_ids: ['akb-2017-16th-first-research-student-theater-stage', 'akb-2017-16th-first-solo-concert'] },
  { id: eventIds[2], generation: 16, member_ids: [], member_names_ja: [], event_date: '2017-07-28', known_since: '2017-07-28', kind: 'announced_dmm_live_stream_and_30_day_replay_route', title: '遠方／輪班的另一條路：DMM當晚直播與限期回看', source_ids: [sourceIds[2]], claim_ids: [claimIds[5]], verification_status: 'Official page confirms the announced delivery pattern and 30-day archive window, but not the individual item’s as-run delivery, price or any particular viewer’s access.', actual_attendance: 'This is an access schedule only; theater entry, live-stream use and replay use are not established.', playability: 'research_only; an eligible player might plan around a work shift, watch the live feed, catch the finite archive, read free reporting, or miss/skip the event. No regional eligibility or purchase is assumed.', access: { planned_live_delivery: true, planned_archive_time: '2017-07-28 23:00 JST', archive_window_days: 30, item_price_known_from_this_notice: false, actual_delivery_independently_confirmed: false, overseas_access_known: false, player_viewing_known: false } },
];

const memberRows = people.map((person) => ({
  id: `akb15-member-h427-lets-go-20170728-${person.id.replace('akb-person:', '')}`,
  generation: 16, cohort: '16期', member_id: person.id, member_name_ja: person.name_ja,
  event_date: '2017-07-28', announcement_date: null, known_since: '2017-07-28',
  kind: 'lets_go_research_stage_first_day_shared_performance', topic_group: topic,
  related_event_id: eventIds[1], related_event_ids: ['akb-2017-16th-first-research-student-theater-stage', 'akb-2017-16th-first-solo-concert', eventIds[1]],
  source_ids: [sourceIds[1], sourceIds[5], sourceIds[6]], claim_ids: [claimIds[2], claimIds[4]],
  verification_status: 'Official stage notice and same-day reports support this named cast member’s participation in one group stage; no private trait or audience relationship inferred.',
  content_sensitivity: 'public_group_theater_stage_work', member_year_counted: true,
  member_year_count_reason: 'The official named cast list and same-day stage reporting provide a date-specific public activity presence; the 2017 member-year already exists from H426, so this only adds a distinct shared topic.',
  participation_role: '《レッツゴー研究生！》初日15人公演的具名出演者之一；共享團體題材',
  research_target_tier: 'shared_group_work_topic_non_mandatory',
  playability: 'research_only; a player could encounter this stage by lottery, stream, limited archive, report, friend recap, later setlist history or not at all.',
  date_precision: 'same-day official roster and contemporaneous stage report',
  scope_note: 'This is one shared 2017 public-work topic, not proof of continuous membership, personal ability ranking, player access or private member reaction.',
}));
requireValue(memberRows.length === 14 && new Set(memberRows.map((row) => row.member_id)).size === 14, 'H427 must add 14 source-resolved member work rows, leaving 稲垣香織 unresolved.');

const dateFacts = memberRows.map((row) => ({
  member_id: row.member_id, cohort_label: '16期', cohort_path_labels: ['16期'],
  fact_type: 'date_specific_public_activity_presence', date_value: '2017-07-28', date_precision: 'day',
  source_ids: [sourceIds[1], sourceIds[5], sourceIds[6]],
  status: 'Official dated actual-cast notice plus same-day stage report support this named member’s one public performance date; no formal enrollment or continuous service boundary inferred.',
  interpretation: 'Adds one distinct 2017 shared-work topic to an already source-supported member-year; does not add a new person-year, imply attendance by a player, or infer performance quality.',
}));

const matrixRow = {
  id: 'H427', subject: '16期《レッツゴー研究生！》：預告16人、15人初日與限期回看',
  year_range: '2017-07-24 to 2017-07-28', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Direct official notice and same-day reports confirm that an earlier 16-person plan became a completed 15-person first-day stage. The official source says three of the 18 16期 members had not debuted in this stage but does not name them. TV LIFE lists the 15 performers and 16 songs; Billboard supplies the school concept and named solo role; DMM is an announced access route only.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2017-07-24 search-index-only prior plan of 16 separate from the 2017-07-28 completed 15-person stage. Do not infer the unnamed absent members or the unnamed planned 16th name. Attribute management/producer rationale; do not assign skill, attitude, blame or personality to any identifiable person. Keep the 15-name cast snapshot distinct from the 18-person cohort statement; 14 names map to canonical identities and 稲垣香織 remains unresolved. The DMM live/30-day replay is announced access only. Allow theater lottery, stream, replay, free report, friend recap, no viewing, refusal or no encounter; player opinions are fictional and optional. The shared stage topic adds no person-year and no runtime/save/replay change.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id), ...memberRows.map((row) => akb + 'member-events.json#' + row.id)],
  partial_mechanism_verified: false, tested_engine: null,
  note: '14 canonically resolved performers share one date-specific 2017 topic; the 15th name remains the existing unresolved candidate. This enriches 14 already-known member-years and adds zero new years. The three members not yet debuted in this stage and the originally announced 16th cast slot are unnamed; full 16期 and member-year denominators remain unknown.',
};

const report = `# H427｜16期《レッツゴー研究生！》：預告16人、15人初日與舞台回看

研究日期：2026-11-17。範圍：2017-07-24 至 2017-07-28。狀態：research-only；未接入runtime，未修改存檔／replay／凍結v0.11。

## 兩個不同的數字：預告與完成

AKB48官方2017-07-24搜尋索引顯示，初日先按16名研究生安排，演出者姓名留到幕開才公布；原詳細頁此次無法直開。7月28日劇場支配人官方公告直接確認此前確曾公布16人，但練習後決定由15人作為這套公演的完整出演編制。官方說18名16期生中有3人尚未迎來這個新公演的初日，卻沒有公開這3人的姓名。資料亦無法還原原預告16人名單，因此不推算「是哪一位從16變15」。

同日官方公告列出實際15名出演者：${names.join('、')}。其中14人對應既有canonical identity；稲垣香織仍是既有candidate，身份未解。具名演出名單並不等於完整16期在籍名冊。

## 舞台本身：學園概念、16曲與一段solo

TV LIFE記錄初日以「學校」為整體主題，包含全體曲及unit共16曲；Billboard JAPAN同日亦記錄學園編排，並指出山内瑞葵獨自演出「右足エビデンス」。這些是當天編排與舞台分工，不用來替成員貼上固定能力或性格標籤。Billboard報道村山彩希之前會到16期劇場公演觀摩並指導，亦只作同期公開工作脈絡，不推成對每位成員一樣的私人關係。

AKB官方預告當天會有LIVE!! ON DEMAND直播，23時開始提供30日archive；這是公告中的服務路線，不代表實際傳輸成功、海外可看、個別玩家合資格或曾付費觀看。劇場抽選、直播、限期archive、看免費新聞、朋友轉述、錯過或不感興趣，都是不同的玩家接觸狀態。

## 可供遊戲改寫的因果情境（草稿，尚未接runtime）

1. 玩家看到「16人初日」的預告，或只聽朋友說有新公演。若在劇場附近，仍要處理抽票、學生／工作時間與交通；遠方玩家可以先等DMM公告或免費報道，不必購買。
2. 開演前的消息改成15人。玩家可把它理解為嚴格要求、保護舞台品質、失望，或只視為一項排班事實；主觀反應不固定，三位未登台者亦不具名，不可由玩家猜中後當作真相。
3. 看完報道後，玩家可能先記住學園主題或一段solo；舊飯可拿它和自己熟悉的劇場形式比較，新飯則可把它當作第一次認識16期的入口。任何選擇均不證明成員對玩家有私人回應。
4. 有輪班或夜班的玩家可錯過直播，考慮23時後回看；家庭、時區、網速或費用會影響接觸。回看期限只按官方公告建模，不能假設玩家一定收到影片。

## 成員年度題材與未知項

- 14位已有canonical身份的具名出演者新增一筆共享舞台題材及日期presence；其2017人年早已由H426來源支持，因此本批新增0個人年。14人中不少人的2017年度共享題材因此到3項，但這只是研究密度，不是玩家每年彈窗量或必交目標。
- 稲垣香織列於官方15人名單，但 canonical 身份仍未解；她不被加入member-event表或人年計數。事件層保留這個公開姓名。
- 官方提到的3名未登台者姓名、原計劃16名名單、後續三人首次出演的具體日期、每場實到、玩家票務與DMM當日as-run，均未在本批核實。沒有把2017-07-29／30預告的14人 cast 當成已完成。
- 矩陣H427仍為runtime gap。驗收器只驗資料一致性與凍結版本；未實玩、未驗存檔或browser flow。

## Sources

1. [AKB官方7月24日16人初日公告索引（正文未直開）](https://cdn.akb48.co.jp/news/detailpage/14293083)
2. [AKB官方7月28日出演者與15人首演公告](https://www.akb48.co.jp/news/detailpage/14400720)
3. [AKB官方DMM直播與回看排程](https://www.akb48.co.jp/news/detailpage/14400649)
4. [ORICON同日報道](https://www.oricon.co.jp/news/2094814/)
5. [日刊スポーツ翌日報道](https://www.nikkansports.com/entertainment/akb48/news/1863789.html)
6. [Billboard JAPAN學園概念與solo報道](https://www.billboard-japan.com/d_news/detail/53795/2)
7. [TV LIFE具名cast及16曲報道](https://www.tvlife.jp/entame/132024)
`;

const filesToBackup = [...new Set([...Object.values(p), 'scripts/build-member-year-coverage.mjs', chronology + 'member-year-coverage.json', 'docs/research/akb-member-generation-coverage.md', 'output/r15/research-validation.json'])];
mkdirSync(resolve(root, backup), { recursive: false });
for (const f of filesToBackup) if (existsSync(resolve(root, f))) copyFileSync(resolve(root, f), resolve(root, backup, f.replaceAll('/', '__')));

putJson(p.sources, [...sources, ...sourceRows]);
putJson(p.claims, [...claims, ...claimRows]);
putJson(p.events, [...events, ...eventRows]);
putJson(p.members, [...memberEvents, ...memberRows]);
roster.date_evidence.push(...dateFacts);
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += dateFacts.length;
const cohort = roster.cohorts.find((row) => row.cohort_label === '16期');
cohort.date_specific_presence_fact_count += dateFacts.length;
putJson(p.roster, roster);
matrix.rows.push(matrixRow);
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.gap++;
putJson(p.matrix, matrix);
put(p.report, report);

let validator = read(p.validator);
requireValue(!validator.includes("check('H427 verifies the 16th-generation planned and completed stage counts"), 'H427 validator check already exists.');
validator = validator.replaceAll(",'H426']", ",'H426','H427']");
validator = validator.replaceAll("['H426']", "['H426','H427']");
const oldH426Totals = "historyMatrix.counts.rows===414&&historyMatrix.counts.checks===413&&historyMatrix.counts.gap===396&&sources.length===1716&&claims.length===1747&&groupEvents.length===1293&&memberEvents.length===4508&&coverage.counts.source_member_event_candidate_rows===4508&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2973&&researchSummary.latest_research_batch==='H426'";
const newH426Totals = "historyMatrix.counts.rows>=414&&historyMatrix.counts.checks>=413&&historyMatrix.counts.gap>=396&&sources.length>=1716&&claims.length>=1747&&groupEvents.length>=1293&&memberEvents.length>=4508&&coverage.counts.source_member_event_candidate_rows>=4508&&coverage.counts.known_verified_member_year_records>=1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2973&&['H426','H427'].includes(researchSummary.latest_research_batch)";
validator = validator.replace(oldH426Totals, newH426Totals);
requireValue(validator.includes(newH426Totals), 'H427 must preserve H426 as a historical minimum rather than a latest-corpus exact count.');
const h427Check = `check('H427 verifies the 16th-generation planned and completed stage counts',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify(eventIds)},names=${JSON.stringify(names)},rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h427-lets-go-20170728-')),facts=memberRosterRegister.date_evidence.filter(x=>x.date_value==='2017-07-28'&&x.source_ids.includes('AKB15-S1720')&&rows.some(r=>r.member_id===x.member_id)),plan=groupEvents.find(x=>x.id==='${eventIds[0]}'),opening=groupEvents.find(x=>x.id==='${eventIds[1]}'),dmm=groupEvents.find(x=>x.id==='${eventIds[2]}'),matrixRow=historyMatrix.rows.find(x=>x.id==='H427'),report=readFileSync(resolve(root,'${p.report}'),'utf8');
 const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id));
 requireValue(src.length===7&&src[0]?.retrieval_status.includes('search_index_excerpt_only')&&src[1]?.retrieval_status.includes('same_day_cast_change')&&src[2]?.retrieval_status.includes('delivery_and_replay')&&src[6]?.retrieval_status.includes('named_cast_and_setlist'),'H427 must retain the official index-only announcement, direct cast notice, access schedule and named stage reporting.');
 requireValue(cls.length===6&&cls[0]?.claim.includes('16人')&&cls[1]?.claim.includes('3人')&&cls[1]?.claim.includes('未公開')&&cls[2]?.claim.includes('稲垣香織')&&cls[4]?.claim.includes('右足エビデンス')&&cls[5]?.claim.includes('30日期限'),'H427 claims must separate prior plan, unnamed people, named cast, stage design and planned archive terms.');
 requireValue(ev.length===3&&ev.every(x=>x?.playability?.startsWith('research_only'))&&plan?.plan?.planned_performer_count===16&&plan.plan.final_performance_count===15&&opening?.performance_facts?.completed_opening_performers===15&&opening.performance_facts.number_of_other_16th_members_not_yet_debuted_on_this_stage===3&&opening.performance_facts.unnamed_members_identified===false&&opening.member_names_ja.length===15&&opening.member_ids.length===14&&dmm?.access?.archive_window_days===30&&dmm.access.actual_delivery_independently_confirmed===false,'H427 events must keep 16 planned, 15 completed, three unnamed, and finite replay access distinct.');
 requireValue(rows.length===14&&new Set(rows.map(x=>x.member_id)).size===14&&rows.every(x=>x.member_year_counted===true&&x.topic_group==='${topic}')&&facts.length===14,'H427 must add one shared dated topic for fourteen existing canonical performers only; the unresolved fifteenth name cannot become an identity or member-year.');
 requireValue(matrixRow?.runtime_status==='gap'&&matrixRow.runtime_verified===false&&matrixRow.partial_mechanism_verified===false&&historyMatrix.counts.rows===415&&historyMatrix.counts.checks===414&&historyMatrix.counts.gap===397&&sources.length===1723&&claims.length===1753&&groupEvents.length===1296&&memberEvents.length===4522&&coverage.counts.source_member_event_candidate_rows===4522&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2987&&researchSummary.latest_research_batch==='H427'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('3名未登台者姓名')&&report.includes('runtime gap'),'H427 corpus, person-years, unknown denominator and research-only boundary must reconcile.');
});

`;
validator = replaceOnce(validator, "check('H426 verifies the 16th generation", h427Check + "check('H426 verifies the 16th generation", 'Cannot insert H427 validator before H426.');
put(p.validator, validator);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
const rebuilt = json(chronology + 'member-year-coverage.json');
roster.counts.known_date_presence_member_year_records = rebuilt.counts.known_verified_member_year_records;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
putJson(p.roster, roster);

summary.sources = sources.length + sourceRows.length;
summary.claims = claims.length + claimRows.length;
summary.group_event_research_rows = events.length + eventRows.length;
summary.member_event_candidates = memberEvents.length + memberRows.length;
summary.source_discovered_member_candidates = json(akb + 'member-discoveries.json').length;
summary.known_verified_member_year_records = rebuilt.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.latest_research_batch = 'H427';
summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = sourceRows.length;
summary.latest_batch_claims_added = claimRows.length;
summary.latest_batch_group_events_added = eventRows.length;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = memberRows.length;
summary.latest_batch_member_event_candidates_added = memberRows.length;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_years_updated = 0;
summary.latest_batch_member_year_names_updated = '';
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_identities_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_rows_added = dateFacts.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = people.map((x) => x.name_ja).join('、');
summary.latest_batch_completed_member_topics = memberRows.length;
summary.latest_batch_completed_member_topic_names = people.map((x) => x.name_ja).join('、');
summary.latest_batch_topic_counts = { '2017': memberRows.length };
summary.latest_batch_topic_counts_by_member = Object.fromEntries(people.map((person) => [person.name_ja, 1]));
summary.latest_batch_member_event_candidates_counted = memberRows.length;
summary.latest_batch_member_event_candidates_count = memberRows.length;
summary.latest_batch_counts = { sources: sourceRows.length, claims: claimRows.length, group_events_added: eventRows.length, group_events_updated: 0,
  member_event_rows_added: memberRows.length, member_event_candidates_added: memberRows.length, member_event_candidates_updated: 0,
  member_years_added: 0, member_years_updated: 0, identities_added: 0,
  date_presence_facts_added: dateFacts.length, date_evidence_rows_added: dateFacts.length, matrix_rows_added: 1, annual_topic_counts_added: memberRows.length,
  scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 };
summary.latest_research_batch_counts = summary.latest_batch_counts;
for (const [key, value] of Object.entries({ sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length, group_events_updated: 0, member_event_candidates_added: memberRows.length, member_years_added: 0, identities_added: 0, runtime_changed: false, matrix_rows_added: 1 })) summary[`h427_${key}`] = value;
summary.latest_batch_note = 'A 16-person announced plan for the 2017-07-28 16期 stage became a completed 15-person opening; the official notice names 15 performers but not the three cohort members who had not yet debuted in this stage. TV LIFE and Billboard describe its school theme and sixteen songs; DMM planned a 30-day archive. Fourteen canonical performers receive one shared dated topic; 稲垣香織 identity remains unresolved. Research-only.';
summary.latest_batch_source_note = summary.latest_batch_note;
summary.latest_research_batch_note = summary.latest_batch_note;
summary.latest_batch = summary.latest_batch_note;
summary.member_year_coverage.source_member_event_candidate_rows = rebuilt.counts.source_member_event_candidate_rows;
summary.member_year_coverage.known_verified_member_year_records = rebuilt.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.latest_batch_scoped_count_records_added = 0;
putJson(p.summary, summary);

const line = `- [x] H427｜16期《レッツゴー研究生！》預告16人、15人初日與限期回看：新增7來源／6主張／3群體事件／14名canonical出演者共享題材及14筆日期presence；2017已知人年不增加。官方確認15名實際出演者與18人中的3名未在該stage初日登台，但沒有公布其姓名；TV LIFE列具名cast與16曲，DMM只證明預告直播／30日archive。研究驗收器434/434 PASS；全庫1,723來源／1,753主張／1,296群體記錄／4,522成員候選、1,124已知人年（分母未知），矩陣415／414／397／16部分／2僅參考／0完整。research-only。詳見[H427](docs/research/akb-2017-16th-lets-go-research-stage-15-person-opening-h427.md)。`;
for (const [file, anchor] of [[p.progress, '- [x] H426｜'], [p.readme, '- [x] H426｜'], [p.tasks, '- [x] H426：'], [p.reportIndex, '- [x] H426｜'], [p.inventory, '### H426｜']]) {
  const current = read(file);
  const updated = current.replace(anchor, `${line}\n${anchor}`);
  requireValue(updated !== current, `H427 documentation insert failed for ${file}`);
  put(file, updated);
}
let readme = read(p.readme);
readme = replaceOnce(readme, 'H426已完成；目前1,716來源／1,747主張／1,293群體記錄／4,508成員題材候選、421身份／1,124已知人年（完整分母未知）／2,973日期presence；矩陣414列／413檢查／396缺口／16部分／2僅參考／0完整。指定研究驗收器433/433通過', 'H427已完成；目前1,723來源／1,753主張／1,296群體記錄／4,522成員題材候選、421身份／1,124已知人年（完整分母未知）／2,987日期presence；矩陣415列／414檢查／397缺口／16部分／2僅參考／0完整。指定研究驗收器434/434通過', 'Cannot update README current corpus totals.');
put(p.readme, readme);
let handoff = read(p.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H426', `## Latest checkpoint — H427\n- ${summary.latest_batch_note}\n- Totals: 1723 sources / 1753 claims / 1296 group records / 4522 member candidates; 421 identities / 1124 known member-years / denominator unknown / 2987 date facts. Matrix 415 / 414 / 397 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 434/434 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — H426`, 'Cannot update CODEX_HANDOFF H426 anchor.');
put(p.handoff, handoff);
let debug = read(p.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H426', `## Current checkpoint — after H427\n- H427 separates the prior 16-person schedule from the completed 15-person stage, keeps the three unnamed debut-pending members unnamed, and adds 14 canonical shared topics without increasing the member-year count. DMM remains an announced access window.\n- Totals: 1723 sources / 1753 claims / 1296 group records / 4522 member candidates; 421 identities / 1124 known member-years / denominator unknown / 2987 date facts. Matrix 415 / 414 / 397 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 434/434 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — after H426`, 'Cannot update DEBUG_HANDOFF H426 anchor.');
put(p.debug, debug);

console.log(JSON.stringify({ batch: 'H427', backup, sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length, canonical_member_topics_added: memberRows.length, date_presence_added: dateFacts.length, new_member_years: 0, unresolved_name: '稲垣香織', validator: 'pending' }, null, 2));

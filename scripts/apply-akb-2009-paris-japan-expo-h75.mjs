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
    id: 'AKB15-S503',
    title: 'スポニチ同期報道：JAPAN EXPO 2009巴黎記者會及演出預告',
    url: 'https://www.sponichi.co.jp/entertainment/news/2009/05/28/kiji/K20090528Z00001430.html',
    published_at: '2009-05-28T06:00:00+09:00',
    publication_date_status: 'The page displays 2009-05-28 06:00; it reports on a press conference held May 26 in Paris.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_national_press_event_and_schedule_report',
    observed_via: 'The report names 小嶋陽菜, 篠田麻里子 and 前田敦子 at a Paris press conference on May 26, describes AKB48 as a Japan Expo 2009 Music of Honor guest, and announces July 3 and 4 live stages. It also says the Expo had 134,000 visitors the previous year; that is not 2009 turnout.',
    content_sensitivity: 'public_group_announcement_and_named_press_appearance; prior_year_turnout_not_current_year',
    claims: ['AKB15-C488', 'AKB15-C489'],
  },
  {
    id: 'AKB15-S504',
    title: 'AKB48官方Blog：Team A預定出演Japan Expo 2009',
    url: 'https://ameblo.jp/akihabara48/entry-10249558281.html',
    published_at: null,
    publication_date_status: 'The retrieved page does not show an original publication timestamp. It says the Paris appearance was announced at an NHK Hall concert; the exact post date is not asserted here.',
    retrieved_at: '2026-10-26',
    source_level: 'A_group_official_blog_planned_appearance_notice_original_post_date_unknown',
    observed_via: 'The official AKB48 blog states that AKB48 Team A was announced to appear at the July 2–5 Japan Expo 2009 in Paris and perform live. It proves a published plan, not completion or a full cast list.',
    content_sensitivity: 'official_scheduled_event; exact_publication_date_and_complete_performer_list_unknown',
    claims: ['AKB15-C489'],
  },
  {
    id: 'AKB15-S505',
    title: '日刊スポーツ同期現場報道：AKB48在JAPAN EXPO巴黎演出',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20090704-513932.html',
    published_at: '2009-07-04T08:52:00+09:00',
    publication_date_status: 'The page displays July 4, 2009 at 08:52 JST and labels the report as filed from Paris on July 3.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_on_site_press_report',
    observed_via: 'The report describes a July 3 AKB48 live performance at Japan Expo 2009, mentions ten songs including 「涙サプライズ！」, and attributes a public comment about overseas fan sites and the visit to leader 秋元才加. It reports Japanese replies to a French greeting and a projected 150,000 total visitors for the four-day Expo; the latter is a forecast, not actual attendance.',
    content_sensitivity: 'reported_live_scene_and_attributed_public_comment; forecast_not_attendance; no_complete_cast',
    claims: ['AKB15-C490'],
  },
  {
    id: 'AKB15-S506',
    title: 'New York Tokyo同期新聞稿：紐約Webster Hall公開演出預告',
    url: 'https://newyork-tokyo.com/akb48/',
    published_at: '2009-09-01',
    publication_date_status: 'The press-release text is dated New York, Sep. 1, 2009. The page also contains an undated later recap; this record uses only the dated release for announcement facts.',
    retrieved_at: '2026-10-26',
    source_level: 'B_event_promoter_dated_press_release_with_undated_later_recap',
    observed_via: 'The dated release announces a free September 27 Webster Hall show with an 18+ and RSVP condition. It calls the July Paris appearance AKB48’s first international appearance; preserve that as the promoter’s wording, not a fully reconciled fact. The same page later contains an undated retrospective about 16 selected members and encore calls; those details are not backdated into September 1 knowledge.',
    content_sensitivity: 'planned_event_and_promoter_claim; age_and_rsvp_access_gate; later_page_content_undated',
    claims: ['AKB15-C491'],
  },
];

const claims = [
  {
    id: 'AKB15-C488',
    claim: 'スポニチ同期報道稱，小嶋陽菜、篠田麻里子、前田敦子於2009-05-26在巴黎出席JAPAN EXPO 2009記者發表會。記者會的公開出席只支持該三位的日期切片，不代表完整赴法演出陣容。',
    source_ids: ['AKB15-S503'], event_date: '2009-05-26', known_since: '2009-05-28',
    date_precision: 'The report is published May 28 and explicitly says the press conference took place on May 26.',
    verification_status: 'Contemporaneous press names three AKB48 members and dates their Paris press-conference appearance.',
    scope: 'Add one shared member-topic only for named participants; do not infer complete event attendance or private thoughts.',
  },
  {
    id: 'AKB15-C489',
    claim: 'AKB48官方Blog稱Team A預定出演2009-07-02至05在巴黎舉行的Japan Expo 2009；同期スポニチ報道另明列7月3日及4日有現場舞台。官方頁本次未呈現原刊日期，故採スポニチ2009-05-28作為已有明確日期的公開可知證據，不由官方貼文推完整演出名單或實際完成。',
    source_ids: ['AKB15-S503', 'AKB15-S504'], event_date: '2009-07-02/2009-07-05', known_since: '2009-05-28',
    date_precision: 'Expo dates are explicitly given; the official blog’s own publication date is not visible in the retrieved page.',
    verification_status: 'Official group blog proves Team A was announced for a planned live performance; contemporaneous press gives July 3–4 stage dates.',
    scope: 'Scheduled information is not a complete cast list, ticket entitlement, or completed performance record.',
  },
  {
    id: 'AKB15-C490',
    claim: '日刊スポーツ2009-07-04同期現場報道稱AKB48於巴黎JAPAN EXPO 2009的7月3日演出十首歌曲，包括《涙サプライズ！》，並記錄對法文問候的現場回應；同文歸因秋元才加公開談及海外fan site與來巴黎的期待。報道預估四日Expo總來場約15萬，屬預估而非實際總人數。',
    source_ids: ['AKB15-S505'], event_date: '2009-07-03', known_since: '2009-07-04',
    date_precision: 'Report was published July 4 and filed from Paris July 3.',
    verification_status: 'Contemporaneous on-site report supports an actual July 3 performance and one attributed public member comment; the full performer list is not provided.',
    scope: 'French audience response and the overseas-fan comment are article-reported particulars, not proof of all attendees or global fan consensus.',
  },
  {
    id: 'AKB15-C491',
    claim: 'New York Tokyo於2009-09-01新聞稿預告AKB48將於9月27日在紐約Webster Hall舉行美國公開演出，標示免費、18歲以上及需RSVP。新聞稿稱此前7月巴黎Japan Expo為AKB48首次international appearance；此處只保存主辦宣傳方的措辭，不據此排除更早可能的海外文化活動。預告不證明演出最終完成或RSVP即可保證入場。',
    source_ids: ['AKB15-S506'], event_date: '2009-09-27', known_since: '2009-09-01',
    date_precision: 'The dated press release announces a future show and explicit age/RSVP conditions.',
    verification_status: 'Dated promoter release supports an announced future event and access conditions; actual attendance and event completion are outside this record.',
    scope: 'Retain the first-international-appearance phrase as attributed promoter wording pending reconciliation with earlier international-event references.',
  },
];

const groupEvents = [
  {
    id: 'akb-2009-japan-expo-paris-press-conference', generation: null, member_ids: ['akb-person:d49b6f930135','akb-person:fa184c895afe','akb-person:6df6b6046973'], member_names_ja: ['小嶋陽菜','篠田麻里子','前田敦子'],
    event_date: '2009-05-26', known_since: '2009-05-28', kind: 'named_member_public_press_conference_for_japan_expo_paris',
    source_ids: ['AKB15-S503'], claim_ids: ['AKB15-C488'],
    verification_status: 'Contemporaneous report names these three members at a Paris press conference on May 26; it is not the performance roster.',
    actual_attendance: 'reported public appearance by the three named members; no inference about other participants.',
    playability: 'research_only; this is a news-access encounter, not an automatic travel or fan-event invitation.',
    scope_note: 'The report mentions last-year Expo turnout separately from 2009 forecast. Do not infer the player was in Paris or could attend.',
  },
  {
    id: 'akb-2009-japan-expo-paris-team-a-scheduled', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-07-02/2009-07-05', known_since: '2009-05-28', kind: 'team_a_live_appearance_scheduled_at_japan_expo',
    source_ids: ['AKB15-S503','AKB15-S504'], claim_ids: ['AKB15-C489'],
    verification_status: 'AKB official blog describes Team A as scheduled to perform; contemporaneous May press report dates the live stages July 3–4.',
    actual_attendance: 'scheduled record only; exact full roster not given.',
    playability: 'research_only; the schedule may reach a player through sources available in their region and language.',
    scope_note: 'No ticket, fee, visa, travel, event-floor access, or precise publication date for the official blog is inferred.',
  },
  {
    id: 'akb-2009-japan-expo-paris-july-3-performance', generation: null, member_ids: ['akb-person:b264a34e48ed'], member_names_ja: ['秋元才加'],
    event_date: '2009-07-03', known_since: '2009-07-04', kind: 'japan_expo_paris_live_performance_reported_complete',
    source_ids: ['AKB15-S505'], claim_ids: ['AKB15-C490'],
    verification_status: 'Nikkansports reports from Paris July 3 and publishes July 4; it describes ten songs and attributes a public comment to 秋元才加. Full cast is not listed.',
    actual_attendance: 'performance completion reported by contemporaneous on-site press; individual fan attendance is unknown.',
    playability: 'research_only; a character may be nearby, read about it later, follow overseas fan sites, or never encounter it, subject to actual access conditions.',
    scope_note: 'The 150,000 figure is an attendance forecast for the four-day Expo, not verified actual attendance. A single reported foreign visitor is not a population statistic.',
  },
  {
    id: 'akb-2009-new-york-webster-hall-show-announced', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-09-27', known_since: '2009-09-01', kind: 'webster_hall_us_show_announced_free_18_plus_rsvp',
    source_ids: ['AKB15-S506'], claim_ids: ['AKB15-C491'],
    verification_status: 'Dated September 1 promoter release announces a future free 18+ RSVP event; page’s later recap is undated and not used as dated event-completion evidence.',
    actual_attendance: 'planned only in this record; no completed-show or player-entry claim.',
    playability: 'research_only; age, local travel, RSVP, work schedules, cost of travel and uncertain entry availability create distinct routes.',
    scope_note: 'The promoter’s claim that Paris was the first international appearance is attributed and not resolved against prior events. An RSVP is not treated as guaranteed entry.',
  },
];

const memberEvents = [
  ['akb15-member-2009-japan-expo-kojima-press-conference','小嶋陽菜','akb-person:d49b6f930135',1,'AKB15-S503','2009-05-26','2009-05-28'],
  ['akb15-member-2009-japan-expo-shinoda-press-conference','篠田麻里子','akb-person:fa184c895afe',1,'AKB15-S503','2009-05-26','2009-05-28'],
  ['akb15-member-2009-japan-expo-maeda-press-conference','前田敦子','akb-person:6df6b6046973',1,'AKB15-S503','2009-05-26','2009-05-28'],
  ['akb15-member-2009-japan-expo-akimoto-sayaka-public-comment','秋元才加','akb-person:b264a34e48ed',2,'AKB15-S505','2009-07-03','2009-07-04'],
].map(([id, member_name_ja, member_id, generation, source_id, event_date, known_since]) => ({
  id, generation, member_id, member_name_ja, event_date, known_since,
  announcement_date: known_since,
  kind: source_id === 'AKB15-S505' ? 'public_member_comment_at_japan_expo_paris' : 'named_member_at_japan_expo_paris_press_conference',
  topic_group: 'akb-2009-japan-expo-paris-international-stage',
  source_ids: [source_id],
  verification_status: source_id === 'AKB15-S505'
    ? 'Contemporaneous on-site report attributes a public statement about overseas fan sites and the Paris visit to 秋元才加; paraphrase only.'
    : 'Contemporaneous press explicitly names this member at the May 26 Paris press conference; date-specific presence only, not a complete membership interval.',
  content_sensitivity: 'public_member_appearance_or_comment; paraphrase_only; no_private_player_dialogue',
  member_year_counted: true,
  playability: 'research_only; source-named public appearance/comment is not a personal message to the player.',
  scope_note: 'One shared 2009 Japan Expo trip topic per named member. Do not infer complete performance cast, all-member participation, or any private reaction.',
}));

write(`${pack}/sources.json`, upsert(read(`${pack}/sources.json`), sources));
write(`${pack}/claims.json`, upsert(read(`${pack}/claims.json`), claims));
write(`${pack}/events.json`, upsert(read(`${pack}/events.json`), groupEvents));
write(`${pack}/member-events.json`, upsert(read(`${pack}/member-events.json`), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H75',
  title: '2009 Paris Japan Expo、海外現場與紐約演出公告',
  year_range: '2009',
  claim_ids: ['AKB15-C488','AKB15-C489','AKB15-C490','AKB15-C491'],
  research_status: 'Contemporaneous Sponichi names 小嶋陽菜／篠田麻里子／前田敦子 at the May 26 Paris press conference and announces July 3–4 stages. The official group blog schedules Team A but its original post date is not visible. Nikkansports reports the July 3 performance and attributes an overseas-fandom comment to 秋元才加; it gives a four-day Expo visitor forecast, not actual turnout. A dated US promoter press release later announces a free 18+ RSVP Webster Hall show; it labels Paris the first international appearance, which is preserved as an attributed claim pending reconciliation with older references.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把巴黎記者會的三人公開名單、官方Team A預定出演、7月3日同期現場報道及9月紐約未來場次公告分開。同期新聞的15萬是Expo預估人流，不能當實際到場；巴黎7月演出十首歌及法語招呼回應只按記者現場報道，完整出演者名單未知。秋元才加關於海外fan site的公開說法只按媒體歸因摘要。紐約新聞稿的免費、18+、RSVP條件可做資格門檻，但不能推RSVP保證進場或實際演出完成。其「首次international appearance」只歸因主辦宣傳方；對2007北京等較早參考尚未核實，不能當無爭議總史實。玩家可住巴黎附近、德國等地短途赴會、需遠程安排假期／交通，亦可不去只看可接觸消息、因年齡／家庭／工作錯過、或完全未接觸；票價、簽證與入場細則缺證據時不生成。新增的三位記者會成員與秋元才加均共用一個2009 Japan Expo trip topic，不拆多題。全部research-only，未接runtime。',
  evidence: [`${pack}/sources.json#AKB15-S503`,`${pack}/sources.json#AKB15-S504`,`${pack}/sources.json#AKB15-S505`,`${pack}/sources.json#AKB15-S506`,'docs/research/akb-2009-paris-japan-expo.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds four source-backed 2009 member-topic candidates; they share one topic group per member. No performance roster completion, event access, or dated completion of the New York show is claimed.',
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
const allMembers = read(`${pack}/member-events.json`);
const counted = allMembers.filter((row) => row.member_year_counted === true);
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
summary.implementation.source_count = read(`${pack}/sources.json`).length;
summary.implementation.claim_count = read(`${pack}/claims.json`).length;
summary.implementation.early_group_event_research_rows = read(`${pack}/events.json`).length;
summary.implementation.early_member_event_candidates = allMembers.length;
summary.implementation.early_member_event_candidates_counted = counted.length;
summary.implementation.early_member_event_candidates_counted_before_2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-')).length;
summary.implementation.early_member_event_candidates_counted_in_2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-')).length;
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
summary.implementation.latest_batch = 'H75: 2009 Paris Japan Expo performance and member comment, plus the planned age-gated New York show; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.member_year_coverage.legacy_two_topic_comparison = {
  ...summary.member_year_coverage.legacy_two_topic_comparison,
  meets: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  below: coverage.counts.known_verified_member_year_records - coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  full_denominator: null,
  known_member_year_records: coverage.counts.known_verified_member_year_records,
  through_2022: {
    ...summary.member_year_coverage.legacy_two_topic_comparison.through_2022,
    meets: through2022.filter((row) => row.counted_topic_count >= 2).length,
    below: through2022.filter((row) => row.counted_topic_count < 2).length,
    full_denominator: null,
    known_member_year_records: through2022.length,
  },
};
Object.assign(summary.implementation, {
  research_batch_h75_sources_added: 4,
  research_batch_h75_claims_added: 4,
  research_batch_h75_group_events_added: 4,
  research_batch_h75_member_candidates_added: 4,
  research_batch_h75_counted_member_candidates_added: 4,
  research_batch_h75_runtime_changed: false,
});
write('output/r15-summary.json', summary);

console.log(JSON.stringify({
  h75: { sourcesAdded: sources.length, claimsAdded: claims.length, groupEventsAdded: groupEvents.length, memberCandidatesAdded: memberEvents.length },
  totals: { sources: summary.implementation.source_count, claims: summary.implementation.claim_count, groupEvents: summary.implementation.early_group_event_research_rows, memberCandidates: summary.implementation.early_member_event_candidates, counted: summary.implementation.early_member_event_candidates_counted },
  coverage: { knownMemberYears: coverage.counts.known_verified_member_year_records, meetingTargets: coverage.counts.member_years_meeting_assigned_topic_target, belowTargets: coverage.counts.member_years_below_assigned_topic_target, denominator: coverage.counts.verified_member_year_denominator },
  matrix: matrix.counts,
}, null, 2));

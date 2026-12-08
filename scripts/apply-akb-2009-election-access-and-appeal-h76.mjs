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
    id: 'AKB15-S507',
    title: 'AKB48官方Blog：第13張單曲總選舉資格、期間與政見影片安排',
    url: 'https://ameblo.jp/akihabara48/entry-10260244797.html',
    published_at: '2009-05-13T21:46:52+09:00',
    publication_date_status: 'Ameblo page metadata datePublished is 2009-05-13 21:46:52 JST; the post announces some services for May 14 and a planned June 23–July 7 voting period.',
    retrieved_at: '2026-10-26',
    source_level: 'A_group_official_blog_voting_rules_and_campaign_schedule',
    observed_via: 'Official AKB48 blog lists four eligibility routes: purchase of the 12th single 涙サプライズ！ normal edition, 柱の会 membership, paid AKB48 Mobile membership, or monthly AKB48 LIVE!! ON DEMAND membership. It explicitly says the theater edition has no voting right. The June 23–July 7 voting period is marked planned. It announces daily AKB48/SKE48 member appeal comments at AKB48 Theater performances, next-day noon DMM streaming, free viewing via specified registration paths, 1MB streaming only (not 3MB), and no playback at SKE48 Theater.',
    content_sensitivity: 'official_rules_and_plans; do_not_infer_vote_count_per_purchase_or_unlisted_access_terms',
    claims: ['AKB15-C492', 'AKB15-C493'],
  },
  {
    id: 'AKB15-S508',
    title: 'AKB48官方Blog：首日政見影片網站系統恢復及三位播出成員',
    url: 'https://ameblo.jp/akihabara48/entry-10260807275.html',
    published_at: '2009-05-14T16:28:03+09:00',
    publication_date_status: 'Ameblo page metadata datePublished is 2009-05-14 16:28:03 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'A_group_official_service_status_and_named_daily_distribution_notice',
    observed_via: 'The official post says the appeal-comment site system has recovered and distribution can now start; it names that day’s clips as 板野友美, 秋元才加 and 浦野一美. It states free viewing registration paths, 1MB streaming, and no download. It does not give the outage start, failure cause, duration, or appeal-comment contents.',
    content_sensitivity: 'official_service_status_and_public_member_content_listing; no_private_dialogue_or_cause_inference',
    claims: ['AKB15-C494'],
  },
  {
    id: 'AKB15-S509',
    title: 'livedoor同期活動報道：第1屆選拔總選舉投票資格與開票活動',
    url: 'https://news.livedoor.com/article/detail/4241264/',
    published_at: '2009-07-08T21:30:00+09:00',
    publication_date_status: 'The article displays 2009-07-08 21:30 JST and reports from the Akasaka BLITZ vote-count event.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_event_report',
    observed_via: 'The report states that 21 members were selected from 98 AKB48 and SKE48 members; it lists fan-club, paid mobile, monthly DMM, and 涙サプライズ！ purchase eligibility. Its wording says voting began June 24, while the May 13 official notice labels June 23–July 7 as the planned period. Preserve this date wording difference; do not silently resolve the actual opening time from these two pages alone. H49 separately covers final results.',
    content_sensitivity: 'contemporaneous_event_report; date_wording_conflict_preserved; final-results-content_not_reduplicated',
    claims: ['AKB15-C492'],
  },
];

const claims = [
  {
    id: 'AKB15-C492',
    claim: 'AKB48官方Blog於2009-05-13公布，下一張第13張單曲的21名選拔由全國粉絲投票決定；官方列出四種投票資格：購買6月24日發售的《涙サプライズ！》通常盤、柱の会會員、付費AKB48 Mobile會員、AKB48 LIVE!! ON DEMAND月額會員，並明言劇場盤沒有投票權。官方把6月23日至7月7日標為預定投票期間；6月24日及7月1日ナタリー同期報道均稱投票自6月23日開始，7月8日livedoor報道則寫6月24日開始。現有同期證據以6月23日為起日較強，但保留一處日期不同的報道措辭；精確開放時刻及其原因未知。以上來源未交代每張CD可投票數、產品價格、會員費、境外註冊條件或各地有效性。',
    source_ids: ['AKB15-S507', 'AKB15-S509', 'AKB15-S511', 'AKB15-S513'],
    event_date: '2009-06-23/2009-07-07',
    known_since: '2009-05-13',
    date_precision: 'Official source gives a planned June 23–July 7 window; the contemporaneous July 8 report says the vote began June 24. Exact start time and reason for wording difference are unresolved.',
    verification_status: 'Official notice establishes stated eligibility and planned window; contemporaneous event report corroborates the broad eligible routes and describes 21 selections from 98 AKB48/SKE48 members.',
    scope: 'Do not infer one vote per CD, purchase obligation, exact cost, actual opening time, foreign eligibility, or that a valid route guarantees a completed vote.',
  },
  {
    id: 'AKB15-C493',
    claim: 'AKB48官方Blog於2009-05-13宣布，AKB48與SKE48成員的政見／appeal comments預定自5月14日起每日在AKB48劇場公演中播放，並於翌日中午起經DMM串流提供。官方列出可免費觀看的登記路徑，包括DMM免費會員及特設頁電郵登記；畫質限定1MB串流、沒有3MB版本，SKE48劇場不播放。公告證明的是安排與公布的接入路徑，不代表全體實際播畢、各地可用或所有裝置相容。',
    source_ids: ['AKB15-S507'],
    event_date: '2009-05-14/2009-07-07',
    known_since: '2009-05-13',
    date_precision: 'Official post published May 13 announces the May 14 start and planned daily availability through July 7; full completion of the schedule is not independently checked.',
    verification_status: 'Official schedule and access terms are directly stated; actual daily fulfillment, international access, device compatibility, and local theater admission are unknown.',
    scope: 'Free viewing still requires one listed account or email registration path; do not describe the material as anonymous, universally accessible, downloadable, or available at SKE48 Theater.',
  },
  {
    id: 'AKB15-C494',
    claim: 'AKB48官方Blog於2009-05-14 16:28更新稱政見影片網站系統已恢復，現可開始配信，並列出當日三位成員為板野友美、秋元才加、浦野一美。這支持三人的首日公開影片發佈題材及一次服務恢復通知；網站故障起始時間、原因、影響人數、影片內容及每人實際觀看者均未提供。',
    source_ids: ['AKB15-S508'],
    event_date: '2009-05-14',
    known_since: '2009-05-14',
    date_precision: 'Official post metadata is timestamped May 14, 2009 at 16:28 JST.',
    verification_status: 'Official service-status post explicitly says the system recovered and names three daily clips; it does not report outage cause or length.',
    scope: 'Treat the recovery post as a dated information-access event, not proof of a large outage, audience frustration, video contents, or private member-player interaction.',
  },
];

const groupEvents = [
  {
    id: 'akb-2009-election-voting-rules-announced', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-06-23/2009-07-07', known_since: '2009-05-13', kind: '13th_single_election_voting_routes_and_planned_window_announced',
    source_ids: ['AKB15-S507', 'AKB15-S509'], claim_ids: ['AKB15-C492'],
    verification_status: 'Official notice gives four eligibility routes and marks June 23–July 7 as planned; the July 8 contemporaneous report says voting began June 24. Exact opening time and discrepancy remain unresolved.',
    actual_attendance: 'not_applicable; published rules and planned voting window, not a physical event.',
    playability: 'research_only; a character could already hold a qualifying membership, choose a regular-edition CD, follow a free public route, decide against joining or buying, or skip the event. Prices and route availability are not modeled.',
    scope_note: 'The official post explicitly excludes the theater edition. No vote-per-CD count, product price, membership fee, overseas eligibility or completed vote is inferred. H49 retains the final-result event separately.',
  },
  {
    id: 'akb-2009-election-appeal-comment-program-announced', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-05-14/2009-07-07', known_since: '2009-05-13', kind: 'daily_election_appeal_comment_theater_and_dmm_plan',
    source_ids: ['AKB15-S507'], claim_ids: ['AKB15-C493'],
    verification_status: 'Official announcement schedules daily AKB48/SKE48 appeal comments at AKB48 Theater performances and next-day noon DMM streaming; exact completion of the full schedule is not confirmed.',
    actual_attendance: 'planned screening/streaming route; no player attendance or actual stream access is inferred.',
    playability: 'research_only; theater timing may conflict with school or shifts, while the announced free DMM route requires one specified registration path and only 1MB streaming.',
    scope_note: 'The official notice says these clips are not screened at SKE48 Theater. Regional access, compatibility, admission rules and actual local discovery remain unknown.',
  },
  {
    id: 'akb-2009-election-first-appeal-stream-system-recovered', generation: null, member_ids: ['akb-person:58aae5951bd8','akb-person:b264a34e48ed','akb-person:5b8b5d01ccba'], member_names_ja: ['板野友美','秋元才加','浦野一美'],
    event_date: '2009-05-14', known_since: '2009-05-14', kind: 'official_appeal_stream_recovery_and_first_named_daily_clips',
    source_ids: ['AKB15-S508'], claim_ids: ['AKB15-C494'],
    verification_status: 'Official post timestamped 16:28 says the site system recovered and starts distribution; it names 板野友美, 秋元才加 and 浦野一美 for that day.',
    actual_attendance: 'service recovery and clip availability are reported; actual viewing, outage start/cause and the clip contents are unknown.',
    playability: 'research_only; a character may retry later, use a listed registration route, wait for another day, or ignore the campaign. The member listing is a public content schedule, not a personal interaction.',
    scope_note: 'The three named members each receive one shared appeal-comment campaign topic. Do not infer video dialogue, fan consensus, or a large outage.',
  },
];

const memberEvents = [
  ['akb15-member-2009-election-appeal-itano-tomomi','板野友美','akb-person:58aae5951bd8',1],
  ['akb15-member-2009-election-appeal-akimoto-sayaka','秋元才加','akb-person:b264a34e48ed',2],
  ['akb15-member-2009-election-appeal-urano-kazumi','浦野一美','akb-person:5b8b5d01ccba',1],
].map(([id, member_name_ja, member_id, generation]) => ({
  id, generation, member_id, member_name_ja,
  event_date: '2009-05-14', known_since: '2009-05-14', announcement_date: '2009-05-14',
  kind: 'officially_named_daily_election_appeal_comment_distribution',
  topic_group: 'akb_2009_senbatsu_election_appeal_comment_rollout',
  source_ids: ['AKB15-S508'],
  verification_status: 'The official service-recovery post names this member among that day’s appeal-comment distribution. It does not provide the video transcript or prove an individual player watched it.',
  content_sensitivity: 'publicly_scheduled_member_content; no_private_dialogue_or_personal_affection',
  member_year_counted: true,
  playability: 'research_only; public media content can become a character’s optional information path, not a private member-to-player response.',
  scope_note: 'One shared 2009 election appeal-comment campaign topic per named member; do not multiply one clip or one outage notice into several annual topics.',
}));

write(`${pack}/sources.json`, upsert(read(`${pack}/sources.json`), sources));
write(`${pack}/claims.json`, upsert(read(`${pack}/claims.json`), claims));
write(`${pack}/events.json`, upsert(read(`${pack}/events.json`), groupEvents));
write(`${pack}/member-events.json`, upsert(read(`${pack}/member-events.json`), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H76',
  title: '2009第一屆總選舉：投票資格、免費政見影片與網站恢復',
  year_range: '2009',
  claim_ids: ['AKB15-C492', 'AKB15-C493', 'AKB15-C494'],
  research_status: 'The May 13 official notice lists regular 涙サプライズ！ purchase, 柱の会, paid mobile, and monthly DMM membership routes; excludes the theater edition; and marks June 23–July 7 as the planned vote window. June 24 and July 1 contemporaneous Natalie reports both say voting began June 23; one July 8 livedoor report says June 24. June 23 is currently better-supported, while the other wording and exact opening time remain unresolved. Daily appeal clips were planned at AKB48 Theater and via next-day noon 1MB DMM streaming with registration; SKE48 Theater was excluded. On May 14 the official blog reported system recovery and named 板野友美／秋元才加／浦野一美 for that day’s clip distribution.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把投票資格、預定期間、每日宣傳留言與首日網站恢復分為不同事件。官方公告明言劇場盤無投票權；不推每張CD票數、產品／會籍價格、外地資格或投票成功。官方預定6月23–7月7；6月24與7月1ナタリー同期報道均說6月23日開始，7月8livedoor報道寫6月24日開始。現有同期證據較支持6月23日，但保留差異並標明精確開放時刻未知。官方免費DMM觀看仍需指定帳戶／電郵登記，只列1MB串流、不提供下載，且SKE48劇場沒有播放；不推全球可及或裝置相容。5月14日服務恢復帖只證明網站系統恢復及當日三位成員的公開內容排程，不推故障原因、時長、受影響人數或影片說話內容。玩家故事可選已有會籍、買通常盤、走免費登記路徑、在劇場或隔日觀看、稍後重試、因輪班／上學／網絡條件錯過、只讀新聞、不投票或略過。三名成員每人共用一個宣傳留言topic，不把同一競選影片重複拆題。全部research-only，沒有runtime連接。',
  evidence: [`${pack}/sources.json#AKB15-S507`, `${pack}/sources.json#AKB15-S508`, `${pack}/sources.json#AKB15-S509`, `${pack}/sources.json#AKB15-S511`, `${pack}/sources.json#AKB15-S513`, 'docs/research/akb-2009-election-voting-access-and-appeal-comments.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Three named public distribution candidates share one member topic; no purchase count or vote outcome mechanics added to runtime.',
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
summary.implementation.member_years_at_least_two_topics = coverage.counts.member_year_year_records_with_at_least_two_topics_legacy_baseline ?? coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.implementation.member_years_through_2022 = through2022.length;
summary.implementation.member_years_through_2022_at_least_two_topics = through2022.filter((row) => row.counted_topic_count >= 2).length;
summary.implementation.member_years_through_2022_below_two_topics = through2022.filter((row) => row.counted_topic_count < 2).length;
summary.implementation.latest_batch = 'H76: 2009 first-election voting routes, daily appeal-comment access, and the official site-recovery notice; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.denominator_unknown = true;
write('output/r15-summary.json', summary);

console.log(JSON.stringify({ batch: 'H76', sources: sources.length, claims: claims.length, groupEvents: groupEvents.length, memberCandidates: memberEvents.length, totals: { sources: summary.implementation.source_count, claims: summary.implementation.claim_count, groupEvents: summary.implementation.early_group_event_research_rows, memberCandidates: summary.implementation.early_member_event_candidates, countedCandidates: summary.implementation.early_member_event_candidates_counted }, matrix: matrix.counts }, null, 2));

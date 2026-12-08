import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json',
  claims: akb + 'claims.json',
  events: akb + 'events.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const reportPath = 'docs/research/akb-2016-election-ballot-and-regional-access-h419.md';
const backupDir = 'output/r15/backups/H419-2026-11-17-preapply';
const sourceIds = Array.from({ length: 6 }, (_, i) => 'AKB15-S' + (1665 + i));
const claimIds = Array.from({ length: 7 }, (_, i) => 'AKB15-C' + (1697 + i));
const eventIds = [
  'akb-2016-election-ballot-eligibility-and-window',
  'akb-2016-election-attendee-ballot-extension',
  'akb-2016-niigata-resident-same-day-ticket-access',
  'akb-2016-election-showroom-appeal-not-ballot',
  'akb-2016-election-serial-card-follow-up-plan',
  'akb-2016-election-tnc-local-live-broadcast',
  'akb-2016-election-first-party-reward-rules',
  'akb-2017-undergirls-showroom-submc-serial-card-event',
  'akb-2016-first-party-festival-oshi-and-dd-seats',
];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const summary = readJson(paths.summary);
const matrix = readJson(paths.matrix);
need(
  sources.length === 1662 && claims.length === 1696 && events.length === 1251
  && summary.latest_research_batch === 'H418'
  && summary.latest_batch_runtime_changed === false
  && summary.member_event_candidates === 4428
  && summary.known_verified_member_year_records === 1070
  && summary.verified_member_year_denominator === null
  && summary.member_date_evidence_facts === 2895
  && matrix.counts.rows === 406 && matrix.counts.checks === 405 && matrix.counts.gap === 388,
  'Expected the H418 baseline; refusing to apply H419 to a changed corpus.',
);
need(
  !matrix.rows.some((x) => x.id === 'H419')
  && eventIds.every((id) => !events.some((x) => x.id === id))
  && sourceIds.every((id) => !sources.some((x) => x.id === id))
  && claimIds.every((id) => !claims.some((x) => x.id === id))
  && !existsSync(resolve(root, reportPath))
  && !existsSync(resolve(root, backupDir)),
  'H419 artifact, IDs or backup folder already exists; refusing duplicate import or overwrite.',
);
need(events.some((x) => x.id === 'akb-2016-45th-sousenkyo-official-page-2016-06-18'), 'Cannot find the existing 2016 official-election event to cross-reference.');

const newSources = [
  {
    id: sourceIds[0], title: 'AKB48官方：45th單曲總選舉追加細則與投票資格',
    url: 'https://www.akb48.co.jp/news/detailpage/4531278', published_at: '2016-04-25',
    publication_date_status: 'Official news page displays 2016-04-25; directly opened.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_ballot_routes_and_window',
    source_level: 'A_official_election_rules_and_ballot_routes',
    observed_via: 'Directly opened the official announcement. It lists the five 16-member result tiers; twenty eligible voting routes across the five domestic groups; the 44th single serial card; one ballot per member for each Mail service regardless of subscription course; one Revival On Demand ballot even with a bundle; and the ordinary voting window. It says a purchaser of and attendee at the June 18 daytime group concert would also receive a ballot valid that day. It does not specify every channel’s full per-person limit, total cost, or overseas availability.',
    content_sensitivity: 'public_election_rules_and_access', rights_status: 'Metadata and paraphrase only; no full ballot page or images copied.',
    claims: [claimIds[0], claimIds[1]],
  },
  {
    id: sourceIds[1], title: 'AKB48官方：新潟縣居民專用開票活動當日票',
    url: 'https://www.akb48.co.jp/news/detailpage/5632515', published_at: '2016-06-15',
    publication_date_status: 'Official news page displays 2016-06-15; directly opened.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_local_same_day_ticket_terms',
    source_level: 'A_official_local_ticket_route_and_identity_check',
    observed_via: 'Directly opened the official notice. It describes a special same-day ticket route limited to Niigata Prefecture residents, with qualifying residence documents, a stated price of ¥8,800 plus listed fees, a two-ticket per-person purchase cap, a 09:00–17:00 sales window subject to stock, and June 18 concert/count-event times. This is one special day-ticket route, not a statement that all admission routes were resident-only.',
    content_sensitivity: 'public_ticket_terms_and_residency_check', rights_status: 'Metadata and paraphrase only; no personal information or document images copied.',
    claims: [claimIds[2]],
  },
  {
    id: sourceIds[2], title: 'AKB48官方：總選舉連動SHOWROOM宣傳配信及後續企劃預告',
    url: 'https://www.akb48.co.jp/sousenkyo_45th/news_detail.php?id=1040', published_at: '2016-05-30',
    publication_date_status: 'Official election page displays 2016-05-30; directly opened.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_stream_schedule_and_serial_code_plan',
    source_level: 'A_official_campaign_stream_and_future_plan',
    observed_via: 'Directly opened the official election notice. It says all 272 candidates would make appeal livestreams on SHOWROOM from June 6 16:00 through June 17 22:00 JST, and explicitly says stream content, points and rank had no direct relation to the election result. It separately announced a planned autumn SHOWROOM event using already-voted serial cards for ranks 17–32 to compete for a terrestrial programme MC right; the notice describes a plan, not a completed event.',
    content_sensitivity: 'public_stream_schedule_and_future_campaign_plan', rights_status: 'Metadata and paraphrase only; no stream footage or member statements copied.',
    claims: [claimIds[3], claimIds[4]],
  },
  {
    id: sourceIds[3], title: 'TNC電視西日本：第8回總選舉特別節目與第一黨獎勵',
    url: 'https://www.tnc.co.jp/akb2016/', published_at: null,
    publication_date_status: 'Current TNC programme page records the 2016-06-18 broadcast and election context; original page publication date not displayed.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_broadcaster_programme_page',
    source_level: 'B_broadcaster_schedule_and_campaign_context',
    observed_via: 'Directly opened TNC Television Nishinippon’s programme page. It lists a June 18 18:30 live special, describes the 272-candidate/80-position election, and records the announced first-party reward structure. The page establishes a TNC broadcaster route; it does not prove access outside its transmission footprint or any player watching.',
    content_sensitivity: 'public_local_broadcast_schedule_and_group_awards', rights_status: 'Metadata and paraphrase only; no broadcast content copied.',
    claims: [claimIds[5]],
  },
  {
    id: sourceIds[4], title: 'SHOWROOM官方：Under Girls「この指と〜まれ！」Sub-MC票選結果',
    url: 'https://www.showroom-live.com/campaign/akb48_45th_undergirls', published_at: '2017-04-14',
    publication_date_status: 'The campaign page states that results were announced 2017-04-14; the original first-publication timestamp is not displayed.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_follow_up_campaign_and_results',
    source_level: 'A_platform_campaign_rules_and_reported_result',
    observed_via: 'Directly opened the official SHOWROOM campaign page. It documents an April 2017 Under Girls Sub-MC vote for Fuji TV’s 「この指と〜まれ！」, appeal streams April 7–12, voting April 10–12, result April 14, and use of previously-voted 44th single 「翼はいらない」 election serial cards. It reports 矢吹奈子 as winner with 105,226 votes and 403,369 valid ballots overall; ballot counts are not unique users. Because its timing and prize differ from the autumn plan announced in 2016, it is indexed as a later related event, not asserted to have fulfilled that plan on schedule.',
    content_sensitivity: 'public_platform_voting_campaign_and_result', rights_status: 'Metadata and paraphrase only; no member video, full list or stream content copied.',
    claims: [claimIds[6]],
  },
  {
    id: sourceIds[5], title: 'AKB48官方：第一黨感謝祭的推し席、DD席與參加者安排',
    url: 'https://www.akb48.co.jp/news/detailpage/6385702', published_at: '2016-07-20',
    publication_date_status: 'Official notice displays 2016-07-20; directly opened.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_fan_festival_ticket_notice',
    source_level: 'A_official_group_reward_and_ticket_seating_plan',
    observed_via: 'Directly opened the official ticket notice. It names AKB48 as the first-party group, gives the election-ballot figure in the event title, schedules the festival for August 7 at Saitama Super Arena, states 102 participating AKB members including trainees and exchange students but excluding sister-group dual members, and describes 103 ticket categories: 102 member oshi-seat choices plus a 「誰でも大好き席」. This source is a ticket/plan notice and is not treated as proof of a particular player’s application or attendance.',
    content_sensitivity: 'public_event_plan_and_fan_seating_options', rights_status: 'Metadata and paraphrase only; no promotional copy or images reproduced.',
    claims: [claimIds[5], claimIds[6]],
  },
];

const newClaims = [
  {
    id: claimIds[0],
    claim: 'AKB48官方2016-04-25追加細則列出第8回總選舉五個各16名的結果區間、20條投票資格路線及2016-05-31 10:00至06-17 15:00 JST的一般投票窗。列出的路線涵蓋五個日本國內團體服務與44th「翼はいらない」序號；五組Mail服務各為每名會員一票，不受月額方案影響，REVIVAL ON DEMAND即使set割仍列一票。該頁沒有完整說明每種路線的個人票數上限、總成本或海外可用性。',
    source_ids: [sourceIds[0]], event_date: '2016-04-25/2016-06-17', known_since: '2016-04-25',
    date_precision: 'official rules published Apr 25; ordinary window May 31 10:00 to Jun 17 15:00 JST',
    verification_status: 'direct_official_AKB48_election_rules',
    scope: 'Eligible ballot channels do not prove a player subscribed, purchased a CD, voted, or was able to use overseas services.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[1],
    claim: '官方追加細則另設6月18日當日延伸路線：購買6月18日白天AKB48 Group Concert門票並實際到場者可取得當日有效投票權；一般投票窗前一日已截止。來源沒有在此頁給出當日票的實際中選、取得或投票人數。',
    source_ids: [sourceIds[0]], event_date: '2016-06-18', known_since: '2016-04-25',
    date_precision: 'same-day concert attendance route stated in Apr 25 official notice',
    verification_status: 'direct_official_AKB48_election_rules',
    scope: 'This is a documented late route contingent on both a concert ticket and attendance; it is not a guarantee of access or a historical player choice.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[2],
    claim: 'AKB48官方2016-06-15公告列出新潟縣居民專用的開票活動當日票：指定席8,800円另加明列手續費，每人最多兩張，須提供新潟縣居住證明；售票時間為09:00至17:00並受限量售完條件，活動場次包括中午演唱會及16:45開票。這是特別當日票安排，不能推成全部入場方式都只限新潟居民。',
    source_ids: [sourceIds[1]], event_date: '2016-06-15/2016-06-18', known_since: '2016-06-15',
    date_precision: 'notice dated Jun 15 for Jun 18 event and same-day sale',
    verification_status: 'direct_official_local_ticket_notice',
    scope: 'A route-specific residency check; no player residency, document possession, ticket purchase, stock availability or admission is inferred.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[3],
    claim: 'AKB48官方2016-05-30公告安排272名立候補成員於6月6日16:00至6月17日22:00在SHOWROOM作選舉宣傳配信，並明言配信內容、獲得點數與排名不會直接影響總選舉投票結果。',
    source_ids: [sourceIds[2]], event_date: '2016-06-06/2016-06-17', known_since: '2016-05-30',
    date_precision: 'officially scheduled live-stream window in JST',
    verification_status: 'direct_official_AKB48_SHOWROOM_notice',
    scope: 'Streaming is a public discovery/appeal route kept separate from official ballots; no viewer, points, vote or member relationship is inferred.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[4],
    claim: '同一份2016-05-30公告預告選舉後另以44th「翼はいらない」投票序號卡辦SHOWROOM企劃，對象為17至32位Under Girls，目標是競逐秋季地上波節目MC權。公告只證明當時的計劃；此條保留為plan-only，後來的活動另作事件記錄。',
    source_ids: [sourceIds[2]], event_date: '2016-05-30', known_since: '2016-05-30',
    date_precision: 'plan announced May 30; no execution date stated in this notice',
    verification_status: 'official_plan_only_later_campaign_not_assumed_to_fulfil_on_schedule',
    scope: 'A planned future event is not an executed event, and the source does not establish a completion date or exact identity with the later Sub-MC campaign.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[5],
    claim: 'TNC電視西日本節目頁記錄2016-06-18 18:30生中繼《第8回 AKB48総選挙SP》，並介紹「第一黨」獎勵：80席中送り入最多成員的團體可獲新公演、粉絲感謝祭與LINE貼圖企劃。此為TNC節目頁及團體規則紀錄，不代表全國電視可收或玩家收看；另官方7月20日公告把後續第一黨感謝祭安排於8月7日さいたまスーパーアリーナ。',
    source_ids: [sourceIds[3], sourceIds[5]], event_date: '2016-06-01/2016-08-07', known_since: '2016-06-01',
    date_precision: 'TNC lists Jun 18 broadcast; official ticket notice lists Aug 7 planned festival',
    verification_status: 'broadcaster_page_and_official_AKB48_ticket_notice',
    scope: 'A local broadcaster and group-level reward route; no universal reception, individual viewer or actual event attendance is inferred.',
    valid_from: null, valid_to: null,
  },
  {
    id: claimIds[6],
    claim: 'SHOWROOM官方頁記錄2017年4月另有AKB48 45th單曲Under Girls Sub-MC票選，使用已投票的44th「翼はいらない」序號卡；宣傳配信為4月7日至12日、投票為4月10日至12日、結果在4月14日公布，矢吹奈子以105,226票勝出，頁面報有效票共403,369。這是2017年春季的已記錄活動，與2016年公告所述秋季計劃的日期與節目角色不同；不宣稱它按期完成了當時的秋季預告，票數不等同獨立投票者。',
    source_ids: [sourceIds[4]], event_date: '2017-04-07/2017-04-14', known_since: '2017-04-07',
    date_precision: 'platform page gives appeal, voting, and result dates',
    verification_status: 'direct_official_SHOWROOM_campaign_page',
    scope: 'Serial-card use is documented; no player card ownership, vote, subscription, or member rapport is inferred.',
    valid_from: null, valid_to: null,
  },
];

const eventBase = (i, date, known, kind, title, ids, claimIndex, status, attendance, playability, scope) => ({
  id: eventIds[i], generation: 0, member_ids: [], member_names_ja: [],
  event_date: date, known_since: known, kind, title,
  source_ids: ids, claim_ids: [claimIds[claimIndex]],
  verification_status: status, actual_attendance: attendance,
  playability: playability,
  scope_note: scope,
});
const newEvents = [
  {
    ...eventBase(0, '2016-05-31/2016-06-17', '2016-04-25', 'official_election_ballot_routes_and_deadline',
      '二十條入口，唔代表每條路都適合你：總選資格與期限', [sourceIds[0]], 0,
      'Direct official announcement lists the dated window and eligible channels; complete route-specific costs and caps remain partly unknown.',
      'The official rule is documented; no fictional player membership, purchase or vote is assumed.',
      'research_only; member service state, budget, contract eligibility and vote submission are not wired into runtime',
      'Keep the five national groups, 20 listed routes and route-specific caveats visible. Do not silently treat every channel as one vote or convert unknown service prices into a cost.'),
    access: { ordinary_window_jst: '2016-05-31T10:00/2016-06-17T15:00', route_count_listed: 20, group_scope: ['AKB48', 'SKE48', 'NMB48', 'HKT48', 'NGT48'], route_specific_limits_fully_known: false, route_prices_fully_known: false, overseas_access_known: false, player_subscriptions_known: false, player_votes_known: false },
    related_event_ids: ['akb-2016-45th-sousenkyo-official-page-2016-06-18', 'akb-2016-45th-sousenkyo-final-results-2016-06-18'],
  },
  {
    ...eventBase(1, '2016-06-18', '2016-04-25', 'same_day_concert_attendee_ballot_extension',
      '一般期限過後的一日窗口：買票並到場才有的當日投票權', [sourceIds[0]], 1,
      'Direct official announcement distinguishes the ordinary deadline from the June 18 concert-attendance ballot.',
      'The rule is conditional on ticket purchase and actual attendance; no player event is inferred.',
      'research_only; concert ticket eligibility, schedule conflict and same-day ballot are not simulated',
      'A player may have already voted, decide not to vote, be unable to attend, or learn of the extra route too late. Do not promise a ticket or a changed historical result.'),
    access: { requires_concert_ticket: true, requires_attendance: true, valid_date: '2016-06-18', vote_deadline_time_for_attendee_route_known: false, ordinary_vote_deadline: '2016-06-17T15:00+09:00', player_ticket_known: false, player_attendance_known: false },
    related_event_ids: ['akb-2016-45th-sousenkyo-official-page-2016-06-18'],
  },
  {
    ...eventBase(2, '2016-06-18', '2016-06-15', 'niigata_resident_same_day_ticket_route',
      '地方主場有特別通道，但只限符合條件的居民當日票', [sourceIds[1]], 2,
      'Direct official notice specifies a Niigata-resident-only special day-ticket route and identity checks; other admission methods are not defined here.',
      'The official notice establishes terms and capacity caveat, not any person’s residence or sale outcome.',
      'research_only; player residence, document eligibility, remaining stock, travel and ticket acquisition are not implemented',
      'Keep the Niigata-only qualifier attached to this special same-day ticket route. It is not a blanket restriction on all concert admission or all ballots.'),
    access: { route_is_special_same_day_ticket: true, niigata_residency_required_for_this_route: true, residence_proof_required: true, price_jpy: 8800, additional_fees_listed: true, max_tickets_per_person: 2, sale_window: '09:00-17:00 JST or until sold out', all_admission_routes_resident_only: false, player_residence_known: false },
    related_event_ids: ['akb-2016-45th-sousenkyo-official-page-2016-06-18'],
  },
  {
    ...eventBase(3, '2016-06-06/2016-06-17', '2016-05-30', 'showroom_candidate_appeal_stream_separate_from_ballot',
      '宣傳直播不是投票：272名候選人逐一開台', [sourceIds[2]], 3,
      'Direct official notice states candidate count, stream window, and no direct relation between SHOWROOM points/rank and the election result.',
      'This is an announced public stream schedule; no player watched or interacted with a member.',
      'research_only; period-specific streaming availability, viewer access and schedule are not implemented',
      'The player may discover a candidate through a stream without voting; stream rank is not an election ballot and must not be converted into one.'),
    access: { candidate_streams_announced: 272, stream_window_jst: '2016-06-06T16:00/2016-06-17T22:00', show_points_directly_change_election: false, show_rank_directly_changes_election: false, actual_viewers_known: false, player_viewing_known: false },
    related_event_ids: ['akb-2016-45th-sousenkyo-preliminary-results-2016-06-01'],
  },
  {
    ...eventBase(4, '2016-05-30', '2016-05-30', 'officially_announced_future_serial_card_plan',
      '票投完，序號卡先別丟：當年的秋季企劃仍只是一個預告', [sourceIds[2]], 4,
      'Official announcement describes a future plan for ranks 17–32 and an autumn MC opportunity; completion is not established by this notice.',
      'The plan was announced; no card retention, registration or later player participation is documented.',
      'research_only; reminder memory, card retention and future campaign eligibility are not wired into runtime',
      'The plan can leave an unresolved memory hook. Do not mark it delivered until a separately sourced event establishes what happened.'),
    plan: { planned_target_ranks: '17-32', planned_goal: 'terrestrial programme MC right', planned_season_wording: 'autumn 2016', planned_status: 'announced_plan_only', completion_proven_by_this_source: false },
    related_event_ids: ['akb-2017-undergirls-showroom-submc-serial-card-event'],
  },
  {
    ...eventBase(5, '2016-06-18T18:30+09:00', '2016-06-18', 'regional_broadcaster_live_election_programme',
      '球場之外的轉播窗：TNC節目頁列出18:30生中繼', [sourceIds[3]], 5,
      'TNC programme page directly lists a June 18 18:30 live special.',
      'The page establishes the broadcaster’s programme listing; no player signal, television package or viewing is assumed.',
      'research_only; regional carriage, household device, alternate broadcasts and player work schedule are not simulated',
      'A local television listing is one possible entry route. Do not present it as nationwide access or assume the player watched.'),
    access: { broadcaster: 'TNC Television Nishinippon', broadcast_start: '2016-06-18T18:30+09:00', live_broadcast_listed: true, national_availability_proven: false, player_reception_known: false },
    related_event_ids: ['akb-2016-45th-sousenkyo-final-results-2016-06-18'],
  },
  {
    ...eventBase(6, '2016-06-01/2016-08-07', '2016-06-01', 'first_party_group_reward_and_follow_up_festival_plan',
      '箱推し也有賽果：第一黨獎勵將個人排名接成團體後續', [sourceIds[3], sourceIds[5]], 5,
      'TNC records the first-party reward rules; official AKB ticket notice later lists the planned August festival.',
      'Group-level reward and ticket categories are documented; no user application, ticket, attendance or member response is inferred.',
      'research_only; group-count scoring is historical and immutable; ticket choice and event participation are not simulated',
      'Let a player care about a member, a sister group or the group-wide seat count. Avoid treating the reported vote total in the festival title as unique supporters.'),
    reward: { most_seats_within_top_80_defines_first_party: true, announced_rewards: ['new_stage', 'fan_appreciation_festival', 'LINE_stickers'], akb48_named_first_party: true, results_immutable: true },
    related_event_ids: ['akb-2016-45th-sousenkyo-final-results-2016-06-18'],
  },
  {
    ...eventBase(7, '2017-04-07/2017-04-14', '2017-04-07', 'undergirls_serial_card_submc_campaign',
      '隔年春天的序號卡續章：Under Girls競逐《この指と〜まれ！》Sub-MC', [sourceIds[4]], 6,
      'Direct official SHOWROOM page gives the campaign dates, used election serial-card rule and result; it is kept distinct from the 2016 autumn plan.',
      'Public campaign results are documented; no player card possession, vote, viewing or personal connection is assumed.',
      'research_only; later discovery, code possession and campaign vote are not implemented',
      'A returning fan may encounter the old election card again in a new campaign; preserve the schedule change and do not call the 2016 autumn plan fulfilled on time.'),
    format: { uses_previously_voted_44th_single_serial: true, appeal_streams: '2017-04-07/2017-04-12', voting_window: '2017-04-10/2017-04-12', result_date: '2017-04-14', reported_winner: '矢吹奈子', winner_ballots: 105226, total_valid_ballots: 403369, ballots_mean_unique_voters: false, directly_linked_to_2016_autumn_plan: false },
    related_event_ids: [eventIds[4]],
  },
  {
    ...eventBase(8, '2016-08-07', '2016-07-20', 'first_party_festival_fan_seating_plan',
      '推し席與DD席並列：感謝祭把單推和不選邊都做成席種', [sourceIds[5]], 6,
      'Official AKB ticket notice lists 102 participants and 103 choice categories including member oshi seats and a DD seat; this source is a plan and ticket notice.',
      'Planned event and seat options are documented; no actual player seat or attendance is known.',
      'research_only; oshi selection, multiple-interest identity and concert access are not implemented',
      'A player can choose one member or choose the all-members category; neither spend nor a seat assignment implies a private relationship or guaranteed proximity.'),
    seating: { announced_participants: 102, categories: 103, member_oshi_seat_choices: 102, dd_seat_available: true, event_plan_only_in_this_source: true, venue: 'さいたまスーパーアリーナ', event_date: '2016-08-07', title_ballot_count: 1039172, count_means_unique_people: false },
    related_event_ids: [eventIds[6]],
  },
];

sources.push(...newSources);
claims.push(...newClaims);
for (const event of newEvents) {
  need(!events.some((x) => x.id === event.id), 'Duplicate H419 event: ' + event.id);
  events.push(event);
}

const matrixRow = JSON.parse(JSON.stringify(matrix.rows.find((x) => x.id === 'H418')));
need(matrixRow, 'Cannot find H418 matrix row to clone.');
matrixRow.id = 'H419';
matrixRow.subject = '2016年45th總選舉：票權資格、現場補投、SHOWROOM宣傳與地域觀看入口';
matrixRow.year_range = '2016-04-25 to 2017-04-14';
matrixRow.claim_ids = claimIds;
matrixRow.research_status = 'Direct official rules verify 20 listed ballot routes, the ordinary deadline, same-day concert-attendee extension and Niigata-resident special ticket route. Official campaign notice separates 272 SHOWROOM appeal streams from ballot results and marks the later MC competition as a plan; the 2017 official SHOWROOM campaign documents a distinct April Sub-MC vote using previously-voted 44th single serials. TNC documents a local broadcast listing and first-party reward context; the official ticket notice documents 102 planned AKB participants and 103 oshi/DD seating categories. Regional reception, service costs and limits, individual access, completed August attendance and the exact relationship between the 2016 plan and 2017 contest remain bounded.';
matrixRow.acceptance_contract = 'Keep ballot qualifications and route-specific limits separate; preserve the ordinary June 17 close and the June 18 ticket-plus-attendance extension. Treat Niigata residency as a restriction on the special same-day ticket route only. SHOWROOM appeal points/ranks do not directly affect the election result. Keep TNC reception local/unknown, group first-party reward separate from individual rank, and the 2017 serial-card contest distinct from the 2016 autumn plan. Never infer player membership, spending, vote, ticket, attendance, streaming, regional reception or fan identity; no private member affection, unique-voter conversion or runtime/save/replay change.';
matrixRow.evidence = [
  ...sourceIds.map((id) => akb + 'sources.json#' + id),
  ...claimIds.map((id) => akb + 'claims.json#' + id),
  ...eventIds.map((id) => akb + 'events.json#' + id),
];
matrixRow.partial_mechanism_verified = false;
matrixRow.note = 'A research-only access and memory arc with unusually distinct routes: account/service ballot, already-owned serial card, late concert-attendee ballot, Niigata-resident special day ticket, candidate livestream, local TV listing, group-reward festival, oshi seat or DD seat, and a separate next-year serial-card campaign. Actual player access and several route rules remain unknown; no runtime or member-year claims are added.';
matrix.rows.push(matrixRow);
matrix.counts.rows = 407;
matrix.counts.checks = 406;
matrix.counts.gap = 389;

const batchCounts = {
  sources: 6, claims: 7, group_events_added: 9, group_events_updated: 0,
  member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_updated: 0,
  member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
  date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0,
};
const batchNote = 'H419 adds a group-level, research-only access arc for the 2016 45th single election: twenty listed ballot routes, ordinary and attendee-only deadlines, the Niigata-resident special day ticket, SHOWROOM appeal streams kept separate from election voting, TNC local broadcast, group first-party rewards, the 2016 plan-only serial-card follow-up, its distinct 2017 Under Girls Sub-MC campaign, and planned oshi/DD seating. Six sources, seven claims and nine group records; no member rows, identities, person-years or date-presence facts.';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_date_evidence_facts = 2895;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H419';
summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = 6;
summary.latest_batch_claims_added = 7;
summary.latest_batch_group_events_added = 9;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_new_member_year_names = '';
summary.latest_batch_member_years_updated = 0;
summary.latest_batch_member_year_names_updated = '';
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = '';
summary.latest_batch_member_year_pairs = '';
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {};
summary.latest_batch_member_event_candidates_counted = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_topic_counts_by_member = {};
summary.latest_batch_counts = batchCounts;
summary.latest_research_batch_counts = batchCounts;
summary.h419_sources_added = 6;
summary.h419_claims_added = 7;
summary.h419_group_events_added = 9;
summary.h419_group_events_updated = 0;
summary.h419_member_event_candidates_added = 0;
summary.h419_member_years_added = 0;
summary.h419_member_years_updated = 0;
summary.h419_identities_added = 0;
summary.h419_date_presence_facts_added = 0;
summary.h419_runtime_changed = false;
summary.h419_matrix_rows_added = 1;
summary.latest_research_batch_note = batchNote;
summary.latest_batch = batchNote;
summary.latest_batch_note = batchNote;

let validator = readText(paths.validator);
const h418Exact = "historyMatrix.counts.rows===406&&historyMatrix.counts.checks===405&&historyMatrix.counts.gap===388&&sources.length===1662&&claims.length===1696&&groupEvents.length===1251&&researchSummary.latest_research_batch==='H418'";
const h418Forward = "historyMatrix.counts.rows>=406&&historyMatrix.counts.checks>=405&&historyMatrix.counts.gap>=388&&sources.length>=1662&&claims.length>=1696&&groupEvents.length>=1251&&['H418','H419'].includes(researchSummary.latest_research_batch)";
need(validator.includes(h418Exact), 'Cannot find H418 exact totals to make the validator forward-compatible.');
validator = validator.replace(h418Exact, h418Forward);
validator = validator.replace(/'H418'(?=\])/g, "'H418','H419'");
const h419Check = [
  "check('H419 preserves official 2016 election ballot access, local ticket limits, separate SHOWROOM activity, and delayed follow-up',()=>{",
  "  const ids=" + JSON.stringify(sourceIds) + ",cids=" + JSON.stringify(claimIds) + ",eids=" + JSON.stringify(eventIds) + ";",
  "  const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),row=historyMatrix.rows.find(x=>x.id==='H419'),report=readFileSync(resolve(root,'" + reportPath + "'),'utf8');",
  "  const ballot=ev[0],late=ev[1],local=ev[2],show=ev[3],plan=ev[4],tnc=ev[5],party=ev[6],follow=ev[7],seats=ev[8];",
  "  requireValue(src.length===6&&src[0]?.retrieval_status.includes('official_ballot_routes')&&src[1]?.retrieval_status.includes('local_same_day_ticket')&&src[2]?.retrieval_status.includes('serial_code_plan')&&src[3]?.retrieval_status.includes('broadcaster_programme')&&src[4]?.retrieval_status.includes('follow_up_campaign')&&src[5]?.retrieval_status.includes('fan_festival'),'H419 must retain the six directly opened sources and distinguish the later campaign from the 2016 plan.');",
  "  requireValue(cls.length===7&&cls[0]?.claim.includes('20條投票資格')&&cls[1]?.claim.includes('實際到場')&&cls[2]?.claim.includes('只限新潟縣居民')&&cls[3]?.claim.includes('不會直接影響')&&cls[4]?.claim.includes('plan')&&cls[5]?.claim.includes('18:30')&&cls[6]?.claim.includes('403,369'),'H419 claims must preserve route-specific ballot access, local broadcast and ballot-count boundaries.');",
  "  requireValue(ballot?.access?.route_count_listed===20&&ballot?.access?.ordinary_window_jst==='2016-05-31T10:00/2016-06-17T15:00'&&late?.access?.requires_concert_ticket===true&&late?.access?.requires_attendance===true&&local?.access?.all_admission_routes_resident_only===false&&local?.access?.niigata_residency_required_for_this_route===true,'H419 must separate general routes, attendee-only extension and the Niigata special-ticket condition.');",
  "  requireValue(show?.access?.candidate_streams_announced===272&&show?.access?.show_points_directly_change_election===false&&plan?.plan?.planned_status==='announced_plan_only'&&follow?.format?.directly_linked_to_2016_autumn_plan===false&&follow?.format?.total_valid_ballots===403369&&tnc?.access?.national_availability_proven===false,'H419 must keep SHOWROOM points separate from ballots, the later event distinct, counts as ballots, and TNC access bounded.');",
  "  requireValue(party?.reward?.akb48_named_first_party===true&&seats?.seating?.categories===103&&seats?.seating?.dd_seat_available===true&&seats?.seating?.count_means_unique_people===false&&ev.every(x=>x?.member_ids?.length===0),'H419 must preserve the group-level reward and oshi/DD choice without asserting personal attendance.');",
  "  requireValue(memberEvents.length===4428&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2895,'H419 must not add member rows, identities, person-years or date-presence claims.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('research-only')&&historyMatrix.counts.rows===407&&historyMatrix.counts.checks===406&&historyMatrix.counts.gap===389&&sources.length===1668&&claims.length===1703&&groupEvents.length===1260&&researchSummary.latest_research_batch==='H419'&&researchSummary.latest_batch_runtime_changed===false,'H419 totals and research-only boundary must reconcile.');",
  "});",
].join('\n');
need(validator.includes("check('H418 preserves the 2016 NHK dream-profile"), 'Cannot find the H418 validator insertion point.');
need(!validator.includes("check('H419 preserves the 2016 election"), 'H419 validator check already exists.');
validator = validator.replace("check('H418 preserves the 2016 NHK dream-profile", h419Check + "\n\ncheck('H418 preserves the 2016 NHK dream-profile");

const report = [
  '# H419｜2016年45th總選舉：票路、地方入口與隔年再現的序號卡',
  '',
  '## 不是單一「買CD投一票」的入口',
  '',
  'AKB48官方2016年4月25日細則列出20種投票資格路線，涵蓋AKB48、SKE48、NMB48、HKT48、NGT48的會籍／服務與44th單曲「翼はいらない」序號卡；五個團體Mail服務不論月額方案均列每名會員一票，REVIVAL ON DEMAND亦列一票。一般投票窗為5月31日10:00至6月17日15:00 JST。官方頁沒有完整列出所有路線的個人票數上限、費用與境外可用性，所以不能把20路線當成每個角色都可用、也不能把每條都簡化成一票。[AKB48官方追加細則](https://www.akb48.co.jp/news/detailpage/4531278)',
  '',
  '當日仍有一個例外：購買6月18日白天AKB48 Group Concert門票並實際到場者，會取得當天有效的投票權。這讓「平日趕不及投票的人，週六臨時決定赴新潟」成為可設計的條件分支；但本資料沒有證明任何玩家買到票或真的投票。',
  '',
  '## 新潟居民當日票是特別路線，不是唯一入場方式',
  '',
  '6月15日官方另公布新潟縣居民專用的特別當日票：指定席8,800円另計手續費，每人最多兩張，需出示居住證明，售票時間9:00至17:00或售完為止。公告同列中午演唱會及16:45開票活動。[AKB48官方新潟當日票公告](https://www.akb48.co.jp/news/detailpage/5632515)',
  '',
  '這個居民資格只屬於該特別票路線。一般預售票是否能買、抽選成功率與不同席種規則須由各自售票公告證明；本批不把新潟居民限定擴大成整個活動只有縣民可進場。角色可能住新潟、有合資格證明卻趕不到售票時間，也可能在外縣工作而走其他票務路線，這些均是設計提案，不是歷史個案。',
  '',
  '## 看成員宣傳直播，不等於替她投票',
  '',
  '官方公告安排272名立候補成員於6月6日16:00至6月17日22:00在SHOWROOM作宣傳配信，並明說配信內容、點數和排名不會直接左右總選舉結果。這可成為新飯第一次看見某位候選人的入口，但不能把直播人氣數據當選舉票，也不能假設玩家真的開過直播。[AKB48官方SHOWROOM公告](https://www.akb48.co.jp/sousenkyo_45th/news_detail.php?id=1040)',
  '',
  '同一公告預告秋季再用已投票的44th序號卡，讓第17至32名爭取地上波節目MC權；這只保存為當時的計劃。翌年SHOWROOM實際頁面記錄另一個4月的Under Girls Sub-MC票選，使用已投票的「翼はいらない」序號卡，4月14日公布矢吹奈子勝出，總有效票報為403,369。兩件事的時期和節目角色不同，因此分開記錄；不宣稱翌年春季企劃就是原定秋季企劃按期交付。[2017 SHOWROOM官方活動及結果](https://www.showroom-live.com/campaign/akb48_45th_undergirls)',
  '',
  '## 球場之外的地方媒體與團體線',
  '',
  'TNC電視西日本的節目頁列6月18日18:30生中繼《第8回 AKB48総選挙SP》，同頁介紹272名立候補者、80個位置及第一黨獎勵。TNC頁只證明該台列出節目，不能推出全日本或海外都能收看。[TNC節目頁](https://www.tnc.co.jp/akb2016/)',
  '',
  '第一黨機制把個人排名連到箱推也看得見的團體後續：80席內送入最多人的團體成為第一黨，公告列新公演、粉絲感謝祭與LINE貼圖企劃。AKB48官方7月20日票務公告把第一黨感謝祭排在8月7日さいたまスーパーアリーナ，並公布102名預定參加者與103種席位選擇：102個推し席及「誰でも大好き席」。官方活動名的1,039,172票是票數標題，不代表獨立支持者數；票務公告亦不證明個別玩家中選或到場。[TNC活動規則頁](https://www.tnc.co.jp/akb2016/)；[AKB48官方第一黨感謝祭票務公告](https://www.akb48.co.jp/news/detailpage/6385702)',
  '',
  '## 原創玩法提案（research-only，尚未接入runtime）',
  '',
  '- **期限前的最後一班車**：依角色已持有的服務、收入、工作班表、居住地和可用設備呈現當時有證據的投票路線；玩家可免費旁觀、投一票、只看速報、延期才補看或不參與。未證明的服務價格與票數上限留未知。',
  '- **新潟臨時出發**：若玩家在普通投票截止後才發現6月18日的當日投票例外，仍需通過既有門票與實際到場條件。未能請假、交通預算不足或已售完可自然錯過，不扣「粉絲忠誠」。',
  '- **一個直播、兩種參與感**：輪班者可能只看回放或聽同事講候選人配信；學生可能與朋友共看；海外玩家是否能看到服務內容仍須依來源／年代設定，未知就不硬解鎖。',
  '- **投完序號卡後的記憶**：角色可以把已使用卡片留下作紀念，丟掉、忘記或不理會皆可；2017年活動只在玩家後來重遇資料時作回響，不把2016年預告當成玩家已知未來。',
  '- **箱推、單推或不選席**：第一黨獎勵可以把討論焦點從個人名次擴至團體；若角色後來考慮參加感謝祭，可在特定席位間選推し或DD席，仍不保證中選或偶像本人注意到玩家。',
  '- **地方電視與錯過直播**：福岡周邊角色可有機會從TNC節目表發現生中繼；工作、家中電視、收訊與家庭安排決定可及性。角色也可以翌日從新聞或朋友對話知道結果，這些是虛構人生通道，不是歷史上的實際觀眾調查。',
  '',
  '玩家投票不改寫2016固定排名；消費、票數或座位不表示成員對玩家有私人好感。成員票選結果可做公開群體事件，不需要為每位候選人硬添個人名場面。',
  '',
  '## 範圍與驗收',
  '',
  '- 本批新增6個來源、7項主張、9筆群體事件及1列研究矩陣；新增成員候選0、人年0、身份0、日期presence 0。',
  '- 總庫來源1,668、主張1,703、群體研究事件1,260、成員候選4,428；身份421、已知來源支持人年1,070（完整分母unknown）、日期證據2,895；矩陣407列／406項檢查／389 gaps／16 partial／2 reference-only／0 full。',
  '- 指定研究驗收器會於匯入後執行；通過數將在本批交接中如實回填。此批research-only，不修改runtime、存檔、replay或凍結v0.11。',
  '',
].join('\n') + '\n';

const progressLine = '- [x] H419｜2016年45th總選舉的投票資格、當日補投、地方當日票、SHOWROOM宣傳、地方電視與隔年序號卡續章：新增6來源／7主張／9群體事件／1矩陣列；20條官方資格路線、6月18日「買票並到場」當日投票、只適用於新潟居民的特別當日票、SHOWROOM 272人宣傳直播（點數不直接影響選舉結果）、TNC節目頁、第一黨獎勵、推し席／DD席及2017獨立Sub-MC活動均分層保存。2016秋季企劃仍標plan-only，不宣稱2017春季活動按期兌現。新增成員候選／身份／人年／日期presence皆0；驗收後回填指定研究validator結果；research-only，凍結v0.11不變。詳見[H419研究稿](docs/research/akb-2016-election-ballot-and-regional-access-h419.md).';
const taskLine = '- [x] H419：完成2016第8回總選的投票路線、工作日截止後的現場補投、Niigata居民特殊當日票、SHOWROOM宣傳與地方電視入口、第一黨感謝祭席種，以及2017序號卡Sub-MC活動的來源分層。未把2016秋季計劃冒充已按期完成。6來源／7主張／9群體事件；無個人年度題材或runtime更動。';
const debugLine = '- H419 adds six sources, seven claims and nine group records for the 2016 45th single election ballot/access arc: listed official routes, the June 18 ticket-plus-attendance ballot extension, Niigata-resident special day-ticket terms, SHOWROOM appeal streams separated from ballots, TNC broadcast listing, first-party group rewards, oshi/DD festival seats, and the distinct 2017 serial-card Sub-MC campaign. The 2016 autumn campaign remains plan-only; no claim that the later April event fulfilled it on schedule. No member candidates, identities, person-years or date-presence facts; totals 1,668 sources / 1,703 claims / 1,260 group records / 4,428 candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 407 rows / 406 checks / 389 gaps / 16 partial / 2 reference-only / 0 full. Research-only; validation result to be recorded after the mandated validator run; no runtime/save/replay/frozen v0.11 change.';
const inventoryLine = '### H419｜2016年45th總選舉票務、SHOWROOM、地方電視與後續入口（S1665–S1670／C1697–C1703）\n- [AKB48官方投票資格與期限](https://www.akb48.co.jp/news/detailpage/4531278)列20條路線、一般期限及6月18日持日間演唱會票並到場者的當日投票例外；路線成本及完整票數上限不全。\n- [AKB48官方新潟居民當日票](https://www.akb48.co.jp/news/detailpage/5632515)是居民專用特別路線，不代表所有入場方法皆限新潟縣民；[官方SHOWROOM公告](https://www.akb48.co.jp/sousenkyo_45th/news_detail.php?id=1040)確認272人宣傳配信、點數與選舉票分離，並只預告秋季序號卡企劃。\n- [TNC節目頁](https://www.tnc.co.jp/akb2016/)記6月18日18:30生中繼與第一黨獎勵；[SHOWROOM官方2017頁](https://www.showroom-live.com/campaign/akb48_45th_undergirls)記翌年4月用已投票44th序號的獨立Sub-MC票選，時期與2016秋季計劃不同。\n- [AKB48官方第一黨感謝祭票務公告](https://www.akb48.co.jp/news/detailpage/6385702)列102名計劃參與者、103種推し／DD席；不推個別玩家中選或出席。新增9筆群體事件、一列矩陣；0成員候選／身份／人年／日期presence。詳見[H419研究稿](docs/research/akb-2016-election-ballot-and-regional-access-h419.md)。';
const insertAfterTitle = (content, line) => {
  const lines = content.split(/\r?\n/);
  need(lines.length > 1, 'Missing title line for status insertion.');
  return lines[0] + '\n\n' + line + '\n\n' + lines.slice(1).join('\n');
};

let progress = readText('PROGRESS.md');
need(progress.includes('- [x] H418｜'), 'Cannot find H418 progress anchor.');
progress = progress.replace('- [x] H418｜', progressLine + '\n- [x] H418｜');
let handoff = readText('CODEX_HANDOFF.md');
need(handoff.includes('## Latest checkpoint — H418'), 'Cannot find H418 handoff checkpoint.');
handoff = handoff.replace('## Latest checkpoint — H418', '## Latest checkpoint — H419\n' + progressLine + '\n\n## Previous checkpoint — H418');
let debug = readText('DEBUG_HANDOFF.md');
need(debug.includes('## Current checkpoint — after H418'), 'Cannot find H418 debug checkpoint.');
debug = debug.replace('## Current checkpoint — after H418', [
  '## Current checkpoint — after H419', debugLine,
  '- Research-only. Do not edit runtime, saves, replay or frozen v0.11. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue the deduplicated 2005–2026 archive. Check existing events and year coverage before adding a batch; preserve shared group topics when an individual highlight is not sourced.',
].join('\n') + '\n\n## Previous checkpoint — after H418');
let tasks = readText('TASKS.md');
need(tasks.includes('- [x] H418：'), 'Cannot find H418 task anchor.');
tasks = tasks.replace('- [x] H418：', taskLine + '\n- [x] H418：');
let inventory = readText('SOURCE_INVENTORY.md');
need(inventory.includes('### H418｜'), 'Cannot find H418 source inventory anchor.');
inventory = inventory.replace('### H418｜', inventoryLine + '\n\n### H418｜');
const readme = insertAfterTitle(readText('README.md'), progressLine);
const researchReport = insertAfterTitle(readText('RESEARCH_REPORT.md'), progressLine);

const filesToBackup = [
  paths.sources, paths.claims, paths.events, paths.summary, paths.matrix, paths.validator,
  'PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md',
  'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md',
];
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const p of filesToBackup) copyFileSync(resolve(root, p), resolve(root, backupDir, p.replaceAll('/', '__')));
writeText('PROGRESS.md', progress);
writeText('CODEX_HANDOFF.md', handoff);
writeText('DEBUG_HANDOFF.md', debug);
writeText('TASKS.md', tasks);
writeText('SOURCE_INVENTORY.md', inventory);
writeText('README.md', readme);
writeText('RESEARCH_REPORT.md', researchReport);
writeText(reportPath, report);
writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.summary, summary);
writeJson(paths.matrix, matrix);
writeText(paths.validator, validator);
console.log(JSON.stringify({
  batch: 'H419', backup: backupDir, batchCounts,
  totals: {
    sources: sources.length, claims: claims.length, group_events: events.length,
    member_event_candidates: summary.member_event_candidates,
    identities: summary.unique_member_identity_records,
    known_member_years: summary.known_verified_member_year_records,
    date_facts: summary.member_date_evidence_facts, matrix: matrix.counts,
  },
}, null, 2));

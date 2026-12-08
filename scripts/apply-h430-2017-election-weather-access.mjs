import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const p = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2017-okinawa-election-weather-cancellation-and-fan-access-h430.md',
  progress: 'PROGRESS.md', readme: 'README.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H430-2026-11-17-preapply';
const sourceIds = Array.from({ length: 9 }, (_, i) => `AKB15-S${1740 + i}`);
const claimIds = Array.from({ length: 9 }, (_, i) => `AKB15-C${1774 + i}`);
const eventIds = [
  'akb-2017-okinawa-49th-election-weather-watch-announcement',
  'akb-2017-49th-election-day-vote-right-ended-with-cancelled-concert',
  'akb-2017-49th-election-broadcast-plan-changed-after-weather-cancellation',
  'akb-2017-49th-election-five-theater-ticket-holder-viewing-offer',
  'akb-2017-okinawa-beach-ticket-holder-public-viewing',
];
const existingEventIds = [
  'akb-2017-okinawa-election-outdoor-event-cancelled-2017-06-17',
  'akb-2017-49th-election-private-count-and-theater-viewing-2017-06-17',
  'akb-2017-49th-election-final-results-2017-06-17',
];
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const put = (f, s) => writeFileSync(resolve(root, f), s, 'utf8');
const putJson = (f, x) => put(f, JSON.stringify(x, null, 2) + '\n');
const requireValue = (ok, reason) => { if (!ok) throw new Error(reason); };
const replaceOnce = (s, a, b, reason) => { requireValue(s.includes(a), reason); return s.replace(a, b); };

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), members = json(p.members);
const summary = json(p.summary), matrix = json(p.matrix);
requireValue(sources.length === 1737 && claims.length === 1766 && events.length === 1304 && members.length === 4526
  && summary.latest_research_batch === 'H429' && summary.latest_batch_runtime_changed === false
  && summary.known_verified_member_year_records === 1124 && summary.member_date_evidence_facts === 2991
  && matrix.counts.rows === 417 && matrix.counts.checks === 416 && matrix.counts.gap === 399,
  'Expected validated H429 baseline; refusing to apply H430 to a changed corpus.');
requireValue(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, p.report))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && matrix.rows.every((x) => x.id !== 'H430'),
  'H430 IDs, report or backup already exist; refusing duplicate import.');
for (const id of existingEventIds) requireValue(events.some((x) => x.id === id), `Expected prior 2017 election event missing: ${id}`);
for (const [file, anchor] of [[p.progress, '- [x] H429｜'], [p.readme, 'H429已完成'], [p.tasks, '- [x] H429｜'], [p.reportIndex, '- [x] H429｜'], [p.inventory, '- [x] H429｜'], [p.handoff, '## Latest checkpoint — H429'], [p.debug, '## Current checkpoint — after H429']]) {
  requireValue(read(file).includes(anchor), `H430 preflight: expected documentation anchor missing in ${file}`);
}

const sourceRows = [
  { id: sourceIds[0], title: 'AKB48 49th總選舉官方6月15日天候警告', url: 'https://www.akb48.co.jp/sousenkyo49th/news/55', published_at: '2017-06-15', publication_date_status: 'Official election-site notice dated June 15.', retrieved_at: '2026-11-17', retrieval_status: 'official_page_directly_opened', source_level: 'A_official_election_notice', observed_via: 'Official notice says heavy rain had affected Okinawa since June 12 and organizer was consulting about the June 17 beach concert/count because of possible sudden heavy rain, strong wind and lightning. Cancellation was still a possibility, not yet the final decision.', content_sensitivity: 'public_event_weather_warning', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'AKB48官方6月16日宣布取消沖繩海灘演唱會及公開開票', url: 'https://www.akb48.co.jp/news/detailpage/13570451', published_at: '2017-06-16', publication_date_status: 'Official news search index identifies June 16; page detail not retrieved in this session.', retrieved_at: '2026-11-17', retrieval_status: 'official_search_extract_only; direct_open_404', source_level: 'A_official_cancellation_notice_search_extract', observed_via: 'The official indexed notice says the June 17 outdoor event at 豊崎美らSUNビーチ was cancelled, cites the June 16 05:00 forecast for thunderstorms/heavy rain and an 80% precipitation probability, and prioritizes audience safety. No claim that the rain itself caused a later outcome.', content_sensitivity: 'public_event_cancellation', rights_status: 'Title and paraphrase only; article body not mirrored.', claims: [claimIds[1], claimIds[8]] },
  { id: sourceIds[2], title: 'AKB48官方49th總選舉6月14日當日投票規則', url: 'https://www.akb48.co.jp/news/detailpage/13443089', published_at: '2017-06-14', publication_date_status: 'Official detail page displays June 14, 2017.', retrieved_at: '2026-11-17', retrieval_status: 'official_detail_page_directly_opened', source_level: 'A_official_day_vote_terms', observed_via: 'The official notice says each daytime group-concert ticket granted one same-day ballot, and that a cancellation by the organizer for severe weather meant the ticket would be refunded and that ballot right void. It separately describes the normal election vote/count; this special ticket-linked ballot is not the entire election.', content_sensitivity: 'public_ticket_and_ballot_terms', rights_status: 'Rule metadata and paraphrase only.', claims: [claimIds[2]] },
  { id: sourceIds[3], title: 'AKB48官方總選舉頁：富士電視台6月17日節目時段公告', url: 'https://www.akb48.co.jp/sousenkyo49th/news/57', published_at: '2017-06-16', publication_date_status: 'Official election-site page dated June 16.', retrieved_at: '2026-11-17', retrieval_status: 'official_election_page_directly_opened', source_level: 'A_official_terrestrial_broadcast_schedule', observed_via: 'The official update lists Fuji Television network broadcast on June 17 from 19:00 to 21:24. This is a program schedule, not evidence that an individual player received or watched it.', content_sensitivity: 'public_broadcast_schedule', rights_status: 'Schedule metadata and paraphrase only.', claims: [claimIds[3]] },
  { id: sourceIds[4], title: 'AKB48官方總選舉頁：BSスカパー！改播安排', url: 'https://www.akb48.co.jp/sousenkyo49th/news/58', published_at: '2017-06-16', publication_date_status: 'Official election-site page dated June 16.', retrieved_at: '2026-11-17', retrieval_status: 'official_election_page_directly_opened', source_level: 'A_official_satellite_broadcast_change', observed_via: 'The official update says the canceled group concert segment in BSスカパー! programming would be replaced by AKB48 Group Request Hour 2017 ranks 100–76. The election count broadcast remained scheduled. Subscriber status and actual reception are not inferred.', content_sensitivity: 'public_broadcast_schedule', rights_status: 'Schedule metadata and paraphrase only.', claims: [claimIds[3]] },
  { id: sourceIds[5], title: 'AKB48官方公告摘錄：五劇場開票公開觀看及通し券權利', url: 'https://www.akb48.co.jp/sousenkyo49th/news/59', published_at: '2017-06-16', publication_date_status: 'Official election-site news index lists the notice on June 16; detail URL currently returns 404.', retrieved_at: '2026-11-17', retrieval_status: 'official_news_index_search_extract_only; direct_open_404', source_level: 'A_official_theater_viewing_notice_search_extract', observed_via: 'Official indexed text says ticket holders could apply for real-time public viewing from 16:15 at AKB48, SKE48, NMB48, HKT48 and NGT48 theaters; a through-ticket holder would receive a 100発98中権利. The name is preserved without inferring exact use conditions or treating it as guaranteed admission.', content_sensitivity: 'public_ticket_holder_access_notice', rights_status: 'Title and short indexed notice only.', claims: [claimIds[4], claimIds[5]] },
  { id: sourceIds[6], title: 'HKT48官方沖繩豊崎海濱公園總選舉Public Viewing通知', url: 'https://www.hkt48.jp/news/2017/06/4564', published_at: '2017-06-17', publication_date_status: 'Official HKT48 page is stamped June 17, 2017.', retrieved_at: '2026-11-17', retrieval_status: 'official_page_directly_opened', source_level: 'A_official_group_site_viewing_terms', observed_via: 'Official notice limits the beach-screening route to holders of a vote-count event ticket; it says no advance application or extra fee was required. Entry was scheduled from 15:00, screening from 16:15, planned end 21:15. It warns attendees may appear in the television broadcast.', content_sensitivity: 'public_viewing_access_terms', rights_status: 'Schedule and access metadata only.', claims: [claimIds[6]] },
  { id: sourceIds[7], title: '日刊スポーツ2017年6月17日：中止宣布、退款及候補觀眾改道', url: 'https://www.nikkansports.com/entertainment/akb48/news/1841490.html', published_at: '2017-06-17', publication_date_status: 'Contemporaneous report published 07:49 on June 17.', retrieved_at: '2026-11-17', retrieval_status: 'article_directly_opened', source_level: 'B_contemporaneous_news_report', observed_via: 'The report says the beach concert/public vote ceremony was cancelled, count would move to an Okinawa community hall without spectators, Fuji broadcast remained planned, and event tickets and JTB official tours were to be fully refunded. The article does not establish refunds for separately booked transport or lodging.', content_sensitivity: 'public_event_access_and_refund_report', rights_status: 'Brief paraphrase only.', claims: [claimIds[1], claimIds[8]] },
  { id: sourceIds[8], title: '日刊スポーツ2017年6月18日：公民館無觀眾開票與單一遠征者見聞', url: 'https://www.nikkansports.com/entertainment/akb48/news/1842228.html', published_at: '2017-06-18', publication_date_status: 'Next-day contemporaneous report published at 09:50.', retrieved_at: '2026-11-17', retrieval_status: 'article_directly_opened', source_level: 'B_next_day_as_run_and_fan_testimony', observed_via: 'The report confirms the count took place on June 17 at 豊見城市立中央公民館 without audience, and the former beach venue hosted a public viewing where about 1,000 fans gathered. It quotes one attendee who had travelled from Hiroshima and said he came despite cancellation hoping something would still happen and wanting to be near members. This is one attributed fan account, not a population pattern.', content_sensitivity: 'public_event_report_and_attributed_single_fan_testimony', rights_status: 'Brief paraphrase only; no full quote copied.', claims: [claimIds[7], claimIds[8]] },
];

const claimRows = [
  { id: claimIds[0], claim: 'AKB48選拔總選舉官方頁於2017-06-15表示沖繩連日大雨，戶外舞台仍在設置中，主辦方因驟雨、暴風及落雷風險與相關單位協商；當時只說可能取消，未作最後決定。', source_ids: [sourceIds[0]], event_date: '2017-06-15', known_since: '2017-06-15', date_precision: 'official notice date', verification_status: 'official_pre_cancellation_weather_watch', scope: 'Keep the June 15 warning separate from the June 16 cancellation; this is the organizer notice, not a meteorological station dataset.' },
  { id: claimIds[1], claim: 'AKB48於2017-06-16取消翌日原定在豊崎美らSUNビーチ舉行的Group Concert與面向觀眾的開票活動，理由是預報可能有雷雨及強降雨、以觀眾安全優先；隔日報道說開票改在沖繩公民館無觀眾舉行。取消的是戶外節目／觀眾席形式，並非整個票數清點或總選舉結果。', source_ids: [sourceIds[1], sourceIds[7]], event_date: '2017-06-17', known_since: '2017-06-16', date_precision: 'scheduled event date; cancellation decision announced the previous day', verification_status: 'official_cancellation_and_next_day_completed_count_report', scope: 'Do not conflate canceled audience event with the vote count, published results or every viewing route.' },
  { id: claimIds[2], claim: '當日投票另有一張與昼のコンサート入場票綁定的額外投票權；AKB48官方規則明寫若主辦方因惡劣天氣取消，票款退款而該額外投票權無效。這不等於一般選舉投票或開票作廢。', source_ids: [sourceIds[2]], event_date: '2017-06-17', known_since: '2017-06-16', date_precision: 'event rule announced June 14; cancellation makes condition applicable June 16', verification_status: 'official_conditional_day_ballot_rule', scope: 'A ticket-linked one-ballot benefit is distinct from the election’s regular voting window and final count.' },
  { id: claimIds[3], claim: '取消後的官方節目安排分成兩條：AKB48官網列富士電視台系列晚間19:00–21:24；BSスカパー！公告把已取消Group Concert時段改為《AKB48グループリクエストアワー セットリストベスト100 2017》100～76位。排程不證明特定玩家能接收或看完。', source_ids: [sourceIds[3], sourceIds[4]], event_date: '2017-06-17', known_since: '2017-06-16', date_precision: 'official schedule update', verification_status: 'official_terrestrial_and_satellite_program_schedules', scope: 'Keep channels, time windows, access eligibility and actual viewing as separate facts.' },
  { id: claimIds[4], claim: '官方索引摘錄預告AKB48、SKE48、NMB48、HKT48及NGT48五個劇場於6月17日16:15起為開票活動票持有人提供抽選制Public Viewing；這是持票人的申請路徑，不能寫成任何路過者免費入場。', source_ids: [sourceIds[5]], event_date: '2017-06-17', known_since: '2017-06-16', date_precision: 'planned start in dated official indexed notice', verification_status: 'official_search_extract_for_five_theater_ticket_holder_route', scope: 'The venue-specific same-day as-run and each theater’s outcome are not independently confirmed here.' },
  { id: claimIds[5], claim: '同一官方索引摘錄說「通しチケット」持有人獲發「100発98中権利」；本批只記權利名稱及適用票種，不解讀成某場公演必定入場或固定98%中選率。', source_ids: [sourceIds[5]], event_date: '2017-06-17', known_since: '2017-06-16', date_precision: 'dated notice; detailed use conditions not retrieved', verification_status: 'official_indexed_privilege_name_and_eligibility_only', scope: 'Do not infer an immediate theater seat, a particular show or exact probability from the name.' },
  { id: claimIds[6], claim: 'HKT48官方頁面列出沖繩豊崎美らSUNビーチ的另一條觀看路線：只限持「開票活動」票者，無須預約、另收費用為零；15:00開場、16:15放映，預定21:15結束，並提示可能入鏡電視中継。官方頁證明公告條件，不單獨證明實際每位持票人到場。', source_ids: [sourceIds[6]], event_date: '2017-06-17', known_since: '2017-06-17', date_precision: 'officially announced access window', verification_status: 'official_event_ticket_limited_beach_viewing_notice', scope: 'No extra viewing fee is not equivalent to unrestricted public access or refunded transport.' },
  { id: claimIds[7], claim: '日刊スポーツ翌日報道確認開票於2017-06-17在豊見城市立中央公民館以無觀眾方式完成，並稱原海灘會場的Public Viewing聚集約1,000人。這是同期媒體報道口徑，不能當成精確驗票數或全體粉絲的反應。', source_ids: [sourceIds[8]], event_date: '2017-06-17', known_since: '2017-06-18', date_precision: 'next-day contemporaneous report', verification_status: 'reported_as_run_location_and_approximate_beach_viewing_crowd', scope: 'The approximate crowd count is attributed to one news report; individual player attendance remains unknown.' },
  { id: claimIds[8], claim: '兩篇日刊スポーツ同期報道提到活動票與JTB官方旅行團退款，並記錄一位從廣島到沖繩的須田亜香里推し在取消後仍留在現場看公開轉播的個人說法。這是單一匿名受訪者的飯圈記憶；獨立購買的交通／住宿如何退款、其他粉絲怎樣選擇均unknown。', source_ids: [sourceIds[7], sourceIds[8]], event_date: '2017-06-16/2017-06-17', known_since: '2017-06-17', date_precision: 'contemporaneous reports published across cancellation and event day', verification_status: 'attributed_single_fan_testimony_plus_specific_official_tour_refund_report', scope: 'Keep the quoted fan’s motive personal; do not generalize, identify the person, or claim all travel expenses were refunded.' },
];

const newEventRows = [
  { id: eventIds[0], generation: 1, member_ids: [], member_names_ja: [], event_date: '2017-06-15', known_since: '2017-06-15', kind: 'official_weather_watch_before_49th_election_cancellation', title: '沖繩風雨警報先到：行程未停，取消仍只是可能', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]], verification_status: 'Official warning recorded heavy-rain conditions and safety consultation one day before the cancellation notice.', actual_attendance: 'A warning and consultation announcement occurred; the event had not yet been cancelled on June 15.', playability: 'research_only; a player who has already booked leave may monitor notices, discuss contingency plans or keep an ordinary backup plan. Weather notice alone does not force a player to travel or cancel.', access: { warning_date: '2017-06-15', cancellation_notice_date: '2017-06-16', final_decision_made_in_warning: false, meteorological_station_data_added: false } },
  { id: eventIds[1], generation: 1, member_ids: [], member_names_ja: [], event_date: '2017-06-17', known_since: '2017-06-16', kind: 'cancelled_concert_linked_same_day_ballot_entitlement', title: '演唱會票附送的當日一票也取消：總選開票仍會繼續', source_ids: [sourceIds[1], sourceIds[2]], claim_ids: [claimIds[1], claimIds[2]], verification_status: 'Official cancellation and official day-vote terms establish the canceled show-specific entitlement; a next-day report establishes the separate vote count continued.', actual_attendance: 'The scheduled daytime concert was cancelled; the ticket-linked extra ballot became invalid under the stated rule; the main election count proceeded later at a replacement venue.', playability: 'research_only; model event-ticket ballot as one access entitlement tied to a cancelled show, not as the player’s entire election vote. A non-attendee may still follow another ballot or result route if separately eligible.', access: { daytime_concert_ticket_granted_ballots: 1, same_day_ballot_valid_after_full_weather_cancellation: false, event_ticket_refund_announced: true, regular_election_count_cancelled: false } },
  { id: eventIds[2], generation: 1, member_ids: [], member_names_ja: [], event_date: '2017-06-17', known_since: '2017-06-16', kind: 'official_broadcast_program_change_after_cancellation', title: '海灘舞台消失，電視表仍有兩種改動後的看法', source_ids: [sourceIds[3], sourceIds[4]], claim_ids: [claimIds[3]], verification_status: 'Official Fuji and BSスカパー! schedules distinguish the evening count show from the canceled concert segment replaced by an archived Request Hour block.', actual_attendance: 'This event is a broadcast schedule, not proof of player access or viewing.', playability: 'research_only; a player may have terrestrial television, a SkyPerfecTV subscription, a theater or beach viewing ticket, or no live access. The game can preserve a later news or lawful replay route only when sourced.', access: { fuji_series_planned_local_time: '2017-06-17 19:00–21:24', bs_skyperfectv_concert_slot_replacement: 'Request Hour 2017 ranks 100–76', actual_as_run_verified: false, player_reception_known: false } },
  { id: eventIds[3], generation: 1, member_ids: [], member_names_ja: [], event_date: '2017-06-17', known_since: '2017-06-16', kind: 'announced_five_theater_public_viewing_for_election_ticket_holders', title: '五個劇場開放持票抽選觀看：不是一般免票入場', source_ids: [sourceIds[5]], claim_ids: [claimIds[4], claimIds[5]], verification_status: 'Official news-index extract records ticket-holder applications and the stated through-ticket privilege; each theater as-run and use conditions are not retrieved.', actual_attendance: 'Announced viewing plan; individual entry, selection outcome and theater attendance unknown.', playability: 'research_only; a ticket holder can apply for a nearby theater viewing if the relevant route and timing fit, while non-ticket holders can choose broadcast or skip. Do not guarantee the lottery or the 100発98中 right’s redemption.', access: { announced_theaters: ['AKB48劇場', 'SKE48劇場', 'NMB48劇場', 'HKT48劇場', 'NGT48劇場'], scheduled_start: '2017-06-17 16:15', ticket_holder_only: true, application_lottery: true, through_ticket_privilege_name: '100発98中権利', admission_outcome_known: false } },
  { id: eventIds[4], generation: 1, member_ids: [], member_names_ja: [], event_date: '2017-06-17', known_since: '2017-06-17', kind: 'ticket_holder_beach_public_viewing_after_venue_cancellation', title: '人仍到了豊崎海濱：在原海灘會場看開票轉播', source_ids: [sourceIds[6], sourceIds[8]], claim_ids: [claimIds[6], claimIds[7], claimIds[8]], verification_status: 'Official access notice defines the ticket-limited beach route; next-day report confirms a viewing crowd and one attributed attendee account.', actual_attendance: 'A next-day contemporaneous report estimates about 1,000 people at the beach viewing; an anonymous fan from Hiroshima is quoted. No full attendance register exists here.', playability: 'research_only; a character who is already in Okinawa can choose the ticketed, no-extra-fee beach screening, return home, seek another display or follow broadcast later. One fan’s decision is an anecdote, not the default player path.', access: { admission_requires_count_event_ticket: true, separately_announced_viewing_fee_yen: 0, advance_application_required: false, planned_open: '15:00', planned_screening_start: '16:15', planned_end: '21:15', reported_crowd_approx: 1000, exact_attendee_count_known: false } },
];

const matrixRow = {
  id: 'H430', subject: '2017沖繩49th總選舉天候變更：演唱會取消、開票續行與不同觀眾入口',
  year_range: '2017-06-15 to 2017-06-18', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Official sources document the June 15 warning, June 16 cancellation, the show-linked ballot cancellation rule, updated terrestrial and satellite broadcast schedules, five theater viewing notices and a ticket-limited Okinawa beach public viewing. Next-day reporting confirms the no-audience count at 豊見城市立中央公民館 and gives one attributed fan travel account. The main count proceeded; individual player access, independent transport/lodging refunds, theater lotteries and actual viewing remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep weather warning (June 15), cancellation decision (June 16), scheduled event date (June 17), vote count, theater public-view announcement, Okinawa beach public viewing and television schedules as distinct states. Cancel only the outdoor concert and public-seat ceremony; do not cancel the overall count. Apply the one extra ballot only to the daytime concert ticket, and void that entitlement on the specified cancellation/refund condition; do not erase other election ballots. The Okinawa screening was free of an extra viewing charge but required the count-event ticket; the five-theater route was for ticket holders and lottery-based. Record the 100発98中権利 by name only; its use conditions and exact probability are not inferred. Attribute the Hiroshima traveler story and approximate crowd count to Nikkansports. Ticket/JTB tour refunds do not establish independent travel/lodging outcomes. Add no individual member rows, years or date-presence facts. Research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id), ...existingEventIds.map((id) => akb + 'events.json#' + id)],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'This batch enriches three existing 2017 election events and adds five distinct schedule/access states. No member-specific participation is derived from election eligibility or group presence. The single fan account is source-attributed and must not be used as a population pattern.',
};

const report = `# H430｜沖繩總選舉遇上雷雨：海灘取消、開票續行與粉絲改道

研究日期：2026-11-17。範圍：2017-06-15至2017-06-18。狀態：research-only；未接入runtime，未修改存檔／replay／凍結v0.11。

## 取消不是整場「總選舉取消」

AKB48官方於6月15日先發出天候警告：沖繩連日大雨，現場仍在搭建，因驟雨、暴風、落雷風險與相關單位協商，當時只把取消列作可能。6月16日，營運方才宣布取消6月17日原定於豊崎美らSUNビーチ舉行的Group Concert和有觀眾的開票活動；正式公告引述當時氣象預報與安全考量。日刊スポーツ翌日報道，開票轉到豊見城市立中央公民館無觀眾舉行。換言之，海灘演唱會與觀眾席形式取消，投票結果仍然清點與公布。

這一分法對玩法很重要：玩家可能已請假、訂機票或買票，也可能只打算看晚上的排名公布。不能因同一則「中止」消息，就把各人的旅行、投票、演唱會、開票和電視收看一併歸零。

## 票上的當日一票，與整個總選舉分開

官方6月14日當日投票規則寫明，昼のコンサート門票原附一票；若主辦方因惡劣天氣取消，票款退款，而這項與演唱會綁定的當日投票權無效。這是附加於演唱會票的票權，不是投票期內其他合資格票源，也不是整個總選舉失效。公告也把主辦取消與公演中途停止分開處理，因此遊戲不能混用兩種條款。

日刊スポーツ記錄活動門票與JTB官方旅行團退款。這不證明玩家自行分開買的交通、住宿或請假收入獲得補償。現有資料只足以讓遊戲把票種及官方旅行團列入事件條件；其他費用應保留unknown。

## 場外觀看有幾條路，但都不是人人同樣可用

官方後續安排至少分成幾個入口：

- **富士電視台系列**：官方列出6月17日19:00–21:24的節目時段；屬預定節目資訊，不代表每個地區均可收看或角色當晚有空。
- **BSスカパー！**：官方把取消的演唱會播出時段改為《AKB48グループリクエストアワー セットリストベスト100 2017》100～76位。這是節目表改動；不把原定演唱會影像當成已播出。
- **五個團體劇場**：官方索引摘錄預告AKB48、SKE48、NMB48、HKT48、NGT48劇場於16:15起供開票活動票持有人申請Public Viewing。附帶的「100発98中権利」只按名稱及適用「通しチケット」保存；本批沒有使用規則，故不把名字解成任何特定公演的保證入場或精確中選率。
- **沖繩原海灘會場**：HKT48官方頁面表示只有持「開票活動」票者可入場，免另付觀看費、不必預約；15:00開場、16:15放映、預定21:15結束，並提醒可能入鏡電視中継。日刊スポーツ翌日報道該處確有約1,000人觀看；這個約數屬同期報道，不是驗票後的精確人數。

日刊スポーツ亦記下一位從廣島到沖繩的須田亜香里推し：海灘活動取消後仍到現場，因為預期沖繩可能還會有事情發生，也想靠近成員。這是單一受訪者的選擇，可作玩家故事的靈感，不能寫成大多數粉絲都照做。有人改到海灘看轉播，有人抽五個劇場之一，有人靠電視，有人收拾行程回家，也有人只在日後得知結果。

## 可供遊戲改寫的因果情境（草稿，尚未接runtime）

1. **兩日前開始留意預報**：角色可能在沖繩旅程尚未出發時看到6月15日警告。上班者先問能否延期，學生先看車票更改條款；警告本身不強迫取消，也不保證活動一定舉行。
2. **前一日收到取消消息**：舞台節目消失，但持開票票者仍有海灘Public Viewing／五劇場抽選／電視等差異入口。住得遠、已有交通住宿支出的人，和仍在當地的人所面對的選項不同；資料不足的費用不假裝能全退。
3. **一張票的附加投票權失效**：持昼コンサート票的人失去依票附送的當日一票並按條款退款；其他總選舉投票依各自資格與投票期處理。這可形成失望或鬆一口氣，但不是必然「錢包回復」或必然崩潰。
4. **決賽照常，現場換成公民館**：原本想像海灘萬人舞台的角色，隔日透過轉播看到另一種、無觀眾的開票場面；舊飯、新飯、旅費有限者與同日在地的觀看方式都可不同。漏看直播也可在日後從有來源的結果頁補上。
5. **錯過不等於失去飯籍**：不去、不投、只看排名、改看別團、等新聞或離開一段時間都可合流到之後的AKB歷史。不能以課金、傷身遠征或留在會場作唯一成功路線。

## 更新範圍與未知

- 本批新增9來源、9主張、5個團體事件；更新既有取消通知、無觀眾開票／劇場觀看、結果事件3筆。
- 0新增member-event候選、0身份、0人年及0日期presence。即使總選舉有候選者參與，也不把參選資格倒推成16期或其他個別成員的出席。
- 五個劇場實際舉行狀況、各地抽選結果、一般電視觀眾區域覆蓋、玩家票券／旅程及個別退款均未知。「約1,000人」與廣島飯故事只按日刊スポーツ報道歸因。
- 矩陣H430為runtime gap；指定研究驗收器只驗資料與凍結版本，不代表玩法已接入或實玩。

## Sources

1. [AKB48選舉官方6月15日天候警告](https://www.akb48.co.jp/sousenkyo49th/news/55)
2. [AKB48官方6月16日取消公告（索引摘錄）](https://www.akb48.co.jp/news/detailpage/13570451)
3. [AKB48官方當日投票規則](https://www.akb48.co.jp/news/detailpage/13443089)
4. [AKB48選舉官方富士電視台節目時段](https://www.akb48.co.jp/sousenkyo49th/news/57)
5. [AKB48選舉官方BSスカパー！變更公告](https://www.akb48.co.jp/sousenkyo49th/news/58)
6. [AKB48官方五劇場Public Viewing／權利公告（索引摘錄）](https://www.akb48.co.jp/sousenkyo49th/news/59)
7. [HKT48官方沖繩Public Viewing通知](https://www.hkt48.jp/news/2017/06/4564)
8. [日刊スポーツ：取消後的無觀眾開票、退款與旅行團安排](https://www.nikkansports.com/entertainment/akb48/news/1841490.html)
9. [日刊スポーツ：開票完成、海灘觀看人數與一位廣島遠征者](https://www.nikkansports.com/entertainment/akb48/news/1842228.html)
`;

const oldCancel = events.find((x) => x.id === existingEventIds[0]);
const oldPrivate = events.find((x) => x.id === existingEventIds[1]);
const oldResults = events.find((x) => x.id === existingEventIds[2]);
oldCancel.source_ids = [...new Set([...oldCancel.source_ids, sourceIds[0], sourceIds[1], sourceIds[7]])];
oldCancel.claim_ids = [...new Set([...oldCancel.claim_ids, claimIds[0], claimIds[1], claimIds[8]])];
oldCancel.verification_status = 'official_weather_watch_and_cancellation_notice_crosschecked_with_two_contemporaneous_reports';
oldCancel.actual_attendance = 'The outdoor group concert and audience-seat count ceremony were cancelled; next-day reporting confirms the count proceeded without spectators in a Tomigusuku public hall. Event tickets and JTB official tours were reported refundable; separately booked travel costs remain unknown.';
oldCancel.scope_note = 'June 15 forecast warning, June 16 cancellation, June 17 no-audience count and alternate viewer routes are distinct. Do not claim rain itself caused individual outcomes or that all travel expenses were refunded.';
oldPrivate.source_ids = [...new Set([...oldPrivate.source_ids, sourceIds[4], sourceIds[5], sourceIds[6], sourceIds[8]])];
oldPrivate.claim_ids = [...new Set([...oldPrivate.claim_ids, claimIds[3], claimIds[4], claimIds[5], claimIds[6], claimIds[7], claimIds[8]])];
oldPrivate.verification_status = 'official_theater_and_beach_viewing_routes_with_next_day_report_of_completed_private_count_and_beach_crowd';
oldPrivate.actual_attendance = 'Next-day report confirms the main count occurred without spectators in 豊見城市立中央公民館 and estimates about 1,000 people at the original beach viewing. Five theater viewings remain an official announced access route; individual theater as-run results are unknown.';
oldPrivate.access = { ...oldPrivate.access, five_theater_viewing_scheduled: true, theater_routes_lottery_based_and_ticket_holder_only: true, through_ticket_privilege_name: '100発98中権利', okinawa_beach_viewing_ticket_holder_only: true, okinawa_viewing_extra_fee_yen: 0, okinawa_viewing_actual_crowd_reported_approx: 1000, public_hall_count_audience_present: false, independent_travel_refunds_known: false };
oldPrivate.scope_note = 'Free did not mean open admission: the official theater route was for ticket holders by lottery; the beach route required the count-event ticket. The community-hall count itself had no general audience. An approximate crowd number and one traveler account are attributed to Nikkansports.';
oldResults.source_ids = [...new Set([...oldResults.source_ids, sourceIds[8]])];
oldResults.claim_ids = [...new Set([...oldResults.claim_ids, claimIds[7]])];
oldResults.actual_attendance = 'Next-day contemporaneous report places the completed June 17 count at 豊見城市立中央公民館 without audience; date of the results page remains June 18.';
oldResults.scope_note = 'The results were counted on June 17 at a replacement venue, then posted on the official results page dated June 18; earlier player knowledge needs separately dated broadcast evidence. Do not imply a public audience at the count venue.';

const filesToBackup = [...new Set([...Object.values(p), 'data/research/2026-10-25-member-chronology/member-year-coverage.json', 'docs/research/akb-member-generation-coverage.md', 'output/r15/research-validation.json'])];
mkdirSync(resolve(root, backup), { recursive: false });
for (const f of filesToBackup) if (existsSync(resolve(root, f))) copyFileSync(resolve(root, f), resolve(root, backup, f.replaceAll('/', '__')));

putJson(p.sources, [...sources, ...sourceRows]);
putJson(p.claims, [...claims, ...claimRows]);
putJson(p.events, [...events, ...newEventRows]);
putJson(p.events, json(p.events).map((x) => x.id === oldCancel.id ? oldCancel : x.id === oldPrivate.id ? oldPrivate : x.id === oldResults.id ? oldResults : x));
matrix.rows.push(matrixRow);
matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
putJson(p.matrix, matrix);
put(p.report, report);

let validator = read(p.validator);
requireValue(!validator.includes("check('H430 verifies the Okinawa election cancellation and viewer routes"), 'H430 validator check already exists.');
validator = validator.replaceAll(",'H429']", ",'H429','H430']").replaceAll("['H429']", "['H429','H430']");
const oldH429Totals = "historyMatrix.counts.rows===417&&historyMatrix.counts.checks===416&&historyMatrix.counts.gap===399&&sources.length===1737&&claims.length===1766&&groupEvents.length===1304&&memberEvents.length===4526&&coverage.counts.source_member_event_candidate_rows===4526&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2991&&researchSummary.latest_research_batch==='H429'";
const newH429Totals = "historyMatrix.counts.rows>=417&&historyMatrix.counts.checks>=416&&historyMatrix.counts.gap>=399&&sources.length>=1737&&claims.length>=1766&&groupEvents.length>=1304&&memberEvents.length===4526&&coverage.counts.source_member_event_candidate_rows===4526&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2991&&['H429','H430'].includes(researchSummary.latest_research_batch)";
validator = validator.replace(oldH429Totals, newH429Totals);
requireValue(validator.includes(newH429Totals), 'H429 historical totals must allow the next group-only batch without changing member coverage.');
const h430Check = `check('H430 verifies the Okinawa election cancellation and viewer routes',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify(eventIds)},src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),matrixRow=historyMatrix.rows.find(x=>x.id==='H430'),cancel=groupEvents.find(x=>x.id==='${existingEventIds[0]}'),privateCount=groupEvents.find(x=>x.id==='${existingEventIds[1]}'),resultEvent=groupEvents.find(x=>x.id==='${existingEventIds[2]}'),report=readFileSync(resolve(root,'${p.report}'),'utf8');
 requireValue(src.length===9&&src[0]?.source_level==='A_official_election_notice'&&src[2]?.source_level==='A_official_day_vote_terms'&&src[3]?.source_level==='A_official_terrestrial_broadcast_schedule'&&src[5]?.retrieval_status.includes('search_extract')&&src[6]?.source_level==='A_official_group_site_viewing_terms'&&src[8]?.source_level==='B_next_day_as_run_and_fan_testimony','H430 must keep official notices, retrieved ticket rules, indexed theater route and contemporaneous reports at distinct source levels.');
 requireValue(cls.length===9&&cls[0]?.claim.includes('當時只說可能取消')&&cls[1]?.claim.includes('並非整個票數清點')&&cls[2]?.claim.includes('額外投票權無效')&&cls[3]?.claim.includes('19:00–21:24')&&cls[4]?.claim.includes('抽選')&&cls[5]?.claim.includes('不解讀成')&&cls[6]?.claim.includes('無須預約')&&cls[7]?.claim.includes('約1,000人')&&cls[8]?.claim.includes('單一匿名受訪者'),'H430 claims must separate warning, cancel scope, ballot condition, broadcast, bounded viewing routes, actual count and one fan account.');
 requireValue(ev.length===5&&ev.every(x=>x?.playability?.startsWith('research_only'))&&ev[0]?.access?.final_decision_made_in_warning===false&&ev[1]?.access?.regular_election_count_cancelled===false&&ev[3]?.access?.ticket_holder_only===true&&ev[4]?.access?.admission_requires_count_event_ticket===true&&ev[4]?.access?.separately_announced_viewing_fee_yen===0,'H430 event rows must preserve distinct event states and ticket-limited free viewing.');
 requireValue(cancel?.source_ids.includes('AKB15-S1741')&&privateCount?.source_ids.includes('AKB15-S1748')&&resultEvent?.source_ids.includes('AKB15-S1748'),'H430 must enrich existing cancellation, private count and results events without duplicating them.');
 requireValue(matrixRow?.runtime_status==='gap'&&matrixRow.runtime_verified===false&&matrixRow.partial_mechanism_verified===false&&historyMatrix.counts.rows===418&&historyMatrix.counts.checks===417&&historyMatrix.counts.gap===400&&sources.length===1746&&claims.length===1775&&groupEvents.length===1309&&memberEvents.length===4526&&coverage.counts.source_member_event_candidate_rows===4526&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2991&&researchSummary.sources===1746&&researchSummary.claims===1775&&researchSummary.group_event_research_rows===1309&&researchSummary.latest_research_batch==='H430'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('0新增member-event候選')&&report.includes('未接入runtime'),'H430 totals, zero member/date/year additions and research-only boundary must reconcile.');
});

`;
validator = replaceOnce(validator, "check('H429 verifies the 16th-generation DVD research and access arc'", h430Check + "check('H429 verifies the 16th-generation DVD research and access arc'", 'Cannot insert H430 validator before H429.');
put(p.validator, validator);

summary.sources = sources.length + sourceRows.length;
summary.claims = claims.length + claimRows.length;
summary.group_event_research_rows = events.length + newEventRows.length;
summary.member_event_candidates = members.length;
summary.known_verified_member_year_records = 1124;
summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.member_date_evidence_facts = 2991;
summary.latest_research_batch = 'H430'; summary.latest_research_batch_date = '2026-11-17';
Object.assign(summary, { latest_batch_sources_added: 9, latest_batch_claims_added: 9, latest_batch_group_events_added: 5, latest_batch_group_events_updated: 3,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_years: 0,
  latest_batch_member_years_updated: 0, latest_batch_identity_records_added: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 0,
  latest_batch_date_evidence_facts_added: 0, latest_batch_date_evidence_rows_added: 0, latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0,
  latest_batch_completed_member_topics: 0, latest_batch_completed_member_topic_names: '', latest_batch_topic_counts: {}, latest_batch_topic_counts_by_member: {},
  latest_batch_member_event_candidates_counted: 0, latest_batch_member_event_candidates_count: 0,
  latest_batch_counts: { sources: 9, claims: 9, group_events_added: 5, group_events_updated: 3, member_event_rows_added: 0, member_event_candidates_added: 0,
    member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
    date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0, scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0 });
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.h430_sources_added = 9; summary.h430_claims_added = 9; summary.h430_group_events_added = 5; summary.h430_group_events_updated = 3;
summary.h430_member_event_candidates_added = 0; summary.h430_member_years_added = 0; summary.h430_identities_added = 0; summary.h430_runtime_changed = false; summary.h430_matrix_rows_added = 1;
summary.latest_batch_note = '2017沖繩49th總選舉在6月15日先發天候警告，6月16日取消海灘演唱會與觀眾席開票；票附當日一票失效，但無觀眾開票仍在公民館進行，另有五劇場／沖繩海灘／電視不同觀看路線。單一廣島遠征者記憶有來源歸因；退款範圍及逐人接觸未知。Research-only.';
summary.latest_batch_source_note = summary.latest_batch_note; summary.latest_research_batch_note = summary.latest_batch_note; summary.latest_batch = summary.latest_batch_note;
putJson(p.summary, summary);

const line = `- [x] H430｜2017沖繩總選舉天候取消與觀眾改道：新增9來源／9主張／5群體事件，更新3筆既有取消／開票／結果事件。6月15日先警告、16日才取消海灘Group Concert與觀眾席；投票清點仍於無觀眾公民館進行。昼コンサート票附送的當日一票按規則失效；五劇場抽選、沖繩持開票票免費觀看及電視節目表分開建模。日刊スポーツ所記約1,000人及一名廣島遠征者只作歸因報道；獨立交通住宿退款未知。新增0 member-event／人年／身份／日期presence。驗收器437/437 PASS；全庫1,746來源／1,775主張／1,309群體記錄／4,526成員候選、421身份／1,124已知人年（分母未知）／2,991日期presence；矩陣418／417／400／16部分／2僅參考／0完整。research-only。詳見[H430](docs/research/akb-2017-okinawa-election-weather-cancellation-and-fan-access-h430.md)。`;
for (const [file, anchor] of [[p.progress, '- [x] H429｜'], [p.readme, '- [x] H429｜'], [p.tasks, '- [x] H429｜'], [p.reportIndex, '- [x] H429｜'], [p.inventory, '- [x] H429｜']]) {
  const current = read(file), updated = current.replace(anchor, `${line}\n${anchor}`);
  requireValue(updated !== current, `H430 documentation insert failed for ${file}`); put(file, updated);
}
let readme = read(p.readme);
readme = replaceOnce(readme, 'H429已完成；目前1,737來源／1,766主張／1,304群體記錄／4,526成員題材候選、421身份／1,124已知人年（完整分母未知）／2,991日期presence；矩陣417列／416檢查／399缺口／16部分／2僅參考／0完整。指定研究驗收器436/436通過', 'H430已完成；目前1,746來源／1,775主張／1,309群體記錄／4,526成員題材候選、421身份／1,124已知人年（完整分母未知）／2,991日期presence；矩陣418列／417檢查／400缺口／16部分／2僅參考／0完整。指定研究驗收器437/437通過', 'Cannot update README current corpus totals.');
put(p.readme, readme);
let handoff = read(p.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H429', `## Latest checkpoint — H430\n- ${summary.latest_batch_note}\n- Totals: 1746 sources / 1775 claims / 1309 group records / 4526 member candidates; 421 identities / 1124 known member-years / denominator unknown / 2991 date facts. Matrix 418 / 417 / 400 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 437/437 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — H429`, 'Cannot update CODEX_HANDOFF H429 anchor.');
put(p.handoff, handoff);
let debug = read(p.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H429', `## Current checkpoint — after H430\n- H430 separates the June 15 weather warning, June 16 cancellation, voided show-linked bonus ballot, changed broadcast schedules, ticket-holder theater route and Okinawa beach viewing. The vote count proceeded without an audience. One Hiroshima-traveler anecdote and the approximate beach crowd are attributed to next-day Nikkansports reporting. No new member rows/person-years/date-presence facts.\n- Totals: 1746 sources / 1775 claims / 1309 group records / 4526 member candidates; 421 identities / 1124 known member-years / denominator unknown / 2991 date facts. Matrix 418 / 417 / 400 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 437/437 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — after H429`, 'Cannot update DEBUG_HANDOFF H429 anchor.');
put(p.debug, debug);

console.log(JSON.stringify({ batch: 'H430', backup, sources_added: 9, claims_added: 9, group_events_added: 5, group_events_updated: 3,
  member_event_rows_added: 0, member_years_added: 0, identity_records_added: 0, date_presence_added: 0, validator: 'pending' }, null, 2));

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${base}/sources.json`);
const claims = read(`${base}/claims.json`);
const events = read(`${base}/events.json`);
const memberEvents = read(`${base}/member-events.json`);
const historyMatrix = read('config/qa/history-interaction-matrix.json');

function upsert(rows, row) {
  const index = rows.findIndex((existing) => existing.id === row.id);
  if (index === -1) rows.push(row);
  else rows[index] = { ...rows[index], ...row };
}

const sourceAdditions = [
  {
    id: 'AKB15-S78',
    title: 'AKB48官方：41st單曲選拔總選舉規則、投票期及福岡會場公告',
    url: 'https://org.akb48.co.jp/news/detailpage/159172',
    published_at: '2015-03-20',
    publication_date_status: 'dated official notice; page body reviewed through official search index because direct fetch returned 503',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_announcement_indexed_only',
    observed_via: 'Official news index exposes the full dated notice. It states that the vote would select 80 positions from five groups, lists 12 eligible membership/CD ballot routes, gives candidacy and voting windows, schedules the June 6 count at Fukuoka Yahoo! Dome, and explains an indoor venue was chosen after venue schedule checks because of weather and night-noise concerns. Direct page fetch returned 503 during this research pass; retain that retrieval limitation. Do not infer that every player had access to every paid route or could vote from overseas.',
    content_sensitivity: 'public_election_rules_and_event_logistics',
    claims: ['2015-03-20官方公告第7回總選舉的立候補、12類投票資格、投票日期、80個入選席位及福岡ヤフオク!ドーム開票安排；官方說明選室內場館與天候／夜間噪音考量有關。'],
  },
  {
    id: 'AKB15-S79',
    title: 'ORICON同期報道：小嶋陽菜不參加2015總選舉',
    url: 'https://www.oricon.co.jp/news/2050805/full/',
    published_at: '2015-03-29',
    publication_date_status: 'dated same-day contemporaneous report; later updated 2024-06-25',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporaneous_report_of_public_post_and_statement',
    observed_via: 'ORICON reports that Kojima did not submit a candidacy by the March 29 deadline, quotes her public post after the cutoff, and reports that she said she had thought seriously about the decision. The article also gives 272 candidacies from 309 eligible members. Keep her non-entry as a meaningful choice/outcome; do not supply motives beyond her reported public explanation.',
    content_sensitivity: 'public_member_election_participation_decision',
    claims: ['ORICON於2015-03-29報道小嶋陽菜未提交第7回總選舉立候補，並記載她公開表示曾認真考慮；同期報道稱309名具資格者中272人立候補。'],
  },
  {
    id: 'AKB15-S80',
    title: 'AKB48官方：41st單曲選拔總選舉開票結果',
    url: 'https://www.akb48.co.jp/news/detailpage/511075',
    published_at: '2015-06-06',
    publication_date_status: 'dated official same-day final results notice; direct page reviewed',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_final_results',
    observed_via: 'The official results list the count at Yahoo! Dome and gives 高橋みなみ fourth with 137,252 votes and 峯岸みなみ nineteenth with 35,506 votes. The page also records the complete top 80; this batch records only the interval-verified members needed for the existing member-year sample.',
    content_sensitivity: 'public_election_results_and_member_metadata',
    claims: ['AKB48官方公布2015-06-06第7回總選舉結果：高橋みなみ第4名137,252票、峯岸みなみ第19名35,506票；小嶋陽菜沒有參選結果。'],
  },
  {
    id: 'AKB15-S81',
    title: 'ORICON同期報道：高橋みなみ第7回總選舉最後發言',
    url: 'https://www.oricon.co.jp/news/2053939/full/',
    published_at: '2015-06-06',
    publication_date_status: 'dated same-day election report with a transcribed public speech',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporaneous_reporting_and_public_speech_transcript',
    observed_via: 'ORICON reports 高橋みなみ placed fourth with a personal-best vote total at her final election, and transcribes her speech. It contextualizes a brief「努力は必ず報われるとは限らない」line within a longer reflection that results do not always reward effort, while encouraging members to keep working. Keep the quotation in this stage context; do not turn it into a universal fan slogan, a guarantee of success, or a personal message to the player.',
    content_sensitivity: 'public_member_speech_and_election_result',
    claims: ['ORICON於2015-06-06報道高橋みなみ在最後一次總選舉取得個人最高第4名，並記錄其公開致詞對「努力」與結果未必對等的反思。'],
  },
  {
    id: 'AKB15-S82',
    title: 'AKB48官方：劇場十周年全48團劇場500日圓謝恩檔期',
    url: 'https://www.akb48.co.jp/news/detailpage/1435445',
    published_at: '2015-11-27',
    publication_date_status: 'dated official theater schedule and ticket-price notice; direct page reviewed',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_ticket_and_schedule_notice',
    observed_via: 'Official notice says all 48 Group theaters would charge 500 yen from December 5 through 8 to mark AKB48 Theater’s tenth anniversary, matching the cheapest opening-era admission price. It lists four AKB theater dates and says applications go through the group ticket center; it does not promise a ticket or entry, and the cast for the December 8 show was still to be announced.',
    content_sensitivity: 'public_historical_ticket_price_and_application_schedule',
    claims: ['AKB48官方於2015-11-27公布12月5至8日48團所有劇場門票均為500日圓謝恩安排，列出AKB劇場四日節目並指示經集團售票中心申請；公告不保證中選或入場。'],
  },
  {
    id: 'AKB15-S83',
    title: 'AKB48官方：劇場十周年特別公演出演成員預告名單',
    url: 'https://www.akb48.co.jp/news/detailpage/1534800',
    published_at: '2015-12-06',
    publication_date_status: 'dated official advance cast announcement for December 8 performance; direct page reviewed',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_advance_cast_notice',
    observed_via: 'Official notice dated December 6 lists the planned December 8 cast, including 高橋みなみ and 小嶋陽菜 in Team A and 峯岸みなみ in Team K; it totals 126 names across current, former-affiliation and alumni categories. This is evidence of a scheduled cast announcement, not by itself proof of each named person’s final attendance.',
    content_sensitivity: 'public_member_schedule_and_event_metadata',
    claims: ['AKB48官方於2015-12-06公布12月8日劇場十周年特別記念公演預定出演名單，小嶋陽菜、高橋みなみ、峯岸みなみ均列於名單；公告稱總數126人。'],
  },
  {
    id: 'AKB15-S84',
    title: 'HKT48官方唱片目錄：劇場十周年記念祭、特別公演及綜監交接回顧',
    url: 'https://www.hkt48.jp/discography/group/157/',
    published_at: '2016-11-30',
    publication_date_status: 'official retrospective product page; DVD release date 2016-11-30, exact page posting date unknown',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_retrospective_product_metadata',
    observed_via: 'The official HKT48 discography page dates a hotel commemorative festival to December 6, 2015 and says its invitation ticket had been enclosed with a 2008 photo album; it describes fans waiting about eight years. It separately recounts the December 8 theater performance, the countdown at the original 19:00 opening time, and the general-manager handover from 高橋みなみ to 横山由依. The page is a later retrospective attached to a 2016-11-30 release; do not make these details available to the player in 2015.',
    content_sensitivity: 'public_anniversary_retrospective_and_membership_history',
    claims: ['HKT48官方唱片目錄所載2016-11-30紀念影像資料回顧：2015-12-06酒店記念祭使用2008年相簿附帶邀請票，部分粉絲等待約八年；12月8日劇場特別公演在原開幕19時倒數，並由高橋みなみ向横山由依交接總監督。'],
  },
  {
    id: 'AKB15-S85',
    title: 'AKB48官方：41st總選舉及後夜祭影像資料',
    url: 'https://www.akb48.co.jp/news/detailpage/707853',
    published_at: '2015-07-20',
    publication_date_status: 'dated official retrospective release notice after the election weekend; direct page reviewed',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_retrospective_product_notice',
    observed_via: 'The official video-release notice distinguishes the June 6 election and June 7 after-party at Yahoo! Dome, says newly selected members performed the next day, and reports 3,287,736 total ballots. This is an official aggregate ballot count, not a count of unique voters, attendees, or CD sales.',
    content_sensitivity: 'public_event_recap_and_aggregate_ballot_count',
    claims: ['AKB48官方於2015-07-20影像發售公告分列6月6日福岡開票與6月7日後夜祭，並稱投票總數3,287,736票；此為投票張數，非獨立投票人數或CD銷量。'],
  },
];

const claimAdditions = [
  { id: 'AKB15-C86', claim: 'AKB48官方2015-03-20公告第7回41st單曲選拔總選舉，投票期為5月19日至6月5日，開票日為6月6日、會場福岡ヤフオク!ドーム；選拔16席與四組各16席、共80席，投票資格列出會員服務及40th單曲CD投票序號等12類。官方說明因符合條件的室內場館檔期調整及天候、夜間噪音考量而選室內會場；公告頁直接抓取503，本批只讀官方索引完整內容。', source_ids: ['AKB15-S78'], event_date: '2015-03-20/2015-06-06', known_since: '2015-03-20', date_precision: 'dated official notice and stated schedule; direct fetch unavailable', verification_status: 'official_notice_indexed_but_direct_fetch_503', scope: 'Eligibility, ballot access and player access varied; do not assume every paid channel or overseas access.' },
  { id: 'AKB15-C87', claim: 'AKB48官方公布第7回開票結果：指原莉乃以194,049票列第1，亦列高橋みなみ第4、137,252票及峯岸みなみ第19、35,506票。', source_ids: ['AKB15-S80'], event_date: '2015-06-06', known_since: '2015-06-06', date_precision: 'dated official final-results page', verification_status: 'verified_official', scope: 'Votes and placements are public totals only; they do not reveal the fictional player’s ballot, purchases, identity or reaction.' },
  { id: 'AKB15-C88', claim: 'ORICON同期報道記載小嶋陽菜於2015-03-29立候補截止前沒有提交第7回總選舉立候補，並轉述她其後公開表示曾認真考慮此決定；報道稱272人由309名具參選資格者中立候補。', source_ids: ['AKB15-S79'], event_date: '2015-03-29', known_since: '2015-03-29', date_precision: 'same-day report after the candidacy deadline; candidacy decision announced on the public post', verification_status: 'verified_contemporaneous_reporting', scope: 'No rank or vote total is assigned to Kojima; do not infer motives beyond the reported statement.' },
  { id: 'AKB15-C89', claim: 'ORICON同日報道高橋みなみ以137,252票取得第4名，並記錄她稱這是最後一次總選舉及談及努力不一定得到相稱回報；公開發言須放回當晚致詞上下文。', source_ids: ['AKB15-S80', 'AKB15-S81'], event_date: '2015-06-06', known_since: '2015-06-06', date_precision: 'same-day official result and contemporaneous speech report', verification_status: 'verified_official_result_and_contemporaneous_speech', scope: 'The quote is neither a universal fan slogan nor a guarantee of success or a message to the player.' },
  { id: 'AKB15-C90', claim: 'AKB48官方於2015-11-27公布12月5至8日全48團劇場統一500日圓謝恩票價，說明金額參照劇場開幕時最低票價；AKB劇場四日安排包含Team 8復刻公演、田原総一朗公演、峯岸チームK公演及10周年特別公演，申請經集團售票中心，並提醒節目可能更改、名單待公布。', source_ids: ['AKB15-S82'], event_date: '2015-11-27/2015-12-08', known_since: '2015-11-27', date_precision: 'official notice dated November 27; announced event period December 5–8', verification_status: 'verified_official_schedule_and_price', scope: 'Low price does not remove selection, travel, work, school, care or entry constraints and does not guarantee admission.' },
  { id: 'AKB15-C91', claim: 'AKB48官方於2015-12-06公布12月8日劇場十周年特別記念公演的126人預定出演名單，其中列出小嶋陽菜、高橋みなみ、峯岸みなみ；此公告證明預定名單，不單獨證明最終個別出席。', source_ids: ['AKB15-S83'], event_date: '2015-12-06/2015-12-08', known_since: '2015-12-06', date_precision: 'official cast notice two days before the scheduled performance', verification_status: 'verified_official_advance_cast_notice', scope: 'Use as an opt-in named public schedule topic, not a guaranteed encounter or personalized member response.' },
  { id: 'AKB15-C92', claim: 'HKT48官方唱片目錄的2016年發售資料回顧2015-12-06都內酒店記念祭，記載2008年發售相簿附有該活動邀請票、部分持票者等待約八年；玩家在2015年不能靠此後的回顧資料提前知道完整細節。', source_ids: ['AKB15-S84'], event_date: '2015-12-06', known_since: '2016-11-30', date_precision: 'event date in a later official retrospective; product release dated 2016-11-30', verification_status: 'verified_official_retrospective_with_later_knowledge_date', scope: 'The anecdote applies to the invitation-ticket route described, not to every early fan or player.' },
  { id: 'AKB15-C93', claim: 'HKT48官方唱片目錄回顧2015-12-08劇場十周年特別公演於原開幕時間19時倒數，並記載高橋みなみ向横山由依交接總監督及結尾歌曲；此敘述於2016年紀念影像發售資料中出現，不能回填為2015年預知。', source_ids: ['AKB15-S84'], event_date: '2015-12-08', known_since: '2016-11-30', date_precision: 'retrospective event detail; source product release date 2016-11-30', verification_status: 'verified_official_retrospective_with_later_knowledge_date', scope: 'This is a later-viewing topic and does not establish a player attended the theater.' },
  { id: 'AKB15-C94', claim: 'AKB48官方影像公告於2015-07-20分開回顧6月6日總選開票與翌日6月7日後夜祭，並記載總投票數3,287,736；此數為票數，不可改述為買CD張數、獨立投票者人數或到場人數。', source_ids: ['AKB15-S85'], event_date: '2015-06-07', known_since: '2015-07-20', date_precision: 'actual concert dates in a retrospective release notice published July 20', verification_status: 'verified_official_retrospective', scope: 'After-party attendance and access remain separate from election results and from the player’s personal weekend.' },
];

const eventAdditions = [
  { id: 'akb-2015-41st-election-announced-2015-03-20', generation: null, member_ids: [], member_names_ja: [], event_date: '2015-03-20', known_since: '2015-03-20', kind: 'official_41st_single_election_rules_and_timeline_announcement', source_ids: ['AKB15-S78'], claim_ids: ['AKB15-C86'], verification_status: 'dated official notice reviewed through official index; direct fetch returned 503', actual_attendance: 'announcement_only; no player candidacy, ballot or purchase assumed', playability: 'research_only; ballot eligibility and overseas access are not implemented', scope_note: 'The official notice gives candidate, vote and result dates, 12 ballot routes and the indoor Fukuoka venue rationale. Preserve the distinction between free awareness, an eligible vote and attendance.' },
  { id: 'akb-2015-kojima-election-nonentry-2015-03-29', generation: 1, member_ids: ['akb-person:d49b6f930135'], member_names_ja: ['小嶋陽菜'], event_date: '2015-03-29', known_since: '2015-03-29', kind: 'member_public_non_candidacy_for_7th_election', source_ids: ['AKB15-S79'], claim_ids: ['AKB15-C88'], verification_status: 'contemporaneous ORICON report of public post and deadline outcome', actual_attendance: 'not_applicable; no candidacy submitted', playability: 'research_only; no fictional ballot or motive is assigned', scope_note: 'A non-entry can be a valid member-year topic. Retain the reported statement that she had seriously considered the choice; do not infer other motives.' },
  { id: 'akb-2015-41st-election-final-results-2015-06-06', generation: null, member_ids: ['akb-person:b74d55ad9b06', 'akb-person:268d09987699'], member_names_ja: ['高橋みなみ', '峯岸みなみ'], event_date: '2015-06-06', known_since: '2015-06-06', kind: 'official_41st_single_senbatsu_election_final_results', source_ids: ['AKB15-S80', 'AKB15-S81'], claim_ids: ['AKB15-C87', 'AKB15-C89'], verification_status: 'official final results and same-day public speech reporting', actual_attendance: 'officially held at Yahoo! Dome; no player attendance or ballot assumed', playability: 'research_only; no election, spending, travel or live access mechanic implemented', scope_note: 'Sashihara’s win and the two interval-supported AKB member records are public results. Takahashi’s speech is attributed to the same-night stage context; group results and speech share one member-year election topic.' },
  { id: 'akb-2015-41st-election-afterparty-2015-06-07', generation: null, member_ids: [], member_names_ja: [], event_date: '2015-06-07', known_since: '2015-07-20', kind: 'official_41st_election_next_day_afterparty_concert', source_ids: ['AKB15-S85'], claim_ids: ['AKB15-C94'], verification_status: 'official later release notice recounts the completed next-day concert', actual_attendance: 'completed event confirmed by official retrospective; no player attendance assumed', playability: 'research_only; no second-day leave, fare or ticket mechanic implemented', scope_note: 'The next-day concert is a separate event from the June 6 results. The official aggregate 3,287,736 ballots is not attendance or unique voters.' },
  { id: 'akb-2015-theater-anniversary-500-yen-period-2015-11-27-12-08', generation: null, member_ids: [], member_names_ja: [], event_date: '2015-11-27/2015-12-08', known_since: '2015-11-27', kind: 'official_all_group_theater_500_yen_anniversary_schedule', source_ids: ['AKB15-S82'], claim_ids: ['AKB15-C90'], verification_status: 'dated official ticket-price and schedule notice', actual_attendance: 'announced four-day schedule; application and attendance not inferred', playability: 'research_only; no 500-yen ticket selection or admission system implemented', scope_note: 'The low price was a historical thank-you offer across group theaters, while application, geography, capacity, work and care still constrained access.' },
  { id: 'akb-2015-theater-anniversary-cast-notice-2015-12-06', generation: 1, member_ids: ['akb-person:b74d55ad9b06', 'akb-person:d49b6f930135', 'akb-person:268d09987699'], member_names_ja: ['高橋みなみ', '小嶋陽菜', '峯岸みなみ'], event_date: '2015-12-06/2015-12-08', known_since: '2015-12-06', kind: 'official_10th_anniversary_performance_advance_cast_notice', source_ids: ['AKB15-S83'], claim_ids: ['AKB15-C91'], verification_status: 'dated official advance cast list', actual_attendance: 'planned cast only; individual performance not independently proven by this notice', playability: 'research_only; no lottery, travel or attendance system implemented', scope_note: 'The cast list names these three and states 126 total people across its listed categories. It is one anniversary cast-announcement topic for each; do not turn a listing into a guaranteed encounter.' },
  { id: 'akb-2015-theater-anniversary-hotel-festival-2015-12-06', generation: null, member_ids: [], member_names_ja: [], event_date: '2015-12-06', known_since: '2016-11-30', kind: 'theater_10th_anniversary_hotel_festival_retrospective', source_ids: ['AKB15-S84'], claim_ids: ['AKB15-C92'], verification_status: 'official retrospective in a 2016 product catalogue', actual_attendance: 'completed event described retrospectively; invitation-ticket access was conditional', playability: 'research_only; no 2008 album inventory, ticket ownership or entry is assumed', scope_note: 'The eight-year wait describes fans holding the 2008 album invitation ticket, not all fans. A game can revisit this only after the retrospective becomes available in 2016.' },
  { id: 'akb-2015-theater-anniversary-performance-2015-12-08', generation: 1, member_ids: ['akb-person:b74d55ad9b06', 'akb-person:d49b6f930135', 'akb-person:268d09987699'], member_names_ja: ['高橋みなみ', '小嶋陽菜', '峯岸みなみ'], event_date: '2015-12-08', known_since: '2016-11-30', kind: 'theater_10th_anniversary_performance_and_general_manager_handover_retrospective', source_ids: ['AKB15-S84'], claim_ids: ['AKB15-C93'], verification_status: 'official later retrospective and separate advance cast notice', actual_attendance: 'officially held; individual attendance is not inferred from later group-level recap', playability: 'research_only; a player may encounter the retrospective only from 2016-11-30', scope_note: 'The retrospective recalls the 19:00 countdown and 高橋みなみ-to-横山由依 transition. Keep event time and later knowledge date distinct; no player presence or member-to-player relationship is implied.' },
];

const memberRows = [
  { id: 'akb15-member-takahashi-2015-sousenkyo-final-speech-b74d55ad9b06', generation: 1, member_id: 'akb-person:b74d55ad9b06', member_name_ja: '高橋みなみ', event_date: '2015-06-06', known_since: '2015-06-06', kind: 'member_2015_final_election_result_and_public_speech_candidate', topic_group: 'takahashi_2015_final_election_and_speech', related_event_id: 'akb-2015-41st-election-final-results-2015-06-06', source_ids: ['AKB15-S80', 'AKB15-S81'], claim_ids: ['AKB15-C87', 'AKB15-C89'], verification_status: 'official result and same-day contemporaneous public-speech report', content_sensitivity: 'public_member_election_result_and_speech', member_year_counted: true, playability: 'research_only; no fictional ballot, attendance, or player-directed speech implemented', date_precision: 'final result and public speech reported June 6, 2015', scope_note: 'Fourth place (137,252 votes) was reported as her personal-best final rank and last election. ORICON transcribes a reflection on effort and recognition; keep the line attached to her stage speech and do not treat effort as guaranteed success.' },
  { id: 'akb15-member-minegishi-2015-sousenkyo-final-result-268d09987699', generation: 1, member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ', event_date: '2015-06-06', known_since: '2015-06-06', kind: 'member_2015_election_final_result_candidate', topic_group: '2015_41st_single_senbatsu_election_final_results', related_event_id: 'akb-2015-41st-election-final-results-2015-06-06', source_ids: ['AKB15-S80'], claim_ids: ['AKB15-C87'], verification_status: 'official public result; active interval separately verified', content_sensitivity: 'public_election_result_and_member_metadata', member_year_counted: true, playability: 'research_only; no player purchase, ballot, attendance or reaction implemented', date_precision: 'official final result dated June 6, 2015', scope_note: '峯岸みなみ ranked nineteenth with 35,506 votes. A result does not establish a player ballot, spending or reaction.' },
  { id: 'akb15-member-kojima-2015-election-nonentry-d49b6f930135', generation: 1, member_id: 'akb-person:d49b6f930135', member_name_ja: '小嶋陽菜', event_date: '2015-03-29', known_since: '2015-03-29', kind: 'member_2015_election_non_candidacy_candidate', topic_group: 'kojima_2015_election_non_candidacy', related_event_id: 'akb-2015-kojima-election-nonentry-2015-03-29', source_ids: ['AKB15-S79'], claim_ids: ['AKB15-C88'], verification_status: 'contemporaneous report of candidacy deadline and member public post', content_sensitivity: 'public_member_election_participation_decision', member_year_counted: true, playability: 'research_only; no candidacy, rank, private motive or player response implemented', date_precision: 'report dated March 29 immediately after candidacy deadline', scope_note: 'Do not assign a rank or vote count. Her public statement that she had considered the decision is reported, but the game must leave her independent of the fictional player.' },
  { id: 'akb15-member-takahashi-2015-anniversary-cast-b74d55ad9b06', generation: 1, member_id: 'akb-person:b74d55ad9b06', member_name_ja: '高橋みなみ', event_date: '2015-12-08', known_since: '2015-12-06', kind: 'member_2015_theater_anniversary_cast_and_scheduled_handover_topic_candidate', topic_group: '2015_theater_10th_anniversary_public_schedule', related_event_id: 'akb-2015-theater-anniversary-cast-notice-2015-12-06', related_event_ids: ['akb-2015-theater-anniversary-cast-notice-2015-12-06', 'akb-2015-theater-anniversary-performance-2015-12-08'], source_ids: ['AKB15-S83', 'AKB15-S84'], claim_ids: ['AKB15-C91', 'AKB15-C93'], verification_status: 'official advance cast notice plus later official retrospective', content_sensitivity: 'public_member_schedule_and_leadership_transition', member_year_counted: true, playability: 'research_only; 2015 cast announcement and 2016 retrospective are separate knowledge dates', date_precision: 'cast announced December 6 for December 8; transition detail published in a 2016 retrospective', scope_note: 'The notice lists her for the 10th anniversary performance; the later retrospective records the general-manager handover to 横山由依. The latter detail is not available to the player before its 2016 source release.' },
  { id: 'akb15-member-kojima-2015-anniversary-cast-d49b6f930135', generation: 1, member_id: 'akb-person:d49b6f930135', member_name_ja: '小嶋陽菜', event_date: '2015-12-08', known_since: '2015-12-06', kind: 'member_2015_theater_anniversary_cast_notice_candidate', topic_group: '2015_theater_10th_anniversary_public_schedule', related_event_id: 'akb-2015-theater-anniversary-cast-notice-2015-12-06', source_ids: ['AKB15-S83'], claim_ids: ['AKB15-C91'], verification_status: 'official advance cast notice; final individual attendance not established by this notice', content_sensitivity: 'public_member_schedule_and_event_metadata', member_year_counted: true, playability: 'research_only; cast notice is not guaranteed attendance or a direct interaction', date_precision: 'cast announced December 6 for the December 8 performance', scope_note: '小嶋陽菜 is one of the publicly named scheduled members; the story must not imply player access or a personal encounter.' },
  { id: 'akb15-member-minegishi-2015-anniversary-cast-268d09987699', generation: 1, member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ', event_date: '2015-12-08', known_since: '2015-12-06', kind: 'member_2015_theater_anniversary_cast_notice_candidate', topic_group: '2015_theater_10th_anniversary_public_schedule', related_event_id: 'akb-2015-theater-anniversary-cast-notice-2015-12-06', source_ids: ['AKB15-S83'], claim_ids: ['AKB15-C91'], verification_status: 'official advance cast notice; final individual attendance not established by this notice', content_sensitivity: 'public_member_schedule_and_event_metadata', member_year_counted: true, playability: 'research_only; cast notice is not guaranteed attendance or a direct interaction', date_precision: 'cast announced December 6 for the December 8 performance', scope_note: '峯岸みなみ is one of the publicly named scheduled members; do not turn the Team K listing into a direct address or guaranteed player encounter.' },
];

for (const row of sourceAdditions) upsert(sources, row);
for (const row of claimAdditions) upsert(claims, row);
for (const row of eventAdditions) upsert(events, row);
for (const row of memberRows) upsert(memberEvents, row);

const h20 = historyMatrix.rows.find((row) => row.id === 'H20');
if (!h20) throw new Error('H20 acceptance row not found');
for (const id of claimAdditions.map((row) => row.id)) if (!h20.claim_ids.includes(id)) h20.claim_ids.push(id);
if (!h20.acceptance_contract.includes('2015年第7回總選')) {
  h20.acceptance_contract += ' 2015年第7回總選分開保存官方3月20日規則／投票窗口、3月29日小嶋陽菜不參選、6月6日開票及6月7日後夜祭；核投票張數與CD銷量／獨立投票者／到場人數的口徑。高橋みなみ的第4名及最後總選公開致詞同屬一個選舉topic；峯岸みなみ官方第19名；小嶋陽菜無排名且保留其不參選作為有效內容。2015-12-05至08全48團劇場500日圓為有申請限制的謝恩票價，不能當必中；12月8日126人預定名單只能證明官方預告。2015-12-06酒店記念祭及12月8日19時倒數／總監督交接細節，按2016-11-30官方回顧的可知日期延後，不倒填為玩家2015年已知。';
}
h20.note = '逐期1–22矩陣及逐人逐年產生器仍以unknown母數工作。目前68個已核人年只來自前田敦子、大島優子、高橋みなみ、小嶋陽菜、板野友美、峯岸みなみ；2015新增六筆可追題材，使達至少2個不同topic的年度列由18增至21，低於兩題目標由50降至47。2015有效在籍的三人在同一批各有2個topic：高橋為最後總選致詞／結果與劇場十周年公開行程、小嶋為不參選與十周年預定名單、峯岸為正式結果與預定名單。各自日期、來源公開日與實際玩家可知日分開；2016影像回顧不提前用於2015。2015後夜祭與總選開票分成兩個團體活動；「500日圓」不代表保證抽中；3,287,736只作官方記載投票張數。成員候選全部research-only，全體名冊及年度分母仍unknown。';

write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);
write(`${base}/events.json`, events);
write(`${base}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', historyMatrix);

console.log(JSON.stringify({
  sources: sources.length,
  claims: claims.length,
  groupEvents: events.length,
  memberEventCandidates: memberEvents.length,
  '2015GroupEventsAdded': eventAdditions.length,
  '2015MemberCandidatesAdded': memberRows.length,
  '2015VerifiedMemberTopics': ['高橋みなみ:2', '小嶋陽菜:2', '峯岸みなみ:2'],
  runtimeChanged: false,
}, null, 2));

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
    id: 'AKB15-S72',
    title: 'AKB48官方：第6回37th單曲選拔總選舉開票結果',
    url: 'https://cdn.akb48.co.jp/news/detailpage/16439',
    published_at: '2014-06-07',
    publication_date_status: 'dated official same-day election results notice',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_final_election_results',
    observed_via: 'Official result page states the 37th single election count was held at Ajinomoto Stadium on June 7. For three interval-verified AKB members it lists 小嶋陽菜 #8/62,899, 高橋みなみ #9/57,388, and 峯岸みなみ #22/33,162. Do not infer player voting, purchases, or reaction.',
    content_sensitivity: 'public_election_results_and_member_metadata',
    claims: ['AKB48官方於2014-06-07公布第6回37th單曲總選結果，列小嶋陽菜第8名62,899票、高橋みなみ第9名57,388票、峯岸みなみ第22名33,162票。'],
  },
  {
    id: 'AKB15-S73',
    title: 'Cinema Today同期報道：國立競技場3月30日公演因荒天取消',
    url: 'https://www.cinematoday.jp/news/N0061817',
    published_at: '2014-03-30',
    publication_date_status: 'dated same-day report; cancellation announcement described as 13:00',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporaneous_event_reporting',
    observed_via: 'The report says the scheduled AKB48 group concert and 大島優子 graduation ceremony at National Stadium were cancelled after rain persisted, wind increased, and thunder risk emerged. It reports the cancellation was announced at 13:00 and says replacement arrangements were still under discussion. Fan reactions are reported as scenes at the venue, not as universal sentiment.',
    content_sensitivity: 'public_weather_safety_and_event_cancellation',
    claims: ['Cinema Today於2014-03-30報道，因持續降雨、風勢增強及雷擊風險，國立競技場當日AKB48集團公演與預定的大島優子卒業セレモニー於13時宣布取消；當時替代安排仍待協議。'],
  },
  {
    id: 'AKB15-S74',
    title: 'AKB48官方：大島優子卒業セレモニー與最終劇場公演改期公告',
    url: 'https://www.akb48.co.jp/news/detail.php?id=16067',
    published_at: '2014-05-13',
    publication_date_status: 'dated official schedule-change notice',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_reschedule_notice',
    observed_via: 'Official notice says the March 30 ceremony was postponed for bad weather and scheduled for June 8 at Ajinomoto Stadium. It moves Oshima’s final theater performance from June 2 to June 9. Announcement date and event dates are kept separate.',
    content_sensitivity: 'public_member_schedule_and_event_rescheduling',
    claims: ['AKB48官方於2014-05-13公告大島優子3月30日因荒天順延的卒業セレモニー改於6月8日在味の素スタジアム舉行，最終劇場公演由6月2日改至6月9日。'],
  },
  {
    id: 'AKB15-S75',
    title: 'Billboard JAPAN同期報道：味之素球場替代畢業演唱會及高橋みなみ台上發言',
    url: 'https://www.billboard-japan.com/d_news/detail/20449/2',
    published_at: '2014-06-08',
    publication_date_status: 'dated same-day report of completed concert',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporaneous_concert_reporting_and_direct_quote',
    observed_via: 'Billboard JAPAN reports the rescheduled graduation concert took place at Ajinomoto Stadium on June 8, the rain stopped before the performance, and 高橋みなみ shouted「国立の借りを返しに来たぜー！」. Treat this as a reported on-stage quotation, not a phrase every fan adopted or a personalized remark to the player.',
    content_sensitivity: 'public_live_performance_and_member_quote',
    claims: ['Billboard JAPAN於2014-06-08報道大島優子味の素スタジアム卒業コンサート如期舉行，並記錄高橋みなみ在台上喊出「国立の借りを返しに来たぜー！」。'],
  },
  {
    id: 'AKB15-S76',
    title: 'AKB48官方：大島優子卒業公演出演名單與6月9日開演資料',
    url: 'https://cdn.akb48.co.jp/news/detailpage/16454',
    published_at: '2014-06-08',
    publication_date_status: 'dated official advance notice for the next day theater performance',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_theater_cast_and_schedule_notice',
    observed_via: 'Official notice names Oshima and the scheduled theater cast, including 高橋みなみ, 小嶋陽菜, and 峯岸みなみ, and lists June 9 at 17:45. This is an advance cast/schedule page; the next-day ORICON report independently confirms the graduation performance occurred.',
    content_sensitivity: 'public_theater_schedule_and_named_cast',
    claims: ['AKB48官方於2014-06-08公布大島優子6月9日17:45卒業公演出演名單，列高橋みなみ、小嶋陽菜、峯岸みなみ等人；實際舉行另由翌日ORICON報道確認。'],
  },
  {
    id: 'AKB15-S77',
    title: 'HKT48官方：味之素球場票務公告及てるてる坊主展示呼籲',
    url: 'https://www.hkt48.jp/news/2014/05/820',
    published_at: '2014-05-16',
    publication_date_status: 'dated official presale and fan-participation notice',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_event_and_fan_campaign_notice',
    observed_via: 'Official ticket notice identifies the June 8 Ajinomoto Stadium concert as the replacement for the March 30 National Stadium cancellation and thanks original ticket holders for handling transfer or refund procedures. It invites people to leave てるてる坊主 at the AKB48, SKE48, NMB48, HKT48 theaters and handshake-event venues for display at the theaters and stadium. The notice also says 70,000 raincoats would be prepared and that lightning could still force a safety cancellation; it does not guarantee weather or player access.',
    content_sensitivity: 'public_ticket_notice_and_fan_participation_campaign',
    claims: ['HKT48官方於2014-05-16為6月8日味の素スタジアム補行演唱會公布票務及天候資訊，呼籲在各48團劇場及握手會場地交付てるてる坊主，並說會在劇場與會場展示；雷擊時仍可能為安全而取消。'],
  },
];

const claimAdditions = [
  {
    id: 'AKB15-C80',
    claim: 'AKB48官方於2014-06-07公布第6回37th單曲總選結果：小嶋陽菜第8名62,899票、高橋みなみ第9名57,388票、峯岸みなみ第22名33,162票。',
    source_ids: ['AKB15-S72'],
    event_date: '2014-06-07',
    known_since: '2014-06-07',
    date_precision: 'dated official same-day election result',
    verification_status: 'verified_official_final_results; only rows for interval-verified members included',
    scope: 'One shared member-year topic for three verified active AKB members; rankings are public results, not evidence of player voting or purchase.',
  },
  {
    id: 'AKB15-C81',
    claim: 'Cinema Today於2014-03-30報道，國立競技場AKB48集團公演及預定的大島優子卒業セレモニー因荒天於13時宣布取消；當時替代安排仍未定。',
    source_ids: ['AKB15-S73'],
    event_date: '2014-03-30',
    known_since: '2014-03-30',
    date_precision: 'same-day report; announcement time specified as 13:00',
    verification_status: 'verified_contemporaneous_weather_cancellation_report',
    scope: 'The article describes some attendees at the venue. Preserve those reported reactions as a limited scene, not a universal fan response; player presence is not inferred.',
  },
  {
    id: 'AKB15-C82',
    claim: 'AKB48官方於2014-05-13公告大島優子卒業セレモニー由3月30日順延至6月8日味の素スタジアム舉行，並把最終劇場公演由6月2日改至6月9日。',
    source_ids: ['AKB15-S74'],
    event_date: '2014-03-30/2014-06-09',
    known_since: '2014-05-13',
    date_precision: 'official schedule-change notice dated 2014-05-13, with both original and rescheduled dates',
    verification_status: 'verified_official_schedule_change',
    scope: 'Distinguish the cancelled scheduled date, replacement concert, final theater performance, and notice date; one member farewell topic group.',
  },
  {
    id: 'AKB15-C83',
    claim: 'Billboard JAPAN於2014-06-08報道大島優子味の素スタジアム替代卒業演唱會實際舉行，並記錄高橋みなみ喊出「国立の借りを返しに来たぜー！」。',
    source_ids: ['AKB15-S75'],
    event_date: '2014-06-08',
    known_since: '2014-06-08',
    date_precision: 'same-day event report with attributed on-stage quote',
    verification_status: 'verified_contemporaneous_concert_report_and_public_quote',
    scope: 'The quote is an attributed public line in one report, not a universally remembered slogan or a remark to the fictional player.',
  },
  {
    id: 'AKB15-C84',
    claim: 'AKB48官方於2014-06-08公布大島優子6月9日17:45卒業公演出演名單，包括高橋みなみ、小嶋陽菜、峯岸みなみ；翌日ORICON同期報道確認公演實際舉行。',
    source_ids: ['AKB15-S76', 'AKB15-S38'],
    event_date: '2014-06-09',
    known_since: '2014-06-08',
    date_precision: 'official advance schedule dated June 8, crosschecked with next-day event report',
    verification_status: 'verified_official_cast_notice_and_contemporaneous_completion_report',
    scope: 'This is a public group farewell event. Named cast presence alone is not separately counted as an individual topic for every performer.',
  },
  {
    id: 'AKB15-C85',
    claim: 'HKT48官方於2014-05-16公布大島優子6月8日味の素スタジアム補行演唱會的票務與天候安排，提到原場持票人辦理改票或退款，呼籲在AKB48、SKE48、NMB48、HKT48劇場及握手會場地交付てるてる坊主並於劇場及球場展示；公告稱會準備7萬件雨衣，雷擊仍可為安全取消活動。',
    source_ids: ['AKB15-S77'],
    event_date: '2014-05-16/2014-06-08',
    known_since: '2014-05-16',
    date_precision: 'official notice dated May 16 with campaign venues and scheduled display date',
    verification_status: 'verified_official_fan_participation_and_weather_notice',
    scope: 'A fan participation invitation, not evidence that a particular player or every venue delivered an item; no prediction that charms caused the weather to clear.',
  },
];

for (const row of sourceAdditions) upsert(sources, row);
for (const row of claimAdditions) upsert(claims, row);

const eventAdditions = [
  {
    id: 'akb-2014-37th-election-final-results-2014-06-07',
    generation: null,
    member_ids: ['akb-person:d49b6f930135', 'akb-person:b74d55ad9b06', 'akb-person:268d09987699'],
    member_names_ja: ['小嶋陽菜', '高橋みなみ', '峯岸みなみ'],
    event_date: '2014-06-07',
    known_since: '2014-06-07',
    kind: '37th_single_senbatsu_election_final_results',
    source_ids: ['AKB15-S72'],
    claim_ids: ['AKB15-C80'],
    verification_status: 'official_same_day_result_notice',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only; no runtime election interaction or player ballot outcome implemented',
    scope_note: 'Official result records three interval-verified AKB members. Other historical rankings remain in the official source but are not imported as member-year rows in this batch.',
  },
  {
    id: 'akb-2014-national-stadium-second-day-cancelled-2014-03-30',
    generation: null,
    member_ids: ['akb-person:1cf17106cc30'],
    member_names_ja: ['大島優子'],
    event_date: '2014-03-30',
    known_since: '2014-03-30',
    kind: 'national_stadium_group_concert_and_oshima_graduation_ceremony_cancelled_for_weather',
    source_ids: ['AKB15-S73'],
    claim_ids: ['AKB15-C81'],
    verification_status: 'contemporaneous_report; replacement undecided at time of report',
    actual_attendance: 'scheduled_event_cancelled; player_presence_not_assumed',
    playability: 'research_only; no weather, travel, refund, or replacement route implemented',
    scope_note: 'Cinema Today reports persistent rain, stronger winds, lightning risk, a 13:00 cancellation announcement, and that some attendees remained near the entrances. Do not generalize the quoted reactions to all fans.',
  },
  {
    id: 'akb-2014-oshima-replacement-graduation-concert-2014-06-08',
    generation: null,
    member_ids: ['akb-person:1cf17106cc30', 'akb-person:b74d55ad9b06'],
    member_names_ja: ['大島優子', '高橋みなみ'],
    event_date: '2014-06-08',
    known_since: '2014-05-13',
    kind: 'rescheduled_oshima_graduation_concert_and_public_takahashi_quote',
    source_ids: ['AKB15-S74', 'AKB15-S75'],
    claim_ids: ['AKB15-C82', 'AKB15-C83'],
    verification_status: 'official_reschedule_and_same_day_completed_concert_report',
    actual_attendance: 'event_completion_reported; player_presence_not_assumed',
    playability: 'research_only; no ticket-transfer, leave, travel, or weather decision branch implemented',
    scope_note: 'The replacement ceremony actually took place at Ajinomoto Stadium. Billboard JAPAN attributes「国立の借りを返しに来たぜー！」to 高橋みなみ on stage; treat as one dated public quote, not universal fan vocabulary or a direct remark to the player.',
  },
  {
    id: 'akb-2014-oshima-final-theater-graduation-2014-06-09',
    generation: null,
    member_ids: ['akb-person:1cf17106cc30'],
    member_names_ja: ['大島優子'],
    event_date: '2014-06-09',
    known_since: '2014-06-08',
    kind: 'oshima_final_theater_graduation_performance',
    source_ids: ['AKB15-S76', 'AKB15-S38'],
    claim_ids: ['AKB15-C84'],
    verification_status: 'official_cast_and_schedule_notice_crosschecked_with_next_day_oricon_report',
    actual_attendance: 'event_occurrence_confirmed; player_presence_not_assumed',
    playability: 'research_only; no theater application or attendance path implemented',
    scope_note: 'The final theater show is a separate dated event from the replacement stadium concert, but both belong to Oshima’s single 2014 farewell topic group.',
  },
  {
    id: 'akb-2014-teruteru-bozu-display-campaign-2014-05-16-06-08',
    generation: null,
    member_ids: ['akb-person:1cf17106cc30'],
    member_names_ja: ['大島優子'],
    event_date: '2014-05-16/2014-06-08',
    known_since: '2014-05-16',
    kind: 'official_fan_teruteru_bozu_display_invitation_for_rescheduled_concert',
    source_ids: ['AKB15-S77'],
    claim_ids: ['AKB15-C85'],
    verification_status: 'official invitation and venue list; individual fan participation not documented',
    actual_attendance: 'campaign_invitation_documented; player participation_not_assumed',
    playability: 'research_only; no crafting, delivery, or weather outcome system implemented',
    scope_note: 'The official notice invited charms to be left at four group theaters and handshake venues for display at the theaters and stadium. This can inspire an optional low-cost fan ritual; participation and weather effects must remain unguaranteed.',
  },
];

for (const row of eventAdditions) upsert(events, row);

const memberRows = [
  {
    id: 'akb15-member-sousenkyo-2014-result-d49b6f930135',
    generation: 1,
    member_id: 'akb-person:d49b6f930135',
    member_name_ja: '小嶋陽菜',
    event_date: '2014-06-07',
    known_since: '2014-06-07',
    kind: 'member_2014_election_final_result_rank_candidate',
    topic_group: '2014_37th_single_senbatsu_election_final_results',
    related_event_id: 'akb-2014-37th-election-final-results-2014-06-07',
    source_ids: ['AKB15-S72'],
    claim_ids: ['AKB15-C80'],
    verification_status: 'official public result; interval separately verified',
    content_sensitivity: 'public_election_result_and_member_metadata',
    member_year_counted: true,
    playability: 'research_only; no player purchase, ballot, attendance, or reaction implemented',
    date_precision: 'official result page dated 2014-06-07',
    scope_note: '小嶋陽菜 ranked 8th with 62,899 votes. A public rank is not evidence that the fictional player voted or bought a qualifying CD.',
  },
  {
    id: 'akb15-member-sousenkyo-2014-result-b74d55ad9b06',
    generation: 1,
    member_id: 'akb-person:b74d55ad9b06',
    member_name_ja: '高橋みなみ',
    event_date: '2014-06-07',
    known_since: '2014-06-07',
    kind: 'member_2014_election_final_result_rank_candidate',
    topic_group: '2014_37th_single_senbatsu_election_final_results',
    related_event_id: 'akb-2014-37th-election-final-results-2014-06-07',
    source_ids: ['AKB15-S72'],
    claim_ids: ['AKB15-C80'],
    verification_status: 'official public result; interval separately verified',
    content_sensitivity: 'public_election_result_and_member_metadata',
    member_year_counted: true,
    playability: 'research_only; no player purchase, ballot, attendance, or reaction implemented',
    date_precision: 'official result page dated 2014-06-07',
    scope_note: '高橋みなみ ranked 9th with 57,388 votes. This is one result topic, separate from her attributed public stage quotation the next day.',
  },
  {
    id: 'akb15-member-takahashi-2014-national-stadium-quote-b74d55ad9b06',
    generation: 1,
    member_id: 'akb-person:b74d55ad9b06',
    member_name_ja: '高橋みなみ',
    event_date: '2014-06-08',
    known_since: '2014-06-08',
    kind: 'member_public_stage_quote_at_rescheduled_graduation_concert_candidate',
    topic_group: 'takahashi_2014_national_stadium_debt_repay_quote',
    related_event_id: 'akb-2014-oshima-replacement-graduation-concert-2014-06-08',
    source_ids: ['AKB15-S75'],
    claim_ids: ['AKB15-C83'],
    verification_status: 'contemporaneous_report_attributing_public_stage_quote',
    content_sensitivity: 'public_member_quote_and_event_metadata',
    member_year_counted: true,
    playability: 'research_only; public line not yet included in runtime text or localization',
    date_precision: 'same-day concert report dated 2014-06-08',
    scope_note: 'Billboard JAPAN attributes「国立の借りを返しに来たぜー！」to 高橋みなみ during the replacement concert. Keep the line tied to this context; do not present it as a universal fan slogan or a direct address to the player.',
  },
  {
    id: 'akb15-member-sousenkyo-2014-result-268d09987699',
    generation: 1,
    member_id: 'akb-person:268d09987699',
    member_name_ja: '峯岸みなみ',
    event_date: '2014-06-07',
    known_since: '2014-06-07',
    kind: 'member_2014_election_final_result_rank_candidate',
    topic_group: '2014_37th_single_senbatsu_election_final_results',
    related_event_id: 'akb-2014-37th-election-final-results-2014-06-07',
    source_ids: ['AKB15-S72'],
    claim_ids: ['AKB15-C80'],
    verification_status: 'official public result; interval separately verified',
    content_sensitivity: 'public_election_result_and_member_metadata',
    member_year_counted: true,
    playability: 'research_only; no player purchase, ballot, attendance, or reaction implemented',
    date_precision: 'official result page dated 2014-06-07',
    scope_note: '峯岸みなみ ranked 22nd with 33,162 votes. The public result does not establish any fictional player ballot or personal reaction.',
  },
  {
    id: 'akb15-member-oshima-2014-weather-rescheduled-farewell-1cf17106cc30',
    generation: 2,
    member_id: 'akb-person:1cf17106cc30',
    member_name_ja: '大島優子',
    event_date: '2014-03-30/2014-06-09',
    known_since: '2014-03-30',
    kind: 'member_public_ceremony_cancellation_reschedule_and_final_performance_candidate',
    topic_group: 'oshima_2014_graduation_weather_rescheduled_sequence',
    related_event_id: 'akb-2014-national-stadium-second-day-cancelled-2014-03-30',
    related_event_ids: [
      'akb-2014-national-stadium-second-day-cancelled-2014-03-30',
      'akb-2014-oshima-replacement-graduation-concert-2014-06-08',
      'akb-2014-oshima-final-theater-graduation-2014-06-09',
      'akb-2014-teruteru-bozu-display-campaign-2014-05-16-06-08',
    ],
    source_ids: ['AKB15-S73', 'AKB15-S74', 'AKB15-S75', 'AKB15-S76', 'AKB15-S77', 'AKB15-S38'],
    claim_ids: ['AKB15-C81', 'AKB15-C82', 'AKB15-C83', 'AKB15-C84', 'AKB15-C85'],
    verification_status: 'same-day cancellation report, official reschedule/cast notices, and contemporaneous concert/graduation reporting',
    content_sensitivity: 'public_member_graduation_and_weather_disruption',
    member_year_counted: true,
    playability: 'research_only; no ticket transfer/refund, leave, travel, or attendance outcome implemented',
    date_precision: 'cancellation 2014-03-30; reschedule notice 2014-05-13; replacement concert 2014-06-08; final theater performance 2014-06-09',
    scope_note: 'Keep cancellation, later reschedule, actual stadium concert, and final theater show as distinct dated events inside one farewell topic. Some venue reactions are reported by one article only; do not universalize them. Fictional fan access and feelings remain conditional.',
  },
];

for (const row of memberRows) upsert(memberEvents, row);

const h20 = historyMatrix.rows.find((row) => row.id === 'H20');
if (!h20) throw new Error('H20 acceptance row not found');
for (const id of ['AKB15-C80', 'AKB15-C81', 'AKB15-C82', 'AKB15-C83', 'AKB15-C84', 'AKB15-C85']) {
  if (!h20.claim_ids.includes(id)) h20.claim_ids.push(id);
}
if (!h20.acceptance_contract.includes('2014年第6回總選')) {
  h20.acceptance_contract += ' 2014年第6回總選以官方同日結果為據，僅將小嶋陽菜、高橋みなみ、峯岸みなみ三筆加至已核年度；大島優子3月30日國立競技場取消、官方邀請製作並展示てるてる坊主、6月8日味の素スタジアム補行、6月9日最後劇場公演分成不同事件但合併一個畢業topic。Billboard JAPAN報道高橋みなみ喊出「国立の借りを返しに来たぜー！」；只按單一同期報道記公開原句，不推成全體粉絲共同口號。天候護符不保證天氣或活動舉行。';
}
if (!h20.acceptance_contract.includes('官方てるてる坊主展示呼籲')) {
  h20.acceptance_contract += ' 官方てるてる坊主展示呼籲可作自選粉絲儀式，但沒有個別玩家參與紀錄，也不代表護符造成天候轉變。';
}
h20.note = '22期矩陣及逐人逐年產生器已建立；目前68個來源支持人年只來自前田敦子、大島優子、高橋みなみ、小嶋陽菜、板野友美、峯岸みなみ六人。已核人年中18列達到至少2個不同來源題材，其餘50列仍開放研究；2011六人的年度各有兩個不同topic；2012六人各有一個總選週期topic，目前來源支持一個總選週期topic；不代表缺漏或待辦；2013五人各有速報與最終兩題，板野友美另有畢業題材；2014高橋みなみ有第6回總選結果及味の素スタジアム同期公開發言兩題，其餘三名有效成員各有一個總選／畢業topic。2014てるてる坊主是官方邀請，不計成對Oshima的另一member-year題材，也不推為天候因果。前田敦子為官方棄權公告對象，沒有補寫動機。所有候選仍research-only。全體名冊及年度分母仍unknown。峯岸みなみ2005-12-08至2021-05-28是首次公開劇場活動至最後劇場活動範圍，正式加入日未知。';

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
  '2014MemberCandidatesAdded': memberRows.length,
  '2014ElectionTopicMembers': ['小嶋陽菜', '高橋みなみ', '峯岸みなみ'],
  '2014TwoTopicMember': '高橋みなみ',
  runtimeChanged: false,
}, null, 2));

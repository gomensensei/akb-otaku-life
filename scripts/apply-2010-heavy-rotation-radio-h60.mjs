import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S423', title: 'ORICON：ヘビーローテーション發售前的全國101家民放電台時報企劃',
    url: 'https://www.oricon.co.jp/news/79071/full/', published_at: '2010-08-16',
    publication_date_status: 'Contemporaneous ORICON advance report dated 2010-08-16 05:00; opened and inspected.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_advance_radio_campaign_report',
    observed_via: 'ORICON reported that a time-signal spot was planned for about 23:59 on August 17 across all 101 private FM/AM stations in Japan, near-simultaneously. It said several members drawn from the 12-person media senbatsu would narrate the station versions, naming 大島優子 and 前田敦子 as examples, while the station-to-member mapping was withheld. The label attributed an industry-first claim; ORICON did not independently establish that comparison. Some planned local slots were earlier, and baseball overruns could move a broadcast across midnight. The article is an advance report, not station logs proving completion.',
    content_sensitivity: 'public_advance_radio_campaign_and_named_examples', claims: ['AKB15-C404'],
  },
  {
    id: 'AKB15-S424', title: '日刊スポーツ：bayfm「ヘビーローテーション」17小時特別節目預告',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20100809-663795.html', published_at: '2010-08-09',
    publication_date_status: 'Contemporaneous newspaper report dated 2010-08-09 08:59; opened and inspected.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_advance_radio_program_report',
    observed_via: 'The report announced a bayfm special planned for August 18, 05:00–22:00, with a member comment about once per hour, live guest segments, and a final-hour discussion planned with 秋元康, 大島優子 and SDN48 野呂佳代. It describes the schedule and quotes an unnamed program insider; it does not log completed transmission or listener reception.',
    content_sensitivity: 'public_advance_broadcast_schedule_and_named_guests', claims: ['AKB15-C405'],
  },
  {
    id: 'AKB15-S425', title: 'BARKS：bayfm 17小時節目預定時段與具名コメント名單',
    url: 'https://barks.jp/news/646075/', published_at: null,
    publication_date_status: 'Contemporaneous pre-broadcast schedule article; retrieved page does not expose its original publication date. Its future-tense schedule places publication before 2010-08-18.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_advance_schedule_with_named_slots',
    observed_via: 'BARKS lists approximate scheduled comment slots for 秋元才加、北原里英、前田敦子、宮崎美穂、大島優子、宮澤佐江、篠田麻里子、小嶋陽菜、指原莉乃、佐藤亜美菜、渡辺麻友、柏木由紀、峯岸みなみ and 高橋みなみ, plus two unnamed live-member segments. It schedules 大島優子 and 野呂佳代 for a 21:00-hour discussion. The times are approximate and the article is a preview; it does not confirm that every named slot aired.',
    content_sensitivity: 'public_advance_member_schedule', claims: ['AKB15-C405'],
  },
  {
    id: 'AKB15-S426', title: 'Music Culture：bayfm與AKB48年度特番沿革中的2010年記錄',
    url: 'https://www.music-culture.info/618/', published_at: '2018-11-19',
    publication_date_status: 'Retrospective article dated 2018-11-19; opened and inspected.', retrieved_at: '2026-10-26',
    source_level: 'C_retrospective_media_series_history',
    observed_via: 'The retrospective lists 2010 as a bayfm 17-hour special featuring the 17th single 「ヘビーローテーション」 in the recurring AKB48 programme history. It supports that a 2010 special is remembered in the series timeline, but does not independently confirm individual 2010 time slots, the exact clock schedule or local household reception.',
    content_sensitivity: 'retrospective_program_history', claims: ['AKB15-C406'],
  },
];

const claims = [
  {
    id: 'AKB15-C404',
    claim: 'ORICON於2010-08-16預告，AKB48第17張單曲發售前夜（8月17日）約23:59，計畫在日本民放FM／AM共101家電台近乎同步播放時報廣告；大島優子、前田敦子等媒體選拔12人中的數人負責不同版本，電台與成員配對未公開。業界首次的說法明確歸因唱片公司，並非ORICON獨立驗證；部分台預計較早播出，職棒轉播延長亦可能跨過午夜。這是預告，沒有取得各台實播紀錄。',
    source_ids: ['AKB15-S423'], event_date: '2010-08-17', known_since: '2010-08-16',
    date_precision: 'Advance report dated August 16; planned slot about 23:59 August 17, with some station timing variation and possible baseball-delay rollover.',
    verification_status: 'contemporaneous_advance_notice; actual_station_broadcasts_and_member_to_station_mapping_unknown',
    scope: 'A player can only tune one accessible station at a time. Do not assume all households received a usable station, that an individual player could hear every version, or that an announced spot completed as planned.',
  },
  {
    id: 'AKB15-C405',
    claim: '日刊スポーツ於2010-08-09預告bayfm將於單曲發售日8月18日05:00至22:00做17小時AKB48特別節目；BARKS保存各時段約略安排，列出14位AKB成員的預定留言時段、兩段未具名成員生出演，以及大島優子與SDN48野呂佳代的末段對談預告。BARKS頁面原始刊登日期未顯示，時間標示為「頃」。2018年的系列回顧把2010年列作17小時特番，支持特番曾列於系列沿革；但各具名留言／對談是否按表播出，沒有獨立節目紀錄核實。',
    source_ids: ['AKB15-S424', 'AKB15-S425', 'AKB15-S426'], event_date: '2010-08-18', known_since: '2010-08-09',
    date_precision: 'Aug 9 advance report gives the special date and 05:00–22:00 plan; BARKS exact publication date is unknown and its member times are approximate. A 2018 retrospective confirms the special in the series chronology, not every scheduled segment.',
    verification_status: 'contemporaneous_schedule_and_later_series_retrospective; individual_scheduled_slot_completion_unknown',
    scope: 'One radio-program topic shared by named AKB48 members. Treat each member row as a published scheduled role, not proof of a completed appearance or a player listening. SDN48 野呂佳代 is a named guest, not an AKB48 active-member-year addition.',
  },
  {
    id: 'AKB15-C406',
    claim: 'Music Culture於2018-11-19回顧bayfm與AKB48歷年特番，將2010年列為以第17張單曲「ヘビーローテーション」為主題的17小時特別節目。這是事後沿革資料，不可倒填為2010年玩家當時已知，也不能證明個別留言時段、完整cast、精確播出或地方收訊。',
    source_ids: ['AKB15-S426'], event_date: '2010-08-18', known_since: '2018-11-19',
    date_precision: 'The retrospective was published 2018-11-19 and refers back to the 2010 series edition; no exact 2010 recording log is supplied.',
    verification_status: 'retrospective_series_history; scheduled_details_and_local_access_remain_unverified',
    scope: 'A player may learn this later through a retrospection only from the report’s publication window; it cannot be projected into every listener’s 2010 memory.',
  },
];

const events = [
  {
    id: 'akb-2010-heavy-rotation-101-radio-time-signal-plan', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-08-17', known_since: '2010-08-16', kind: 'national_101_station_time_signal_spot_advance_plan',
    source_ids: ['AKB15-S423'], claim_ids: ['AKB15-C404'],
    verification_status: 'contemporaneous_advance_plan_only; no_station_playout_logs_or_station_member_map_found',
    actual_attendance: 'not_applicable; no individual station reception or listening is inferred',
    playability: 'research_only; a player may set one locally verified station, miss the near-midnight time because of work/school/sleep, hear a shifted slot, compare later discussion, or never encounter the notice',
    scope_note: 'The 101-station breadth and near-23:59 timing are the announced plan. The article’s industry-first claim is attributed to the label. Actual broadcast completion and each station’s version are unknown; baseball delay could move some spots after midnight.',
  },
  {
    id: 'akb-2010-heavy-rotation-bayfm-17-hour-radio-special', generation: null,
    member_ids: ['akb-person:b264a34e48ed','akb-person:b44351c409fd','akb-person:6df6b6046973','akb-person:10c4d382c1d4','akb-person:1cf17106cc30','akb-person:6e30a19da54e','akb-person:fa184c895afe','akb-person:d49b6f930135','akb-person:5c726a530349','akb-person:4be98a066377','akb-candidate:g3-watanabe-mayu','akb-person:d05fc2cc24fd','akb-person:268d09987699','akb-person:b74d55ad9b06','akb-person:956c0ecc3696'],
    member_names_ja: ['秋元才加','北原里英','前田敦子','宮崎美穂','大島優子','宮澤佐江','篠田麻里子','小嶋陽菜','指原莉乃','佐藤亜美菜','渡辺麻友','柏木由紀','峯岸みなみ','高橋みなみ','野呂佳代'],
    event_date: '2010-08-18', known_since: '2010-08-09', kind: 'bayfm_release_day_17_hour_radio_special',
    source_ids: ['AKB15-S424','AKB15-S425','AKB15-S426'], claim_ids: ['AKB15-C405','AKB15-C406'],
    verification_status: 'advance_schedule_and_2018_series_retrospective_support_special; exact_individual_slot_transmissions_unknown',
    actual_attendance: 'not_applicable; listener access and exact named-member on-air completion are not independently verified',
    playability: 'research_only; offer a radio route only if the player’s local reception and era-specific station access are established; morning/daytime/evening shifts, class, care, receiver access and sleep can split or block listening; replay and internet simulcast are not assumed',
    scope_note: 'Announced 05:00–22:00 special with approximate member comments and live segments. The later series timeline remembers a 2010 17-hour edition. Names identify announced slots; they do not prove every slot was broadcast. Two live group segments have unnamed members. The final-hour plan also names SDN48 野呂佳代; she is not counted as an AKB active member-year here.',
  },
];

const participants = [
  ['秋元才加','akb-person:b264a34e48ed',2,'2期','約05:37コメント'],
  ['北原里英','akb-person:b44351c409fd',5,'5期','約06:30コメント'],
  ['前田敦子','akb-person:6df6b6046973',1,'1期','約07:20コメント'],
  ['宮崎美穂','akb-person:10c4d382c1d4',5,'5期','約08:23コメント'],
  ['大島優子','akb-person:1cf17106cc30',2,'2期','約09:23コメント、別途生出演予定、21時台野呂佳代との対談予定'],
  ['宮澤佐江','akb-person:6e30a19da54e',2,'2期','約10:25コメント'],
  ['篠田麻里子','akb-person:fa184c895afe',1.5,'1.5期','約11:20コメント'],
  ['小嶋陽菜','akb-person:d49b6f930135',1,'1期','約12:30コメント'],
  ['指原莉乃','akb-person:5c726a530349',5,'5期','約13:05コメント'],
  ['佐藤亜美菜','akb-person:4be98a066377',4,'4期','約15:35コメント'],
  ['渡辺麻友','akb-candidate:g3-watanabe-mayu',3,'3期','約16:18コメント'],
  ['柏木由紀','akb-person:d05fc2cc24fd',3,'3期','約17:03コメント'],
  ['峯岸みなみ','akb-person:268d09987699',1,'1期','約18:03コメント'],
  ['高橋みなみ','akb-person:b74d55ad9b06',1,'1期','約19:05コメント'],
];
const historicalKami8 = new Set(read(`${base}/member-priority-tiers.json`).historical_kami8.member_names_ja);
const memberEvents = participants.map(([name, memberId, generation, cohort, role]) => {
  const suffix = memberId.split(':')[1];
  const targetTier = name === '篠田麻里子'
    ? 'historical_kami8_8_topics'
    : historicalKami8.has(name)
      ? 'historical_kami8_priority_8_topics'
      : 'generation_1_to_7_5_topics';
  return {
    id: `akb15-member-bayfm-2010-08-18-${suffix}`,
    generation, cohort, member_id: memberId, member_name_ja: name,
    event_date: '2010-08-18', announcement_date: null, known_since: null,
    kind: 'contemporaneous_announced_bayfm_radio_slot', participation_role: role,
    topic_group: 'akb_2010_heavy_rotation_release_day_radio_programs',
    related_event_id: 'akb-2010-heavy-rotation-bayfm-17-hour-radio-special',
    related_event_ids: ['akb-2010-heavy-rotation-bayfm-17-hour-radio-special'],
    source_ids: ['AKB15-S425'], claim_ids: ['AKB15-C405'],
    verification_status: 'contemporaneous_advance_schedule_names_approximate_slot; exact_source_publication_date_and_individual_on_air_completion_unknown',
    content_sensitivity: 'publicly_announced_member_media_schedule', member_year_counted: true,
    research_target_tier: targetTier,
    playability: 'research_only; a scheduled member slot can be discovered through the preview; do not present it as a verified completed appearance, a member-to-radio-station mapping, player reception or private dialogue',
    date_precision: 'Program date is stated as 2010-08-18; the listed time is approximate, and the BARKS preview’s publication date is not exposed.',
    scope_note: `One shared 2010 radio-program schedule topic for ${name}: BARKS names this member in an approximate announced slot (${role}). Count the sourced public schedule topic only; exact transmission and player listening are not verified. Do not split the same program into multiple member topics or invent comment content.`,
  };
});

const sourcePath = `${base}/sources.json`;
const claimPath = `${base}/claims.json`;
const eventPath = `${base}/events.json`;
const memberEventPath = `${base}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));
write(eventPath, upsert(read(eventPath), events));
write(memberEventPath, upsert(read(memberEventPath), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H60',
  subject: '2010年「ヘビーローテーション」發售期的101家民放電台時報預告與bayfm 17小時特番',
  year_range: '2010', claim_ids: claims.map((row) => row.id),
  research_status: 'Contemporaneous reports announce a near-midnight time-signal plan across 101 private stations and a bayfm release-day 17-hour special. A 2018 series retrospective remembers the special, while exact local playout, reception, named-slot completion and station-member mapping remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '分開記錄8月17日約23:59的101家民放時報預告與8月18日bayfm 05:00–22:00特番。101台「業界首次」只歸因唱片公司；不把預告當逐台完成紀錄、不推某地家庭必定收訊。bayfm依日刊スポーツ預告、BARKS的具名約略留言時段及2018系列回顧保存：回顧只支持2010年特番列於系列沿革，不能核實個別時段播畢。14位AKB成員只計一個共用radio schedule topic；野呂佳代作SDN48嘉賓不添AKB 2010 active member-year。只在地方收訊與年代媒體路徑已核時提供收聽選項；一人不能同時收聽101台、輪班／上課／照顧／睡眠可錯過時段；不假設網上同步／重播。故事台詞與玩家感受標示原創，真人無虛構回覆。全部research-only，runtime未接入。',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json','docs/research/akb-2010-heavy-rotation-radio-campaign.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Radio spots and guest slots are scheduled in contemporary previews; a later retrospective confirms the bayfm 2010 special in the series history but not local playout, exact member transmissions or the player’s reception.',
}]);
matrix.counts = {
  ...matrix.counts,
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_added: sources.length, claims_added: claims.length, group_events_added: events.length, member_schedule_rows_added: memberEvents.length, matrix: matrix.counts }, null, 2));

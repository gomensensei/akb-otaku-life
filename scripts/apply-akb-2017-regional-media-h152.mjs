import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, value, label) => {
  const existing = rows.find((row) => row.id === value.id);
  if (existing && JSON.stringify(existing) !== JSON.stringify(value)) throw new Error(`${label} ${value.id} exists with different contents`);
  if (!existing) rows.push(value);
};
const appendUnique = (rows, value) => { if (!rows.includes(value)) rows.push(value); };
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const staged = read(chronology + '/staged-members.json');
const discoveries = read(pack + '/member-discoveries.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const roster = (name) => {
  const matches = [...staged, ...discoveries].filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error(`Expected one canonical identity for ${name}; found ${matches.length}`);
  return matches[0];
};

const sourceRows = [
  {
    id: 'AKB15-S859', title: 'AKB48 Team 8官方：本田仁美、清水麻璃亜出演「恋とちドライブ！」CM預告',
    url: 'https://www.akb48team8.jp/news/kanto/20170319-452579068603931.php', published_at: '2017-03-19',
    publication_date_status: 'Official Team 8 page directly opened; it announces a scheduled April 3 start and names Tochigi-area outlets, but does not independently confirm the final broadcast or any player exposure.', retrieved_at: '2026-10-28',
    source_level: 'A_official_member_site_schedule_directly_opened',
    observed_via: 'The page names Honda Hitomi and Shimizu Maria in Toyota Rent a Lease Tochigi CM 恋とちドライブ！ and schedules it from April 3 during Tochigi TV’s イブニング6plus and in eight named Tochigi Toyota rental stores. The announcement says the ad promotes the Tochigi Pre-DC and shows drives to Tochigi destinations. Schedule only; no archived commercial or proof of the exact airings was reviewed.',
    content_sensitivity: 'public commercial schedule metadata; no individual viewer exposure inferred', claims: ['AKB15-C859'],
  },
  {
    id: 'AKB15-S860', title: '栃木県：2017「本物の出会い 栃木」プレデスティネーションキャンペーン',
    url: 'https://www.pref.tochigi.lg.jp/culture/event/226.html', published_at: null,
    publication_date_status: 'Official prefecture page updated 2017-09-28; it retrospectively identifies the campaign dates as April 1 through June 30, 2017.', retrieved_at: '2026-10-28',
    source_level: 'A_official_prefecture_retrospective_directly_opened',
    observed_via: 'Prefecture page directly opened. It gives the campaign period and prefecturewide scope, with flowers, food, hot springs, and history/culture as themes. It does not document the two Team 8 members’ personal participation or any player’s trip.',
    content_sensitivity: 'official tourism campaign metadata; no participation inferred', claims: ['AKB15-C858'],
  },
  {
    id: 'AKB15-S861', title: 'AKB48 Team 8官方：本田仁美「恋とち」每週木曜日出演延續公告',
    url: 'https://www.akb48team8.jp/news/kanto/20170331-964946665077119.php', published_at: '2017-03-31',
    publication_date_status: 'Official Team 8 page directly opened; it schedules the continuing corner’s first イブニング6plus appearance for April 6 and weekly Thursdays, without proving every planned episode aired.', retrieved_at: '2026-10-28',
    source_level: 'A_official_member_site_schedule_directly_opened',
    observed_via: 'The page says Honda Hitomi continues as the main reporter on AKB48 Team 8 本田仁美の恋とち in Tochigi TV’s live weekday information show, first planned for April 6 at 18:00–19:00 and then Thursdays. It identifies the prefecture area and food/culture/play-spot coverage. This is a regular-slot notice, not a complete episode log.',
    content_sensitivity: 'public programme schedule; no viewer access inferred', claims: ['AKB15-C860'],
  },
  {
    id: 'AKB15-S862', title: 'ホテルエピナール那須官方：2017-10-05「本田仁美の恋とち」酒店介紹播後記',
    url: 'https://www.epinard.jp/blog/12253', published_at: '2017-10-07',
    publication_date_status: 'Official hotel blog directly opened; title identifies an October 5 Tochigi TV broadcast and the dated article says the hotel was featured.', retrieved_at: '2026-10-28',
    source_level: 'A_featured_business_first_party_broadcast_report_directly_opened',
    observed_via: 'The hotel’s own blog identifies its feature in the October 5 episode of AKB48 Team 8 本田仁美の恋とち. It describes a resort-day-off segment, a family room with a hammock, lunch at メリメランジュ, and a dessert-wagon option. It is a destination business’s promotional account of its own TV feature, not a full episode transcript or audience survey.',
    content_sensitivity: 'public programme segment paraphrased; business promotion and audience response distinguished', claims: ['AKB15-C861'],
  },
  {
    id: 'AKB15-S863', title: 'AKB48 Team 8官方：山本瑠香「瑠香のCAFE TRIP」テレビ和歌山月度單元預告',
    url: 'https://www.akb48team8.jp/news/kansai/20170329-986882900262921.php', published_at: '2017-03-29',
    publication_date_status: 'Official Team 8 page directly opened; it schedules a monthly prerecorded corner and announces April 15 as the first planned broadcast.', retrieved_at: '2026-10-28',
    source_level: 'A_official_member_site_schedule_directly_opened',
    observed_via: 'The page says Team 8 Wakayama representative Yamamoto Ruka would appear in a prerecorded monthly CAFE TRIP corner of テレビ和歌山’s Saturday 12:00–12:30 live show. It describes visits around Wakayama with announcer 瀬村奈月 and a Toyota Pet employee; April 15 is the planned first broadcast, not a result reported by this notice.',
    content_sensitivity: 'public programme schedule; no viewer access inferred', claims: ['AKB15-C862'],
  },
  {
    id: 'AKB15-S864', title: 'あゆっち日記：4月15日「マエオカテツヤの日々良好」單一觀眾網誌記錄',
    url: 'https://ameblo.jp/ayusa19930711/entry-12267070946.html', published_at: null,
    publication_date_status: 'Directly opened first-person blog; the accessible page does not display its publication date. Its text refers to the April 15 broadcast, says the author watched a video, describes the CAFE TRIP corner as interesting, and names DOLCE e CAFFE ARANCIA. The year association is linked to the official 2017 schedule, not an explicit blog publication timestamp.', retrieved_at: '2026-10-28',
    source_level: 'C_single_viewer_first_person_report_date_not_displayed',
    observed_via: 'The blogger’s own retrospective says they watched a video and comments positively on the CAFE TRIP segment, then identifies a Wakayama cafe. This is one person’s reported viewing and reaction; it does not establish the video’s source, public availability, the size of the audience, or general reception.',
    content_sensitivity: 'single public first-person fan/viewer report; paraphrased; not generalized', claims: ['AKB15-C863'],
  },
  {
    id: 'AKB15-S865', title: 'AKB48 Team 8官方：FM GUNMA《STAY TUNED!》清水麻璃亜專訪預告',
    url: 'https://www.akb48team8.jp/news/kanto/20170328-304501991513942.php', published_at: '2017-03-28',
    publication_date_status: 'Official Team 8 page directly opened; it schedules print distribution from March 31 in Gunma and a web issue in early April but no official issue file was retrieved.', retrieved_at: '2026-10-28',
    source_level: 'A_official_member_site_publication_schedule_directly_opened',
    observed_via: 'The official notice says Shimizu Maria’s interview was planned for FM GUNMA’s free guide STAY TUNED!, with successive distribution around Gunma starting March 31 and a web version expected in early April. It describes interview material about her idol/music-history interests and Team 8 liner notes. The issue’s final contents and actual distribution were not independently retrieved.',
    content_sensitivity: 'public planned print/web editorial metadata; no issue access inferred', claims: ['AKB15-C864'],
  },
  {
    id: 'AKB15-S866', title: 'AKB48 Team 8官方：2017-03-19宇都宮免費「恋とち」特別活動抽選公告',
    url: 'https://www.akb48team8.jp/news/kanto/20170123-169333378345241.php', published_at: '2017-01-23',
    publication_date_status: 'Official Team 8 page directly opened; event is announced for March 19, but no completion report was located in this batch.', retrieved_at: '2026-10-28',
    source_level: 'A_official_event_schedule_directly_opened',
    observed_via: 'The announcement schedules two standing performances in Utsunomiya with six regional representatives, 200 free invitations per performance and email lottery if applications exceed capacity. Applicants cannot select the preferred session; preschoolers are excluded, transfers prohibited, and the venue has stairs but no elevator. These are planned access rules, not proof the event occurred as scheduled, who attended, or that every eligible person could travel.',
    content_sensitivity: 'official scheduled event and access rules; no attendance inferred', claims: ['AKB15-C865'],
  },
];

const claimRows = [
  { id: 'AKB15-C858', claim: '栃木県官方頁記錄「本物の出会い 栃木」プレデスティネーションキャンペーン於2017-04-01至2017-06-30在栃木縣全域舉行，主題包括花、食、溫泉及歷史文化。這確認地方觀光活動的年代和範圍，並不證明角色或Team 8成員實際參加。', source_ids: ['AKB15-S860'], event_date: '2017-04-01/2017-06-30', known_since: null, date_precision: 'The prefecture page was updated 2017-09-28 and retrospectively states the campaign dates.', verification_status: 'verified_official_prefecture_retrospective; individual participation_not_inferred', claim_type: 'TOCHIGI_PRE_DESTINATION_CAMPAIGN', module: 'REGIONAL_CULTURE_AND_MEDIA', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official event metadata paraphrased' },
  { id: 'AKB15-C859', claim: 'Team 8官方2017-03-19公告稱本田仁美及清水麻璃亜出演「恋とちドライブ！」CM，預定4月3日起於栃木テレビ「イブニング6plus」及栃木縣內八家Toyota租車店播放。這是地域廣告路徑的預定安排；本批沒有查到廣告實際播出紀錄或玩家看見證據。', source_ids: ['AKB15-S859'], event_date: '2017-03-19', scheduled_event_date: '2017-04-03 onward', known_since: '2017-03-19', date_precision: 'March 19 is the notice date; April 3 onward is the scheduled start.', verification_status: 'verified_official_schedule; final_airings_and_individual_exposure_unknown', claim_type: 'TEAM8_TOCHIGI_LOCAL_TOURISM_CM_SCHEDULE', module: 'REGIONAL_MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'announcement paraphrased; no CM mirrored' },
  { id: 'AKB15-C860', claim: 'Team 8官方2017-03-31頁預告本田仁美繼續在栃木テレビ「イブニング6plus」介紹栃木景點，首回預定2017-04-06、之後每週四；該台節目時段為平日18:00–19:00，公告把本田單元標為木曜日。這只確認固定單元排程，不推定每週均播出或玩家可收看。', source_ids: ['AKB15-S861'], event_date: '2017-03-31', scheduled_event_date: '2017-04-06 and weekly Thursdays thereafter (schedule notice only)', known_since: '2017-03-31', date_precision: 'Notice date and scheduled first appearance are stated separately.', verification_status: 'verified_official_regular_slot_announcement; episode_by_episode_completion_unknown', claim_type: 'HONDA_TOCHIGI_TV_REGULAR_CORNER_SCHEDULE', module: 'REGIONAL_MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'schedule paraphrased' },
  { id: 'AKB15-C861', claim: 'ホテルエピナール那須官方2017-10-07播後文章以標題及內文記錄酒店於10月5日栃木テレビ「AKB48 Team 8 本田仁美の恋とち」節目被介紹，內容包括本田體驗度假日、設有吊床的家庭客房、酒店午餐及甜品餐車選項。這是被介紹商戶的第一方報告，能支持一集播出及其主題，不是完整逐字稿或觀眾反應調查。', source_ids: ['AKB15-S862'], event_date: '2017-10-05', known_since: '2017-10-07', date_precision: 'Hotel article published October 7 and identifies the TV broadcast as October 5.', verification_status: 'featured_business_first_party_report_confirms_dated_broadcast_and_segment_subject; viewer_reach_unknown', claim_type: 'HONDA_TOCHIGI_TV_HOTEL_SEGMENT', module: 'GROUP_MEDIA_EVENT', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'segment paraphrased; promotional source limitation stated' },
  { id: 'AKB15-C862', claim: 'Team 8官方2017-03-29公告預告山本瑠香在テレビ和歌山《マエオカテツヤの日々良好》的月度預錄單元「瑠香のCAFE TRIP」出現，和電視台瀬村奈月及和歌山トヨペット職員到縣內咖啡店；首回預定2017-04-15。公告本身只證明預定出演與格式，未證明播出。', source_ids: ['AKB15-S863'], event_date: '2017-03-29', scheduled_event_date: '2017-04-15', known_since: '2017-03-29', date_precision: 'March 29 notice and April 15 planned first episode are distinct.', verification_status: 'verified_official_schedule; first_broadcast_not_confirmed_by_notice', claim_type: 'YAMAMOTO_WAKAYAMA_CAFE_TRIP_SCHEDULE', module: 'REGIONAL_MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'announcement paraphrased' },
  { id: 'AKB15-C863', claim: '一位和歌山觀眾的Ameba網誌在頁面日期未顯示的情況下，回憶「4月15日」《マエオカテツヤの日々良好》及「瑠香のCAFE TRIP」單元，稱自己看了影片、覺得單元有趣，並寫到DOLCE e CAFFE ARANCIA。因官方2017-03-29公告也將首回排在4月15日，這是與2017排程相符的單一觀眾播後回憶；年份仍由交叉脈絡推定，不能作為電視台正式播後紀錄、公開回看服務、普遍觀眾反應或收視量證據。', source_ids: ['AKB15-S864', 'AKB15-S863'], event_date: '2017-04-15', known_since: null, date_precision: 'The blog refers to an April 15 broadcast but its own publication date is not displayed; matching 2017 year is cross-context inference from the official March 29 schedule.', verification_status: 'single_viewer_first_person_report; publication_date_unknown; 2017_episode_match_supported_by_context_not_station_archive', claim_type: 'YAMAMOTO_WAKAYAMA_CAFE_TRIP_SINGLE_VIEWER_RECOLLECTION', module: 'GROUP_MEDIA_EVENT', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'paraphrased single-viewer report; no quoted passage or generalization' },
  { id: 'AKB15-C864', claim: 'Team 8官方2017-03-28公告稱清水麻璃亜訪談預定刊於FM GUNMA免費節目指南《STAY TUNED!》，紙本自3月31日起在群馬縣內陸續派發，網上版預定4月初刊出；公告提及訪談會談及喜愛偶像的音樂履歷及Team 8自我liner notes。沒有取得正式期號或檔案，故只記刊載計畫，不確認實際內容、派發完成或玩家取得。', source_ids: ['AKB15-S865'], event_date: '2017-03-28', scheduled_event_date: '2017-03-31 print distribution; early April web edition planned', known_since: '2017-03-28', date_precision: 'Notice date, planned paper distribution and planned web availability are separate.', verification_status: 'verified_official_publication_schedule; issue_contents_and_access_unverified', claim_type: 'SHIMIZU_FM_GUNMA_PRINT_GUIDE_INTERVIEW_SCHEDULE', module: 'REGIONAL_PRINT_MEDIA', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'announcement paraphrased; issue not mirrored' },
  { id: 'AKB15-C865', claim: 'Team 8官方2017-01-23公告預告3月19日在宇都宮舉行兩場全站立「恋とち」免費活動，岡部麟、本田仁美、清水麻璃亜、髙橋彩音、小田えりな及佐藤栞列為預定出演者；每場200名，申請多時以電郵抽選，申請者不能選擇場次，未就學兒童不可入場；場地沒有升降機、須行樓梯。這些是公告內的資格／無障礙／時間條件，完成活動和實際到場狀況未核。', source_ids: ['AKB15-S866'], event_date: '2017-01-23', scheduled_event_date: '2017-03-19 15:00 and 18:00 performances', known_since: '2017-01-23', date_precision: 'Announcement date is separate from two planned performance times.', verification_status: 'verified_official_event_schedule_and_access_rules; completion_and_attendance_unknown', claim_type: 'TOCHIGI_FREE_EVENT_LOTTERY_ACCESS_SCHEDULE', module: 'LIVE_EVENT_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'ticket/access rules paraphrased; no participant list inferred' },
];

const actualRows = [
  { name: '本田仁美', date: '2017-10-05', sourceIds: ['AKB15-S862'], claimIds: ['AKB15-C861'], eventId: 'akb-2017-tochigi-tv-koitochi-hotel-episode-20171005', topic: 'akb_2017_tochigi_tv_koitochi_hotel_episode', kind: 'hotel_reported_local_tv_episode_participation', role: '本田仁美在ホテルエピナール那須介紹段落中體驗酒店設施；細節只按酒店自家播後文章歸因。', knownSince: '2017-10-07', count: true, status: 'A featured-business first-party report identifies her in the dated episode; no general audience response or individual reception inferred.' },
  { name: '山本瑠香', date: '2017-04-15', sourceIds: ['AKB15-S863', 'AKB15-S864'], claimIds: ['AKB15-C863'], eventId: 'akb-2017-wakayama-cafe-trip-viewer-reported-20170415', topic: 'akb_2017_wakayama_cafe_trip_single_reported_episode', kind: 'single_viewer_reported_local_tv_episode_participation', role: '單一觀眾網誌回憶「瑠香のCAFE TRIP」播出；報告提到和歌山市咖啡店，但不視為正式電視台播後紀錄。', knownSince: null, count: true, status: 'The official notice scheduled her VTR; one viewer report describes the April 15 episode. The blog publication date is unknown and 2017 alignment is contextual.' },
];

const scheduledPeople = [
  { name: '岡部麟', role: 'Scheduled guest, Tochigi special event; attendance not verified.' },
  { name: '本田仁美', role: 'Scheduled Tochigi representative, special event; attendance not verified.' },
  { name: '清水麻璃亜', role: 'Scheduled Gunma representative, special event; attendance not verified.' },
  { name: '髙橋彩音', role: 'Scheduled guest, Tochigi special event; attendance not verified.' },
  { name: '小田えりな', role: 'Scheduled guest, Tochigi special event; attendance not verified.' },
  { name: '佐藤栞', role: 'Scheduled guest, Tochigi special event; attendance not verified.' },
];
const scheduledMembers = scheduledPeople.map((person) => roster(person.name));
const allMemberRows = [
  ...actualRows.map((person, index) => {
    const identity = roster(person.name);
    return {
      id: `akb15-member-h152-${index === 0 ? 'honda-oct05' : 'yamamoto-apr15'}-${identity.id.replace(/[^A-Za-z0-9-]/g, '-')}`,
      generation: null, cohort: 'チーム8', member_id: identity.id, member_name_ja: person.name,
      event_date: person.date, known_since: person.knownSince, kind: person.kind, topic_group: person.topic,
      related_event_id: person.eventId, source_ids: person.sourceIds, claim_ids: person.claimIds,
      verification_status: person.status,
      content_sensitivity: 'public regional-media activity; paraphrased; no private member-player relationship inferred',
      member_year_counted: person.count, research_target_tier: 'team8_shared_or_attributed_regional_media_topic; no additional individual_highlight target imposed',
      participation_role: person.role,
      playability: 'research_only; regional signal, household access, schedule fit, legal replay and player reception are unknown; can encounter later, miss or skip',
      date_precision: person.name === '山本瑠香' ? 'The official schedule states April 15, 2017; one viewer blog refers to an April 15 broadcast but has no displayed publication date. Year match is contextual, not an official station result.' : 'The hotel first-party article published October 7, 2017 identifies the TV broadcast date as October 5, 2017.',
      scope_note: person.name === '山本瑠香' ? 'Count one shared corner topic supported by the schedule and a single viewer report; do not generalize the reported reaction, assert official archive status, or infer a public replay service.' : 'Count one dated regional programme topic reported by the featured hotel; do not infer weekly continuity or player reception.',
    };
  }),
  ...scheduledPeople.map((person, index) => {
    const identity = scheduledMembers[index];
    return {
      id: `akb15-member-h152-utsunomiya-scheduled-${identity.id.replace(/[^A-Za-z0-9-]/g, '-')}`,
      generation: null, cohort: 'チーム8', member_id: identity.id, member_name_ja: person.name,
      event_date: '2017-01-23', known_since: '2017-01-23', kind: 'officially_scheduled_regional_event_cast_candidate',
      topic_group: 'akb_2017_tochigi_koitochi_free_event_scheduled_cast', related_event_id: 'akb-2017-tochigi-koitochi-special-event-scheduled-20170319',
      source_ids: ['AKB15-S866'], claim_ids: ['AKB15-C865'],
      verification_status: 'Official notice lists planned cast only; event completion, substitution, personal attendance and audience access are unknown.',
      content_sensitivity: 'public event schedule; no attendance or private response inferred', member_year_counted: false,
      research_target_tier: 'scheduled_only_candidate; never count as a completed member topic or member-year', participation_role: person.role,
      playability: 'research_only; free lottery, non-selectable session time, travel, stair access and actual completion remain unresolved',
      date_precision: 'This row records a January 23 announcement for a planned March 19 event, not a dated attendance slice.',
      scope_note: 'Scheduled cast only; must not create 2017 member-year presence or be described as an appearance that occurred.',
    };
  }),
  {
    id: `akb15-member-h152-honda-regular-slot-${roster('本田仁美').id.replace(/[^A-Za-z0-9-]/g, '-')}`,
    generation: null, cohort: 'チーム8', member_id: roster('本田仁美').id, member_name_ja: '本田仁美', event_date: '2017-03-31', known_since: '2017-03-31',
    kind: 'officially_announced_regular_local_tv_slot', topic_group: 'akb_2017_tochigi_tv_koitochi_weekly_slot_schedule', related_event_id: 'akb-2017-tochigi-tv-koitochi-weekly-slot-announcement',
    source_ids: ['AKB15-S861'], claim_ids: ['AKB15-C860'], verification_status: 'Official schedule for April 6 and Thursdays thereafter; no individual episode completion implied.',
    content_sensitivity: 'public programme schedule; no reception inferred', member_year_counted: false, research_target_tier: 'scheduled_only_candidate; does not count as dated activity presence',
    participation_role: '預定擔任地方節目固定單元報道員；單元排程不等於逐集播出。', playability: 'research_only; actual later episodes, signal and personal viewing unknown',
    date_precision: 'Announcement date only; scheduled first appearance separately listed as April 6.', scope_note: 'Do not use an announced recurring slot to infer every week aired or uninterrupted activity.',
  },
  {
    id: `akb15-member-h152-shimizu-fm-guide-${roster('清水麻璃亜').id.replace(/[^A-Za-z0-9-]/g, '-')}`,
    generation: null, cohort: 'チーム8', member_id: roster('清水麻璃亜').id, member_name_ja: '清水麻璃亜', event_date: '2017-03-28', known_since: '2017-03-28',
    kind: 'officially_announced_regional_print_interview_candidate', topic_group: 'akb_2017_fm_gunma_stay_tuned_interview_schedule', related_event_id: 'akb-2017-fm-gunma-stay-tuned-interview-announcement',
    source_ids: ['AKB15-S865'], claim_ids: ['AKB15-C864'], verification_status: 'Official notice schedules an interview in the upcoming issue; issue publication and contents not independently verified.',
    content_sensitivity: 'public print/web editorial schedule; no private content inferred', member_year_counted: false, research_target_tier: 'scheduled_only_candidate; does not count as confirmed publication or member-year activity',
    participation_role: 'FM GUNMA免費節目指南預告訪談對象；刊物完成及取得未核。', playability: 'research_only; distribution, issue availability and player access unknown',
    date_precision: 'Announcement date March 28; print distribution and web issue are future scheduled dates.', scope_note: 'A publication announcement does not prove the final issue carried the planned interview.',
  },
  ...['本田仁美', '清水麻璃亜'].map((name) => {
    const identity = roster(name);
    return {
      id: `akb15-member-h152-tochigi-cm-scheduled-${identity.id.replace(/[^A-Za-z0-9-]/g, '-')}`,
      generation: null, cohort: 'チーム8', member_id: identity.id, member_name_ja: name, event_date: '2017-03-19', known_since: '2017-03-19',
      kind: 'officially_scheduled_local_tourism_cm_cast_candidate', topic_group: 'akb_2017_tochigi_koitochi_drive_cm_schedule', related_event_id: 'akb-2017-tochigi-koitochi-drive-cm-scheduled',
      source_ids: ['AKB15-S859'], claim_ids: ['AKB15-C859'], verification_status: 'Official notice names planned CM cast; final broadcast and store screening not independently verified.',
      content_sensitivity: 'public commercial schedule; viewer exposure unknown', member_year_counted: false, research_target_tier: 'scheduled_only_candidate; no completed-work or member-year credit',
      participation_role: `${name} was named in the announced CM cast; no proof of a specific airing or audience exposure is recorded.`,
      playability: 'research_only; local TV schedule, retail exposure and personal viewing unknown',
      date_precision: 'Announcement date only; planned air date April 3 onward.', scope_note: 'Do not promote a scheduled commercial to verified airing or viewer encounter.',
    };
  }),
];

const eventRows = [
  { id: 'akb-2017-tochigi-pre-destination-campaign', generation: null, group_relation: '栃木縣於2017年春季進行縣級觀光宣傳，提供本地旅遊與媒體背景。', member_ids: [], member_names_ja: [], event_date: '2017-04-01/2017-06-30', kind: 'prefecturewide_pre_destination_campaign', source_ids: ['AKB15-S860'], claim_ids: ['AKB15-C858'], verification_status: 'Official prefecture retrospective states the actual campaign dates and prefecturewide scope.', actual_attendance: 'Campaign period verified; no individual player or Team 8 member participation inferred.', playability: 'research_only; original local-travel encounter ideas are not implemented', scope_note: 'Flowers, food, hot springs and history/culture are campaign themes, not mandatory player activities.', related_event_ids: [] },
  { id: 'akb-2017-tochigi-koitochi-drive-cm-scheduled', generation: null, group_relation: '本田仁美與清水麻璃亜被列入栃木縣觀光CM的預定演出者，連結地區宣傳、電視和租車店內播放路徑。', member_ids: [roster('本田仁美').id, roster('清水麻璃亜').id], member_names_ja: ['本田仁美', '清水麻璃亜'], event_date: '2017-03-19', scheduled_event_date: '2017-04-03 onward', kind: 'team8_tochigi_tourism_cm_schedule', source_ids: ['AKB15-S859'], claim_ids: ['AKB15-C859'], verification_status: 'Official announcement names two members and schedules local TV/store distribution; actual airings not verified.', actual_attendance: 'Scheduled CM release only; broadcast logs, store screenings, audience reach and player exposure unknown.', playability: 'research_only; no commercial distribution or exposure system implemented', scope_note: 'Do not count the named CM cast as completed member work or a viewer event.', related_event_ids: ['akb-2017-tochigi-pre-destination-campaign'] },
  { id: 'akb-2017-tochigi-tv-koitochi-weekly-slot-announcement', generation: null, group_relation: '本田仁美在栃木地方電視資訊節目中的固定單元獲延續公告，播出時段落在平日黃昏。', member_ids: [roster('本田仁美').id], member_names_ja: ['本田仁美'], event_date: '2017-03-31', scheduled_event_date: '2017-04-06 and weekly Thursdays thereafter', kind: 'team8_local_tv_regular_slot_announcement', source_ids: ['AKB15-S861'], claim_ids: ['AKB15-C860'], verification_status: 'Official schedule announcement; only the separately dated October 5 episode in this batch has a source reporting actual broadcast.', actual_attendance: 'April 6 first episode and weekly recurrence are scheduled in the notice; episode-by-episode completion and reception unknown.', playability: 'research_only; schedule collisions and local signal are design candidates only', scope_note: 'Do not infer every Thursday broadcast, household reception, or player viewing.', related_event_ids: ['akb-2017-tochigi-tv-koitochi-hotel-episode-20171005'] },
  { id: 'akb-2017-tochigi-tv-koitochi-hotel-episode-20171005', generation: null, group_relation: 'ホテルエピナール那須的官方播後文章記錄一集本田仁美地方節目介紹酒店及休閒設施。', member_ids: [roster('本田仁美').id], member_names_ja: ['本田仁美'], event_date: '2017-10-05', known_since: '2017-10-07', kind: 'hotel_reported_local_tv_episode', source_ids: ['AKB15-S862'], claim_ids: ['AKB15-C861'], verification_status: 'The featured hotel’s first-party blog identifies the October 5 episode and paraphrases its own segment; it is not a full transcript or audience survey.', actual_attendance: 'Hotel report supports a completed broadcast featuring the property; the programme was not independently captured and personal audience access is unknown.', playability: 'research_only; local viewing, family outing and schedule consequences are not connected to runtime', scope_note: 'The hotel blog is promotional; report only the dated feature and subjects it identifies.', related_event_ids: ['akb-2017-tochigi-tv-koitochi-weekly-slot-announcement'] },
  { id: 'akb-2017-wakayama-cafe-trip-schedule', generation: null, group_relation: 'テレビ和歌山預告山本瑠香月度預錄單元，展示地方生活資訊與成員地方代表工作的另一種媒體路徑。', member_ids: [roster('山本瑠香').id], member_names_ja: ['山本瑠香'], event_date: '2017-03-29', scheduled_event_date: '2017-04-15', kind: 'team8_wakayama_local_tv_corner_announcement', source_ids: ['AKB15-S863'], claim_ids: ['AKB15-C862'], verification_status: 'Official Team 8 schedule notice directly opened; first episode completion is not proven by that notice.', actual_attendance: 'Monthly prerecorded corner and April 15 first date were announced; actual airing unknown from the official notice alone.', playability: 'research_only; reception, schedule fit and future episode continuity unknown', scope_note: 'The described drive and cafe visits are programme format, not proof all viewers or the player could access them.', related_event_ids: ['akb-2017-wakayama-cafe-trip-viewer-reported-20170415'] },
  { id: 'akb-2017-wakayama-cafe-trip-viewer-reported-20170415', generation: null, group_relation: '一篇和歌山觀眾網誌回憶4月15日地方節目中的「瑠香のCAFE TRIP」；只能作單一觀眾證言。', member_ids: [roster('山本瑠香').id], member_names_ja: ['山本瑠香'], event_date: '2017-04-15', kind: 'single_viewer_reported_local_tv_segment', source_ids: ['AKB15-S864', 'AKB15-S863'], claim_ids: ['AKB15-C863'], verification_status: 'One first-person blog report describes an April 15 broadcast and the corner; the blog publication date is not shown and year match is contextual against the 2017 official schedule.', actual_attendance: 'One writer says they watched a video and found the corner interesting; video source, public availability, audience size and general reception unknown.', playability: 'research_only; never generalize one person’s reported viewing or reaction', scope_note: 'Keep personal report distinct from station archive evidence; no verified replay service is asserted.', related_event_ids: ['akb-2017-wakayama-cafe-trip-schedule'] },
  { id: 'akb-2017-fm-gunma-stay-tuned-interview-announcement', generation: null, group_relation: 'FM GUNMA免費紙本節目指南預告清水麻璃亜訪談，展示地方印刷刊物和網上版本兩條可能入口。', member_ids: [roster('清水麻璃亜').id], member_names_ja: ['清水麻璃亜'], event_date: '2017-03-28', scheduled_event_date: '2017-03-31 print distribution; early April web version planned', kind: 'regional_print_web_guide_interview_announcement', source_ids: ['AKB15-S865'], claim_ids: ['AKB15-C864'], verification_status: 'Official schedule notice directly opened; the final guide issue and actual availability were not retrieved.', actual_attendance: 'Planned print/web publication only; final issue contents, distribution completion and player access unknown.', playability: 'research_only; print collection, web access and regional availability are design candidates only', scope_note: 'Do not call this a radio appearance or completed interview publication without the issue itself.', related_event_ids: [] },
  { id: 'akb-2017-tochigi-koitochi-special-event-scheduled-20170319', generation: null, group_relation: '栃木テレビ預告宇都宮免費兩場Team 8活動，以抽選、不可自選時段和場地樓梯形成不同的實際參加門檻。', member_ids: scheduledMembers.map((row) => row.id), member_names_ja: scheduledPeople.map((row) => row.name), event_date: '2017-01-23', scheduled_event_date: '2017-03-19 15:00 and 18:00 performances', kind: 'free_regional_event_lottery_schedule', source_ids: ['AKB15-S866'], claim_ids: ['AKB15-C865'], verification_status: 'Official event announcement gives two planned slots, free lottery capacity and access rules; completion and named cast attendance unknown.', actual_attendance: 'Two performances were scheduled at 15:00 and 18:00, 200 free invitations each; the notice says applicants could not choose the performance. No completion report or attendee list was found in this batch.', playability: 'research_only; travel, lottery outcome, schedule conflict and step-free access not represented in runtime', scope_note: 'Venue has stairs and no elevator per the notice. Do not infer any named member’s attendance or imply all applicants received an invitation.', related_event_ids: ['akb-2017-tochigi-pre-destination-campaign'] },
];

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of eventRows) addExact(events, row, 'group event');
for (const row of allMemberRows) addExact(memberEvents, row, 'member event');

function addPresence(person, eventDate, sourceIds, description) {
  person.source_ids ??= [];
  sourceIds.forEach((id) => appendUnique(person.source_ids, id));
  person.membership_years_verified ??= [];
  appendUnique(person.membership_years_verified, Number(eventDate.slice(0, 4)));
  person.membership_years_verified.sort((a, b) => a - b);
  person.membership_intervals_verified ??= [];
  let interval = person.membership_intervals_verified.find((row) => row.activity_presence_at === eventDate);
  if (!interval) {
    interval = { valid_from: null, valid_to: null, activity_presence_at: eventDate, interval_type: description, source_ids: [], verification_status: 'dated_public_activity_presence_only; formal accession, departure, and continuous interval not inferred', scope: 'This date-specific regional media record supports activity presence on one date only; it does not establish formal membership start/end or uninterrupted service.' };
    person.membership_intervals_verified.push(interval);
  }
  interval.source_ids ??= [];
  sourceIds.forEach((id) => appendUnique(interval.source_ids, id));
}
for (const row of actualRows) addPresence(roster(row.name), row.date, row.sourceIds, row.kind);

const matrixRow = {
  id: 'H152', subject: '2017年Team 8栃木、和歌山與群馬地方媒體：電視、CM、紙本指南及免費抽選活動', year_range: '2017',
  claim_ids: claimRows.map((row) => row.id), claim_source: pack + '/claims.json',
  research_status: 'Official schedules, one prefectural campaign retrospective, a featured hotel’s report of Honda Hitomi’s October 5 episode, and one viewer’s undated blog recollection of Yamamoto Ruka’s April 15 corner are kept at separate evidence levels. The Tochigi CM, regular weekly slot, FM Gunma guide issue and Utsunomiya event remain schedule-only. Regional access, actual household viewing, and the player’s participation are unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Accept one dated Honda Hitomi regional-TV member-year topic from the hotel first-party October 7 report about the October 5 episode. Accept Yamamoto Ruka’s April 15 corner only as one viewer-reported recollection matched contextually to the official 2017 schedule; its blog publication date and public replay source remain unknown. Keep the March 19 CM, April 6 weekly-slot notice, FM GUNMA print/web issue and free Utsunomiya lottery event as scheduled-only; scheduled cast rows do not count as completed member topics or activity presence. Record the 2017 Tochigi campaign dates from the prefecture retrospective. Preserve individual exposure, local signal, work/school schedule, lottery result, mobility access, and later discovery as unknown or research-only branches; no runtime, save, replay or engine changes.',
  evidence: [...claimRows.map((row) => pack + '/claims.json#' + row.id), ...sourceRows.map((row) => pack + '/sources.json#' + row.id), ...eventRows.map((row) => pack + '/events.json#' + row.id), ...allMemberRows.map((row) => pack + '/member-events.json#' + row.id), 'docs/research/akb-2017-regional-media-h152.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. One local hotel reports a completed Honda segment; one blog provides a single viewer’s recollection for Yamamoto with unknown publication date. Advertisements, recurring slots, guide publication and event cast stay scheduled-only unless a completion source is found.',
};
addExact(matrix.rows, matrixRow, 'history matrix');
matrix.date = '2026-10-28';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

for (const [path, value] of [
  [pack + '/sources.json', sources], [pack + '/claims.json', claims], [pack + '/events.json', events],
  [pack + '/member-events.json', memberEvents], [chronology + '/staged-members.json', staged],
  ['config/qa/history-interaction-matrix.json', matrix],
]) write(path, value);

const report = `# H152｜2017年Team 8栃木、和歌山與群馬地方媒體入口

**研究日期：2026-10-28｜資料截點：2017年度事件｜狀態：research-only**

這批沿H151的地方電台研究，對照栃木、和歌山、群馬三種地方媒體路徑：栃木的黃昏電視節目與觀光CM、和歌山的月度咖啡探訪VTR、群馬的免費紙本節目指南。另核一場宇都宮免費抽選活動的名額、時段和場地限制。研究把公告、播後來源與單一觀眾回憶分開；同一頁能證明某安排，並不等於角色當時看過、參加過或取得內容。

## 可確認的活動與媒體內容

- **栃木觀光活動**：[栃木縣官方頁](https://www.pref.tochigi.lg.jp/culture/event/226.html)回顧「本物の出会い 栃木」プレデスティネーションキャンペーン於2017年4月1日至6月30日在縣內全域舉辦，主題包括花、食、溫泉、歷史與文化。此背景能支援地方旅行或家庭出遊遭遇，但不能推定玩家參加。
- **預定CM**：[Team 8官方公告](https://www.akb48team8.jp/news/kanto/20170319-452579068603931.php)列本田仁美、清水麻璃亜出演「恋とちドライブ！」，預定4月3日起於栃木テレビ「イブニング6plus」及八家栃木Toyota租車店播放。這是發布計畫，本批沒有找到播後紀錄或可確認的廣告檔。
- **本田仁美固定單元排程**：[Team 8官方延續公告](https://www.akb48team8.jp/news/kanto/20170331-964946665077119.php)寫明她在「イブニング6plus」介紹栃木推薦地點，首回預定4月6日、之後每週四，節目為平日18:00–19:00。不能從這張公告推定每一週都播出。
- **本田仁美一集播後內容**：[ホテルエピナール那須官方酒店文章](https://www.epinard.jp/blog/12253)於2017年10月7日發文，題目及內文記錄10月5日「本田仁美の恋とち」介紹酒店。商戶稱節目安排她體驗度假日，包括帶吊床的家庭客房、午餐及甜品餐車。這能核對一集節目和酒店自述內容，但來源有自身宣傳目的，不是完整逐字稿或收視調查。
- **和歌山單元排程及個別觀眾回憶**：[Team 8官方公告](https://www.akb48team8.jp/news/kansai/20170329-986882900262921.php)預告山本瑠香在テレビ和歌山月度單元「瑠香のCAFE TRIP」以預錄VTR到縣內咖啡店，首回排在4月15日。另有一位[和歌山觀眾的網誌](https://ameblo.jp/ayusa19930711/entry-12267070946.html)提到4月15日節目，說自己看了影片並覺得該單元有趣，也記下DOLCE e CAFFE ARANCIA。該網誌頁面未顯示刊載日期；年份與官方2017排程相符但屬脈絡配對，不能稱電視台正式播後紀錄，也不能把單一感想擴大成普遍反應或證明當時有公開回看服務。
- **群馬紙本／網上指南**：[Team 8官方公告](https://www.akb48team8.jp/news/kanto/20170328-304501991513942.php)預告清水麻璃亜訪談將刊於FM GUNMA免費指南《STAY TUNED!》，紙本自3月31日起在群馬縣內派發、網上版預定4月初刊出；公告提及偶像音樂履歷與Team 8自我liner notes。本批沒有取得正式期號或檔案，因此只記安排，不能確認成刊內容或玩家拿到指南。
- **免費但有抽選門檻的現場**：[Team 8官方活動公告](https://www.akb48team8.jp/news/kanto/20170123-169333378345241.php)預告2017年3月19日在宇都宮有兩場全站立活動，每場200名、免費；申請多時以電郵抽選，申請者不能指定場次。未就學兒童不可入場，場地沒有升降機、須行樓梯。六名Team 8成員只是預定名單；本批沒有找到活動完成報告或實際到場名單。

## 可以形成的玩家遭遇草稿

以下是原創設計推論，不是當年玩家證言，也沒有接入遊戲：

1. **放學後的栃木電視時段**：住在栃木而且家中開電視的角色可能遇到本田的地方情報單元；當時補習、打工或輪班的人可能只聽家人提過地名。選項可以是停下來看、錯過後不追、把地點記入生活記憶，或過幾年才從文章認識。每週排程不能變成固定每週必彈。
2. **家庭旅遊與粉絲旅遊重疊**：觀光宣傳介紹花、食、溫泉或歷史景點，角色可能純粹因家人旅行而到訪，之後才發現與節目／CM有關；也可能只把它當作普通旅行。旅行不保證看見拍攝地，亦不自動增加粉絲度。
3. **和歌山本地話題**：一名學生可能在同學間聽到咖啡店或單元名稱，成年人可能在家看地方資訊節目；角色也可不熟AKB、只記得店名、從別人的轉述得知，或完全沒接觸。現有網誌只代表一位觀眾，不能作群體熱度參數。
4. **紙本遇見與數位遇見不同步**：角色在群馬的書店、廣播站或便利店可能拿到指南，外地人或海外玩家可能只在較後時間看見文章；但官方公告不是刊物存檔，不能假裝完整線上內容當時已可取用。
5. **免費抽選也不等於容易參加**：角色可報名並承受抽不中或不能選場次的結果；也可因交通、學業、工作、家長安排、站立觀演、樓梯通道或不想參加而放棄。缺席不扣忠誠，抽中也不自動代表已到場。

任何玩家分支要以當時地域、可接觸渠道、家庭設備、年齡、收入、班表與移動條件生成；目前這些分支只作研究草稿。成員公開工作可以成為共享團體題材，不為每個人捏造獨立名場面、私人性格或對粉絲回應。

## 入庫與限制

- 新增8個來源（S859–S866）、8項主張（C858–C865）、8個團體事件及12筆成員事件候選。
- 12筆成員列中只有本田仁美10月5日節目及山本瑠香4月15日單一觀眾回憶列為日期限定的來源支持題材；山本的網誌刊載日期未知，仍保留單一觀眾證言層級。免費活動六人、CM兩人、本田固定單元與清水紙本訪談均是公告／排程候選，不新增在籍年。
- 本田仁美新增一個來源支持的2017人年；山本瑠香已有2017人年，本批只增一個不同題材。整體人年母數仍unknown。
- 栃木CM實際播出、每週地方節目完整集數、和歌山電視台原始播後記錄、FM GUNMA實際指南期號、宇都宮活動完成與參加名單、三地訊號覆蓋及玩家個人接觸均未核。
- 全部內容research-only；runtime／存檔／replay／0.11凍結線未改。

資料位置：S859–S866、C858–C865、團體事件及成員候選列均在 \`${pack}/\`；H152位於 \`config/qa/history-interaction-matrix.json\`。
`;
write('docs/research/akb-2017-regional-media-h152.md', report);

const result = {
  batch: 'H152', sources_added: sourceRows.length, claims_added: claimRows.length,
  group_events_added: eventRows.length, member_event_rows_added: allMemberRows.length,
  actual_activity_topics: actualRows.length, scheduled_only_member_candidates: allMemberRows.length - actualRows.length,
  source_ids: sourceRows.map((row) => row.id), claim_ids: claimRows.map((row) => row.id),
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks,
  research_only: true, runtime_changed: false,
};
write('output/r15-h152-apply-summary.json', result);
console.log(JSON.stringify({ batch: 'H152', source_count: sources.length, claim_count: claims.length, group_event_count: events.length, member_event_count: memberEvents.length, result }));

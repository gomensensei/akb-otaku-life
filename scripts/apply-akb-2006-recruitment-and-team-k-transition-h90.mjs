import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const write = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};
const base = 'data/research/2026-10-25-akb-milestones/';

const sources = [
  {
    id: 'AKB15-S541', title: 'AKB48 Official Blog：「テレビ電話オーディション結果」',
    url: 'https://ameblo.jp/akihabara48/entry-10009255927.html', published_at: '2006-02-19T17:45:28+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished gives 2006-02-19 17:45:28 JST.',
    retrieved_at: '2026-10-26', source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'Direct official post: the second-stage video-phone audition took place that day at five unnamed locations; 11,892 application entries yielded 131 document-stage passes; 54 advanced from 13:00 video-phone interviews to the next week’s final. The post announces a V Live stream for the final. Entries are not a verified count of unique people; applicant identities, venue names, eligibility, and regional service access are unspecified.',
    content_sensitivity: 'public_audition_process; applicant identities are not listed', claims: ['AKB15-C529'],
  },
  {
    id: 'AKB15-S542', title: 'AKB48 Official Blog：「最終審査」',
    url: 'https://ameblo.jp/akihabara48/entry-10009500836.html', published_at: '2006-02-26T22:37:37+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished gives 2006-02-26 22:37:37 JST.',
    retrieved_at: '2026-10-26', source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'Direct official post: final selection began 08:30 at an unnamed Tokyo location; morning dance and afternoon singing assessments; 19 people were provisionally selected from 11,892 entries. The post mentions V Live viewers and says it was still unknown how many would take the April stage. No names, unique-applicant denominator, public entry or regional access is established.',
    content_sensitivity: 'public_audition_process; no candidate identity inferred', claims: ['AKB15-C530'],
  },
  {
    id: 'AKB15-S543', title: 'AKB48 Official Blog：「登竜門」',
    url: 'https://ameblo.jp/akihabara48/entry-10009535226.html', published_at: '2006-02-27T22:31:04+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished gives 2006-02-27 22:31:04 JST.',
    retrieved_at: '2026-10-26', source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'The official author calls the theater a gateway for aspiring performers, says provisional passers would start lessons for the April stage and describes continued theater performances as a future operating principle. This is official author framing, not measured fan consensus or a quote from unnamed candidates.',
    content_sensitivity: 'official_group_position_and_audition_context', claims: ['AKB15-C531'],
  },
  {
    id: 'AKB15-S544', title: 'AKB48 Official Blog：「宇佐美友紀卒業」',
    url: 'https://ameblo.jp/akihabara48/entry-10010521916.html', published_at: '2006-03-24T10:01:48+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished gives 2006-03-24; the post says the announcement occurred at the previous evening performance.',
    retrieved_at: '2026-10-26', source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'The post says 宇佐美友紀 announced on Mar. 23 that she would graduate after her last performance that month and asks fans to send her off on Mar. 31. It describes her stated interest in MC work and says she first applied seeking MC work before taking the member audition. The post gives no formal accession date or direct line-up confirmation of her Mar. 31 attendance.',
    content_sensitivity: 'public_professional_statement_and_departure_announcement; no private motive inferred',
    claims: ['AKB15-C15', 'AKB15-C534'],
  },
  {
    id: 'AKB15-S545', title: 'AKB48 Official Blog：「千秋楽」',
    url: 'https://ameblo.jp/akihabara48/entry-10010782812.html', published_at: '2006-03-31T10:18:55+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished gives 2006-03-31 10:18:55 JST.',
    retrieved_at: '2026-10-26', source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'At 10:00 the official account reports 300 people in line for the first AKB48 Theater senshuraku. It says cancellation-wait numbered slips and numbered commemorative paper tickets resembling opening tickets were distributed, and that the cafe would show the performance on a monitor. It does not identify a full stage cast; the queue is not attendance or an entry guarantee.',
    content_sensitivity: 'public_event_access_observation; queue count attributed to official post',
    claims: ['AKB15-C15', 'AKB15-C535'],
  },
  {
    id: 'AKB15-S546', title: 'AKB48 Official Blog：「4月からの新体制」',
    url: 'https://ameblo.jp/akihabara48/entry-10010676688.html', published_at: '2006-03-28T16:45:14+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished gives 2006-03-28 16:45:14 JST.',
    retrieved_at: '2026-10-26', source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'The post says 17 of 19 provisional candidates completed about a month of lessons and were to take the stage Apr. 1. It describes current members as A and new members as K; planned A days Mon/Wed/Fri/Sun and K Tue/Thu/Sat, subject to media/event changes. The official explanation says the arrangement was intended to make health management and school balance easier; this is stated purpose, not measured outcomes. It schedules K introductions Apr. 1–12, maintenance closures Apr. 13–14, and A’s new stage Apr. 15.',
    content_sensitivity: 'official_schedule_and_work-school-policy_statement', claims: ['AKB15-C532'],
  },
  {
    id: 'AKB15-S547', title: 'AKB48 Official Blog：「チーム編成及びAKB48概念について」',
    url: 'https://ameblo.jp/akihabara48/entry-10010723578.html', published_at: '2006-03-29T19:57:21+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished gives 2006-03-29 19:57:21 JST.',
    retrieved_at: '2026-10-26', source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'The post says the project earlier described popularity voting as one reference for first-/second-tier selection and turnover. It then says the results of voting through February were referenced for units and positions of A’s new Apr. 15 stage. It gives no ballot, totals, individual causal effects, or claim that the A/K roster was selected by vote. This local poll is distinct from the 2009 single-selection election.',
    content_sensitivity: 'official_local_fan-input-mechanism; no vote totals or individual effects', claims: ['AKB15-C533'],
  },
  {
    id: 'AKB15-S548', title: 'AKB48公式ディスコグラフィー：Team K 1st stage「PARTYが始まるよ」',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=6', published_at: null,
    publication_date_status: 'Current official catalog identifies a 2013-01-01 recording release; original page publication/update time is not displayed.',
    retrieved_at: '2026-10-26', source_level: 'A_official_archive_directly_accessed',
    observed_via: 'The current official catalog lists Team K 1st stage performance periods Apr. 1–Jul. 5 and a revival Nov. 8–Dec. 14, 2006; it names 16 recording members. Recording credits are not proof of the full Apr. 1 opening-night cast or attendance on every date.',
    content_sensitivity: 'official_historical_stage_and_recording_metadata', claims: ['AKB15-C536'],
  },
  {
    id: 'AKB15-S549', title: '日刊スポーツ：「AKB10年の歴史を振り返る／写真特集」',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/1574749.html', published_at: '2015-12-09T19:12:00+09:00',
    publication_date_status: 'Direct article displays 2015-12-09 19:12 JST.',
    retrieved_at: '2026-10-26', source_level: 'B_retrospective_news_timeline_directly_accessed',
    observed_via: 'The tenth-anniversary timeline says the Feb. 26, 2006 second-generation audition selected 19 and names 大島優子 among them. This later source identifies one person but is not contemporaneous public knowledge; it does not give all 19 names or a formal affiliation date.',
    content_sensitivity: 'retrospective_public_member_cohort_history; no complete roster inferred', claims: ['AKB15-C537'],
  },
];

const claims = [
  {
    id: 'AKB15-C529',
    claim: 'AKB48官方Blog於2006-02-19記第二次選拔的電視電話審查在全國五個未具名地點進行；原文稱11,892通應募中131人通過書面審查，當日13時開始的電視電話審查再選出54人進入翌週最終審查，並預告Vライブ直播。11,892通是應募件數，不確認獨立應募人數；場地名稱、姓名、入圍概率及海外服務可用性均未提供。',
    source_ids: ['AKB15-S541'], event_date: '2006-02-19', known_since: '2006-02-19',
    date_precision: 'Direct official post is dated 2006-02-19 17:45 JST; it describes that day’s 13:00 process.',
    verification_status: 'direct_contemporary_official_process_report; entries_not_unique_people; venue_names_and_candidates_unknown',
    scope: 'A player can encounter the official notice or announced stream only if place, media access and schedule permit. Do not assume fans could enter interview sites or that V Live worked in every region; player cannot alter audition outcomes.',
  },
  {
    id: 'AKB15-C530',
    claim: 'AKB48官方Blog於2006-02-26記最終審查在都內未具名地點08:30開始，上午舞蹈、下午歌唱，從11,892通應募中暫定19人合格。官方作者說當時仍不知道多少人能登上4月舞台。原文「暫定」與後續17人上台須分開，不能把19直接當完整加入名冊。',
    source_ids: ['AKB15-S542'], event_date: '2006-02-26', known_since: '2006-02-26',
    date_precision: 'Direct official post is dated 2006-02-26 22:37 JST and describes that day’s assessment.',
    verification_status: 'direct_contemporary_official_final_stage_report; 19_provisional_candidates; april_stage_count_unknown_at_publication',
    scope: 'The post mentions V Live viewing but does not establish regional technical access, public entry, full roster or each applicant’s later status.',
  },
  {
    id: 'AKB15-C531',
    claim: 'AKB48官方Blog於2006-02-27說前一天暫定合格者將開始舞蹈及歌唱課程，並說4月劇場舞台人數待後續；官方撰文者稱劇場是有志者的「登竜門」，也表示希望大舞台後仍保留日常劇場公演。這是官方作者理念，不是候選者自述、粉絲普遍意見或已驗證的未來承諾。',
    source_ids: ['AKB15-S543', 'AKB15-S542'], event_date: '2006-02-27', known_since: '2006-02-27',
    date_precision: 'Direct post dated 2006-02-27 22:31 JST refers to the prior day’s provisional result.',
    verification_status: 'direct_contemporary_official_author_framing_and_rehearsal_plan',
    scope: 'Attribute the gateway metaphor to the official post; do not make every fan share it or award personal access to unnamed candidates.',
  },
  {
    id: 'AKB15-C532',
    claim: 'AKB48官方Blog於2006-03-28公布新體制：2月末19名暫定合格者中17名完成約一個月課程，預定4月1日起登上劇場；當時以現有成員組成A、新成員組成K並實施兩隊制。公告列A預定週一、三、五、日，K週二、四、六，採訪或活動時可調整；官方表示此安排旨在較易兼顧健康管理和學業，這是制度目的而非成員結果。K的4月1–12日公演為お披露目期間，4月13–14日維修休館，A新公演預定4月15日。',
    source_ids: ['AKB15-S546'], event_date: '2006-03-28/2006-04-15', known_since: '2006-03-28',
    date_precision: 'Direct announcement published 2006-03-28 16:45 JST; April dates are announced plans.',
    verification_status: 'direct_contemporary_official_schedule_and_stated_work_school_rationale; not measured outcomes',
    scope: 'Use the day pattern for optional player scheduling, but do not infer ticket access, travel, work leave or actual school outcomes. The plan could change for other events.',
  },
  {
    id: 'AKB15-C533',
    claim: 'AKB48官方Blog於2006-03-29追述計畫早期曾以人氣投票等作一、二軍選拔／更換參考；同文說2月末前的投票結果有參考於4月15日Team A新公演的unit編成與站位。沒有公開票數、個人排名或量化因果，也沒有說這次投票決定A/K隊員；此劇場機制與2009唱片選拔總選舉不同。',
    source_ids: ['AKB15-S547'], event_date: '2006-01-25/2006-04-15', known_since: '2006-03-29',
    date_precision: 'Clarification is dated 2006-03-29 19:57 JST; the poll’s start is only described as late January.',
    verification_status: 'direct_contemporary_official_description; ballot dates and results incomplete',
    scope: 'Keep theater input, stage arrangement and later senbatsu election distinct. Do not invent votes, rankings, individual position changes or player influence.',
  },
  {
    id: 'AKB15-C534',
    claim: 'AKB48官方Blog於2006-03-24報道宇佐美友紀在前一晚劇場公演宣布月底畢業，並邀請粉絲於3月31日送別；文章稱她原本想做MC，曾以MC工作意願應徵，後被邀作為成員參加甄選，並希望磨練主持／說話工作。這是官方公開說明，不延伸未刊出的私人理由或所有粉絲反應。',
    source_ids: ['AKB15-S544'], event_date: '2006-03-23/2006-03-31', known_since: '2006-03-24',
    date_precision: 'Direct post published 2006-03-24 and reports a previous-evening announcement and Mar. 31 send-off plan.',
    verification_status: 'direct_contemporary_official_graduation_announcement_and_public_career_context',
    scope: 'The Mar. 31 send-off is a plan here; exact last-performance attendance and formal interval are separate. Player can learn from the post, hear it if present, or miss it.',
  },
  {
    id: 'AKB15-C535',
    claim: 'AKB48官方Blog於2006-03-31 10:18 JST記錄早上10時劇場外有300人排隊等候當日「劇場初の千秋楽」；同文說發放キャンセル待ち整理券及附通號的紀念紙票，咖啡廳會以螢幕播放公演。這是官方隊伍觀察和安排公告，不能當成300人入場、獨立人數、保證進場、完整cast，亦不點名宇佐美當日舞台出席。',
    source_ids: ['AKB15-S545'], event_date: '2006-03-31', known_since: '2006-03-31',
    date_precision: 'Direct official post published 10:18 JST reports the 10:00 queue and same-day arrangements.',
    verification_status: 'direct_contemporary_official_queue_and_access_notice; unique_people_entry_success_and_cast_unknown',
    scope: 'A player may arrive early, use the cafe monitor if eligible, or miss the event for school/work. No admission odds, cafe terms or entry guarantee is given.',
  },
  {
    id: 'AKB15-C536',
    claim: 'AKB48官方現行ディスコグラフィー追記Team K 1st stage「PARTYが始まるよ」公演期為2006-04-01至2006-07-05，另列2006-11-08至12-14再演，CD發售日為2013-01-01並列16名收錄成員。收錄名單不是2006-04-01初日完整出演證據；17名完成課程將登台的同期公告口徑也不能直接等同16名錄音者。',
    source_ids: ['AKB15-S548', 'AKB15-S546'], event_date: '2006-04-01/2006-07-05', known_since: '2006-03-28',
    date_precision: 'Official schedule announced Mar. 28; current catalog retrospectively lists stage periods and credits.',
    verification_status: 'contemporary_official_opening_schedule_crosschecked_with_official_stage_catalog; opening_cast_unknown',
    scope: 'Use as a Team K stage arc, not a per-member roll call or proof each recording member performed opening night. Ticket terms and player attendance remain unknown.',
  },
  {
    id: 'AKB15-C537',
    claim: '日刊スポーツ2015-12-09十周年回顧列2006-02-26第二期甄選19名合格，並以大島優子等人為例。同期AKB官方Blog只稱19名「暫定合格」而未列姓名；此回顧只支持後來媒體將大島辨認為其中一員，不能倒填成2006年當時所有讀者已知、完整錄取名冊、正式入籍日或確切初日出演。',
    source_ids: ['AKB15-S549', 'AKB15-S542'], event_date: '2006-02-26', known_since: '2015-12-09',
    date_precision: 'Retrospective article published 2015-12-09 19:12 JST; underlying audition is dated Feb. 26, 2006.',
    verification_status: 'later_retrospective_names_one_member_in_provisional_19; contemporary_public_identity_date_unknown',
    scope: 'This is a later biography/memory route; do not reveal her identity to a 2006 player using an unnamed official notice.',
  },
];

const events = [
  {
    id: 'akb-2006-second-generation-video-phone-audition-stage', generation: 2, member_ids: [], member_names_ja: [],
    event_date: '2006-02-19', known_since: '2006-02-19', kind: 'second_generation_video_phone_audition_progress',
    source_ids: ['AKB15-S541'], claim_ids: ['AKB15-C529'],
    verification_status: 'direct_official_process_report; five locations unnamed; entries not unique people; candidate roster unknown',
    actual_attendance: 'No public fan attendance is established. The official post reports five unnamed audition locations and an announced V Live stream.',
    playability: 'research_only; no stream availability or fan attendance system implemented',
    scope_note: 'A player may see the announcement only if their channel, place and schedule permit. Do not invent venue names, identities, selection odds or international streaming access.',
  },
  {
    id: 'akb-2006-second-generation-final-audition', generation: 2, member_ids: [], member_names_ja: [],
    event_date: '2006-02-26', known_since: '2006-02-26', kind: 'second_generation_final_audition_provisional_result',
    source_ids: ['AKB15-S542', 'AKB15-S543', 'AKB15-S549'], claim_ids: ['AKB15-C530', 'AKB15-C531', 'AKB15-C537'],
    verification_status: 'official result is 19 provisional; later Nikkan timeline names Oshima; full list and disclosure timing unknown',
    actual_attendance: 'The contemporary official account does not name candidates. A 2015 retrospective later names 大島優子 as one of the 19.',
    playability: 'research_only; player cannot alter audition outcomes',
    scope_note: 'Keep 19 provisional candidates, 17 lesson completers and 16 recording credits separate. A fan may follow a later reveal, an accessible announced stream or a much later retrospective.',
  },
  {
    id: 'akb-2006-april-team-schedule-and-team-k-stage', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-04-01/2006-07-05', known_since: '2006-03-28', kind: 'two_team_theater_schedule_and_team_k_stage_period',
    source_ids: ['AKB15-S546', 'AKB15-S548'], claim_ids: ['AKB15-C532', 'AKB15-C536'],
    verification_status: 'contemporary_official_plan and retrospective stage period; opening-night cast and daily attendance not reconstructed',
    actual_attendance: 'The notice schedules K introduction from Apr. 1; the current official catalog later lists a stage period and 16 recording members.',
    playability: 'research_only; no runtime theater schedule, local access or time-off branch implemented',
    scope_note: 'The A/K weekly pattern and stated health/school rationale may shape optional player schedules. Ticket access, commute, work leave and actual school outcome are unknown.',
  },
  {
    id: 'akb-2006-local-fan-vote-used-for-stage-arrangement', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-01/2006-04-15', known_since: '2006-03-29', kind: 'local_popularity_vote_reference_for_stage_units_and_positions',
    source_ids: ['AKB15-S547'], claim_ids: ['AKB15-C533'],
    verification_status: 'official clarification; poll opening/results not published in this batch',
    actual_attendance: 'Not an attended event; the post describes a local poll and its use as a reference for an announced stage arrangement.',
    playability: 'research_only; no ballot result or player vote mechanic implemented',
    scope_note: 'Separate the theater poll, stage arrangement and later senbatsu election. Do not invent votes, rankings, individual position effects or player influence.',
  },
  {
    id: 'akb-2006-usami-graduation-announcement-and-sendoff-plan', generation: 1, member_ids: ['akb-person:8087b2744722'], member_names_ja: ['宇佐美友紀'],
    event_date: '2006-03-23/2006-03-31', known_since: '2006-03-24', kind: 'member_graduation_announcement_and_public_sendoff_plan',
    source_ids: ['AKB15-S544', 'AKB15-S545', 'AKB15-S01', 'AKB15-S02'], claim_ids: ['AKB15-C15', 'AKB15-C534', 'AKB15-C535'],
    verification_status: 'official announcement and planned sendoff; official retrospective lists Mar. 31; individual final-stage attendance remains separate',
    actual_attendance: 'The Mar. 24 post reports her Mar. 23 announcement and asks fans to send her off Mar. 31; the queue article does not list her cast presence.',
    playability: 'research_only; no runtime graduation trigger or event-access branch implemented',
    scope_note: 'A player may read the notice, hear it only if at the show, attempt the last day if free and eligible, or miss it. Use her public MC interest without inventing a personal message.',
  },
  {
    id: 'akb-2006-first-theater-senshuraku-queue-and-monitor-notice', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-03-31', known_since: '2006-03-31', kind: 'theater_final_day_queue_and_cafe_monitor_notice',
    source_ids: ['AKB15-S545'], claim_ids: ['AKB15-C535'],
    verification_status: 'direct_official_same_day_notice; queue is not attendance; stage and member roster unnamed',
    actual_attendance: 'The official post reports 300 in line at 10:00 and announces standby slips, numbered commemorative paper tickets and cafe monitor viewing.',
    playability: 'research_only; no ticket lottery or monitor-access rules implemented',
    scope_note: 'Do not turn the queue into a guaranteed entry or crowd count. School, work, travel or family duties may prevent the player from trying.',
  },
];

const memberEvents = [
  {
    id: 'akb15-member-2006-h90-usami-graduation-and-mc-path',
    generation: 1, cohort: '1期', member_id: 'akb-person:8087b2744722', member_name_ja: '宇佐美友紀',
    event_date: '2006-03-23/2006-03-31', announcement_date: '2006-03-24', known_since: '2006-03-24',
    kind: 'official_graduation_announcement_and_public_mc_career_context',
    topic_group: '2006_usami_graduation_and_team_k_transition',
    related_event_id: 'akb-2006-usami-graduation-announcement-and-sendoff-plan',
    source_ids: ['AKB15-S544', 'AKB15-S545', 'AKB15-S01', 'AKB15-S02'],
    claim_ids: ['AKB15-C15', 'AKB15-C534', 'AKB15-C535'],
    verification_status: 'one counted public member topic; official blog reports announcement and stated MC interest; no private motive or final-stage attendance inferred',
    content_sensitivity: 'public_professional_context; no private dialogue invented',
    member_year_counted: true, research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; no runtime appearance or player-member conversation implemented',
    date_precision: 'Mar. 24 official post reports the Mar. 23 announcement; Mar. 31 sendoff was planned and the official chronology records the graduation date.',
    scope_note: 'Count one sourced 2006 topic. Keep joining date and full membership interval unknown; distinguish announcement, planned sendoff, official departure date and individually documented attendance.',
  },
  {
    id: 'akb15-member-2006-h90-oshima-second-gen-selection-retrospective',
    generation: 2, cohort: '2期', member_id: 'akb-person:1cf17106cc30', member_name_ja: '大島優子',
    event_date: '2006-02-26', announcement_date: '2015-12-09', known_since: '2015-12-09',
    kind: 'later_retrospective_names_member_among_second_generation_provisional_passers',
    topic_group: '2006_akb48_second_generation_audition_and_team_k_transition',
    related_event_id: 'akb-2006-second-generation-final-audition',
    source_ids: ['AKB15-S542', 'AKB15-S549'], claim_ids: ['AKB15-C530', 'AKB15-C537'],
    verification_status: 'one counted 2006 topic knowable retrospectively in 2015; contemporary result left all 19 unnamed; no formal accession or first-stage presence inferred',
    content_sensitivity: 'public_cohort_history; no member reaction invented',
    member_year_counted: true, research_target_tier: 'historical_kami8_priority_8_topics',
    playability: 'research_only; no runtime memory callback implemented',
    date_precision: 'Underlying audition is Feb. 26, 2006; the cited name becomes available in the Dec. 9, 2015 retrospective.',
    scope_note: 'This is a later biography/memory route only; do not reveal 大島優子’s identity to a 2006 player from the contemporary unnamed result.',
  },
];

const claimRows = read(base + 'claims.json');
const c15 = claimRows.find((row) => row.id === 'AKB15-C15');
if (!c15) throw new Error('Existing official chronology claim AKB15-C15 was not found.');
c15.source_ids = [...new Set([...(c15.source_ids ?? []), 'AKB15-S544', 'AKB15-S545'])];
c15.known_since = '2006-03-24';
c15.date_precision = 'The Mar. 24 contemporary post says the announcement occurred the previous evening; official chronology and stage archive list Mar. 31 as the graduation/final-stage date.';
c15.verification_status = 'official_retrospective_mar31_date_crosschecked_with_direct_contemporary_mar24_announcement_and_mar31_theater_notice; exact individual final-performance attendance not named';
c15.scope = 'Keep the Mar. 23 announcement, Mar. 24 publication, planned Mar. 31 sendoff and official Mar. 31 departure date distinct. Formal accession, full interval and individual attendance are not inferred.';
write(base + 'sources.json', upsert(read(base + 'sources.json'), sources));
write(base + 'claims.json', upsert(claimRows, claims));
write(base + 'events.json', upsert(read(base + 'events.json'), events));
write(base + 'member-events.json', upsert(read(base + 'member-events.json'), memberEvents));

const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = read(stagedPath);
const usami = staged.find((row) => row.id === 'akb-person:8087b2744722' && row.name_ja === '宇佐美友紀');
const oshima = staged.find((row) => row.id === 'akb-person:1cf17106cc30' && row.name_ja === '大島優子');
if (!usami || usami.cohort !== '1期' || !oshima || oshima.cohort !== '2期') throw new Error('Expected canonical 1期 and 2期 identities were not found.');
usami.source_ids = [...new Set([...(usami.source_ids ?? []), 'AKB15-S544', 'AKB15-S545', 'AKB15-S01', 'AKB15-S02'])];
usami.membership_years_verified = [...new Set([...(usami.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
usami.departure_type = 'graduation';
usami.verification_status = (usami.verification_status ?? '') + '; H90 official Mar. 24 post reports a Mar. 23 announcement and planned Mar. 31 sendoff; official chronology records Mar. 31; exact joined date, continuous interval and individual attendance remain separate';
usami.verification_status = usami.verification_status.replace(/^; /, '');
usami.membership_intervals_verified ??= [];
if (!usami.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-03-23' && row.source_ids?.includes('AKB15-S544'))) {
  usami.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2006-03-23',
    interval_type: 'official post published next day reports her public graduation announcement during the prior evening performance; date-specific status only',
    source_ids: ['AKB15-S544'],
    verification_status: 'verified_official_member_announcement_date_slice; formal membership start and continuous end not inferred',
  });
}
oshima.source_ids = [...new Set([...(oshima.source_ids ?? []), 'AKB15-S549'])];
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h90 = {
  id: 'H90',
  title: '2006 second-generation audition, team schedule, local fan input and 宇佐美友紀 graduation transition',
  year_range: '2006',
  claim_ids: ['AKB15-C15','AKB15-C529','AKB15-C530','AKB15-C531','AKB15-C532','AKB15-C533','AKB15-C534','AKB15-C535','AKB15-C536','AKB15-C537'],
  research_status: 'Official posts directly expose the Feb. 19 five-location video-phone audition funnel, Feb. 26 result of 19 provisional passers, March 28 two-team schedule and stated health/school rationale, March 29 description of an earlier popularity poll informing April 15 stage positions, and the March 24 宇佐美友紀 graduation announcement. The March 31 post reports a 300-person queue at 10:00 for the first theater senshuraku and cafe monitor arrangements. The current official catalog later lists Team K 1st stage period and 16 recording members; it is not the complete opening-night cast. A 2015 retrospective names 大島優子 among the 19, with her knowledge date kept in 2015. One sourced 2006 topic is added for 宇佐美 and one retrospective topic for 大島; the full 2期 roster is not inferred.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep 11,892 application entries separate from unique applicants; 131 document passes, 54 video-phone interview passers, 19 provisional final passers, 17 later lesson completers, and 16 recording credits are different stages/counts. Keep the local popularity poll and stage unit/position reference separate from 2009 senbatsu; do not invent ballot results. Record 宇佐美’s announcement, planned sendoff, official departure date, and actual interval separately; her verified 2006 year does not establish a joining date or continuous interval. Record 大島 as an audition topic knowable retrospectively in 2015, not in the contemporary unnamed notice. Player scenes may include an accessible V Live notice, choosing an A/K theater day if free, hearing the announcement, attending only if actually eligible, watching a cafe monitor only if access rules are established, missing the event, or learning later. Research-only; no runtime, save or replay changes.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S541',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S542',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S543',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S544',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S545',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S546',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S547',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S548',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S549',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C529',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C530',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C532',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C533',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-2006-h90-usami-graduation-and-mc-path',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-2006-h90-oshima-second-gen-selection-retrospective',
    'docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Six group-event rows and two counted member-topic candidates; one additional verified member-year (宇佐美友紀 2006), while 大島優子 already has a sourced 2006 year. Full cohort denominator unknown. No runtime, save, replay or browser change.',
};
matrix.rows = upsert(matrix.rows, [h90]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const report = [
  '# H90：2006年第二期甄選、Team K劇場輪班與宇佐美友紀離隊',
  '',
  '## 研究焦點',
  '',
  '由H89的學校行程與CD發售回到2006年較早的招募、隊伍與劇場排程。這批把應募件數、暫定合格、完成課程、公開姓名與錄音收錄拆開，也把劇場早期人氣投票與2009唱片選拔總選舉分開。',
  '',
  '## 已核事實',
  '',
  '- AKB官方Blog於2月19日說第二階段電視電話審查在全國五個未具名地點進行，原文稱11,892通應募、131人通過書面審查、54人進入最終審查；並預告翌週最終審查會於Vライブ直播。[2月19日官方公告](https://ameblo.jp/akihabara48/entry-10009255927.html)',
  '- 2月26日官方Blog說最終審查包括上午舞蹈、下午歌唱，暫定19人合格，並寫明當時仍不知道有多少人能在4月登台。翌日官方撰文把劇場稱作有志者的「登竜門」；這是官方作者立場，不是候選成員的私下說法或粉絲共同反應。[2月26日審查](https://ameblo.jp/akihabara48/entry-10009500836.html)、[翌日官方文章](https://ameblo.jp/akihabara48/entry-10009535226.html)',
  '- 3月28日官方公布19名中17名完成約一個月課程，預定4月1日開始上台，並將現有成員安排為A、新成員安排為K。公告列出A週一／三／五／日、K週二／四／六的基本輪替，並說因採訪與活動可以調動；官方稱輪班旨在較易兼顧健康管理與學業，屬制度目的，不是每位成員已達成的結果。[新體制公告](https://ameblo.jp/akihabara48/entry-10010676688.html)',
  '- 3月29日官方Blog回覆粉絲對新隊伍編成的疑問：早期人氣投票結果曾被參考於4月15日Team A新公演的unit與站位，沒有說投票決定A/K隊員，也沒有公開票數或個別因果。這是劇場內的較早粉絲輸入機制，不能改寫成2009年單曲選拔總選舉。[隊伍與理念說明](https://ameblo.jp/akihabara48/entry-10010723578.html)',
  '- 3月24日官方Blog報道宇佐美友紀在前一晚公演宣布月底畢業，並邀請粉絲於3月31日送別；文章另公開她對MC、アナウンサー及ナレーター工作的興趣。3月31日官方文章記早上10時有300人排隊、發放キャンセル待ち整理券與紀念紙票，並安排咖啡廳螢幕播放；排隊數不等於入場數，該文也沒有完整stage cast。[宇佐美公告](https://ameblo.jp/akihabara48/entry-10010521916.html)、[3月31日劇場通知](https://ameblo.jp/akihabara48/entry-10010782812.html)',
  '- AKB現行官方目錄回顧Team K 1st stage公演期為4月1日至7月5日，列16名錄音成員；不等於初日完整出演名單。日刊スポーツ2015年十周年回顧才指出大島優子在19名第二期合格者之中，故此姓名在本來源的公開知識日期為2015-12-09，不倒填2006年。[Team K官方stage頁](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=6)、[日刊スポーツ十周年回顧](https://www.nikkansports.com/entertainment/akb48/news/1574749.html)',
  '',
  '## 玩家遭遇草稿（未接runtime）',
  '',
  '**消息先於熟面孔**：2006年2月玩家可能只見到官方頁寫有54人進入電視電話審查、下週還有公開直播；若所在地網絡／播放器無法使用，可能只讀到結果文章，或完全錯過。19人是暫定合格，玩家不能改寫甄選結果；姓名可在後續公開介紹或多年後回顧才認識。',
  '',
  '**同一星期，不同空檔**：A、K分日公演的安排可讓住在東京且有空的人考慮某一晚；學生、夜班輪班者、遠方旅客或需要照顧家人的玩家，可能只跟到週末、只看新聞，或完全不追。週表可因活動改動，原始票務資格與各場確切時刻未在本批核實，不能直接設成功率。',
  '',
  '**離隊與新隊伍交疊**：玩家可以在宇佐美友紀公告後嘗試送別，也可以因上課、值班或交通而錯過，之後才看到劇場紀錄；同時也可以把注意力移到Team K初期舞台。她對MC工作的公開興趣能改變玩家如何記住這段離隊，但不能替她捏造私人感言或與玩家的互動。',
  '',
  '**早期投票不是後來總選**：玩家若曾留意劇場投票，日後得知投票曾參考unit與站位，可帶出個人回憶；票數、玩家投票與個別成員名次都無資料支持，所以不設排名獎勵。',
  '',
  '## 成員軸與資料缺口',
  '',
  '宇佐美友紀新增一項2006公開成員topic及3月23日日期限定身份切片，離隊類型標為graduation；加入日、完整在籍區間與3月31日個別舞台出席仍未知／待核。大島優子增加一項2006第二期甄選回顧topic，直到2015年文章才成為此來源支持的姓名知識；不新增身份日期切片。第二期19人完整名單、未進入4月17人名單者的狀況、Team K每場初日cast、五個電話面試地點、Vライブ可用地區、投票規則／結果、劇場抽選與monitor資格均未由本批來源解決。',
  '',
  '## 驗收狀態',
  '',
  '新增9筆來源、9項新主張、6筆團體事件及2筆可計數成員topic；另以同期公告強化既有宇佐美畢業claim。人年表重建後預計增加1個已核人年（宇佐美友紀2006），完整分母仍unknown。全部遭遇research-only，沒有runtime、存檔或舊版replay變動。',
].join('\n');
writeFileSync(resolve(root, 'docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md'), report + '\n', 'utf8');

const timelinePath = resolve(root, 'docs/research/akb-2005-2008-timeline.md');
const timeline = readFileSync(timelinePath, 'utf8');
if (!timeline.includes('H90 research-only')) {
  const row = '| 2006-02-19／26／03-28／31 | 電視電話甄選由11,892通應募至131、54、19名暫定合格，17名完成課程後預定登台；Team A/K輪班、人氣投票參考站位、宇佐美友紀公告月底畢業 | [AKB官方Blog 2/19](https://ameblo.jp/akihabara48/entry-10009255927.html)、[2/26](https://ameblo.jp/akihabara48/entry-10009500836.html)、[2/27](https://ameblo.jp/akihabara48/entry-10009535226.html)、[3/24](https://ameblo.jp/akihabara48/entry-10010521916.html)、[3/28](https://ameblo.jp/akihabara48/entry-10010676688.html)、[3/29](https://ameblo.jp/akihabara48/entry-10010723578.html)、[3/31](https://ameblo.jp/akihabara48/entry-10010782812.html)、[Team K官方Stage目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=6)、[日刊スポーツ2015回顧](https://www.nikkansports.com/entertainment/akb48/news/1574749.html) | 11,892是應募件數而非獨立人數；19為暫定、17完成課程、16為錄音名單；大島姓名來源知識日為2015。劇場投票只被描述為參考4/15 Team A站位，不是2009單曲總選。宇佐美3/23宣布、3/24發文、3/31預定送別與官方畢業日分開；加入日、連續在籍與個別出席待核。H90 research-only，見[研究稿](akb-2006-second-generation-audition-and-team-k-transition-h90.md) |';
  const rows = timeline.split(/\r?\n/);
  const idx = rows.findIndex((line) => line.startsWith('| 2006-02-01／06 |'));
  if (idx < 0) throw new Error('Could not find H89 row to position H90.');
  rows.splice(idx + 1, 0, row);
  writeFileSync(timelinePath, rows.join(timeline.includes('\r\n') ? '\r\n' : '\n'), 'utf8');
}

console.log(JSON.stringify({ sources_added: 9, claims_added: 9, group_events_added: 6, member_topic_candidates_added: 2, new_verified_member_year: '宇佐美友紀 2006', batch: 'H90 research-only' }, null, 2));

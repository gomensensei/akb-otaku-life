import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2021-white-day-thanks-live-and-later-archive-h472.md',
};
const backup = 'output/r15/backups/H472-2026-11-17-preapply';
const docs = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const touched = [...Object.values(P), ...docs];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), memberEvents = json(P.members);
const coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H471' && sources.length === 1992 && claims.length === 2085 && events.length === 1513, 'H472 requires the validated H471 baseline; stop if research data changed.');
must(memberEvents.length === 5335 && coverage.members.length === 421 && coverage.member_years.length === 1278 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3535, 'H472 member-history baseline changed; reconcile before applying.');
must(matrix.counts.rows === 459 && matrix.counts.checks === 458 && matrix.counts.gap === 441, 'H472 matrix baseline changed.');
must(!existsSync(resolve(root, backup)), 'H472 backup already exists; inspect it before retrying.');
must(read(P.report).includes('H472') && read(P.report).includes('research-only'), 'H472 research report is missing or does not match this batch.');
const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const file of touched) {
  if (!existsSync(resolve(root, file))) continue;
  const target = resolve(backupRoot, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}
writeFileSync(resolve(backupRoot, 'preexisting-report.txt'), `${P.report}\n`, 'utf8');

const sourceDefs = [
  {
    id: 'AKB15-S1995', title: 'AKB48官方：白色情人節配信出演表與#7時間更正',
    url: 'https://www.akb48.co.jp/news/detailpage/47491005', published_at: '2021-03-11',
    publication_date_status: 'Directly opened official notice; the page records a correction at 2021-03-11 16:30 JST.',
    retrieval_status: 'directly_opened_official_schedule_and_time_correction', source_level: 'A_official_schedule_correction_and_access_notice',
    observed_via: 'Direct official notice lists the seven two-part segments scheduled for March 13–14, their hosts and guests, free exclusive 17LIVE distribution and live-only/no-archive terms. It records a 16:30 JST correction of the March 14 #7 front segment from 16:30–17:30 to 16:30–17:00. Scheduled cast is not a complete as-run list.',
  },
  {
    id: 'AKB15-S1996', title: '17LIVE官方：ホワイトデーだよ！ありがとう大作戦！新聞稿',
    url: 'https://prtimes.jp/a/?c=30133&f=d30133-214-pdf-0.pdf&r=214', published_at: '2021-03-04',
    publication_date_status: '17LIVE press release directly opened; dated 2021-03-04.',
    retrieval_status: 'directly_opened_provider_press_release', source_level: 'A_streaming_provider_advance_notice',
    observed_via: 'Provider announcement describes seven live programs over March 13–14 with a cumulative 45 member appearances, planned thanks segments and questions gathered via member Twitter. It says the stream would come from the venue for the postponed 57th-single online talk replacement event, and describes free streaming. Counts and lineup are plans, not a verified unique roster or complete as-run result.',
  },
  {
    id: 'AKB15-S1997', title: 'AKB48官方：映像倉庫2022年5月6日上架ありがとう大作戦#5兩段',
    url: 'https://www.akb48.co.jp/news/detailpage/117572851', published_at: '2022-05-06',
    publication_date_status: 'Official AKB48 news page directly opened; dated 2022-05-06.',
    retrieval_status: 'directly_opened_official_later_video_catalogue_release', source_level: 'A_official_paid_archive_catalogue_notice',
    observed_via: 'Official notice lists「ホワイトデーだよ！ありがとう大作戦！#5」part 1 and part 2 and names 山内瑞葵, 岡部麟, 小栗有以, 山根涼羽, 稲垣香織 and 吉川七瀬. It describes AKB48グループ映像倉庫 as a monthly ¥1,078 subscription service and links a short preview. This is a later selected catalogue release, not proof that all seven original live programs were archived or that the same price/access persists today.',
  },
  {
    id: 'AKB15-S1998', title: 'AKB48官方：3月13日「失恋、ありがとう」線上お話し會參加券確認與推し増し方法',
    url: 'https://www.akb48.co.jp/news/detailpage/47218970', published_at: '2021-03-05',
    publication_date_status: 'Official AKB48 notice directly opened; dated 2021-03-05.',
    retrieval_status: 'directly_opened_official_online_talk_ticket_instructions', source_level: 'A_official_ticketed_event_access_notice',
    observed_via: 'Official notice identifies the March 13 online talk as the substitute for the postponed 57th-single theater-edition large handshake event and directs ticket-holders to participation-ticket confirmation and 推し増し procedures. It does not establish the purchase price, any individual fan’s ticket, or the ability to watch the separate 17LIVE stream during a talk slot.',
  },
].map((source) => ({
  ...source, retrieved_at: '2026-11-17', content_sensitivity: 'public_group_event_schedule_archive_and_ticket_access',
  rights_status: 'Factual metadata and paraphrase only; no video, photograph, full news text, music or choreography mirrored.', claims: [],
}));
must(sourceDefs.every((source) => !sources.some((row) => row.id === source.id)), 'H472 source IDs already exist.');

const claimDefs = [
  {
    id: 'AKB15-C2093',
    claim: '「ホワイトデーだよ！ありがとう大作戦！」預告於2021年3月13、14日分7節目在17LIVE免費直播；17LIVE稱累計45名成員出演，內容包括thx48、道具感謝、直播答問、感謝歌曲及預錄感謝影片。45是延べ出演數而非已核實的不重複人數，Twitter提問與VTR安排仍是預告。',
    source_ids: ['AKB15-S1995', 'AKB15-S1996'], event_date: '2021-03-13/2021-03-14', known_since: '2021-03-04',
    date_precision: 'dated advance provider release and official schedule', verification_status: 'provider and official schedule directly reviewed; contents and cast remain announcement-level except later archived #5 subset',
    scope: 'Do not turn the cumulative 45 into 45 unique members, named question askers, or a completed cast; no guaranteed member response or fan reaction is inferred.',
  },
  {
    id: 'AKB15-C2094',
    claim: '官方2021年活動公告標示白色情人節節目為17LIVE免費獨家直播、只作即時配信且不提供archive；2022年5月6日AKB官方又上架其中#5兩段至映像倉庫。前者是即時期入口，後者是翌年選擇性且訂閱制的回看，不能推成當時已有回看或七個節目全數補檔。',
    source_ids: ['AKB15-S1995', 'AKB15-S1997'], event_date: '2021-03-13/2022-05-06', known_since: '2021-03-11',
    date_precision: 'event-time terms and a separately dated later catalogue release', verification_status: 'direct official event-time notice and later archive catalogue notice',
    scope: 'The ¥1,078 monthly fee and linked preview describe the 2022 catalogue notice; today’s price, title availability and geographic access are unknown.',
  },
  {
    id: 'AKB15-C2095',
    claim: '17LIVE新聞稿稱白色情人節直播從57th單曲「失恋、ありがとう」延期大握手會替代企劃「オンラインお話し会」會場發出；AKB48官方另公布3月13日參加券確認與推し増し程序。直播是免費公眾入口，個別交流是需要參加券的獨立路徑；來源沒有證明兩者可在同一時段同時使用。',
    source_ids: ['AKB15-S1996', 'AKB15-S1998'], event_date: '2021-03-13', known_since: '2021-03-04',
    date_precision: 'dated provider plan and official participation-ticket instructions', verification_status: 'both notices directly reviewed',
    scope: 'Do not invent ticket prices, an individual ticket owner, uninterrupted talk access or a member’s private reaction.',
  },
  {
    id: 'AKB15-C2096',
    claim: 'AKB48官方於2021年3月11日16:30更新#7前半時長：更正前寫16:30–17:30，更新後為16:30–17:00；後半安排17:00–17:30不變。這是直播前兩天的官方節目表更正，不證明玩家已看到或其日程實際改變。',
    source_ids: ['AKB15-S1995'], event_date: '2021-03-11', known_since: '2021-03-11',
    date_precision: 'official page carries a 16:30 JST update timestamp', verification_status: 'direct official before-and-after correction text',
    scope: 'Keep the originally posted time and corrected time separate; do not describe an actual delay or cancellation.',
  },
  {
    id: 'AKB15-C2097',
    claim: '2022年5月6日AKB48官方映像倉庫公告上架「ホワイトデーだよ！ありがとう大作戦！#5」兩段，並列山内瑞葵、岡部麟、小栗有以、山根涼羽、稲垣香織、吉川七瀬六名；2021年官方節目表把#5排在3月14日。可確認這一個被後來目錄標示的部分題材與六名，但非完整七場實演名冊。該服務公告當時標示月費1,078日圓並連有短片預覽。',
    source_ids: ['AKB15-S1995', 'AKB15-S1997'], event_date: '2021-03-14/2022-05-06', known_since: '2022-05-06',
    date_precision: 'original official schedule linked to a later official video catalogue release', verification_status: 'directly opened official schedule and dated official archive-catalogue notice',
    scope: 'Count the six named guests as one shared #5 topic; the archive page does not establish the full cast, all live show outcomes, or present-day catalogue access.',
  },
  {
    id: 'AKB15-C2098',
    claim: 'AKB48官方Chronicle在2021年3月13與14日各列一筆17LIVE White Day活動；加上2022年官方只指出#5的兩段目錄影片，足以記錄兩日的團體活動線索及一個具名存檔部分，不足以聲稱七節目逐一全數完成或其餘出演者均實演。',
    source_ids: ['AKB15-S1992', 'AKB15-S1997'], event_date: '2021-03-13/2021-03-14', known_since: '2021-03-14',
    date_precision: 'two official chronology entries and a later catalogue item', verification_status: 'official chronology plus official archival catalogue',
    scope: 'Chronicle date entries do not establish individual cast, audience, vote/questions or player access; only #5 selected archive is named in the later catalogue notice.',
  },
].map((claim) => ({ ...claim, content_sensitivity: 'public_group_event_and_optional_fan_access' }));
must(claimDefs.every((claim) => !claims.some((row) => row.id === claim.id)), 'H472 claim IDs already exist.');
for (const source of sourceDefs) source.claims = claimDefs.filter((claim) => claim.source_ids.includes(source.id)).map((claim) => claim.id);
sources.push(...sourceDefs); claims.push(...claimDefs);

const sessions = [
  { date: '2021-03-13', id: 1, parts: [{ time: '12:00-12:30', mc: '宮崎美穂', guests: ['千葉恵里', '大盛真歩', '久保怜音'] }, { time: '12:30-13:00', mc: '宮崎美穂', guests: ['込山榛香', '谷口めぐ', '福岡聖菜'] }] },
  { date: '2021-03-13', id: 2, parts: [{ time: '13:30-14:00', mc: '宮崎美穂', guests: ['向井地美音', '茂木忍', '村山彩希'] }, { time: '14:00-14:30', mc: '宮崎美穂', guests: ['武藤十夢', '佐々木優佳里', '大森美優'] }] },
  { date: '2021-03-13', id: 3, parts: [{ time: '15:00-15:30', mc: '西川怜', guests: ['大家志津香', '奥原妃奈子', '柏木由紀'] }, { time: '15:30-16:00', mc: '西川怜', guests: ['篠崎彩奈', '宮崎美穂', '横山由依'] }] },
  { date: '2021-03-14', id: 4, parts: [{ time: '12:00-12:30', mc: '清水麻璃亜', guests: ['長谷川百々花', '坂川陽香', '徳永羚海'] }, { time: '12:30-13:00', mc: '清水麻璃亜', guests: ['田口愛佳', '岩立沙穂', '浅井七海'] }] },
  { date: '2021-03-14', id: 5, parts: [{ time: '13:30-14:00', mc: '清水麻璃亜', guests: ['山内瑞葵', '岡部麟', '小栗有以'] }, { time: '14:00-14:30', mc: '清水麻璃亜', guests: ['山根涼羽', '稲垣香織', '吉川七瀬'] }] },
  { date: '2021-03-14', id: 6, parts: [{ time: '15:00-15:30', mc: '鈴木優香', guests: ['加藤玲奈', '中西智代梨', '行天優莉奈'] }, { time: '15:30-16:00', mc: '鈴木優香', guests: ['坂口渚沙', '下尾みう', '倉野尾成美'] }] },
  { date: '2021-03-14', id: 7, parts: [{ time: '16:30-17:00', mc: '鈴木優香', guests: ['髙橋彩音', '小田えりな', '大西桃香'], corrected_from: '16:30-17:30', corrected_at: '2021-03-11 16:30 JST' }, { time: '17:00-17:30', mc: '鈴木優香', guests: ['鈴木くるみ', '前田彩佳', '馬嘉伶'] }] },
];
const eventSchedule = {
  id: 'akb-2021-white-day-thanks-operation-announced', generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2021-03-13/2021-03-14', known_since: '2021-03-04', title: 'ホワイトデーだよ！ありがとう大作戦！：七節目免費直播預告與#7時間更正',
  kind: 'white_day_live_variety_schedule_and_access', source_ids: ['AKB15-S1995', 'AKB15-S1996'], claim_ids: ['AKB15-C2093', 'AKB15-C2094', 'AKB15-C2096'],
  verification_status: 'official and provider advance notice; corrected schedule directly reviewed; full as-run show roster not established',
  actual_attendance: 'Seven programs and scheduled MC/guest lists are documented as planned. The official Chronicle lists the two dates, and the official archive catalogue later names only #5 parts; this is not a full seven-program as-run attendance record.',
  playability: 'research_only; a player may watch a free segment, submit a question, use a separately ticketed online talk if already eligible, make a schedule choice, miss the live-only stream, or revisit selected #5 footage through the later paid archive. A simultaneous online talk/stream experience is not guaranteed.',
  scope_note: 'Keep announcement, event-time stream access and later selected archive separate. Cumulative 45 appearances is not 45 unique members. Scheduled names do not establish full as-run attendance.',
  access: {
    platform: '17LIVE', distribution: 'free exclusive livestream', archive_at_2021_event_time: false,
    later_partial_catalogue_archive: true, later_archive_release_date: '2022-05-06', later_archived_program_id: 5,
    later_archived_parts: ['#5 part 1', '#5 part 2'], later_archive_all_seven_available: 'unknown',
    later_archive_service: 'AKB48グループ映像倉庫', monthly_fee_yen_as_stated_2022: 1078, preview_link_published: true,
    cumulative_member_appearances_as_announced: 45, unique_member_count: 'unknown',
    online_talk_context: 'stream announced from the venue for the 57th single postponed-handshake substitute online talk event',
    online_talk_ticket_route: 'separate participation ticket confirmation and 推し増し instructions were announced',
    combined_talk_and_livestream_access: 'unknown', overseas_eligibility: 'unknown', individual_player_access: 'unknown',
    sessions,
  },
};
const eventHistory = {
  id: 'akb-2021-white-day-thanks-operation-chronicle-date-history', generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2021-03-13/2021-03-14', known_since: '2021-03-14', title: 'ホワイトデーだよ！ありがとう大作戦！：官方年表所列兩日團體活動紀錄',
  kind: 'white_day_group_chronology_and_bounded_later_archive', source_ids: ['AKB15-S1992', 'AKB15-S1997'], claim_ids: ['AKB15-C2097', 'AKB15-C2098'],
  verification_status: 'official chronology indexes both dates; later official paid catalogue notice documents #5 two parts and six named guests only',
  actual_attendance: 'Official Chronicle lists the event on March 13 and 14. A May 6, 2022 official video-catalogue notice publishes #5 part 1 and part 2 and names six associated members. This supports a bounded program segment, not every show or a complete as-run roster.',
  playability: 'research_only; a player may know the event live in 2021, miss it, discover the dated entry later, or use the limited 2022 archive route if it fits their budget. No contemporary access or current availability is assumed.',
  scope_note: 'Date-level group history plus one later archived subset. Do not infer every announced participant performed, every scheduled stream occurred, or all seven episodes were later archived.',
  access: {
    chronology_dates: ['2021-03-13', '2021-03-14'], archived_episode_id: 5,
    archived_guests_named: ['山内瑞葵', '岡部麟', '小栗有以', '山根涼羽', '稲垣香織', '吉川七瀬'],
    full_as_run_cast: 'unknown', all_seven_as_run: 'unknown', all_seven_archived: 'unknown', audience_and_question_results: 'unknown',
  },
};
const eventArchive = {
  id: 'akb-2022-video-warehouse-white-day-thanks-operation-episode5-release', generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2022-05-06', known_since: '2022-05-06', title: '映像倉庫に「ホワイトデーだよ！ありがとう大作戦！#5」2本が登場',
  kind: 'official_paid_archive_catalogue_release_of_selected_white_day_segments', source_ids: ['AKB15-S1997'], claim_ids: ['AKB15-C2094', 'AKB15-C2097'],
  verification_status: 'official catalogue notice directly opened; two #5 parts and six names stated',
  actual_attendance: 'Official catalogue says #5 part 1 and part 2 became available on May 6, 2022, and names six featured guests. It states a monthly ¥1,078 service fee and links a short preview. Current catalog availability is unknown.',
  playability: 'research_only; a later fan may subscribe for the selected parts, view the posted preview, seek free discussion, or decline the monthly cost. This is not an archive of all seven White Day programs.',
  scope_note: 'This is a 2022 paid catalogue release, distinct from the 2021 free live-only distribution. Do not use its two parts to claim all announced streams or the full 45 appearances were archived.',
  access: { released_parts: ['#5 part 1', '#5 part 2'], named_guests: ['山内瑞葵', '岡部麟', '小栗有以', '山根涼羽', '稲垣香織', '吉川七瀬'], monthly_fee_yen_at_announcement: 1078, short_preview_linked: true, remaining_programs: 'unknown', current_availability: 'unknown' },
};
events.push(eventSchedule, eventHistory, eventArchive);

const topic = 'akb48_2021_white_day_thanks_operation_episode5_archived_group_topic';
const memberSpecs = [
  ['山内瑞葵', 'yamauchi-mizuki', true], ['岡部麟', 'okabe-rin', true], ['小栗有以', 'oguri-yui', true],
  ['山根涼羽', 'yamane-suzuha', true], ['稲垣香織', 'inagaki-kaori-unresolved', false], ['吉川七瀬', 'yoshikawa-nanase', true],
];
const countedNames = [], newMemberYears = [], memberRows = [];
for (const [name, slug, shouldCount] of memberSpecs) {
  const person = coverage.members.find((row) => row.name_ja === name);
  must(person, `H472 existing identity/candidate missing for ${name}; do not create a new identity.`);
  const cohort = person.cohort_labels?.[0] ?? person.cohort_label ?? 'unknown';
  let year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2021);
  if (shouldCount && !year) {
    const numbered = /^([1-7])期$/.exec(cohort);
    const required = numbered ? 5 : 2;
    year = {
      member_id: person.id, name_ja: name, year: 2021, interval_source_ids: [], preserved_evidence_record_ids: [], supporting_date_facts: [],
      cohort_label: cohort, counted_topic_count: 0, counted_topic_ids: [], generation: numbered ? Number(numbered[1]) : (cohort === '16期' ? 16 : null),
      assigned_priority_groups: [], reference_topic_count: required, required_topic_count: required, target_is_mandatory: false,
      coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search',
      id: `${person.id}@2021`, cohort_labels: person.cohort_labels ?? [cohort],
    };
    must(!coverage.member_years.some((row) => row.id === year.id), `H472 point-year ID collision for ${name}.`);
    coverage.member_years.push(year); newMemberYears.push(name);
  }
  const factType = 'date_specific_member_role_in_later_official_archive_of_white_day_live_segment';
  if (shouldCount) {
    must(year && !year.counted_topic_ids.includes(topic), `H472 duplicate counted topic for ${name}.`);
    const fact = {
      member_id: person.id, cohort_label: year.cohort_label, cohort_path_labels: year.cohort_labels ?? [year.cohort_label],
      fact_type: factType, date_value: '2021-03-14', date_precision: 'official March 11 schedule assigns #5 to March 14; official May 6, 2022 catalogue identifies these six guests and publishes #5 parts',
      source_ids: ['AKB15-S1995', 'AKB15-S1997'],
      status: 'A later official archive catalogue names this member in #5 part 1/2; the dated schedule links #5 to March 14. This supports one shared public program topic, not the full live roster or player exposure.',
      interpretation: 'One source-linked shared event topic; later discovery date is retained and no full-year activity or fan access is inferred.',
    };
    must(!roster.date_evidence.some((row) => row.member_id === person.id && row.date_value === fact.date_value && row.fact_type === factType), `H472 duplicate date fact for ${name}.`);
    year.counted_topic_ids.push(topic); year.counted_topic_count = year.counted_topic_ids.length;
    year.supporting_date_facts ||= [];
    year.supporting_date_facts.push({ fact_type: factType, date_value: fact.date_value, date_precision: fact.date_precision, source_ids: fact.source_ids, status: fact.status, interpretation: fact.interpretation });
    const priorCoverageStatus = year.coverage_status;
    year.coverage_status = priorCoverageStatus?.includes('source_supported_date_specific_public_activity_year')
      ? priorCoverageStatus
      : year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    roster.date_evidence.push(fact); person.coverage_status_by_year ||= {}; person.coverage_status_by_year['2021'] = year.coverage_status;
    countedNames.push(name);
  }
  const row = {
    id: `akb15-member-h472-white-day-episode5-${slug}`, generation: year?.generation ?? (cohort === '16期' ? 16 : null),
    cohort, member_id: person.id, member_name_ja: name,
    event_date: '2021-03-14', event_year: 2021, announcement_date: '2022-05-06', known_since: '2022-05-06',
    kind: 'member_named_in_official_later_archive_of_white_day_live_episode5', topic_group: topic,
    related_event_id: eventArchive.id, related_event_ids: [eventSchedule.id, eventHistory.id, eventArchive.id],
    source_ids: ['AKB15-S1995', 'AKB15-S1997'], claim_ids: ['AKB15-C2097'],
    verification_status: 'Official 2021 schedule assigns this name to one #5 half; the official May 2022 video catalogue names the six #5 guests and publishes two parts. This is later archive evidence, not a full live cast or personal fan encounter.',
    content_sensitivity: 'public_member_group_program_role', member_year_counted: shouldCount,
    ...(!shouldCount ? { member_year_count_reason: 'Existing member ID is an unresolved candidate; preserve the sourced named topic without creating a canonical identity or counted person-year.' } : {}),
    research_target_tier: 'one sourced shared group-work topic in a point-year; non-mandatory reference target',
    participation_role: `AKB48官方2022年映像倉庫公告把${name}列作「ありがとう大作戦！#5」兩段的六名出演者之一；2021年官方節目表將該#5兩段排於3月14日。只記錄一項後來可追溯的共享節目工作，不推斷完整即時直播名單、觀眾接觸或成員私下回應。`,
    playability: 'research_only; a player may have watched live, missed the no-archive program, discover this selected part later, view a preview, pay for the limited archive, or skip it. No member-player affection or recognition is implied.',
    date_precision: '2021-03-14 scheduled #5 segment cross-referenced to official 2022-05-06 archive catalogue; later knowledge date is kept separately',
    scope_note: 'One shared #5 topic only; not an independent personal highlight, the whole 45-appearance program, or proof the player watched.',
  };
  must(!memberEvents.some((existing) => existing.id === row.id), `H472 member row already exists for ${name}.`);
  memberRows.push(row);
}
memberEvents.push(...memberRows);
must(memberRows.length === 6 && countedNames.length === 5 && newMemberYears.length === 1, 'H472 expected six named candidates, five counted identities, and one new point-year.');

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
coverage.updated_at = '2026-11-17';
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_evidence_records = roster.date_evidence.length;
roster.updated_at = '2026-11-17';

matrix.rows.unshift({
  id: 'H472', subject: '白色情人節ありがとう大作戦：無料直播、延期握手會替代線上交流及#5翌年選擇性付費補看',
  year_range: '2021-03-04 to 2022-05-06', claim_ids: claimDefs.map((claim) => claim.id), claim_source: P.claims,
  research_status: 'Four new sources / six claims / three group event rows; six named #5 candidates, five counted shared 2021 topics, one existing unresolved member candidate retained uncounted; one new point-year and five date facts. Full live roster and all-seven completion remain unknown.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate free live-only 2021 17LIVE from the distinct ticketed 57th-single online-talk route and the selected paid archive catalogue added in 2022. Preserve the official March 11 #7 time correction, cumulative 45 appearances as a total not unique identities, the seven scheduled sessions, the official Chronicle’s two dates, and only the named #5 archive subset. The five resolved named members share one group topic; do not create one personal highlight per person, a new identity, a complete as-run cast or guaranteed simultaneous online-talk viewing. Allow free live segment, existing ticket route, short preview, later monthly subscription, schedule conflict, miss, skip and delayed discovery. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceDefs.map((source) => `${P.sources}#${source.id}`), 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1992', ...claimDefs.map((claim) => `${P.claims}#${claim.id}`), `${P.events}#${eventSchedule.id}`, `${P.events}#${eventHistory.id}`, `${P.events}#${eventArchive.id}`, ...memberRows.map((row) => `${P.members}#${row.id}`)],
  note: 'Unknown: full seven-program live completion and as-run list, which questions were selected, all VTR participants, online-talk/17LIVE simultaneous access, overseas/device conditions, audience outcomes, full seven-item later archive and today’s archive availability. The ¥1,078 fee is the amount the 2022 catalogue notice displayed, not a claim about the current price.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
const latestAllowlist = "'H471'].includes(researchSummary.latest_research_batch)";
must(validator.includes(latestAllowlist), 'H472 cannot find the current latest-batch allowlists.');
validator = validator.replaceAll(latestAllowlist, "'H471','H472'].includes(researchSummary.latest_research_batch)");
const h472Check = [
  "check('H472 separates the White Day live-only schedule, ticketed online talk, selected paid archive and member topic subset',()=>{",
  ` const ids=['AKB15-S1995','AKB15-S1996','AKB15-S1997','AKB15-S1998'],cs=['AKB15-C2093','AKB15-C2094','AKB15-C2095','AKB15-C2096','AKB15-C2097','AKB15-C2098'],plan=groupEvents.find(x=>x.id==='akb-2021-white-day-thanks-operation-announced'),history=groupEvents.find(x=>x.id==='akb-2021-white-day-thanks-operation-chronicle-date-history'),archive=groupEvents.find(x=>x.id==='akb-2022-video-warehouse-white-day-thanks-operation-episode5-release'),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h472-white-day-episode5-')),row=historyMatrix.rows.find(x=>x.id==='H472'),report=readFileSync(resolve(root,'${P.report}'),'utf8');`,
  " requireValue(ids.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&plan&&history&&archive&&rows.length===6,'H472 four sources, six claims, three separated group events and six bounded #5 member candidates exist.');",
  " requireValue(plan.access.sessions.length===7&&plan.access.sessions.find(x=>x.id===7)?.parts[0].time==='16:30-17:00'&&plan.access.sessions.find(x=>x.id===7)?.parts[0].corrected_from==='16:30-17:30'&&plan.access.archive_at_2021_event_time===false&&plan.access.later_archive_all_seven_available==='unknown','H472 preserves seven planned shows, the exact #7 correction, original no-archive terms and unknown full archive scope.');",
  " requireValue(plan.access.cumulative_member_appearances_as_announced===45&&plan.access.unique_member_count==='unknown'&&plan.access.combined_talk_and_livestream_access==='unknown'&&archive.access.released_parts.length===2&&archive.access.monthly_fee_yen_at_announcement===1078,'H472 keeps cumulative appearance count, separate ticket route and two-part paid archive terms bounded.');",
  " const counted=rows.filter(x=>x.member_year_counted),unresolved=rows.filter(x=>!x.member_year_counted); requireValue(counted.length===5&&unresolved.length===1&&unresolved[0].member_name_ja==='稲垣香織'&&unresolved[0].member_id.startsWith('akb-candidate:')&&counted.every(x=>coverageRaw.member_years.find(y=>y.member_id===x.member_id&&y.year===2021)?.counted_topic_ids.includes('akb48_2021_white_day_thanks_operation_episode5_archived_group_topic')),'H472 counts the five resolved names under one 2021 group topic and keeps 稲垣香織 unresolved without a new identity/year.');",
  " requireValue(history.access.archived_guests_named.length===6&&history.access.all_seven_as_run==='unknown'&&rows.every(x=>x.topic_group==='akb48_2021_white_day_thanks_operation_episode5_archived_group_topic')&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1279&&memberRosterRegister.date_evidence.length===3540&&historyMatrix.counts.rows>=460&&historyMatrix.counts.checks>=459&&historyMatrix.counts.gap>=442&&row.runtime_status==='gap'&&row.runtime_verified===false&&researchSummary.h472_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only'),'H472 adds one point-year and five dated topics only; archive roster scope and runtime remain bounded.');",
  '});',
].join('\n');
must(!validator.includes("check('H472 separates the White Day live-only schedule"), 'H472 validator block already exists.');
must(validator.includes('const result = {'), 'H472 validator result block not found.');
validator = validator.replace('const result = {', `${h472Check}\nconst result = {`);

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.member_years.length, member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H472',
  latest_research_batch_note: 'H472 separates the 2021 White Day free live-only schedule and ticketed online talk context from the 2022 selected paid #5 archive; five resolved member roles share one 2021 topic, one name remains an unresolved candidate.',
  latest_batch_sources_added: 4, latest_batch_claims_added: 6, latest_batch_group_events_added: 3, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 6, latest_batch_member_event_candidates_added: 6, latest_batch_member_event_candidates_counted: 5,
  latest_batch_member_years_added: newMemberYears.length, latest_batch_member_years_updated: countedNames.length - newMemberYears.length,
  latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 5, latest_batch_runtime_changed: false,
  latest_batch_member_year_names: countedNames, latest_batch_new_member_year_names: newMemberYears,
  latest_batch_member_year_names_updated: countedNames.filter((name) => !newMemberYears.includes(name)),
  latest_research_batch_counts: { sources: 4, claims: 6, group_events_added: 3, group_events_updated: 0, member_event_rows_added: 6, member_event_candidates_added: 6, member_event_candidates_counted: 5, member_years_added: newMemberYears.length, member_years_updated: countedNames.length - newMemberYears.length, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 5, matrix_rows_added: 1, annual_topic_counts_added: 5 },
  h472_sources_added: 4, h472_claims_added: 6, h472_group_events_added: 3, h472_group_events_updated: 0,
  h472_member_rows_added: 6, h472_member_rows_counted: 5, h472_identities_added: 0, h472_point_years_added: newMemberYears.length,
  h472_point_years_updated: countedNames.length - newMemberYears.length, h472_date_facts_added: 5, h472_runtime_changed: false, h472_backup: backup,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts }, research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H472; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
});
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, memberEvents);
put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix); write(P.validator, validator);

const total = { sources: sources.length, claims: claims.length, events: events.length, members: memberEvents.length, years: coverage.member_years.length, dates: roster.date_evidence.length, matrix: matrix.counts };
write('PROGRESS.md', `## H472｜白色情人節直播、線上お話し會與翌年部分補看（研究資料已寫入，驗收待跑）\n\n- 新增4來源／6主張／3群體事件；新增6個#5具名題材候選，其中5人計入同一個2021共享題材、1名 unresolved 保留不計；新增1點狀人年與5筆日期證據、0新身份。\n- 區分2021免費即時無archive、獨立的線上交流參加券，以及2022映像倉庫只上架#5兩段的付費補看。\n- 暫計總數：${total.sources}來源／${total.claims}主張／${total.events}群體事件／${total.members}成員候選；421身份／${total.years}點狀人年（完整分母unknown）／${total.dates}日期；矩陣${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap} gap。\n- H472 research-only；指定研究驗收器待跑；runtime／存檔／replay未改。詳見[H472研究稿](${P.report})。\n\n${read('PROGRESS.md')}`);
write('TASKS.md', `## H472｜白色情人節直播與選擇性archive：已入庫，驗收待跑\n\n- [x] 核實免費即時配信、延べ45名預告、活動內容、直播場地與57th「オンラインお話し会」關聯。\n- [x] 核對3月11日#7時段更正、官方Chronicle兩日期及2022只上架#5兩段／六名的付費目錄。\n- [x] 六名記錄只形成一項共享題材；五個已解決身份計入2021、稲垣香織保留unresolved candidate。\n- [ ] 跑指定研究驗收器後更新交接；不得把研究列描述為已實玩。\n\n${read('TASKS.md')}`);
write('README.md', `## Latest research checkpoint — H472 (research applied; validator pending)\nThe 2021 White Day event’s free live-only stream, its separate ticketed online-talk route, a same-week schedule correction, and a selected paid #5 archive released in 2022 are separated. Five resolved members share one 2021 topic; the full as-run cast remains unknown. Research-only.\n\n${read('README.md')}`);
write('SOURCE_INVENTORY.md', `## H472來源｜白色情人節直播與2022年#5部分補看（AKB15-S1995–S1998）\n\n| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n| AKB15-S1995 | AKB48官方：配信出演表與#7時間更正 | https://www.akb48.co.jp/news/detailpage/47491005 | A；直接開啟；排程不證個別實演。 |\n| AKB15-S1996 | 17LIVE官方：45延べ出演、七節目及線上お話し會場新聞稿 | https://prtimes.jp/a/?c=30133&f=d30133-214-pdf-0.pdf&r=214 | A；預告不等於完整實演。 |\n| AKB15-S1997 | AKB48官方：2022年映像倉庫#5兩段及六名出演者 | https://www.akb48.co.jp/news/detailpage/117572851 | A；只證部分付費目錄內容，不證全七節目archive或當今價格。 |\n| AKB15-S1998 | AKB48官方：3月13日線上お話し會參加券確認與推し増し方法 | https://www.akb48.co.jp/news/detailpage/47218970 | A；參加券路徑獨立於免費直播；不證兩者可同時參與。 |\n\n${read('SOURCE_INVENTORY.md')}`);
write('RESEARCH_REPORT.md', `# H472研究進度｜白色情人節直播與選擇性補看\n\n4 sources / 6 claims / 3 group event rows; 6 named #5 candidates, 5 counted shared 2021 member topics, 1 unresolved candidate retained; 1 new point-year / 5 date facts / 0 identities. ${total.sources}/${total.claims}/${total.events}/${total.members}; 421 identities / ${total.years} point-years (denominator unknown) / ${total.dates} date facts; matrix ${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap} gap. Research-only; validator pending. See [H472 report](${P.report}).\n\n${read('RESEARCH_REPORT.md')}`);
write('CODEX_HANDOFF.md', `## Latest checkpoint — H472 (research applied; validator pending)\n- Backup: ${backup}.\n- Keep 2021 free live/no archive separate from the ticketed 57th single online-talk route and 2022 selected paid archive (#5 parts only).\n- Five resolved #5 guests share one 2021 topic; 稲垣香織 remains an unresolved candidate. No complete as-run cast, combined talk/live access or all-seven archive claim.\n- Run only \`node scripts/validate-r15-research.mjs\`; no build, game or browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n${read('CODEX_HANDOFF.md')}`);
write('DEBUG_HANDOFF.md', `## Current checkpoint — H472 (research applied; validator pending)\n- Backup: ${backup}; no runtime changes.\n- Official March 11 page corrects #7 front from 16:30–17:30 to 16:30–17:00. The 2022 archive page only names/publishes #5 parts; don't propagate it to all seven sessions.\n- Run only \`node scripts/validate-r15-research.mjs\`; do not run build/game/browser tests.\n\n${read('DEBUG_HANDOFF.md')}`);
console.log(JSON.stringify({ batch: 'H472', sources: 4, claims: 6, groupEvents: 3, memberRows: 6, memberRowsCounted: 5, identitiesAdded: 0, pointYearsAdded: newMemberYears, dateFactsAdded: 5, totals: total, backup }, null, 2));

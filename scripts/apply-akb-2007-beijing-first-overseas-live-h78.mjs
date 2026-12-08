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
    id: 'AKB15-S514',
    title: 'AKB48 Official Blog：Team B北京演出預告',
    url: 'https://ameblo.jp/akihabara48/entry-10047233479.html',
    published_at: null,
    publication_date_status: 'The readable post body announces a September event but exposes no publication date. Do not infer its post date from the later event or archive ID.',
    retrieved_at: '2026-10-26',
    source_level: 'A_group_official_event_announcement',
    observed_via: 'The official AKB48 blog says Team B will participate in 日中文化人懇談会2007～オープンカレッジIN北京～ and that AKB48 will perform live in China. The post does not name individual attendees, give the exact event date, or specify public-entry rules.',
    content_sensitivity: 'official_public_schedule; no complete member lineup or ticket eligibility inferred',
    claims: ['AKB15-C497'],
  },
  {
    id: 'AKB15-S515',
    title: '日刊スポーツ同期報道：Team B北京Live',
    url: 'https://www.nikkansports.com/entertainment/f-et-tp0-20070922-259883.html',
    published_at: '2007-09-22T19:40:00+09:00',
    publication_date_status: 'Article timestamp: 2007-09-22 19:40 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_daily_news_report',
    observed_via: 'The same-day report says AKB48 held its first live in Beijing on September 22 as part of 日中文化人懇談会2007～オープンカレッジin北京. It reports 16 Team B members, Chinese greetings, six songs and 600 local fans. The article does not provide a ticket ledger or full individual lineup.',
    content_sensitivity: 'contemporaneous_public_performance_report; reported audience scale is not an audited count',
    claims: ['AKB15-C498'],
  },
  {
    id: 'AKB15-S516',
    title: 'livedoor同期現場報道：AKB48秋葉原至北京',
    url: 'https://news.livedoor.com/article/detail/3317718/',
    published_at: '2007-09-23T20:30:00+09:00',
    publication_date_status: 'Article timestamp: 2007-09-23 20:30 JST; it reports on the previous day’s event.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_music_news_and_attributed_member_comments',
    observed_via: 'The report describes the September 22 Beijing performance, identifies Team B’s 16-member delegation, gives a six-song set list, and reports 600 audience members. It paraphrases or quotes public post-show comments attributed to 渡辺麻友 and 平嶋夏海. It is not a full member roster or an independent attendance audit.',
    content_sensitivity: 'contemporaneous_public_event_and_media_attributed_member_statements',
    claims: ['AKB15-C498'],
  },
  {
    id: 'AKB15-S517',
    title: 'AKB48＠メモリスト：北京觀演者中文報告的日文轉載',
    url: 'https://akb48.blog.fc2.com/blog-entry-768.html',
    published_at: '2007-09-27T23:50:00+09:00',
    publication_date_status: 'Republished fan report timestamp: 2007-09-27 23:50 JST. The site says the underlying report was originally posted in Chinese on a fan-site forum and translated with permission; original post metadata was not independently retrieved.',
    retrieved_at: '2026-10-26',
    source_level: 'C_anonymous_attendee_testimony_republished_and_translated_by_fan_site',
    observed_via: 'An attendee’s translated first-person account says the author searched for admission eligibility and later saw empty seats, disputing the contemporaneous 600-person description without offering an auditable count. The report is one person’s account, relayed by a fan site; personal identity and private interaction details are excluded from game content.',
    content_sensitivity: 'anonymized_individual_fan_testimony; do not identify the attendee or generalize to all local fans',
    claims: ['AKB15-C498'],
  },
];

const claims = [
  {
    id: 'AKB15-C497',
    claim: 'AKB48官方Blog公告稱，Team B將參加2007年9月的「日中文化人懇談会2007～オープンカレッジIN北京～」，並表示AKB48會在中國舉行Live。該公告可讀正文沒有精確發文日、活動日、個別出演者名單或公開入場規則。',
    source_ids: ['AKB15-S514'],
    event_date: '2007-09',
    known_since: null,
    date_precision: 'The official post says the event is in September 2007; exact event and post dates are not visible in the source body.',
    verification_status: 'verified_official_announcement_of_planned_Team_B_participation; exact publication date, attendance roster, and entry rules unknown',
    scope: 'This is a schedule announcement, not proof of performance completion, public ticket availability, or any named member attending.',
  },
  {
    id: 'AKB15-C498',
    claim: '日刊スポーツ於2007-09-22 19:40及livedoor於翌日報道Team B已在北京「中国芸術研究院」參與日中文化人懇談会並演出；兩篇同期報道均稱這是AKB48首次海外Live，並報道16名Team B成員及六首歌。日刊スポーツ稱有600名當地粉絲，livedoor稱600名觀眾；一篇2007-09-27轉載／翻譯的個人觀演報告則稱場內仍有空位並質疑600人說法。觀眾數因此只保留為互相有別的來源報道，未視作核實入場統計。livedoor並刊出歸因於渡辺麻友、平嶋夏海的演後公開感想；不由此推演全體成員名單或粉絲共識。',
    source_ids: ['AKB15-S515', 'AKB15-S516', 'AKB15-S517'],
    event_date: '2007-09-22',
    known_since: '2007-09-22',
    date_precision: 'The event date is reported contemporaneously on September 22; Nikkansports published at 19:40 JST. Livedoor follows on September 23; the single attendee account was republished September 27.',
    verification_status: 'verified_by_two_contemporaneous_reports; reported audience scale conflicts with one attributed eyewitness account and no audited attendance record is available',
    scope: 'The official announcement and contemporary reports do not establish individual tickets, audience eligibility, travel access, or the complete names of all 16 Team B participants. The translated eyewitness account is one personal testimony and is not a population sample.',
  },
  {
    id: 'AKB15-C499',
    claim: '2009-09-01的紐約主辦新聞稿稱7月巴黎Japan Expo是AKB48「first international appearance」；2007年9月的兩篇同期報道則已把北京Team B演出描述為首次海外Live。兩種來源措辭存在實質差異；2009新聞稿是否只指特定國際展會／活動脈絡沒有說明，故保留為宣傳方歸因，不作無限定的「首次海外演出」史實。',
    source_ids: ['AKB15-S506', 'AKB15-S515', 'AKB15-S516'],
    event_date: null,
    known_since: null,
    date_precision: 'Comparison of a 2009-09-01 promotional release with contemporaneous September 2007 reports; this archival reconciliation is not a newly dated player-facing event.',
    verification_status: 'source_wording_conflict_documented; narrower intended meaning of the 2009 promotional phrase remains unknown',
    scope: 'Attribute the first-international wording to the promoter. Do not erase the earlier Beijing live, claim the New York promoter deliberately misrepresented it, or invent a narrower scope absent source evidence.',
  },
];

const groupEvents = [
  {
    id: 'akb-2007-beijing-team-b-overseas-live',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2007-09-22',
    known_since: '2007-09-22',
    kind: 'team_b_overseas_cultural_conference_live',
    source_ids: ['AKB15-S514', 'AKB15-S515', 'AKB15-S516', 'AKB15-S517'],
    claim_ids: ['AKB15-C497', 'AKB15-C498'],
    verification_status: 'official prior notice plus two contemporaneous completion reports; the official notice does not provide exact dates or full roster',
    actual_attendance: 'No ticket ledger or audited attendance count found. Nikkansports and Livedoor report 600; one translated eyewitness account says seats remained empty and disputes that number.',
    playability: 'research_only; possible fictional discovery routes depend on where the player lives, language and information access, school/family/work time, and whether the event’s unknown entry conditions permit attendance. Reading a later report, missing it, or remaining uninterested are valid outcomes.',
    scope_note: 'The public report supports a 16-person Team B delegation but does not identify all 16, so this event has no inferred full member roster. The published six-song list can inspire a later-news or fan-discussion encounter; do not mirror lyrics, invent an open ticket, or treat the 600 figure as settled. The reported Beijing live predates the 2009 promoter’s Paris “first international appearance” wording; preserve that phrase only as attributed marketing language.',
  },
];

const memberEvents = [
  {
    id: 'akb15-member-2007-beijing-watanabe-mayu', generation: 3, cohort: '3期',
    member_id: 'akb-candidate:g3-watanabe-mayu', member_name_ja: '渡辺麻友',
    event_date: '2007-09-22', known_since: '2007-09-23', announcement_date: '2007-09-23',
    kind: 'public_post_show_statement_about_overseas_debut',
    topic_group: 'akb_2007_beijing_team_b_first_overseas_live',
    source_ids: ['AKB15-S516'], claim_ids: ['AKB15-C498'],
    verification_status: 'contemporaneous Livedoor report attributes a public post-show comment to 渡辺麻友 about performing in China as AKB48’s first overseas live; paraphrased, not extended into private dialogue',
    content_sensitivity: 'attributed_public_member_statement; no private member-to-player relationship inferred',
    member_year_counted: true,
    research_target_tier: 'historical_kami8_priority_8_topics',
    playability: 'research_only; a player may encounter the attributed press comment through later coverage, a classmate, or a media route, and may also miss or skip it.',
    date_precision: 'Performance dated September 22; named public comment was published in the September 23 contemporaneous report.',
    scope_note: 'One shared Beijing trip topic for this member-year. The article’s attributed comment is a public media record, not an authentic direct message to the player or proof of all fans’ feelings.',
  },
  {
    id: 'akb15-member-2007-beijing-hirajima-natsumi', generation: 1, cohort: '1期',
    member_id: 'akb-person:4d0591b9bcdb', member_name_ja: '平嶋夏海',
    event_date: '2007-09-22', known_since: '2007-09-23', announcement_date: '2007-09-23',
    kind: 'public_post_show_statement_about_overseas_debut',
    topic_group: 'akb_2007_beijing_team_b_first_overseas_live',
    source_ids: ['AKB15-S516'], claim_ids: ['AKB15-C498'],
    verification_status: 'contemporaneous Livedoor report attributes a public post-show comment to 平嶋夏海 about looking forward to China and welcoming the audience; paraphrased, not extended into private dialogue',
    content_sensitivity: 'attributed_public_member_statement; no private member-to-player relationship inferred',
    member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; a player may first meet the member’s name through the report or hear about the show later; no player response is presumed.',
    date_precision: 'Performance dated September 22; named public comment was published in the September 23 contemporaneous report.',
    scope_note: 'One shared Beijing trip topic for this member-year. Do not expand the published statement into a claim about all Team B members, all Chinese fans, or private interaction.',
  },
];

write(`${pack}/sources.json`, upsert(read(`${pack}/sources.json`), sources));
write(`${pack}/claims.json`, upsert(read(`${pack}/claims.json`), claims));
write(`${pack}/events.json`, upsert(read(`${pack}/events.json`), groupEvents));
const allMemberEvents = upsert(read(`${pack}/member-events.json`), memberEvents);
write(`${pack}/member-events.json`, allMemberEvents);

// Update the earlier New York promotional claim with the later archival reconciliation, while retaining attribution.
const eventPath = `${pack}/events.json`;
const allEvents = read(eventPath);
const ny = allEvents.find((row) => row.id === 'akb-2009-new-york-webster-hall-show-announced');
if (!ny) throw new Error('H75 New York announcement event not found');
if (!ny.scope_note.includes('H78')) ny.scope_note += ' H78 documents two contemporaneous reports of an earlier 2007 Beijing Team B overseas live. The promoter’s phrase “first international appearance” remains attributed and its intended narrower scope is unknown.';
write(eventPath, allEvents);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h75 = matrix.rows.find((row) => row.id === 'H75');
if (!h75) throw new Error('H75 Paris acceptance row not found');
h75.research_status = h75.research_status.replace(
  'which is preserved as an attributed claim pending reconciliation with older references.',
  'which remains an attributed promoter phrase after H78 documented a 2007 Beijing overseas live; the intended narrower scope, if any, is unstated.',
);
h75.acceptance_contract = h75.acceptance_contract.replace(
  '對2007北京等較早參考尚未核實，不能當無爭議總史實。',
  'H78已核實2007-09-22北京Team B海外Live的兩篇同期報道；2009主辦稿的「first international appearance」仍只歸因主辦方，是否指較窄脈絡未說明，不能當無爭議總史實。',
);
matrix.rows = upsert(matrix.rows, [{
  id: 'H78',
  title: '2007北京：Team B海外Live與巴黎「首次國際登場」說法對照',
  year_range: '2007–2009',
  claim_ids: ['AKB15-C497', 'AKB15-C498', 'AKB15-C499'],
  research_status: 'AKB official blog announced in September that Team B would appear at the Beijing cultural conference; its visible body does not give the posting date, exact event date or entry rules. Nikkansports on Sep 22 and Livedoor on Sep 23 report the Sep 22 performance, 16 Team B members, six songs and a first overseas live. Both report about 600 attendees/local fans, while a Sep 27 translated attendee account says there were empty seats and disputes the number. Livedoor attributes public post-show comments to 渡辺麻友 and 平嶋夏海. The 2009 New York release’s “first international appearance” phrasing conflicts with this earlier documented live unless a narrower scope was intended; that scope is unstated.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '分開官方預告與2007-09-22已完成演出；同期日刊スポーツ／livedoor均稱北京場是首次海外Live，報告Team B 16人及六首歌。600人只是同期報道數字，2007-09-27轉載的單一個人見證指場內仍有空位並質疑該數；沒有售票／入場核數資料，不裁定哪個人口數準確。事件屬文化交流會，公開入場資格、門票、交通與外地訊息接觸未知；玩家可經朋友、校園、家人或稍後報道接觸，也可缺席、錯過、略過或不入坑。只有livedoor明確具名並刊出演後公開說法的渡辺麻友與平嶋夏海各新增一個共同旅程topic；不把Team B團體的16人推成完整個人出演名單，不採用匿名fan的私人互動作遊戲對白。2009主辦新聞稿稱巴黎是「first international appearance」須歸因；它與2007較早海外Live報道不相容於無限定的「首次」，但新聞稿可能指較窄脈絡而未有說明。全部research-only，沒有runtime或玩家曝光率校準。',
  evidence: [`${pack}/sources.json#AKB15-S514`, `${pack}/sources.json#AKB15-S515`, `${pack}/sources.json#AKB15-S516`, `${pack}/sources.json#AKB15-S517`, `${pack}/sources.json#AKB15-S506`, 'docs/research/akb-2007-beijing-first-overseas-live.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Two named member-year topics share one Team B Beijing trip. Attendance eligibility, full roster, exact official announcement date and player reach remain unknown.',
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
const countable = allMemberEvents.filter((row) => row.member_year_counted === true);
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
summary.implementation.source_count = read(`${pack}/sources.json`).length;
summary.implementation.claim_count = read(`${pack}/claims.json`).length;
summary.implementation.early_group_event_research_rows = read(`${pack}/events.json`).length;
summary.implementation.early_member_event_candidates = allMemberEvents.length;
summary.implementation.early_member_event_candidates_counted = countable.length;
summary.implementation.early_member_event_candidates_counted_before_2026 = countable.filter((row) => !row.id.startsWith('akb15-member-2026-')).length;
summary.implementation.early_member_event_candidates_counted_in_2026 = countable.filter((row) => row.id.startsWith('akb15-member-2026-')).length;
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
summary.implementation.latest_batch = 'H78: 2007 Beijing Team B overseas live and 2009 Paris first-appearance wording reconciliation; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.denominator_unknown = true;
write('output/r15-summary.json', summary);

console.log(JSON.stringify({ batch: 'H78', sourcesAdded: sources.length, claimsAdded: claims.length, groupEventsAdded: groupEvents.length, memberCandidatesAdded: memberEvents.length, totals: { sources: summary.implementation.source_count, claims: summary.implementation.claim_count, groupEvents: summary.implementation.early_group_event_research_rows, memberCandidates: summary.implementation.early_member_event_candidates, countedCandidates: summary.implementation.early_member_event_candidates_counted, memberYears: coverage.counts.known_verified_member_year_records, meets: coverage.counts.member_years_meeting_assigned_topic_target, below: coverage.counts.member_years_below_assigned_topic_target, atLeast2: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline }, matrix: matrix.counts }, null, 2));

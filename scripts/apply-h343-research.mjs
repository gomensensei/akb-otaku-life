import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`, memberEvents: `${corpus}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const reportPath = 'docs/research/akb-2010-majisuka-episode5-late-night-viewer-memory-h343.md';
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

assert(data.sources.length === 1430 && data.claims.length === 1437 && data.events.length === 1094 && data.memberEvents.length === 4084, 'H343 corpus baseline changed; reconcile before applying.');
assert(data.coverage.counts.unique_member_identity_records === 421 && data.coverage.counts.known_verified_member_year_records === 991 && data.coverage.counts.verified_member_year_denominator === null && data.roster.counts.member_date_evidence_facts === 2629, 'H343 chronology baseline changed.');
assert(data.matrix.counts.rows === 330 && data.matrix.counts.checks === 329 && data.matrix.counts.gap === 313 && data.summary.latest_research_batch === 'H342' && data.summary.research_validation_passed === 346 && data.summary.research_validation_failed === 0, 'H343 requires the passed H342 baseline.');

const ids = {
  sources: ['AKB15-S1432', 'AKB15-S1433'],
  claims: ['AKB15-C1438', 'AKB15-C1439'],
  event: 'akb-2010-majisuka-episode5-and-next-day-viewer-review',
  topic: 'akb_2010_majisuka_episode5_shared_cast_and_viewer_memory',
  matrix: 'H343',
};
const urls = [
  'https://www.tv-tokyo.co.jp/majisuka/nachu/blog06.html',
  'https://ameblo.jp/the-dark/entry-10452567634.html',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H343 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H343 claim, event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => row.topic_group === ids.topic), 'H343 member topic already exists.');

const memberSpecs = [
  { name: '秋元才加', slug: 'akimoto-sayaka', role: 'TV Tokyo’s episode-five staff report identifies 秋元才加 as the performer of the fictional role チョウコク. This is a public screen-work credit, not a claim about her private personality.' },
  { name: '渡辺麻友', slug: 'watanabe-mayu', role: 'TV Tokyo’s episode-five staff report identifies 渡辺麻友 as the performer of the fictional role ネズミ. The official page describes the role within the drama; it does not describe her private personality.' },
  { name: '峯岸みなみ', slug: 'minegishi-minami', role: 'TV Tokyo’s episode-five staff report identifies 峯岸みなみ as the performer of the fictional student-council-president role. This is a public screen-work credit only.' },
  { name: '佐藤亜美菜', slug: 'sato-amina', role: 'TV Tokyo’s episode-five staff report names 佐藤亜美菜 as the performer of the fictional role チハル. This records a public drama appearance, not private behavior.' },
];
const cast = memberSpecs.map((row) => {
  const identity = data.coverage.members.find((candidate) => candidate.name_ja === row.name);
  const year = identity && data.coverage.member_years.find((candidate) => candidate.member_id === identity.id && candidate.year === 2010);
  assert(identity && year && !year.counted_topic_ids.includes(ids.topic), `H343 requires an uncounted canonical 2010 topic for ${row.name}.`);
  assert(!identity.membership_intervals_verified.some((fact) => fact.activity_presence_at === '2010-02-05' && fact.source_ids.includes(ids.sources[0])), `H343 point presence already exists for ${row.name}.`);
  return { ...row, identity, year };
});
const yukari = data.coverage.members.find((candidate) => candidate.name_ja === '佐藤由加理');
assert(yukari, 'H343 official report names 佐藤由加理; the existing canonical identity must be reused.');

const sourceRows = [
  {
    id: ids.sources[0], title: 'テレビ東京官方 NACHU REPORT：《マジすか学園》第5話', url: urls[0], published_at: '2010-02-10',
    publication_date_status: 'The official page displays 10/02/10; an adjacent entry displays 10/02/03, corroborating the page’s YY/MM/DD format. The page is a dated production/staff report, not a broadcast log.',
    retrieved_at: '2026-11-16', source_level: 'A_official_tv_tokyo_production_report_directly_opened',
    observed_via: 'Directly opened TV Tokyo NACHU REPORT page dated 10/02/10. It labels the entry 第5話; names 秋元才加 as チョウコク, 渡辺麻友 as ネズミ, 峯岸みなみ as 生徒会長, and later names 佐藤由加理 and 佐藤亜美菜 in roles サナエ and チハル. It also discusses production/set details. This is an official production-side feature, not an episode-specific air-check or a complete cast roster.',
    content_sensitivity: 'Public drama credits and production notes; character descriptions are fictional, not statements about performers’ private personalities.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0]],
    retrieval_status: 'Official report page directly opened and read; page date and named roles recorded. The source does not independently log the exact transmission date/time or list every cast member in episode five.',
  },
  {
    id: ids.sources[1], title: 'Ameblo同期個人觀後記：《マジすか学園》第5話', url: urls[1], published_at: '2010-02-06',
    publication_date_status: 'Search metadata for this exact article displays 2010年02月06日; the article body was directly opened, though the rendered body does not expose a separate timestamp.',
    retrieved_at: '2026-11-16', source_level: 'C_contemporaneous_individual_fan_review_directly_opened_with_indexed_date_metadata',
    observed_via: 'Directly opened one personal Ameblo review; indexed page metadata dates it 2010-02-06. The author gives episode five a personal score of 7, names 秋元才加, 渡辺麻友 and 峯岸みなみ, says the episode introduced many performers at once and was hard for the writer to follow, and compares the series’ faction storytelling to WWE. This is one author’s taste and retrospective framing, not a general fan consensus, ratings survey, proof of live viewing or evidence about access in any location.',
    content_sensitivity: 'Public individual media commentary; author identity and unrelated personal details are not copied.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[1]],
    retrieval_status: 'Article body directly opened; the publication date is supplied by indexed metadata for the exact page. No claim is made that the author watched live or watched in a specific region.',
  },
];

const claimRows = [
  {
    id: ids.claims[0],
    claim: 'テレビ東京の公式第5話制作レポート（ページ表示日2010-02-10）は《マジすか学園》第5話の場面・役名として、秋元才加＝チョウコク、渡辺麻友＝ネズミ、峯岸みなみ＝生徒会長を記し、佐藤由加理と佐藤亜美菜も別役で挙げる。AKB48の2009-12-03公式告知は1月8日から毎週金曜深夜0:12の編成を示し、週次順序から2月5日（金）深夜の番組枠と対応するが、個別話数の送出記録は今回未取得。0:12開始は暦上2月6日（土）であり、日付は金曜番組表の表示日として保存する。',
    source_ids: ['AKB15-S445', ids.sources[0]], event_date: '2010-02-05', known_since: '2010-02-10',
    date_precision: 'The Friday program-date label follows the official weekly schedule and episode order; the 00:12 JST slot starts after midnight on 2010-02-06. The official staff report is dated Feb 10; no episode-specific daily TX transmission log was retrieved.',
    verification_status: 'Official report verifies episode-five role credits; Feb 5 is a schedule-derived program-date label, not a separately retrieved broadcast log.',
    scope: 'TV Tokyo’s announcement explicitly names TV Tokyo-series Friday late-night scheduling and a Monday broadcast three days later for TV Osaka only. It does not establish prefecture-wide carriage, overseas reception, a player’s device/household access, later recordings or full cast list. 佐藤由加理 was not an AKB48 member-year in 2010 and is named as a performer in the group event only; she is not added to the AKB member-year coverage count.',
  },
  {
    id: ids.claims[1],
    claim: '一名同期Ameblo作者的《マジすか学園》第5話觀後記由頁面索引日期標為2010-02-06。作者個人給出7分，說一話中同時出場人物不少、自己一時難以跟上，並以WWE分組／軍團敘事形容連續劇安排；這只能代表該作者的觀感，不能推為觀眾普遍反應、節目收視或所有粉絲的評價。',
    source_ids: [ids.sources[1]], event_date: '2010-02-06', known_since: '2010-02-06',
    date_precision: 'Indexed publication metadata gives 2010-02-06; the review names episode five but does not state an exact viewing time or location.',
    verification_status: 'One contemporaneous personal review was directly opened; the exact page date comes from indexed metadata and its opinions remain individually attributed.',
    scope: 'Do not infer live viewing, a general fan reaction, ratings, household access, local channel availability or the author’s private relationship with any performer. The author’s WWE comparison is a subjective interpretation of fictional faction storytelling.',
  },
];

const eventRows = [{
  id: ids.event, generation: null,
  member_ids: [...cast.map((row) => row.identity.id), yukari.id],
  member_names_ja: [...cast.map((row) => row.name), '佐藤由加理'],
  event_date: '2010-02-05', known_since: '2010-02-06', kind: 'late_night_drama_episode_five_and_next_day_personal_viewer_memory',
  source_ids: ['AKB15-S445', ...ids.sources], claim_ids: ids.claims,
  verification_status: 'Official TV Tokyo production notes identify episode-five performers and the published program schedule supports a Friday Feb 5 late-night slot label; a dated Feb 6 personal review confirms the episode had entered contemporaneous discussion. The exact daily transmission log was not retrieved.',
  actual_attendance: 'This is a broadcast and media-discussion record, not a live event. The review verifies one author wrote about episode five by Feb 6; it does not verify live viewing, the author’s location, all cast, or who else watched.',
  playability: 'research_only; an AKB-curious student might try the Friday late-night slot, ask a household member to record it, read a next-day review, or skip it before school. A shift worker may miss the slot and encounter the story later; a drama watcher may follow the ensemble without becoming an AKB fan; someone outside verified carriage areas, sharing one television, uninterested in the genre, or too tired can have no exposure. Access, recording, later viewing and personal reactions remain player choices, not historical claims.',
  related_event_ids: ['akb-2010-majisuka-premiere-and-serial-cast-reveal'],
  scope_note: 'Keep the Feb 5 Friday program-date label separate from the actual Feb 6 00:12 JST clock start, the Feb 6 fan-review publication, and the Feb 10 official staff report. The review’s cast/age/faction opinions are one person’s perspective, not a fan consensus. The listed names are source-identified performers, not a complete episode cast. 佐藤由加理 is named for event context but is not counted as an AKB 2010 member-year.',
}];

const topicRows = cast.map((row) => ({
  id: `akb15-member-h343-${row.slug}-2010-majisuka-episode5`, generation: row.year.generation, cohort: row.year.cohort_label,
  member_id: row.identity.id, member_name_ja: row.name, event_date: '2010-02-05', announcement_date: null, known_since: '2010-02-10',
  kind: 'official_episode_five_drama_performance_credit', participation_role: row.role,
  topic_group: ids.topic, related_event_id: ids.event, related_event_ids: [ids.event],
  source_ids: [ids.sources[0]], claim_ids: [ids.claims[0]],
  verification_status: 'Official TV Tokyo episode-five production report names the role; the date uses the weekly Friday program label and is not a separate transmission log.',
  content_sensitivity: 'publicly_reported_fictional_role_or_official_group_media_topic', member_year_counted: true,
  research_target_tier: row.year.assigned_priority_groups.includes('historical_kami8') ? 'historical_kami8_8_topics' : row.year.generation >= 1 && row.year.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
  playability: 'research_only; public fictional-role credit only. Do not infer that the player watched, that the role describes the real performer, or that a member personally responded to a fan.',
  date_precision: 'The performance topic is assigned the 2010-02-05 Friday program-date label derived from the official weekly schedule; the 00:12 JST slot is on calendar date Feb 6. No episode-specific daily transmission log was retrieved.',
  scope_note: 'One shared public drama-work topic for this performer. The next-day viewer review is one author’s opinion and is not used to characterize this member or all fans.',
}));

const matrixRow = {
  id: ids.matrix, subject: '《マジすか学園》第5話：深夜電視、次日觀後記與多團演出陣容', year_range: '2010-02-05/2010-02-10',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: '電視東京官方2009年告知提供系列週五深夜時段及TV大阪延後播出資訊；官方NACHU REPORT在2010-02-10標記第5話並列出多位角色出演者；一名Ameblo作者的索引日期為2010-02-06，留下個人觀後評價。2月5日是依週播順序保存的星期五節目表日期，00:12的實際時鐘已是2月6日；這不是本輪直取的逐話送出紀錄。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '若未來實裝，需把作品排程日期、跨午夜時鐘、次日個人評論與官方製作回顧分開；例如2010-02-05節目表標籤與00:12 JST的2月6日實際時鐘不能混為同一種日期。地域收訊／頻道、共用電視、工作班次、上學／照護、錄影能力及稍後DVD購買由角色生活條件和選擇決定；不能因東京電視台系排程而推成全日本或海外都能看。玩家可以追劇、追某位演員、讀翌日評論、請家人錄影、錯過、之後補看、只喜歡劇情、不因此入坑、略過或完全無接觸。單一作者對多人物難跟與WWE軍團的比喻只代表個人觀感，不是粉絲共識或收視數據；真人成員只記公開出演，不把劇中性格投射到本人。所有故事仍research-only，未接runtime／存檔／replay。',
  evidence: [
    ...ids.sources.map((id) => `${corpus}/sources.json#${id}`), `${corpus}/sources.json#AKB15-S445`,
    ...ids.claims.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${ids.event}`,
    ...topicRows.map((row) => `${corpus}/member-events.json#${row.id}`),
    ...cast.map((row) => `${chronology}/member-roster-register.json#2010-02-05-${row.slug}-episode5-presence`),
    reportPath,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one episode/discussion event and four directly sourced AKB member-year work topics. 佐藤由加理 remains event context only because her AKB member-year had ended before 2010. Scheduled access and all player story paths remain research-only; no runtime, save, replay or frozen 0.11 files are modified.',
};

const report = `# H343｜《マジすか学園》第5話：深夜電視與翌日的一篇觀後記

**研究日期：2026-11-16｜資料狀態：電視東京官方週播公告及第5話製作報告已直讀；一篇Ameblo同期觀後記已直讀，發表日期由該頁搜尋索引補足。排程、跨午夜時鐘、劇中角色、個人評價與虛構玩家生活分層保存；本批沒有改runtime。**

## 先把「週五深夜」與實際日期分開

AKB48官方2009-12-03的公告說《マジすか学園》由2010-01-08起在テレビ東京系列逢星期五深夜0:12–0:53播出；テレビ大阪另排星期一深夜、延後三日。這證明當時公開的節目時段與一個例外區域，不能外推成日本各府縣或海外都能即晚收看。[AKB48官方節目公告](https://www.akb48.co.jp/news/detailpage/6004)

依照該週播順序，第5話對應2010-02-05的星期五節目表日期；節目在00:12開始，實際鐘面已是2月6日星期六。電視東京官方報告頁標示10/02/10，並明確寫「第5話」；鄰近的官方舊稿標示10/02/03，可交叉確認日期格式。官方製作報告不是逐話送出記錄，所以資料把2月5日當作**節目表日期標籤**，不假裝另有當晚廣播日誌。[電視東京官方第5話NACHU REPORT](https://www.tv-tokyo.co.jp/majisuka/nachu/blog06.html)

官方製作記錄把秋元才加列為チョウコク、渡辺麻友列為ネズミ、峯岸みなみ列為生徒会長；同頁也提到佐藤亜美菜與佐藤由加理的角色。這些是演員的公開作品資料，劇中角色不等於真人私下性格。佐藤由加理在2010年已不屬AKB48人年，因此只留在群體作品脈絡，不加入AKB成員年度題材統計。

## 下一天，一位觀眾覺得人太多、但想起職業摔角

一名Ameblo作者的同期文章索引日期為2010-02-06，標題和正文都在談第5話。作者給這集個人7分，提到角色和成員一次出現不少、自己一時難以跟上；他把多團演出及陣營衝突聯想到WWE節目中的分組和軍團故事。這是一位觀眾的口味與比喻，不是收視率、飯圈共識，也沒有證明他在首播時間看直播或位於哪個地方。[同期Ameblo單一觀眾觀後記](https://ameblo.jp/the-dark/entry-10452567634.html)

這提供一條比「看見新單曲便入坑」不同的情緒入口：玩家可以本來只喜歡深夜日劇或職業摔角，先被多團演出陣容吸引；也可以覺得人太多、看不懂關係而退出。首次接觸AKB不必由歌曲、握手會或劇場開始。

## 同一話，幾種不同人生

- 高中生星期五晚有空，可能試著追播，或要先問家人可否錄影；星期六早上還有補習或球隊活動，便可能寧願睡覺，翌日只讀到同學轉來的短評。
- 夜班工作者可能在節目播出時返工，回家後只看到一篇評論；有空時才找DVD或其他當時可取得的重播機會。實際渠道、家庭錄影和購買能力須依年代及地區條件決定，不能預設人人都有。
- 已看AKB節目的老飯可能認出某位成員，第一次入坑的新飯則要花時間認人；兩人都可以只記得角色、演出風格或劇集的陣營配置，而不立即選推。
- 一位只喜歡推理劇、摔角或校園故事的觀眾，可以把節目當一晚娛樂，不增加粉絲投入；嫌人物太多、題材不合、當晚太累、家庭共用電視或沒有本地頻道，也都可以略過、完全沒接觸或稍後再遇上。

以上是原創、條件式玩家遭遇，不是當年觀眾證言。沒有「必須看直播」或「看完即成飯」的結果；可以記住、忘掉、延後、淡出，之後由其他事件再接上。

## 成員索引與完成邊界

- 新增4名AKB現役成員共享的公開作品題材：秋元才加、渡辺麻友、峯岸みなみ、佐藤亜美菜；每人僅新增一筆2010年度題材與同一節目表日期的點狀presence，不延長在籍區間，也不代表完整cast名單。
- 佐藤由加理只列在事件層，沒有新增AKB人年／年度候選。沒有新增身份或人年。
- 新增2來源／2主張／1群體事件／4成員候選／4日期事實；累計1,432來源／1,439主張／1,095群體事件／4,088成員候選；421身份、991已核人年（完整人年分母unknown）、2,633日期事實；matrix 331列（330 checks／314 gap／16 partial／1 reference／0 full）。
- 節目遭遇仍research-only，沒有接入runtime／存檔／replay，凍結0.11未改。指定研究validator將在驗收更新後執行；它只檢查研究資料與凍結完整性，不等於遊戲實玩。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h343-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), reportPath]) {
  const original = path.resolve(root, file);
  if (existsSync(original)) copyFileSync(original, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sourceRows);
data.claims.push(...claimRows);
data.events.push(...eventRows);
data.memberEvents.push(...topicRows);
const debut = data.events.find((row) => row.id === 'akb-2010-majisuka-premiere-and-serial-cast-reveal');
assert(debut, 'H343 requires the existing premiere event to connect the episode chronology.');
debut.related_event_ids = [...new Set([...(debut.related_event_ids ?? []), ids.event])];
data.events.find((row) => row.id === ids.event).related_event_ids.push(debut.id);

for (const row of cast) {
  const { identity, year, name, slug } = row;
  identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
  identity.source_ids = [...new Set([...identity.source_ids, ids.sources[0]])];
  identity.membership_intervals_verified.push({
    activity_presence_at: '2010-02-05', valid_from: null, valid_to: null, source_ids: [ids.sources[0]],
    interval_type: 'named performer in an episode-specific official production report; schedule-derived Friday program-date point, no continuous membership interval inferred',
    verification_status: 'TV Tokyo official report names this performer in episode five; the Friday program-date is derived from the official weekly schedule, not a retrieved episode-specific transmission log.',
  });
  identity.roster_source_status += '; H343 supports an episode-five public screen-work credit on the schedule-derived Friday program-date; no continuous membership interval or viewer access is inferred';
  identity.member_event_candidates.push({
    id: `akb15-member-h343-${slug}-2010-majisuka-episode5`, event_date: '2010-02-05', event_year: 2010,
    kind: 'official_episode_five_drama_performance_credit', topic_group: ids.topic, source_ids: [ids.sources[0]],
    verification_status: 'Official TV Tokyo report names the role; program date follows the weekly schedule label and is not an episode-specific daily log.',
    counted_toward_member_year_target: true,
  });
  year.counted_topic_ids.push(ids.topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  data.roster.date_evidence.push({
    member_id: identity.id, cohort_label: year.cohort_label, cohort_path_labels: [year.cohort_label],
    fact_type: 'date_specific_public_activity_presence', date_value: '2010-02-05', date_precision: 'day', source_ids: ['AKB15-S445', ids.sources[0]],
    status: 'Official TV Tokyo report names the performer in episode five; 2010-02-05 is the weekly Friday program-date label. The 00:12 JST slot starts on calendar date Feb 6; no separate episode-specific transmission log was retrieved.',
    interpretation: `One date-specific screen-work point for ${name}; it does not verify a continuous membership interval, player access, or a private interaction.`,
  });
  const cohort = data.roster.cohorts.find((candidate) => candidate.cohort_label === year.cohort_label);
  assert(cohort, `H343 roster cohort ${year.cohort_label} is missing.`);
  cohort.date_specific_presence_fact_count += 1;
}

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.updated_at = '2026-11-16';
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.updated_at = '2026-11-16';
data.matrix.rows.push({
  ...JSON.parse(JSON.stringify(data.matrix.rows.find((row) => row.id === 'H342'))),
  ...matrixRow,
});
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'roster', 'matrix']) write(files[key], data[key]);

const latest = 'H343: TV Tokyo episode-five production notes and one contemporaneous personal review create a late-night drama entry point; the Friday schedule date is explicitly separated from the post-midnight clock, next-day review, and later staff report. Four active AKB performers receive one shared 2010 work topic each. All player paths remain research-only.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: data.coverage.counts.verified_member_year_denominator,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: ids.matrix, latest_batch: ids.matrix, latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: sourceRows.length, latest_batch_claims_added: claimRows.length,
  latest_batch_group_events_added: eventRows.length, latest_batch_group_events_updated: 1, latest_batch_duplicate_member_rows_removed: 0,
  latest_batch_member_event_rows_added: topicRows.length, latest_batch_member_event_candidates_added: topicRows.length, latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: topicRows.length, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: cast.map((row) => row.name), latest_batch_member_year_pairs: cast.map((row) => `${row.name}@2010`),
  latest_batch_topic_counts: { [ids.topic]: topicRows.length }, latest_batch_date_presence_facts_added: topicRows.length,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H343 data ingested; update the acceptance matrix/handoffs, then run the permitted R15 research validator.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H343', added: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length, memberTopics: topicRows.length, identities: 0, personYears: 0, dateFacts: topicRows.length }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.memberEvents.length, identities: data.coverage.counts.unique_member_identity_records, personYears: data.coverage.counts.known_verified_member_year_records, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, memberYears: cast.map(({ name, year }) => ({ name, year: year.year, topics: year.counted_topic_count, target: year.required_topic_count })), backup: backupDir, report: reportPath }, null, 2));

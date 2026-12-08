import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const reportPath = 'docs/research/akb-2010-oricon-year-end-single-ranking-h349.md';
const eventId = 'akb-2010-oricon-year-end-singles-ranking-beginner-and-heavy-rotation';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', report: reportPath,
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'report').map(([key, file]) => [key, read(file)]));

assert(data.sources.length === 1448 && data.claims.length === 1455 && data.events.length === 1104,
  'H349 requires the validated H348 corpus baseline.');
assert(data.matrix.counts.rows === 336 && data.matrix.counts.checks === 335 && data.matrix.counts.gap === 319,
  'H349 requires the validated H348 matrix baseline.');
assert(data.summary.latest_research_batch === 'H348' && data.summary.research_validation_passed === 352 && data.summary.research_validation_failed === 0,
  'H349 requires the passed H348 research validator baseline.');
assert(data.summary.member_date_evidence_facts === 2646 && data.summary.known_verified_member_year_records === 992,
  'H349 must preserve the H348 roster counters.');
const ids = { sources: ['AKB15-S1450', 'AKB15-S1451'], claims: ['AKB15-C1456', 'AKB15-C1457'] };
assert(![data.sources, data.claims, data.events].some((rows) => rows.some((row) =>
  [...ids.sources, ...ids.claims].includes(row.id) || row.id === eventId || /第43回オリコン年間ランキング 2010|2010年年間シングルランキング/.test(JSON.stringify(row)))),
  'H349 source/claim/event already exists; reconcile instead of duplicating.');
assert(!data.matrix.rows.some((row) => row.id === 'H349') && !existsSync(path.resolve(root, reportPath)), 'H349 matrix/report already exists.');

const S = ids.sources;
const C = ids.claims;
const sources = [
  {
    id: S[0], title: 'オリコン株式会社：第43回オリコン年間ランキング2010発表',
    url: 'https://www.oricon.jp/files/news/20101220.pdf', published_at: '2010-12-20',
    publication_date_status: 'The release itself is dated 2010-12-20.', retrieved_at: '2026-11-16',
    source_level: 'A_official_chart_news_release_directly_opened',
    observed_via: 'Directly opened ORICON corporate release PDF. It announces the 43rd annual ranking for 2010 and specifies the chart issue-date period as 2009-12-28付 through 2010-12-20付. Its table lists AKB48「Beginner」as No. 1 for both the single work-copy ranking and single work sales-amount ranking; Arashi is No. 1 in artist total sales and artist single sales amount. The release also describes ORICON daily, weekly and monthly rankings as based on actual sales data collected from 39,580 cooperating stores. This is a company description of its survey cooperation network, not a census of all transactions, unique buyers or fans; the annual chart issue-date range should not be rewritten as the calendar-year dates.',
    content_sensitivity: 'Public chart and corporate methodology description.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[0]],
    retrieval_status: 'Official one-page news release directly opened; date, period, category leaders and cooperating-store methodology statement visible.',
  },
  {
    id: S[1], title: 'MANTANWEB 2010-12-20：AKB48が年間シングル1、2位',
    url: 'https://mantan-web.jp/article/20101219dog00m200034000c.html', published_at: '2010-12-20',
    publication_date_status: 'Article page displays 2010-12-20 04:00 and a MANTANWEB editorial byline; the final paragraph attributes the report to 毎日新聞デジタル.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporary_named_report_directly_opened',
    observed_via: 'Directly opened contemporary report. It says「Beginner」(released 2010-10-27) and「ヘビーローテーション」(released 2010-08-18) ranked No. 1 and No. 2 in the annual singles chart, with rounded period sales of 954,000 and 713,000 copies. It reports「Beginner」No. 1 in work-level single sales amount at 1.24 billion yen, and four AKB48 works in the top ten. It frames the No. 1/No. 2 result as a 32-year interval since Pink Lady for female idol acts. The article is a contemporaneous secondary account, not an independent count of buyers or fans.',
    content_sensitivity: 'Public chart reporting and attributed historical comparison.', rights_status: 'limited_factual_paraphrase_only', claims: [C[1]],
    retrieval_status: 'Contemporary MANTANWEB report directly opened; publication time, rounded sales, rank order, work-value ranking and reported top-ten count visible.',
  },
];

const claims = [
  {
    id: C[0], claim: 'オリコン株式会社於2010-12-20公布第43回2010年年間ランキング，明列集計期為2009-12-28付至2010-12-20付；該表把AKB48「Beginner」列為單曲「作品別売上枚数」及「作品別売上金額」兩榜第一，歌手總銷售額榜第一則為嵐。公告另稱其日、週、月榜使用從39,580間調查合作店收集的實銷資料；這是公司所述資料網絡，不等同全市場普查、獨立買家數或粉絲數。',
    source_ids: [S[0]], event_date: '2010-12-20', known_since: '2010-12-20', date_precision: 'The annual chart uses chart issue dates from 2009-12-28付 through 2010-12-20付; the corporate announcement is dated 2010-12-20.',
    verification_status: 'Directly opened ORICON corporate release identifies the annual ranking, issue-date span, single work-copy and work-value leaders, artist-sales leader, and the company’s cooperating-store data description.',
    scope: 'Do not call the chart span 2010-01-01 through 2010-12-31. The release does not establish unique purchasers, fans, all-market coverage, or every raw sale included in the annual list.',
  },
  {
    id: C[1], claim: 'MANTANWEB於2010-12-20報道，ORICON年度單曲榜期間內「Beginner」約95.4萬枚列第一、「ヘビーローテーション」約71.3萬枚列第二；並報「Beginner」以約12.4億円列作品別單曲銷售金額第一，AKB48有四作進入前十。文中把女性偶像連續取得年度單曲第一、二位的上次例子追溯至Pink Lady（1978年）；這是該篇同期報道採用的歷史比較。',
    source_ids: [S[1]], event_date: '2010-12-20', known_since: '2010-12-20', date_precision: 'Contemporary article published at 04:00 on 2010-12-20; amounts are rounded as reported by MANTANWEB.',
    verification_status: 'Contemporary named outlet directly reports the period ranks, rounded copy totals, amount category and four-work top-ten count; exact rounded figures remain attributed to the article.',
    scope: 'Do not equate copies with buyers, household listeners or fans, or use them as a 粉絲數. Do not reinterpret the work-level sales-amount ranking as AKB48 artist-total revenue; ORICON release names Arashi for artist total sales.',
  },
];

const related = [
  'akb-2010-beginner-single-release',
  'akb-2010-beginner-oricon-first-week-report',
  'akb-2010-beginner-riaj-million-certification',
  'akb-2010-heavy-rotation-release',
  'akb-2010-beginner-japan-record-award-excellence-and-2011-callback',
];
assert(related.every((id) => data.events.some((row) => row.id === id)), 'H349 chronology links must point to existing events.');
const event = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-12-20', known_since: '2010-12-20',
  kind: 'oricon_annual_single_rankings_published', source_ids: S, claim_ids: C,
  verification_status: 'ORICON corporate release directly identifies the chart issue-date span and category leaders; MANTANWEB provides contemporaneous rounded sales, 1-2 order and a top-ten summary. Keep work-level copy/value charts separate from artist-total sales.',
  actual_attendance: 'Not an audience event. Neither source counts unique buyers, listeners, fan identities or individual player exposure to the ranking.',
  playability: 'research_only; after the 2010-12-20 publication becomes accessible through a character’s actual media environment, the player may encounter a newspaper, entertainment report, household conversation or a later recap, or may miss it. A student might compare the chart with songs heard among classmates; a worker may see the headline after a shift; an overseas or late-arriving fan may encounter it much later or never. These are fictional access routes, not documented audience measurements. Choices may express interest, skepticism about ranking metrics, or no reaction; no purchase, vote or fan-status increase is required, and the chart results remain fixed.',
  related_event_ids: related,
  scope_note: 'One year-end chart publication event linked to existing Beginner/Heavy Rotation release, first-week, certification and award records. Preserve chart issue dates and category definitions; figures are not people. No member-level work, personal purchase, listening, attendance or reaction is inferred.',
};

const report = `# H349｜年榜上的兩首歌：作品排名、金額排名與歌手總銷售額

**研究日期：2026-11-16｜ORICON 2010年12月20日官方新聞稿及同日MANTANWEB報道已直讀。**此批新增年度排行榜的口徑與同期報道，補接既有《Beginner》發售、初週、RIAJ認證及獎項資料；只做research index與未實裝玩法草稿。

## 史實：同一首歌在不同榜類，含義並不相同

ORICON公司於2010年12月20日公布第43回「オリコン年間ランキング2010」。公告把集計期寫為2009年12月28日付至2010年12月20日付，這是榜單日期口徑，不能改寫成完整曆年2010年1月1日至12月31日。官方表列AKB48「Beginner」在單曲作品枚數榜及作品金額榜均居第一；「アーティスト別トータルセールス」第一則是嵐。公告對調查網絡的說明是：日、週、月榜使用從39,580間調查合作店收集的實銷資料；這個數字不是全市場普查，也不是獨立買家、家庭聽眾或粉絲人數。[ORICON官方新聞稿](https://www.oricon.jp/files/news/20101220.pdf)

MANTANWEB同日報道將「Beginner」列作年度單曲第一，期間枚數約95.4萬；「ヘビーローテーション」約71.3萬列第二。報道另稱「Beginner」作品別單曲金額榜第一、約12.4億円，AKB48有四作進入前十。枚數與作品金額同由單一作品奪第一，但歌手總銷售額是另一榜類；官方公告列該榜第一為嵐。MANTAN把女偶像年度單曲榜前兩名的先例追溯到Pink Lady，這裏只保留為該篇同期新聞的歷史比較，不擴張成全日本社會反應。[MANTANWEB同期報道](https://mantan-web.jp/article/20101219dog00m200034000c.html)

這個榜單與已入庫的《Beginner》初週榜、RIAJ認證、年度獎項結果是不同時間尺度：初週排名描述發行初期的週榜；RIAJ認證是業界認證；ORICON年度表是在其公布的日期範圍中比較作品；日本レコード大賞則由評審決定獎項。四者不能用單一「賣了幾多」或「拿了幾多獎」互相代替。[《Beginner》初週與後續回顧索引](../../SOURCE_INVENTORY.md)、[H347獎項研究](akb-2010-beginner-japan-record-awards-and-2011-callback-h347.md)

## 玩家遭遇草稿（未實裝）

角色要先有辦法接觸2010年12月20日的報道，才可能對年榜有反應；這不是每個粉絲都會遇到的強制事件。

- **中學生或高中生：**同學拿《Beginner》與夏天常聽到的「ヘビーローテーション」比較，角色可以加入討論、只記住副歌、覺得排名不代表自己最喜歡的歌，或正忙著考試而沒聽到消息。
- **便利店、工廠或夜班工作者：**休息時看到晚報／娛樂新聞，可能只記得「一二名也是AKB」；也可回家後才讀到完整榜單，或把休息留給自己。當年媒體能否在角色所在地取得仍由遊戲世界中的實際媒體條件決定。
- **日本以外的新飯或遠方玩家：**可在幾週、幾年後讀到日本娛樂報道，把它當作入坑前史；也可能先認識歌曲、完全不知道年榜，不能假設有同步字幕或即時網站存取。
- **重視榜單的老飯：**可以為作品同時拿下枚數榜與金額榜第一而興奮，也可以指出「作品榜」不等於「歌手總銷售額」；玩家對指標的理解可形成記憶，但不改變榜單事實。

玩家可以查榜、和朋友談、不同意把數字當人氣、略過或晚些再知道。不需要購買CD來觸發事件；不把榜單枚數換算為個人粉絲、家庭收聽者或支持者數。所有角色路徑目前research-only，尚未接入runtime。

## 索引、驗收與缺口

- 新增2來源／2主張／1個群體事件；0成員topic／身份／人年／日期presence。連接既有《Beginner》發售、初週、RIAJ認證、獎項及「ヘビーローテーション」發售事件。
- 官方公告日期是2010-12-20，集計期採用「付」標示；不把榜期當完整曆年，也不將39,580間合作店描述成全市場普查。MANTAN所列枚數和金額保留其報道歸因及四捨五入。
- 未核年榜逐週變動、唯一買家／購入者、各國媒體可及性、實際讀者或玩家收看。榜單不證明個別成員在2010整年持續工作、在場或親自推動購買。
- research-only；沒有修改runtime、存檔、replay或凍結0.11。
`;

const matrixRow = {
  id: 'H349', subject: '2010 ORICON年度單曲榜：「Beginner」與「ヘビーローテーション」的作品榜位置', year_range: '2010-12-20', claim_ids: C,
  claim_source: `${corpus}/claims.json`,
  research_status: 'ORICON官方新聞稿給出2010年度榜的付日期集計區間，並分列單曲作品枚數、作品金額與歌手總銷售額：Beginner取得前兩個作品榜首位，歌手總銷售額首位為嵐。MANTAN同期報道補充Beginner約95.4萬枚、ヘビーローテーション約71.3萬枚、前兩位次序、作品金額約12.4億円及四作進入前十。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '只在角色的年份與媒體環境能接觸2010-12-20的公開報道時，才可出現年榜新聞。明示付日榜期，不稱完整曆年；作品枚數、作品金額與歌手總銷售額分開，不將39,580合作店寫成全市場普查。學生可與同學談兩首歌，輪班者可在休息或下班後接觸，海外與後入坑角色可延遲知道或永遠錯過；這些是虛構媒體路徑。保留投入討論、質疑榜單、只聽歌、不理會或晚些閱讀。枚數不是買家、粉絲或收聽人數；玩家購買不改變結果。所有內容research-only，無runtime／存檔／replay驗證，凍結0.11不變。',
  evidence: [...S.map((id) => `${corpus}/sources.json#${id}`), ...C.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${eventId}`,
    ...related.map((id) => `${corpus}/events.json#${id}`), reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One group-level annual chart release only; rounded amounts attributed to MANTANWEB. No member-level topic or listener/buyer estimate.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h349-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const full = path.resolve(root, file);
  if (existsSync(full)) copyFileSync(full, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sources);
data.claims.push(...claims);
data.events.push(event);
const previousRow = data.matrix.rows.find((row) => row.id === 'H348');
assert(previousRow, 'Missing H348 matrix template.');
data.matrix.rows.push({ ...JSON.parse(JSON.stringify(previousRow)), ...matrixRow });
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

for (const [key, file] of Object.entries(files)) {
  if (key === 'summary' || key === 'report') continue;
  if (key === 'matrix') write(file, data.matrix);
  else write(file, data[key]);
}
writeFileSync(path.resolve(root, reportPath), `${report}\n`, 'utf8');

Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks,
  history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H349', latest_batch: 'H349',
  latest_research_batch_note: 'H349 records the ORICON 2010 year-end single-chart issue-date period and separates work-copy, work-value and artist-total sales rankings; MANTAN rounded sales figures remain attributed. Research-only; no buyer or fan counts inferred.',
  latest_batch_note: 'H349 adds one group annual-chart publication event linked to existing Beginner and Heavy Rotation release/first-week/award evidence; no member topic, member-year or presence.',
  latest: 'H349: ORICON 2010 year-end chart publication, Beginner and Heavy Rotation, distinct copy/value/artist-total metrics; media routes are fictional and research-only.',
  latest_batch_runtime_changed: false, latest_batch_sources_added: 2, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0,
  latest_batch_identity_records_added: 0, latest_batch_date_presence_facts_added: 0,
  h349_sources_added: 2, h349_claims_added: 2, h349_group_events_added: 1, h349_member_event_candidates_added: 0,
  h349_new_member_years_added: 0, h349_runtime_changed: false,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H349 ingested; run only the specified R15 research validator. Research-data integrity is not runtime or gameplay verification.',
  research_validation_run_at: null,
});
write(files.summary, data.summary);

console.log(JSON.stringify({ batch: 'H349', added: { sources: 2, claims: 2, groupEvents: 1, memberTopics: 0, memberYears: 0, datePresenceFacts: 0 },
  totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, members: data.summary.member_event_candidates,
    identities: data.summary.unique_member_identity_records, verifiedMemberYears: data.summary.known_verified_member_year_records,
    dateEvidence: data.summary.member_date_evidence_facts, matrix: data.matrix.counts }, backupDir, reportPath }, null, 2));

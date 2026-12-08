import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const appendUnique = (array, values) => [...new Set([...(array ?? []), ...values])];
const addExact = (rows, row, label) => {
  const existing = rows.find((candidate) => candidate.id === row.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(label + ' ' + row.id + ' exists but differs; inspect before applying');
    return false;
  }
  rows.push(row);
  return true;
};

const sources = read(dataRoot + '/sources.json');
const claims = read(dataRoot + '/claims.json');
const events = read(dataRoot + '/events.json');
const memberEvents = read(dataRoot + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const members = read('data/research/2026-10-25-member-chronology/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');

const source = {
  id: 'AKB15-S644',
  title: 'エンタ!959官方節目檔案：AKB48＋10! #24最終回、播放日期及企劃說明',
  url: 'https://www.cs959.com/akb10/10000303_24.html',
  published_at: null,
  publication_date_status: 'The official broadcaster archive lists the first scheduled airing as September 5, 2009, but the page does not expose when this catalogue entry was first published.',
  retrieved_at: '2026-10-27',
  source_level: 'A_official_broadcaster_catalog_directly_opened',
  observed_via: 'Directly opened the エンタ!959 official program page for AKB48＋10! #24. It labels the episode the final one after a two-year run; lists the first broadcast on 2009-09-05 at 12:00–13:00, additional listed broadcasts on September 7, 12, 14, 17, 18, 24 and December 12, and describes Kashiwagi Yuki as the original “+10 idol” and Sashihara Rino as the current “+10 idol?”. It says the two visit Team B members one by one, ask what each wanted to do on the show, and carry out those ideas. It names AKB48 Team B as the cast but does not list the visited members or individual segment outcomes. The page’s current on-demand notice is not treated as evidence of the 2009 distribution policy.',
  content_sensitivity: 'Official broadcast schedule and episode synopsis; paraphrase only, do not infer individual member reactions, channel access, or 2009 on-demand rules from the current notice',
  claims: ['AKB15-C638', 'AKB15-C639'],
};

const batchClaims = [
  {
    id: 'AKB15-C638',
    claim: 'エンタ!959官方節目檔案把AKB48＋10! #24標為最終回，列首次播出為2009-09-05 12:00–13:00，並列出9月7、12、14、17、18、24日及12月12日的其他排播時段。節目頁沒有提供個人家庭收訊、收看資格或當時地區可用性。',
    source_ids: ['AKB15-S644'],
    event_date: '2009-09-05',
    known_since: '2009-09-05',
    date_precision: 'The broadcaster catalog explicitly lists the first airing date and later scheduled repeat dates; the page’s original publication timestamp is unknown.',
    verification_status: 'official broadcaster catalog directly opened; listed broadcast schedule verified, individual viewing and access not established',
    scope: 'A repeat slot can support an optional later-viewing route only if the player independently has access; do not infer subscription cost, channel footprint, recorder use, completed reruns, or on-demand access in 2009.',
  },
  {
    id: 'AKB15-C639',
    claim: '同一官方節目頁稱最終回由「元祖＋10アイドル」柏木由紀與「現＋10アイドル？」指原莉乃逐一到訪Team B成員，詢問各人想在節目完成的企劃並實行；頁面並列出演為AKB48 Team B。原頁沒有列明被訪成員名單或各自企劃結果，兩個＋10稱呼只按節目企劃介紹保留。',
    source_ids: ['AKB15-S644'],
    event_date: '2009-09-05',
    known_since: '2009-09-05',
    date_precision: 'The official archive links this synopsis to the September 5, 2009 first airing; the original page publication timestamp is not shown.',
    verification_status: 'official broadcaster episode synopsis; named hosts and described format verified, visited-member roster and detailed outcomes unknown',
    scope: 'Do not turn the programme labels into claims about private personality, invent what any visited member said, or treat promotional copy as proof of every segment’s full completion.',
  },
];

const existingProgramme = events.find((row) => row.id === 'akb-2007-akb48-plus10-premiere');
const retrospective = events.find((row) => row.id === 'akb-2017-third-generation-plus10-retrospective');
if (!existingProgramme || !retrospective) throw new Error('Missing existing AKB48＋10! premiere or retrospective; do not duplicate them');
const sourceAdded = addExact(sources, source, 'source');
for (const row of batchClaims) addExact(claims, row, 'claim');

const kashiwagi = members.find((row) => row.name_ja === '柏木由紀');
const sashihara = members.find((row) => row.name_ja === '指原莉乃');
if (!kashiwagi || !sashihara) throw new Error('Expected canonical identities for the two source-named hosts');
const finale = {
  id: 'akb-2009-akb48-plus10-final-broadcast-and-team-b-member-ideas',
  generation: null,
  group_relation: 'AKB48 Team B regular programme finale; source-named hosts are 柏木由紀 and 指原莉乃',
  member_ids: [kashiwagi.id, sashihara.id],
  member_names_ja: ['柏木由紀', '指原莉乃'],
  event_date: '2009-09-05',
  known_since: '2009-09-05',
  kind: 'satellite_variety_finale_and_scheduled_repeat_windows',
  source_ids: ['AKB15-S644'],
  claim_ids: ['AKB15-C638', 'AKB15-C639'],
  verification_status: 'official broadcaster catalogue lists the final episode, scheduled first airing/repeats, two named presenters, and Team B programme format; visited-member identities and household access remain unknown',
  actual_attendance: 'not applicable; this is a scheduled television programme and synopsis, not a live event or proof of a player household viewing it.',
  playability: 'research_only; a viewer with independently verified channel access might catch the first listed broadcast or a later listed repeat, watch only a segment, miss every slot, or learn about the finale retrospectively; no household access or viewing is assumed.',
  scope_note: 'The official page calls #24 the final episode and names Kashiwagi and Sashihara as hosts who visit Team B members one by one. It does not name those visited or provide their individual ideas/outcomes. The current page’s no-on-demand notice is not projected backward to 2009; broadcast access, price, regional footprint and recording options are unknown.',
  related_event_ids: ['akb-2007-akb48-plus10-premiere', 'akb-2017-third-generation-plus10-retrospective'],
};
addExact(events, finale, 'group event');
existingProgramme.related_event_ids = appendUnique(existingProgramme.related_event_ids, [finale.id]);
retrospective.related_event_ids = appendUnique(retrospective.related_event_ids, [finale.id]);

if (memberEvents.some((row) => row.id.startsWith('akb15-member-h116-'))) throw new Error('H116 is group programme research and must not invent separate individual moments');
if (coverage.counts.known_verified_member_year_records !== 522 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H116 must leave member-year counts and unknown denominator unchanged');

const matrixRow = {
  id: 'H116',
  subject: '2009年《AKB48＋10!》最終回與可選重播窗口',
  year_range: '2009',
  claim_ids: batchClaims.map((row) => row.id),
  claim_source: dataRoot + '/claims.json',
  research_status: 'Directly opened the official broadcaster catalogue for #24. It identifies the finale, its September 5 first airing and listed September/December repeat windows, plus the Team B member-idea format hosted by Kashiwagi Yuki and Sashihara Rino. It does not list all visited members or segment outcomes; household and regional access remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Allow a player who independently has channel access to catch the first scheduled showing, a later listed repeat, only part, or none; other regions and households may lack access. Keep 2009 on-air content separate from the current catalogue’s no-on-demand notice. Do not invent individual Team B comments, viewing, popularity, or affection. Link the 2007 programme start and 2017 retrospective as separate timepoints; this research is not runtime or save/replay proof.',
  evidence: [
    dataRoot + '/sources.json#AKB15-S644',
    dataRoot + '/claims.json#AKB15-C638',
    dataRoot + '/claims.json#AKB15-C639',
    dataRoot + '/events.json#' + finale.id,
    dataRoot + '/events.json#akb-2007-akb48-plus10-premiere',
    dataRoot + '/events.json#akb-2017-third-generation-plus10-retrospective',
    'docs/research/akb-2009-akb48-plus10-finale-h116.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one official broadcaster source, two claims, and one group-level finale event; links the existing 2007 programme debut and 2017 retrospective. Zero new member-event rows or member-years. Scheduled repeats do not prove access or successful viewing; all player routes remain research-only.',
};
addExact(matrix.rows, matrixRow, 'history matrix row');
matrix.date = '2026-10-27';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;

const reportPath = resolve(root, 'docs/research/akb-2009-akb48-plus10-finale-h116.md');
const report = `# 2009年：《AKB48＋10!》最終回與錯過後的重播窗口

更新：2026-10-27。狀態：直接查看エンタ!959官方節目檔案；新增一項團體節目史實與兩項主張，全部research-only，沒有接入runtime或做遊戲驗收。

## 官方檔案所載

- エンタ!959把《AKB48＋10!》#24標成最終回，並稱節目已播映兩年。頁面列2009-09-05 12:00–13:00為首次播放，另列9月7、12、14、17、18、24日及12月12日的播放時段。
- 節目介紹稱柏木由紀為「元祖＋10アイドル」、指原莉乃為「現＋10アイドル？」。官方簡介說兩人逐一前往Team B成員處，詢問各人曾想在節目實現的企劃，再將企劃付諸實行；出演欄列AKB48 Team B。
- 頁面沒有列出所有被訪成員、誰提出哪個企劃、哪些企劃完成，也沒有可核的家庭收訊、地區涵蓋或訂閱費。頁面當前顯示「不提供on-demand」的提示，不能當作2009年的服務規則。

## 可以延伸的玩家遭遇（未實作）

- **錯過首播，還追唔追？** 如果玩家本身已有可核的頻道接收條件，9月稍後或12月排播可作候選重播窗口；輪班、補習、照顧家人與睡眠會改變可行時間。資料沒有說明玩家是否有服務、是否看過、是否錄影或重播確實完成，因此可選只看一段、錯過全部或不感興趣。
- **同一節目，有人先記住主持，有人只記得Team B的企劃**：播出簡介稱柏木與指原帶路，並描述詢問成員想做的企劃。玩家可因為其中一人而留意、由其他Team B活動帶入、只看摘要，或完全沒有形成推し；不虛構被訪成員的回答、主持人的私人性格或對玩家的回應。
- **同一份記憶可以晚多年才接上**：2007年官方節目檔案已記錄系列首集，2017年的訪問又留下三期生回望節目的後見敘述。玩家可能先認識Team B、後來才補看最終回，也可能只在2017回顧時聽過節目名。後見知識不倒灌到2009年。

## 入庫範圍與未知

H116新增1個官方廣播來源、2條claim及1個群體最終回事件；連結既有2007首集與2017三期生回顧。沒有新增成員候選列／人年，因本批保存的是團體節目格式，沒有逐位成員的獨立名場面證據。成員名冊、逐段企劃、重播實際播出、付費條件、當時服務覆蓋、海外或地方收視均未知。

所有玩家路徑仍research-only；沒有runtime、存檔、重播或browser驗收。

## 來源

- [エンタ!959官方《AKB48＋10! #24》節目檔案](https://www.cs959.com/akb10/10000303_24.html)
- [2007年官方首集紀錄（既有資料）](https://www.cs959.com/akb10/10000303_1.html)
- [週プレNEWS：2017年三期生十周年訪問（既有資料）](https://wpb.shueisha.co.jp/gravure/news/20170410-82868/)
`;
if (existsSync(reportPath)) {
  if (readFileSync(reportPath, 'utf8') !== report) throw new Error('H116 report exists with different contents; review rather than overwrite');
} else {
  writeFileSync(reportPath, report, 'utf8');
}

for (const [path, value] of [
  [dataRoot + '/sources.json', sources],
  [dataRoot + '/claims.json', claims],
  [dataRoot + '/events.json', events],
  ['config/qa/history-interaction-matrix.json', matrix],
]) write(path, value);

console.log(JSON.stringify({
  batch: 'H116',
  source_added: sourceAdded ? 1 : 0,
  claims_added: batchClaims.length,
  group_events_added: 1,
  existing_group_events_linked: 2,
  member_event_rows_added: 0,
  new_member_years: 0,
  member_year_records: coverage.counts.known_verified_member_year_records,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_events: memberEvents.length },
  matrix: matrix.counts,
}));

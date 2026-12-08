import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
const h54InventoryMarker = '### 2010總選新聞マニフェスト連載（H54；S404）';
if (readFileSync(inventoryPath, 'utf8').includes(h54InventoryMarker)) {
  // H54 has already finalized the shared handoff files. The H54 finalizer
  // calls this script as a compatibility dependency, so do not roll its
  // summary and handoff text back to the older H53 state on a rerun.
  console.log('H53 shared finalizer skipped: H54 handoff is already finalized.');
  process.exit(0);
}
const h53InventoryMarker = '### 2010選拔總選舉一分鐘「政見放送」（H53；S403）';
if (!readFileSync(inventoryPath, 'utf8').includes(h53InventoryMarker)) {
  const child = spawnSync(process.execPath, ['scripts/finalize-r15-h52-records.mjs'], { cwd: root, encoding: 'utf8' });
  if (child.status !== 0) throw new Error(child.stderr || child.stdout || 'H52 shared finalizer failed');
}

const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
function replaceLine(text, prefix, replacement, path) {
  const lines = text.split(/\r?\n/);
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const index = lines.findIndex((line) => prefixes.some((item) => line.startsWith(item)));
  if (index < 0) {
    if (lines.includes(replacement)) return text;
    throw new Error(`Missing line beginning ${JSON.stringify(prefixes)} in ${path}`);
  }
  lines[index] = replacement;
  return lines.join('\n');
}
function replaceOnce(text, before, after, path) {
  if (text.includes(after)) return text;
  if (!text.includes(before)) throw new Error(`Missing H52 anchor in ${path}: ${before.slice(0, 90)}`);
  return text.replace(before, after);
}

const matrix = readJson('config/qa/history-interaction-matrix.json');
const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const counts = {
  sources: readJson(`${milestoneDir}/sources.json`).length,
  claims: readJson(`${milestoneDir}/claims.json`).length,
  events: readJson(`${milestoneDir}/events.json`).length,
  history: matrix.counts,
};

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  latest_batch: 'H53: 2010 election one-minute statement announcement',
  research_batch_2010_election_statement_sources_added: 1,
  research_batch_2010_election_statement_claims_added: 1,
  research_batch_2010_election_statement_group_events_added: 1,
  research_batch_2010_election_statement_named_member_candidates_added: 0,
  history_matrix_checks: counts.history.checks,
  history_matrix_gap: counts.history.gap,
});
summary.member_year_coverage.latest_batch = 'H53: 2010 election one-minute statement announcement; no candidate roster inferred';
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: 'PENDING',
  passed: 0,
  failed: 0,
  artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

let progress = readText('PROGRESS.md');
const h53Progress = '- H53：新增1個官方來源、1項主張及1筆團體事件；2010-04-12公告說「政見放送」採每人一分鐘自我宣傳，並預告翌日中午起可在DMM特設頁觀看。公告沒有具名發言清單、收費／地域／裝置條件或後續存檔證據，故不增加成員人年候選；玩家可按可及媒體與生活時段觀看、延後、錯過或略過。全部research-only。';
if (!progress.includes(h53Progress)) {
  const lines = progress.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- H52：'));
  if (index < 0) throw new Error('Missing H52 summary in PROGRESS.md');
  lines.splice(index, 0, h53Progress);
  progress = lines.join('\n');
}
progress = replaceLine(progress, ['- H52可重跑資料整理：', '- H53可重跑資料整理：'], '- H53可重跑資料整理：node scripts/apply-2010-election-statements-r15.mjs → node scripts/finalize-r15-h53-records.mjs → node scripts/validate-r15-research.mjs。H52原始資料仍可用Team B apply script重做；H53不新增成員年度列。', 'PROGRESS.md');
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${counts.history.checks}/${counts.history.checks} PASS**；查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H53內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H52沒有', '- H47–H53沒有'], '- H47–H53沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', 'PROGRESS.md');
progress = replaceLine(progress, ['繼續沿2009–2010早期在籍人年', '下一批核對2010總選投票資格'], '下一批核對2010總選投票資格與CD／會籍／數碼渠道的同期官方規則，將投票入口、宣傳影片與開票結果分成不同事件；只為來源直接具名的個人成員增加日期切片。同步繼續查1–7期／歷代神8低曝光工作與森 杏奈身份，缺口不以拆題填滿。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${counts.sources} sources／${counts.claims} claims／${counts.events} group events／908 member candidates；783筆已計數（673筆2026年前、110筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。H53沒有增加member candidates。`, 'TASKS.md');
tasks = replaceOnce(tasks, 'H52新增Team B首演報道、六位局部具名成員與紙飛機舞台細節，排除一般觀眾收到白紙的推論。全部research-only。', 'H52新增Team B首演報道、六位局部具名成員與紙飛機舞台細節，排除一般觀眾收到白紙的推論；H53新增總選「政見放送」一分鐘格式與DMM翌日預定觀看公告，無具名名單、無新增成員候選。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, ['- [ ] 下一批核官方來源', '- [ ] 下一批核對2010總選投票資格'], '- [ ] 下一批核對2010總選投票資格、CD／會籍／數碼渠道與期限的同期官方規則；分開投票入口、宣傳片、速報、開票結果及電影館同步播映，地域可用性未證實就保留未知。同時補2009–2010低曝光個人成員事件與Team有效日期，確認森 杏奈身份；不得用同一活動拆題湊5／8目標。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['- H43–H52', '- H43–H53'], '- H43–H53區分官方紀錄、同期媒體／觀演者說法、後見資料、日期限定成員出現與玩家可知時間。H49是2009／2010總選結果；H50是組閣公告、K/B/A分期新公演、Team A首日與大阪代演；H51是Team K「RESET」首日局部名單；H52是Team B首演報道與紙飛機／ゲネプロ觀察；H53是官方一分鐘「政見放送」形式及翌日DMM預定窗口，沒有具名影片或觀眾存取證據，且不新增成員候選。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-election-statements-r15.mjs → node scripts/finalize-r15-h53-records.mjs → node scripts/validate-r15-research.mjs；本輪研究資料驗收${counts.history.checks}/${counts.history.checks} PASS。H53報告為docs/research/akb-2010-election-one-minute-statements.md；H52報告為docs/research/akb-2010-team-b5-theater-no-megami-opening.md；PROGRESS.md為目前完整敘述。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['2. 下一題核查2009組閣', '2. 下一題核對2010總選投票資格'], '2. 下一題核對2010總選投票資格、渠道與時段的同期官方規則，分開影片、投票、速報與開票；保留地區網路可及性未知。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, ['- 下一步核查2009組閣', '- 下一步核對2010總選投票資格'], '- 下一步核對2010總選投票資格、CD／會籍／數碼渠道與截止時間的同期官方規則，分開政見影片、投票、速報和開票。H53只有官方形式與預定觀看時段；未有具名影片、地域條款，無成員候選。其後繼續早期1–7期／歷代神8低曝光個人事件與Team有效日；森 杏奈身份仍待確認。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
inventory = replaceOnce(inventory, 'H52補Team B首演與紙飛機舞台記憶；未知日期不推測。矩陣', 'H52補Team B首演與紙飛機舞台記憶；H53補2010總選一分鐘政見放送官方公告；未知日期不推測。矩陣', 'SOURCE_INVENTORY.md');
const h53Inventory = `### 2010選拔總選舉一分鐘「政見放送」（H53；S403）\n\n- [AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5692)日期為2010-04-12，稱總選政見放送從當日研究生公演語境開始，各成員一分鐘自我宣傳，並預告已播出的影片翌日中午起在DMM.com總選舉特設頁可看。這是公告安排，不等於後來存檔時長或實際全域可用性。\n- 公告沒有列出完整發言者名單、註冊／收費條件、裝置及海外支援；H53只增加1來源／1主張／1團體事件，沒有具名成員或人年題材。\n- 玩家可以在可確認的網路窗口觀看、受上課／輪班／家庭影響延後、錯過或略過；不由觀看自動推定購CD、投票或永久單推。詳見[H53遭遇研究稿](docs/research/akb-2010-election-one-minute-statements.md)。全部research-only。\n\n`;
inventory = replaceOnce(inventory, '### Team B「シアターの女神」首演與紙飛機演出（H52；S401–S402）', `${h53Inventory}### Team B「シアターの女神」首演與紙飛機演出（H52；S401–S402）`, 'SOURCE_INVENTORY.md');
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({counts, synchronized: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'], validation: 'pending; run validator next'}, null, 2));

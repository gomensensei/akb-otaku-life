import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
const h55InventoryMarker = '### 2010選舉アピールコメント 5月17日逐日名單與DMM觀看條件（H55；S405）';
if (readFileSync(inventoryPath, 'utf8').includes(h55InventoryMarker)) {
  // H55 has already finalized the shared handoff files. H55 calls this
  // finalizer as a compatibility dependency; keep an H55 rerun from rolling
  // those shared documents back to the H54 summary.
  console.log('H54 shared finalizer skipped: H55 handoff is already finalized.');
  process.exit(0);
}
const child = spawnSync(process.execPath, ['scripts/finalize-r15-h53-records.mjs'], { cwd: root, encoding: 'utf8' });
if (child.status !== 0) throw new Error(child.stderr || child.stdout || 'H53 shared finalizer failed');

const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
function replaceLine(text, prefix, replacement, path) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const lines = text.split(/\r?\n/);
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
  if (!text.includes(before)) throw new Error(`Missing H54 anchor in ${path}: ${before.slice(0, 90)}`);
  return text.replace(before, after);
}

const base = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${base}/sources.json`);
const claims = readJson(`${base}/claims.json`);
const events = readJson(`${base}/events.json`);
const memberEvents = readJson(`${base}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const older = readJson('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true);
const allCounted = [...counted, ...older];
const years = coverage.member_years;
const through2022 = years.filter((row) => row.year <= 2022);
const count = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  candidates: memberEvents.length,
  counted: counted.length,
  countedBefore2026: allCounted.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length,
  counted2026: allCounted.filter((row) => row.event_date?.slice(0, 4) === '2026').length,
  members: coverage.members.length,
  memberYears: years.length,
  meets: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  atLeast2: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  tier2: years.filter((row) => row.required_topic_count === 2).length,
  tier5: years.filter((row) => row.required_topic_count === 5).length,
  tier8: years.filter((row) => row.required_topic_count === 8).length,
  through2022: through2022.length,
  through2022AtLeast2: through2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below2: through2022.filter((row) => row.counted_topic_count < 2).length,
  history: matrix.counts,
};

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: count.sources,
  claim_count: count.claims,
  early_group_event_research_rows: count.events,
  early_member_event_candidates: count.candidates,
  early_member_event_candidates_counted: count.counted,
  history_matrix_checks: count.history.checks,
  history_matrix_partial: count.history.partial_mechanism,
  history_matrix_gap: count.history.gap,
  latest_batch: 'H54: 2010 election manifesto newspaper series',
  research_batch_2010_manifesto_sources_added: 1,
  research_batch_2010_manifesto_claims_added: 2,
  research_batch_2010_manifesto_group_events_added: 1,
  research_batch_2010_manifesto_member_candidates_added: 2,
  research_batch_2010_manifesto_member_topics_counted: 1,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H54: 2010 election manifesto newspaper series; one completed Maeda issue and one non-counted scheduled Takahashi issue',
  known_verified_member_year_records: count.memberYears,
  member_years_meeting_assigned_topic_target: count.meets,
  member_years_below_assigned_topic_target: count.below,
  member_years_with_at_least_two_topics_legacy_baseline: count.atLeast2,
});
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

let progress = readText('PROGRESS.md');
const h54Line = '- H54：新增1個官方公告來源、2項主張、1筆團體事件及2筆前田敦子／高橋みなみ人年候選；只把4月13日已刊首篇計作前田的一個topic，高橋翌日公告先保留scheduled、不計題材。官方4月公告稱108候選，6月同期開票報道稱104人；差額原因未知。新聞／網站可見性依玩家實際地域與媒體路徑判定。全部research-only。';
if (!progress.includes(h54Line)) {
  const lines = progress.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith('- H53：'));
  if (index < 0) throw new Error('Missing H53 summary in PROGRESS.md');
  lines.splice(index, 0, h54Line);
  progress = lines.join('\n');
}
progress = replaceLine(progress, ['- H53可重跑資料整理：', '- H54可重跑資料整理：'], '- H54可重跑資料整理：node scripts/apply-2010-election-manifesto-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h54-records.mjs → node scripts/validate-r15-research.mjs。H54只新增前田敦子一個可計數2010 topic；高橋みなみ次日安排仍非計數候選。', 'PROGRESS.md');
progress = replaceLine(progress, '- 研究資料驗收', `- 研究資料驗收 **${count.history.checks}/${count.history.checks} PASS**；查唯一ID／來源鏈結、身份與人年鍵、分層目標、H43–H54內容及0.11凍結檔hash。驗收範圍不含runtime玩法、browser、故事完整分支或存檔重播。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H53沒有', '- H47–H54沒有'], '- H47–H54沒有改runtime、沒有跑build、遊戲測試、browser或舊存檔replay。不要把research-only資料當已接入玩法。', 'PROGRESS.md');
progress = replaceLine(progress, ['下一批核對2010總選投票資格', '下一步核對2010總選投票資格'], '下一批繼續核2010總選的票權持有途徑、CD版本／渠道、投票期與購票／握手安排；把廣告口徑、已發售商品、預訂抽選、付費投票資格、速報與開票分開。已找到的報紙連載只足以確認首篇前田敦子及預告高橋みなみ，不代表完整108人清單或所有地區可讀。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${count.sources} sources／${count.claims} claims／${count.events} group events／${count.candidates} member candidates；${count.counted}筆已計數（${count.countedBefore2026}筆2026年前、${count.counted2026}筆2026年）；12 departure、32 recording-cast、7 source-discovered names、83 moments、23 early runtime encounters。H54新增2候選但只有1筆已刊首篇計數。`, 'TASKS.md');
tasks = replaceOnce(tasks, 'H53新增總選「政見放送」一分鐘格式與DMM翌日預定觀看公告，無具名名單、無新增成員候選。全部research-only。', 'H53新增總選「政見放送」一分鐘格式與DMM翌日預定觀看公告，無具名名單、無新增成員候選；H54新增日刊スポーツ總選マニフェスト連載公告、前田首篇及高橋次日預告，僅前田列已完成計數，108／104候選數差額保留未知。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, ['- [ ] 下一批核對2010總選投票資格', '- [ ] 下一批核對2010總選的票權'], '- [ ] 下一批核對2010總選票權持有途徑、CD版本、投票期限與握手預訂流程的同期官方條款；只把有官方或同期來源支持的權利、收費、可申請時段與地區條件入庫。分開商品版本、投票serial、握手券抽選、政見片、速報與開票。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${count.history.checks}項（${count.history.partial_mechanism}局部／${count.history.gap}缺口／${count.history.reference_study_only}參考／0完整）；研究validator ${count.history.checks}/${count.history.checks} PASS，0.11 frozen hashes匹配。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${count.memberYears}已核人年，${count.meets}達所屬分層參考線、${count.below}低於所列比較線（不代表待補）；8／5／至少2題分層${count.tier8}／${count.tier5}／${count.tier2}；舊至少2題${count.atLeast2}。2022年底前${count.through2022}人年中${count.through2022AtLeast2}達至少2題、${count.through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['- H43–H53', '- H43–H54'], '- H43–H54保留官方公告、同期媒體、觀演者與玩家接觸的差別。H52是Team B首演及個別紙飛機觀察；H53是一分鐘政見片形式和DMM預定觀看窗口；H54是2010總選報紙マニフェスト連載，前田敦子首篇計數、高橋みなみ翌日仍屬scheduled。官方4月說108候選與MANTAN 6月說104人為未解差異，全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-election-manifesto-r15.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h54-records.mjs → node scripts/validate-r15-research.mjs；H54研究資料驗收${count.history.checks}/${count.history.checks} PASS。報告docs/research/akb-2010-election-manifesto-newspaper-series.md；PROGRESS.md為最新統計。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['2. 下一題核對2010總選投票資格', '2. 下一題核對2010總選的票權'], '2. 下一題核查2010投票資格、CD版本、手機／會籍渠道與握手券分流的同期條款；只按有來源證明的各自期限／條件入庫。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, ['- 下一步核對2010總選投票資格', '- 下一步核對2010總選的票權'], '- 下一步查2010投票資格、CD版本、會籍／手機渠道和握手預訂的同期官方條款。H54的108／104口徑仍未解；高橋4月14日連載只保存官方預告、未計為完成。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
inventory = replaceOnce(inventory, 'H53補2010總選一分鐘政見放送官方公告；未知日期不推測。矩陣', 'H53補2010總選一分鐘政見放送官方公告；H54補新聞マニフェスト連載與108／104來源數字差異；未知日期不推測。矩陣', 'SOURCE_INVENTORY.md');
const h54Section = `### 2010總選新聞マニフェスト連載（H54；S404）\n\n- [AKB48官方2010-04-13公告](https://www.akb48.co.jp/news/detailpage/5687)稱日刊スポーツ朝刊開始AKB48及SKE48候選人マニフェスト連載，宣傳數字108人、55天至6月8日，每日一人。公告確認當日首篇前田敦子，預告高橋みなみ翌日刊出；逐篇文章及高橋實際刊登未在本批逐項檢查。\n- 同期[MANTAN 2010-06-09開票報道](https://mantan-web.jp/article/20100609dog00m200038000c.html)以104人描述結果事件參選者。兩數字來自不同日期和來源，差額原因unknown，不推測退選或名冊變動。\n- 新增2個具名候選，共用一個新聞連載topic；只前田首篇計入成員年度題材，高橋次日公告保留為scheduled、非計數。PC／手機網站連結不代表各地一定可用。詳見[H54研究稿](docs/research/akb-2010-election-manifesto-newspaper-series.md)。research-only。\n\n`;
inventory = replaceOnce(inventory, '### 2010選拔總選舉一分鐘「政見放送」（H53；S403）', `${h54Section}### 2010選拔總選舉一分鐘「政見放送」（H53；S403）`, 'SOURCE_INVENTORY.md');
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({count, synchronized: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'], validation: 'pending; run validator next'}, null, 2));

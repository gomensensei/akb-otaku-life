import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const batch = readJson('output/r15-h122-apply-summary.json');
const checks = validation.passed + validation.failed;
const newYears = 0;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed===0?'PASS':'with failures'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h122 = `H122（2026-10-27）：研究2013年第五回選拔總選舉，核官方246名立候補者、64個結果席位、12種投票資格與手機合約每站一票規則；分開5月22日速報、6月8日日產スタジアム雙部制、最終結果、Google+／YouTube公開留言、富士電視台播出、總投票數媒體報道和秋葉原總選舉Museum。指原莉乃以150,570票第1、大島優子第2、渡辺麻友第3；柴田阿弥從速報第8到最終第17並成Under Girls Center，峯岸みなみ研究生身分第18。平嶋夏海以卒業成員第62位保留為回顧題材但不計2013 AKB在籍人年；SKE成員不混入AKB cohort。Billboard引述的公開說話只作事件現場報道，2,646,847總票不當作獨立投票者。ORICON名次表與官方結果至少有六處票數差異（第36、52、54、56、59、61位），全部得票採官方結果。新增12來源／11主張／10團體事件／4筆AKB題材，其中3個既有2013人年補充新topic、0新增獨特人年；所有原創玩家分支research-only，未改runtime／存檔／replay。詳見[H122研究稿](docs/research/akb-2013-fifth-senbatsu-election-h122.md)。`;

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const index = lines.findIndex((line) => prefixes.some((candidate) => line.startsWith(candidate)));
  if (index < 0) throw new Error(`Missing active document line: ${prefixes.join(' or ')}`);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) { lines[existing] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H121（2026-10-27）', '- H122（2026-10-27）', `- ${h122}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack}年度題材參考線：199/608人年到達非強制研究參考線，409低於參考線；完整人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `${matrixLine} 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2013-senbatsu-h122.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H122新增12來源／11主張／10團體事件／4個AKB題材，3個既有人年補題，0新增人年。');
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${validation.passed}/${checks}${validation.failed===0?' PASS':'，有失敗'}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H121（2026-10-27）', '- [x] H122（2026-10-27）', `- [x] ${h122}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} 年度題材參考線：未知母數不計完成率。H122明確區分速報／最終名次、公開留言、付款途徑及前成員名次，不把票數當粉絲數。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine.slice(2)}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H121（2026-10-27）', '- H122（2026-10-27）', `- ${h122}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime仍固定36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `${matrixLine} H122為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2013-senbatsu-h122.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator '+validation.passed+'/'+checks+(validation.failed===0?' PASS':' 有失敗')+'；非遊戲測試。');
  replacePrefix(lines, ['2. H69–H121', '2. H69–H112'], '2. H69–H122已核早期招募、成員舞台／票務、劇場與電視入口、2012東京巨蛋／じゃんけん／組閣、「UZA」握手與Request Hour、2013總選舉。接續拓展2013下半年及2014史實與不同生活接觸；沒有來源的個人名場面不強行尋找，研究稿不得標為已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H121（2026-10-27）', '- H122（2026-10-27）', `- ${h122}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍固定36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `${matrixLine} H122研究稿未接runtime，勿視作可玩。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2013-senbatsu-h122.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator '+validation.passed+'/'+checks+(validation.failed===0?' PASS':' 有失敗')+'；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}最新H122 2013年第五回總選、投票途徑、公開留言、日產開票和Museum為research-only；增加4筆成員題材，0個新獨特人年，未接runtime或存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為${pack}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H122涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團與團隊變動及後看路線；H122核對2013總選246名立候補者、12種投票資格、速報／最終名次、官方公開留言條件、日產場與秋葉原Museum，並明示平嶋夏海屬卒業成員、總票數不等於獨立粉絲。ORICON結果表至少六處票數與官方頁不同，採官方結果。故事未接runtime。研究validator ${validation.passed}/${checks}${validation.failed===0?' PASS':' 有失敗'}（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H122第五回總選研究](docs/research/akb-2013-fifth-senbatsu-election-h122.md)、[H121 Request Hour研究](docs/research/akb-2013-request-hour-h121.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const summaryStart = inventory.indexOf('此索引為R15累積來源及早期AKB48史實研究。');
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
const inventorySummary = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H122涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團與團隊變動；個人名場面有來源才收。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h122Heading = '### 2013年第五回總選：投票資格、速報／最終名次、公開留言與秋葉原Museum（H122；S690–S701／C684–C694）';
const h122Section = `${h122Heading}\n\n- 官方規則列246名立候補者、64個結果席位及12種投票資格；手機站規則是一手機合約一票。日產公告列雙部制、7,800日圓與雨天決行；參與、投票、買票和收看仍分開。\n- 官方速報與最終結果不能混寫：指原莉乃速報及最終第1，柴田阿弥速報第8／最終第17；峯岸みなみ以研究生第18。平嶋夏海第62列卒業成員，不算AKB活動人年。官方留言企劃會顯示帳戶名但不保證採用；總投票數不等於獨立粉絲。\n- 秋葉原Museum是限時付費後續；ORICON同期結果表抽查六處票數與官方頁不同，採官方結果且不複製媒體得票表。H122共12來源／11主張／10團體事件／4個AKB題材（3個既有人年補題、0新增獨特人年），全部research-only。詳見[H122研究稿](docs/research/akb-2013-fifth-senbatsu-election-h122.md)。\n\n`;
const oldH122Heading = '### 2013年第五回總選：投票資格、速報／最終名次、公開留言與秋葉原Museum（H122；S690–S700／C684–C694）';
const oldH122Start = inventory.indexOf(oldH122Heading);
if (oldH122Start >= 0) {
  const oldH122End = inventory.indexOf('\n### ', oldH122Start + oldH122Heading.length);
  if (oldH122End < 0) throw new Error('Missing next source-inventory heading after the previous H122 section');
  inventory = inventory.slice(0, oldH122Start) + inventory.slice(oldH122End + 1);
}
if (!inventory.includes(h122Heading)) {
  const anchor = '### 2012–2013 Request Hour投票季、四夜倒數與福岡場名單更新（H121；S682–S689／C676–C683）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H121 source inventory section');
  inventory = inventory.slice(0, index) + h122Section + inventory.slice(index);
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.implementation, {
  source_count:sources.length, claim_count:claims.length, early_group_event_research_rows:events.length,
  early_member_event_candidates:coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records:coverage.counts.unique_member_identity_records,
  source_discovered_member_candidates:coverage.counts.source_discovered_candidate_names,
  member_years_verified:coverage.counts.known_verified_member_year_records,
  history_matrix_checks:matrix.counts.checks, history_matrix_rows:matrix.rows.length,
  history_matrix_partial:matrix.counts.partial_mechanism, history_matrix_gaps:matrix.counts.gap, history_matrix_gap:matrix.counts.gap,
  latest_batch:'H122: fifth AKB48 election rules, ballot routes, preliminary/final outcomes, fan-message program, Nissan event/media and Akihabara museum; research-only',
  latest_batch_sources_added:batch.sources_added, latest_batch_claims_added:batch.claims_added,
  latest_batch_group_events_added:batch.group_events_added, latest_batch_member_event_rows_added:batch.member_topic_rows_added,
  latest_batch_new_member_years:newYears,
  research_validation_passed:validation.passed, research_validation_failed:validation.failed,
  research_validation:`${validation.passed}/${checks} ${validation.failed===0?'PASS':'WITH FAILURES'}; research only, not game or browser validation`,
});
Object.assign(summary.member_year_coverage, {
  latest_batch:'H122: four sourced member topics (three AKB active members and one alumna); all three active topics already belonged to known 2013 member-years; no new unique member-year records; denominator remains unknown',
  latest_batch_sources_added:batch.sources_added, latest_batch_claims_added:batch.claims_added,
  latest_batch_group_events_added:batch.group_events_added, latest_batch_member_event_rows:batch.member_topic_rows_added,
  latest_batch_new_member_years:newYears, latest_batch_new_member_year_names:[],
});
summary.latest_batch_member_event_rows = batch.member_topic_rows_added;
summary.latest_batch_new_member_years = newYears;
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({latest_batch:'H122',validator:`${validation.passed}/${checks}`,new_member_years:newYears,counts:{sources:sources.length,claims:claims.length,group_events:events.length,member_events:coverage.counts.source_member_event_candidate_rows,verified_member_years:coverage.counts.known_verified_member_year_records,matrix_rows:matrix.rows.length,matrix_checks:matrix.counts.checks,matrix_gaps:matrix.counts.gap}}));

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const summaryPath = resolve(root, 'output/r15-summary.json');
const validationPath = resolve(root, 'output/r15/research-validation.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const validation = JSON.parse(readFileSync(validationPath, 'utf8'));

if (summary.sources !== 1173 || summary.claims !== 1167 || summary.group_event_research_rows !== 969 || summary.member_event_candidates !== 3542 || summary.history_matrix_rows !== 209 || summary.history_matrix_checks !== 208) {
  throw new Error('H209 summary baseline changed; reconcile current summary before syncing.');
}
if (validation.passed !== 209 || validation.failed !== 0 || validation.counts.known_verified_member_year_records !== 930) {
  throw new Error('H209 research validation is not 209/209 with the expected 930 known member-years.');
}

const resultLine = '- H209（2026-10-29）：整理2021-09-19「AKB48全員集合！17時間配信」及其分段回看期限、每週節目後續和2022年映像倉庫部分內容的付費再接觸。新增5來源／5主張／2團體事件／89筆預定名單候選，擴充既有直播事件；89筆全部scheduled-only、不算個人完場或已核人年。補入稲垣香織16期來源發現，但加入／離隊日期仍unknown。已核人年維持930，完整分母unknown；矩陣210列（16局部／193缺口／1參考／0完整；計數欄209），研究validator 209/209 PASS。全文research-only；未改runtime／存檔／replay或凍結0.11。詳見[H209研究稿](docs/research/akb-2021-17live-long-stream-and-expiring-replay-h209.md)。';
const nextLine = '- [ ] 下一步：H210：延伸查核2021年58th《根も葉もRumor》宣傳週期中可追溯的成員公開工作與媒體呈現，分開預告、正式播出／作品發布及後來回顧；優先找具名的舞蹈、MV製作、節目出場和首演後回響。只有團體級來源時採共享題材，沒有可靠個人證據就留缺，不把排程當完成或把觀看當玩家必經。將學生、輪班、家庭裝置、地域可及性與免費／付費回看寫成可選遭遇；維持research-only。';
const historyLine = '- History matrix 210列（16局部／193缺口／1參考／0完整；計數欄209），研究validator 209/209 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H209均為research-only。';
const progressTotals = '- R15累積pack：1178來源、1172主張、971團體事件、3631成員事件候選；49列cohort索引、930個已核人年，完整名冊與人年分母unknown。1–7期／歷代神8覆蓋目標仍為非強制研究參考，不報虛構完成率。';
const currentRun = '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（420個canonical身份、930個已核人年、16個來源發現候選）、node scripts/validate-r15-research.mjs（209/209 PASS）。H209已套用：5來源／5主張／2新團體事件／89筆預定名單候選、1筆16期來源發現；沒有新增已核人年。矩陣／summary／交接同步；不可重跑apply腳本。只改研究資料與QA，沒有runtime改動；未跑build、game、browser或runtime測試。';
const taskTotals = '- [x] 最新總數：1178來源、1172主張、971團體事件、3631成員事件候選；49列cohort索引、930個已核人年，完整名冊與人年分母unknown。H209新增5來源／5主張／2團體事件／89筆預定名單候選及1個來源發現候選，均不計已核人年。';
const taskHistory = '- [x] History matrix 210列（16局部／193缺口／1參考／0完整；計數欄209），研究validator 209/209 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。';
const handoffRun = '- 最近執行：H209資料套用（5來源／5主張／2新事件／89預定候選、直播事件補來源、1個16期來源發現）、build-member-year-coverage（930個已核人年）、validate-r15-research（209/209 PASS）、summary及交接同步；未跑build、遊戲、browser或runtime測試。';
const h209Inventory = `### 2021「AKB48全員集合！17時間配信」與分段回看（H209；S1174–S1178／C1168–C1172）

- 官方公告列出9月19日07:00–24:00 JST及89人四個歌曲宣傳組；Team 8頁列預定名單與分段，並提醒節目／名單可能調整。預定cast不當作逐人成員完成出演。
- 回看按節目段落分批於9月27日至10月12日到期，三支MV延至10月29日；官方其後宣布每週17LIVE節目，首集原定11月2日並稱當時不計畫archive。2022年映像倉庫只上架部分後段節目，月費¥1,078是當時公告值，非今日可用性證明。
- 新增5來源／5主張／2團體事件及89筆全數不計數的scheduled-only成員候選；以官方16期資料補稲垣香織的共用身份發現，正式在籍日期仍未知。已核人年930不變，完整分母unknown；所有玩法分支research-only。詳見[H209研究稿](docs/research/akb-2021-17live-long-stream-and-expiring-replay-h209.md)。

`;

function replaceExactlyOne(text, predicate, replacement, label) {
  const lines = text.split(/(?<=\n)/);
  const indexes = lines.map((line, index) => predicate(line.trimEnd()) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${label}: expected one line, found ${indexes.length}`);
  const index = indexes[0];
  lines[index] = replacement + (lines[index].endsWith('\n') ? '\n' : '');
  return lines.join('');
}

function insertAfterHeading(text, heading, addition, duplicateMarker) {
  if (text.includes(duplicateMarker)) throw new Error(`Already synchronized: ${duplicateMarker}`);
  const marker = `${heading}\n`;
  if (!text.includes(marker)) throw new Error(`Missing heading: ${heading}`);
  return text.replace(marker, `${marker}\n${addition}\n`);
}

function edit(file, transform) {
  const path = resolve(root, file);
  const before = readFileSync(path, 'utf8');
  const after = transform(before);
  if (after === before) throw new Error(`${file}: no changes applied`);
  writeFileSync(path, after, 'utf8');
}

edit('PROGRESS.md', (text) => {
  let out = insertAfterHeading(text, '### 已完成', resultLine, 'H209（2026-10-29）');
  out = replaceExactlyOne(out, (line) => line.startsWith('- R15累積pack：'), progressTotals, 'PROGRESS totals');
  out = replaceExactlyOne(out, (line) => line.startsWith('- History matrix 209列'), historyLine, 'PROGRESS matrix');
  out = replaceExactlyOne(out, (line) => line.startsWith('- R15當前可重跑資料整理：'), currentRun, 'PROGRESS latest commands');
  return replaceExactlyOne(out, (line) => line.startsWith('- [ ] 下一步：H209'), nextLine, 'PROGRESS next task');
});

edit('TASKS.md', (text) => {
  let out = insertAfterHeading(text, '## R15實際執行子項', resultLine, 'H209（2026-10-29）');
  out = replaceExactlyOne(out, (line) => line.startsWith('- [x] 最新總數：'), taskTotals, 'TASKS totals');
  out = replaceExactlyOne(out, (line) => line.startsWith('- [x] History matrix 209列'), taskHistory, 'TASKS matrix');
  return replaceExactlyOne(out, (line) => line.startsWith('- [ ] 下一步：H209'), nextLine, 'TASKS next task');
});

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  edit(file, (text) => {
    const heading = file === 'DEBUG_HANDOFF.md' ? '## 現行研究／建置狀態' : '## 現行狀態';
    let out = insertAfterHeading(text, heading, resultLine, 'H209（2026-10-29）');
    out = replaceExactlyOne(out, (line) => line.startsWith('- History matrix 209列'), historyLine, `${file} matrix`);
    out = replaceExactlyOne(out, (line) => line.startsWith('- 最近執行：H208'), handoffRun, `${file} recent command`);
    return replaceExactlyOne(out, (line) => line.startsWith('下一步：H209'), nextLine.replace('- [ ] ', ''), `${file} next task`);
  });
}

edit('README.md', (text) => {
  let out = replaceExactlyOne(text, (line) => line.startsWith('> 研究狀態：'), '> 研究狀態：R15累積1178來源、1172主張、971團體事件、3631成員事件候選；49列cohort索引、930個已核人年，完整名冊與人年分母unknown。H209新增5來源／5主張／2團體事件／89筆預定名單候選；研究驗收209/209 PASS；未接runtime／存檔。', 'README status');
  out = replaceExactlyOne(out, (line) => line.startsWith('研究資料更新至2026-10-29'), '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H209研究2021「AKB48全員集合！17時間配信」的分段回看期限、每週後續與2022年付費再接觸。新增5來源、5主張、2團體事件及89筆scheduled-only名單候選；稲垣香織新增16期來源發現，已核人年維持930。累積1178來源、1172主張、971團體事件、3631成員候選；History matrix 210列（16局部／193缺口／1參考／0完整；計數欄209），研究validator 209/209 PASS（不代表runtime或遊戲實玩）。全部research-only，未改runtime／存檔／replay；詳見[H209研究稿](docs/research/akb-2021-17live-long-stream-and-expiring-replay-h209.md)、[H208研究稿](docs/research/akb-2021-online-asia-festival-h208.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest research');
  return out;
});

edit('SOURCE_INVENTORY.md', (text) => {
  let out = replaceExactlyOne(text, (line) => line.startsWith('此索引為R15累積來源'), '此索引為R15累積來源及AKB48史實研究。最新資料：1178來源、1172主張、971團體事件、3631成員事件候選；49列cohort索引、930個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H209涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響、38th–43rd單曲、海外姊妹團落地，以及2021 ONLINE Asia Festival與17LIVE長直播／分段回看。來源不足時共享團體題材或保留缺口。History matrix 210列（16局部／193缺口／1參考／0完整；計數欄209），研究validator 209/209 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。', 'SOURCE inventory summary');
  if (out.includes('### 2021「AKB48全員集合！17時間配信」')) throw new Error('SOURCE_INVENTORY already has H209 section.');
  const anchor = '### 2021 ONLINE Asia Festival';
  if (!out.includes(anchor)) throw new Error('Missing H208 inventory section.');
  return out.replace(anchor, `${h209Inventory}${anchor}`);
});

summary.implementation.source_count = 1178;
summary.implementation.claim_count = 1172;
summary.implementation.early_group_event_research_rows = 971;
summary.implementation.early_member_event_candidates = 3631;
summary.implementation.source_discovered_member_candidates = 16;
summary.sources = 1178;
summary.claims = 1172;
summary.group_event_research_rows = 971;
summary.early_group_event_research_rows = 971;
summary.member_event_candidates = 3631;
summary.early_member_event_candidates = 3631;
summary.source_discovered_member_candidates = 16;
summary.history_matrix_rows = 210;
summary.history_matrix_checks = 209;
summary.history_matrix_gaps = 193;
summary.history_matrix_partial = 16;
summary.history_matrix_reference_only = 1;
summary.history_matrix_full = 0;
summary.research_validation_passed = 209;
summary.research_validation_failed = 0;
summary.research_validation_note = 'Research data references, matrix, and frozen v0.11 hashes only; not runtime or gameplay verification.';
summary.latest_batch_sources_added = 5;
summary.latest_batch_claims_added = 5;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 89;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_provisional_member_identities_added = 1;
summary.latest_research_batch = {
  id: 'H209', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 5, claims_added: 5, group_events_added: 2, group_events_updated: 1,
  member_event_rows_added: 89, member_years_added: 0, source_discovered_candidates_added: 1,
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2021-17live-long-stream-and-expiring-replay-h209.md',
};
summary.latest_research_batch_note = 'H209 records the 2021 17LIVE 17-hour stream, its segmented replay deadlines, the weekly follow-up announcement, and selected content later listed in the paid Eizo catalog. It adds five sources, five claims, two group events, enriches the existing stream event, and adds 89 scheduled-only roster candidates. 稲垣香織 is a source-discovered 16期 candidate with formal membership dates unknown. No member-years are added; the known count stays 930 and the denominator remains unknown. All content remains research-only and frozen v0.11, runtime, saves, and replay are unchanged.';
summary.h209_sources_added = 5;
summary.h209_claims_added = 5;
summary.h209_group_events_added = 2;
summary.h209_existing_group_events_updated = 1;
summary.h209_member_event_candidates_added = 89;
summary.h209_new_member_years_added = 0;
summary.h209_source_discovered_candidates_added = 1;
summary.h209_runtime_changed = false;
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

console.log('Synchronized H209 status, cumulative counts, and H210 handoff into PROGRESS, TASKS, CODEX_HANDOFF, DEBUG_HANDOFF, README, SOURCE_INVENTORY, and output/r15-summary.json.');

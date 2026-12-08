import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const compact = '- [x] H387新增S1528／C1558、1筆group-only研究記錄及矩陣H387；重用已直讀的日本テレビ官方索引S368核對2008-10-08節目表。同期電視觀察博客S1528只能從搜尋索引讀取，直開cache miss；「関西未見播映」及CTV似於10月7日開始、較関東遲六日，均只是單一作者對節目表的觀察，CTV連結未取回，不能當成地區普遍播映事實。新增0成員候選／人年／身份／日期presence。總庫1,526來源／1,558主張／1,147團體記錄／4,163成員候選；421身份／1,011已知來源人年（完整分母unknown）／2,706日期證據；矩陣375列／374 checks／357 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **393/393 PASS**。research-only，未接runtime，不改存檔／replay／凍結v0.11。見[H387研究稿](docs/research/akb-2008-akbingo-regional-access-h387.md)。';
const h387Heading = '### H387｜《AKBINGO!》初期播映時差與地域接觸線索（2026-11-16）';
const nextTodo = '- [ ] H388：先尋找2008年中京テレビ的原始節目表／可靠地方台排程來交叉核對S1528所述CTV起播日；找不到時保留為單一粉絲線索，轉查另一項有獨立來源的群體媒體或生活入口，不新增「全區無播」規則。';

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
need(summary.latest_research_batch === 'H387' && summary.sources === 1526 && summary.claims === 1558
  && summary.group_events === 1147 && summary.member_event_candidates === 4163
  && summary.history_matrix_rows === 375 && summary.history_matrix_checks === 374
  && summary.history_matrix_gaps === 357,
  'H387 summary must match the validator-checked corpus before documentation finalization.');
summary.group_event_research_rows = 1147;
summary.research_validation_run_at = '2026-11-16T09:12:15Z';
summary.research_validation_passed = 393;
summary.research_validation_failed = 0;
write(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);

const reportPath = 'docs/research/akb-2008-akbingo-regional-access-h387.md';
let report = read(reportPath);
report = report.replace('指定研究驗證器結果待本批資料入庫後記錄。', '指定研究驗證器 `node scripts/validate-r15-research.mjs`：**393/393 PASS**（研究資料一致性及凍結版本檢查，不是遊戲實玩）。');
need(report.includes('393/393 PASS') && report.includes('未接入runtime'), 'H387 report needs its actual validation status and runtime boundary.');
write(reportPath, report);

for (const file of ['CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'TASKS.md']) {
  let text = read(file);
  if (!text.includes(h387Heading)) {
    const lines = text.split(/\r?\n/);
    need(lines[0]?.startsWith('#'), `Cannot locate title in ${file}.`);
    text = `${lines[0]}\n\n${h387Heading}\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  text = text.replace(/^- \[ \] H387：.*$/m, nextTodo);
  if (!text.includes(nextTodo)) text = `${text.trimEnd()}\n${nextTodo}\n`;
  write(file, text);
}

let progress = read('PROGRESS.md');
const progressSection = `${h387Heading}\n- **已完成**：新增一份搜尋索引來源、一項有界線的主張、一筆group-only地域播映接觸記錄及H387矩陣列；重用既有NTV官方檔案，不新建重複節目開播事件。沒有新增成員候選、人年、身份或日期presence。研究稿、來源索引與2005–2008年表已同步；H386歷史驗收仍保留，但計數斷言改為容許後續批次累加。\n- **證據／測試**：NTV官方索引直接列2008-10-08節目內容；同期博客原頁與所連CTV節目表未能直讀，搜尋索引只保存一名作者的関西／中京說法。指定研究驗證器 node scripts/validate-r15-research.mjs：393 passed、0 failed。這只驗研究資料與凍結版本，不是遊戲實玩。\n- **未完成／缺漏**：CTV原始排程、関西完整台網表、實際播出與家戶收訊、玩家觀看及合法補看渠道均未知；1,011個已核來源人年不是完整母數。H387仍research-only，未接runtime。\n- **風險／待決策**：不得將單篇博客的節目表搜尋結果寫成「全関西無播」或確定的CTV首播日期；無需負責人決策。\n- **下一步**：H388尋找CTV當年原始排程或可靠地方台記錄；如找不到，就保留H387的不確定層級並轉查另一項有來源的2008團體媒體／生活入口。\n`;
if (!progress.includes(h387Heading)) {
  const lines = progress.split(/\r?\n/);
  need(lines[0]?.startsWith('#'), 'Cannot locate PROGRESS.md title.');
  progress = `${lines[0]}\n\n${progressSection}\n${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace(/^- \[ \] H387：.*$/m, nextTodo);
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventorySection = `## H387｜《AKBINGO!》初期播映時差與地域接觸線索（S1528／C1558）\n- [日本テレビ2008年10月索引](https://www.ntv.co.jp/AKBINGO/oa/index_84.html)已於既有S368直讀，列出10月8日播出頁面及節目內容，只支持NTV檔案中的節目資訊。\n- [Mamire Scenes on TV 関西版](https://route207.net/blog_tv/archives/548)的2008-10-07篇目本輪只讀到搜尋索引；直開cache miss。文章將関西「沒有播映」明確作為作者查表所見並徵求讀者回報，稱CTV似由10月7日開始；CTV連結未直讀，不作官方地區表。\n- [J-CAST 2019節目回顧](https://www.j-cast.com/2019/10/01369034.html)概括節目在2008年10月以関東ローカル起步、其後擴大地域；屬後出回顧，未能核出10月CTV排程。\n- 新增1來源／1主張／1筆group-only研究記錄；0成員候選／人年／identity／date presence。矩陣H387 runtime gap，指定研究validator 393/393 PASS；research-only。詳見[H387研究稿](docs/research/akb-2008-akbingo-regional-access-h387.md)。\n\n`;
if (!inventory.includes('## H387｜')) {
  const anchor = '## H386｜';
  need(inventory.includes(anchor), 'Cannot locate H386 in SOURCE_INVENTORY.md.');
  inventory = inventory.replace(anchor, `${inventorySection}${anchor}`);
}
write('SOURCE_INVENTORY.md', inventory);

let timeline = read('docs/research/akb-2005-2008-timeline.md');
const timelineRow = '| 2008-10-07／10-08 | 日本テレビ官方《AKBINGO!》十月索引列10月8日節目；一名關西版電視觀察博客作者於10月7日稱未在関西節目表找到該節目，並稱中京テレビ（CTV）似乎自10月7日起播、較関東遲六日。 | [NTV官方節目索引](https://www.ntv.co.jp/AKBINGO/oa/index_84.html)；[同期博客搜尋索引](https://route207.net/blog_tv/archives/548)；[2019 J-CAST回顧](https://www.j-cast.com/2019/10/01369034.html) | NTV節目表可直讀；博客原頁與CTV連結未取回。関西／中京內容只是一名作者的搜尋觀察與預告，不代表全區覆蓋、實際播出或個人收看。學生、輪班者及其他地域的玩家故事可因晚間作息與地方台而不同，也可等待、錯過或不接觸；research-only，詳見[H387](akb-2008-akbingo-regional-access-h387.md)。 |';
if (!timeline.includes('H387')) {
  const anchor = '| 2008-10-18／10-25／10-26 |';
  need(timeline.includes(anchor), 'Cannot locate the H386 chronological row in 2005–2008 timeline.');
  timeline = timeline.replace(anchor, `${timelineRow}\n${anchor}`);
}
write('docs/research/akb-2005-2008-timeline.md', timeline);

let debug = read('DEBUG_HANDOFF.md');
const start = debug.indexOf('## Current checkpoint — after H386');
const end = debug.indexOf('## Current checkpoint — after H376');
need(start >= 0 && end > start, 'Cannot locate the current DEBUG_HANDOFF checkpoint block.');
const debugBlock = `## Current checkpoint — after H387\n- H387 reuses directly read NTV archive S368 for the 2008-10-08 episode and adds S1528/C1558 plus one group-only regional-access note. The contemporary fan page itself is search-index-only/cache-miss; its Kansai and CTV wording remains one author’s listing observation, and the linked CTV schedule was not retrieved.\n- Added 1 source / 1 claim / 1 group record / 1 matrix row; zero member candidates, member-years, identities or date-presence facts. H386’s nine shared song-segment topics remain intact.\n- Counts: 1,526 sources / 1,558 claims / 1,147 group records / 4,163 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,706 date facts. Matrix 375 rows / 374 checks / 357 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 393 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. Runtime, old saves, replay and frozen v0.11 remain unchanged.\n- Next H388: seek the original CTV 2008 schedule or a reliable local-broadcaster record; if unavailable, retain the one-author uncertainty and move to another sourced 2008 group media/life-access topic.\n\n`;
debug = `${debug.slice(0, start)}${debugBlock}${debug.slice(end)}`;
write('DEBUG_HANDOFF.md', debug);

console.log(JSON.stringify({
  batch: 'H387', docsUpdated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','RESEARCH_REPORT.md','SOURCE_INVENTORY.md','docs/research/akb-2005-2008-timeline.md','output/r15-summary.json'],
  counts: { sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows,
    memberEvents: summary.member_event_candidates, identities: 421, knownMemberYears: 1011,
    dateFacts: 2706, matrixRows: 375, matrixChecks: 374, gaps: 357, validation: '393/393 PASS' },
  next: 'H388 CTV schedule corroboration or another independently sourced 2008 group topic',
}, null, 2));

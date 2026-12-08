import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const coverage = JSON.parse(read('data/research/2026-10-25-member-chronology/member-year-coverage.json'));
need(summary.latest_research_batch === 'H389' && summary.sources === 1529 && summary.claims === 1562
  && summary.group_event_research_rows === 1151 && summary.member_event_candidates === 4164
  && summary.history_matrix_rows === 377 && summary.history_matrix_checks === 376
  && summary.history_matrix_gaps === 359
  && coverage.counts.source_member_event_candidate_rows === 4164,
  'H389 source, claim, member and matrix totals must match the research corpus.');
summary.research_validation_run_at = '2026-11-16T09:31:33Z';
summary.research_validation_passed = 395;
summary.research_validation_failed = 0;
summary.latest_batch = 'H389 adds a contemporaneous ORICON report on SKE48 second-generation recruitment and one search-indexed 2009 fan diary about a SAKAE TA☆RO audition segment. It corrects H388’s fictional 2008 prompt to a 2009 context, while keeping the diary post date distinct from a broadcast date and unrelated to the exact clip in 高柳明音’s 2019 retrospective.';
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

const heading = '### H389｜地方招募消息如何被粉絲遇見：SKE48二期生與《SAKAE TA☆RO》（2026-11-16）';
const compact = '- [x] H389新增S1530–S1531／C1561–C1562、2筆group-level研究記錄及矩陣H389；不新增成員候選／identity／人年／date presence。ORICON 2009-02-06同期報道列出SKE48二期招募目的、11–22歲女性資格與3月15日截止日；另有2009-04-15粉絲日記搜尋索引提及《SAKAE TA☆RO》的二期甄選片段，原頁cache miss、日期只是日記日期而非播出日。獨立粉絲日記不與高柳明音2019年回憶併為同一片段。修正H388虛構故事年份為2009，不回填個人史實。總庫1,529來源／1,562主張／1,151團體研究記錄／4,164成員候選；421 identities／1,011已知來源人年（完整分母unknown）／2,706日期證據；矩陣377列／376 checks／359 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **395/395 PASS**。research-only，未接runtime，不改存檔／replay／凍結v0.11。見[H389研究稿](docs/research/akb-2009-ske-second-generation-local-tv-h389.md)。';
const nextTodo = '- [ ] H390：轉查另一項有同期／官方來源的2009年團體或媒體接觸題材；逐項分清公告、播出／活動結果、地方可及與玩家個人接觸，不重複計同一topic。';

const correctedH388 = '- [x] H388新增S1529／C1559–C1560、2筆group-level活動／排程記錄、1筆高柳明音name-only成員候選及矩陣H388。株式会社ゼスト2019-09-30官方活動報道記載前一日「AICHI GIRL’S EXPO 2019」有64名SKE48成員參演，高柳明音演唱「世界が泣いているなら」，並在公開回憶中說自己從中京テレビ《SAKAE TA☆RO》得知SKE48二期招募。官方另列10月10日25:09為預定播出，未核實實際播出。回憶沒有提供原始節目集數／實際播出日；姓名候選不推成AKB48期別身份，也不計人年。總庫1,527來源／1,560主張／1,149團體記錄／4,164成員候選；421身份／1,011已知來源人年（完整分母unknown）／2,706日期證據；矩陣376列／375 checks／358 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **394/394 PASS**。research-only，未接runtime，不改存檔／replay／凍結v0.11。詳見[H388研究稿](docs/research/akb-2019-aichi-girls-expo-sakae-taro-audition-recollection-h388.md)。';

for (const file of ['CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'TASKS.md']) {
  let text = read(file);
  text = text.replace(/^- \[x\] H388新增S1529.*$/m, correctedH388);
  if (!text.includes(heading)) {
    const lines = text.split(/\r?\n/);
    need(lines[0]?.startsWith('#'), `Cannot locate document title in ${file}.`);
    text = `${lines[0]}\n\n${heading}\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  text = text.replace(/^- \[ \] H389：.*$/m, nextTodo);
  if (!text.includes(nextTodo)) text = `${text.trimEnd()}\n${nextTodo}\n`;
  write(file, text);
}

let progress = read('PROGRESS.md');
const section = `${heading}\n- **已完成**：新增ORICON同期招募報道與一篇只從搜尋索引讀到的同期粉絲日記，入庫2來源、2主張、2筆group-level記錄及H389矩陣列。H388玩家範例年份由2008修正為2009；沒有把2009年日記發文日誤當播出日，也沒有把它併成高柳明音2019年回憶中的同一片段。未新增成員候選、人年、identity或date presence。\n- **證據／測試**：ORICON全文直讀，支持招募目的、報道所列資格及3月15日截止日。2009-04-15日記原頁cache miss，只保留搜尋索引摘要並列明來源限制。指定研究驗證器 node scripts/validate-r15-research.mjs：395 passed、0 failed；僅資料一致性及凍結版檢查。\n- **未完成／缺漏**：中京テレビ官方節目檔案、as-run播出記錄、4月日記的原頁／完整上下文、該片段是否即高柳所指仍unknown。完整成員年度分母unknown；H389是research-only，未接runtime。\n- **風險／待決策**：不能由單篇粉絲索引推論地域收視或普遍粉絲反應；SKE48二期不是AKB48數字期別。無需負責人決策。\n- **下一步**：H390轉查另一個有同期／官方來源的2009團體或媒體接觸題材，繼續將公告、實際播出／活動結果及玩家接觸分開。\n`;
progress = progress.replace(/^- \[x\] H388新增S1529.*$/m, correctedH388);
if (!progress.includes(heading)) {
  const lines = progress.split(/\r?\n/);
  need(lines[0]?.startsWith('#'), 'Cannot locate PROGRESS.md title.');
  progress = `${lines[0]}\n\n${section}\n${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace(/^- \[ \] H389：.*$/m, nextTodo);
progress = progress.replace('- **下一步**：H389查當年《SAKAE TA☆RO》、SKE二期招募公告與地方媒體；找不到就保留日期缺口並轉查另一個有來源的地域媒體／團體工作題材。', '- **下一步**：H389已由ORICON同期報道與粉絲日記索引補入招募期線索；節目原始播出仍未知，避免倒填。');
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventorySection = `## H389｜SKE48二期招募與《SAKAE TA☆RO》同期觀察（S1530–S1531／C1561–C1562）\n- [ORICON同期報道](https://www.oricon.co.jp/news/62846/full/)直讀，刊於2009-02-06；列出二期招募目標、文章所述資格及3月15日截止日。非完整官方規則／結果檔案。\n- [生涯 松井珠理奈2009年4月索引](https://juritama.hatenadiary.org/archive/2009/04)只取搜尋索引摘要：2009-04-15條目提到《SAKAE TA☆RO》與二期甄選片段，原頁cache miss。4月15日只作日記索引日期，不是實際播出日，也不連到高柳明音後來所指的同一片段。\n- 新增2來源／2主張／2團體層級記錄／0成員候選；更新H388示例年份，不新增身份、人年或date presence。矩陣H389 runtime gap；指定研究validator **395/395 PASS**，research-only。詳見[H389研究稿](docs/research/akb-2009-ske-second-generation-local-tv-h389.md)。\n\n`;
if (!inventory.includes('## H389｜')) {
  const anchor = '## H388｜';
  need(inventory.includes(anchor), 'Cannot locate H388 in SOURCE_INVENTORY.md.');
  inventory = inventory.replace(anchor, `${inventorySection}${anchor}`);
}
write('SOURCE_INVENTORY.md', inventory);

let debug = read('DEBUG_HANDOFF.md');
const start = debug.indexOf('## Current checkpoint — after H388');
const end = debug.indexOf('## Current checkpoint — after H376');
const block = `## Current checkpoint — after H389\n- H389 directly reads a 2009-02-06 ORICON report about SKE48 second-generation recruitment. It lists the article’s stated 11–22 female eligibility and March 15 cutoff; it is not the complete rulebook or outcome list.\n- A 2009-04-15 Hatena monthly archive search excerpt describes a fan’s SAKAE TA☆RO/audition-segment observation. Direct page retrieval returned cache miss; the archive date is not a verified transmission date. It is not tied to 高柳明音’s 2019 retrospective as the same footage.\n- Corrected H388’s fictional player prompt from 2008 to 2009. Added 2 sources / 2 claims / 2 group-only research records / 1 matrix row; no member candidates, canonical identities, member-years, date-presence facts or runtime changes.\n- Counts: 1,529 sources / 1,562 claims / 1,151 group records / 4,164 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,706 date facts. Matrix 377 rows / 376 checks / 359 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 395 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. Runtime, old saves, replay and frozen v0.11 remain unchanged.\n- Next H390: research a separate, source-backed 2009 group/media contact topic, keeping notices, actual outcome and player access distinct.\n\n`;
if (!debug.includes('## Current checkpoint — after H389')) {
  need(start >= 0 && end > start, 'Cannot locate current DEBUG_HANDOFF checkpoint.');
  debug = `${debug.slice(0, start)}${block}${debug.slice(end)}`;
  write('DEBUG_HANDOFF.md', debug);
}

const reportPath = 'docs/research/akb-2009-ske-second-generation-local-tv-h389.md';
const report = read(reportPath);
need(report.includes('395/395 PASS') && report.includes('沒有新增成員候選') && report.includes('不是已核實的實際播出日'),
  'H389 report must record final validation and research limits.');
console.log(JSON.stringify({
  batch: 'H389', validation: '395/395 PASS', docsUpdated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','RESEARCH_REPORT.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  corpus: { sources: 1529, claims: 1562, groupRecords: 1151, memberCandidates: 4164, matrixRows: 377, checks: 376, gaps: 359 },
  runtimeChanged: false, next: 'H390 source-backed 2009 group or media contact topic'
}, null, 2));

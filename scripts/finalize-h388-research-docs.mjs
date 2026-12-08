import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const compact = '- [x] H388新增S1529／C1559–C1560、2筆group-level活動／排程記錄、1筆高柳明音name-only成員候選及矩陣H388。株式会社ゼスト2019-09-30官方活動報道記載前一日「AICHI GIRL’S EXPO 2019」有64名SKE48成員參演，高柳明音演唱「世界が泣いているなら」，並在公開回憶中說自己從中京テレビ《SAKAE TA☆RO》得知SKE48二期招募。官方另列10月10日25:09為預定播出，未核實實際播出。回憶沒有提供2008舊節目的集數／播出日；姓名候選不推成AKB48期別身份，也不計人年。總庫1,527來源／1,560主張／1,149團體記錄／4,164成員候選；421身份／1,011已知來源人年（完整分母unknown）／2,706日期證據；矩陣376列／375 checks／358 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **394/394 PASS**。research-only，未接runtime，不改存檔／replay／凍結v0.11。詳見[H388研究稿](docs/research/akb-2019-aichi-girls-expo-sakae-taro-audition-recollection-h388.md)。';
const heading = '### H388｜地方節目成為入團入口：高柳明音回憶《SAKAE TA☆RO》（2026-11-16）';
const nextTodo = '- [ ] H389：查找《SAKAE TA☆RO》2008年舊節目檔案、官方二期招募公告或同期地方媒體，確認招募影像的公開時間線；若檔案不可得，保留H388的2019回憶日期與舊集unknown，改查另一個有來源的2008／2009地域媒體或團體題材。';

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const coverage = JSON.parse(read(coveragePath));
need(summary.latest_research_batch === 'H388' && summary.sources === 1527 && summary.claims === 1560
  && summary.group_event_research_rows === 1149 && summary.member_event_candidates === 4164
  && summary.history_matrix_rows === 376 && summary.history_matrix_checks === 375
  && summary.history_matrix_gaps === 358
  && coverage.counts.source_member_event_candidate_rows === 4164,
  'H388 summary and member-candidate counter must match the validator-checked corpus.');
summary.research_validation_run_at = '2026-11-16T09:21:50Z';
summary.research_validation_passed = 394;
summary.research_validation_failed = 0;
summary.latest_batch = 'H388 records an official Zest report of AICHI GIRL’S EXPO 2019, 高柳明音’s attributed recollection that local programme 「SAKAE TA☆RO」 introduced her to an SKE48 second-generation audition, and a scheduled CTV report. The old episode date and actual 2019 broadcast remain unknown; her row is name-only outside the AKB chronology.';
write(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);

const reportPath = 'docs/research/akb-2019-aichi-girls-expo-sakae-taro-audition-recollection-h388.md';
let report = read(reportPath);
report = report.replace('指定研究驗證器結果待本批資料入庫後記錄。', '指定研究驗證器 `node scripts/validate-r15-research.mjs`：**394/394 PASS**（只驗研究資料一致性與凍結版本，不是遊戲實玩）。');
need(report.includes('394/394 PASS') && report.includes('未接入runtime') && report.includes('不新增canonical身份'), 'H388 report must preserve validation and research-only boundaries.');
write(reportPath, report);

for (const file of ['CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'TASKS.md']) {
  let text = read(file);
  if (!text.includes(heading)) {
    const lines = text.split(/\r?\n/);
    need(lines[0]?.startsWith('#'), `Cannot locate title in ${file}.`);
    text = `${lines[0]}\n\n${heading}\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  text = text.replace(/^- \[ \] H388：.*$/m, nextTodo);
  if (!text.includes(nextTodo)) text = `${text.trimEnd()}\n${nextTodo}\n`;
  write(file, text);
}

let progress = read('PROGRESS.md');
const progressSection = `${heading}\n- **已完成**：新增1個官方管理公司來源、2項有界線的主張、1筆已舉行的SKE48群體活動、1筆中京テレビ預定播出記錄、1筆姓名可追溯但canonical identity未解的成員候選，以及H388矩陣列。更新成員來源列數，但沒有新增canonical identity、人年或日期presence。SKE48 2期未轉成AKB數字期別。\n- **證據／測試**：株式会社ゼスト官方PDF直讀，日期為2019-09-30，回報9月29日活動及高柳明音公開回憶；同頁列10月10日25:09為預定地方電視播出。指定研究驗證器 node scripts/validate-r15-research.mjs：394 passed、0 failed，只是研究資料／凍結版檢查。\n- **未完成／缺漏**：高柳回憶所指《SAKAE TA☆RO》節目集數與2008播出日、甄選完整時間線、10月10日實際播出與回放狀態均unknown；1,011個已核member-year列不是完整分母。H388仍research-only，未接runtime。\n- **風險／待決策**：不可把她的個人公開回憶推廣到所有申請者，也不可將SKE48成員直接放入AKB48期別或member-year。無需負責人決策。\n- **下一步**：H389查當年《SAKAE TA☆RO》、SKE二期招募公告與地方媒體；找不到就保留日期缺口並轉查另一個有來源的地域媒體／團體工作題材。\n`;
if (!progress.includes(heading)) {
  const lines = progress.split(/\r?\n/);
  need(lines[0]?.startsWith('#'), 'Cannot locate PROGRESS.md title.');
  progress = `${lines[0]}\n\n${progressSection}\n${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace(/^- \[ \] H388：.*$/m, nextTodo);
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventorySection = `## H388｜AICHI GIRL’S EXPO、地方節目與高柳明音的公開回憶（S1529／C1559–C1560）\n- [株式会社ゼスト官方活動報道](https://www.zest-corp.com/wp/wp-content/uploads/2020/03/20190929_AICHI-GIRLS-EXPO-2019.pdf)直讀，日期2019-09-30，記載前一日Aichi Sky Expo活動、SKE48共64名參演及高柳明音於《SAKAE TA☆RO》招募曝光的本人回憶。官方另公告中京テレビ10月10日25:09預定播出；沒有播後證據。\n- 新增1來源／2主張／2筆團體／排程記錄／1筆name-only成員候選；不新增canonical identity、人年或日期presence。高柳的舊節目日期未知，SKE48 2期不併入AKB48期別。矩陣H388 runtime gap，指定研究validator **394/394 PASS**；research-only。詳見[H388研究稿](docs/research/akb-2019-aichi-girls-expo-sakae-taro-audition-recollection-h388.md)。\n\n`;
if (!inventory.includes('## H388｜')) {
  const anchor = '## H387｜';
  need(inventory.includes(anchor), 'Cannot locate H387 in SOURCE_INVENTORY.md.');
  inventory = inventory.replace(anchor, `${inventorySection}${anchor}`);
}
write('SOURCE_INVENTORY.md', inventory);

let year2019 = read('docs/research/akb-2019-election-pause-live-regional-milestones.md');
year2019 = year2019.replace('已存17項來源、16項主張、15筆團體事件', '已存18項來源、18項主張、17筆團體事件');
const yearSection = `\n### 地方電視成為入團入口：高柳明音回憶《SAKAE TA☆RO》\n\n2019年9月29日「AICHI GIRL’S EXPO 2019」在Aichi Sky Expo舉行。SKE48運營公司株式会社ゼスト於翌日記載64名SKE成員參演，並回報高柳明音演唱「世界が泣いているなら」。她在同一份官方活動報道中公開回憶，自己透過中京テレビ《SAKAE TA☆RO》得知SKE48二期招募，節目播過招募影像。[官方活動報道](https://www.zest-corp.com/wp/wp-content/uploads/2020/03/20190929_AICHI-GIRLS-EXPO-2019.pdf)\n\n這是2019年的回憶，不是2008節目檔案；招募影像的集數與播出日期仍unknown。官方同頁把活動報道於10月10日25:09的中京テレビ播出列為預定，實際播出與回放狀態未核。可作地方媒體如何影響一名成員人生路徑的有來源切入點，但不代表其他申請者都由電視得知，也不把SKE48 2期加入AKB數字期別。該姓名在member-event表以name-only、非計數候選保留，不新增canonical identity或member-year；詳見[H388研究稿](akb-2019-aichi-girls-expo-sakae-taro-audition-recollection-h388.md)。\n`;
if (!year2019.includes('H388')) year2019 = `${year2019.trimEnd()}\n${yearSection}\n`;
write('docs/research/akb-2019-election-pause-live-regional-milestones.md', year2019);

let debug = read('DEBUG_HANDOFF.md');
const start = debug.indexOf('## Current checkpoint — after H387');
const end = debug.indexOf('## Current checkpoint — after H376');
need(start >= 0 && end > start, 'Cannot locate the current DEBUG_HANDOFF checkpoint block.');
const debugBlock = `## Current checkpoint — after H388\n- H388 directly reads Zest’s 2019-09-30 official report of AICHI GIRL’S EXPO, one member-attributed recollection about learning of SKE48’s second-generation audition from 「SAKAE TA☆RO」, and a CTV 10/10 25:09 broadcast notice. The latter is scheduled-only; the past programme episode and date remain unknown.\n- Added 1 source / 2 claims / 2 group records / 1 name-only non-counted member candidate / 1 matrix row. No canonical identity, member-year or date-presence fact. High Yanagi remains outside the AKB numbered-cohort table.\n- Counts: 1,527 sources / 1,560 claims / 1,149 group records / 4,164 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,706 date facts. Matrix 376 rows / 375 checks / 358 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 394 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. Runtime, old saves, replay and frozen v0.11 remain unchanged.\n- Next H389: seek the original 「SAKAE TA☆RO」 episode / SKE 2期 audition schedule or contemporaneous regional coverage; if unavailable, preserve the unknown and research another dated regional-media/group-work route.\n\n`;
debug = `${debug.slice(0, start)}${debugBlock}${debug.slice(end)}`;
write('DEBUG_HANDOFF.md', debug);

console.log(JSON.stringify({
  batch: 'H388', docsUpdated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','RESEARCH_REPORT.md','SOURCE_INVENTORY.md','docs/research/akb-2019-election-pause-live-regional-milestones.md','output/r15-summary.json'],
  counts: { sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows,
    memberEvents: summary.member_event_candidates, identities: 421, knownMemberYears: 1011,
    dateFacts: 2706, matrixRows: 376, matrixChecks: 375, gaps: 358, validation: '394/394 PASS' },
  next: 'H389 source-check old SAKAE TA☆RO episode / SKE 2期 timeline; then another region/media topic',
}, null, 2));

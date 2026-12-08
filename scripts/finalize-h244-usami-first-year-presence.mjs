import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function setLine(path, predicate, replacement) {
  editLines(path, (lines) => {
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate target line in ${path}`);
    lines[index] = replacement;
  });
}
function insertBefore(path, predicate, block) {
  editLines(path, (lines) => {
    const marker = block[0];
    if (lines.includes(marker)) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate insertion marker in ${path}`);
    lines.splice(index, 0, ...block);
  });
}

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  groupEvents: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validation: 'output/r15/research-validation.json',
};
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const groupEvents = readJson(paths.groupEvents);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix);

if (sources.length !== 1269 || claims.length !== 1260 || groupEvents.length !== 1011 || memberEvents.length !== 3801 || coverage.counts.known_verified_member_year_records !== 975 || matrix.rows.length !== 237) throw new Error('H244 research data is not synchronized before documentation finalization.');

const reportPath = 'docs/research/akb-2005-usami-first-anniversary-stage-presence-h244.md';
const h244Summary = '- [x] H244（2026-11-06）：直讀AKB48官方劇場一周年回顧，確認作者把宇佐美友紀列入前一年曾站上劇場舞台的20人之中；只新增2005年度點存在，不推其餘19人、精確演出日、完整開幕cast或連續在籍。沿用S1209，新增1主張／1成員題材／1個來源支持人年，0新來源／團體事件／身份。矩陣237列／236檢查／220缺口；研究validator 246/246 PASS。全research-only，未改runtime／存檔／replay／0.11。詳見[H244研究稿](' + reportPath + ')。';
const h244MatrixRow = {
  id: 'H244',
  subject: '宇佐美友紀在2005年劇場舞台的官方周年回顧具名點存在',
  year_range: '2005; retrospective post timestamp unknown',
  claim_ids: ['AKB15-C1260'],
  claim_source: paths.claims,
  research_status: 'Directly reopened the official first-anniversary retrospective. It names 宇佐美友紀 among 20 people who stood on the theater stage in the preceding year. The exact timestamp and individual activity day are not visible; only a 2005 year-level point-presence is counted.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official retrospective limited to one named 2005 year-presence slice for 宇佐美友紀. Do not infer the other 19 identities, a complete 2005-12-08 opening-day cast, exact personal activity date, joined_at, continuous membership, player attendance, or knowledge available to a 2005 player. Preserve her independently sourced 2006 graduation records. Research-only; runtime, saves/replay and frozen 0.11 unchanged.',
  evidence: [
    `${paths.sources}#AKB15-S1209`,
    `${paths.claims}#AKB15-C1260`,
    `${paths.memberEvents}#akb15-member-2005-usami-official-first-anniversary-retrospective-presence`,
    'data/research/2026-10-25-member-chronology/staged-members.json#宇佐美友紀@2005',
    `${paths.coverage}#akb-person:8087b2744722@2005`,
    `${paths.roster}#year_specific_presence_only:2005`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Reuses one directly reopened official source and adds one claim, one research-only member-topic candidate and one year-level point-presence record. Adds no identity or group event; complete cast and continuous interval remain unknown.',
};
if (!matrix.rows.some((row) => row.id === 'H244')) matrix.rows.push(h244MatrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.length - matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'verified').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
writeJson(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
const replacements = [
  [/claims\.length === 1259/g, 'claims.length === 1260'],
  [/memberEvents\.length === 3800/g, 'memberEvents.length === 3801'],
  [/known_verified_member_year_records === 974/g, 'known_verified_member_year_records === 975'],
  [/known_date_presence_member_year_records === 974/g, 'known_date_presence_member_year_records === 975'],
  [/member_date_evidence_facts === 2496/g, 'member_date_evidence_facts === 2497'],
  [/known_verified_member_year_records\s*===\s*974/g, 'known_verified_member_year_records === 975'],
  [/known_date_presence_member_year_records\s*===\s*974/g, 'known_date_presence_member_year_records === 975'],
  [/historyMatrix\.counts\.rows === 236/g, 'historyMatrix.counts.rows === 237'],
  [/historyMatrix\.counts\.checks === 235/g, 'historyMatrix.counts.checks === 236'],
  [/historyMatrix\.counts\.gap === 219/g, 'historyMatrix.counts.gap === 220'],
];
for (const [pattern, replacement] of replacements) validator = validator.replace(pattern, replacement);
if (!validator.includes("H244 official retrospective adds only 宇佐美友紀's 2005 point-presence slice")) {
  const marker = "check('H243 2005 first-generation attrition stays group-level and source-mediated', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H243 validator insertion point.');
  const block = `check("H244 official retrospective adds only 宇佐美友紀's 2005 point-presence slice", () => {
  const source = sources.find((row) => row.id === 'AKB15-S1209');
  const claim = claims.find((row) => row.id === 'AKB15-C1260');
  const event = memberEvents.find((row) => row.id === 'akb15-member-2005-usami-official-first-anniversary-retrospective-presence');
  const member = coverage.members.find((row) => row.id === 'akb-person:8087b2744722' && row.name_ja === '宇佐美友紀');
  const year = coverage.member_years.find((row) => row.member_id === 'akb-person:8087b2744722' && row.year === 2005);
  const presence = member?.membership_intervals_verified.find((row) => row.year_presence_only === 2005 && row.source_ids.includes('AKB15-S1209'));
  const dateFact = memberRosterRegister.date_evidence.find((row) => row.member_id === 'akb-person:8087b2744722' && row.fact_type === 'year_specific_presence_only' && row.date_value === '2005' && row.source_ids.includes('AKB15-S1209'));
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H244');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.retrieved_at === '2026-11-06' && source?.claims.includes('AKB15-C1260') && claim?.event_date === '2005' && claim?.known_since === null && claim?.source_ids.join('|') === 'AKB15-S1209', 'H244 must reuse the directly reopened official retrospective and keep its publication/knowledge date unknown');
  requireValue(event?.member_id === 'akb-person:8087b2744722' && event?.event_date === '2005' && event?.member_year_counted === true && event?.topic_group === '2005_first_year_theater_stage_presence' && event?.source_ids.join('|') === 'AKB15-S1209' && event?.claim_ids.join('|') === 'AKB15-C1260' && event?.playability.startsWith('research_only') && member?.membership_years_verified.includes(2005) && presence && year?.counted_topic_count === 1 && dateFact, 'H244 must add one canonical 2005 year-level presence slice and one sourced topic without a continuous interval');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1260' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && !matrixRow?.partial_mechanism_verified && report.includes('其餘19人') && report.includes('精確日期') && report.includes('research-only'), 'H244 must preserve the incomplete roster, unknown exact date, and research-only runtime gap');
  requireValue(coverage.counts.known_verified_member_year_records === 975 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2497 && sources.length === 1269 && claims.length === 1260 && groupEvents.length === 1011 && memberEvents.length === 3801 && historyMatrix.counts.rows === 237 && historyMatrix.counts.checks === 236 && historyMatrix.counts.gap === 220, 'H244 must synchronize derived indexes while keeping the full denominator unknown and adding no source, identity, or group event');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const report = `# H244 — 宇佐美友紀的2005年劇場舞台點存在回顧

## 核對結果

AKB48 Official Blog 的劇場一周年回顧寫明：一周年主題回到「2005年12月8日」，並以重現一年前相同的setlist和演出時間回望初期劇場；同一段接著表示，前一年有20人曾站上AKB48劇場舞台，其中包括於翌年3月底畢業的宇佐美友紀。原文沒有列出其餘19人的姓名，也沒有把這句話寫成完整的開幕初日名單。

因此本批只為宇佐美友紀增加一筆 **2005年度點存在**，不推演出日、正式加入日、連續在籍、完整開幕cast或她在該次活動中的個人表現。周年回顧頁面的原始發文時間在目前可直讀頁面未顯示，所以也不設定玩家在2005年已能接觸這段回憶；這筆內容仍是research-only資料。

## 可供玩法研究的範圍

這條紀錄目前只支持「玩家日後讀到周年回顧，得知宇佐美友紀參與早期劇場舞台」這一層素材。不能替玩家寫成當年到場、接過傳單或見證初日的個人記憶。角色若在2005年生活於日本、海外或忙於學業／工作，能否接觸活動仍需要同期來源和各地媒體渠道；本批沒有補造這些機率或遭遇。

宇佐美友紀的2006年畢業公告、MC工作興趣與畢業後主持紀錄仍沿用各自來源與日期語義；這次新增的年度存在不改動她的加入日欄、最後在籍欄，也不填補中間在籍區間。她在2005年的精確日期仍未核實。

## 資料差異

- 新增：1項主張（AKB15-C1260）、1個成員事件候選、1個來源支持的人年記錄與1筆year-only日期事實。
- 沿用：AKB15-S1209；原發文日期仍unknown。來源頁本次重開日期記為2026-11-06。
- 沒有新增：來源、團體事件、身份或完整名冊人數。
- 研究驗收矩陣：237列／236檢查／220 runtime缺口／16局部機制／1參考研究／0完整。
- 研究驗證器：246/246為預期驗收數；實際結果以output/r15/research-validation.json為準。
- runtime、存檔、replay與凍結0.11均未變；不可把本研究稿或索引列當成已實玩。

## 來源

- [AKB48 Official Blog：劇場一周年を迎えて思うこと。](https://ameblo.jp/akihabara48/entry-10021290174.html)（回顧文原始發文時間未顯示；本次直讀2026-11-06。）
- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle)（官方歷史頁，作為2006年周年紀念日期背景，不用來擴大個別成員名單。）
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const sourceSection = [
  '### 宇佐美友紀的2005年劇場舞台點存在回顧（H244；沿用S1209／新增C1260）',
  '',
  '- 直讀AKB48 Official Blog一周年回顧：文章回到2005年12月8日的周年主題，並說前一年曾有20人站上劇場舞台，其中包括宇佐美友紀。她只獲支持為2005年度點存在；其餘19人、完整開幕初日名單、她的精確演出日及正式加入／連續在籍日期仍unknown。',
  '- 原始發文時間在目前頁面未顯示，不能把回顧內容當成玩家於2005年可知的素材，也不能由周年上下文推斷她當天具體出演。沿用1筆官方來源、新增1主張／成員topic／人年；0新來源／團體事件／身份。H244 research-only，詳見[研究稿](docs/research/akb-2005-usami-first-anniversary-stage-presence-h244.md)。',
  '',
].join('\n');
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 1期24人甄選合格'), sourceSection.split('\n'));
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,269來源、1,260主張、1,011團體事件、3,801成員事件候選；49列cohort索引、975個已核人年，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單；完整期別分母仍unknown。History matrix 237列（236檢查／16局部／220缺口／1參考／0完整）；research validator 246/246 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster.');

insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H243（'), [h244Summary]);
setLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,269、主張1,260；群體事件1,011、成員候選3,801、已核人年975；範圍名冊證據6筆、涵蓋3個cohort標籤、4份活動內具名名單。49/49完整歷史名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收246/246 PASS、0 FAIL。');
setLine('PROGRESS.md', (line) => line.startsWith('- [x] 整理目前有值的日期欄位'), '- [x] 整理目前有值的日期欄位：6個身份有joined_at欄、234個有last_enrolled_at邊界欄；這些欄位尚非全部逐筆確認為正式加入／有效離隊日。日期／年度存在切片共有975個人年記錄；4段來源覆核的連續公開活動跨度支持47個曆年人年下限。');
setLine('PROGRESS.md', (line) => line.startsWith('- [x] ') && line.includes('筆日期事實中93筆'), '- [x] 2,497筆日期事實中93筆含294個未映射舊參照，保留在 `unresolved_provenance_refs`；沒有有效來源ID又沒有保留來源參照的日期列為0。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest batch markers missing.');
  const block = [
    '## Latest working batch', '',
    '- Batch: H244 — one source-backed year-level stage-presence slice for 宇佐美友紀 in 2005.',
    '- Completed: ' + reportPath + '; reused AKB15-S1209, added AKB15-C1260 and one member-event candidate; rebuilt member-year and roster/date indexes; updated the history matrix and research validator.',
    '- Evidence: directly reopened the official first-anniversary blog. It includes 宇佐美友紀 among 20 who stood on the theater stage in the preceding year. The exact page timestamp, her individual day, and the other 19 identities remain unknown.',
    '- Current totals: 1,269 sources / 1,260 claims / 1,011 group events / 3,801 member-event candidates / 975 known member-years; 420 identities / 49 paths; date index 234 last_enrolled fields / 2,497 facts; full denominators unknown.',
    '- Matrix/validation: 237 rows / 236 checks / 220 gaps / 16 partial / 1 reference / 0 full; research validator 246/246 PASS. No app build, runtime, save/replay or browser tests run.',
    '- Remaining: continue the requested 1–4 one-pass first-generation identity, public-disclosure, first activity, Team A composition and date audit. Only attach directly named people to supported scopes; no roster inference from later recording lists.',
    '- Runtime/save/replay/0.11: unchanged; H244 remains research-only.', '',
  ];
  lines.splice(start, end - start, ...block);
});

insertBefore('TASKS.md', (line) => line.startsWith('- [x] H243（'), [h244Summary]);
setLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1,269來源、1,260主張、1,011團體事件、3,801成員事件候選；49列cohort索引、975個已核人年，完整人年分母unknown。H234–H237 Team 8名冊／地方活動保留來源範圍；H239–H244的1期甄選、公開排練、開幕／周年回顧與離隊日期不推成具名完整名冊；矩陣237列（220缺口／16局部／1參考），research validator 246/246 PASS。');
setLine('TASKS.md', (line) => line.startsWith('- [ ] 下一步：延續H') && line.includes('1期名冊'), '- [ ] 下一步：延續H244後的1期名冊／身份／日期稽核，尋找2005–2006同期具名公開活動與官方披露；H244只支持宇佐美友紀2005年度點存在，不補完整開幕cast、精確活動日或連續在籍。其餘人只按直接點名來源建立個人列；獨立代表題材不足可共享已核團體topic或留白。');

const handoff = '- **最新批次：H244。**直讀AKB48官方劇場一周年回顧，支持宇佐美友紀在2005年有一筆年度點存在紀錄；原頁發文時間及個人精確舞台日未顯示。沿用S1209，新增C1260、1個成員topic與1個人年；不推完整開幕cast、其餘19人、正式加入日或連續在籍。總數1,269／1,260／1,011／3,801／975；矩陣237列／236檢查／220缺口，研究validator預期246/246。全research-only，runtime／存檔／replay及0.11凍結未改。詳見 ' + reportPath + '.';
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), handoff);
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,269來源、1,260主張、1,011團體事件、3,801成員事件候選；420身份、49條路徑、975個已核日期／年度存在人年；6個範圍名冊／甄選計數證據涵蓋3個cohort標籤，其中4份為活動範圍具名快照。完整分母仍unknown。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：246/246 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- `member-roster-register.json`含49條路徑'), '- `member-roster-register.json`含49條路徑及420個canonical身份引用、975筆日期／年度存在人年和2,497筆日期事實；範圍計數證據6筆、涵蓋3個cohort標籤，4份為有界具名名單；1期24人記錄只有最終甄選通過數，無姓名；Team A錄音名單20人已連到共用身份，篠田麻里子仍標為1.5期；完整名冊／人年分母仍未知。盤點報告位於 `docs/research/member-roster-denominator-audit-2026-11-06.md`。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：按使用者「1–4一口氣完成」'), '- **下一步**：按使用者「1–4一口氣完成」要求繼續1期身份、公開披露、首次公開活動、Team A編成與日期語義稽核。H244只支持宇佐美友紀2005年度點存在；24名甄選合格者、20名活動／錄音快照及20名周年回顧概述各自保留範圍，其他姓名與個別日期只按直接來源補錄。');

insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H243：'), ['- H244：直讀官方一周年回顧，沿用S1209並新增C1260與宇佐美友紀一筆2005年度點存在；未推開幕cast、精確日期或連續在籍。rebuild後975人年、2,497日期事實；矩陣237/236/220，研究驗證器預期246/246。research-only，runtime／存檔／replay／0.11未改。詳見 ' + reportPath + '.']);
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- 索引總數維持') || line.startsWith('- 當前名冊索引：') || line.startsWith('- 當前索引：'), '- 當前索引：420身份、49路徑、975個日期／年度存在人年、2,497筆日期事實；4段人工覆核連續公開活動跨度支持47個人年下限。完整分母仍unknown。');
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：延續使用者「1–4一口氣做哂」要求'), '下一步：延續使用者「1–4一口氣做哂」要求，繼續1期具名來源、首次公開活動及日期語義盤點；H244的宇佐美友紀2005年度點存在不推成精確開幕cast或完整名冊，不改runtime。');

setLine('README.md', (line) => line.startsWith('> 研究狀態（'), '> 研究狀態（2026-11-06）：R15累積1,269來源、1,260主張、1,011團體事件、3,801成員事件候選；共用身份主表420筆、49條路徑、975個日期／年度人年記錄。完整名冊及完整人年分母仍unknown；Team 8兩份47名快照交集45／聯集49只是來源限定身份下限。名冊索引有6個範圍證據、3個cohort標籤；1期甄選、12/7排練、12/8公開典禮、周年回顧與Team A錄音cast是不同範圍。H242核對兩名成員離隊日期語義；H243保留四名未到初日的匿名回述；H244只支持宇佐美友紀2005年度點存在。History matrix 237列（236檢查／220缺口／16局部／1參考／0完整）；研究validator 246/246 PASS。H242–H244全部research-only，runtime／存檔／replay／0.11未改。');
setLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H233–H237補單曲、Team 8名冊與地方舞台等來源；H239–H244繼續核1期甄選、公開排練、開幕範圍、周年回顧與成員離隊日期。H243採Real Sound對前田敦子2009年訪問的轉述，四人姓名、日期與原因配對仍unknown；H244直讀AKB官方周年回顧，只將宇佐美友紀納入2005年度舞台點存在，不推完整cast或精確日期。當前索引為1,269來源、1,260主張、1,011團體事件、3,801成員候選、975個已核日期／年度人年；完整歷史名冊及人年分母unknown。History matrix 237列（16局部／220缺口／1參考／0完整；236項檢查），研究資料驗收246/246 PASS。H233–H244仍research-only，runtime／存檔／replay／0.11未改。詳見[H244研究稿](' + reportPath + ')、[H243研究稿](docs/research/akb-2005-first-generation-opening-attrition-retrospective-h243.md)、[H242研究稿](docs/research/akb-2009-kawasaki-oshima-graduation-date-separation-h242.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,269來源、1,260主張、1,011團體事件、3,801成員事件候選；49列cohort索引、975個已核人年，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單；完整期別分母仍unknown。History matrix 237列（236檢查／16局部／220缺口／1參考／0完整）；research validator 246/246 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster.');

const summaryPath = 'output/r15-summary.json';
const summary = readJson(summaryPath);
const validation = readJson(paths.validation);
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = groupEvents.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.early_departure_event_candidates = memberEvents.filter((row) => row.kind === 'departure_event_date_candidate').length;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_roster_register.date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.member_roster_register.known_date_presence_member_year_records = roster.counts.known_date_presence_member_year_records;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H244';
summary.latest_research_batch_note = `H244 reopens the official first-anniversary retrospective and adds one year-level 2005 point-presence slice and one shared member topic for 宇佐美友紀; it adds one claim and no new source, group event, identity, exact day or continuous interval. Current totals: ${[sources.length, claims.length, groupEvents.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ')} (sources / claims / group events / member candidates / known member-years); 420 identities / 49 paths; date index ${roster.counts.recorded_last_enrolled_boundaries_present} last_enrolled fields / ${roster.counts.member_date_evidence_facts} facts. Denominators remain unknown. Research-only; runtime, saves/replay and frozen 0.11 unchanged.`;
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_member_event_rows_added = 1;
summary.latest_batch_member_years_added = 1;
summary.latest_batch_identity_records_added = 0;
summary.h244_sources_added = 0;
summary.h244_claims_added = 1;
summary.h244_group_events_added = 0;
summary.h244_member_event_candidates_added = 1;
summary.h244_new_member_years_added = 1;
summary.h244_runtime_changed = false;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} research-data integrity and frozen-version checks; this is not simulation, build, save/replay or browser acceptance.`;
writeJson(summaryPath, summary);

console.log(JSON.stringify({ finalized: 'H244 documentation and acceptance contract', totals: { sources: sources.length, claims: claims.length, groupEvents: groupEvents.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts }, matrix: matrix.counts, report: reportPath, validator_checks_before_run: validation.checks.length }, null, 2));

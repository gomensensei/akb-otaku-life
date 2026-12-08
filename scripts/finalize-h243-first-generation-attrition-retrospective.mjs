import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');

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
    if (index < 0) throw new Error('Could not locate target line in ' + path);
    lines[index] = replacement;
  });
}

function insertBefore(path, predicate, line) {
  editLines(path, (lines) => {
    if (lines.some((row) => row === line)) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error('Could not locate insertion marker in ' + path);
    lines.splice(index, 0, line);
  });
}

const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const groupEvents = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const roster = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
if (validation.failed !== 0 || validation.passed !== 245 || validation.checks.length !== 245) throw new Error('H243 research validator must pass 245/245 before finalizing handoff.');
if (sources.length !== 1269 || claims.length !== 1259 || groupEvents.length !== 1011 || memberEvents.length !== 3800 || coverage.counts.known_verified_member_year_records !== 974 || matrix.counts.rows !== 236 || matrix.counts.checks !== 235 || matrix.counts.gap !== 219) throw new Error('H243 current aggregates are not synchronized.');

const reportPath = 'docs/research/akb-2005-first-generation-opening-attrition-retrospective-h243.md';
const h243Line = '- [x] H243（2026-11-06）：以官方24名最終甄選合格數、20名開幕初日舞台快照及Real Sound轉述的前田敦子回憶，記錄四人未到初日與不同離開情況；《Quick Japan》原文未直讀，四人姓名、逐人日期與原因配對均保留unknown。太田出版目錄及AKB官方公告核到Vol.87於2009-12-11發行。新增3來源／1主張／1個group-only事件；0成員候選／身份／人年。矩陣236列／235檢查／219缺口，research validator 245/245 PASS；全為research-only，runtime／存檔／replay／0.11未改。詳見[H243研究稿](' + reportPath + ')。';

const sourceSection = [
  '### 1期24人甄選合格至20人開幕初日之間的未具名離開回述（H243；S1268–S1270／C1259）',
  '',
  '- Real Sound於2021年的回顧報道轉述前田敦子在《Quick Japan》Vol.87（2009）的說法：24名最終甄選合格者中有4人未到開幕初日，涉及不同的離開情況；報道沒有列四人姓名、逐人離隊日或原因配對，原刊原文未直接核讀。',
  '- 太田出版目錄列Vol.87於2009-12-11搬入、AKB48官方公告亦說12月11日發售；這只核刊物身分與發售窗口，不能獨立驗證Real Sound轉述內容的逐字準確性。',
  '- 24人合格數、12月7日公開排練20人、12月8日典禮72名出席者及Real Sound所述初日20名分屬不同範圍；不推四人身份、正式離隊性質、個別日期或玩家當時接觸。新增3來源／1主張／1個group-only事件，0成員列／人年；research-only。詳見[H243研究稿](' + reportPath + ')。',
  '',
].join('\n');
editLines('SOURCE_INVENTORY.md', (lines) => {
  const title = lines.findIndex((line) => line.startsWith('# 來源與使用範圍：R15'));
  if (title < 0) throw new Error('SOURCE_INVENTORY title missing.');
  const existing = lines.findIndex((line) => line.startsWith('### 1期24人甄選合格至20人開幕初日'));
  if (existing < 0) lines.splice(title + 2, 0, ...sourceSection.replace(/\n$/, '').split('\n'), '');
});
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,269來源、1,259主張、1,011團體事件、3,800成員事件候選；49列cohort索引、974個已核人年，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單；完整期別分母仍unknown。History matrix 236列（235檢查／16局部／219缺口／1參考／0完整）；research validator 245/245 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster.');

insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H242：'), h243Line);
setLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,269、主張1,259；群體事件1,011、成員候選3,800、已核人年974；範圍名冊證據6筆、涵蓋3個cohort標籤、4份活動內具名名單。49/49完整歷史名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收245/245 PASS、0 FAIL。');
setLine('PROGRESS.md', (line) => line.startsWith('下一步：按使用者「1–4一口氣做哂」要求'), '下一步：按使用者「1–4一口氣做哂」要求繼續1期身份、公開披露、首次公開活動、Team A編成與離隊日期盤點；H243的24名甄選合格者與20名開幕初日舞台仍是不同範圍，未具名的四人保留unknown，繼續找可直讀的具名同期資料，不由錄音名單推成首日cast。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, i) => i > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest working batch markers missing.');
  const block = [
    '## Latest working batch',
    '',
    '- Batch: H243 — 2005 first-generation attrition, preserved as an unnamed group-level retrospective rather than a reconstructed member roster.',
    '- Completed files: ' + reportPath + ', sources.json, claims.json, events.json, config/qa/history-interaction-matrix.json, scripts/validate-r15-research.mjs, README.md, SOURCE_INVENTORY.md, TASKS.md, CODEX_HANDOFF.md, DEBUG_HANDOFF.md, output/r15-summary.json.',
    '- Evidence: official chronology gives 24 final-audition passes and separate 12/7 rehearsal / 12/8 opening scopes; Real Sound attributes a four-person attrition recollection to 前田敦子’s Quick Japan Vol.87 interview; Ohta publisher catalogue and AKB official notice verify the issue/release window, not the quoted passage itself.',
    '- Data delta: +3 sources, +1 claim, +1 group event; +0 member-event candidates, identities, or member-years. Four unnamed identities, individual dates and reason mappings remain unknown.',
    '- Current totals: 1,269 sources / 1,259 claims / 1,011 group events / 3,800 member-event candidates / 974 known member-years; 420 identities / 49 paths; date index 234 last_enrolled fields / 2,496 facts; full denominators unknown.',
    '- Evidence/validation: node scripts/validate-r15-research.mjs -> 245/245 PASS. No app build, runtime, save/replay, or browser tests run.',
    '- Remaining: continue the one-pass 1期 name and date audit; seek directly attributable early stage/member lists, and retain unknowns when no source names a person. No individual topic is forced.',
    '- Runtime/save/replay/0.11: unchanged; H243 is research-only.',
    '',
  ];
  lines.splice(start, end - start, ...block);
});

insertBefore('TASKS.md', (line) => line.startsWith('- [x] H242：'), h243Line);
setLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1,269來源、1,259主張、1,011團體事件、3,800成員事件候選；49列cohort索引、974個已核人年，完整人年分母unknown。H234–H237 Team 8初期名冊、代表交接、TBC及長岡活動保留各自來源範圍；H239–H243的1期甄選／初日／回述不推成具名完整名冊；矩陣236列（219缺口／16局部／1參考），research validator 245/245 PASS。');
setLine('TASKS.md', (line) => line.startsWith('- [ ] 下一步：H217轉查早期'), '- [ ] 下一步：延續H243後的1期名冊／身份／日期稽核，尋找2005–2006同期具名公開活動與官方披露；先辨識來源實際列出的成員、日期與範圍，再把其餘保留unknown。24人甄選通過數、20人劇場快照與20人錄音名單不可互相替代；獨立代表題材不足可共享已核團體topic或留白。');

const h243Handoff = '- **最新批次：H243。**核對2005年24名最終甄選合格者與20名開幕初日舞台之間的四人差額回述。Real Sound轉述前田敦子在《Quick Japan》Vol.87（2009）的回憶，太田出版與AKB官方公告核到Vol.87於2009-12-11發行；原刊原文未直讀，四人姓名、逐人離隊日期及理由配對均unknown。新增3來源／1主張／1 group-only事件，0成員候選／身份／人年；總數1,269／1,259／1,011／3,800／974；矩陣236列／235檢查／219缺口，research validator 245/245 PASS。全research-only，runtime／存檔／replay及0.11凍結未改。詳見 ' + reportPath + '.';
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H242。**'), h243Handoff);
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,269來源、1,259主張、1,011團體事件、3,800成員事件候選；420身份、49條路徑、974個已核日期／年度存在人年；6個範圍名冊／甄選計數證據涵蓋3個cohort標籤，其中4份為活動範圍具名快照。完整分母仍unknown。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：245/245 PASS、0 FAIL；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：按使用者「1–4一口氣完成」要求'), '- **下一步**：按使用者「1–4一口氣完成」要求繼續1期身份、公開披露、首次公開活動、Team A編成與日期語義稽核。H239–H243分別保留24名甄選通過、20名活動／錄音名單及四人匿名回述的範圍；先找直接具名同期來源，不推算完整 roster 或個人離隊日期。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('下一步：先建立canonical roster及可核人年分母。'), '下一步：繼續依H243線索核2005–2006一期具名來源、首次公開與離隊日期；24人甄選數、12/7排練20人、12/8開幕72人和A1錄音20人分開保存。只有來源列出姓名／日期才補人物列；其餘unknown，完整49條路徑名冊及人年分母保持unknown。');

const h243Debug = '- H243：官方Chronicle的24名最終甄選合格數與20名12/7公開排練／12/8初日範圍分開；Real Sound轉述前田敦子在《Quick Japan》Vol.87（2009）的四人未到初日回憶，原刊未直讀；太田出版／AKB官方公告核到2009-12-11發售。新增3來源／1主張／1個group-only事件，0成員候選／人年。四人身份、日期及原因配對unknown；validator 245/245 PASS。詳見 ' + reportPath + '.';
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H242：'), h243Debug);
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：延續使用者「1–4一口氣做哂」要求'), '下一步：延續使用者「1–4一口氣做哂」要求，由H243未解的1期具名名單及日期證據續查；24人甄選、20人排練、72人開幕典禮、20人錄音cast各自保留範圍。只按具名同期來源建立個人列，不將四人回述猜配到特定身份，不推連續在籍。');

const readmeStatus = '> 研究狀態（2026-11-06）：R15累積1,269來源、1,259主張、1,011團體事件、3,800成員事件候選；共用身份主表420筆、49條路徑、974個日期／年度人年記錄。完整名冊及完整人年分母仍unknown；Team 8兩份47名快照交集45／聯集49只是來源限定身份下限。名冊索引有6個範圍證據、3個cohort標籤；1期24名最終甄選合格者、12/7排練、12/8開幕典禮及Team A錄音cast是不同範圍。H242核對兩名成員離隊日期語義；H243記錄四名未到初日的匿名回述，原刊未直讀。History matrix 236列（235檢查／219缺口／16局部／1參考／0完整）；研究validator 245/245 PASS。H242–H243全部research-only，runtime／存檔／replay／0.11未改。';
setLine('README.md', (line) => line.startsWith('> 研究狀態（'), readmeStatus);
setLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H233–H237補單曲、Team 8名冊與地方舞台等來源；H239–H243繼續核1期甄選、公開排練、開幕初日與成員離隊／回憶日期。H243採用Real Sound對前田敦子2009年訪問的轉述，並由太田出版及AKB官方公告核對《Quick Japan》Vol.87發售窗口；四人姓名、日期與原因配對仍unknown，原刊內容未直讀。當前索引為1,269來源、1,259主張、1,011團體事件、3,800成員候選、974個已核日期／年度人年；完整歷史名冊及人年分母unknown。History matrix 236列（16局部／219缺口／1參考／0完整；235項檢查），研究資料驗收245/245 PASS。H233–H243的互動與名冊內容仍research-only，runtime／存檔／replay／0.11未改。詳見[H243研究稿](' + reportPath + ')、[H242研究稿](docs/research/akb-2009-kawasaki-oshima-graduation-date-separation-h242.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

const summary = readJson('output/r15-summary.json');
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = groupEvents.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.early_departure_event_candidates = memberEvents.filter((row) => row.kind === 'departure_event_date_candidate').length;
const note = 'H243 records a source-mediated retrospective that four of the 24 first-generation final-audition passers did not reach the opening-stage snapshot, with different exit paths described but no names, individual dates or reason mapping. Real Sound attributes the recollection to 前田敦子 in Quick Japan Vol.87; Ohta publisher and AKB official notice confirm the issue and 2009-12-11 release window, not the quoted passage. Adds three sources, one claim and one group event; no member candidate, identity or member-year. Current totals: ' + [sources.length, claims.length, groupEvents.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ') + ' (sources / claims / group events / member candidates / known member-years). Full denominators remain unknown. Matrix 236 rows / 235 checks / 219 gaps / 16 partial / 1 reference; research validator 245/245 PASS. Runtime, saves/replay and frozen 0.11 unchanged.';
summary.latest_research_batch = 'H243';
summary.latest_research_batch_note = note;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 3;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_research_batch_counts = { sources: 3, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 };
summary.h243_sources_added = 3;
summary.h243_claims_added = 1;
summary.h243_group_events_added = 1;
summary.h243_member_event_candidates_added = 0;
summary.h243_new_member_years_added = 0;
summary.h243_runtime_changed = false;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = '245/245 research-data integrity and frozen-version checks pass; this is not simulation, build, save/replay or browser acceptance.';
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.member_roster_last_enrolled_fields = roster.counts.recorded_last_enrolled_boundaries_present;
summary.member_roster_date_facts = roster.counts.member_date_evidence_facts;
writeJson('output/r15-summary.json', summary);

console.log(JSON.stringify({ finalized: 'H243', checks: validation.passed + '/' + validation.checks.length, totals: { sources: sources.length, claims: claims.length, group_events: groupEvents.length, member_event_candidates: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records }, matrix: matrix.counts }, null, 2));

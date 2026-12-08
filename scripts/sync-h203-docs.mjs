import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const fail = (message) => { throw new Error(message); };
const replaceLineContaining = (text, needle, replacement, label) => {
  const lines = text.split('\n');
  const matches = lines.map((line, index) => line.includes(needle) ? index : -1).filter((index) => index >= 0);
  if (matches.length !== 1) fail(`${label}: expected one line containing ${needle}; found ${matches.length}`);
  lines[matches[0]] = replacement;
  return lines.join('\n');
};
const replaceRequired = (text, oldValue, newValue, label) => {
  if (!text.includes(oldValue)) fail(`${label}: source text was not found`);
  return text.replace(oldValue, newValue);
};
const insertAfter = (text, anchor, addition, label) => {
  if (!text.includes(anchor)) fail(`${label}: insertion anchor was not found`);
  return text.replace(anchor, `${anchor}${addition}\n`);
};

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = JSON.parse(read(`${pack}/sources.json`));
const claims = JSON.parse(read(`${pack}/claims.json`));
const events = JSON.parse(read(`${pack}/events.json`));
const memberEvents = JSON.parse(read(`${pack}/member-events.json`));
const coverage = JSON.parse(read('data/research/2026-10-25-member-chronology/member-year-coverage.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (sources.length !== 1121 || claims.length !== 1113 || events.length !== 925 || memberEvents.length !== 3478 ||
    coverage.counts.known_verified_member_year_records !== 912 || coverage.counts.verified_member_year_denominator !== null ||
    matrix.counts.rows !== 204 || matrix.counts.checks !== 203 || validation.passed !== 203 || validation.failed !== 0) {
  fail('H203 documentation sync baseline does not match the research data and passing validator.');
}

const next = 'H204：查證2016-03-26至27横浜スタジアム三場活動的官方實際演出、曲目／公開成員工作與票務／轉播／後看入口。分清3月26日AKB48單獨公演、3月27日東西対抗歌合戦及高橋みなみ卒業コンサート；先去重既有卒業演唱會預告與成員題材，不推定玩家到場，仍標research-only。';
const h203 = '- H203（2026-10-29）：研究2014–2016劇場10周年、42nd《唇にBe My Baby》、晨間劇主題曲、抽選規則變更、43rd回聲與高橋みなみ畢業時間線。新增20來源／18主張／17群體事件／97筆具名成員候選；96筆是初始批次、加上後續改期公告1筆，不是97位不同成員。2015-11-23的3月28日是原定安排；AKB官方Blog 2016-01-01改到4月8日，3月24日官方公告與官方演出資料交叉確認排程及實際公演。2014年目標、原定日期、改期公告和最後演出分開。既有已核人年912不變，分母unknown；高橋2014增至5題、2016增至4題，均只按可追來源計數。圖表首日、首週、年度、第三週累積及RIAJ認證分口徑；官方照片會／退款直連仍index-only，ORICON首週文直連timeout。研究validator 203/203 PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H203研究稿](docs/research/akb-2015-theater-anniversary-and-42nd-single-h203.md)。';

let p = read('PROGRESS.md');
p = insertAfter(p, '### 已完成\n\n', `${h203}\n`, 'PROGRESS H203');
p = replaceLineContaining(p, '- R15累積pack：', '- R15累積pack：1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H203新增20來源／18主張／17群體事件／97筆成員候選；新增0已核人年。', 'PROGRESS totals');
p = replaceLineContaining(p, '- History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202）', '- History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H203均為research-only。', 'PROGRESS matrix');
p = replaceLineContaining(p, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（912個已核人年）、node scripts/validate-r15-research.mjs（203/203 PASS）、node scripts/sync-h203-docs.mjs。H190–H203已套用；不要重跑其apply／repair腳本；只改研究資料，沒有runtime改動。', 'PROGRESS commands');
p = replaceLineContaining(p, '- [ ] 下一步：H203查證2015年12月8日劇場10周年', `- [ ] 下一步：${next}`, 'PROGRESS next');
write('PROGRESS.md', p);

let t = read('TASKS.md');
t = insertAfter(t, '## R15實際執行子項\n\n', `${h203}\n`, 'TASKS H203');
t = replaceLineContaining(t, '- [x] 最新總數：', '- [x] 最新總數：1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H203新增20來源／18主張／17群體事件／97筆具名成員候選，新增0已核人年。', 'TASKS totals');
t = replaceLineContaining(t, '- [x] History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202）', '- [x] History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。', 'TASKS matrix');
t = replaceLineContaining(t, '- [ ] H203查證2015年12月8日劇場10周年', `- [ ] ${next}`, 'TASKS next');
write('TASKS.md', t);

let c = read('CODEX_HANDOFF.md');
c = insertAfter(c, '## 現行狀態\n\n', `${h203}\n\n`, 'CODEX_HANDOFF H203');
c = replaceLineContaining(c, '- History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202）', '- History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H203均為research-only。', 'CODEX_HANDOFF matrix');
c = replaceLineContaining(c, 'H203查證2015年12月8日劇場10周年', next, 'CODEX_HANDOFF next');
c = replaceLineContaining(c, '- 最近執行：H202 apply', '- 最近執行：H203日期更正、build-member-year-coverage（912個已核人年）、validate-r15-research（203/203 PASS）及文件同步；未跑build、遊戲、browser或runtime測試。', 'CODEX_HANDOFF commands');
write('CODEX_HANDOFF.md', c);

let d = read('DEBUG_HANDOFF.md');
d = insertAfter(d, '## 現行研究／建置狀態\n\n', `${h203}\n\n`, 'DEBUG_HANDOFF H203');
d = replaceLineContaining(d, '- 最新研究pack：', '- 最新研究pack：1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H203新增20來源／18主張／17群體事件／97筆具名成員候選，新增0人年。', 'DEBUG_HANDOFF totals');
d = replaceLineContaining(d, '- History matrix 203列（16局部／186缺口／1參考／0完整；計數欄202）', '- History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H203均為research-only。', 'DEBUG_HANDOFF matrix');
d = replaceLineContaining(d, '- 最近執行：H202 apply', '- 最近執行：H203日期更正、build-member-year-coverage（912個已核人年）、validate-r15-research（203/203 PASS）及文件同步；未跑build、遊戲、browser或runtime測試。', 'DEBUG_HANDOFF commands');
d = replaceLineContaining(d, '下一步：H203查證2015年12月8日劇場10周年', next, 'DEBUG_HANDOFF next');
write('DEBUG_HANDOFF.md', d);

let readme = read('README.md');
readme = replaceLineContaining(readme, '> 研究狀態：R15累積', '> 研究狀態：R15累積1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。H203新增20來源／18主張／17群體事件及97筆具名成員候選，新增0已核人年；研究驗收203/203 PASS；未接runtime／存檔。', 'README summary');
readme = replaceLineContaining(readme, '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H202研究', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H203研究2015年劇場10周年、42nd《唇にBe My Baby》、晨間劇接觸、票務變更及43rd回聲，並修正高橋みなみ畢業原定日與後來改期的證據層次。新增20來源／18主張／17群體事件／97筆具名成員候選，新增0個已核人年；累積1121來源、1113主張、925群體事件、3478成員候選與912個已核人年（分母unknown）；History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（不代表runtime或遊戲實玩）。詳見[H203研究稿](docs/research/akb-2015-theater-anniversary-and-42nd-single-h203.md)、[H202研究稿](docs/research/akb-2015-41st-halloween-night-community-campaign-h202.md)及[當前交接](CODEX_HANDOFF.md)。', 'README index');
write('README.md', readme);

let inventory = read('SOURCE_INVENTORY.md');
inventory = replaceLineContaining(inventory, '此索引為R15累積來源及AKB48史實研究。最新資料：', '此索引為R15累積來源及AKB48史實研究。最新資料：1121來源、1113主張、925團體事件、3478成員事件候選；49列cohort索引、912個已核人年，完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H203涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續、國立競技場公演／DVD後看、「心のプラカード」媒體／投稿鏈、じゃんけん大会／個人出道延後回響，以及38th《希望的リフレイン》、39th《Green Flash》、40th《僕たちは戦わない》、41st《ハロウィン・ナイト》、42nd《唇にBe My Baby》與43rd《君はメロディー》之活動／作品／媒體路徑。來源不足時共享團體題材或保留缺口。History matrix 204列（16局部／187缺口／1參考／0完整；計數欄203），研究validator 203/203 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。', 'SOURCE_INVENTORY summary');
const h203Inventory = `### 2015年劇場10周年、42nd《唇にBe My Baby》與高橋みなみ畢業日期改期（H203；S1102–S1121／C1096–C1113）\n\n- [ORICON 2014-12-08](https://www.oricon.co.jp/news/2045607/full/)記錄高橋みなみ以2015-12-08劇場10周年為畢業目標；[日刊スポーツ 2015-11-23](https://www.nikkansports.com/entertainment/akb48/news/1570226.html)刊出當時原定2016-03-28的劇場畢業公演及3月26–27演唱會。AKB48官方Blog於[2016-01-01](https://ameblo.jp/akihabara48/entry-12112162649.html)改期到生日4月8日；[3月24日官方票務公告](https://www.akb48.co.jp/news/detailpage/3840211)與[官方演出商品資料](https://www.akb48.co.jp/news/detailpage/5819131)分別支持最終排期與實際演出。媒體當時提及「實質活動到年末」只作來源歸因，不用它刪除同篇文章列出的2016年3月行程。\n- 42nd《唇にBe My Baby》涵蓋札幌標題揭曉、照片會造型規則更改與退款索引、Type A–D曲目、12月8日店着估算、12月9日正式發售、首週、年榜、第三週累積百萬、RIAJ認證及43rd／《君はメロディー》回聲。店着、ORICON週榜估值、年榜、第三週累計與RIAJ認證分開；S1105／S1106官方直連目前404、ORICON首週文直連timeout，保留來源可及性限制。\n- H203新增20來源／18主張／17團體事件／97筆成員題材候選（不是97位不同成員），新增0已核人年。Coverage為912已核人年、完整分母unknown；matrix行runtime gap、研究validator 203/203 PASS。所有玩家遭遇、工作假期、購買、收看、投票、到場與感受均未接runtime，research-only。詳見[H203研究稿](docs/research/akb-2015-theater-anniversary-and-42nd-single-h203.md)。\n\n`;
if (inventory.includes('(H203；S1102–S1121')) fail('SOURCE_INVENTORY H203 subsection already exists; stop before duplicate insertion.');
inventory = replaceRequired(inventory, '### 2015年41st《ハロウィン・ナイト》：工作人員、地方改編與秋季活動（H202；S1083–S1101／C1083–C1095）', `${h203Inventory}### 2015年41st《ハロウィン・ナイト》：工作人員、地方改編與秋季活動（H202；S1083–S1101／C1083–C1095）`, 'SOURCE_INVENTORY H203 insertion');
write('SOURCE_INVENTORY.md', inventory);

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
const latestText = 'H203 researches the 2015 theater tenth anniversary, the 42nd「唇にBe My Baby」and related 43rd release, the asadora theme route, photo-session rule change, and Takahashi Minami graduation schedule. The 2015-11-23 2016-03-28 date was the original plan; an official 2016-01-01 notice changed it to 2016-04-08, which official notice and event archive confirm. It adds 20 sources, 18 claims, 17 group events, and 97 named member-work candidates; no new verified member-year or runtime behavior is claimed.';
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gap: matrix.counts.gap,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  latest_batch: latestText,
});
summary.latest_research_batch = {
  id: 'H203', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 20, claims_added: 18, group_events_added: 17, group_events_updated: 0,
  member_event_rows_added: 97, existing_member_rows_updated: 2, duplicate_draft_rows_removed: 0,
  member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2015-theater-anniversary-and-42nd-single-h203.md',
};
summary.latest_research_batch_note = latestText;
summary.history_matrix_checks = matrix.counts.checks;
summary.early_group_event_research_rows = events.length;
summary.early_member_event_candidates = memberEvents.length;
summary.latest_batch_sources_added = 20;
summary.latest_batch_claims_added = 18;
summary.latest_batch_group_events_added = 17;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 97;
summary.latest_batch_new_member_years = 0;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = 'Research-data provenance, coverage matrix and frozen v0.11 integrity only; not runtime or game-play verification.';
write(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);

const applyPath = 'output/r15-h203-apply-summary.json';
const applySummary = JSON.parse(read(applyPath));
applySummary.final_totals = {
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
  verified_member_years_before_rebuild: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gap: matrix.counts.gap,
};
applySummary.validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
write(applyPath, `${JSON.stringify(applySummary, null, 2)}\n`);

console.log(JSON.stringify({ batch: 'H203', files: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json','output/r15-h203-apply-summary.json'], totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, verified_member_years: coverage.counts.known_verified_member_year_records, denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, validation: { passed: validation.passed, failed: validation.failed }, next_task: 'H204 2016-03-26/27 Yokohama graduation events' }, null, 2));

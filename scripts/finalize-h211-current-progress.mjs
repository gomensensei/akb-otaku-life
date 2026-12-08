import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
function replaceOnce(text, before, after, file) {
  const n = text.split(before).length - 1;
  if (n !== 1) throw new Error(`${file}: expected one match, found ${n}`);
  return text.replace(before, after);
}
function replaceIfNeeded(text, before, after, file) {
  return text.includes(after) ? text : replaceOnce(text, before, after, file);
}

let progress = read('PROGRESS.md');
progress = replaceIfNeeded(progress,
  '- R15累積pack：1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。1–7期／歷代神8覆蓋目標仍為非強制研究參考，不報虛構完成率。',
  '- R15累積pack：1187來源、1180主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。1–7期／歷代神8覆蓋目標仍為非強制研究參考，不報虛構完成率。', 'PROGRESS totals');
progress = replaceIfNeeded(progress,
  '- History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H210均為research-only。',
  '- History matrix 212列（16局部／195缺口／1參考／0完整；計數欄211），研究validator 211/211 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H211均為research-only。', 'PROGRESS matrix');
progress = replaceIfNeeded(progress,
  '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（420個canonical身份、944個已核人年、16個來源發現候選）、node scripts/validate-r15-research.mjs（210/210 PASS）。H210已套用：9來源／7主張／2新群體事件／3事件補證／20筆成員候選，新增14個日期限定人年；矩陣／summary／交接同步。不可重跑apply腳本。只改研究資料與QA，沒有runtime改動；未跑build、game、browser或runtime測試。',
  '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（420個canonical身份、944個已核人年、16個來源發現候選；431達非強制參考線／513低於參考線）、node scripts/validate-r15-research.mjs（211/211 PASS）。H211沿用13個既有來源及43筆候選，新增C1180一項現場免費抽選規則主張、1個矩陣列；0新來源／團體事件／成員候選／人年。矩陣／summary／交接已同步。只改研究資料、QA與文件，沒有runtime改動；未跑build、game、browser或runtime測試。', 'PROGRESS execution');
progress = replaceIfNeeded(progress,
  '- [ ] 下一步：H211：延伸查核2022年17期生從初次公開到劇場初日的時間差、延期公告及公開活動。先用官方名單、節目／活動預告和完場材料拆出「公布、預定、改期、實際發生、後來回看」；只在來源能支持具名成員和日期時新增個人題材，否則共享17期或團體事件。讓在學、家庭安排、交通、工作與延後關注形成不同選擇，不把延期寫成玩家的必經危機；維持research-only。',
  '- [ ] 下一步：H212：接續17期成員在2023年前後的公開社群帳號、個人／期別活動與現場或配信工作，按公告、已舉行、後來回看分層，避免把同期名單當作完整出演。依玩家入坑年份、地域、興趣、學業／工作與預算建立可分流接觸點；沒有個人來源便沿用團體題材或保留缺口，不硬湊，維持research-only。', 'PROGRESS next task');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = replaceIfNeeded(tasks,
  '- [x] 最新總數：1187來源、1179主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H210新增9來源／7主張／2團體事件／3個既有事件補證／20筆成員候選，新增14個日期限定人年。',
  '- [x] 最新總數：1187來源、1180主張、973團體事件、3651成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H211新增C1180一項現場票務主張及1個research-only矩陣列；其餘來源／事件／候選／人年增量為0。', 'TASKS totals');
tasks = replaceIfNeeded(tasks,
  '- [x] History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。',
  '- [x] History matrix 212列（16局部／195缺口／1參考／0完整；計數欄211），研究validator 211/211 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。', 'TASKS matrix');
tasks = replaceIfNeeded(tasks,
  '- [x] 覆蓋：926個已核人年中，427達所屬非強制研究參考線、499低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。',
  '- [x] 覆蓋：944個已核人年中，431達所屬非強制研究參考線、513低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。', 'TASKS coverage');
write('TASKS.md', tasks);

const currentMatrixOld = '- History matrix 211列（16局部／194缺口／1參考／0完整；計數欄210），研究validator 210/210 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const currentMatrixNew = '- History matrix 212列（16局部／195缺口／1參考／0完整；計數欄211），研究validator 211/211 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = read(file);
  text = replaceIfNeeded(text, '- Coverage：926個已核人年中，427達所屬非強制研究參考線、499低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。', '- Coverage：944個已核人年中，431達所屬非強制研究參考線、513低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。', `${file} coverage`);
  text = replaceIfNeeded(text, currentMatrixOld, `${currentMatrixNew}H173–H211均為research-only.`, `${file} matrix`);
  text = replaceIfNeeded(text, 'H173–H210均為research-only.', 'H173–H211均為research-only.', `${file} current range`);
  const oldRun = '- 最近執行：H210資料套用（9來源／7主張／2新事件／3群體事件補證／20成員候選／14人年）、build-member-year-coverage（944個已核人年）、validate-r15-research（210/210 PASS）、summary及交接同步；未跑build、遊戲、browser或runtime測試。';
  const newRun = '- 最近執行：H211補核TGC官方現場規則（C1180）、整理17期生2022入口至劇場初日、矩陣與交接同步；build-member-year-coverage（944個已核人年；431／513參考線分布）、validate-r15-research（211/211 PASS）；未跑runtime build、遊戲、browser或存檔重播。';
  text = replaceIfNeeded(text, oldRun, newRun, `${file} latest run`);
  write(file, text);
}

let readme = read('README.md');
readme = replaceIfNeeded(readme,
  'H211整合2022年17期初公開至劇場初日來源及既有43筆候選，新增1個研究矩陣列、0筆來源／主張／成員或人年資料；研究驗收211/211 PASS；未接runtime／存檔。',
  'H211整合2022年17期初公開至劇場初日來源及既有43筆候選，新增C1180一項場地免費抽選主張與1個研究矩陣列；新來源／事件／成員候選／人年為0；研究驗收211/211 PASS；未接runtime／存檔。', 'README top');
write('README.md', readme);

console.log(JSON.stringify({ docs_updated: 5, member_years: 944, target_reference_distribution: [431, 513], matrix: { rows: 212, checks: 211, gap: 195 } }, null, 2));

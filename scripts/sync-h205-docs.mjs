import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const h205 = '- H205（2026-10-29）：追查2011年TPE48原定期程與2016年台北／馬尼拉／曼谷公告的時間差，並把各地招募、亮相及營運階段分開：BNK48招募、第一代亮相與正式推出分列；MNL48應用程式招募預告、ABS-CBN選拔及在地單曲分列；TPE48／Team TP保留營運更替、45名合格者／35名簽約者／12名正規成員三階段及2026改名生效日。新增20來源／19主張／19團體事件／2筆成員題材候選；阿部マリア、伊豆田莉奈各新增一個有來源的2017日期限定AKB活動切片，人年914→916，完整分母unknown。矩陣206列（16局部／189缺口／1參考／0完整；計數欄205），研究驗收205/205 PASS。玩家跨境接觸、票務、觀看及出席仍按地域與個人條件處理；本批research-only，runtime／存檔／replay及0.11凍結不變。詳見[H205研究稿](docs/research/akb-2016-overseas-sister-group-plans-h205.md)。';
const h206 = '- [ ] 下一步：H206：研究AKB48 Group Asia Festival Bangkok等跨國共演路徑，先核官方公告、各團出演名單、票務／配信及完場回顧，再設計日本與海外玩家因語言、交通、收入、時間及資訊來源不同而出現的接觸分支；預告不等於實際出演，公告不等於玩家看見或到場，離隊成員只作歷史回顧。全批保留來源層級並標示research-only。';

function edit(file, transform) {
  const path = resolve(root, file);
  const before = readFileSync(path, 'utf8');
  const after = transform(before);
  if (after !== before) writeFileSync(path, after, 'utf8');
}

function replaceFirstLine(text, prefix, replacement) {
  const lines = text.split(/(?<=\n)/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) {
    if (lines.some((line) => line.replace(/\r?\n$/, '') === replacement)) return text;
    throw new Error(`Missing line beginning: ${prefix}`);
  }
  lines[index] = replacement + (lines[index].endsWith('\n') ? '\n' : '');
  return lines.join('');
}

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  edit(file, (text) => {
    if (!text.includes('- H205（2026-10-29）')) {
      const marker = '- H204（2026-10-29）';
      const index = text.indexOf(marker);
      if (index < 0) throw new Error(`Missing H204 handoff marker in ${file}`);
      text = `${text.slice(0, index)}${h205}\n\n${text.slice(index)}`;
    }
    if (file === 'PROGRESS.md') {
      text = replaceFirstLine(text, '- R15累積pack：', '- R15累積pack：1152來源、1141主張、950團體事件、3487成員事件候選；49列cohort索引、916個已核人年，完整名冊與人年分母unknown。H205新增20來源／19主張／19團體事件／2筆成員候選；新增2個日期限定已核人年。');
      text = replaceFirstLine(text, '- History matrix 205列', '- History matrix 206列（16局部／189缺口／1參考／0完整；計數欄205），研究validator 205/205 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H205均為research-only。');
      text = replaceFirstLine(text, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（916個已核人年）、node scripts/validate-r15-research.mjs（205/205 PASS）。H205資料套用及record-link finalizer已執行，不要重跑；文件同步與summary整理可由node scripts/sync-h205-docs.mjs及node scripts/update-h205-r15-summary.mjs重做；只改研究資料，沒有runtime改動。');
      text = replaceFirstLine(text, '- 研究資料驗收 **202/202 PASS**', '- 研究資料驗收 **205/205 PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
      text = replaceFirstLine(text, '- [ ] 下一步：H205：', h206);
    } else if (file === 'TASKS.md') {
      text = replaceFirstLine(text, '- [x] 最新總數：', '- [x] 最新總數：1152來源、1141主張、950團體事件、3487成員事件候選；49列cohort索引、916個已核人年，完整名冊與人年分母unknown。H205新增20來源／19主張／19團體事件／2筆成員候選及2個日期限定人年。');
      text = replaceFirstLine(text, '- [x] History matrix 205列', '- [x] History matrix 206列（16局部／189缺口／1參考／0完整；計數欄205），研究validator 205/205 PASS（只驗研究資料引用、矩陣與0.11凍結；不代表runtime或遊戲實玩）。');
      text = replaceFirstLine(text, '- [x] 覆蓋：912個已核人年中', '- [x] 覆蓋：916個已核人年中，423達所屬非強制研究參考線、493低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。');
      text = replaceFirstLine(text, '- [ ] 下一步：H205：', h206);
    } else {
      text = replaceFirstLine(text, '- Coverage：912個已核人年中', '- Coverage：916個已核人年中，423達所屬非強制研究參考線、493低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。');
      text = replaceFirstLine(text, '- History matrix 205列', '- History matrix 206列（16局部／189缺口／1參考／0完整；計數欄205），研究validator 205/205 PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。H173–H205均為research-only。');
      text = replaceFirstLine(text, '- 最近執行：H205資料套用與連結排序、build-member-year-coverage（916個已核人年）、validate-r15-research（205/205 PASS）及交接同步；未跑build、遊戲、browser或runtime測試。', '- 最近執行：H205資料套用與連結排序、build-member-year-coverage（916個已核人年）、validate-r15-research（205/205 PASS）、交接同步及summary整理；未跑build、遊戲、browser或runtime測試。');
      text = replaceFirstLine(text, 'H205：追查2016-03-26單獨公演同期報道', 'H206：研究AKB48 Group Asia Festival Bangkok等跨國共演路徑，先核官方公告、各團出演名單、票務／配信及完場回顧，再設計日本與海外玩家因語言、交通、收入、時間及資訊來源不同而出現的接觸分支；預告不等於實際出演，公告不等於玩家看見或到場，離隊成員只作歷史回顧。全批保留來源層級並標示research-only。');
    }
    return text;
  });
}

edit('README.md', (text) => {
  text = replaceFirstLine(text, '> 研究狀態：', '> 研究狀態：R15累積1152來源、1141主張、950團體事件、3487成員事件候選；49列cohort索引、916個已核人年，完整名冊與人年分母unknown。H205新增20來源／19主張／19團體事件／2筆成員題材候選，新增2個日期限定人年；研究驗收205/205 PASS；未接runtime／存檔。');
  return replaceFirstLine(text, '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H204', '研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H205研究2011–2026-01-21海外姊妹團公告、招募與落地時間線，分開BNK48、MNL48及TPE48／Team TP各自的階段，並只為阿部マリア、伊豆田莉奈增加日期限定AKB活動切片。新增20來源／19主張／19團體事件／2筆成員候選，新增2個已核人年；累積1152來源、1141主張、950團體事件、3487成員候選與916個已核人年（分母unknown）；History matrix 206列（16局部／189缺口／1參考／0完整；計數欄205），研究validator 205/205 PASS（不代表runtime或遊戲實玩）。全部research-only，未改runtime／存檔／replay；詳見[H205研究稿](docs/research/akb-2016-overseas-sister-group-plans-h205.md)、[H204研究稿](docs/research/akb-2016-yokohama-stadium-three-concerts-h204.md)及[當前交接](CODEX_HANDOFF.md)。');
});

edit('SOURCE_INVENTORY.md', (text) => text.replace('研究validator待本批複驗（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）', '研究validator 205/205 PASS（只覆蓋研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）'));

console.log('Synchronized H205 summary into PROGRESS.md, TASKS.md, CODEX_HANDOFF.md, DEBUG_HANDOFF.md, README.md and SOURCE_INVENTORY.md.');

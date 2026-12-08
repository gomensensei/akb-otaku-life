import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const changes = [
  {
    path: 'docs/research/akb-2005-2008-timeline.md',
    before: '因此2007達到三題研究目標。其餘七個年度雖已核在籍，現有候選不足，維持`below_minimum_no_forced_followup`。',
    after: '目前可核三題，恰與非強制3題參考線相同。其餘七個年度雖已核在籍，目前題材數較少，標記`below_minimum_no_forced_followup`只表示不自動補查；這不代表事件不存在。',
  },
  {
    path: 'docs/research/akb-2005-2008-timeline.md',
    before: '2017卒業公演只有一題，其他小嶋年度仍待補。',
    after: '2017卒業公演有一題。其他年度的題材數仍可隨來源核實更新，不因低於參考線建立待找清單。',
  },
  {
    path: 'docs/research/akb-2007-beijing-first-overseas-live.md',
    before: '研究矩陣其他成員／年度的狀態維持未研究或待補來源，不代表他們沒有其他公開事件。',
    after: '研究矩陣其他成員／年度保留「未研究」或來源不足狀態；這些只是知識界線，不代表該人必須再查，也不代表他們沒有其他公開事件。',
  },
  {
    path: 'docs/research/akb-2007-akb48-plus10-and-2017-memory.md',
    before: '2007首播的單集出鏡名單仍待查，不以Team B整體名義灌入個人年度覆蓋。',
    after: '未取得2007首播的可讀具名名單，因此不把Team B成員整體灌入個人年度覆蓋；只有日後出現可靠具名來源才另外記錄，這不是逐人成員待找任務。',
  },
  {
    path: 'docs/research/akb-2007-team-b-second-stage.md',
    before: '3期生、浦野一美、平嶋夏海、渡邊志穂的其他2007公開題材仍待查；不能以同一公演拆出的曲目湊數。',
    after: '目前可核的Team B團體公演topic已共享給有具名參與證據者；未收錄的個人題材保持空白，無須逐人補找，也不把同一公演曲目拆題。',
  },
  {
    path: 'docs/research/akb-2006-first-singles-theater-and-members.md',
    before: '兩件事分開保存；成員名單、分組是否按原計劃完整實施及玩家到場仍待查。',
    after: '兩件事分開保存；完整成員名單與分組實施情形未核，故維持群體事件，不設逐人成員搜尋任務。',
  },
  {
    path: 'docs/research/akb-2006-first-singles-theater-and-members.md',
    before: '群體事件，候補生個人資料列為待查。',
    after: '群體事件；原年表沒有列出候補生姓名，不建立個人列或補查清單。',
  },
  {
    path: 'docs/research/akb-2010-election-one-minute-statements.md',
    before: '仍待查：完整發言者名單及每段影片；DMM頁實際上載時間、收費／註冊、地域／裝置條件、歷史保存時長；官方逐項投票規則及海外粉絲當時可用渠道。',
    after: '尚未核實的邊界：完整發言者名單及每段影片不列為逐人成員補查任務；若要設計DMM收看選項，仍需另核實頁面上載時間、收費／註冊、地域／裝置條件、保存時長、官方投票規則與海外可用渠道。',
  },
  {
    path: 'docs/research/akb-2009-paris-japan-expo.md',
    before: '票價、RSVP容量／成功率、場地入場權、巴黎完整演出名單、各國媒體覆蓋及2007海外事件核對均待查。',
    after: '票價、RSVP容量／成功率、場地入場權、各國媒體覆蓋及2007海外事件核對仍未取得足夠來源；不要求追齊巴黎完整出演名單，玩家事件只用已有來源具名者。',
  },
];

for (const change of changes) {
  const file = resolve(root, change.path);
  const text = readFileSync(file, 'utf8');
  if (!text.includes(change.before)) {
    if (text.includes(change.after)) continue;
    throw new Error(`Expected phrase missing in ${change.path}`);
  }
  writeFileSync(file, text.replace(change.before, change.after), 'utf8');
  console.log(`updated ${change.path}`);
}

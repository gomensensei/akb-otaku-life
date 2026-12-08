import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const history = readJson('config/qa/history-interaction-matrix.json');

const before = { sources: 1209, claims: 1200, events: 982, rows: 218, checks: 217, gaps: 201 };
const count = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  rows: history.rows.length,
  checks: history.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: history.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(count) !== JSON.stringify(before)) throw new Error(`Unexpected H218 base state: ${JSON.stringify(count)}`);
const ids = ['AKB15-S1210', 'AKB15-C1201', 'AKB15-C1202', 'AKB15-C1203', 'akb-2006-first-theater-meeting-work-access', 'H218'];
if ([...sources, ...claims, ...events, ...history.rows].some((row) => ids.includes(row.id))) throw new Error('An H218 ID already exists; inspect before applying.');

const recovery = 'output/recovery/pre-h218-2026-10-29';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery directory already exists: ${recovery}`);
const backupFiles = [
  `${dataDir}/sources.json`, `${dataDir}/claims.json`, `${dataDir}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'SOURCE_INVENTORY.md', 'output/r15-summary.json',
];
for (const path of backupFiles) {
  const target = resolve(root, recovery, path);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, path), target);
}

const chronology = sources.find((row) => row.id === 'AKB15-S01');
if (!chronology) throw new Error('Official chronology source AKB15-S01 is missing.');
chronology.retrieved_at = '2026-10-29';
chronology.observed_via = 'AKB48公式Chronicleを2026-10-29に直接取得・閲覧。2006年4月25日の項目に「第1回AKB劇場MTG」を記載する。年表の原公開日は不明であり、会議の告知方法、参加者数や名簿は示されない。過去の一部年表項目については別途アーカイブ／同期資料との照合が必要。';
chronology.claims ??= [];
if (!chronology.claims.includes('AKB15-C1201')) chronology.claims.push('AKB15-C1201');

const newSource = {
  id: 'AKB15-S1210',
  title: 'AKB48 Official Blog：劇場ミーティング議事録と入場・観劇上の意見',
  url: 'https://ameblo.jp/akihabara48/entry-10011859641.html',
  published_at: '2006-04-27T18:29:48.000+09:00',
  publication_date_status: 'Original official blog HTML metadata gives 2006-04-27 18:29:48 JST.',
  retrieved_at: '2026-10-29',
  source_level: 'A_contemporaneous_official_blog_meeting_minutes',
  observed_via: 'Direct official AKB48 blog minutes. They report member/fan discussion on ticket stubs required for admission lottery, the 18:30 delay that excluded some after-work arrivals from that lottery, café monitor use only when cancellation-wait admissions still left people outside, long wait for lottery entry, requests for distant-fan advance booking, and safety/access concerns. Operator responses include plans to consider changes, not proof that proposals were adopted. The minutes explicitly say attendees’ opinions were reference rather than consensus and that another meeting was intended for people unable to attend.',
  content_sensitivity: 'public_group_fan_meeting_and_venue_access; no attendee roster or individual testimony attributed',
  claims: ['AKB15-C1202', 'AKB15-C1203'],
};

const newClaims = [
  {
    id: 'AKB15-C1201',
    claim: 'AKB48現行公式Chronicleは2006-04-25に「第1回AKB劇場MTG」を記録する。年表は開催日を示すが、出席者数、参加者名簿、事前告知方法は示していない。',
    source_ids: ['AKB15-S01'],
    event_date: '2006-04-25',
    known_since: null,
    date_precision: 'Current retrospective official chronology gives the meeting date; its original publication date and contemporary announcement are unknown.',
    verification_status: 'verified_direct_current_official_retrospective_entry; attendee_count_roster_and_announcement_unknown',
    scope: 'Do not infer that any named member or player attended, that the meeting was open to all fans, or that every reader could know of it on that date.',
  },
  {
    id: 'AKB15-C1202',
    claim: 'AKB48 Official Blog的2006-04-27會議紀錄描述：劇場入場抽選須持當日票券半券；即使購買多張票，沒有半券亦不能抽選，不能藉多買取得優勢。紀錄指出18:30後才到、未能取得半券的下班者會被排除於該次抽選入場之外。咖啡店只有在候補取消後仍有人未能入場時才直播演出；遠方觀眾要求前日預約等方案仍是待研究意見，並非已確認服務。',
    source_ids: ['AKB15-S1210'],
    event_date: '2006-04-27',
    known_since: '2006-04-27',
    date_precision: 'Published meeting minutes; the page metadata gives the exact publication timestamp. It reports the preceding meeting without independently dating it.',
    verification_status: 'verified_contemporaneous_official_minutes_describe_18_30_lottery_cutoff_and_conditional_cafe_monitor; remote_reservation_is_proposal_only',
    scope: 'Do not infer a successful admission rate, that late arrivals were barred from all possible entry, that café viewing was generally available, or that an advance-reservation route was implemented.',
  },
  {
    id: 'AKB15-C1203',
    claim: '同一份官方會議紀錄把部分意見稱為參考而非全體粉絲共識，並說會安排下一次會議給未能參與者；參與者不會因此取得其他粉絲不能知道的新資訊。紀錄對改善措施使用「検討」等表述，不能視為已實施結果。',
    source_ids: ['AKB15-S1210'],
    event_date: '2006-04-27',
    known_since: '2006-04-27',
    date_precision: 'Statement appears in official minutes published on 2006-04-27; the meeting date itself is separately sourced to the official chronology.',
    verification_status: 'verified_contemporaneous_official_minutes_qualify_representativeness_and_future_meeting_as_intent',
    scope: 'Do not turn selected meeting participants into a representative fan sample or treat suggested ticketing changes as completed policy.',
  },
];

const newEvent = {
  id: 'akb-2006-first-theater-meeting-work-access',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-04-25',
  known_since: '2006-04-27',
  kind: 'first_theater_fan_meeting_and_access_discussion',
  source_ids: ['AKB15-S01', 'AKB15-S1210'],
  claim_ids: ['AKB15-C1201', 'AKB15-C1202', 'AKB15-C1203'],
  verification_status: 'Official retrospective chronology dates the first theater meeting to 2006-04-25; contemporaneous official minutes were published 2006-04-27. The official post gives no attendee count or roster and explicitly limits the representativeness of opinions.',
  actual_attendance: 'Attendee identities and count are unknown in the direct official minutes; do not import a later secondary estimate as an exact roster.',
  playability: 'research_only; a character can only encounter the minutes through a sourced information route after 2006-04-27; attending the meeting itself requires a sourced invitation/eligibility rule, which is not established here.',
  scope_note: 'Model the 18:30 arrival lottery cutoff as a reported barrier to lottery entry, not as a universal ban on all entry. Café monitor viewing was conditional on unadmitted cancellation-wait guests. Distant-fan advance booking was a proposal under consideration, not a confirmed service. No odds, admission result, member response, fan consensus or implemented policy are established.',
};

const matrixRow = {
  id: 'H218',
  subject: '2006年第一次劇場會議：18:30入場抽選、下班者、遠方觀眾與咖啡店候補觀演',
  year_range: '2006',
  claim_ids: ['AKB15-C1201', 'AKB15-C1202', 'AKB15-C1203'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'Directly reread the current official chronology for the 2006-04-25 first theater meeting and its official minutes published 2006-04-27. The minutes document an 18:30 admission-lottery barrier for some after-work arrivals, conditional café monitor viewing, proposals for distant fans, and explicit limits on representativeness. They do not establish attendees, acceptance odds, policy implementation, or player exposure.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve the official chronology event date separately from the dated 2006-04-27 minutes and player knowledge date. Treat 18:30 as the minutes’ stated cutoff for receipt of a half-ticket and lottery eligibility; do not claim late arrivals were barred from every remaining entry route. Café monitor access only followed a failed cancellation-wait admission path. Advance booking for distant fans was a request under consideration, not an available service. Meeting views were explicitly not consensus and attendees did not receive exclusive information. Do not invent the attendee count/name list, player invitation, odds, member remarks, or adopted fixes. Player paths can weigh leaving work early against income/time, arrive too late for that lottery, skip, choose a different date, or learn from the dated minutes later; these are design inferences and remain research-only. No runtime, save, replay or frozen v0.11 change.',
  evidence: [
    `${dataDir}/sources.json#AKB15-S01`,
    `${dataDir}/sources.json#AKB15-S1210`,
    `${dataDir}/claims.json#AKB15-C1201`,
    `${dataDir}/claims.json#AKB15-C1202`,
    `${dataDir}/claims.json#AKB15-C1203`,
    `${dataDir}/events.json#akb-2006-first-theater-meeting-work-access`,
    'docs/research/akb-2006-first-theater-meeting-work-access-h218.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one source, three claims and one group event; adds no member event or member-year. The source documents a historical work-time barrier but does not establish admission odds, attendee roster or whether proposed changes occurred. Research-only.',
};

sources.push(newSource);
claims.push(...newClaims);
events.push(newEvent);
history.rows.push(matrixRow);
history.date = '2026-10-29';
history.counts.rows = history.rows.length;
history.counts.checks = history.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
history.counts.fully_verified_contracts = history.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
history.counts.partial_mechanism = history.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
history.counts.gap = history.rows.filter((row) => row.runtime_status === 'gap').length;
history.counts.reference_study_only = history.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = `# H218｜第一次劇場會議：下班時間如何決定能否進入抽選

**查核日：2026-10-29｜歷史資料截止：2026-10-23｜狀態：research-only**

本批把2006年的劇場會議紀錄當作「工作與現場規則互相卡住」的真實制度材料。官方年表把第一次 AKB 劇場 MTG 列於4月25日；AKB官方Blog兩天後刊出議事錄，記下18:30入場抽選的時間門檻、咖啡店直播的條件，以及遠方觀眾提出的預約需求。它沒有公開出席名單，亦明言會議意見不代表所有粉絲。現有材料足以設計有條件的生活選項，未足以還原玩家可以如何申請參會或成功入場。

## 確認到的事件與知道時間

| 日期 | 直接來源支持 | 仍未知 |
|---|---|---|
| 2006-04-25 | AKB官方現行Chronicle把「第1回AKB劇場MTG」列在當日。 | 年表原始刊登日期、活動預告方式、參加資格、出席者姓名與人數。此為現行回顧年表，不能當作2006-04-25當日玩家必然看過的新聞。 |
| 2006-04-27 18:29 JST | AKB官方Blog刊出《議事錄》。內容稱購票與入場抽選使用半券；18:30後才到、未能拿到半券的人不能進入該輪抽選。工作者是原文明確提到的例子。 | 不能由此推算抽選中選率、剩餘票處理、所有遲到者最終能否進場，或哪個玩家確實看過文章。 |
| 同一份議事錄 | 咖啡店監看只在取消候補後仍有人未能入場時播放。遠方粉絲提出前一天預約等意見；運營表示會研究。作者說參會意見只作參考、並非全體共識，另打算安排未能出席者參加的會議。 | 咖啡店容量／費用／任何人的實際入場結果，以及前日預約是否曾經實施，都沒有在本文證實。與會人數及會議代表性未知。 |

## 可延伸的粉絲人生，而不是固定職業劇本

### 下班時間剛好跨過18:30

角色在6點前後仍有工作，面前出現的是時間取捨：提早請假或提早收工，保留在期限前抵達並參加抽選的可能；照常做完一更，可能趕到劇場卻失去該輪抽選資格；也可以不趕，保住收入與休息，改日再試。原文沒有提供抽選機率或工作請假成本，所以遊戲不能把早到寫成必然入場，亦不能假設所有遲到者都被拒絕任何入場方式。

### 住得遠，想預先安排一趟秋葉原行程

與會者提出前日預約，希望遠方居住者也有公平機會。會議紀錄只支持「提出意見／營運表示考慮」，不支持前一天已能訂位。角色可以因此先查詢、等待另一個日期、改聽已能接觸的音樂，或者放棄這次行程；交通費、住宿、假期與家人安排由角色的生活狀態決定，不替這個來源補上標準答案。

### 抽不到劇場票，是否可到咖啡店看？

當時紀錄的條件比「劇場滿了就看直播」窄：只有取消候補後仍有人無法入場，咖啡店螢幕才播放公演。沒有資料顯示一般人可自由使用該路徑、是否另收費或有多少位置。玩家可以查問、等候、返家或擇日再試；不能把咖啡店直播寫成保證備援。

### 會議不是粉絲民意調查

會議紀錄明確說與會意見不等同全體粉絲共識，也不會讓參加者獨佔新消息，並提出讓未能參加者另有表達機會。故事可讓不同粉絲對同一措施有不同意見，也可讓角色不參加會議、只在後來讀到摘要。不得把少數現場發言寫成全飯圈的態度。

## 遊戲設計轉譯與邊界

- 歷史層：保留4月25日會議、4月27日公開議事錄與來源日期，不把玩家出席當成預設。
- 玩家層：將排班／下班、交通、照顧責任、可用現金及疲勞作成選項條件；這些是設計推論，不是會議出席者統計。
- 結果層：18:30前抵達只取得抽選資格，不保證中選；遲到只確認失去該輪抽選資格，其他售票或入場未知；咖啡店監看與遠方預約均保留來源列明的條件。
- 成員層：材料沒有列出成員或具體成員行為，故本批新增成員事件為0；不安排真實成員對玩家講話或回覆。
- 實作層：一個新團體事件候選、一筆來源、三項主張。沒有改runtime、存檔、replay或0.11凍結；本批遭遇未實玩、未接入遊戲。

## 驗收與來源

新來源 S1210、主張 C1201–C1203、群體事件 akb-2006-first-theater-meeting-work-access、驗收列 H218。新增成員事件0、人年0；成員人年母數仍unknown。下一步可查2006年劇場制度實際如何回應這些意見，若無公告則保留「結果未查明」，不以議事錄的提案補成實施政策。

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：2006-04-25首次劇場MTG；現行回顧年表，原始刊登日期unknown。
- [AKB48 Official Blog：議事錄](https://ameblo.jp/akihabara48/entry-10011859641.html)：2006-04-27 18:29 JST；直接記錄18:30抽選門檻、候補咖啡店監看條件、遠方預約提議及非代表性聲明。
`;

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', history);
writeFileSync(resolve(root, 'docs/research/akb-2006-first-theater-meeting-work-access-h218.md'), report, 'utf8');
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, matrixRows: history.rows.length, checks: history.counts.checks, gaps: history.counts.gap, backup: recovery }, null, 2));

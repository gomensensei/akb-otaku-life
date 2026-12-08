import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const source = {
  id: 'AKB15-S403',
  title: 'AKB48官方：17th單曲選拔總選舉「政見放送」開始公告',
  url: 'https://www.akb48.co.jp/news/detailpage/5692',
  published_at: '2010-04-12',
  publication_date_status: 'Official news page is dated 2010-04-12; no publication time is displayed.',
  retrieved_at: '2026-10-26',
  source_level: 'A_official_contemporaneous_campaign_announcement',
  observed_via: 'Opened the official notice. It says the announcement about starting election campaign statements had just been made from that day’s research-student performance. It describes each member’s self-appeal as one minute and says the broadcast statements would be viewable from noon the next day through the DMM.com election special site. This is the announced schedule, not proof of later archive persistence, universal regional/device access, a paid account requirement, an exhaustive participant list, or any player’s viewing.',
  content_sensitivity: 'public_campaign_format_and_access_notice; no member statement quoted',
  claims: ['AKB15-C385'],
};

const claim = {
  id: 'AKB15-C385',
  claim: 'AKB48官方2010-04-12公告稱，17th單曲選拔總選舉的「政見放送」開始，公告是在當日研究生公演的語境下發布；各成員以一分鐘作自我宣傳，公告安排已播出的政見放送翌日中午起可在DMM.com總選舉特設網站觀看。這只證實公告中的形式與預定觀看時段，不列出完整參與者，不證明其後內容持續存檔、全地域／裝置均可觀看、需要或不需要付費帳戶，也不推定玩家實際觀看。',
  source_ids: ['AKB15-S403'],
  event_date: '2010-04-12',
  known_since: '2010-04-12',
  date_precision: 'Official notice date is 2010-04-12; next-day viewing is announced for 2010-04-13 from 12:00, with no timezone stated on the page.',
  verification_status: 'verified_official_contemporaneous_notice_of_one_minute_campaign_format_and_planned_dmm_window',
  scope: 'One campaign-format/access announcement. The official page does not enumerate named speakers, access terms, geographic availability, later archive persistence, voter eligibility or player exposure. Keep this distinct from voting, election results and the later single release.',
};

const event = {
  id: 'akb-2010-17th-election-one-minute-statement-announcement',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2010-04-12',
  known_since: '2010-04-12',
  kind: 'official_one_minute_election_campaign_statement_format_announcement',
  source_ids: ['AKB15-S403'],
  claim_ids: ['AKB15-C385'],
  verification_status: 'verified_official_notice; schedule is announced rather than independently verified later availability',
  actual_attendance: 'not_applicable_to_player; no audience, video viewer, candidate list, or ballot participation is individually identified',
  playability: 'research_only; a character may learn of the format, reserve a free minute if a locally reachable official page is available, defer around school/work/family, miss it, or hear about the election later. No access, named candidate, ballot, purchase, or vote is assumed.',
  scope_note: 'Official announcement dated 2010-04-12: one-minute member self-appeals; DMM.com election special-site viewing announced from 12:00 the following day. No named statement archive or regional/device/account terms are established here. This is separate from voting rights, the 2010 result, and the 2010-05-26 release of「ポニーテールとシュシュ」.',
};

const sourcePath = `${base}/sources.json`;
const claimPath = `${base}/claims.json`;
const eventPath = `${base}/events.json`;
write(sourcePath, upsert(read(sourcePath), [source]));
write(claimPath, upsert(read(claimPath), [claim]));
write(eventPath, upsert(read(eventPath), [event]));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const row = {
  id: 'H53',
  subject: '2010選拔總選舉「政見放送」一分鐘自我宣傳與翌日DMM觀看公告',
  year_range: '2010',
  claim_ids: ['AKB15-C385'],
  research_status: 'Official contemporaneous notice specifies a one-minute self-appeal format and announces next-day-noon viewing through the DMM election special site; it does not identify speakers, account/access terms, regional availability, or actual subsequent viewing.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '只保存官方2010-04-12公告所述「各成員一分鐘自我宣傳」及翌日12:00起經DMM總選舉特設頁觀看的預定安排；沒有完整具名參與者、付費條件、海外／裝置可用性或後續存檔證據，不把一分鐘發言改寫成虛構成員對玩家說話。玩家故事可按當時媒體可及性和工作、課業、家庭時段分成即時觀看（若確可進入）、稍後接觸（若有可用來源）、錯過、略過或只在結果後得知；不因此自動投票、購買CD或承諾單推。選舉投票規則與6月結果屬其他證據節點。本內容research-only，runtime未接入。',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, 'docs/research/akb-2010-election-one-minute-statements.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Format and announced schedule are official; availability and named candidate clips remain unknown.',
};
const index = matrix.rows.findIndex((item) => item.id === 'H53');
if (index >= 0) matrix.rows[index] = row;
else matrix.rows.push(row);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((item) => item.runtime_status === 'reference_study_only' || item.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

const report = `# 2010 選拔總選舉「政見放送」一分鐘自我宣傳（H53）

**狀態：來源研究與原創遭遇草稿／尚未接入玩法。** 本節只根據當時官方公告確認宣傳形式和預定觀看時段，不把資料庫節點等同所有地區玩家實際看得到。

## 有來源支持的事件

- AKB48官方新聞於 **2010-04-12** 公告「17thシングル選抜総選挙」的「政見放送」開始。公告說消息剛在當日研究生公演的語境中宣布，各成員用 **一分鐘**作自我宣傳。[官方公告](https://www.akb48.co.jp/news/detailpage/5692)
- 同一公告安排已播出的政見放送從翌日中午起在 DMM.com 總選舉特設網站觀看。公告沒有列出完整發言者姓名、特設頁帳戶／收費條件、地域與裝置支援，也不能證明影片後來留存多久或每一名成員的影片都實際上載。
- 這種「一分鐘先自我介紹」可成為認識候選者的入口，但不是完整候選名冊、投票指南、投票券規則或結果。單曲發售與選舉票權需依另外來源分開處理，不以本頁補完。

## 原創玩家遭遇（research-only）

2010年4月，你在一則官方消息裡讀到總選舉的宣傳方式變成每人一分鐘。你可能已經有長期支持的成員，也可能只是最近才因歌曲或朋友聊天認識AKB；短短一分鐘的公開發言，足以讓你想多了解一個名字，卻不必立即決定要不要投票。

- **午休剛好有一分鐘。** 如果你所在地當時能打開官方特設頁，可以看一段已上架的自我宣傳；只把看過的名字放進待觀察欄，先不改首推，也不購買任何東西。
- **你要上課、輪班或照顧家人。** 先記下「明天中午可能有內容」，到時若抽不出時間就略過；後續是否仍能觀看要有另行證據，遊戲不能保證影片永久留存。
- **你剛入坑。** 一分鐘可以是起點，但片中究竟有誰、說了甚麼，必須有個別影片或逐字來源才可寫入。若資料缺漏，故事只記「你看到宣傳形式，尚未認識參選者」。
- **你的網路或所在地無法確認DMM頁面可用。** 不虛構海外鏡像、朋友傳片或字幕渠道；可以不看、稍後從已查明的新聞了解總選，也可以完全不參與。
- **你已有喜歡的人。** 可以先看她的公開發言，也可以只看其他名字；不把支持度、排名或成員對玩家的私人好感當成觀看結果。

這些是按生活條件發生的原創可能性，並非官方要求玩家觀看的流程，也不表示2010年的粉絲都有相同網路、時間或接觸機會。

## 可留下的記憶

- 看過的人可記得「第一次因一分鐘的公開宣傳而記住某個名字」；如沒有具名影片證據，只保留玩家自創的感受，不替真實成員造句。
- 忙碌而錯過者可在6月選舉結果或後來報道出現時留下「我當時只見到宣傳公告」的回想，不補成看過當日影片。
- 若玩家只關心公演或歌曲，也可略過而不失去之後認識任何成員的資格。

## 驗收與缺口

- 新增 S403／C385／一筆團體事件；沒有具名候選人事件，因此不增加任何成員的人年題材數。
- H53 已加至 history interaction matrix，狀態為 gap、未接runtime；未改成員選擇器、存檔格式或任何舊版本內容。
- 仍待查：完整發言者名單及每段影片；DMM頁實際上載時間、收費／註冊、地域／裝置條件、歷史保存時長；官方逐項投票規則及海外粉絲當時可用渠道。
- 本研究沒有跑遊戲測試、build、browser或舊存檔replay。
`;
writeFileSync(resolve(root, 'docs/research/akb-2010-election-one-minute-statements.md'), report, 'utf8');

console.log(JSON.stringify({source_id: source.id, claim_id: claim.id, event_id: event.id, matrix_row: row.id, report: 'docs/research/akb-2010-election-one-minute-statements.md', runtime: 'unchanged'}, null, 2));

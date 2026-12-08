import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const matrix = read(matrixPath);
if (claims.some((row) => row.id === 'AKB15-C1180')) throw new Error('C1180 already exists; refusing duplicate claim');
const source = sources.find((row) => row.id === 'AKB15-S189');
const event = events.find((row) => row.id === 'akb-2022-17th-tgc-teen-fukuoka');
const h211 = matrix.rows.find((row) => row.id === 'H211');
if (!source || !event || !h211) throw new Error('Expected H211/TGC source rows are missing');

const claim = {
  id: 'AKB15-C1180',
  claim: 'TGC teen 2022 Fukuoka官方現場票頁列明免費入場，但須於2022年4月7日至17日透過官方LINE及LivePocket事前申請並抽選；申請資格為2022年4月2日時12至19歲女性，每人最多申請2張，入場需本人與年齡核驗。這些條件只適用於現場參加，不代表玩家申請、中選、出席，也不證明各直播平台在各地可用。',
  source_ids: ['AKB15-S189'],
  event_date: '2022-05-08',
  known_since: null,
  date_precision: 'official page displays the dated application window and event-day identity/age check; original publication time of these ticket terms is unknown, and the page dates the 17期 special-live announcement May 5, after the application window',
  verification_status: 'verified_official_venue_ticket_rules; no player application or attendance inferred',
  scope: 'free entry still required prior lottery application; age/gender/identity eligibility, city and travel bound only the physical venue route; remote stream routes are separate and availability is unknown',
};
claims.push(claim);
source.claims = [...new Set([...source.claims, claim.id])];
source.retrieved_at = '2026-10-29';
source.observed_via = `${source.observed_via} Rechecked 2026-10-29: the official page specifies free entry, prior lottery application through official LINE/LivePocket, the application window, maximum two entries, and photo-ID age check.`;
event.claim_ids = [...new Set([...event.claim_ids, claim.id])];
event.playability = 'research_only; venue entry is free but requires advance lottery application, age/gender/ID eligibility, regional travel and separate stream access';
event.scope_note = `${event.scope_note} Official venue tickets were free but required prior lottery application via official LINE/LivePocket; the dated application window, two-ticket cap and event-day identity/age check are venue-only rules. No player application, winning, attendance or regional stream access is known.`;
if (!h211.claim_ids.includes(claim.id)) h211.claim_ids.push(claim.id);
const tgcEvidence = `data/research/2026-10-25-akb-milestones/claims.json#${claim.id}`;
if (!h211.evidence.includes(tgcEvidence)) h211.evidence.push(tgcEvidence);
write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
write(matrixPath, matrix);

const reportPath = resolve(root, 'docs/research/akb-2022-17th-generation-entry-to-theater-debut-h211.md');
let report = readFileSync(reportPath, 'utf8');
report = report.replace(
  '官方活動頁列出預定直播平台。現場資格是以4月2日年齡計的12–19歲女性，這只限制該現場入場路徑；直播的跨地可用性未知。',
  '官方活動頁列出預定直播平台；現場免費，但須於4月7日至17日透過官方LINE／LivePocket事前申請並抽選，資格為4月2日時12–19歲女性、每人最多申請2張，入場核驗本人及年齡。這只限制實體路徑；直播的跨地可用性未知。',
);
report = report.replace(
  '符合資格的12–19歲女性玩家可以申請免費現場抽選，但需要按期完成官方LINE／LivePocket登記、通過本人及年齡核驗並安排前往福岡；免費不等於保證入場。不符合資格或身處遠方的玩家仍可選擇看新聞、其他官方內容或稍後認識，遠端平台可用性不作保證。',
  '符合資格的12–19歲女性若已因其他TGC出演內容在4月17日前完成申請，才可能在中選後到場；官方頁把17期生特別演出列為5月5日公布，已晚於申請截止，因此不能寫成玩家得知AKB出演後再趕去申請。現場仍須抽選、本人及年齡核驗並安排前往福岡。不符合資格或身處遠方的玩家仍可看新聞、其他官方內容或稍後認識，遠端平台可用性不作保證。',
);
report = report.replace(
  '本批新增1個 History matrix 研究列，引用既有 C188–C199、S188–S200 與事件／候選記錄；**新來源0、新主張0、新團體事件0、新成員候選0、新已核人年0**。',
  '本批新增1個 History matrix 研究列，沿用 S188–S200、C188–C199 及事件／候選記錄，並於本次重讀官方 TGC 場地頁後新增 C1180 一項現場票務主張；**新來源0、新團體事件0、新成員候選0、新已核人年0**。',
);
report = report.replace(
  '[TGC teen 2022 Fukuoka 官方活動頁](https://tgc.girlswalker.com/teen/2022/fukuoka/)',
  '[TGC teen 2022 Fukuoka 官方活動頁](https://tgc.girlswalker.com/teen/2022/fukuoka/)（場地免費抽選、申請期、年齡／性別條件、每人最多兩張及本人核驗；C1180）',
);
writeFileSync(reportPath, report, 'utf8');
console.log(JSON.stringify({ added_claim: claim.id, total_claims: claims.length, matrix_row_claims: h211.claim_ids.length, sources: sources.length, group_events: events.length }, null, 2));

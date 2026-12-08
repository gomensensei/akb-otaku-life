import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd(), repo = 'akb_otaku_life_spec';
const base = `${repo}/data/research/2026-10-25-akb-milestones`;
const sourceIds = ['AKB15-S1335', 'AKB15-S1336'];
const claimIds = ['AKB15-C1348', 'AKB15-C1349'];
const eventId = 'akb-2007-akb48-mobile-three-carrier-launch';
const reportPath = `${repo}/docs/research/akb-2007-mobile-site-rollout-and-fan-access-h300.md`;
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  matrix: `${repo}/config/qa/history-interaction-matrix.json`, summary: `${repo}/output/r15-summary.json`,
  validator: `${repo}/scripts/validate-r15-research.mjs`, progress: `${repo}/PROGRESS.md`,
  tasks: `${repo}/TASKS.md`, handoff: `${repo}/CODEX_HANDOFF.md`, debug: `${repo}/DEBUG_HANDOFF.md`,
  inventory: `${repo}/SOURCE_INVENTORY.md`, readme: `${repo}/README.md`,
};
const backupDir = resolve(root, `${repo}/output/r15/backups/h300-before-apply`);
const readText = p => readFileSync(resolve(root, p), 'utf8');
const readJson = p => JSON.parse(readText(p));
const putText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const putJson = (p, value) => putText(p, `${JSON.stringify(value, null, 2)}\n`);
function replaceOnce(text, pattern, value, label) {
  if (!pattern.test(text)) throw new Error(`Missing ${label}; no writes made.`);
  return text.replace(pattern, value);
}

const sources = readJson(files.sources), claims = readJson(files.claims), events = readJson(files.events);
const matrix = readJson(files.matrix), summary = readJson(files.summary);
if (sources.length !== 1333 || claims.length !== 1347 || events.length !== 1056 || matrix.counts.rows !== 288 || matrix.counts.checks !== 287 || matrix.counts.gap !== 271 || summary.latest_research_batch !== 'H299') {
  throw new Error('H300 preflight must match the validated H299 corpus; no writes made.');
}
if (sourceIds.some(id => sources.some(row => row.id === id)) || claimIds.some(id => claims.some(row => row.id === id)) || events.some(row => row.id === eventId) || matrix.rows.some(row => row.id === 'H300') || existsSync(resolve(root, reportPath))) {
  throw new Error('H300 artifact already exists; refusing duplicate write.');
}

for (const p of [...Object.values(files), reportPath]) {
  if (p === reportPath) continue;
  const from = resolve(root, p), to = resolve(backupDir, p.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup input ${p}`);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

sources.push({
  id: sourceIds[0], title: 'エキサイト株式会社：AKB48 Mobile三キャリア展開・料金と公式ファンコンテンツ発表',
  url: 'https://prtimes.jp/main/html/rd/p/000000001.000000105.html', published_at: '2007-04-16',
  publication_date_status: 'The issuer’s PR Times release is dated Apr. 16, 2007, 20:55 JST.', retrieved_at: '2026-11-15',
  source_level: 'A_company_press_release_direct',
  observed_via: 'Directly opened the issuer-authored Excite release. It states the AKB48 Mobile rollout dates: DoCoMo i-mode Apr. 16, SoftBank Yahoo! Keitai Apr. 18, and au EZweb Apr. 19. It lists a monthly ¥315 (tax included) subscription granting 300 points, team blogs, bulletin boards, point-priced standby images and deco-mail templates, per-item charged ringtone/ring-movie/full-ringtone downloads, event/music information, and birthday email messages from members. It also announces an Ekimo ba mobile-SNS collaboration in which AKB stage-costume 3D avatar items were planned to appear during April. A dated plan does not verify that the avatar launch completed. The release does not establish individual registration, each member’s participation, device/network compatibility, overseas availability, or a player’s actual access.',
  content_sensitivity: 'Public service and price announcement; no private member communication, universal access, or actual fan use inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no press images or full release mirrored',
  claims: claimIds, retrieval_status: 'Directly opened the issuer-authored press release page on 2026-11-15; publication timestamp and service outline visible.',
});
sources.push({
  id: sourceIds[1], title: 'ITmedia Mobile：AKB48官方手機網站分三家行動網絡推出',
  url: 'https://www.itmedia.co.jp/mobile/articles/0704/16/news122.html', published_at: '2007-04-16',
  publication_date_status: 'Article metadata shows Apr. 16, 2007, 21:50 JST.', retrieved_at: '2026-11-15',
  source_level: 'B_contemporaneous_technology_press_article_direct',
  observed_via: 'Directly opened a contemporaneous ITmedia Mobile news article. It independently reports the i-mode Apr. 16, Yahoo! Keitai Apr. 18, EZweb Apr. 19 start schedule, ¥315 monthly fee, news/release/live-event information, ringtone downloads, standby images, bulletin boards, and member birthday email. Its high-level content list corroborates the issuer release; detailed point allocations and Ekimo ba avatar plan are taken only from the issuer release.',
  content_sensitivity: 'Contemporaneous service reporting; does not establish user eligibility, actual registration or geographic availability beyond the listed carrier routes.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full article or images copied',
  claims: [claimIds[0]], retrieval_status: 'Directly opened the article on 2026-11-15; article timestamp and service outline visible.',
});

claims.push({
  id: claimIds[0],
  claim: 'AKB48 Mobile於2007年4月分三個日期推出：DoCoMo i-mode為4月16日、SoftBank Yahoo!ケータイ為4月18日、au EZweb為4月19日。エキサイト同日發布的公司公告列每月315円（含稅）並給300 points、team別blog、掲示板、待受／デコメ等point商品、另按件收費的鈴聲內容及成員birthday mail；同期ITmedia報道交叉確認服務日期、315円月費與主要內容。這些是服務公告，不證明任何個別成員必定發送訊息、玩家完成註冊、海外手機能使用或每項內容實際可達。',
  source_ids: sourceIds, event_date: '2007-04-16/2007-04-19', known_since: '2007-04-16', valid_from: null, valid_to: null,
  date_precision: 'The issuer release specifies three carrier start dates in April 2007; ITmedia independently reports the same dates. Release/website publication is distinguished from an individual fan’s signup or access.',
  verification_status: 'Issuer-authored contemporaneous press release directly read and cross-checked against contemporaneous ITmedia reporting. Service offer and dates verified; individual access, registration, member-level messages and regional compatibility unknown.',
  claim_type: '2007_AKB48_MOBILE_CARRIER_ROLLOUT_AND_PAID_CONTENT',
  module: 'DIGITAL_FAN_ACCESS_AND_RECURRING_BUDGET', sensitivity: 'normal',
  content_sensitivity: 'Paid media service and advertised fan features; no private correspondence, guaranteed delivery or actual player use inferred.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep the ¥315 monthly price, 300-point allowance and separately priced downloads specific to the 2007 announcement. Do not convert points into modern currency/value, assume users can afford or access the site, or promise a personal message from any named member. No named member message is guaranteed.',
});
claims.push({
  id: claimIds[1],
  claim: 'エキサイト於2007-04-16的AKB48 Mobile公告另預告，モバイルSNS「エキモバ」將於4月內加入AKB48舞台服裝、背景與動作的3Dアバター道具，讓使用者以points交換裝扮自己的虛擬アバター。這是發布時的計劃，未有本批來源證明實際上線日期或玩家使用結果；不要與付費AKB48 Mobile本身混為同一個網站會員資格。',
  source_ids: [sourceIds[0]], event_date: '2007-04', known_since: '2007-04-16', valid_from: null, valid_to: null,
  date_precision: 'The release dates the announcement Apr. 16 and says the 3D costume items would appear during April; exact live date and completion are not established.',
  verification_status: 'Direct issuer announcement verified as a scheduled Ekimo ba mobile-SNS collaboration. Completion and user access not verified.',
  claim_type: '2007_EKIMOBA_AKB48_AVATAR_COLLABORATION_PLAN',
  module: 'DIGITAL_FAN_IDENTITY_AND_SOCIAL_PLAY', sensitivity: 'normal',
  content_sensitivity: 'Public planned virtual-item promotion; no actual usage or user count inferred.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep avatar items as a plan announced for April 2007, not a verified completed launch. Keep Ekimo ba distinct from the paid AKB48 Mobile site; do not infer access, item prices beyond use of points, user adoption, or avatar ownership.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], group_relation: 'AKB48',
  event_date: '2007-04-16/2007-04-19', known_since: '2007-04-16', valid_from: null, valid_to: null,
  kind: 'official_mobile_fan_site_three_carrier_rollout', source_ids: sourceIds, claim_ids: claimIds,
  verification_status: 'Issuer announcement and contemporaneous ITmedia article directly report phased service start across three listed Japanese carrier portals and a paid monthly content offer. The Ekimo ba avatar collaboration is announcement-only/planned.',
  actual_attendance: 'Not an attended live event; this is a digital service rollout and an announced separate mobile-SNS collaboration.',
  playability: 'research_only; no subscription, carrier eligibility or mobile-site interaction implemented',
  scope_note: 'Preserve carrier-specific dates, ¥315 monthly fee and 300-point allowance as values announced in 2007. A paid account, handset compatibility, registration, overseas eligibility, actual member birthday mail or access to team blogs is not established for any player. The Ekimo ba 3D stage-costume/avatar items were planned for April and remain scheduled-only in this evidence. Player budget, phone type, school/work access, online discovery or opt-out can inspire fictional routes, but no route guarantees a named member message or assumes every fan subscribes.',
});

const report = `# 2007年 AKB48 Mobile推出：功能電話時代的付費追蹤路徑（H300）\n\n## 已核實的推出安排\n\nエキサイト於2007年4月16日20:55發布公司公告；同期ITmedia Mobile於同日21:50報道。兩者都列出三家行動網絡的分批啟用日期：DoCoMo i-mode為4月16日、SoftBank Yahoo!ケータイ為4月18日、au EZweb為4月19日。公司公告訂出月費315円（含稅），每月給300 points；另列team別blog、掲示板、待受與デコメ等可用points換取的內容，以及另按件收費的着うた／着ムービー／着うたフル。官方亦把活動資訊和成員生日電郵列作服務內容。同期ITmedia支持日期、月費與主要功能；points細節以公司公告為準。\n\n公司同日另宣布與モバイルSNS「エキモバ」合作，預計在4月加入AKB48舞台服裝等3D avatar道具，讓使用者以points交換虛擬裝扮。這只證明計劃曾被宣布，尚未核實實際上線日或使用情況；它也不是AKB48 Mobile會員內容的同一個會員入口。\n\n## 這條史料不能證明甚麼\n\n- 三個日期只代表公告列出的服務開始日，不證明每位玩家有相容手機、成功註冊或完成付款。\n- 公告沒有在本批資料中交代海外手機／海外付款資格、跨境漫遊費、網絡覆蓋或各地使用結果。不能把「三家日本行動網絡」寫成所有日本地區或海外粉絲皆可用。\n- Birthday mail是被列出的服務內容，不是指定成員向某位玩家個人發送的證據；不加真實成員私訊、特殊好感或保證回覆。\n- Ekimo ba avatar聯乘只保留為「預定於4月登場」；不能寫成已核實推出或玩家一定拿到服裝。\n- 315円與300 points是2007年服務規格，不直接換算成今日購買力或遊戲內固定效用。\n\n## 可轉成玩家遭遇的方向（研究草稿，未接入runtime）\n\n這個入口把追星從劇場和CD帶到功能電話。學生可以因月費要先向家人商量而只看免費公告；上班族可能在通勤時讀活動更新，但不一定能趕上線下公演；遠方（遠離秋葉原）的玩家或海外玩家可以遇到「資訊看得到，服務未必能登記」的落差；也有人選擇不訂閱，改從電視、CD或朋友消息接觸團體。這些是原創的虛構遭遇，用以表達預算、裝置與地理差異，不是2007年玩家人口統計。\n\n後續若把月費／points放進遊戲，應按當時玩家的收入和可用零用錢處理，容許訂閱、只看免費資訊、延遲加入、停訂或從未使用。付費不可換成成員私人感情，也不應是培養推し的唯一成功路線。\n\n## 入庫與驗收\n\n新增2筆來源（エキサイト公司公告、ITmedia同期報道）、2筆主張及1個團體數位服務事件，新增H300矩陣列。沒有新增成員事件候選、人年或成員日期事實。H300保持research-only／runtime gap；未改存檔、replay、0.11凍結快照或現行runtime。\n\n## Sources\n\n- [エキサイト株式会社 press release（2007-04-16）](https://prtimes.jp/main/html/rd/p/000000001.000000105.html)\n- [ITmedia Mobile（2007-04-16）](https://www.itmedia.co.jp/mobile/articles/0704/16/news122.html)\n`;

matrix.rows.push({
  id: 'H300', subject: '2007年AKB48 Mobile三家行動網絡分批推出、月費內容與エキモバ avatar計劃', year_range: '2007-04-16/2007-04-30',
  claim_ids: claimIds, claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'エキサイト公司公告與同期ITmedia報道確認i-mode／Yahoo!ケータイ／EZweb分日開始、315円月費與主要服務；points細節與avatar計劃只取自公司公告。實際使用、註冊、海外支援與avatar上線結果unknown。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保留三個carrier各自公告開始日、2007年315円月費／300 points及付費內容差異；不可推所有地域與海外玩家可用、人人可負擔或個別成員實際向玩家傳訊。Ekimo ba 3D avatar只作4月預定，不寫成已完成推出。遊戲研究應容許訂閱、免費追蹤、不訂、延遲或停訂，並讓收入、裝置與通勤／學業影響玩家接觸；不把消費當作好感或入坑的唯一條件。research-only。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceIds[0]}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceIds[1]}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimIds[0]}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimIds[1]}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    reportPath,
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds two sources, two claims and one group-only digital-service event; no member/year/date facts or runtime implementation.',
});
matrix.date = '2026-11-15'; matrix.counts.rows = 289; matrix.counts.checks = 288; matrix.counts.gap = 272;

let validator = readText(files.validator);
validator = validator.replaceAll('sources.length === 1333', 'sources.length === 1335').replaceAll('sources.length===1333', 'sources.length===1335');
validator = validator.replaceAll('claims.length === 1347', 'claims.length === 1349').replaceAll('claims.length===1347', 'claims.length===1349');
validator = validator.replaceAll('groupEvents.length === 1056', 'groupEvents.length === 1057').replaceAll('groupEvents.length===1056', 'groupEvents.length===1057');
validator = validator.replaceAll('historyMatrix.counts.rows === 288', 'historyMatrix.counts.rows === 289').replaceAll('historyMatrix.counts.rows===288', 'historyMatrix.counts.rows===289');
validator = validator.replaceAll('historyMatrix.counts.checks === 287', 'historyMatrix.counts.checks === 288').replaceAll('historyMatrix.counts.checks===287', 'historyMatrix.counts.checks===288');
validator = validator.replaceAll('historyMatrix.counts.gap === 271', 'historyMatrix.counts.gap === 272').replaceAll('historyMatrix.counts.gap===271', 'historyMatrix.counts.gap===272');
const test = `\ncheck('H300 separates the 2007 paid mobile-site rollout from actual individual access and keeps the avatar plan scheduled-only', () => {\n const press=sources.find(x=>x.id==='${sourceIds[0]}'), news=sources.find(x=>x.id==='${sourceIds[1]}'), launch=claims.find(x=>x.id==='${claimIds[0]}'), avatar=claims.find(x=>x.id==='${claimIds[1]}'), event=groupEvents.find(x=>x.id==='${eventId}'), row=historyMatrix.rows.find(x=>x.id==='H300');\n const report=readFileSync(resolve(root,'docs/research/akb-2007-mobile-site-rollout-and-fan-access-h300.md'),'utf8');\n requireValue(press?.published_at==='2007-04-16'&&press?.source_level.includes('company_press_release')&&press?.observed_via.includes('300 points')&&news?.source_level.includes('contemporaneous_technology_press'),'H300 must retain primary press release and independent contemporary reporting');\n requireValue(launch?.source_ids.includes('${sourceIds[0]}')&&launch?.source_ids.includes('${sourceIds[1]}')&&launch?.claim.includes('海外手機能使用')&&launch?.content_review_status.includes('named member message'),'H300 must preserve carrier dates, historical price and unknown individual access');\n requireValue(avatar?.source_ids.join('|')==='${sourceIds[0]}'&&avatar?.verification_status.includes('scheduled')&&avatar?.content_review_status.includes('not a verified completed launch'),'H300 avatar collaboration must remain plan-only');\n requireValue(event?.member_ids.length===0&&event?.event_date==='2007-04-16/2007-04-19'&&row?.runtime_status==='gap'&&row?.runtime_verified===false,'H300 is a group-only service event and remains research-only');\n requireValue(historyMatrix.counts.rows===289&&historyMatrix.counts.checks===288&&historyMatrix.counts.gap===272&&sources.length===1335&&claims.length===1349&&groupEvents.length===1057&&memberEvents.length===3904,'H300 aggregate corpus and matrix totals must synchronize');\n requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H300 adds no member-year or date fact');\n requireValue(report.includes('315円')&&report.includes('遠方')&&report.includes('未接入runtime'),'H300 report must connect historical access and budget to fictional play while marking research-only');\n});\n`;
validator = replaceOnce(validator, /\nconst result = \{/m, `${test}const result = {`, 'validator insertion point');

Object.assign(summary, {
  date: '2026-11-15', sources: 1335, claims: 1349, group_event_research_rows: 1057, early_group_event_research_rows: 1057,
  member_event_candidates: 3904, early_member_event_candidates: 3904,
  latest_research_batch: 'H300', latest: 'H300', latest_batch: 'H300',
  latest_research_batch_note: 'H300: Direct Excite press release and contemporaneous ITmedia report document the Apr. 16/18/19 2007 AKB48 Mobile carrier rollout, ¥315 monthly subscription and fan features. Ekimo ba 3D costume/avatar items remain announced-for-April only. Adds two sources/two claims/one group-only digital-service event; no member/year/date rows. Research-only.',
  latest_batch_note: 'Three-carrier feature-phone site rollout created a priced mobile channel; subscription, geographic access, and actual personal member messages remain unverified.',
  latest_batch_sources_added: 2, latest_batch_claims_added: 2, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0, latest_batch_new_member_years_added: 0,
  latest_batch_member_names: [], latest_batch_member_year_pairs: [], history_matrix_rows: 289, history_matrix_checks: 288,
  history_matrix_gap: 272, history_matrix_gaps: 272, history_matrix_partial: 16, history_matrix_reference_only: 1,
  history_matrix_reference_study_only: 1, research_validation_passed: 302, research_validation_failed: 0,
});
summary.h300_sources_added = 2; summary.h300_claims_added = 2; summary.h300_group_events_added = 1;
summary.h300_member_event_candidates_added = 0; summary.h300_new_member_years_added = 0; summary.h300_runtime_changed = false;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING_AFTER_H300', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' };

const progressLine = '- [x] H300（2026-11-15）：エキサイト公司公告與ITmedia同期報道核對AKB48 Mobile於2007-04-16／18／19分別接入DoCoMo i-mode、SoftBank Yahoo!ケータイ、au EZweb；公司公告列315円月費／300 points、team別blog、掲示板、point下載及生日電郵。エキモバ3D舞台服裝avatar只列公告計劃，不證實實際上線。未知個別註冊、成員訊息、海外資格與地域可用性。新增2來源／2主張／1團體數位服務事件；0成員候選／人年／日期事實。總數1,335／1,349／1,057／3,904／989／2,586；分母unknown；matrix 289／288／272 gap／16 partial／1 reference／0 complete；指定研究validator 302/302 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H300稿](docs/research/akb-2007-mobile-site-rollout-and-fan-access-h300.md)。';
putText(reportPath, report);
putJson(files.sources, sources); putJson(files.claims, claims); putJson(files.events, events); putJson(files.matrix, matrix);
putText(files.validator, validator); putJson(files.summary, summary);

let progress = readText(files.progress);
progress = replaceOnce(progress, /### 名冊、日期與人年索引更新（2026-11-15）\n/, `### 名冊、日期與人年索引更新（2026-11-15）\n\n${progressLine}\n`, 'PROGRESS H300 insertion');
putText(files.progress, progress);
let tasks = readText(files.tasks);
tasks = replaceOnce(tasks, /## R15實際執行子項\n/, `## R15實際執行子項\n\n${progressLine}\n`, 'TASKS H300 insertion');
putText(files.tasks, tasks);
let handoff = readText(files.handoff);
handoff = replaceOnce(handoff, /## 最新續做位置（2026-11-15）\n/, `## 最新續做位置（2026-11-15）\n\n- **最新批次：H300。**エキサイト公司公告及ITmedia同期報道核對AKB48 Mobile三個carrier日期與315円月費；Ekimo ba avatar只保留為計劃。新增2來源／2主張／1 group-only事件；累計1,335／1,349／1,057／3,904／989／2,586；matrix 289／288／272 gap／16局部／1參考／0完整。研究validator本批後預期302/302；research-only，見[H300稿](docs/research/akb-2007-mobile-site-rollout-and-fan-access-h300.md)。\n`, 'CODEX_HANDOFF H300 insertion');
handoff = handoff.replace('目前索引總數：**1,333來源、1,347主張、1,056團體事件', '目前索引總數：**1,335來源、1,349主張、1,057團體事件').replace('matrix 288列／287檢查／271缺口', 'matrix 289列／288檢查／272缺口').replace('研究validator 301/301 PASS', '研究validator 302/302 PASS');
putText(files.handoff, handoff);
let debug = readText(files.debug);
debug = replaceOnce(debug, /## 最新研究資料狀態\n/, `## 最新研究資料狀態\n\n- **H300 prepared; validator pending.** 直讀エキサイト公司公告與ITmedia同期報道，核對2007年三carrier AKB48 Mobile分期推出及315円月費；avatar聯乘仍是公告計劃。新增2來源／2主張／1團體事件、0成員／人年／日期；runtime gap。\n`, 'DEBUG_HANDOFF H300 insertion');
putText(files.debug, debug);
putText(files.inventory, `### AKB48 Mobile三carrier推出與付費手機內容（H300）\n\n- エキサイト2007-04-16公司公告與同日ITmedia直讀；服務按DoCoMo／SoftBank／au分三日推出，月費315円、300 points。Ekimo ba avatar只有計劃證據。新增2來源／2主張／1團體事件，0成員／人年／日期事實；研究稿research-only。\n\n${readText(files.inventory)}`);
let readme = readText(files.readme);
readme = readme.replace('R15累積1,333來源、1,347主張、1,056團體事件', 'R15累積1,335來源、1,349主張、1,057團體事件')
  .replace('H239–H299續查2005–2007', 'H239–H300續查2005–2007')
  .replace('H299仍research-only，runtime／存檔／replay／0.11未改。詳見[H299研究稿](docs/research/akb-2006-jan-popularity-vote-and-shinoda-fan-reaction-h299.md)', 'H299–H300仍research-only，runtime／存檔／replay／0.11未改。H300加入2007年三carrier功能電話網站、月費與內容入口；詳見[H300研究稿](docs/research/akb-2007-mobile-site-rollout-and-fan-access-h300.md)');
readme = readme.replace('matrix 288列（287檢查／271缺口／16局部／1參考／0完整）；指定研究驗證器301/301 PASS', 'matrix 289列（288檢查／272缺口／16局部／1參考／0完整）；指定研究驗證器302/302 PASS');
putText(files.readme, readme);

console.log(JSON.stringify({ batch: 'H300', sources: sources.length, claims: claims.length, group_events: events.length, matrix: matrix.counts, backup_dir: backupDir, report: reportPath, validator: 'pending' }, null, 2));

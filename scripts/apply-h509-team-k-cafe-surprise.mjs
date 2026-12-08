import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  summary: 'output/r15-summary.json',
};
const backupDir = 'output/r15/backups/H509-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const path of Object.values(files)) {
    const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const sources = json(files.sources);
const claims = json(files.claims);
const events = json(files.events);
const matrix = json(files.matrix);
const summary = json(files.summary);
let validator = read(files.validator);
must(summary.latest_research_batch === 'H508' && summary.h508_validated === true, 'H509 requires finalized H508.');
must(sources.length === 2070 && claims.length === 2183 && events.length === 1554 && matrix.counts.rows === 495 && matrix.counts.checks === 494 && matrix.counts.gap === 477, 'H509 corpus baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2073') && !claims.some((x) => ['AKB15-C2191', 'AKB15-C2192'].includes(x.id)) && !events.some((x) => x.id === 'akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss') && !matrix.rows.some((x) => x.id === 'H509'), 'H509 records already exist.');

const chronicle = sources.find((x) => x.id === 'AKB15-S308');
must(chronicle && chronicle.url.includes('chronicle/index.php?year=2006') && chronicle.claims.includes('AKB15-C294'), 'H509 official 2006 chronology source changed.');
chronicle.current_access_url = 'https://www.akb48.co.jp/about/chronicle/';
chronicle.retrieval_status = 'older 2006 year-specific route returned 503 on 2026-10-25; current official Chronicle root directly reopened on 2026-11-18; June 10 group-level Team K CAFE/SHOP surprise entry observed';
chronicle.retrieved_at = '2026-11-18';
chronicle.observed_via += ' Reopened the current official Chronicle root on 2026-11-18. Its June 2006 entry explicitly says some Team K members served as CAFE and SHOP staff on June 10 and surprised fans. This supports only a group-level event; the retrospective page does not name participants, give the event time or duration, attendance, or player knowledge route. The original year-specific route and its prior 503 record are preserved.';
chronicle.claims.push('AKB15-C2191');

const source = {
  id: 'AKB15-S2073',
  title: 'AKB48＠メモリスト：Team K公演前的劇場咖啡店與商品區突襲（2006年6月10日）',
  url: 'https://akb48.blog.fc2.com/blog-entry-156.html',
  archive_index_url: 'https://akb48.blog.fc2.com/blog-entry-12635.html',
  published_at: '2006-06-10T23:39:00+09:00',
  publication_date_status: 'The directly opened post displays 2006/06/10 23:39; its clock timezone is retained as displayed and not independently audited.',
  retrieval_status: 'direct full text opened 2026-11-18; firsthand report separates the author’s own missed notice from details heard later',
  retrieved_at: '2026-11-18',
  source_level: 'B_contemporaneous_fan_attendee_report_with_explicit_secondhand_event_details',
  observed_via: 'Directly opened the same-day fan diary. The author says they were at a nearby coffee shop, did not notice an email, and later learned of a pre-show café/shop surprise at about 17:50; they attended the Team K night performance and personally describe regretting that they missed the brief opportunity. The listed number of members, their locations, and the approximately 20 people in the café are explicitly presented as details heard afterward, not eyewitness counts. The article names individuals in its account, but this batch does not treat that secondhand list as an official or complete lineup and adds no member rows.',
  content_sensitivity: 'public_single_fan_route_and_fandom_memory; no fan identity retained',
  rights_status: 'Metadata and concise paraphrase only; no images or long passages copied.',
  claims: ['AKB15-C2192'],
};
sources.push(source);

claims.push({
  id: 'AKB15-C2191',
  claim: 'AKB48官方Chronicle把2006-06-10記為Team K部分成員到劇場CAFE與SHOP擔任工作人員並為粉絲帶來驚喜。該官方回顧只稱「部分成員」，沒有具名名單、時間、活動長度、參與人數或即時公告渠道。',
  source_ids: ['AKB15-S308'],
  event_date: '2006-06-10',
  known_since: null,
  date_precision: 'The current official retrospective chronology directly lists June 10, 2006; its publication date and original announcement timing are unknown.',
  verification_status: 'current_official_retrospective_chronicle_directly_reopened_2026-11-18; group-only event scope',
  scope: 'Preserve the official group-level wording. Do not infer a complete cast, individual member-year participation, the notice sender, event duration, customer count or a guaranteed fan interaction.',
  claim_type: 'OFFICIAL_TEAM_K_THEATER_CAFE_AND_SHOP_SURPRISE',
  module: 'FAN_ACCESS_AND_THEATER_CULTURE',
  sensitivity: 'public_group_event',
  content_sensitivity: 'public_group_event_history',
  rights_status: 'Concise paraphrase only; no official site text or media copied.',
});

claims.push({
  id: 'AKB15-C2192',
  claim: '一篇刊於2006-06-10晚間的第一人稱粉絲日記稱，作者當時在劇場附近的咖啡店，沒有留意到電郵，事後才知道公演前約17:50曾有Team K劇場咖啡店／商品區驚喜，並表達錯過後的失落。作者明言成員分工、約20名在場觀眾等活動細節是後來聽聞而非親眼所見；本主張只把其本人所在位置、未留意訊息與個人反應視為直接自述，不把轉述名單或人數升格為官方事實。',
  source_ids: ['AKB15-S2073', 'AKB15-S308'],
  event_date: '2006-06-10',
  known_since: '2006-06-10',
  date_precision: 'The diary displays 2006/06/10 23:39. It relays the reported surprise as around 17:50 but explicitly says the author learned those event details later.',
  verification_status: 'one_directly_opened_same_day_fan_account; author’s missed message and reaction are first-person; lineup, cafe count and event details are hearsay; official Chronicle independently confirms only the group event',
  scope: 'One fan route only. Sender/content of the email, exact cafe location, event duration, selected attendees, total attendance, member lineup and access outcome are not independently confirmed. Do not generalize the author’s regret or imply a member’s personal response.',
  claim_type: 'SINGLE_FAN_NEAR_MISS_AND_REPORTED_CAFE_SHOP_SURPRISE',
  module: 'FAN_INFORMATION_ACCESS_AND_MISSED_OPPORTUNITIES',
  sensitivity: 'public_single_person_experience_without_identity',
  content_sensitivity: 'public_fan_diary_paraphrase; no name or identifier retained',
  rights_status: 'Concise paraphrase only; no images or long passages copied.',
});

events.push({
  id: 'akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-06-10',
  known_since: '2006-06-10',
  kind: 'theater_cafe_shop_staff_surprise_and_single_fan_missed_notice',
  title: 'Team K劇場CAFE／SHOP驚喜：一位粉絲人在附近卻錯過通知',
  venue: 'AKB48劇場的CAFE與SHOP（劇場大樓內；更精確位置未記）',
  source_ids: ['AKB15-S308', 'AKB15-S2073'],
  claim_ids: ['AKB15-C2191', 'AKB15-C2192'],
  verification_status: 'official current retrospective directly confirms the June 10 group-level event; one same-day fan diary directly confirms the author’s own missed message and later regret, while its participant/time/crowd details are explicitly secondhand',
  actual_attendance: 'The official chronology says some Team K members worked at the CAFE/SHOP and surprised fans. One fan diary reports about 20 people at the café at that moment, but the writer says those event details were heard later. No official or audited crowd count, complete lineup or other fan attendance is known.',
  group_relation: 'The official chronology supplies a group-level Team K CAFE/SHOP surprise. One contemporaneous fan describes missing an email while at a nearby coffee shop and learning of the event afterward. The diary gives a reported time around 17:50 and an approximate café crowd, but explicitly distinguishes those details as hearsay.',
  fan_route: 'One writer’s direct account: they were near the theater, did not notice an email, and later regretted missing a brief surprise before the Team K night performance. The email sender, its delivery list and exact venue distance are unknown.',
  playability: 'research_only; a fictional player near the theater may notice a message, try to return to the CAFE/SHOP, remain at a nearby stop, or miss it and continue to the planned performance. Whether the CAFE/SHOP activity is still underway on return, whether the player can enter the area, and whether any member interaction occurs are unknown. A player who misses it can hear about it later without losing fan status. Do not import the diary’s secondhand member list as a verified cast or its roughly 20-person estimate as total attendance.',
  scope_note: 'Group-only historical event with one named but anonymized fan’s near-miss route. The direct personal facts are the author’s own location, missed message and reaction; the same-day diary’s reported 17:50 timing, member roles and café count remain attributed hearsay. No member/year rows, runtime trigger, access guarantee or individual member response is added.',
});

matrix.rows.push({
  id: 'H509',
  subject: 'Team K在劇場CAFE／SHOP驚喜與一位粉絲錯過電郵通知',
  year_range: '2006-06-10',
  claim_ids: ['AKB15-C2191', 'AKB15-C2192'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'reopened official retrospective plus one directly opened same-day fan diary; official event is group-only; one author’s near-miss is firsthand while the message timing, participant list and café count are secondhand',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Keep official Team K participation group-level. Attribute the author’s nearby location, missed email and regret to one fan only. Keep 17:50, the reported member roles and approximately 20 café visitors marked as secondhand, not as official timing, lineup or audited attendance. Do not infer sender, duration, eligibility, successful access or member response. Add no member/year/date-presence row; do not change runtime, save/replay or frozen v0.11.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S308',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2073',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2191',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2192',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss',
    'docs/research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md',
  ],
  note: 'Use as a situated missed-opportunity story, not as a universal fan experience. A later memory can remain humorous or bittersweet without making spending, proximity or member contact a success measure.',
});
matrix.date = '2026-11-18';
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const allowToken = "'H508']";
const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H508 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H508','H509']");
const h507Runtime = "(researchSummary.latest_research_batch==='H507'||researchSummary.latest_research_batch==='H508')&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h507_runtime_changed===false";
must(validator.includes(h507Runtime), 'H507 runtime allowlist insertion point changed unexpectedly.');
validator = validator.replace(h507Runtime, "(researchSummary.latest_research_batch==='H507'||researchSummary.latest_research_batch==='H508'||researchSummary.latest_research_batch==='H509')&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h507_runtime_changed===false");

const h509Acceptance = `check('H509 separates the official Team K CAFE/SHOP surprise from one fan’s missed email and secondhand event details',()=>{
 const official=sources.find(x=>x.id==='AKB15-S308'),s=sources.find(x=>x.id==='AKB15-S2073'),c1=claims.find(x=>x.id==='AKB15-C2191'),c2=claims.find(x=>x.id==='AKB15-C2192'),e=groupEvents.find(x=>x.id==='akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss'),r=historyMatrix.rows.find(x=>x.id==='H509'),report=readFileSync(resolve(root,'docs/research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md'),'utf8');
 requireValue(official?.current_access_url==='https://www.akb48.co.jp/about/chronicle/'&&official?.retrieval_status.includes('directly reopened on 2026-11-18')&&official?.claims.includes('AKB15-C2191'),'H509 must refresh the official chronology route without replacing the preserved year-specific access history.');
 requireValue(s?.source_level==='B_contemporaneous_fan_attendee_report_with_explicit_secondhand_event_details'&&s?.retrieval_status.includes('direct full text opened')&&s?.published_at==='2006-06-10T23:39:00+09:00'&&s?.url.includes('blog-entry-156.html'),'H509 must use the directly opened same-day fan report.');
 requireValue(c1?.source_ids.includes('AKB15-S308')&&c1?.event_date==='2006-06-10'&&c1?.claim.includes('沒有具名名單')&&c2?.source_ids.includes('AKB15-S2073')&&c2?.event_date==='2006-06-10'&&c2?.claim.includes('後來聽聞而非親眼所見'),'H509 must distinguish the official group event from the fan’s first-person and secondhand layers.');
 requireValue(e?.member_ids.length===0&&e?.member_names_ja.length===0&&e?.event_date==='2006-06-10'&&e?.playability.startsWith('research_only')&&e?.playability.includes('Whether the CAFE/SHOP activity is still underway')&&e?.actual_attendance.includes('heard later')&&r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&report.includes('不把轉述名單')&&report.includes('未接入runtime'),'H509 must not invent a cast, access result, universal crowd or playable mechanism.');
 requireValue(sources.length===2071&&claims.length===2185&&groupEvents.length===1555&&memberEvents.length===5403&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.source_member_event_candidate_rows===5403&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===496&&historyMatrix.counts.checks===495&&historyMatrix.counts.gap===478,'H509 adds one source, two claims, one group event and one gap with no member/year/date-presence additions.');
 requireValue(researchSummary.latest_research_batch==='H509'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h509_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H509 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
const h508Check = "check('H508 preserves the official non-graphic theater incident and distinct 300/275/240/250 ticket-policy values'";
const h508Start = validator.indexOf(h508Check);
must(h508Start >= 0 && !validator.includes("check('H509 "), 'H509 validator insertion point missing or already present.');
const h508Close = validator.indexOf('\n});', h508Start);
must(h508Close >= 0, 'Could not locate the end of the H508 validator check.');
validator = validator.slice(0, h508Close + 4) + '\n\n' + h509Acceptance + validator.slice(h508Close + 4);

summary.latest_research_batch = 'H509';
summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_runtime_changed = false;
summary.latest_batch_runtime_changed = false;
summary.h509_runtime_changed = false;
summary.latest_research_batch_note = 'H509 directly reopens the current official 2006 Chronicle route, which confirms only that some Team K members staffed the theater CAFE/SHOP and surprised fans on June 10. A same-day fan diary directly records one author nearby, missing an email and regretting the missed chance; the reported 17:50 time, participant roles and approx. 20-person café count are explicitly hearsay. Group-only, no member/year/date-presence changes; research-only.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 1, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = json('data/research/2026-10-25-member-chronology/member-year-coverage.json').counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap; summary.current_history_matrix = { ...matrix.counts };

const report = `# H509研究稿｜Team K劇場CAFE／SHOP驚喜與一位粉絲錯過通知\n\n## 官方團體事件\n\nAKB48官方Chronicle的2006年6月條目列出6月10日：Team K的部分成員到劇場CAFE與SHOP擔任工作人員，並為粉絲帶來驚喜。2026-11-18重新開啟現行官方年表頁後，直接確認此團體層級記錄。年表沒有列具名成員、開始／結束時間、名額、總人數、進場條件或當時通知渠道。舊的2006專頁路徑於2026-10-25曾回傳503；本次保留舊路徑記錄並補上現行官方年表路徑。\n\n## 同期粉絲的「差一步」日記\n\nAKB48＠メモリスト一篇2006-06-10 23:39刊出的第一人稱日記，作者說自己當時在劇場附近的喫茶店，沒有留意到一封電郵；事後才知道劇場公演前約17:50有CAFE／SHOP驚喜，並因錯過而感到失落。文章列出的參與者、咖啡店約20人及商品／軟雪糕位置等細節，是作者明言從別人處聽來的轉述，不是作者親眼見到；也不是官方完整名單或人流點算。電郵發件者、內容與收件範圍、活動長度、返到劇場後能否入內及其他觀眾經歷都不明。\n\n## 可轉成玩家遭遇的研究草案（research-only）\n\n- 玩家若住在秋葉原附近，正在等Team K夜公演，手機收到一則即時訊息時，可以嘗試走回劇場CAFE／SHOP；是否趕得上、可否進入或遇見成員皆未知。\n- 玩家也可能沒有看到訊息，照原定行程去看公演，後來才聽朋友提起；記憶可以是「只差一步」，毋須扣粉絲度或把錯過寫成失敗。\n- 身在遠方、尚未入坑、正返學／交班或當晚另有安排的人，可以完全沒有這則即時遭遇；多年後回看同期日記時才把它當作AKB劇場生活的一角。\n\n上述分支是虛構玩家路線，並非同日所有粉絲的共同經驗。日記有轉述成員姓名與工作分配，本批不把轉述名單升格為官方演出cast，也不新增個別成員年度topic；官方年表只確認「Team K部分成員」的群體活動。沒有命中機率、消費額、成員好感、抽選、事件持續時間或玩家實際入場資料。事件目前未接入runtime、存檔、replay或UI。\n\n## H509增量與驗收界線\n\n更新既有官方Chronicle來源的現行直讀路徑；新增1份同期粉絲日記、2項分層主張、1個group-only事件及1項矩陣缺口。新增0成員候選／身份／人年／日期presence。索引2071來源／2185主張／1555群體事件／5403成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣496列／495 checks／478 gaps。未改runtime或凍結v0.11。\n\n## 來源\n\n- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：2006年6月10日Team K部分成員到CAFE／SHOP工作並驚喜粉絲的團體回顧。\n- [AKB48＠メモリスト：Team K夜公演前的同日粉絲日記](https://akb48.blog.fc2.com/blog-entry-156.html)：作者本人錯過通知與個人反應屬第一人稱；成員分工及咖啡店人數是作者明言聽聞後的轉述。\n- [2006年6月文章索引](https://akb48.blog.fc2.com/blog-entry-12635.html)：定位同期日記標題與日期。`;
must(!existsSync(resolve(root, 'docs/research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md')), 'H509 report already exists.');
write('docs/research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md', report);

write(files.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(files.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(files.events, `${JSON.stringify(events, null, 2)}\n`);
write(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(files.validator, validator);
put(files.summary, summary);
console.log(JSON.stringify({ batch: 'H509', sources: sources.length, claims: claims.length, groupEvents: events.length, matrix: matrix.counts, backup: backupDir }, null, 2));

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (relative) => JSON.parse(readFileSync(path.resolve(root, relative), 'utf8'));
const write = (relative, value) => writeFileSync(path.resolve(root, relative), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read(files.sources), claims = read(files.claims), events = read(files.events);
const matrix = read(files.matrix), summary = read(files.summary), validation = read(files.validation);
const roster = read('data/research/2026-10-25-member-chronology/member-roster-register.json');
const ids = {
  sources: ['AKB15-S1374', 'AKB15-S1375', 'AKB15-S1376', 'AKB15-S1377'],
  claims: ['AKB15-C1381', 'AKB15-C1382', 'AKB15-C1383'],
  event: 'akb-2010-new-year-performance-and-public-goal',
  matrix: 'H321',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/5931',
  'https://www.akb48.co.jp/news/?date=2010-01-03',
  'https://www.j-enta.com/ja/person/3066/%E6%8C%87%E5%8E%9F%E8%8E%89%E4%B9%83',
  'https://akb48.tobiiro.jp/Special.html',
];
const event = events.find((row) => row.id === ids.event);
if (sources.length !== 1372 || claims.length !== 1380 || events.length !== 1073 ||
    matrix.counts.rows !== 308 || matrix.counts.checks !== 307 || matrix.counts.gap !== 291 ||
    summary.latest_research_batch !== 'H320' || validation.passed !== 322 || validation.failed !== 0 ||
    roster.counts.member_date_evidence_facts !== 2586 || !event || event.known_since !== '2010-01-04' ||
    sources.some((row) => urls.includes(row.url) || ids.sources.includes(row.id)) ||
    claims.some((row) => ids.claims.includes(row.id)) || matrix.rows.some((row) => row.id === ids.matrix)) {
  throw new Error('H321 baseline or uniqueness check failed; no data changed.');
}

const backupDir = path.resolve(root, 'output/r15/backups/h321-before-apply');
if (existsSync(backupDir)) throw new Error('H321 backup already exists; inspect it before retrying.');
mkdirSync(backupDir, { recursive: false });
for (const relative of [
  ...Object.values(files),
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
]) {
  const sourcePath = path.resolve(root, relative);
  if (!existsSync(sourcePath)) continue;
  const destination = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(destination), { recursive: true });
  copyFileSync(sourcePath, destination);
}

sources.push(
  {
    id: ids.sources[0],
    title: 'AKB48公式ニュース索引摘錄：元旦公演初始17時安排與另行申請方式',
    url: urls[0],
    published_at: '2009-12-26',
    publication_date_status: 'The official search-index excerpt displays the page title and date 2009.12.26; the original detail page could not be directly opened in this retrieval.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_search_result_only_direct_article_cache_miss',
    observed_via: 'The official AKB48 news search-index excerpt for 「元旦公演について」 dated 2009.12.26 states that the 2010-01-01 元旦公演 was initially scheduled for 17:00, that performers would be announced later, that an application address would be announced on December 28, and that applications through the normal Ticket Center would not be accepted. Direct opening the detail page returned cache miss; preserve only the indexed excerpt, not unseen page content.',
    content_sensitivity: 'public_ticketing_announcement_metadata; no_private_information',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[0]],
    retrieval_status: 'Official detail URL verified through its search-index excerpt; direct page returned cache miss. Date, initial time and application-route limitations are index-only, not a direct-body capture.',
  },
  {
    id: ids.sources[1],
    title: 'AKB48官方新聞存檔：元旦公演改時及出演成員公告的日期與標題',
    url: urls[1],
    published_at: null,
    publication_date_status: 'This is a directly opened official news archive view, not a dated article. It lists separate entries dated 2009.12.29 and 2009.12.30.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_group_site_news_archive_directly_opened',
    observed_via: 'Directly opened the official AKB48 news archive. It lists 「『元旦公演』開演時間変更のご案内」 under 2009.12.29 and 「元旦公演参加メンバー決定」 under 2009.12.30. Clicking both linked detail pages returned cache miss. The archive proves the dated titles existed; it does not expose the revised time, application rules, or the announced cast.',
    content_sensitivity: 'public_group_schedule_and_roster_announcement_index; no_private_information',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[1]],
    retrieval_status: 'Official archive directly opened and dated entries read; the linked detail pages for the changed schedule and performer announcement returned cache miss.',
  },
  {
    id: ids.sources[2],
    title: 'J-Enta出演日程：指原莉乃の2010年元旦特別公演 15時記録',
    url: urls[2],
    published_at: null,
    publication_date_status: 'The directly opened profile schedule has no publication date for this historical listing.',
    retrieved_at: '2026-11-15',
    source_level: 'C_third_party_entertainment_schedule_database_directly_opened',
    observed_via: 'Directly opened the J-Enta profile schedule for 指原莉乃. Its historical appearance list displays 「2010-01-01 15:00 元旦特別公演 AKB48 Theater」. The page gives no publication date and is a third-party event database, not an official announcement or time-stamped eyewitness report; use it only as a schedule-listing corroboration, not proof of actual start time or attendance.',
    content_sensitivity: 'public_group_event_schedule_listing; no_private_information',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[2]],
    retrieval_status: 'J-Enta profile schedule directly opened; 2010-01-01 15:00 listing read. No publication date, roster, or attendance evidence is supplied by this entry.',
  },
  {
    id: ids.sources[3],
    title: 'AKB48劇場公演レポ索引：2010年元旦特別公演おやつ枠',
    url: urls[3],
    published_at: null,
    publication_date_status: 'Fan-maintained link directory; no publication date is displayed for the directory entry.',
    retrieved_at: '2026-11-15',
    source_level: 'C_fan_maintained_theater_report_link_directory_directly_opened',
    observed_via: 'Directly opened a fan-maintained directory of theater-performance report links. Its table lists 「2010/01/01 | おやつ | 元旦特別公演」 and links one report titled 「2010年元旦公演」. The linked report page could not be directly retrieved in this research session. The label おやつ is preserved as written and is not converted to a precise clock time or treated as an official schedule.',
    content_sensitivity: 'public_fan_report_index_metadata; no_private_information',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[2]],
    retrieval_status: 'Directory page directly opened; one dated event row and link title read. The linked fan report returned cache miss; no report body or named cast was verified.',
  },
);

claims.push(
  {
    id: ids.claims[0],
    claim: 'AKB48官方ニュース索引所列2009-12-26「元旦公演について」摘錄稱，2010-01-01元旦公演初始預定17時開始，出演成員其後公布，申請網址另行公布，且不接受通常Ticket Center申請。原始公告正文本次無法直讀，故僅採用可見索引摘錄中的內容。',
    source_ids: [ids.sources[0]],
    event_date: '2010-01-01',
    known_since: '2009-12-26',
    valid_from: null,
    valid_to: null,
    date_precision: 'Official page title/date and contents are available only in the search-index excerpt; it gives an initial scheduled time of 17:00, not the eventual schedule.',
    verification_status: 'Official search-index excerpt only; original detail page returned cache miss. The initial plan and application-route statement are attributed to the official index excerpt, not independently verified from the page body.',
    claim_type: '2010_NEW_YEAR_PERFORMANCE_INITIAL_SCHEDULE_AND_APPLICATION_ROUTE',
    module: 'GROUP_MEDIA_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_ticketing_announcement; no_private_information',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The 17:00 time is the initial plan published on 2009-12-26, not the final listing or verified actual start. Cast, later application address, eligibility, capacity, price, lottery odds, tickets issued and attendance are not supplied by the accessible excerpt. Do not assume use of the normal Ticket Center.',
    content_review_status: 'A fictional player might try to rearrange work, school, family or travel plans after finding the announcement, choose to wait for the separate application instructions, or decline. No player access, holiday status, application, lottery result or runtime is established.',
  },
  {
    id: ids.claims[1],
    claim: 'AKB48官方新聞存檔直接列出2009-12-29「『元旦公演』開演時間変更のご案内」及2009-12-30「元旦公演参加メンバー決定」兩個標題；連結正文本次均無法直讀。因此可確認曾發布改時與出演成員公告，不能據標題推定改為何時、名單為何或申請條件。',
    source_ids: [ids.sources[1]],
    event_date: '2010-01-01',
    known_since: '2009-12-29',
    valid_from: null,
    valid_to: null,
    date_precision: 'The directly opened archive lists the announcement titles on 2009-12-29 and 2009-12-30; linked announcement body contents were inaccessible.',
    verification_status: 'Direct official archive verifies dated titles only. The changed start time and performer list are not present in the accessible archive text.',
    claim_type: '2010_NEW_YEAR_PERFORMANCE_CHANGE_AND_CAST_NOTICE_ARCHIVE_INDEX',
    module: 'GROUP_MEDIA_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_schedule_and_roster_notice_metadata; no_private_information',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'This supports the existence and archive dates of two official notices only. Do not infer the reason, revised time, participant names, ticket eligibility or actual attendance from their titles.',
    content_review_status: 'A player can only react to a schedule change if their timeline grants access to the dated announcement; its contents and access route remain a research gap. No player notification or plan change is implemented.',
  },
  {
    id: ids.claims[2],
    claim: 'J-Enta的指原莉乃出演日程頁列2010-01-01 15:00「元旦特別公演」；一份粉絲維護的劇場報告連結索引則列同日「おやつ」場次及一個報告連結。兩份後來可讀索引補充同日場次記錄，但均沒有在本次研究中證明實際開演分鐘、完整出演者或任何人的到場。',
    source_ids: [ids.sources[2], ids.sources[3]],
    event_date: '2010-01-01',
    known_since: null,
    valid_from: null,
    valid_to: null,
    date_precision: 'The J-Enta and fan-directory historical listings have no publication dates in the accessible pages; 15:00 is a listed scheduled time, while おやつ is retained as an unconverted time-slot label.',
    verification_status: 'Two directly opened secondary/fan-maintained indexes list the event; only J-Enta supplies 15:00. Neither is a time-stamped official performance record, and the linked fan report body was unavailable.',
    claim_type: '2010_NEW_YEAR_PERFORMANCE_SECONDARY_SCHEDULE_LISTINGS',
    module: 'GROUP_MEDIA_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_historical_schedule_index; no_private_information',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Present 15:00 as a third-party schedule listing, not an officially confirmed final or actual start time. おやつ does not itself establish a specific minute. The profile page is not sufficient to create an AKB48 member-performance roster or an independently counted named-member topic.',
    content_review_status: 'A schedule-change story can branch to rescheduling, waiting for more information, skipping, or learning later, but actual work calendars, region access, transport, ticket application, attendance and runtime have not been verified or implemented.',
  },
);

event.known_since = '2009-12-26';
event.source_ids.push(...ids.sources);
event.claim_ids.push(...ids.claims);
event.verification_status = 'The official page indexed on 2009-12-26 gives an initial 17:00 plan and a special application route; a directly opened official archive lists a 2009-12-29 time-change notice and a 2009-12-30 cast announcement, but both detail pages returned cache miss. J-Enta later lists 15:00 and a fan-maintained directory labels the slot おやつ. The official 2010-01-04 retrospective confirms that the performance took place, but exact actual start time and full roster remain unverified.';
event.actual_attendance = 'AKB48 official retrospective confirms a 元旦公演 took place on 2010-01-01 and reports 前田敦子 spoke after it. The initial official index says 17:00; the official archive proves a change notice existed; one secondary timetable lists 15:00. No accessible official notice body or time-stamped report verifies the final actual start time, complete cast or individual attendance.';
event.playability = 'Research-only proposal: schedule pressure can vary with the player character’s actual school/work roster, family plans, travel distance, available money and whether they found the dated notice. Keep the changed time and application detail gated by what the character could know; allow rearranging plans, waiting, declining, missing the show, or hearing about it later. No ticket chance, regional access, personal attendance or runtime is implemented.';
event.scope_note = 'Do not collapse the 2009-12-26 initial 17:00 plan, the 2009-12-29 official change-notice title, the third-party 15:00 listing and the 2010-01-04 retrospective. The 2010-01-01 show itself is confirmed by the retrospective; its exact actual start, full performer roster, reason for the change, application eligibility, capacity, price, lottery odds and attendance remain unknown. Do not assume January 1 is a holiday for every player or that all regional fans could access the Japanese announcement.';
event.status_timeline.push(
  { status: 'official_index_excerpt_initial_schedule', date: '2009-12-26', source_ids: [ids.sources[0]], note: 'Official search-index excerpt gives an initial 17:00 plan, says cast would be announced later, and says the regular Ticket Center would not accept applications; detail page body not directly read.' },
  { status: 'official_archive_lists_time_change_notice', date: '2009-12-29', source_ids: [ids.sources[1]], note: 'Direct official archive lists the time-change notice title only; revised time and reason are unknown.' },
  { status: 'official_archive_lists_performer_notice', date: '2009-12-30', source_ids: [ids.sources[1]], note: 'Direct official archive lists the member-announcement title only; announcement body and named cast were not accessible.' },
  { status: 'secondary_historical_schedule_listing', date: '2010-01-01', source_ids: [ids.sources[2], ids.sources[3]], note: 'J-Enta lists 15:00; fan index lists おやつ. These are schedule-directory records, not proof of exact actual start or attendance.' },
);

matrix.rows.push({
  id: ids.matrix,
  subject: '2010-01-01元旦公演：初始17時公告、改時通知與15時次級排程',
  year_range: 'Initial official index entry 2009-12-26; official archive notices 2009-12-29/30; performance date 2010-01-01; secondary 15:00 listing has no publication date',
  claim_ids: ids.claims,
  claim_source: files.claims,
  research_status: '官方搜尋索引摘錄只可讀到初始17時與特別申請路線；官方直讀新聞存檔證明12/29改時公告和12/30出演成員公告的標題日期，正文cache miss。J-Enta後來的出演資料庫列15時，粉絲劇場索引列「おやつ」；兩者不能替代官方最終時刻或現場紀錄。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留初始時間、改時公告存在、次級15時排程和實際公演發生四層證據；不把它們合併成已核實的最終實際開演時間。若將來實作，玩家的值班／課業、家庭安排、路程與消息取得決定是否調整、等待、放棄或事後得知；不把1月1日假設成所有國家玩家的假日，也不虛構門票資格、中選率、售價、完整名單或實際到場。本批未實作或實玩。',
  evidence: [
    ...ids.sources.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...ids.claims.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${ids.event}`,
    'docs/research/akb-2010-new-year-performance-time-change-h321.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H321 adds four source records and three claims, enriches the existing 2010-01-01 group event, and adds one history-matrix research row; it adds no duplicate group event, member candidate, identity, member-year or lifecycle date. Schedule conflict remains research-only.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let validatorText = readFileSync(path.resolve(root, files.validator), 'utf8');
for (const [before, after] of [
  ['sources.length===1372', 'sources.length===1376'],
  ['claims.length===1380', 'claims.length===1383'],
  ['historyMatrix.counts.rows===308', 'historyMatrix.counts.rows===309'],
  ['historyMatrix.counts.checks===307', 'historyMatrix.counts.checks===308'],
  ['historyMatrix.counts.gap===291', 'historyMatrix.counts.gap===292'],
]) {
  if (!validatorText.includes(before)) throw new Error(`H321 validator token missing: ${before}`);
  validatorText = validatorText.replaceAll(before, after);
}
const oldH320EventTest = "event?.event_date==='2010-01-01'&&event.known_since==='2010-01-04'&&event.source_ids.join('|')==='AKB15-S1373'&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.actual_attendance.includes('does not enumerate')";
const newH320EventTest = "event?.event_date==='2010-01-01'&&event.known_since==='2009-12-26'&&event.source_ids.includes('AKB15-S1373')&&event.claim_ids.includes('AKB15-C1380')&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.actual_attendance.includes('complete cast')&&event.status_timeline.some(x=>x.date==='2010-01-04'&&x.source_ids.includes('AKB15-S1373'))";
if (!validatorText.includes(oldH320EventTest)) throw new Error('H321 could not safely update the H320 event timeline assertion.');
validatorText = validatorText.replace(oldH320EventTest, newH320EventTest);
const marker = 'const result = {';
if (!validatorText.includes(marker) || validatorText.includes("check('H321 separates an initial official time from later schedule listings")) {
  throw new Error('H321 validator insertion point missing or duplicate.');
}
const newCheck = `
check('H321 separates an initial official time from later schedule listings and the actual event', () => {
 const initial=sources.find(x=>x.id==='AKB15-S1374'), archive=sources.find(x=>x.id==='AKB15-S1375'), jenta=sources.find(x=>x.id==='AKB15-S1376'), fan=sources.find(x=>x.id==='AKB15-S1377');
 const c1=claims.find(x=>x.id==='AKB15-C1381'), c2=claims.find(x=>x.id==='AKB15-C1382'), c3=claims.find(x=>x.id==='AKB15-C1383');
 const event=groupEvents.find(x=>x.id==='akb-2010-new-year-performance-and-public-goal'), row=historyMatrix.rows.find(x=>x.id==='H321');
 const report=readFileSync(resolve(root,'docs/research/akb-2010-new-year-performance-time-change-h321.md'),'utf8');
 requireValue(initial?.published_at==='2009-12-26'&&initial.source_level==='A_official_search_result_only_direct_article_cache_miss'&&initial.retrieval_status.includes('cache miss')&&initial.observed_via.includes('17:00'),'H321 must identify the initial 17:00 plan as official index-only evidence');
 requireValue(archive?.source_level==='A_official_group_site_news_archive_directly_opened'&&archive.observed_via.includes('2009.12.29')&&archive.observed_via.includes('2009.12.30')&&archive.observed_via.includes('cache miss'),'H321 archive supports notice titles and dates, not inaccessible detail contents');
 requireValue(jenta?.observed_via.includes('2010-01-01 15:00')&&jenta.observed_via.includes('third-party')&&fan?.observed_via.includes('おやつ')&&fan.observed_via.includes('could not be directly retrieved'),'H321 must preserve secondary timetable and fan-index limitations');
 requireValue(c1?.known_since==='2009-12-26'&&c1.claim.includes('初始預定17時')&&c1.scope.includes('not the final listing')&&c2?.known_since==='2009-12-29'&&c2.claim.includes('不能據標題推定')&&c3?.known_since===null&&c3.claim.includes('不能證明實際開演分鐘'),'H321 claims must separate schedule stages and unknown knowledge date');
 requireValue(event?.known_since==='2009-12-26'&&idsOk(event.source_ids,['AKB15-S1373','AKB15-S1374','AKB15-S1375','AKB15-S1376','AKB15-S1377'])&&idsOk(event.claim_ids,['AKB15-C1380','AKB15-C1381','AKB15-C1382','AKB15-C1383'])&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.actual_attendance.includes('exact actual start time'),'H321 enriches the existing event without inventing a cast');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1381|AKB15-C1382|AKB15-C1383'&&row.acceptance_contract.includes('不把1月1日假設成所有國家玩家的假日')&&row.acceptance_contract.includes('未實作或實玩'),'H321 schedule access remains a research-only gap');
 requireValue(report.includes('17時')&&report.includes('15時')&&report.includes('未知')&&report.includes('research-only'),'H321 report must preserve the sourced schedule discrepancy and research-only status');
 requireValue(historyMatrix.counts.rows===309&&historyMatrix.counts.checks===308&&historyMatrix.counts.gap===292&&sources.length===1376&&claims.length===1383&&groupEvents.length===1073&&memberEvents.length===3992&&coverage.counts.source_member_event_candidate_rows===3992&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H321 adds no duplicate group event, member, identity, member-year or lifecycle date');
});
`;
validatorText = validatorText.replace(marker, newCheck + marker);

const doc = `# H321｜2010元旦公演：初始時間、改時通知與可知界線

## 可核實的公告時間線

AKB48官方新聞索引對2009年12月26日公告《元旦公演について》的搜尋摘錄寫明：2010年1月1日的元旦公演初始預定17時開始，出演成員會稍後公布，申請地址另行公告，而且不接受通常的Ticket Center申請。官方公告正文在本次研究中回傳cache miss，因此17時、獨立申請路線等內容只列為官方索引摘錄，不假裝已直讀完整正文。[官方公告頁](https://www.akb48.co.jp/news/detailpage/5931)

AKB48官方新聞存檔可直接開讀，列出2009年12月29日「『元旦公演』開演時間変更のご案内」及12月30日「元旦公演参加メンバー決定」。兩個詳細頁在本次讀取中均回傳cache miss；我們能確認公告標題和日期，不能從標題猜新時間、成員名單、改動原因或抽選規則。[官方新聞存檔](https://www.akb48.co.jp/news/?date=2010-01-03)

J-Enta的指原莉乃出演日程頁列出2010年1月1日15:00「元旦特別公演」；一份粉絲維護的劇場報告索引則把同一日列為「おやつ」，並連往一篇公演報告。兩頁沒有可讀的歷史刊出時間；連結的粉絲報告正文未能取回。故15時是次級日程表中的時間，而非官方改時正文或有時間戳的實際開演紀錄；「おやつ」原樣保存，不換算為鐘點。[J-Enta出演日程](https://www.j-enta.com/ja/person/3066/%E6%8C%87%E5%8E%9F%E8%8E%89%E4%B9%83)、[粉絲劇場報告索引](https://akb48.tobiiro.jp/Special.html)

AKB48官方1月4日回顧已確認1月1日元旦公演確實舉行，並記前田敦子在公演後的發言；但這不能反向證明當日實際開演分鐘或完整出演名單。[官方回顧](https://www.akb48.co.jp/news/detailpage/5893)

## 可供玩法設計參考（未實作）

- 角色先看到一個原定時間，之後才收到改時公告；能否改班、調整家庭行程、趕路或乾脆放棄，應由該角色的真實時間表與資源決定。
- 角色可等待獨立申請方式、追蹤後續公告、改看別的節目、錯過後聽朋友或媒體回顧，也可以讀到公告仍無興趣。不得把「抽中」或實際到場寫成必然結果。
- 不把1月1日自動當作所有出生地的假期，也不預設海外玩家可讀日本官網或前往東京。地域媒體、語言、交通及正式票務資格仍需另找當年來源。
- 目前只知道官方索引說通常Ticket Center不受理，申請地址將另行公布；沒有核實完整申請條件、票價、名額、中選率、實際申請方式、名單或個別到場。
- 以上是可玩事件的研究設計，不是已加入遊戲的事件或實玩證據；沒有改動runtime、存檔、replay或凍結0.11。

## 入庫及驗收

- 新增4個來源（S1374–S1377）及3項分層主張（C1381–C1383），擴充H320既有元旦公演事件，未另建重複事件；不新增成員候選、身份、人年或履歷日期事實。
- 新增H321矩陣列。總數1,376來源／1,383主張／1,073團體事件／3,992成員事件候選；989個已核人年，完整分母unknown；日期事實2,586。
- Matrix 309列／308檢查／292 gap／16 partial／1 reference／0 full。指定研究validator預期323/323，執行結果待同步。
- 研究資料only；runtime、存檔、replay及凍結0.11未改。
`;
writeFileSync(path.resolve(root, 'docs/research/akb-2010-new-year-performance-time-change-h321.md'), doc, 'utf8');

const validatorDir = path.resolve(root, 'scripts');
writeFileSync(path.join(validatorDir, 'validate-r15-research.mjs'), validatorText, 'utf8');
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length ||
    matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) {
  throw new Error('H321 matrix counts do not reconcile. Backup exists; inspect before continuing.');
}
write(files.sources, sources);
write(files.claims, claims);
write(files.events, events);
write(files.matrix, matrix);

summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = read('data/research/2026-10-25-akb-milestones/member-events.json').length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial;
summary.history_matrix_reference_only = matrix.counts.reference_only;
summary.history_matrix_full = matrix.counts.full;
summary.latest_research_batch = 'H321';
summary.latest_research_batch_note = 'H321 records the official indexed initial 17:00 plan, official archive titles for a time-change and later cast announcement, and secondary 15:00/おやつ schedule listings. It enriches the existing January 1 performance; the exact revised actual start, complete roster and application outcome remain unknown.';
summary.latest_batch_sources_added = 4;
summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_new_member_year_names = [];
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'EXPECTED', passed: 323, failed: 0, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = 323;
summary.research_validation_failed = 0;
summary.research_validation_note = 'Expected 323/323 pending the specified R15 research-data validator; this is not simulation, runtime, save/replay or browser-playability evidence.';
summary.latest_batch_runtime_changed = false;
write(files.summary, summary);

console.log(JSON.stringify({ batch: 'H321', backup: backupDir, sources_added: 4, claims_added: 3, group_events_added: 0, existing_group_events_enriched: 1, member_rows_added: 0, member_years_added: 0, matrix: matrix.counts, validator_expected: 323 }, null, 2));

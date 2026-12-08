import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2006-r25-and-vlive-media-access-h360.md',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const required = (ok, message) => { if (!ok) throw new Error(message); };

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const matrix = read(paths.matrix);
const validator = readFileSync(resolve(root, paths.validator), 'utf8');
required(sources.length === 1474 && claims.length === 1486 && events.length === 1111 && matrix.counts.rows === 347 && matrix.counts.checks === 346 && matrix.counts.gap === 329, 'H360 baseline differs from the handed-off H359 corpus; stop before writing.');
required(!sources.some((row) => row.id === 'AKB15-S1476') && !claims.some((row) => row.id === 'AKB15-C1487') && !events.some((row) => row.id === 'akb-2006-r25-akb-coverage-report') && !matrix.rows.some((row) => row.id === 'H360'), 'H360 records already exist; do not append duplicates.');
required(validator.includes("check('H359 adds bounded contemporaneous viewer traces and a secondary schedule listing without a duplicate event'"), 'H359 validator anchor is missing.');

const backupDir = resolve(root, 'output/r15/backups/h360-before-apply-20261116');
mkdirSync(backupDir, { recursive: false });
for (const path of [...Object.values(paths).filter((p) => p !== paths.report)]) {
  const sourcePath = resolve(root, path);
  const backupPath = resolve(backupDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backupPath), { recursive: true });
  copyFileSync(sourcePath, backupPath);
}

const newSources = [
  {
    id: 'AKB15-S1476',
    title: '世の中に絶えてメイドのなかりせば：2006-01-12 R25／秋葉原48とDoCoMo Vライブの記事',
    url: 'https://maid.blog.jp/archives/2006-01.html',
    published_at: '2006-01-12T23:54:26+09:00',
    publication_date_status: 'The directly opened January archive gives the post timestamp as 2006-01-12 23:54 JST.',
    retrieved_at: '2026-11-16',
    source_level: 'C_contemporaneous_personal_blog_directly_accessed',
    observed_via: 'Directly opened the dated personal blog entry. The author says the R25 issue published that day carried an AKIHABARA-related article; the linked headline label reads “AKIHABARA28” while the article body calls the project “AKIHABARA48”. The author also says a DoCoMo Vライブ TV commercial campaign began the same day, then gives their own interpretation of its media strategy. These are contemporaneous personal reports and commentary, not the magazine artifact, a DoCoMo announcement, proof of campaign execution, or an audience survey. Preserve the author’s spelling discrepancy without correcting it.',
    content_sensitivity: 'One public author’s contemporaneous media observation and opinion; not representative of readers or viewers.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text copied',
    claims: ['AKB15-C1487', 'AKB15-C1488'],
    retrieval_status: 'Dated January archive directly opened; individual post text and timestamp directly visible.',
  },
  {
    id: 'AKB15-S1477',
    title: '世の中に絶えてメイドのなかりせば：2006-01-25 DoCoMo VライブCMの視聴導線についての個人所感',
    url: 'https://maid.blog.jp/archives/2006-01-25.html',
    published_at: '2006-01-25T19:11:10+09:00',
    publication_date_status: 'The directly opened page gives the post timestamp as 2006-01-25 19:11 JST.',
    retrieved_at: '2026-11-16',
    source_level: 'C_contemporaneous_personal_blog_directly_accessed',
    observed_via: 'Directly opened the dated personal blog entry. One author lists several different spellings used by media for the project and reports not finding Vライブ access instructions through the mobile route they tried. Their statements about advertising effectiveness and other viewers are the author’s interpretation; this source proves neither universal confusion nor that viewers could not access the service.',
    content_sensitivity: 'One public author’s contemporaneous navigation frustration and opinion; not representative.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text copied',
    claims: ['AKB15-C1490'],
    retrieval_status: 'Individual dated post directly opened; no external campaign landing page or service access log was located in this batch.',
  },
  {
    id: 'AKB15-S1478',
    title: 'onoya’s blog：2006-01-14「R25」的AKB48記事（搜尋索引摘錄）',
    url: 'https://onoya.hatenablog.com/archive/2006/01',
    published_at: null,
    publication_date_status: 'Search-index excerpt labels the archive entry 2006-01-14; direct archive and item retrieval returned cache miss.',
    retrieved_at: '2026-11-16',
    source_level: 'D_contemporaneous_personal_blog_search_index_excerpt',
    observed_via: 'A search-index excerpt for the author’s January 2006 archive shows a Jan. 14 entry titled “R25”. The excerpt says the free magazine featured AKB48, that member names and photos were useful as reference, and includes the author’s concern about mass-media attention. The source page and article artifact were not directly retrieved. This is one attributed reader report and opinion, not proof of distribution, member identity, broad popularity, or public reaction.',
    content_sensitivity: 'One public writer’s magazine encounter and opinion; search-index only and not representative.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text copied',
    claims: ['AKB15-C1489'],
    retrieval_status: 'Search-index excerpt only; direct archive and post retrieval unavailable in this pass.',
  },
];

const newClaims = [
  {
    id: 'AKB15-C1487',
    claim: '一篇2006-01-12的同期個人網誌稱「本日」發行的R25刊有秋葉原48相關文章；該頁的連結標籤寫「AKIHABARA28」，內文則寫「AKIHABARA48」。這只核實作者當日如此記錄，未取得紙本／數位原刊，名稱差異不擅自校正。',
    source_ids: ['AKB15-S1476'],
    event_date: '2006-01-12',
    known_since: '2006-01-12',
    date_precision: 'One directly opened contemporaneous blog post is timestamped Jan. 12 and says the R25 issue published that day contained the article; the issue itself was not accessed.',
    verification_status: 'Contemporaneous personal report directly read; underlying R25 issue and Recruit publication record not obtained.',
    scope: 'Attribute the article and its described spelling to one author. Do not infer issue contents beyond that account, circulation, geographic availability, readership, or popularity.',
    claim_type: 'CONTEMPORANEOUS_PERSONAL_MAGAZINE_CONTENT_REPORT',
    module: 'GROUP_MEDIA_EXPOSURE_AND_CONDITIONAL_DISCOVERY',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_public_media_report; not_representative',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Retain the direct personal-report tier and AKIHABARA28/AKIHABARA48 spelling discrepancy; magazine artifact unavailable.',
  },
  {
    id: 'AKB15-C1488',
    claim: '同一篇2006-01-12網誌作者稱，DoCoMo Vライブを促す電視廣告宣傳於當日開始。這是單一作者的同期記錄；本批未找到DoCoMo官方campaign公告或廣告母帶，不能把日期升格為已獨立核實的官方開始日。',
    source_ids: ['AKB15-S1476'],
    event_date: '2006-01-12',
    known_since: '2006-01-12',
    date_precision: 'The author’s Jan. 12 post says “same day”; no independent campaign start notice was located.',
    verification_status: 'Single contemporaneous personal report; campaign date is uncorroborated in this batch.',
    scope: 'Preserve the author’s stated campaign timing as attributed testimony only. Do not infer ad frequency, national broadcast, device compatibility, cost, service use, or player exposure.',
    claim_type: 'CONTEMPORANEOUS_PERSONAL_AD_CAMPAIGN_REPORT',
    module: 'GROUP_MEDIA_EXPOSURE_AND_CONDITIONAL_DISCOVERY',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_public_media_report; campaign_date_unverified',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Not independently corroborated by DoCoMo or a TV transmission record.',
  },
  {
    id: 'AKB15-C1489',
    claim: '一篇搜尋索引可見的2006-01-14網誌摘要稱，R25以免費情報誌形式報道AKB48，作者認為成員姓名與照片可作資料參考，並對大眾媒體曝光作出個人評論。原文及R25原刊均未直讀；只保留為另一位讀者的索引摘錄，不據此證明刊物內容、發行範圍或人氣。',
    source_ids: ['AKB15-S1478'],
    event_date: '2006-01-14',
    known_since: '2006-01-14',
    date_precision: 'Search-index excerpt labels a Jan. 14 post; neither its post page nor the issue artifact was directly retrieved.',
    verification_status: 'Search-index-only excerpt of one contemporaneous personal blog; no primary magazine issue.',
    scope: 'Treat as an independent but low-tier reader account and opinion. Do not infer a complete member list, distribution, shared reader response, or popularity.',
    claim_type: 'CONTEMPORANEOUS_PERSONAL_MAGAZINE_CONTENT_REPORT_SEARCH_EXCERPT',
    module: 'GROUP_MEDIA_EXPOSURE_AND_CONDITIONAL_DISCOVERY',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_search_index_report; not_representative',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Search-index-only; do not quote or reconstruct the unaccessed article.',
  },
  {
    id: 'AKB15-C1490',
    claim: '一位同期網誌作者在2006-01-25記錄，媒體對此企劃使用「AKIHABARA48」「AKIBA48」「AKB48」「秋葉原48」等不同寫法；作者亦稱自己沿手機網站的查找路徑，仍未找到DoCoMo Vライブ觀看說明。這證明該作者的困惑與搜尋結果，不證明所有觀眾均遇到同一障礙、內容無法收看或廣告效果不佳。',
    source_ids: ['AKB15-S1477'],
    event_date: '2006-01-25',
    known_since: '2006-01-25',
    date_precision: 'Directly opened blog entry timestamped Jan. 25, 2006; it describes the author’s own search at that time.',
    verification_status: 'Directly read contemporaneous personal observation; no independent usability study or access logs.',
    scope: 'Store one person’s reported discoverability friction. Treat any wider claim about ad effect as the author’s opinion, not a measured result or player-wide rule.',
    claim_type: 'CONTEMPORANEOUS_PERSONAL_MOBILE_DISCOVERY_REPORT',
    module: 'GROUP_MEDIA_EXPOSURE_AND_CONDITIONAL_DISCOVERY',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_public_media_observation; not_representative',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Individual difficulty is documented; universal access barrier and service failure are not established.',
  },
];

const r25Event = {
  ...events.find((row) => row.id === 'akb-2006-sakura-no-hanabiratachi-tv-theme-selection'),
  id: 'akb-2006-r25-akb-coverage-report',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-01-12',
  known_since: '2006-01-12',
  kind: 'contemporaneous_reader_reports_of_r25_akb48_coverage',
  venue: 'R25 issue (one search-index author describes it as a free information magazine; issue artifact and distribution scope unverified)',
  source_ids: ['AKB15-S1476', 'AKB15-S1478'],
  claim_ids: ['AKB15-C1487', 'AKB15-C1489'],
  verification_status: 'One directly read contemporaneous blog says the Jan. 12 issue covered an Akihabara idol project; a second author’s Jan. 14 search-index excerpt says R25 featured AKB48. Both are personal reports; no R25 issue copy or publisher record was obtained. One source spells the article label “AKIHABARA28” and its body “AKIHABARA48”; the discrepancy is retained.',
  actual_attendance: 'No reader count, copy count, distribution map, or player reading is known. The two accounts do not form a representative sample.',
  playability: 'research_only; a fictional player may notice a free magazine only if a copy is available in their own circumstances, may read or pass it, may later look up the group, or may not connect the report to any interest. Distribution, geography, issue contents, player access, and fan conversion are not established.',
  scope_note: 'A source-bounded report of early print-media coverage, not a verified reproduction of the magazine. Do not assign names to unnamed member profiles, infer circulation or nationwide exposure, or treat a reader opinion as public consensus. Retain the article-name spelling inconsistency.',
  related_event_ids: ['akb-2006-sakura-no-hanabiratachi-tv-theme-selection', 'akb-2006-vlive-access-discovery-report'],
};
const vliveEvent = {
  ...r25Event,
  id: 'akb-2006-vlive-access-discovery-report',
  event_date: '2006-01-25',
  known_since: '2006-01-25',
  kind: 'single_reader_report_of_vlive_ad_discovery_friction',
  venue: 'DoCoMo Vライブ TVCM and the author’s mobile search route',
  source_ids: ['AKB15-S1476', 'AKB15-S1477'],
  claim_ids: ['AKB15-C1488', 'AKB15-C1490'],
  verification_status: 'A Jan. 12 blog author says the DoCoMo Vライブ TVCM campaign began that day; on Jan. 25 the same author reports not finding access instructions in their mobile search. Campaign timing and general service usability were not independently verified.',
  actual_attendance: 'No service activation, successful view, other viewer reports, or access-log data is established; this is one author’s reported advertising encounter and search difficulty.',
  playability: 'research_only; the sourced personal friction can inspire a fictional awareness-without-conversion route. A character may try another information path, defer, ask a friend, return to theater research, or move on. Do not model phone plans, device restrictions, cost, or universal failure without further evidence.',
  scope_note: 'The Jan. 25 report records one author’s spellings and mobile search difficulty. It does not establish that all viewers were confused, Vライブ was inaccessible, the advertisement failed, or any player saw or used the service.',
  related_event_ids: ['akb-2006-r25-akb-coverage-report', 'akb-2006-sakura-no-hanabiratachi-tv-theme-selection'],
};

sources.push(...newSources);
claims.push(...newClaims);
events.push(r25Event, vliveEvent);

const matrixRow = {
  id: 'H360',
  subject: '2006年1月R25印刷媒體報道與DoCoMo Vライブ廣告查找落差（個人來源核對）',
  year_range: '2006-01',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: paths.claims,
  research_status: 'A directly opened Jan. 12 contemporaneous blog reports R25 coverage and a same-day DoCoMo Vライブ TVCM campaign; a second author’s Jan. 14 search-index excerpt independently describes an R25 feature. The directly opened Jan. 25 post documents one author’s own difficulty finding Vライブ viewing instructions and inconsistent project spellings. The magazine artifact and DoCoMo campaign notice were not found; all personal reactions remain individually attributed.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '將R25內容及DoCoMo campaign日期保持為同期網誌所述，不宣稱已取得原刊或官方廣告公告；保存AKIHABARA28／AKIHABARA48與多種名稱差異。1/25的Vライブ查找困難只代表一位作者，不推成普遍服務障礙或廣告失敗。未知刊物發行地區／數量、具名成員、觀看方式、設備、費用與玩家接觸；可玩故事只作有條件的research-only情境，不增加成員、人年、presence、粉絲度保證、runtime或存檔修改。',
  evidence: [
    ...newSources.map((row) => `${paths.sources}#${row.id}`),
    ...newClaims.map((row) => `${paths.claims}#${row.id}`),
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-r25-akb-coverage-report',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-vlive-access-discovery-report',
    'docs/research/akb-2006-r25-and-vlive-media-access-h360.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only: three attributed sources and four claims support two bounded group-media records; no named members, member topics, person-years, identity changes, date-presence facts, or runtime behavior.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let updatedValidator = validator.replace(
  "requireValue(sources.length===1474&&claims.length===1486&&groupEvents.length===1111&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===347&&historyMatrix.counts.checks===346&&historyMatrix.counts.gap===329&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H359 exact totals must add three sources, four claims and one research check without changing group-event or member coverage counts');",
  "requireValue(sources.length>=1474&&claims.length>=1486&&groupEvents.length>=1111&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows>=347&&historyMatrix.counts.checks>=346&&historyMatrix.counts.gap>=329&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H359 source, event and member-coverage facts must remain represented as later research is appended');"
);
required(updatedValidator !== validator, 'Could not relax the H359 historical snapshot assertion.');
const h360Check = `
check('H360 preserves the attributed R25 report and one-author V-live discovery gap without inventing member exposure', () => {
 const r25=sources.find(x=>x.id==='AKB15-S1476'),mobile=sources.find(x=>x.id==='AKB15-S1477'),reader=sources.find(x=>x.id==='AKB15-S1478');
 const issue=claims.find(x=>x.id==='AKB15-C1487'),campaign=claims.find(x=>x.id==='AKB15-C1488'),secondReader=claims.find(x=>x.id==='AKB15-C1489'),access=claims.find(x=>x.id==='AKB15-C1490');
 const event=groupEvents.find(x=>x.id==='akb-2006-r25-akb-coverage-report'),accessEvent=groupEvents.find(x=>x.id==='akb-2006-vlive-access-discovery-report');
 const row=historyMatrix.rows.find(x=>x.id==='H360'),report=readFileSync(resolve(root,'docs/research/akb-2006-r25-and-vlive-media-access-h360.md'),'utf8');
 requireValue(r25?.source_level==='C_contemporaneous_personal_blog_directly_accessed'&&r25?.published_at==='2006-01-12T23:54:26+09:00'&&r25?.claims.join('|')==='AKB15-C1487|AKB15-C1488'&&r25?.observed_via.includes('AKIHABARA28')&&r25?.observed_via.includes('not the magazine artifact'),'H360 Jan. 12 post must remain direct personal testimony and preserve the spelling discrepancy');
 requireValue(mobile?.source_level==='C_contemporaneous_personal_blog_directly_accessed'&&mobile?.url==='https://maid.blog.jp/archives/2006-01-25.html'&&mobile?.claims.join('|')==='AKB15-C1490'&&mobile?.observed_via.includes('not finding Vライブ access instructions'),'H360 mobile-access source must document one author only');
 requireValue(reader?.source_level==='D_contemporaneous_personal_blog_search_index_excerpt'&&reader?.url==='https://onoya.hatenablog.com/archive/2006/01'&&reader?.claims.join('|')==='AKB15-C1489'&&reader?.retrieval_status.includes('Search-index excerpt only'),'H360 second R25 account must remain search-index-only');
 requireValue(issue?.event_date==='2006-01-12'&&issue?.source_ids.join('|')==='AKB15-S1476'&&campaign?.verification_status.includes('Single contemporaneous personal report')&&secondReader?.source_ids.join('|')==='AKB15-S1478'&&access?.event_date==='2006-01-25'&&access?.claim.includes('不證明所有觀眾均遇到'),'H360 claims must preserve separate report dates, evidence tiers and limits');
 requireValue(event?.event_date==='2006-01-12'&&event?.member_ids.length===0&&event?.source_ids.join('|')==='AKB15-S1476|AKB15-S1478'&&event?.claim_ids.join('|')==='AKB15-C1487|AKB15-C1489'&&event?.playability.startsWith('research_only')&&event?.scope_note.includes('Do not assign names'),'H360 R25 event must stay unnamed, reported and research-only');
 requireValue(accessEvent?.event_date==='2006-01-25'&&accessEvent?.member_ids.length===0&&accessEvent?.claim_ids.join('|')==='AKB15-C1488|AKB15-C1490'&&accessEvent?.actual_attendance.includes('one author')&&accessEvent?.scope_note.includes('all viewers'),'H360 V-live event must remain one-author testimony, not a universal service finding');
 requireValue(row?.year_range==='2006-01'&&row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1487|AKB15-C1488|AKB15-C1489|AKB15-C1490'&&row?.acceptance_contract.includes('不推成普遍服務障礙')&&report.includes('AKIHABARA28')&&report.includes('search-index')&&report.includes('research-only'),'H360 matrix and report must preserve source limitations and runtime gap');
 requireValue(sources.length===1477&&claims.length===1490&&groupEvents.length===1113&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===348&&historyMatrix.counts.checks===347&&historyMatrix.counts.gap===330&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H360 exact totals must add three sources, four claims, two source-bounded events and one research-only check without changing member coverage');
});
`;
const anchor = '\nfunction validateH344ArtworkPresence';
required(updatedValidator.includes(anchor) && !updatedValidator.includes("check('H360 preserves the attributed R25 report"), 'H360 validator insertion point is missing or already used.');
updatedValidator = updatedValidator.replace(anchor, `${h360Check}${anchor}`);

const report = `# H360 — 2006年R25報道與DoCoMo Vライブ廣告的接觸落差

## 核對結果

這批追查2006年初AKB48如何出現在劇場以外的媒體入口。查到一篇能直讀的同期個人網誌（2006-01-12），作者稱當日發行的R25有秋葉原48相關文章，並稱同日開始DoCoMo Vライブ電視廣告宣傳；另一位作者的1月存檔搜尋摘錄（1月14日）也稱R25報道AKB48。R25原刊、Recruit出版紀錄、DoCoMo campaign公告與電視廣告母帶本批均未取得，所以以上均以作者報告保存，不升格成官方發刊／廣告事實。

可直讀的1月12日文章標題連結標籤寫「AKIHABARA28」，正文稱「AKIHABARA48」；1月25日同一位作者又記錄媒體出現「AKIHABARA48」「AKIBA48」「AKB48」「秋葉原48」等寫法。資料照保留，不猜哪個是打字錯誤或正式名稱。作者在1月25日亦稱沿手機上的資訊路徑找不到Vライブ觀看方法，並評論宣傳與使用入口未接上。這只證明一名作者當時如此尋找和理解，沒有測出其他觀眾能否使用服務或廣告成效。

另一位作者的1月14日R25文章本輪仍只有search-index-only搜尋索引摘錄：作者稱成員姓名與照片可供參考，並寫下對大眾媒體帶來人氣的擔憂。它不是讀者調查、完整文章副本或證明人氣擴大的材料。

## 可供後續玩法研究的角度（未實裝）

- **免費刊物不等於人人都拿得到**：可構思角色在通勤路線、學校或工作場所偶然看到免費刊物、翻過、留下或直接錯過；只在角色當時實際遇到一份刊物時才觸發。發行量、ラック地點、地理可及與不同年代的可取得性均未核，不能把「全日本都有」寫成史實。
- **廣告讓人知道，未必讓人接得上**：若角色恰好看到廣告，可以選擇找資料、問朋友、稍後再查、轉去看劇場介紹，或覺得麻煩而略過。網誌提供一人找不到入口的素材；手機型號、合約、費用、Vライブ服務限制與其他人的使用結果仍待查，不能把單一困惑硬做成人人失敗。
- **早期名稱不一致也可成為記憶點**：角色可能記住的是「秋葉原那班女孩」或某個不同拼法，日後再對上AKB48；亦可以一直不感興趣。這是匿名虛構玩家路徑，不能把該作者的猜測或評論寫成媒體／粉絲共識。
- 原始索引沒有能核實的成員名單，故不新增具名成員、個人工作、人年、加入／離隊日期或presence；不因R25作者說看見姓名和照片就猜出受訪成員。

## 本批範圍與驗收

- 新增3來源（S1476–S1478）、4主張（C1487–C1490）與2個來源受限的group-media records；新增0成員候選、0具名成員題材、0人年、0 identity、0日期presence。
- R25 event保留兩位作者的各自報告；DoCoMo Vライブ來源保留同一位作者對1月12日campaign與1月25日查找困難的敘述。不能把兩者推成發行／廣告官方事實、發行地圖、讀者數、全國播出、觀眾樣本或玩家接觸。
- 玩家遭遇與互動依然 **research-only**。runtime仍標記為gap；v0.11凍結、舊存檔／replay及遊戲程式碼未改。
- H360後全庫1,477來源／1,490主張／1,113群體事件／4,147成員候選；421身份、1,011個已核人年（完整分母unknown）、2,695日期證據。矩陣348列（347 checks／330 gap／16 partial／2 reference／0 full）；指定研究驗證器結果記於output/r15-summary.json及output/r15/research-validation.json。

## 來源

- [同期網誌：2006-01-12條目](https://maid.blog.jp/archives/2006-01.html)：正文與timestamp直接讀取，保留原作者對R25與DoCoMo Vライブ的說法及名稱差異。
- [同期網誌：2006-01-25條目](https://maid.blog.jp/archives/2006-01-25.html)：直接讀取作者的拼字觀察與個人手機查找困難；不作全體使用者證據。
- [onoya’s blog：2006年1月存檔](https://onoya.hatenablog.com/archive/2006/01)：1月14日關於R25報道AKB48的內容只見於搜尋索引摘錄，原文及刊物均未直讀。
- [R25官方發行資料檢索入口](https://oldrelease.recruit-holdings.co.jp/)：本批未找到對應2006年1月號／本文內容的官方目錄，故不列為支持發刊或廣告日期的來源。
`;

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.validator), updatedValidator, 'utf8');
writeFileSync(resolve(root, paths.report), report, 'utf8');
console.log(JSON.stringify({ backupDir, sourcesAdded: newSources.length, claimsAdded: newClaims.length, groupEventsAdded: 2, matrixRows: matrix.counts.rows }, null, 2));

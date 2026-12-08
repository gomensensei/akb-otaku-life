import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2006-a1st-first-theater-visit-memory-h361.md',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const required = (ok, message) => { if (!ok) throw new Error(message); };

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const matrix = read(paths.matrix);
const validator = readFileSync(resolve(root, paths.validator), 'utf8');
required(sources.length === 1477 && claims.length === 1490 && events.length === 1113 && matrix.counts.rows === 348 && matrix.counts.checks === 347 && matrix.counts.gap === 330, 'H361 baseline differs from the handed-off H360 corpus; stop before writing.');
required(!sources.some((row) => row.id === 'AKB15-S1479') && !claims.some((row) => row.id === 'AKB15-C1491') && !events.some((row) => row.id === 'akb-2006-a1st-first-visit-retrospective') && !matrix.rows.some((row) => row.id === 'H361'), 'H361 records already exist; do not append duplicates.');
required(validator.includes("check('H360 preserves the attributed R25 report and one-author V-live discovery gap without inventing member exposure'"), 'H360 validator anchor is missing.');

const backupDir = resolve(root, 'output/r15/backups/h361-before-apply-20261116');
mkdirSync(backupDir, { recursive: false });
for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.validator]) {
  const sourcePath = resolve(root, path);
  const backupPath = resolve(backupDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backupPath), { recursive: true });
  copyFileSync(sourcePath, backupPath);
}

const newSources = [
  {
    id: 'AKB15-S1479',
    title: '続もとすき日記：2008-01-08「2年前のAKB48劇場」初観劇回想（搜尋索引摘錄）',
    url: 'https://motoski2007.hatenablog.com/entry/20080108/p1',
    published_at: '2008-01-08',
    publication_date_status: 'The search result identifies the post as published 2008-01-08; direct page fetch returned cache miss.',
    retrieved_at: '2026-11-16',
    source_level: 'D_retrospective_personal_blog_search_index_excerpt',
    observed_via: 'A search-index result exposes a long excerpt from the author’s second-anniversary retrospective and quoted 2006 report. The author says their first AKB48 Theater performance was 2006-01-07, recalls wanting to go since opening, arriving around 12:05, receiving number 46, entry at 12:30, taking a central fourth-row seat, and the 13:00 start. The excerpt also contains one friend’s attendance comparison and the author’s own shift from observing to enjoying the show. The full page and the old original post were not directly retrieved. Preserve only bounded non-sensitive paraphrase; do not copy body/appearance judgments or treat the friend’s comment as attendance data.',
    content_sensitivity: 'One fan’s retrospective and attributed experience; no audience sample or member-private information used.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only; no full blog text copied',
    claims: ['AKB15-C1491', 'AKB15-C1492', 'AKB15-C1493'],
    retrieval_status: 'Search-index excerpt only; direct page retrieval returned cache miss.',
  },
  {
    id: 'AKB15-S1480',
    title: 'A1st「PARTYが始まるよ」公演レポ関連リンク集：2006年1月上演索引',
    url: 'https://akb48.tobiiro.jp/A1st.html',
    published_at: null,
    publication_date_status: 'The current fan-maintained link index does not display an item-level publication/update date.',
    retrieved_at: '2026-11-16',
    source_level: 'D_fan_performance_report_link_index_directly_accessed',
    observed_via: 'Directly opened the fan-maintained A1st stage report link index. It lists 2006-01-07 daytime A1st performance 25 and evening performance 26; elsewhere it associates a Jan. 27 night row with a linked title “初観劇。すべてが新鮮。” The index is not an official schedule, as-run log, complete audience list, or a substitute for the linked posts, which were not retrieved here.',
    content_sensitivity: 'Fan-maintained performance-link index; records dates and link labels only, not full source text.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only; no linked posts copied',
    claims: ['AKB15-C1494'],
    retrieval_status: 'Current aggregator page directly opened; linked original reports not retrieved.',
  },
];

const newClaims = [
  {
    id: 'AKB15-C1491',
    claim: '一位作者在2008年1月8日的兩周年回顧搜尋索引摘錄中，回想自己第一次到AKB48劇場看公演是在2006年1月7日；他說劇場開場後一直想去，當日終於入場。這是同一人的後見自述，不代表其他觀眾或玩家在同日入場。',
    source_ids: ['AKB15-S1479'],
    event_date: '2006-01-07',
    known_since: '2008-01-08',
    date_precision: 'The retrospective search excerpt explicitly says Jan. 7, 2006; the source page and quoted original report were not directly retrieved.',
    verification_status: 'Search-index excerpt of a 2008 personal retrospective; an individual memory, not a contemporaneous venue register.',
    scope: 'Record one author’s stated first theater visit date and motivation. Do not generalize first-visit timing, fan conversion, attendance, or admission rules.',
    claim_type: 'RETROSPECTIVE_PERSONAL_FIRST_THEATER_VISIT_REPORT_SEARCH_EXCERPT',
    module: 'GROUP_THEATER_ACCESS_AND_FIRST_CONTACT',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_retrospective; not_representative',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Personal-memory source is search-index-only; keep date and first-person attribution explicit.',
  },
  {
    id: 'AKB15-C1492',
    claim: '同一位作者回憶2006年1月7日約12:05到場、手上號碼為46、12:30開場後坐在中央第四列，並記下13:00開演。原文未直讀；這是單人記憶中的時序與座位，不證明官方售票／整理券制度、開場時間表或其他觀眾座位。',
    source_ids: ['AKB15-S1479'],
    event_date: '2006-01-07',
    known_since: '2008-01-08',
    date_precision: 'Times are paraphrased from one retrospective search-index excerpt; exact contemporary post is unavailable.',
    verification_status: 'One author’s later recollection only; no admission announcement, ticketing notice, seating plan, or venue log located in this batch.',
    scope: 'Use only as an attributed personal sequence. Do not infer how ticket number 46 was issued, queue rules, seat assignment, capacity, ticket price, or general arrival advice.',
    claim_type: 'RETROSPECTIVE_PERSONAL_THEATER_ARRIVAL_AND_SEAT_REPORT_SEARCH_EXCERPT',
    module: 'GROUP_THEATER_ACCESS_AND_FIRST_CONTACT',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_retrospective; admission_mechanism_unknown',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Do not convert reported number/seat into an official ticketing mechanic.',
  },
  {
    id: 'AKB15-C1493',
    claim: '該回憶另述，一位熟人稱當日觀眾比其先前到訪少，但椅席大多坐滿且仍有人站立；作者自述原先打算觀察，演出開始後便投入其中。這是單一作者轉述一位熟人的比較及自身觀感，並非人數統計、普遍反應或團體人氣指標。',
    source_ids: ['AKB15-S1479'],
    event_date: '2006-01-07',
    known_since: '2008-01-08',
    date_precision: 'A later search-indexed retrospective quotes the author’s recollection of this one performance; there is no count or independent audience record.',
    verification_status: 'Attributed one-person memory with one second-hand comparison; not independently verified.',
    scope: 'Retain the author’s reported shift from observing to enjoying the show and the named acquaintance’s comparison as anecdotal only. Do not infer the venue’s occupancy or popularity trend.',
    claim_type: 'RETROSPECTIVE_PERSONAL_FIRST_SHOW_REACTION_SEARCH_EXCERPT',
    module: 'GROUP_THEATER_ACCESS_AND_FIRST_CONTACT',
    sensitivity: 'normal',
    content_sensitivity: 'one_person_reaction; anecdotal_attendance_comparison',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Sensitive appearance/body commentary in the indexed article is excluded; only bounded event and reception details are retained.',
  },
  {
    id: 'AKB15-C1494',
    claim: '現行A1st公演報告連結索引把2006-01-07列為Team A 1st「PARTYが始まるよ」晝公演第25回與夜公演第26回。這只交叉參考索引所列日期及回數；索引不是官方節目表，不能確認實際出席者或本人的13:00時刻。',
    source_ids: ['AKB15-S1480'],
    event_date: '2006-01-07',
    known_since: null,
    date_precision: 'Current fan-maintained link index directly opened; original index publication/update date and primary schedule provenance are not shown.',
    verification_status: 'Directly accessed community index, not an official archive or complete performance ledger.',
    scope: 'Use as a bounded date cross-reference only. It does not establish the linked attendee’s presence, a complete stage calendar, official numbering, or exact start time.',
    claim_type: 'FAN_MAINTAINED_STAGE_REPORT_INDEX_DATE_CROSS_REFERENCE',
    module: 'GROUP_THEATER_SCHEDULE_CROSSCHECK',
    sensitivity: 'normal',
    content_sensitivity: 'community_link_index; no audience_inference',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Index is secondary and community-maintained; preserve its provenance and limited scope.',
  },
];

const firstVisitEvent = {
  ...events.find((row) => row.id === 'akb-2006-sakura-no-hanabiratachi-tv-theme-selection'),
  id: 'akb-2006-a1st-first-visit-retrospective',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-01-07',
  known_since: '2008-01-08',
  kind: 'single_spectator_first_theater_visit_retrospective',
  venue: 'AKB48劇場, Akihabara; individual retrospective places the visit on 2006-01-07',
  source_ids: ['AKB15-S1479', 'AKB15-S1480'],
  claim_ids: newClaims.map((row) => row.id),
  verification_status: 'One 2008 search-indexed anniversary post recalls the author’s first theater visit on Jan. 7, 2006, with arrival and reception details. A directly opened fan-maintained index lists daytime and evening A1st performances that date. Neither source is an official admission/attendance record; the first-person original post was not directly retrieved.',
  actual_attendance: 'One author reports attending. Their friend’s comparison is hearsay within the author’s account; there is no audience count, full cast, ticketing record, or representative sample.',
  playability: 'research_only; the account can inspire a first-visit scene with anticipation, unfamiliar crowd rhythms, choosing to observe or join call-and-response, and leaving unsure whether to return. A character may also miss, postpone, dislike, or never encounter the theater. The anecdote does not reveal admission policy, ticket allocation, price, location of origin, or automatic fan conversion.',
  scope_note: 'Use only a bounded first-person memory. Preserve the author’s 2006-01-07 date and 2008 retrospective publication context separately. Do not infer official ticketing from the remembered number 46 or seat, audience size from one friend’s comment, member-level performance from unnamed cast, or popularity. Avoid copying the article’s appearance/body judgments; no member-specific topic is added.',
  related_event_ids: ['akb-2006-sakura-no-hanabiratachi-tv-theme-selection'],
};
events.push(firstVisitEvent);
sources.push(...newSources);
claims.push(...newClaims);

const matrixRow = {
  id: 'H361',
  subject: '2006年1月7日Team A 1st初觀劇個人回憶與場次索引交叉參考',
  year_range: '2006-01-07 (retrospective published 2008-01-08)',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: paths.claims,
  research_status: 'A 2008 personal-blog search excerpt recalls one person’s first theater visit on Jan. 7, 2006, and includes their arrival/seat sequence and reaction. A directly opened fan-maintained A1st index lists daytime #25 and evening #26 performances on Jan. 7. The retrospective page and linked original report are not directly accessible; the index is not official. No cast, ticket rules, or representative attendance evidence was added.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '將初觀劇日期、到場時間、號碼、座位、觀感限定為一位作者的搜尋索引後見回憶；A1st連結表只作二手日期／回數交叉參考。不可將號碼46推為官方抽票、排隊或座位制度；不可把熟人一句比較推為場館人數／人氣；不可推完整cast、成員工作、玩家必入坑或普遍Call反應。沒有新增成員候選／工作、人年、身份或日期presence，runtime／存檔／replay與凍結0.11不變，故事research-only。',
  evidence: [
    ...newSources.map((row) => `${paths.sources}#${row.id}`),
    ...newClaims.map((row) => `${paths.claims}#${row.id}`),
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-a1st-first-visit-retrospective',
    'docs/research/akb-2006-a1st-first-theater-visit-memory-h361.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only first-visit memory and community performance-index cross-reference; two sources, four claims and one group-only event, with no member or runtime data.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let updatedValidator = validator.replace(
  "requireValue(sources.length===1477&&claims.length===1490&&groupEvents.length===1113&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===348&&historyMatrix.counts.checks===347&&historyMatrix.counts.gap===330&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H360 exact totals must add three sources, four claims, two source-bounded events and one research-only check without changing member coverage');",
  "requireValue(sources.length>=1477&&claims.length>=1490&&groupEvents.length>=1113&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows>=348&&historyMatrix.counts.checks>=347&&historyMatrix.counts.gap>=330&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H360 source and member-coverage results must remain represented as later research is appended');"
);
required(updatedValidator !== validator, 'Could not relax the H360 historical snapshot assertion.');
const h361Check = `
check('H361 preserves one first-visit memory and a community stage-index cross-reference without inventing access or cast', () => {
 const memory=sources.find(x=>x.id==='AKB15-S1479'),index=sources.find(x=>x.id==='AKB15-S1480');
 const first=claims.find(x=>x.id==='AKB15-C1491'),arrival=claims.find(x=>x.id==='AKB15-C1492'),reaction=claims.find(x=>x.id==='AKB15-C1493'),schedule=claims.find(x=>x.id==='AKB15-C1494');
 const event=groupEvents.find(x=>x.id==='akb-2006-a1st-first-visit-retrospective'),row=historyMatrix.rows.find(x=>x.id==='H361');
 const report=readFileSync(resolve(root,'docs/research/akb-2006-a1st-first-theater-visit-memory-h361.md'),'utf8');
 requireValue(memory?.source_level==='D_retrospective_personal_blog_search_index_excerpt'&&memory?.published_at==='2008-01-08'&&memory?.retrieval_status.includes('Search-index excerpt only')&&memory?.claims.join('|')==='AKB15-C1491|AKB15-C1492|AKB15-C1493'&&memory?.observed_via.includes('not directly retrieved'),'H361 first-visit source must remain a later personal memory available through search index only');
 requireValue(index?.source_level==='D_fan_performance_report_link_index_directly_accessed'&&index?.url==='https://akb48.tobiiro.jp/A1st.html'&&index?.claims.join('|')==='AKB15-C1494'&&index?.observed_via.includes('not an official schedule'),'H361 schedule cross-reference must remain community-index evidence');
 requireValue(first?.event_date==='2006-01-07'&&first?.known_since==='2008-01-08'&&first?.source_ids.join('|')==='AKB15-S1479'&&arrival?.claim.includes('不證明官方售票')&&reaction?.claim.includes('並非人數統計')&&schedule?.event_date==='2006-01-07'&&schedule?.scope.includes('not establish'),'H361 claims must keep the remembered date, personal sequence, anecdotal reaction and index scope separate');
 requireValue(event?.event_date==='2006-01-07'&&event?.known_since==='2008-01-08'&&event?.member_ids.length===0&&event?.member_names_ja.length===0&&event?.source_ids.join('|')==='AKB15-S1479|AKB15-S1480'&&event?.claim_ids.join('|')==='AKB15-C1491|AKB15-C1492|AKB15-C1493|AKB15-C1494'&&event?.playability.startsWith('research_only')&&event?.scope_note.includes('Do not infer official ticketing'),'H361 event must remain a bounded group-only personal-memory record');
 requireValue(row?.year_range.includes('retrospective published 2008')&&row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.length===4&&row?.acceptance_contract.includes('不可把熟人一句比較推為場館人數')&&report.includes('research-only')&&report.includes('略去原文'),'H361 matrix and report must preserve the personal and non-sensitive limits');
 requireValue(sources.length===1479&&claims.length===1494&&groupEvents.length===1114&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===349&&historyMatrix.counts.checks===348&&historyMatrix.counts.gap===331&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H361 exact totals must add two sources, four claims, one group memory and one research-only check without changing member coverage');
});
`;
const anchor = '\nfunction validateH344ArtworkPresence';
required(updatedValidator.includes(anchor) && !updatedValidator.includes("check('H361 preserves one first-visit memory"), 'H361 validator insertion point is missing or already used.');
updatedValidator = updatedValidator.replace(anchor, `${h361Check}${anchor}`);

const report = `# H361 — 2006年1月Team A 1st個人初觀劇回憶

## 史料與邊界

一篇2008年1月8日的個人回顧，在搜尋索引中保存作者對兩年前首次到AKB48劇場的記憶，日期明指2006年1月7日。索引摘錄記作者早在劇場開幕後便想入場，當日約12:05到達、號碼為46、12:30開場、坐中央第四列，並記下13:00開演。作者表示原本打算先觀察，演出開始後很快投入；有關前排觀眾跟動作、朋友評論當天人較少等內容，均只是作者個人記錄／轉述，不能變成人數或粉絲普遍反應。

原始日記頁與它回憶的2006年舊文這次無法直讀，詳情只從搜尋索引見到。另一個現行A1st公演報告連結索引可直接閱讀，將2006年1月7日列為晝公演第25回及夜公演第26回。它是同好整理頁，不是官方節目表或逐場出席紀錄；只作日期／回數交叉參考，不能驗證作者所述13:00起演或座位。

本研究只保存安全且與首次入場有關的部分，略去原文對可辨識成員外貌與身體的評語。沒有把回憶中的無名演出人員映射到成員，亦不拆出任何個人成員題材。

## 對玩法的啟發（仍未實裝）

- **第一次去劇場不必等於立刻成為飯**：角色可能期待一段時間才抽到空、在家人／學業／工作安排後終於到秋葉原；亦可以只記得擠在人群的感受、看不慣現場應援、錯過或之後才去。這些都係匿名虛構角色的分支，不是該作者代表所有新飯。
- **入場細節要讓玩家感到「第一次」**：陌生樓層、手上的號碼、選坐或站的位置、隔壁觀眾跟不跟振付、歌曲響起後由觀察轉投入等，可以形成多條情緒路線。號碼46、12:30與13:00只屬該位作者的回憶，不能轉成票務規則、開場／演出固定時間或全場安排。
- **一場公演也可以有不同記憶**：有玩家可能只注意舞台，有人留意前排觀眾，也有人覺得同伴一句評論改變當晚氣氛；作品中的旁觀者意見應寫成該角色的感受，不能當成場館人氣數據。
- 無官方門票、抽選、整理券發放、場地容量、開演表、完整cast、觀眾統計或當時玩家所在地域資料。仍屬research-only，不能把其中任何一條選擇當作已跑通的遊戲規則。

## 本批數據與驗收

- 新增2來源（S1479–S1480）、4主張（C1491–C1494）與1個group-only個人初觀劇回憶記錄。
- 新增0成員候選／具名工作／人年／identity／日期presence。總庫1,479來源／1,494主張／1,114群體事件／4,147成員候選；421身份、1,011已核人年（完整分母unknown）、2,695日期事實。
- 矩陣349列（348 checks／331 gap／16 partial／2 reference／0 full）。指定研究驗證器結果記於output/r15-summary.json及output/r15/research-validation.json。
- Runtime仍為gap；遊戲程式、存檔／replay與v0.11凍結檔未改；所有玩家路線仍research-only。

## 來源

- [続もとすき日記「2年前のAKB48劇場」](https://motoski2007.hatenablog.com/entry/20080108/p1)：2008-01-08個人回顧；日期與片段只取自搜尋索引，原文頁及舊初觀劇文未直讀。
- [A1st「PARTYが始まるよ」公演報告連結索引](https://akb48.tobiiro.jp/A1st.html)：現行同好整理頁直接可讀；列出1/7兩場與report links，不能作官方日程或實到名單。
- [2006-01-27「初観劇。すべてが新鮮。」原鏈結](https://akb48.blog.fc2.com/blog-entry-2.html)：A1st索引的連結目標本輪重定向後無法存取；僅作待核線索，未納入H361計數。
`;

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.validator), updatedValidator, 'utf8');
writeFileSync(resolve(root, paths.report), report, 'utf8');
console.log(JSON.stringify({ backupDir, sourcesAdded: newSources.length, claimsAdded: newClaims.length, groupEventsAdded: 1, matrixRows: matrix.counts.rows }, null, 2));

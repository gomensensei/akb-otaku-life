import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json', claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json', memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json', roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H504-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) { const destination = resolve(root, backupDir, file.replaceAll('/', '__')); mkdirSync(dirname(destination), { recursive: true }); copyFileSync(resolve(root, file), destination); }
}
const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), matrix = json(p.matrix), summary = json(p.summary);
must(summary.latest_research_batch === 'H503' && summary.h503_validated === true, 'H504 requires finalized H503.');
must(sources.length === 2064 && claims.length === 2177 && events.length === 1551 && memberEvents.length === 5399, 'H504 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 490 && matrix.counts.checks === 489 && matrix.counts.gap === 472, 'H504 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2067') && !claims.some((x) => x.id === 'AKB15-C2185') && !matrix.rows.some((x) => x.id === 'H504'), 'H504 records already exist.');

sources.push({
  id: 'AKB15-S2067', title: 'AKB48 Official Blog：「椅子席」',
  url: 'https://ameblo.jp/akihabara48/entry-10012309078.html', archive_url: 'https://ameblo.jp/akihabara48/archive-200605.html',
  published_at: null, publication_date_status: 'The directly opened post body says 本日 and gives no exact timestamp; the official archive places it in May 2006. Preserve month precision.',
  retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_single_performance_seating_notice',
  observed_via: 'Directly opened the official AKB48 blog post and its May 2006 archive. For that day’s performance, the post states a capacity of 275 people and 88 chair seats. It says the fourth row’s chairs were placed closer together, reducing the gap from the row in front compared with usual, apologizes for inconvenience, and says the theater would continue trial-and-error with capacity and chair shape to reduce burden. It also mentions the June 4 UDX live and the pending Skirt, Hirari benefit as separate future notes. It does not give the exact post date, seat allocation/eligibility, attendance, standing-seat count, measurements or later configuration.',
  content_sensitivity: 'public_official_theater_capacity_and_seating_notice',
  rights_status: 'Metadata and concise paraphrase only; no images or full article text copied.', claims: ['AKB15-C2185'],
});
claims.push({
  id: 'AKB15-C2185',
  claim: 'AKB48 Official Blog〈椅子席〉記錄2006年5月某場劇場公演的公告容量為275人、椅子席共88席；當日第四排椅子排得較密，與前排距離比平常窄，官方為不便致歉並表示會繼續試驗場地容納方式與椅子形狀。文章只寫「本日」，官方月份檔案列於5月，故日期只記月份。公告沒有說座位如何分配、任何觀眾實際坐到哪裡、站席數、精確座距或其後配置。',
  source_ids: ['AKB15-S2067'], event_date: '2006-05', known_since: '2006-05',
  date_precision: 'Month only: article body says 本日 with no visible timestamp; the official archive establishes May 2006.',
  verification_status: 'official_contemporaneous_single_performance_layout_notice_directly_opened; allocation_and_actual_seat_use_unknown',
  scope: 'Record the stated one-performance capacity, chair count, fourth-row spacing notice and management’s ongoing layout trial. Do not calculate standing places by subtraction, infer total audience, reserved/accessibility eligibility, seat assignments, the layout at other shows, or the cause of the spacing choice.',
  claim_type: 'OFFICIAL_THEATER_SINGLE_PERFORMANCE_CAPACITY_AND_SEATING_NOTICE', module: 'THEATER_MEMBER_AND_FAN_CULTURE',
  sensitivity: 'normal', content_sensitivity: 'public_group_theater_access_layout_notice', rights_status: 'Concise paraphrase only.',
});
const eventId = 'akb-2006-theater-275-capacity-88-chairs-layout-trial';
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-05', known_since: '2006-05',
  kind: 'single_show_capacity_and_chair_layout_experiment',
  title: '單場座位配置試行：275人公告容量、88張椅子與較窄排距', venue: 'AKB48劇場',
  source_ids: ['AKB15-S2067'], claim_ids: ['AKB15-C2185'],
  verification_status: 'Official May 2006 blog post gives that day’s stated capacity and chair count and describes a tighter fourth-row arrangement; exact day, allocation, attendance and later layout are unknown.',
  actual_attendance: 'The post gives a stated capacity, not an attendance count. Actual audience, chair use and standing allocation are not reported.',
  seating: {
    stated_single_performance_capacity: 275,
    chair_seats: 88,
    fourth_row_notice: 'chairs closer than usual to the row in front; exact spacing unknown',
    management_response: 'apologized for inconvenience and said it would continue trial-and-error with capacity and chair shape',
    seat_assignment_or_eligibility: 'unknown',
    standing_seat_count: 'unknown; do not infer as capacity minus chairs',
    actual_use_or_attendance: 'unknown',
    other_show_layout: 'unknown',
  },
  playability: 'research_only; a fictional fan who prefers a chair or needs to avoid prolonged standing can use a dated seating notice to decide whether to investigate the show, ask about the actual seat process, attend with uncertain placement, pick another date, or skip. The notice does not reserve a chair, establish accessible seating, confirm an individual’s needs are met, or guarantee admission. A player who cares about personal space may note the tighter fourth row and choose differently. No runtime eligibility or seat assignment is implemented.',
  scope_note: 'One single-show layout notice, not permanent theater capacity or proof of overall attendance. Do not connect causally to the February women/children seat trial or May cheering complaints; those are distinct notices without an established link. The same post’s June 4 UDX schedule mention is not incorporated here because it is a separate future event.',
  related_event_ids: ['akb-2006-theater-women-children-seat-trial', 'akb-2006-theater-cheering-manners-and-safety-reminder'],
});
matrix.rows.push({
  id: 'H504', subject: '單場劇場容量275人、88張椅子與第四排間距試行', year_range: '2006-05',
  claim_ids: ['AKB15-C2185'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'one directly opened official May post / one claim / one group-only single-show seating event; stated capacity 275 and 88 chair seats; exact date, layout measurements, allocation and attendance unknown',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve this as one May 2006 show’s stated capacity (275), chair seats (88), tighter fourth-row spacing and ongoing layout experimentation. Do not derive standing capacity, actual attendance, seat allocation, reserved/accessibility status or a permanent layout. Fictional players may seek details, attend uncertainly, change dates or skip; no chair/admission is guaranteed. Keep separate from the H500 special-seat trial and H503 conduct notice; no causal link, named member, or runtime/save/replay/frozen v0.11 behavior claimed.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2067', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2185', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, 'docs/research/akb-2006-theater-seating-layout-h504.md'],
  note: 'The post is directly opened and listed in the May 2006 official archive. Its text says 本日 without an exact date; layout use and following configuration remain unknown.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = `# H504研究稿｜2006年劇場單場椅席配置與舒適度試驗

## 史料與單場配置

AKB48 Official Blog〈椅子席〉在2006年5月官方檔案中。文章稱「本日」公演的公告容量為275人、合共88張椅子；第四排椅子排得較緊，與前排的間距比平常窄。官方為不便致歉，並說會繼續就劇場容納方式與椅子形狀作試驗，以減少對觀眾造成的不便。

原文正文沒有精確日期；本筆只記2006年5月，不以相鄰文章或entry ID猜日子。這是單場配置公告，不能代表當年每場都採同一座位數或排距。容量275及椅子88是官方列數，不能逕自以減法算成站席數：文章沒說各類區域是否完全相加、如何劃分或實際坐滿多少人。也沒有售票／抽選、座位分配、輪椅／無障礙資格、觀眾數或使用回報。

來源A：<https://ameblo.jp/akihabara48/entry-10012309078.html>；官方2006年5月檔案：<https://ameblo.jp/akihabara48/archive-200605.html>。兩頁已直接開啟；文章timestamp不可見。

## 群體事件與成員範圍

新增AKB15-S2067、AKB15-C2185、1個group-only單場配置事件及H504矩陣缺口；沒有成員候選／身份／人年／日期presence新增。同一文章另提到6月4日UDX活動及《スカート、ひらり》特典，但那是不同未來事件，沒有混入本座席事件。

## 遊戲敘事研究稿（research-only）

- 玩家若較適合坐著觀演，可在公告後查詢當日座席安排、接受位置未知而考慮入場，或改日再看。公告提供椅子數不等於玩家可預留／抽到椅子，亦不證明劇場有無障礙席。
- 對空間較敏感的玩家，可以考慮公告所述第四排較密，改選其他日期、只在家看資料或乾脆略過；這是個人取捨，不代表所有觀眾都覺得不舒服。
- 家人或同行者可能因此討論是否值得遠行，工作／學校時間、交通和當日票務也會一併影響選擇；也可以只在日後讀到官方回顧。

不能把此段寫成劇場長期275容量、88個保證座位、人人按身體需要獲安排位置、擁擠傷人或成功入場率。H500女性／兒童試席和H503應援秩序提醒是相鄰主題，但沒有證據顯示它們與本單場配置互為因果。內容未接入runtime，亦未實玩。

## 未知與邊界

- 文章確切日、當日公演種類／時段、275容量計算口徑與實際觀眾數unknown。
- 88張椅子的分布、是否保留／預留、當日實際使用及其餘席位類型unknown；不以275減88推算站席。
- 第四排的精確距離、為何採此擺法、是否出現投訴、日後配置改變日期與結果unknown。
- 無障礙設施、輪椅席、特別座位需求流程、入場抽選規則與票價未見於此篇。

## H504驗收界線

新增1份官方來源、1項主張、1個group-only單場事件及1筆矩陣研究缺口；沒有成員／人年／日期presence新增。未改runtime、存檔、replay或凍結v0.11；研究驗證不等於已實玩。`;
write('docs/research/akb-2006-theater-seating-layout-h504.md', report);

let validator = read(p.validator);
const allowToken = "'H503']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H503 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H503','H504']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H503')", "researchSummary.latest_research_batch==='H503'||researchSummary.latest_research_batch==='H504')");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H503'&&", "(researchSummary.latest_research_batch==='H503'||researchSummary.latest_research_batch==='H504')&&");
validator = validator.replace("sources.length===2064&&claims.length===2177&&groupEvents.length===1551&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===490&&historyMatrix.counts.checks===489&&historyMatrix.counts.gap===472", "sources.length>=2064&&claims.length>=2177&&groupEvents.length>=1551&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=490&&historyMatrix.counts.checks>=489&&historyMatrix.counts.gap>=472");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H504 "), 'H504 validator insertion point missing or already present.');
const acceptance = `check('H504 preserves the one-show 275-person/88-chair notice without inferring standing count or accessibility allocation',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2067'),c=claims.find(x=>x.id==='AKB15-C2185'),e=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H504'),report=readFileSync(resolve(root,'docs/research/akb-2006-theater-seating-layout-h504.md'),'utf8');
 requireValue(s?.source_level==='A_official_contemporaneous_single_performance_seating_notice'&&s?.retrieval_status==='direct_official_post_and_month_archive_opened'&&s?.published_at===null&&s?.url.includes('entry-10012309078.html'),'H504 uses the directly opened official seating post with its exact day unknown.');
 requireValue(c?.event_date==='2006-05'&&c?.claim.includes('275人')&&c?.claim.includes('88席')&&c?.claim.includes('只記月份')&&c?.claim.includes('沒有說座位如何分配'),'H504 preserves stated counts and refuses to infer allocation or a day.');
 requireValue(e?.member_ids.length===0&&e?.seating?.stated_single_performance_capacity===275&&e?.seating?.chair_seats===88&&e?.seating?.standing_seat_count.includes('do not infer')&&e?.seating?.actual_use_or_attendance==='unknown'&&e?.related_event_ids?.includes('akb-2006-theater-women-children-seat-trial'),'H504 remains a single show group-only notice with no derived standing capacity or access guarantee.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('不等於玩家可預留／抽到椅子')&&report.includes('未實玩'),'H504 remains research-only without seat or runtime guarantees.');
 requireValue(sources.length===2065&&claims.length===2178&&groupEvents.length===1552&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===491&&historyMatrix.counts.checks===490&&historyMatrix.counts.gap===473,'H504 adds one source/claim/group event/matrix gap without member/year/date-presence additions.');
 requireValue(researchSummary.latest_research_batch==='H504'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h504_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H504 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H504'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H504 adds the official May 2006 notice for one theater performance: stated capacity 275, 88 chair seats, a tighter fourth-row arrangement and ongoing layout experimentation. Exact day, allocation, standing layout and actual seat use are unknown. Group-only research; no runtime changes.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h504_runtime_changed = false;
for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H504', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

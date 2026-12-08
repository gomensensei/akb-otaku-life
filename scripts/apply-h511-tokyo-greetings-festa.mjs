import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const sourceId = 'AKB15-S2076';
const claimAnnouncement = 'AKB15-C2195';
const claimParticipation = 'AKB15-C2196';
const eventId = 'akb-2006-tokyo-greetings-festa-pc-only-application';
const reportPath = 'docs/research/akb-2006-tokyo-greetings-festa-pc-application-h511.md';
const backupDir = 'output/r15/backups/H511-2026-11-18-preapply';
const backupFiles = [...Object.values(p), 'data/research/2026-10-25-akb-milestones/member-events.json', 'data/research/2026-10-25-member-chronology/staged-members.json', 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
if (!existsSync(resolve(root, backupDir))) mkdirSync(resolve(root, backupDir), { recursive: true });
for (const path of backupFiles) {
  const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
  if (!existsSync(destination)) {
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events);
const coverage = json(p.coverage), matrix = json(p.matrix), summary = json(p.summary);
const chronology = sources.find((x) => x.id === 'AKB15-S308');
must(summary.latest_research_batch === 'H510' && summary.h510_validated === true, 'H511 requires finalized H510.');
must(sources.length === 2073 && claims.length === 2187 && events.length === 1556 && matrix.counts.rows === 497 && matrix.counts.checks === 496 && matrix.counts.gap === 479, 'H511 corpus baseline changed.');
must(chronology?.current_access_url === 'https://www.akb48.co.jp/about/chronicle/' && chronology.claims.includes('AKB15-C2191'), 'H511 requires the existing directly reopened official Chronicle record.');
must(!sources.some((x) => x.id === sourceId) && !claims.some((x) => [claimAnnouncement, claimParticipation].includes(x.id)) && !events.some((x) => x.id === eventId) && !matrix.rows.some((x) => x.id === 'H511') && !existsSync(resolve(root, reportPath)), 'H511 records already exist.');

sources.push({
  id: sourceId,
  title: 'AKB48 Official Blog：あいさつサポーター！',
  url: 'https://ameblo.jp/akihabara48/entry-10014137762.html',
  published_at: null,
  publication_date_status: 'The directly opened article body does not display its publication timestamp; it announces the event dated July 9, 2006.',
  retrieved_at: '2026-11-18',
  retrieval_status: 'direct official blog post opened; article date metadata not exposed in retrieved body',
  source_level: 'A_official_contemporaneous_event_announcement',
  observed_via: 'Directly opened the AKB48 Official Blog post. It announces AKB48 as greeting supporters for the first Tokyo あいさつフェスタ: July 9, 2006 at Tokyo Gymnasium, doors 12:30, start 14:00, planned finish 16:00, free admission with advance website registration. The application form supports PCs only and does not accept mobile-device applications; registration closes once capacity is reached. It lists 20 named supporters as planned. This establishes the announcement and access terms, not the final lineup, an individual fan’s application result, the capacity or the registration deadline.',
  content_sensitivity: 'public_group_event_and_historical_access_terms',
  rights_status: 'Metadata and concise factual paraphrase only; no images or long passages copied.',
  claims: [claimAnnouncement],
});

claims.push({
  id: claimAnnouncement,
  claim: 'AKB48 Official Blog公告稱，AKB48將以あいさつサポーター身份參加東京都主辦的第1回東京あいさつフェスタ，活動日期為2006-07-09、會場東京体育館，12:30開場、14:00開始、預計16:00結束；免費入場但須預先透過網站申請，申請表只支援PC、不能由手機申請，額滿即截止。公告列出20名預定supporters；這是計劃名單，不足以確認當晚每人實際出席。登記容量、關閉時間、申請成功率、個人申請結果與現場總人數未公布。',
  source_ids: [sourceId],
  event_date: '2006-07-09',
  known_since: null,
  date_precision: 'The official announcement gives the event date and schedule; the article publication timestamp and registration deadline are not displayed.',
  verification_status: 'official_contemporaneous_announcement_directly_opened; announced schedule and access terms; individual as-run attendance not established',
  scope: 'Keep free admission distinct from required advance registration and PC-only application. The 20 people are announced as planned supporters, not a verified as-run cast. Do not infer application odds, exact capacity, deadline, walk-in acceptance, total attendees or an individual fan’s outcome.',
  claim_type: 'OFFICIAL_FREE_EVENT_PC_ONLY_ADVANCE_REGISTRATION_ANNOUNCEMENT',
  module: 'FAN_ACCESS_AND_REGIONAL_EVENTS',
  sensitivity: 'public_group_event',
  content_sensitivity: 'public_event_access_terms',
  rights_status: 'Concise paraphrase only; no full source text or images copied.',
});

claims.push({
  id: claimParticipation,
  claim: 'AKB48官方Chronicle把2006-07-09記為第1回東京あいさつフェスタ，並稱AKB48獲選為あいさつサポーター及參加活動；年表只確認團體參與，不補足個別成員實際出席名單或現場內容。',
  source_ids: ['AKB15-S308'],
  event_date: '2006-07-09',
  known_since: null,
  date_precision: 'The current official retrospective chronology directly lists the event on July 9, 2006; the chronology publication date is unknown.',
  verification_status: 'current_official_retrospective_chronicle_directly_opened_2026-11-18; confirms group participation only',
  scope: 'Use as confirmation that the event was attended by AKB48 at group level. It does not confirm every announced supporter appeared, the running order, individual fan access or a participant count.',
  claim_type: 'OFFICIAL_CHRONICLE_GROUP_PARTICIPATION',
  module: 'FAN_ACCESS_AND_REGIONAL_EVENTS',
  sensitivity: 'public_group_event',
  content_sensitivity: 'public_group_event_history',
  rights_status: 'Concise paraphrase only; no official site text or media copied.',
});
chronology.claims.push(claimParticipation);
chronology.observed_via += ' The July 2006 entry also directly confirms AKB48 participated in the July 9 first Tokyo greetings Festa after being selected as greeting supporters; the entry is group-level and does not confirm the planned individual lineup.';
chronology.retrieval_status += '; July 9 group-level greetings Festa participation entry observed';

events.push({
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-07-09',
  known_since: '2006-07-09',
  kind: 'public_greetings_festival_free_but_pc_only_advance_application',
  title: '免費但須預先用PC申請：第1回東京あいさつフェスタ',
  venue: '東京体育館',
  source_ids: [sourceId, 'AKB15-S308'],
  claim_ids: [claimAnnouncement, claimParticipation],
  verification_status: 'official contemporaneous announcement directly opened; official retrospective chronology confirms AKB48 group participation; the 20-member supporter list is announced as planned, not confirmed as-run attendance',
  actual_attendance: 'The official Chronicle confirms AKB48 participated. The blog listed 20 planned supporters but does not provide an as-run cast; event audience count and the player’s application/entry outcome are unknown.',
  group_relation: 'AKB48 was selected as greeting supporters for the Tokyo metropolitan kickoff event. The announcement describes a public greetings initiative and a planned 20-member contingent; the official retrospective confirms group participation without naming attendees.',
  planned_members_ja: ['秋元才加','板野友美','大江朝美','大島麻衣','大島優子','奥真奈美','小野恵令奈','河西智美','小嶋陽菜','小林香菜','篠田麻里子','高橋みなみ','中西里菜','成田梨紗','早野薫','平嶋夏海','前田敦子','増山加弥乃','峯岸みなみ','宮澤佐江'],
  official_schedule: { doors_open: '12:30', start: '14:00', planned_end: '16:00', date: '2006-07-09' },
  access: {
    admission_fee: 'free',
    advance_registration_required: true,
    application_channel: 'event website',
    application_form_device_support: 'PC only; mobile devices cannot submit',
    registration_closes_when: 'capacity reached',
    exact_capacity: 'unknown',
    application_deadline: 'unknown',
    walk_in_acceptance: 'unknown',
    player_application_or_entry_result: 'unknown',
  },
  playability: 'research_only; an eligible fictional player can notice the free event, seek access to a PC before capacity is reached, ask to use a household/school/work PC if appropriate, or decide that their shift, school, care duties, travel or lack of PC access makes applying impractical. A mobile-only route cannot submit through the announced form; an alternative PC route is a player possibility, not an evidenced event procedure. The player may skip it, learn later that AKB48 participated, or remember the application barrier without a penalty. No application odds, deadline, capacity, walk-in entry, actual individual lineup, member contact, or player success is guaranteed. This content has not been connected to runtime.',
  scope_note: 'Use the official announcement for access rules and planned-member names only; use the current official Chronicle for group-level participation. Preserve the date and schedule, but leave publication timestamp, registration capacity/deadline, as-run individual cast and fan outcome unknown. Do not generate member attendance/year rows from a planned cast.',
});

const matrixRow = {
  id: 'H511', subject: '第1回東京あいさつフェスタ：免費活動、PC限定預先申請與團體參與', year_range: '2006-07-09',
  claim_ids: [claimAnnouncement, claimParticipation], claim_source: p.claims,
  research_status: 'one directly opened official announcement and one reused directly reopened official Chronicle; free admission but advance PC-only web application; 20 supporters planned; group participation confirmed; no individual as-run cast or player outcome',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep free admission distinct from mandatory advance registration and the PC-only web form. Preserve the application-close-at-capacity wording while leaving capacity, deadline, odds and walk-in access unknown. The 20 names are planned supporters only; the Chronicle confirms AKB48 group participation but no final individual lineup. No member/year/date-presence row or runtime, save/replay, or frozen-v0.11 change. Research-only.',
  evidence: [`${p.sources}#${sourceId}`, `${p.sources}#AKB15-S308`, `${p.claims}#${claimAnnouncement}`, `${p.claims}#${claimParticipation}`, `${p.events}#${eventId}`, reportPath],
  note: 'A free event can still have a technology and timing barrier: use PC-only advance registration as a fictional access decision, not as proof of an individual fan’s outcome or universal 2006 device access.',
};
matrix.rows.push(matrixRow);
matrix.date = '2026-11-18';
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const report = `# H511研究稿｜第1回東京あいさつフェスタ與PC限定預先申請

## 官方公告與團體參與

AKB48 Official Blog〈あいさつサポーター！〉直接開啟後，公告 AKB48 將以あいさつサポーター身份參加「第１回東京あいさつフェスタ」。公告給出 2006-07-09、東京体育館、12:30 開場、14:00 開始及預計 16:00 結束；免費入場但必須預先透過網站登記。申請表只支援 PC，不能用手機申請；額滿即停止受理。頁面列出 20 名預定 supporters，但沒有提供活動結束後的個別實際出席名單。AKB48 現行官方 Chronicle 另外確認團體在當日參加，不補足個人名單。

公告發文時間、申請容量、確實截止日、申請成功率、現場觀眾總數及 walk-in 規則均未核實。免費只代表公告所列入場費為免費，不能推成沒有交通／時間成本或人人可直接到場。搜尋到的一位觀眾網誌原頁同樣回傳 cache miss；其索引摘錄不足以確認完整流程，所以本批不把個人節目記憶或曲目當成史實入庫。

## 玩家路徑研究草案（research-only）

- 玩家早期接觸到活動消息時，可以嘗試找一部可用 PC，在額滿前完成申請；若家中、學校或工作地點有可用電腦，也可考慮是否有空檔處理。這些是虛構玩家可能的渠道，不是官方提供的替代申請安排。
- 只有手機、沒有可用 PC 的玩家不能透過公告所述表格申請；可以詢問身邊人能否借用 PC、把時間花在其他活動、略過，或多年後得知 AKB48 有參與。任何借用、上網場所或工作電腦都是玩家處境，不當成活動保證或當年普遍擁有的科技條件。
- 學生、輪班者、照顧者、外縣市居民可能受到申請時間、學校／雇主安排與交通限制；由實際角色條件決定分支，不硬編截止日期、排隊速度、費用、申請中選機率或入場成功率。拒絕／錯過不扣粉絲度，也不會引起成員對玩家的私人回應。

## 名單與資料邊界

公告所列20人存為「預定名單」，而活動事件仍是 group-only。官方年表只證明 AKB48 團體參與，不證明20人全部到場；因此不把預定名單當現場演出陣容，不新增成員候選、人年或日期presence。此批為1份新公告、1份既有官方Chronicle重用、2項主張、1個group-only事件、1列矩陣缺口；沒有runtime、存檔、replay或UI實作。研究驗收不是遊戲實玩證據。

## 來源

- [AKB48 Official Blog：あいさつサポーター！](https://ameblo.jp/akihabara48/entry-10014137762.html)：公告原文直接開啟，日期與報名規則如上；本文擷取未顯示刊登時間。
- [AKB48 官方 Chronicle](https://www.akb48.co.jp/about/chronicle/)：現行年表直接開啟，2006年7月9日條目確認 AKB48 以問候活動支持者身份參與；只作團體層級確認。
- [搜尋索引中的一位觀眾網誌](https://rero9126.hatenablog.com/entry/20060709/asyoulike)：搜尋結果可見題名／少量摘錄；直接讀取回傳 cache miss，本批未使用其個別節目或曲目細節。
`;
write(reportPath, report);

let validator = read(p.validator);
must(!validator.includes("check('H511 "), 'H511 validator check already exists.');
const h510OldTail = "researchSummary.latest_research_batch==='H510')&&researchSummary.latest_batch_runtime_changed";
const h510TailCount = validator.split(h510OldTail).length - 1;
must(h510TailCount >= 10, `Expected historical H510 runtime allowlists; found ${h510TailCount}.`);
validator = validator.replaceAll("'H510']", "'H510','H511']");
validator = validator.replace("'H509','H510'].includes(researchSummary.latest_research_batch)?'2026-11-18'", "'H509','H510','H511'].includes(researchSummary.latest_research_batch)?'2026-11-18'");
validator = validator.replaceAll(h510OldTail, "researchSummary.latest_research_batch==='H510'||researchSummary.latest_research_batch==='H511')&&researchSummary.latest_batch_runtime_changed");
validator = validator.replace("researchSummary.latest_research_batch==='H510'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h510_runtime_changed===false", "(researchSummary.latest_research_batch==='H510'||researchSummary.latest_research_batch==='H511')&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h510_runtime_changed===false");
validator = validator.replace('coverageRaw.counts.source_member_event_candidate_rows===5404', 'coverageRaw.counts.source_member_event_candidate_rows===memberEvents.length');
validator = validator.replace('sources.length===2073&&claims.length===2187&&groupEvents.length===1556&&memberEvents.length===5404', 'sources.length>=2073&&claims.length>=2187&&groupEvents.length>=1556&&memberEvents.length>=5404');
validator = validator.replace('historyMatrix.counts.rows===497&&historyMatrix.counts.checks===496&&historyMatrix.counts.gap===479', 'historyMatrix.counts.rows>=497&&historyMatrix.counts.checks>=496&&historyMatrix.counts.gap>=479');
const h511Check = `check('H511 keeps the Tokyo Greetings Festa free-but-PC-only application, planned cast and group-only attendance separate',()=>{
 const s=sources.find(x=>x.id==='${sourceId}'),chron=sources.find(x=>x.id==='AKB15-S308'),c1=claims.find(x=>x.id==='${claimAnnouncement}'),c2=claims.find(x=>x.id==='${claimParticipation}'),e=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H511'),report=readFileSync(resolve(root,'${reportPath}'),'utf8');
 requireValue(s?.source_level==='A_official_contemporaneous_event_announcement'&&s?.published_at===null&&s?.retrieval_status.includes('direct official blog post opened')&&s?.url==='https://ameblo.jp/akihabara48/entry-10014137762.html','H511 must preserve the directly opened official announcement and unknown publication timestamp.');
 requireValue(c1?.event_date==='2006-07-09'&&c1?.claim.includes('免費')&&c1?.claim.includes('只支援PC')&&c1?.claim.includes('20名預定')&&c2?.source_ids.includes('AKB15-S308')&&c2?.claim.includes('只確認團體參與'),'H511 claims must distinguish the announced access terms and planned list from official group-level participation.');
 requireValue(chron?.claims.includes('${claimParticipation}')&&e?.member_ids.length===0&&e?.member_names_ja.length===0&&e?.planned_members_ja.length===20&&e?.access?.admission_fee==='free'&&e?.access?.advance_registration_required===true&&e?.access?.application_form_device_support.includes('PC only')&&e?.access?.exact_capacity==='unknown'&&e?.access?.application_deadline==='unknown'&&e?.playability.startsWith('research_only'),'H511 must preserve planned names separately and not invent capacity, deadline, player result or runtime content.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('免費入場但必須預先透過網站登記')&&report.includes('不把預定名單當現場演出陣容')&&report.includes('未使用其個別節目或曲目細節'),'H511 report and matrix stay research-only and source-bounded.');
 requireValue(sources.length===2074&&claims.length===2189&&groupEvents.length===1557&&memberEvents.length===5404&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===498&&historyMatrix.counts.checks===497&&historyMatrix.counts.gap===480,'H511 adds one source, two claims, one group event and one matrix gap with no member/identity/year/date-presence additions.');
 requireValue(researchSummary.latest_research_batch==='H511'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h511_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H511 leaves runtime, save/replay and frozen v0.11 unchanged.');
});
`;
const h510Start = validator.indexOf("check('H510 keeps Ooe’s birthday performance fan report");
must(h510Start >= 0, 'H510 check insertion point not found.');
validator = validator.slice(0, h510Start) + h511Check + '\n' + validator.slice(h510Start);

summary.latest_research_batch = 'H511';
summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_runtime_changed = false;
summary.latest_batch_runtime_changed = false;
summary.h511_runtime_changed = false;
summary.latest_research_batch_note = 'H511 records the 2006 Tokyo Greetings Festa: the directly opened official notice specifies free admission with required PC-only advance web application, an announced 20-person planned supporter list, and a capacity-based registration close; a reused official Chronicle confirms AKB48 group participation, not individual attendance. Capacity, deadline, odds and individual fan result remain unknown.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 1, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.current_history_matrix = { ...matrix.counts };
summary.h511_validated = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.coverage, coverage], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H511', sourceAdded: sourceId, sourceReused: 'AKB15-S308', claims: [claimAnnouncement, claimParticipation], groupEvent: eventId, matrix: matrix.counts, runtimeChanged: false, backup: backupDir }, null, 2));

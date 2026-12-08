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
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H500-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) {
    const destination = resolve(root, backupDir, file.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, file), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), matrix = json(p.matrix), summary = json(p.summary);
must(summary.latest_research_batch === 'H499' && summary.h499_validated === true, 'H500 requires finalized H499.');
must(sources.length === 2060 && claims.length === 2172 && events.length === 1547 && memberEvents.length === 5399, 'H500 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 486 && matrix.counts.checks === 485 && matrix.counts.gap === 468, 'H500 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2063') && !claims.some((x) => x.id === 'AKB15-C2180') && !matrix.rows.some((x) => x.id === 'H500'), 'H500 records already exist.');

sources.push({
  id: 'AKB15-S2063',
  title: 'AKB48 Official Blog：「女性・児童専用席」',
  url: 'https://ameblo.jp/akihabara48/entry-10009015757.html',
  archive_url: 'https://ameblo.jp/akihabara48/archive-200602.html',
  published_at: null,
  publication_date_status: 'The directly opened article says 本日 but exposes no posting timestamp; the official archive places it in February 2006. The event/post day is kept at month precision.',
  retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_theater_access_trial_notice',
  observed_via: 'Directly opened the official AKB48 blog page and its February 2006 archive. The post says recent crowding made the standing area unsafe for women and small children, so 10 women/child-only seats would be trialed that day. Men could use any unoccupied special seats only at the 19:00 performance start. It provides no exact date in the body, total theater capacity, entry rules, seat take-up, actual use or later policy history.',
  content_sensitivity: 'public_official_theater_access_and_crowd_safety_notice',
  rights_status: 'Metadata and concise paraphrase only; no images or full article text copied.',
  claims: ['AKB15-C2180'],
});

claims.push({
  id: 'AKB15-C2180',
  claim: 'AKB48 Official Blog〈女性・児童専用席〉稱因近期劇場擁擠，女性及小孩在站立區可能看不到公演，亦有被踩腳的危險，故當日試行10個女性／兒童專用座位；若19時公演開始時仍有空位，男性觀眾才可使用。正文只寫「本日」，官方檔案將文章列於2006年2月，故日期只記月份；帖文沒有證明座位實際使用、整體容量、該安排往後是否延續或任何玩家取得座位。',
  source_ids: ['AKB15-S2063'], event_date: '2006-02', known_since: '2006-02',
  date_precision: 'Month only: direct article says 本日 without a visible timestamp; the official archive confirms February 2006. Do not infer a specific calendar day from secondary citation metadata.',
  verification_status: 'official_contemporaneous_trial_notice_directly_opened; exact_day_and_actual_seat_use_unknown',
  scope: 'Preserve the 10-seat trial, stated crowd-safety rationale, intended women/small children, and conditional male access only if seats remain at the 19:00 start. Do not infer a full accessibility policy, complete eligibility definition, total capacity, entry success, demand or later continuation.',
  claim_type: 'OFFICIAL_THEATER_ACCESS_AND_SAFETY_TRIAL_NOTICE', module: 'THEATER_MEMBER_AND_FAN_CULTURE',
  sensitivity: 'normal', content_sensitivity: 'public_group_theater_access_policy', rights_status: 'Concise paraphrase only.',
});

const eventId = 'akb-2006-theater-women-children-seat-trial';
must(!events.some((x) => x.id === eventId), 'H500 event already exists.');
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2006-02', known_since: '2006-02', kind: 'trial_women_and_children_seating_for_crowd_safety',
  title: '劇場擁擠中的10席試行：女性・児童専用席', venue: 'AKB48劇場',
  source_ids: ['AKB15-S2063'], claim_ids: ['AKB15-C2180'],
  verification_status: 'Official February 2006 blog post directly reports a same-day trial of 10 women/children seats and a conditional release of empty seats to men at 19:00. The post body does not show an exact day or outcome.',
  actual_attendance: 'No seat-use count, overall audience count, named attendee or actual male use of any released seat is reported.',
  access: {
    trial_seat_count: 10,
    stated_intended_users: 'women and people accompanied by small children, using the historical wording of the notice',
    stated_reason: 'recent crowding; the post says women and small children in standing space could have poor visibility and risk having their feet stepped on',
    male_fallback: 'only if seats remain unoccupied at the 19:00 performance start; no guarantee or seat count is given',
    relation_to_ticket_entry: 'the notice does not explain whether or how these seats interact with the general ticket process',
    total_theater_capacity: 'not given in this notice',
    actual_seat_use: 'unknown',
    future_policy: 'unknown',
  },
  playability: 'research_only; a fictional young fan attending with a guardian or a woman who does not want to stand may notice the dated trial, check the day’s actual ticket/access notice, and decide whether to try, choose another day, or skip. A male fan may wait to see whether seats remain at 19:00 only if the contemporaneous notice applies; he cannot reserve or count on one. Other players can hear about the policy later or never encounter it. Age, companion, physical comfort and schedule can shape a route, but no entry, seat or safety outcome is guaranteed. No runtime behavior is implemented.',
  scope_note: 'One group-only policy trial, not a named-member appearance or proof of a permanent gender/age policy. The source explains a crowd-safety rationale; it does not give the exact date, complete ticket process, all eligibility details, total capacity, attendance, or evidence that the trial continued. Keep the historical term 女性・児童専用席 in metadata without treating children or women as a homogeneous player type.',
});

matrix.rows.push({
  id: 'H500', subject: '2006年劇場女性・児童専用席10席試行與19時空位條件', year_range: '2006-02',
  claim_ids: ['AKB15-C2180'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'one directly opened official February 2006 access/safety notice; 10-seat trial and conditional 19:00 male fallback; exact day, actual use and continuation unknown; group-only',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the official notice’s crowding/safety rationale, trial count of 10, stated intended users (women and people with small children), and the condition that men may use seats only when seats remain at the 19:00 start. Keep exact event day, overall capacity, ticket interaction, actual use, player awareness and later policy unknown. Allow fictional paths for accompanied children, women who prefer a seat, male fans who may wait for genuinely unused seats, and people who skip or learn later; no access, successful entry or safety outcome is guaranteed. Group-only, research-only; no runtime/save/replay/frozen v0.11 claim.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2063',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2180',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2006-theater-women-children-seats-h500.md',
  ],
  note: 'The official article and its February archive are directly opened. The article body says 本日 but has no visible timestamp; store only 2006-02, notwithstanding secondary citation pages that assign a specific day.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = `# H500研究稿｜2006年劇場女性・児童專用席試行

## 史料與時間精度

AKB48 Official Blog〈女性・児童専用席〉直接記錄劇場近日較擠，女性或小孩在站立區可能看不到公演，亦可能被踩腳，官方因此「本日」試行10個女性・児童專用席。若19時公演開始時仍有空位，男性觀眾才可使用。原頁正文未顯示發文日期；官方2006年2月文章檔案列出此文，因此本索引只記「2006年2月」，不把二手條目所寫的單日轉作官方正文可見的精確日期。

官方帖文指出「最近女性觀眾較多」及「本日有多名女性購票」，這是作者當時的觀察，沒有全體觀眾統計，不能推為粉絲人口比例。10席是當日試行安排，不是劇場總容量；19時空位條件亦不代表男性一定有座位。文章未交代一般購票／抽選流程、特殊席如何分配、最後使用了幾席或後續政策。

來源A：<https://ameblo.jp/akihabara48/entry-10009015757.html>；官方月份檔案：<https://ameblo.jp/akihabara48/archive-200602.html>。兩頁均已直接開啟；原文及檔案不提供精確日時間戳。

## 群體事件與成員範圍

新增AKB15-S2063、AKB15-C2180、1個group-only劇場政策事件及H500研究矩陣列；新增0成員候選、身份、人年或日期presence。它是空間／安全安排，不證明特定成員出演、某位粉絲入場或此制度永久延續。

## 遊戲敘事研究稿（research-only）

- 一位未成年粉絲要與照顧者協調交通、票務及當日安排；即使符合公告所稱對象，仍需核實實際購票與席位流程，不能預設必定入場。
- 一位成年女性玩家可能因站立區擁擠而考慮試坐，也可以因不熟悉劇場安排、時間或交通而改日再來。這是玩家選擇，不代表女性都感到不安或都需要特別席。
- 男性玩家可能只在19時開演時確認有沒有空席；若沒有空位，便按原有可行選擇觀演、另日再試或離開。來源沒有保留座位或保證空位的規則。
- 身體舒適度、家庭陪同、當日工作／學校時間與是否抽中一般門票可影響故事路線；亦可完全略過、事後才聽說，或從未注意這項短期試行。

這些路線是原創玩家情境，不是對當年觀眾人口或玩家取得座位的史實描述，也尚未接入runtime。事件未與已知入場抽選制度相連，因官方這篇帖文沒有說明兩者如何配合。

## 未知與邊界

- 文章精確發文日、該日公演場次之外的適用範圍、特殊座位申請／分配方法unknown。
- 10席實際使用量、男性是否使用空位、總座位／總容量及整體售票結果unknown。
- 這是單日試行記錄，往後是否持續、修改或停止unknown；不能把它概括為長期政策。
- 女性／兒童用語按官方歷史公告保留；不能由此推斷任何玩家的性別認同、身體狀況、家庭支持或對擁擠的主觀反應。

## H500驗收界線

新增1來源、1主張、1個group-only事件及1筆研究矩陣缺口；無成員、人年、日期presence、runtime、存檔、replay或凍結v0.11變動。研究驗證器只驗索引及凍結版本完整性，不能證明玩法已完成或實玩。`;
write('docs/research/akb-2006-theater-women-children-seats-h500.md', report);

let validator = read(p.validator);
const allowToken = "'H499']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H499 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H499','H500']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H499')", "researchSummary.latest_research_batch==='H499'||researchSummary.latest_research_batch==='H500')");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H499'&&", "(researchSummary.latest_research_batch==='H499'||researchSummary.latest_research_batch==='H500')&&");
validator = validator.replace("sources.length===2060&&claims.length===2172&&groupEvents.length===1547&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===486&&historyMatrix.counts.checks===485&&historyMatrix.counts.gap===468", "sources.length>=2060&&claims.length>=2172&&groupEvents.length>=1547&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=486&&historyMatrix.counts.checks>=485&&historyMatrix.counts.gap>=468");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H500 "), 'H500 validator insertion point missing or already present.');
const acceptance = `check('H500 keeps the official 10-seat women/children trial, conditional 19:00 fallback, month-level date and group-only research boundary',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2063'),c=claims.find(x=>x.id==='AKB15-C2180'),e=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H500'),report=readFileSync(resolve(root,'docs/research/akb-2006-theater-women-children-seats-h500.md'),'utf8');
 requireValue(s?.source_level==='A_official_contemporaneous_theater_access_trial_notice'&&s?.retrieval_status==='direct_official_post_and_month_archive_opened'&&s?.published_at===null&&s?.url.includes('entry-10009015757.html')&&s?.archive_url.includes('archive-200602.html'),'H500 uses the directly opened official post and monthly archive while keeping its timestamp unknown.');
 requireValue(c?.event_date==='2006-02'&&c?.date_precision.includes('Month only')&&c?.claim.includes('10個女性／兒童專用座位')&&c?.claim.includes('19時公演開始時仍有空位')&&c?.claim.includes('只記月份'),'H500 preserves month precision, seat count and conditional fallback.');
 requireValue(e?.member_ids.length===0&&e?.event_date==='2006-02'&&e?.access?.trial_seat_count===10&&e?.access?.male_fallback.includes('only if seats remain')&&e?.access?.actual_seat_use==='unknown'&&e?.access?.future_policy==='unknown'&&e?.playability.includes('research_only'),'H500 keeps group-only access facts and unknown take-up/policy.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('不證明特定成員出演')&&report.includes('未接入runtime'),'H500 remains research-only, without a fabricated member presence or playable implementation.');
 requireValue(sources.length===2061&&claims.length===2173&&groupEvents.length===1548&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===487&&historyMatrix.counts.checks===486&&historyMatrix.counts.gap===469,'H500 adds one source, claim, group event and matrix gap only.');
 requireValue(researchSummary.latest_research_batch==='H500'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h500_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H500 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H500'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H500 adds the official February 2006 trial of 10 women/children theater seats for crowd-safety reasons; men could use only seats still empty at 19:00. The exact day, allocation, actual use, total capacity and continuation are unknown. Group-only research; no runtime changes.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h500_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H500', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

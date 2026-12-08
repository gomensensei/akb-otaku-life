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
const backupDir = 'output/r15/backups/H501-2026-11-18-preapply';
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
must(summary.latest_research_batch === 'H500' && summary.h500_validated === true, 'H501 requires finalized H500.');
must(sources.length === 2061 && claims.length === 2173 && events.length === 1548 && memberEvents.length === 5399, 'H501 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 487 && matrix.counts.checks === 486 && matrix.counts.gap === 469, 'H501 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => ['AKB15-S2064', 'AKB15-S2065'].includes(x.id)) && !claims.some((x) => ['AKB15-C2181', 'AKB15-C2182'].includes(x.id)) && !matrix.rows.some((x) => x.id === 'H501'), 'H501 records already exist.');

sources.push(
  {
    id: 'AKB15-S2064', title: 'AKB48 Official Blog：「イベント」',
    url: 'https://ameblo.jp/akihabara48/entry-10010000416.html',
    archive_url: 'https://ameblo.jp/akihabara48/archive2-200603.html', published_at: null,
    publication_date_status: 'The official March 2006 archive lists the post, but the retrieved post body does not expose an exact timestamp. Relative wording (yesterday/tomorrow) is retained rather than converted into a guessed date.',
    retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
    source_level: 'A_official_contemporaneous_regional_event_notice',
    observed_via: 'Directly opened the official AKB48 blog post and its March 2006 archive. The post says the Sakura no Hanabiratachi release campaign would have an Osaka event the next day, describes the campaign leg as the only one with mini-lives at two locations, and says the Joshin Nihonbashi venue planned a mini-live and games with members. It refers to the prior day’s White Day handoff event. The body has no visible publication timestamp; exact event day, lineups, access/price and completion of each planned component are not established here.',
    content_sensitivity: 'public_official_regional_release_promotion_schedule', rights_status: 'Metadata and concise paraphrase only; no images or full article text copied.', claims: ['AKB15-C2181'],
  },
  {
    id: 'AKB15-S2065', title: 'AKB48 Official Blog：「名古屋・大阪イベントpart2」',
    url: 'https://ameblo.jp/akihabara48/entry-10010121106.html',
    archive_url: 'https://ameblo.jp/akihabara48/archive2-200603.html', published_at: null,
    publication_date_status: 'The post is listed in the official March 2006 archive. Its body says a BIG STEP event had ended, that the group returned by Shinkansen, and that Kanazawa on Mar. 18 and Takamatsu on Mar. 19 were planned for the following week; exact posting timestamp and exact Osaka event date are not visible.',
    retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
    source_level: 'A_official_contemporaneous_regional_event_retrospective_and_schedule',
    observed_via: 'Directly opened the official AKB48 blog post and the March 2006 archive. It describes an event at Osaka BIG STEP as ended, mentions travel around Amemura and return by Shinkansen, and announces the following week’s Kanazawa (Saturday Mar. 18) and Takamatsu (Sunday Mar. 19) events. It does not give a complete member cast, the Osaka calendar day, ticket terms, attendance, or confirmation that all announced future events occurred.',
    content_sensitivity: 'public_official_regional_group_activity_and_schedule', rights_status: 'Metadata and concise paraphrase only; no images or full article text copied.', claims: ['AKB15-C2182'],
  },
);

claims.push(
  {
    id: 'AKB15-C2181',
    claim: 'AKB48 Official Blog〈イベント〉在2006年3月官方檔案中列出；文中以相對日期預告翌日大阪的《桜の花びらたち》發行紀念活動，稱該系列只有此場在兩個地點舉行mini-live，並寫到Joshin日本橋店的mini-live及與成員遊戲安排。文中亦補充前一日White Day手渡活動的規則：只有帶禮物或信件者可參與，而且只能交予一名成員。原頁沒有發文時間、具體日期、完整成員名單或活動實際完成證據，故只記2006年3月的預告內容。',
    source_ids: ['AKB15-S2064'], event_date: '2006-03', known_since: '2006-03',
    date_precision: 'Month only: official archive confirms March 2006, while the post body uses relative yesterday/tomorrow and no exact timestamp is visible.',
    verification_status: 'official_contemporaneous_schedule_directly_opened; exact_day_cast_access_terms_and_as_run_details_unknown',
    scope: 'Record the announced Osaka two-location mini-live format and the stated Joshin Nihonbashi mini-live/game plan. The one-member handoff restriction refers to the prior White Day gift/letter activity, not the Osaka event. Do not infer event completion, line-up, ticket price, gift entitlement, travel access or member interaction for any player.',
    claim_type: 'OFFICIAL_REGIONAL_PROMOTION_SCHEDULE_AND_PRIOR_HANDOFF_RULE', module: 'THEATER_MEMBER_AND_FAN_CULTURE',
    sensitivity: 'normal', content_sensitivity: 'public_group_regional_event_schedule', rights_status: 'Concise paraphrase only.',
  },
  {
    id: 'AKB15-C2182',
    claim: 'AKB48 Official Blog〈名古屋・大阪イベントpart2〉直接記述大阪BIG STEP活動已結束，並回顧從美國村一帶返回及搭新幹線離開；同文預告下一週3月18日金沢、3月19日高松的發行紀念活動。這證明官方事後帖文報告BIG STEP活動已舉行及兩場未來安排，但未給大阪活動精確日期、完整cast、票務規則、現場人數或後兩場實際完成情況。',
    source_ids: ['AKB15-S2065'], event_date: '2006-03', known_since: '2006-03',
    date_precision: 'Month only for the reported Osaka BIG STEP activity and the post timestamp; the article itself precisely schedules Kanazawa for 2006-03-18 and Takamatsu for 2006-03-19, but those remain future plans in this source.',
    verification_status: 'official_contemporaneous_post_event_report_for_osaka_big_step; later_kanazawa_and_takamatsu_dates_announced_not_confirmed_as_run',
    scope: 'Keep as-run Osaka report separate from the scheduled Joshin mini-live/game components and from the future Kanazawa/Takamatsu announcements. No complete cast, crowd estimate, access, ticket outcome or fan attendance is established.',
    claim_type: 'OFFICIAL_REGIONAL_EVENT_RETROSPECTIVE_AND_FUTURE_SCHEDULE', module: 'THEATER_MEMBER_AND_FAN_CULTURE',
    sensitivity: 'normal', content_sensitivity: 'public_group_regional_event_report', rights_status: 'Concise paraphrase only.',
  },
);

const eventId = 'akb-2006-sakura-release-kansai-two-location-promotion-and-regional-followups';
must(!events.some((x) => x.id === eventId), 'H501 event already exists.');
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-03', known_since: '2006-03',
  kind: 'sakura_release_kansai_two_location_promotion_and_regional_followup_schedule',
  title: '《桜の花びらたち》發行巡迴：大阪BIG STEP／日本橋預告與地方後續站',
  venue: '大阪BIG STEP；預告Joshin日本橋店；後續預告金沢與高松',
  source_ids: ['AKB15-S2064', 'AKB15-S2065'], claim_ids: ['AKB15-C2181', 'AKB15-C2182'],
  verification_status: 'Official March blog notice announces an Osaka two-location mini-live leg and a Joshin mini-live/game plan; a separate official follow-up reports an Osaka BIG STEP event as completed and announces Kanazawa (Mar. 18) and Takamatsu (Mar. 19). Exact Osaka date, complete as-run schedule/cast and future-event completion remain unknown.',
  actual_attendance: 'No crowd estimate or fan attendee record is reported by these official posts. The later post reports group/staff travel by Shinkansen, not a fan’s journey.',
  access: {
    announced_campaign: '桜の花びらたち release promotion, with events across multiple regions',
    osaka_big_step: 'official later post describes the BIG STEP event as ended; exact calendar date, admission rules, fee and attendee count unknown',
    joshin_nihonbashi: 'official advance post announces mini-live plus games; as-run completion unknown',
    two_location_mini_live: 'announced as the only campaign event to include mini-lives at two locations; exact schedule and completion of both unknown',
    kanazawa: { announced_for: '2006-03-18', completion: 'unknown' },
    takamatsu: { announced_for: '2006-03-19', completion: 'unknown' },
    ticket_and_entry_terms: 'unknown',
    complete_member_cast: 'unknown',
    player_access_or_attendance: 'unknown',
  },
  playability: 'research_only; a fictional Kansai resident may compare work or school time and local travel against a two-location Osaka schedule, choose one announced venue if the date and entry route are known, or skip and hear about the BIG STEP event later. A fan in Hokuriku or Shikoku may notice the announced Kanazawa or Takamatsu stop and decide whether travel fits their budget, household and obligations; neither event’s completion or access is guaranteed by this notice. Tokyo-area, overseas and uninterested players can miss, defer, follow a later report or opt out. No purchase, ticket, meeting or member response is presumed. Runtime branching is not implemented.',
  scope_note: 'Group-only regional event with planned and reported-as-run details kept separate. Reuse the existing Sakura single context through related_event_ids; do not duplicate Feb. 1 release facts, claim a complete tour itinerary, infer presence for any member, or treat the prior White Day handoff as part of the Osaka event. The official source confirms group travel, not fans travelling overnight.',
  related_event_ids: ['akb-2006-sakura-no-hanabiratachi-release-day-promo-schedule'],
});

matrix.rows.push({
  id: 'H501', subject: '《桜の花びらたち》大阪兩地發行活動與金沢／高松預告', year_range: '2006-03',
  claim_ids: ['AKB15-C2181', 'AKB15-C2182'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '2 directly opened official March blog posts / 2 claims / 1 group-only Osaka regional-promotion event; BIG STEP reported as-run, Joshin components and Kanazawa/Takamatsu dates kept as schedule-only where appropriate; no complete cast',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the March-only event date for the Osaka leg; preserve the announced two-location mini-live format and Joshin Nihonbashi games as plans. The official follow-up reports BIG STEP activity ended and announces Mar. 18 Kanazawa and Mar. 19 Takamatsu; keep those future stops unconfirmed as-run. Do not assert full itinerary, full cast, cost, ticket eligibility, audience count, fan travel or member interaction. Permit local, distant, work/school-constrained, later-discovery, opt-out and no-contact routes as fictional gameplay proposal only. Group-only, research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2064',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2065',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2181',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2182',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2006-sakura-kansai-regional-events-h501.md',
  ],
  note: 'The two official posts are individually opened and listed in the March 2006 official archive; their article bodies do not expose exact posting timestamps. One later article reports Osaka BIG STEP as completed, while the announced Joshin components and Kanazawa/Takamatsu follow-ups remain unconfirmed as-run.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = `# H501研究稿｜2006年《桜の花びらたち》關西發行活動與地方巡迴預告

## 史料與事件狀態

AKB48 Official Blog〈イベント〉直接預告《桜の花びらたち》發行紀念活動翌日到大阪；它稱整個活動系列只有此場會在兩個地點舉行mini-live，並說Joshin日本橋店安排mini-live及與成員遊戲。文中也補充前一日White Day禮物／信件手渡規則：只有帶禮物或信件者屬對象，而且只能交給一名成員。此規則是前一活動的安排，不是大阪事件的購票條件。

另一篇AKB48 Official Blog〈名古屋・大阪イベントpart2〉回顧大阪BIG STEP活動已結束，提到美國村及搭新幹線返程；同文預告「下一週」3月18日金沢、3月19日高松的活動。官方2006年3月檔案包含兩文，但正文沒有顯示刊登timestamp。因此本索引把大阪事件保留為2006年3月，將3月18／19只記作官方預告日期；不從日程語句推斷大阪精確日。

已證明：官方預告了大阪的兩地mini-live形式與Joshin活動；官方後續帖文報告BIG STEP場次已辦。未證明：兩地安排全部如期完成、Joshin遊戲舉行、金沢／高松活動實際完成、出演成員、入場費／票務、觀眾數或粉絲成功見到成員。這是多個日本地域的新路線，但不是完整巡迴名單。

來源A：<https://ameblo.jp/akihabara48/entry-10010000416.html>（官方3月檔案：<https://ameblo.jp/akihabara48/archive2-200603.html>）；<https://ameblo.jp/akihabara48/entry-10010121106.html>（同一官方3月檔案）。兩篇均直接開啟，正文無精確刊登日。

## 群體事件與成員範圍

新增AKB15-S2064–S2065、AKB15-C2181–C2182、1個group-only大阪地域活動事件及H501矩陣列。沒有從團體旅行或未具名「members」推算個別出演者；新增0成員候選、身份、人年或日期presence。與既有2006年2月《桜の花びらたち》發售活動排程相連，但不複製發售日或既有宣傳場次。

## 遊戲敘事研究稿（research-only）

- 住大阪附近的學生可面對兩個地點的交通及時間選擇：試著查清哪一段可趕上，選擇其中一站，或因補習／家庭安排不去。Joshin mini-live和遊戲仍只是預告，玩家不會自動進場。
- 在關西工作或輪班的玩家，可能只能請假其中半日，錯過BIG STEP，之後才讀到官方回顧；也可能不追行程，將發行活動當成路過資訊。
- 住金沢或高松附近的玩家可注意到下一站預告，再衡量交通、人工、學校、照顧責任及日期是否合適。兩場仍是未來安排，不能預設已舉行或成功入場。
- 遠方／海外玩家可透過後來的帖子或朋友傳聞才接觸，亦可以錯過整段活動。成員搭新幹線是官方所述團體行程，不可移植成粉絲必須遠征或留宿。

玩家故事是創作提案，不是當年地方粉絲的代表性調查；沒有免費入場、購買CD換票、現場握手、推定cast或私下互動獎勵。所有條件事件仍未接入runtime，尚未實玩。

## 未知與邊界

- 大阪相關官方帖文精確刊登日、活動實際日期與完整時間表unknown；事件主表維持月份精度。
- Joshin日本橋店mini-live及成員遊戲只由預告支持；BIG STEP由後續帖子報告為已辦，兩者完成狀態不可混為一談。
- 3月18日金沢、3月19日高松是預告，不是as-run證明；完整巡迴地點清單亦unknown。
- 兩地mini-live描述沒有證實每站的演出長度、票價、購買條件、觀眾數、完整cast或玩家資格。
- 過往白色情人節禮物／信件手渡規則屬不同日期與事件，不併入大阪活動。

## H501驗收界線

新增2官方來源、2項主張、1個group-only事件及1筆研究矩陣缺口；新增0成員、人年或日期presence。未改runtime、存檔、replay或凍結v0.11；研究索引通過不代表遊戲已實玩。`;
write('docs/research/akb-2006-sakura-kansai-regional-events-h501.md', report);

let validator = read(p.validator);
const allowToken = "'H500']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H500 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H500','H501']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H500')", "researchSummary.latest_research_batch==='H500'||researchSummary.latest_research_batch==='H501')");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H500'&&", "(researchSummary.latest_research_batch==='H500'||researchSummary.latest_research_batch==='H501')&&");
validator = validator.replace("sources.length===2061&&claims.length===2173&&groupEvents.length===1548&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===487&&historyMatrix.counts.checks===486&&historyMatrix.counts.gap===469", "sources.length>=2061&&claims.length>=2173&&groupEvents.length>=1548&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=487&&historyMatrix.counts.checks>=486&&historyMatrix.counts.gap>=469");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H501 "), 'H501 validator insertion point missing or already present.');
const acceptance = `check('H501 keeps Osaka as-run evidence separate from planned Joshin, Kanazawa and Takamatsu regional routes',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2064'),s2=sources.find(x=>x.id==='AKB15-S2065'),c1=claims.find(x=>x.id==='AKB15-C2181'),c2=claims.find(x=>x.id==='AKB15-C2182'),e=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H501'),report=readFileSync(resolve(root,'docs/research/akb-2006-sakura-kansai-regional-events-h501.md'),'utf8');
 requireValue(s1?.source_level==='A_official_contemporaneous_regional_event_notice'&&s2?.source_level==='A_official_contemporaneous_regional_event_retrospective_and_schedule'&&s1?.published_at===null&&s2?.published_at===null&&s1?.url.includes('entry-10010000416.html')&&s2?.url.includes('entry-10010121106.html'),'H501 uses both directly opened official March sources and leaves hidden timestamps unknown.');
 requireValue(c1?.event_date==='2006-03'&&c2?.event_date==='2006-03'&&c1?.claim.includes('Joshin日本橋店')&&c2?.claim.includes('3月18日金沢、3月19日高松')&&c2?.claim.includes('未來安排'),'H501 keeps month-level Osaka timing and later cities as scheduled-only.');
 requireValue(e?.member_ids.length===0&&e?.event_date==='2006-03'&&e?.access?.osaka_big_step.includes('exact calendar date')&&e?.access?.joshin_nihonbashi.includes('as-run completion unknown')&&e?.access?.kanazawa?.completion==='unknown'&&e?.access?.takamatsu?.completion==='unknown'&&e?.related_event_ids?.includes('akb-2006-sakura-no-hanabiratachi-release-day-promo-schedule'),'H501 preserves the regional event separation and links the prior Sakura release campaign without adding member presence.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('尚未實玩')&&report.includes('不能預設已舉行'),'H501 remains a research-only story seed, not implemented gameplay.');
 requireValue(sources.length===2063&&claims.length===2175&&groupEvents.length===1549&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===488&&historyMatrix.counts.checks===487&&historyMatrix.counts.gap===470,'H501 adds two sources/claims, one group event and one matrix gap without member/year/date-presence additions.');
 requireValue(researchSummary.latest_research_batch==='H501'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h501_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H501 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H501'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H501 adds two official March 2006 posts about the Sakura no Hanabiratachi regional campaign: Osaka BIG STEP is reported as-run, while Joshin mini-live/games and the later Kanazawa/Takamatsu stops remain announced-only. Exact Osaka date, complete cast and access rules are unknown. Group-only; no runtime changes.';
summary.latest_research_batch_counts = { sources: 2, sources_reused: 0, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h501_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H501', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

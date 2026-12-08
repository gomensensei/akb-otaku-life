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
const backupFiles = [
  ...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md',
  'docs/qa/history-interactions.md',
];
const backupDir = 'output/r15/backups/H499-2026-11-18-preapply';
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
must(summary.latest_research_batch === 'H498' && summary.h498_validated === true, 'H499 requires finalized H498.');
must(sources.length === 2058 && claims.length === 2170 && events.length === 1545 && memberEvents.length === 5399, 'H499 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 485 && matrix.counts.checks === 484 && matrix.counts.gap === 467, 'H499 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => ['AKB15-S2061', 'AKB15-S2062'].includes(x.id)) && !claims.some((x) => ['AKB15-C2178', 'AKB15-C2179'].includes(x.id)) && !matrix.rows.some((x) => x.id === 'H499'), 'H499 records already exist.');

sources.push(
  {
    id: 'AKB15-S2061',
    title: 'AKB48 Official Blog：「サポーターズカード」',
    url: 'https://ameblo.jp/akihabara48/entry-10009059864.html',
    archive_url: 'https://ameblo.jp/akihabara48/archive2-200602.html',
    published_at: null,
    publication_date_status: 'The page body exposes the transition date (from Feb. 14) but not the posting timestamp; the post appears in the February 2006 official archive.',
    retrieval_status: 'direct_official_post_opened', retrieved_at: '2026-11-18',
    source_level: 'A_official_contemporaneous_system_notice',
    observed_via: 'Directly opened the official AKB48 blog. The post says theater ticket issuance through Feb. 12 would change to the Supporters Card system from Feb. 14; visits become points, each customer receives a number, previously collected ticket stubs plus points can total 100 toward MVP recognition, theater entry remains by lottery, and card-based voting is expected to begin the following month. It does not specify the visit-to-point formula, card fees, vote rules/results, point expiration or exact post timestamp.',
    content_sensitivity: 'public_official_fan_system_notice',
    rights_status: 'Metadata and concise paraphrase only; no images or full article text copied.',
    claims: ['AKB15-C2178'],
  },
  {
    id: 'AKB15-S2062',
    title: 'AKB48 Official Blog：「バレンタイン！」',
    url: 'https://ameblo.jp/akihabara48/entry-10009116596.html',
    archive_url: 'https://ameblo.jp/akihabara48/archive-200602.html',
    published_at: null,
    publication_date_status: 'The page body has no posting timestamp in the retrieved view. It says yesterday was Valentine’s Day and says the same setlist would run today and tomorrow; this places the reported first day on Feb. 14 and the two announced repeats on Feb. 15–16.',
    retrieval_status: 'direct_official_post_opened', retrieved_at: '2026-11-18',
    source_level: 'A_official_contemporaneous_post_event_report_and_repeat_notice',
    observed_via: 'Directly opened the official AKB48 blog. It apologizes that the previous day’s ticket issuance took longer due to Supporters Card introduction; reports a Valentine surprise, member-to-fan chocolate handoff, and a repeated setlist planned for that day and the next, with chocolates prepared for three days. It relays one author’s impression of audience reactions and warns that over 250 people may lead to 欠番待ち. It does not list the setlist, members, exact capacity or complete queue/admission rules, and it does not independently confirm that the later two days occurred.',
    content_sensitivity: 'public_official_theater_surprise_report',
    rights_status: 'Metadata and concise paraphrase only; no images or full article text copied.',
    claims: ['AKB15-C2179'],
  },
);

claims.push(
  {
    id: 'AKB15-C2178',
    claim: 'AKB48 Official Blog公告稱劇場售票發券系統截至2006-02-12，2月14日起改用「サポーターズカード」。系統把來場回數換算為點數並為顧客分配號碼；舊有半券可與點數合計至100後送交information以申請MVP認定，入場方式仍為抽選。帖文又稱下月將開始使用卡片投票，但沒有列明每次來場點數、卡片費用、投票規則、結果、點數期限或3月實際投票是否發生。這是當時制度公告，不是任何玩家的消費／出席或MVP保證。',
    source_ids: ['AKB15-S2061'], event_date: '2006-02-14', known_since: '2006-02',
    date_precision: 'The official post states the system starts from Feb. 14, 2006; its exact publication timestamp is not visible in the retrieved page.',
    verification_status: 'official_contemporaneous_system_notice_directly_opened; point_formula_and_future_vote_outcome_unknown',
    scope: 'Preserve card introduction, lottery entry, attendance-point wording and the old-stub-plus-points 100-point MVP threshold. Do not infer exactly one point per show, card price, reward quality or the identity/date of the announced next-month vote.',
    claim_type: 'OFFICIAL_FAN_ATTENDANCE_AND_MVP_SYSTEM_NOTICE', module: 'THEATER_MEMBER_AND_FAN_CULTURE',
    sensitivity: 'normal', content_sensitivity: 'public_group_fan_reward_system', rights_status: 'Concise paraphrase only.',
  },
  {
    id: 'AKB15-C2179',
    claim: 'AKB48 Official Blog的〈バレンタイン！〉回顧稱昨日的情人節驚喜已舉行，成員在最後把情人節巧克力交給觀眾；同文稱該驚喜setlist會於今日及翌日再演，並說三天的巧克力已備妥。官方作者亦為サポーターズカード導入令昨日發券時間延長致歉，並以「超過250名可能要欠番待ち」提醒觀眾。正文沒有列setlist或成員，後兩天仍只是預告，250人句子不等於核實容量或完整入場規則。',
    source_ids: ['AKB15-S2062'], event_date: '2006-02-14/2006-02-16', known_since: '2006-02',
    date_precision: 'The post identifies the prior day as Valentine’s Day and says the setlist will repeat today and tomorrow; the retrieved page does not expose its posting timestamp. Feb. 14 is treated as the reported first day, while Feb. 15–16 remain scheduled repeats.',
    verification_status: 'official_contemporaneous_post_event_report_for_feb14_and_repeat_schedule_for_feb15_16; later_days_not_confirmed',
    scope: 'Treat Feb. 14 as the reported completed surprise and chocolate handoff. Keep the next two days as announced repeats only. The fan-reaction summary is the author’s impression; no song list, named cast, crowd count, exact capacity or individual player access is established.',
    claim_type: 'OFFICIAL_EVENT_REPORT_AND_REPEAT_SCHEDULE', module: 'THEATER_MEMBER_AND_FAN_CULTURE',
    sensitivity: 'normal', content_sensitivity: 'public_group_theater_celebration', rights_status: 'Concise paraphrase only.',
  },
);

const cardEventId = 'akb-2006-supporters-card-visit-points-and-mvp-threshold';
const valentineEventId = 'akb-2006-valentine-surprise-chocolate-handoff-and-repeat-schedule';
must(!events.some((x) => [cardEventId, valentineEventId].includes(x.id)), 'H499 event already exists.');
events.push(
  {
    id: cardEventId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-02-14', known_since: '2006-02',
    kind: 'theater_ticket_issue_transition_to_supporter_card_visit_points',
    title: '來場點數卡接替半券累積：MVP門檻與下一月投票預告',
    venue: 'AKB48劇場', source_ids: ['AKB15-S2061'], claim_ids: ['AKB15-C2178'],
    verification_status: 'Official notice explicitly says the card system starts Feb. 14 and theater entry remains by lottery. Visit-to-point conversion detail and announced future voting process/outcome are absent.',
    actual_attendance: 'Not an attendance event; it is an announced change to theater ticketing/attendance records and an MVP qualification process.',
    system: {
      begins: '2006-02-14', previous_ticket_stub_collection_through: '2006-02-12',
      attendance_to_points: 'officially described; conversion rate unknown',
      customer_number: 'individual number assigned; exact number format and card fee unknown',
      mvp_threshold: 'old ticket stubs plus points total 100, then submit at information for MVP recognition',
      entry_method: 'lottery remains as before',
      card_vote: 'official post expects voting to begin next month; rules, date and outcome unknown',
      point_expiry: 'unknown',
    },
    playability: 'research_only; a fictional frequent theater-goer can decide whether to keep earlier paper stubs, register/use the new card, continue attending, or stop for work, school, cost or family reasons. A new fan may learn the system later and inherit no paper ticket history. No one-point-per-show formula, monetary reward, ballot power or guaranteed MVP is inferred; no runtime behavior exists.',
    scope_note: 'The official next-month vote announcement is not proven to be the same as the separate April 8 popularity-box event in the corpus; do not insert an assumed March result or merge ballot rules. MVP recognition is an attendance milestone, not proof of a member’s private affection.',
  },
  {
    id: valentineEventId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-02-14/2006-02-16', known_since: '2006-02',
    kind: 'valentine_theater_surprise_chocolate_handoff_and_repeat_notice',
    title: '劇場情人節驚喜、巧克力手渡與後兩日重演預告',
    venue: 'AKB48劇場', source_ids: ['AKB15-S2062'], claim_ids: ['AKB15-C2179'],
    verification_status: 'Official post-event text reports the previous day’s Valentine surprise and member chocolate handoff (Feb. 14), then schedules the same setlist and prepared chocolates for Feb. 15–16. Completion of the latter two days, setlist and cast remain unknown.',
    actual_attendance: 'No audience number or named attendees. The official author says the crowd seemed pleased, an attributed impression rather than a survey.',
    schedule: {
      first_day_reported_as_run: '2006-02-14',
      repeated_setlist_announced_for: ['2006-02-15', '2006-02-16'],
      later_repeat_completion: 'unknown',
      chocolate_handoff_reported_for_first_day: true,
      chocolates_prepared_for: 'three days, according to the official post',
      over_250_note: 'the post warns 欠番待ち may occur above 250; do not treat this as a verified capacity or complete queue rule',
      ticket_issue_delay: 'official author apologizes that card-system introduction lengthened prior-day issuing',
    },
    playability: 'research_only; a player with advance information may weigh a theater visit against school, work, commute, household rules and the new card-system queue; another can try the announced second/third day if able, miss all three, or hear about the handoff later. Attendance, ticket win, chocolate receipt and a preferred member are not guaranteed. No runtime behavior exists.',
    scope_note: 'No performance song list, full cast, exact theater capacity or chocolate recipient eligibility is stated. The post mentions audience guesses about バレンタイン・キッス but does not enumerate the performed setlist; do not record the song as confirmed. No named member/year/date-presence row is added.',
  },
);

const mvpEvent = events.find((x) => x.id === 'akb-2006-first-100-performance-mvp-recognition');
must(mvpEvent?.event_date === '2006-04-08' && mvpEvent.member_ids.length === 0, 'H499 MVP cross-reference target changed.');
mvpEvent.source_ids.push('AKB15-S2061'); mvpEvent.claim_ids.push('AKB15-C2178');
mvpEvent.scope_note += ' A directly opened February 2006 official notice describes the coming Supporters Card rule: previously saved ticket stubs plus attendance points total 100 for MVP recognition. It is a system announcement, not proof that this first unnamed MVP used a card or had any specific stub/point balance.';

matrix.rows.push({
  id: 'H499', subject: '劇場Supporters Card來場點數、MVP門檻與情人節巧克力手渡', year_range: '2006-02-14/2006-02-16',
  claim_ids: ['AKB15-C2178', 'AKB15-C2179'], claim_source: p.claims,
  research_status: '2 direct official blog sources / 2 claims / 2 new group-only events / 1 existing unnamed MVP event enriched; February next-month vote remains an unlinked announcement because identity with the April ballot is not established',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep Supporters Card start on Feb. 14, attendance-to-points wording, retained old ticket stubs, 100 combined threshold and unchanged lottery entry. Do not invent the point conversion rate, fee, expiry, exact number format, reward or future ballot outcome. Keep the reported Feb. 14 Valentine set/chocolate handoff distinct from Feb. 15–16 announced repeats; do not claim those repeats completed, name cast, list songs, declare a 250-person hard capacity or guarantee admission/chocolate. Treat ticket issue delay and crowd warning as official operational context. Do not assume the announced next-month vote is the same as the April 8 ballot; no member/year/date-presence or runtime/save/replay behavior is added.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2061',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2062',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2178',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2179',
    `data/research/2026-10-25-akb-milestones/events.json#${cardEventId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${valentineEventId}`,
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-first-100-performance-mvp-recognition',
    'docs/research/akb-2006-supporter-card-and-valentine-surprise-h499.md',
  ],
  note: 'Both official blog pages were directly read, but their body timestamps are not exposed in the retrieved view. Only the first Valentine day is reported as completed; later repeats remain announcements.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = `# H499研究稿｜劇場Supporters Card與2006年情人節驚喜

## 史料與時間線

### 2月14日：來場紀錄改以サポーターズカード累積

AKB48 Official Blog〈サポーターズカード〉直接說明，2月12日以前仍採用原來的劇場售票發券方式，2月14日起改用サポーターズカード。來場回數被換算成點數、每位顧客取得號碼；舊有票根可與點數合計達100後交到Information，以取得MVP認定。入場方式在這次制度轉換後仍為抽選。公告提到下一個月會開始卡片投票，但沒有規則、投票對象、結果或實際開始日。

本研究只記錄「來場回數換算點數」和「票根＋點數合計100」兩項官方規則，不自行設定每場1點、卡片費、點數有效期、MVP獎勵細節或任何玩家出席結果。官方在4月8日另有劇場人気投票箱與第一位100回MVP紀錄；2月的「下月投票」是否與4月8日投票為同一制度、是否原定3月啟動後改期，目前沒有資料證明，兩者先保持分開。

來源A：<https://ameblo.jp/akihabara48/entry-10009059864.html>。官方原文頁可直接閱讀；本次擷取視圖沒有文章發文timestamp，但文內明確寫2月14日制度起始。

### 2月14日：情人節劇場驚喜與巧克力

AKB48 Official Blog〈バレンタイン！〉在事後帖文中稱「昨日」是情人節，並回顧當日驚喜演出後有成員把情人節巧克力交給觀眾。作者說同一套setlist將在今日及翌日重演，並稱三天份巧克力已準備好；因此本記錄把2月14日視為已報告發生的一天，2月15及16只作已公布重演／備貨安排，不當成已核實完成。官方帖文也為前一天Supporters Card導入導致發券時間延長致歉。

帖文轉述有人猜測會不會是「バレンタイン・キッス」，並提到250人以上可能出現「欠番待ち」。它沒有列出setlist、出演成員、完整取票方法或正式場地容量，故不把這首歌記成已確認演出，也不把250人變成硬性容量／入場率。粉絲反應是官方作者的印象，不是調查。

來源A：<https://ameblo.jp/akihabara48/entry-10009116596.html>。原文頁可直接閱讀；正文未顯示發文日期，使用「昨日為情人節」與「今日、明日重演」定位日期。

## 群體事件與成員範圍

索引新增來源AKB15-S2061–S2062、主張AKB15-C2178–C2179及兩個group-only事件：來場點數卡制度、情人節驚喜／巧克力手渡／重演預告。另把2月卡片公告補至既有4月8日匿名100回MVP歷史，限於規則前史，不把它當作該匿名觀眾實際用卡或票根的證明。新增0成員候選、身份、人年及日期presence。

## 遊戲敘事研究稿（research-only）

同一個2月中旬可交織兩條不同節奏的粉絲人生：

- 長期看劇場的人要整理以前留起來的票根，了解卡片點數如何與舊票根合併計到100，並決定是否繼續抽選入場。工作繁忙的人可能累積較慢，學生可因家庭交通或考試錯過，住遠方的人可知道制度卻不一定能赴場。
- 新入坑者當日才聽說Supporters Card；官方後來道歉當日發券時間較長，玩家可排隊、改看別日、先問清楚，或覺得太麻煩而略過。抽選仍在，所以知道公告不等於入場。
- 情人節驚喜只在玩家真正得知並赴場時，才有機會成為親手接到巧克力的回憶；能否選成員、當日是否成功入場及個別手渡方式都未在這兩篇文中說明。也可在2月15／16等候已公告重演，但來源沒有證明後兩天實際完成。
- 未入場者可只讀到事後網誌、聽朋友轉述、看到活動紀錄而不是親歷，或永遠沒有注意到。稱號若要設計，可依「保存老票根」「第一次摸索劇場點數制」「錯過情人節但記住公告」等實際玩家記憶，不以花費或成員私人好感作獎勵。

以上是玩家路徑設計，不是當年粉絲比例、每人都想拿巧克力或會員對個別玩家有感情的史實。這批研究沒有接入runtime，亦未測存檔、重播或UI。

## 未知與邊界

- 官方兩篇文章原頁未顯示精確發文時間；事件日期以文中絕對日期及情人節相對時間定位。
- 來場轉點比例、卡片取得資格／成本／遺失補辦、點數期限、會員號碼範圍、MVP認定後的獎勵細節unknown。
- 「下月開始投票」的實際日期、規則、候選及結果unknown，不能假定等同4月8日記錄的投票箱。
- 2月14日情人節驚喜setlist未列；後兩日只見預告；出演者、票務抽選細則、收禮資格、巧克力數量與發券超時程度unknown。
- 「超過250名可能欠番待ち」是官方提醒，沒有足夠細則可定義為硬容量或個人進場機率。

## H499驗收界線

新增2來源、2主張、2群體事件、更新1項既有匿名MVP事件、矩陣新增1筆缺口。未新增成員或人年資料，未改runtime／存檔／replay／凍結v0.11。這是來源研究與敘事草案，未實玩。
`;
write('docs/research/akb-2006-supporter-card-and-valentine-surprise-h499.md', report);

let validator = read(p.validator);
const allowToken = "'H498']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H498 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H498','H499']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H498')", "researchSummary.latest_research_batch==='H498'||researchSummary.latest_research_batch==='H499')");
validator = validator.replace("sources.length===2058&&claims.length===2170&&groupEvents.length===1545", "sources.length>=2058&&claims.length>=2170&&groupEvents.length>=1545");
validator = validator.replace("researchSummary.latest_research_batch==='H498'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h498_runtime_changed===false", "(researchSummary.latest_research_batch==='H498'||researchSummary.latest_research_batch==='H499')&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h498_runtime_changed===false");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H499 "), 'H499 validator insertion point missing or already present.');
const acceptance = `check('H499 preserves the Supporters Card attendance-point transition and separates the reported Valentine day from two announced repeats',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2061'),s2=sources.find(x=>x.id==='AKB15-S2062'),c1=claims.find(x=>x.id==='AKB15-C2178'),c2=claims.find(x=>x.id==='AKB15-C2179'),card=groupEvents.find(x=>x.id==='${cardEventId}'),val=groupEvents.find(x=>x.id==='${valentineEventId}'),mvp=groupEvents.find(x=>x.id==='akb-2006-first-100-performance-mvp-recognition'),r=historyMatrix.rows.find(x=>x.id==='H499'),report=readFileSync(resolve(root,'docs/research/akb-2006-supporter-card-and-valentine-surprise-h499.md'),'utf8');
 requireValue(s1?.source_level==='A_official_contemporaneous_system_notice'&&s1?.retrieval_status==='direct_official_post_opened'&&s1?.published_at===null&&s1?.url.includes('entry-10009059864.html')&&s2?.source_level==='A_official_contemporaneous_post_event_report_and_repeat_notice'&&s2?.retrieval_status==='direct_official_post_opened'&&s2?.published_at===null&&s2?.url.includes('entry-10009116596.html'),'H499 uses the directly opened official sources and keeps unseen post timestamps unknown.');
 requireValue(c1?.event_date==='2006-02-14'&&c1?.claim.includes('舊有半券可與點數合計至100')&&c1?.claim.includes('入場方式仍為抽選')&&c1?.claim.includes('沒有列明每次來場點數')&&c2?.event_date==='2006-02-14/2006-02-16'&&c2?.claim.includes('後兩天仍只是預告'),'H499 keeps the point rule, lottery, unknown conversion rate and planned later-day status.');
 requireValue(card?.member_ids.length===0&&card?.system?.begins==='2006-02-14'&&card?.system?.mvp_threshold.includes('100')&&card?.system?.entry_method.includes('lottery remains')&&card?.system?.card_vote.includes('unknown')&&val?.member_ids.length===0&&val?.schedule?.first_day_reported_as_run==='2006-02-14'&&val?.schedule?.later_repeat_completion==='unknown'&&val?.schedule?.over_250_note.includes('not treat this as a verified capacity'),'H499 does not add a named cast, assumed point rate or hard theater capacity.');
 requireValue(mvp?.source_ids.includes('AKB15-S2061')&&mvp?.claim_ids.includes('AKB15-C2178')&&mvp?.actual_attendance.includes('first MVP attendee'),'H499 uses the February notice only as the MVP system rule, not proof of the first participant’s balance or card use.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('不當成已核實完成')&&report.includes('未實玩')&&report.includes('不能假定等同4月8日'),'H499 keeps the future vote separate and the design research-only.');
 requireValue(sources.length===2060&&claims.length===2172&&groupEvents.length===1547&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===486&&historyMatrix.counts.checks===485&&historyMatrix.counts.gap===468&&historyMatrix.counts.fully_verified_contracts===0,'H499 adds two sources/claims, two group events and one matrix gap, with no member/year/date-presence rows.');
 requireValue(researchSummary.latest_research_batch==='H499'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h499_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H499 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H499'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H499 adds official Supporters Card attendance-point/MVP rules and a Valentine theater surprise report with chocolate handoff; the Feb. 15–16 repeats were announced but are not confirmed as-run. It updates the anonymous April MVP record with the February rule and leaves the future-vote announcement unlinked to the April ballot.';
summary.latest_research_batch_counts = {
  sources: 2, sources_reused: 0, claims: 2, group_events_added: 2, group_events_updated: 1,
  member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0,
  member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0,
  matrix_rows_added: 1, annual_topic_counts_added: 0,
};
summary.h499_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H499', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

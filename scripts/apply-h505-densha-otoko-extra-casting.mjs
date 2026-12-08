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
const backupDir = 'output/r15/backups/H505-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) { const destination = resolve(root, backupDir, file.replaceAll('/', '__')); mkdirSync(dirname(destination), { recursive: true }); copyFileSync(resolve(root, file), destination); }
}
const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), matrix = json(p.matrix), summary = json(p.summary);
must(summary.latest_research_batch === 'H504' && summary.h504_validated === true, 'H505 requires finalized H504.');
must(sources.length === 2065 && claims.length === 2178 && events.length === 1552 && memberEvents.length === 5399, 'H505 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 491 && matrix.counts.checks === 490 && matrix.counts.gap === 473, 'H505 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2068') && !claims.some((x) => x.id === 'AKB15-C2186') && !events.some((x) => x.id === 'akb-2006-densha-otoko-theater-extra-casting-call') && !matrix.rows.some((x) => x.id === 'H505'), 'H505 records already exist.');

sources.push({
  id: 'AKB15-S2068', title: 'AKB48 Official Blog：「エキストラ」',
  url: 'https://ameblo.jp/akihabara48/entry-10012814518.html', archive_url: 'https://ameblo.jp/akihabara48/archive-200605.html',
  published_at: null, publication_date_status: 'Official May 2006 archive establishes the announcement month. The post body schedules filming for the 26th (Friday), which resolves to May 26, 2006 within that archive month; posting timestamp itself is not visible.',
  retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_extra_call_and_filming_schedule',
  observed_via: 'Directly opened the official AKB48 blog post and May archive. It announces theater filming on May 26 (Friday) for a Fuji TV special scheduled to air in September; asks for the first 100 extra applicants by email; gives a 07:30 meeting at the first floor of Don Quijote Akihabara and estimates filming would end at 16:00. It names 高橋みなみ and 中西里菜 as planned participants. This is a casting/schedule notice, not proof that filming or every listed role occurred. It gives no fee, age/guardian eligibility, selection confirmation, full cast, transport, meal or actual call time changes. Contact details are not copied into the research record.',
  content_sensitivity: 'public_official_drama_extra_call_and_member_schedule',
  rights_status: 'Metadata and concise paraphrase only; no image, full text or contact details copied.', claims: ['AKB15-C2186'],
});
claims.push({
  id: 'AKB15-C2186',
  claim: 'AKB48 Official Blog〈エキストラ〉於2006年5月官方檔案中公告，富士電視台預定9月播出的特別劇將於5月26日（星期五）在AKB48劇場拍攝，先着招募100名臨時演員；集合時間為7時30分、地點為ドン・キホーテ秋葉原店1樓，預定拍攝至16時。官方公告列高橋みなみ及中西里菜為預定參與拍攝成員。此為招募與拍攝時程，不證明申請成功、拍攝如期完成、兩名成員實際出席或畫面播出；費用、年齡／監護人規則、交通和完整cast均unknown。',
  source_ids: ['AKB15-S2068'], event_date: '2006-05-26', known_since: '2006-05',
  date_precision: 'The official archive confirms May 2006, and the body says the 26th (Friday), identifying the scheduled date as May 26, 2006; the post publication timestamp is not visible.',
  verification_status: 'official_extra_recruitment_and_filming_schedule_directly_opened; scheduled_member_participation_and_actual_filming_completion_unconfirmed',
  scope: 'Preserve the first-100 recruitment wording, 07:30 meeting, planned end 16:00, theater location and two named scheduled members. Do not infer an application win, attendance, completed filming, broadcast footage, member dialogue, remuneration, cost or age eligibility.',
  claim_type: 'OFFICIAL_TELEVISION_DRAMA_EXTRA_RECRUITMENT_AND_MEMBER_SCHEDULE', module: 'FAN_PARTICIPATION_AND_MEMBER_PUBLIC_WORK',
  sensitivity: 'normal', content_sensitivity: 'public_group_fan_recruitment_and_media_schedule', rights_status: 'Concise paraphrase only.',
});

const eventId = 'akb-2006-densha-otoko-theater-extra-casting-call';
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  scheduled_member_ids: ['akb-person:b74d55ad9b06', 'akb-person:34c54e5ca901'], scheduled_member_names_ja: ['高橋みなみ', '中西里菜'],
  event_date: '2006-05-26', known_since: '2006-05', kind: 'television_drama_theater_filming_and_extra_recruitment_schedule',
  title: '劇場變成電視劇片場：先着100名臨時演員招募', venue: 'AKB48劇場（拍攝）；ドン・キホーテ秋葉原店1樓（集合）',
  source_ids: ['AKB15-S2068'], claim_ids: ['AKB15-C2186'],
  verification_status: 'Official notice schedules May 26 filming, up to 100 extras, and names two planned members; no direct as-run report for this shoot is added.',
  actual_attendance: 'No applicant list, accepted extra list, on-site attendance, filming-completion report or audience count. The 100 is the announced recruitment limit, not actual attendance.',
  access: {
    extras_recruitment: 'first 100 applicants invited to apply by email; selection/confirmation details beyond this wording unknown',
    application_subject: '電車男出演希望 (recorded as notice metadata, no email address stored)',
    meeting_time: '07:30 on 2006-05-26', meeting_point: 'Don Quijote Akihabara first floor',
    planned_filming_window: '07:30 meeting; filming expected to finish at 16:00',
    fee_or_compensation: 'unknown', age_or_guardian_rules: 'unknown', travel_or_meal_terms: 'unknown',
    scheduled_members: ['高橋みなみ', '中西里菜'], member_presence_as_run: 'not confirmed by this notice',
    production: 'Fuji TV special planned for September; title/episode details are not expanded beyond this notice',
  },
  playability: 'research_only; a fictional fan may weigh an early 07:30 Akihabara call against school, shift work, leave, family permission and transport, decide whether to apply within the 100-person recruitment notice, or skip and later watch the broadcast if locally available. The notice does not guarantee acceptance, fee terms, age eligibility, filming completion or a visible role. Another player may first learn of the opportunity years later. No player or member outcome is simulated in runtime.',
  scope_note: 'The official post names 高橋みなみ and 中西里菜 as planned participants. Their two candidate rows are provisional and not counted as completed member-year topics because no as-run filming record was retrieved for this batch. Relate to the separate September broadcast event without claiming the named members or recruited extras appeared in the final program.',
  related_event_ids: ['akb-2006-densha-otoko-deluxe-akb48-tv-appearance'],
});

const memberCandidates = [
  { name: '高橋みなみ', memberId: 'akb-person:b74d55ad9b06', suffix: 'takahashi_minami' },
  { name: '中西里菜', memberId: 'akb-person:34c54e5ca901', suffix: 'nakanishi_rina' },
];
for (const member of memberCandidates) {
  const id = `akb15-member-2006-${member.name}-densha_otoko_theater_filming_schedule`;
  must(!memberEvents.some((x) => x.id === id), `${id} already exists.`);
  memberEvents.push({
    id, generation: 1, cohort: '1期', member_id: member.memberId, member_name_ja: member.name,
    event_date: '2006-05-26', known_since: '2006-05', kind: 'scheduled_tv_drama_theater_filming_participation',
    topic_group: '2006_densha_otoko_theater_extra_call_and_scheduled_member_participation', related_event_id: eventId,
    source_ids: ['AKB15-S2068'], claim_ids: ['AKB15-C2186'],
    verification_status: 'provisional_member_research_lead_not_counted; official notice names planned participation, but as-run filming/presence is unconfirmed',
    content_sensitivity: 'public_member_metadata; no private motive or reaction inferred', member_year_counted: false,
    playability: 'research_only; a scheduled work notice is not proof of final appearance or a player’s personal access',
    date_precision: 'scheduled date derived from the May archive and article wording 26日（金); post timestamp and as-run attendance unknown',
    scope_note: 'Official notice names this member as planned for the theater shoot. Do not assert completed attendance, a scene/role/line, meeting with extras or personal response. Candidate is not counted toward the verified member-year topic target until as-run evidence is established.',
  });
}

matrix.rows.push({
  id: 'H505', subject: '《電車男》劇場拍攝招募與高橋みなみ／中西里菜預定參與', year_range: '2006-05-26',
  claim_ids: ['AKB15-C2186'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'one directly opened official May notice / one claim / one group-only filming/extras event / two provisional named-member schedule candidates not counted as completed topics; 100-person limit, 07:30–16:00 schedule; as-run unknown',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve May 26 schedule, first-100 email recruitment, 07:30 Don Quijote first-floor meeting and planned 16:00 finish. Keep 高橋みなみ and 中西里菜 as explicitly named scheduled participants, with provisional member rows not counted because this notice is not as-run proof. Do not infer application acceptance, compensation, age rules, filming completion, cast/roles/lines, final broadcast presence or player/member interaction. Keep the September broadcast as a linked but separate event. Fictional player choices around school/work/leave/transport and delayed discovery are proposal only; no runtime/save/replay/frozen v0.11 change.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2068', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2186', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, ...memberCandidates.map((m) => `data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-2006-${m.name}-densha_otoko_theater_filming_schedule`), 'docs/research/akb-2006-densha-otoko-extra-casting-h505.md'],
  note: 'Both members have canonical first-generation identities and already sourced 2006 activity-year records. These provisional rows identify a scheduled work assignment only; they do not create date-presence or counted topics.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = `# H505研究稿｜《電車男》劇場拍攝與臨時演員招募

## 史料與日期

AKB48 Official Blog〈エキストラ〉列於2006年5月官方月檔，公告富士電視台預定9月播出的特別劇將在5月26日（星期五）於AKB48劇場拍攝。公告以先着方式招募最多100名臨時演員，要求參加者7時30分在ドン・キホーテ秋葉原店1樓集合，拍攝預計至16時結束。月份檔案與「26日（金）」共同定位預定日為2006年5月26日；原頁刊登timestamp未顯示。

公告明確列出高橋みなみ與中西里菜會參與拍攝，卻沒有證明她們最終出席、拍攝如期完成或剪進正片。100人是招募上限，不是實際參加人數；「先着」也不能替代完整報名／確認流程。文章提供以電郵申請的方向，研究索引不儲存聯絡電郵。費用、報酬、年齡或監護人條件、交通、餐飲及臨演拍攝內容都沒有說明。

來源A：<https://ameblo.jp/akihabara48/entry-10012814518.html>；官方月份檔案：<https://ameblo.jp/akihabara48/archive-200605.html>。兩頁已直接開啟。

## 群體事件與成員候選

新增AKB15-S2068、AKB15-C2186、1個劇場拍攝／臨演招募事件及H505矩陣列。另新增高橋みなみ、中西里菜各一筆**未計入人年題材的 provisional member candidate**：官方公告只證明排定她們參與，不是拍攝完成或畫面播出。現有2006年活動年紀錄仍維持原數；沒有新增成員身份、在人場次或日期presence事實。

已存在的9月23日《電車男デラックス〜最後の聖戦〜》AKB48電視演出事件只作關聯背景；本次不把臨演、兩名排定成員或劇場布景算成該集實際鏡頭內容。

## 遊戲敘事研究稿（research-only）

- 同一則早上07:30集合的招募，可能令學生要衡量缺課／家長安排，輪班者衡量換班與請假，住遠方者評估清晨交通；亦可因費用與資格不清而選擇不申請。
- 玩家可以嘗試趕在100人名額內報名、等待回覆、申請未獲確認、放棄早起，或多年後才從歷史檔案得知；來源沒有提供結果名單，所以不保證任一路線成功。
- 即使玩家成功成為臨演，亦不可預設與成員近距離交流、進入特定鏡頭、得到報酬或獲成員記住。兩名成員列在官方預定名單只是公開工作排程，不等於實際在場／完成拍攝。
- 若玩家沒有當地頻道或當日有工作，稍後可能只在9月播出時遇到團體，亦可能錯過；播出地區、觀眾接收與具名成員最終出鏡仍未由本批確認。

以上都是依同期招募條件設計的虛構分流，不是任何粉絲真實申請經歷。未接入runtime，沒有測試玩家申請、排隊或拍攝流程。

## 未知與邊界

- 報名期限、最終錄取者、名額實際填滿與否、活動費／報酬及交通餐飲安排unknown。
- 兩名成員實際到場、拍攝場景、演出角色／台詞及剪接出鏡情況unknown；成員行列保持不計數研究候選。
- 一般公眾是否可到劇場旁觀、臨演年齡／監護人規則與當日活動完成狀況unknown。
- 9月特別劇已存在於事件庫，但播出群體演出與5月拍攝招募分開保存，不推演鏡頭或演員全名單。

## H505驗收界線

新增1來源、1主張、1個group event、2個未計數具名成員排程候選及1個矩陣缺口。只增加2筆候選，不增加人年topic或date-presence；完整人年分母仍unknown。未改runtime、存檔、replay或凍結v0.11，研究驗證不代表拍攝或遊戲實玩。`;
write('docs/research/akb-2006-densha-otoko-extra-casting-h505.md', report);

let validator = read(p.validator);
const allowToken = "'H504']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H504 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H504','H505']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H504')", "researchSummary.latest_research_batch==='H504'||researchSummary.latest_research_batch==='H505')");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H504'&&", "(researchSummary.latest_research_batch==='H504'||researchSummary.latest_research_batch==='H505')&&");
validator = validator.replace("sources.length===2065&&claims.length===2178&&groupEvents.length===1552&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===491&&historyMatrix.counts.checks===490&&historyMatrix.counts.gap===473", "sources.length>=2065&&claims.length>=2178&&groupEvents.length>=1552&&memberEvents.length>=5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=491&&historyMatrix.counts.checks>=490&&historyMatrix.counts.gap>=473");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H505 "), 'H505 validator insertion point missing or already present.');
const acceptance = `check('H505 records the official first-100 drama-extra call and two scheduled members without promoting the planned shoot to as-run presence',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2068'),c=claims.find(x=>x.id==='AKB15-C2186'),e=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H505'),report=readFileSync(resolve(root,'docs/research/akb-2006-densha-otoko-extra-casting-h505.md'),'utf8'),ta=memberEvents.find(x=>x.id==='akb15-member-2006-高橋みなみ-densha_otoko_theater_filming_schedule'),nr=memberEvents.find(x=>x.id==='akb15-member-2006-中西里菜-densha_otoko_theater_filming_schedule');
 requireValue(s?.source_level==='A_official_contemporaneous_extra_call_and_filming_schedule'&&s?.retrieval_status==='direct_official_post_and_month_archive_opened'&&s?.published_at===null&&s?.url.includes('entry-10012814518.html'),'H505 uses the directly opened official casting notice with its post timestamp unknown.');
 requireValue(c?.event_date==='2006-05-26'&&c?.claim.includes('先着招募100名')&&c?.claim.includes('7時30分')&&c?.claim.includes('16時')&&c?.claim.includes('不證明申請成功'),'H505 preserves the event schedule and limits it to an announcement.');
 requireValue(e?.scheduled_member_names_ja?.join(',')==='高橋みなみ,中西里菜'&&e?.access?.extras_recruitment.includes('first 100')&&e?.access?.meeting_time.includes('07:30')&&e?.access?.fee_or_compensation==='unknown'&&e?.actual_attendance.includes('not actual attendance'),'H505 preserves the applicant route and scheduled-only named participants.');
 requireValue(ta?.member_year_counted===false&&nr?.member_year_counted===false&&ta?.member_id==='akb-person:b74d55ad9b06'&&nr?.member_id==='akb-person:34c54e5ca901'&&ta?.verification_status.includes('as-run filming/presence is unconfirmed')&&nr?.verification_status.includes('as-run filming/presence is unconfirmed'),'H505 creates only provisional, correctly canonicalized member candidates.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('沒有測試玩家申請')&&report.includes('不增加人年topic'),'H505 remains research-only and does not inflate verified activity coverage.');
 requireValue(sources.length===2066&&claims.length===2179&&groupEvents.length===1553&&memberEvents.length===5401&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===492&&historyMatrix.counts.checks===491&&historyMatrix.counts.gap===474,'H505 adds one source/claim/event, two uncounted member candidates and one matrix gap only.');
 requireValue(researchSummary.latest_research_batch==='H505'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h505_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H505 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H505'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H505 adds the official May 26, 2006 Densha Otoko theater filming/extras notice: first-100 recruitment, 07:30 meeting and planned 16:00 finish; 高橋みなみ and 中西里菜 are explicitly scheduled. Two provisional member candidates remain uncounted because no as-run shoot/presence is established.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 2, member_event_rows_updated: 0, member_event_candidates_added: 2, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h505_runtime_changed = false;
for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.memberEvents, memberEvents], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H505', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

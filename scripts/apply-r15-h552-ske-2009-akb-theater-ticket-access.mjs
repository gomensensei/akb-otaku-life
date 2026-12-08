import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H552-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-ske-akb-theater-ticket-access-h552.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: data + '/sources.json', claims: data + '/claims.json', events: data + '/events.json', memberEvents: data + '/member-events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), memberEvents = json(paths.memberEvents);
const matrix = json(paths.matrix), summary = json(paths.summary);
const sourceId = 'AKB15-S2148', claimId = 'AKB15-C2264';
const eventId = 'ske48-akb48-theater-four-performances-ticket-application-2009-06-06-07';
ensure(summary.latest_research_batch === 'H551' && summary.h551_validated === true && summary.h551_validation_passed === 558 && summary.h551_validation_failed === 0, 'H552 requires the validated H551 baseline.');
ensure(sources.length === 2143 && claims.length === 2255 && events.length === 1598 && memberEvents.length === 5570 && matrix.counts.rows === 536 && matrix.counts.checks === 535 && matrix.counts.gap === 518, 'H552 baseline changed; inspect before applying.');
ensure(!existsSync(backup) && !sources.some((row) => row.id === sourceId) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H552'), 'H552 destination is already occupied; inspect before applying.');

mkdirSync(backup, { recursive: true });
for (const path of unique([...Object.values(paths), ...docs])) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const sourceUrl = 'https://ameblo.jp/akihabara48/entry-10271660744.html';
const source = {
  id: sourceId,
  title: 'AKB48 Official Blog：SKE48公演のご案内（AKB48劇場・2009年6月）',
  url: sourceUrl,
  published_at: null,
  publication_date_status: 'The directly opened page text does not expose an exact post-publication date or time; do not infer one from the event or application dates.',
  retrieved_at: '2026-11-19',
  source_level: 'A_official_group_blog_directly_opened',
  retrieval_status: 'Directly opened the AKB48 Official Blog notice. It schedules SKE48 performances at AKB48 Theater for June 6 at 18:00 and June 7 at 12:00, 15:00 and 18:00. It specifies prior email applications, category-specific application windows and announced slot counts, same-day ticket purchase for selected applicants, and entrance by lottery. No application totals, draw outcomes, as-run report, cast list, or individual attendance is provided.',
  observed_via: 'The notice labels June 6 as one 18:00 performance and June 7 as three performances at 12:00/15:00/18:00. For June 7 it explicitly requires separate emails with the requested showtime in the subject when applying to multiple performances. For June 6, far-away applications run Jun 1 00:00–20:00 with replies by Jun 2 15:00; お楽しみ袋98中券 Jun 2 with replies by Jun 3; 柱の会 Jun 3 with replies by Jun 4; general, family/couple, and women/children categories Jun 4 with replies by Jun 5. For June 7 the corresponding windows are Jun 2/replies Jun 3, Jun 3/replies Jun 4, Jun 4/replies Jun 5, and Jun 5/replies Jun 6, all 00:00–20:00 with replies by 15:00 as stated. The notice defines the far-away category as outside the Kanto 1 metropolis and 6 prefectures; lists 15 slots for that category, up to 40 お楽しみ袋98中券 slots, 100 柱の会 slots, up to 115 general slots, 10 family/couple slots, and 10 women/children slots in each date section. Whether the June 7 listed counts apply once across that date or separately to each of its three shows is not explicit in the page text. Successful applicants purchase tickets on the day. Ticket price is stated as ¥2,000 for general men and ¥1,000 for women and high-school age or younger. These are announced category allocations and prices, not odds or proof of final capacity, demand, ticket purchase, or attendance. The page does not establish overseas eligibility, combined application limits across dates, independence of draws, or the actual cast and as-run results.',
  content_sensitivity: 'Public official schedule and ticket-application information; no individual fan data added.',
  rights_status: 'Factual metadata and concise paraphrase only; no source image or full article text reproduced.',
  claims: [claimId],
};
sources.push(source);

claims.push({
  id: claimId,
  claim: 'AKB48 Official Blog公告排定SKE48於2009-06-06 18:00及2009-06-07 12:00、15:00、18:00在AKB48劇場演出。須先以電郵申請；中選者於公演當日購票，入場次序再以抽選決定。6月7日如申請多場，必須按每個場次分開寄信並在標題寫出希望場次。6月6日的申請日依序為：遠方組6月1日、98中券6月2日、柱の会6月3日、一般／家庭情侶／女性兒童組6月4日；6月7日則分別為6月2、3、4、5日。公告所列申請窗口均為00:00–20:00，並於翌日15:00前回覆。公告把遠方組定義為居於関東1都6県以外，並在每個日期段落列出遠方15枠、 お楽しみ袋98中券最多40枠、柱の会100枠、一般最多115枠、家庭情侶席10枠、女性兒童席10枠；但沒有明確說明6月7日名額是三場合計還是每場各自適用。票價列為一般男性2,000日圓、女性及高中生以下1,000日圓。以上只確認公告規則與列示名額，不代表申請人數、中選率、各場抽選獨立、實際中選／購票、演出成員／實況或玩家到場；海外資格及跨兩日合計申請上限亦未確立。',
  source_ids: [sourceId], event_date: '2009-06-06/2009-06-07', known_since: null,
  valid_from: null, valid_to: null,
  date_precision: 'The official notice gives four scheduled showtimes and category-specific application/result windows, but the directly opened page text does not expose its own exact publication timestamp. Schedule is not proof of as-run performance.',
  verification_status: 'Directly opened primary AKB48 Official Blog notice. Text lines distinguish advance application, selected status, same-day ticket purchase and a separate entrance lottery; no draw results, applicant denominator, cast or as-run evidence is included.',
  claim_type: 'SKE48_2009_AKB48_THEATER_MULTI_SESSION_TICKET_APPLICATION_ACCESS',
  module: 'GROUP_EVENT_ARCHIVE_AND_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'Public performance schedule, application categories and ticket prices only.', rights_status: 'Factual metadata and concise paraphrase only.',
  content_review_status: 'Create one group-level scheduled access event for four SKE48 performances at the AKB48 Theater. Model per-show feasibility, application, selection, same-day purchase and entrance lottery as distinct states. Preserve category eligibility and date-specific windows; do not invent odds, independence, applicant outcomes, overseas eligibility, cast, as-run results or player attendance. Research-only; no member-year topic is established.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2009-06-06/2009-06-07', event_end_date: null, known_since: null,
  date_precision: 'Official notice schedules 6/6 18:00 and 6/7 12:00, 15:00, 18:00. Publication timestamp and as-run performance are not established by the retrieved page text.',
  kind: 'scheduled_multi_session_sister_group_theater_performance_and_ticket_application',
  title: 'SKE48：AKB48劇場四場公演與逐場電郵申請',
  venue: 'AKB48劇場（官方公告）', source_ids: [sourceId], claim_ids: [claimId], related_event_ids: [],
  verification_status: 'Official AKB48 Blog announcement lists four scheduled SKE48 performance times, category-specific email windows and stated slots, same-day ticket purchase for selected applicants, entrance lottery and ticket prices. No applicant totals, winning results, cast, as-run record or individual attendance is available here.',
  actual_attendance: 'Not established. The official notice is a schedule and application guide; it does not document as-run performance, a particular applicant result, ticket purchase, or attendance.',
  event_access: 'The notice gives category-specific dates and 00:00–20:00 windows: June 6 applications run Jun 1 (far-away), Jun 2 (98中券), Jun 3 (柱の会), and Jun 4 (general/family/women-children), with replies by 15:00 the following date; June 7 uses Jun 2, Jun 3, Jun 4 and Jun 5 respectively, likewise replying the following date. The 6/7 section explicitly requires a separate email per requested showtime. The notice lists six category allocations in each date section, but whether June 7 counts apply once for the date or separately to each show is unclear. Selected applicants purchase tickets on the show day; successful ticket purchase is followed by a separate entrance lottery. The notice defines “far away” as outside 関東1都6県, but does not establish overseas eligibility, total applicants, selection odds, draw independence or a combined application cap across both dates.',
  scope_note: 'One scheduled group-level access event covering four announced sessions, not four confirmed as-run events. No cast is named in the notice, so no member candidates, member-years or date-presence facts are added. Do not import the 2006 or 2008 ticket rules.',
  playability: 'research_only; a fictional fan may compare each listed show with school, work shifts, care, health, travel time and budget, choose no application or one/multiple June 7 sessions if eligible, and later resolve each application separately. A selected result is not the same as a purchased ticket, available leave, travel feasibility or attendance; a ticket also does not determine the entrance-lottery position. The notice gives no odds, so the game must use any probability only as a separately labelled balance parameter, not a historical rate. Overseas eligibility remains unknown.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The official notice schedules four SKE48 theater performances, publishes category-specific email application dates/windows and listed slots, tells selected applicants to purchase a ticket on the day, and separates venue entry through a lottery.',
    optional_player_paths: ['notice only the June 6 evening show and decide whether its date is feasible', 'compare the June 7 matinee and two evening alternatives, then submit separate applications only for chosen sessions', 'skip because school, work, care, health, travel, or budget makes the dates impractical', 'receive a selected notice but fail to arrange the trip or same-day purchase', 'buy a ticket and still draw an entrance position through the separate entry lottery', 'learn about the performances years later without treating the memory as firsthand'],
    boundaries: ['Announced slot counts are not applicant counts, final capacity, or selection odds.', 'The notice does not clearly state whether June 7 listed category slots are per performance or shared across that date.', 'No assumption is made that show draws are independent or that applying to all sessions multiplies a historical probability.', 'The SKE48 cast, actual performance, any draw outcome, ticket purchase and personal attendance are unknown.', 'The “far away” category says outside 関東1都6県; it is not evidence that overseas residents qualify.', 'The separate entry lottery determines neither application success nor whether a player can travel.', 'All player routes remain research-only; runtime/save/replay/frozen v0.11 unchanged.'],
  },
});

const report = [
  '# H552｜SKE48到AKB48劇場公演：四場排程、申請窗口與到場成本', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 官方公告可確認的排程與申請制度', '',
  `[AKB48 Official Blog「SKE48公演のご案内」](${sourceUrl})列出四個預定場次：2009-06-06 18:00，以及2009-06-07 12:00、15:00、18:00。公告要求事前以電郵申請，中選者於公演當日購票；進場位置另以抽選決定。6月7日可對多場提出申請，但要每個希望場次分開寄信並在標題寫出時間。`, '',
  '各類的申請日期依次為：6月6日場的遠方組6月1日、98中券6月2日、柱の会6月3日、一般／家庭情侶／女性兒童組6月4日；6月7日場的日期則分別為6月2、3、4、5日。各窗口均為當日00:00–20:00，官方回覆期限為翌日15:00前。名額方面，公告列出遠方15枠、 お楽しみ袋98中券最多40枠、柱の会100枠、一般最多115枠、ファミリー・カップル席10枠，以及女性・児童席10枠。公告沒有清楚說明6月7日列出的名額是三場合計還是每場各有同一配額，因此不推定。票價為一般男性2,000日圓、女性及高中生以下1,000日圓。這些都只是公告列出的類別名額與價格，不是申請總數、命中率或最後實際入場人數。', '',
  '公告把「事前申請抽選」「中選後當日購票」與「購票後入場抽選」分成不同環節。沒有申請人數、各場中選結果、抽選是否互相獨立、演出實況、成員名單或個別到場紀錄；頁面亦沒有交代海外居民是否符合資格，或6月6至7日合計可以申請的場次上限。', '',
  '## 可供遊戲研究的遭遇（未實作）', '',
  '- 玩家可以先按每場日期評估上課、輪班、照顧責任、健康、往返東京的交通與預算，再選擇不申請、只申請一場、或對6月7日多個場次分別申請。工作只改變可行時間與請假成本，不鎖定粉絲身份。',
  '- 每場分開處理申請、結果、當日購票和交通；多場申請不等於中選，也不能把公告名額除以場次數或當成歷史勝率。任何遊戲抽選參數都必須標示為平衡設定。',
  '- 即使中選，仍可能請不到假、無法成行或無法當日購票；即使買到票，進場抽選仍是另一環節。日後回看可保留「沒有親歷」的記憶版本。',
  '- 此公告是日本境內的遠方分類與東京場地資訊，不足以判定香港等海外玩家可用何種申請資格。未知情況保留未知。', '',
  '## 入庫與驗收界線', '',
  '新增1個官方來源／1條主張／1個涵蓋四個預定場次的群體事件／1列矩陣gap；0成員候選／身份／人年／日期presence。公告沒有成員名單，因此不新增成員年度題材。四場是公告排程，不是四場已核實實況。只執行指定研究驗收器；runtime、存檔、replay與凍結v0.11未改。',
].join('\n');
writeFileSync(resolve(root, reportPath), report + '\n', 'utf8');

matrix.rows.push({
  id: 'H552', subject: 'SKE48到AKB48劇場的四場公演：申請、購票與進場抽選',
  year_range: '2009-06-06/2009-06-07; official notice publication timestamp not visible in retrieved text', claim_ids: [claimId], claim_source: paths.claims,
  research_status: '1 directly opened official AKB48 Blog notice / 1 claim / 1 group-level scheduled four-session ticket-access event / 0 member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the four announced showtimes and six stated application categories/windows distinct. Model per-show feasibility, separate email applications for multiple 6/7 sessions, selection notice, same-day purchase, travel/leave feasibility, and the later entrance lottery as separate states. Do not infer applicant totals, odds, independent draws, actual cast/as-run performance, overseas eligibility, combined cross-date application limits or player attendance. Add no member/year topic because the notice provides no cast. Research-only; frozen v0.11/save/replay unchanged.',
  evidence: [`${paths.sources}#${sourceId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, reportPath],
  note: '以真實的逐場申請與購票／入場分層，讓不同地域、班表與旅費改變可行路徑；場次數不等於歷史中選率。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H552｜SKE48到AKB48劇場的四場預定演出與票務入口（指定研究驗收待跑）', '',
  '- 直讀AKB48 Official Blog，確認2009-06-06 18:00及6月7日12:00／15:00／18:00四場排程；公告逐類列出電郵申請期、名額與票價，6月7日多場需分開寄申請。',
  '- 區分申請、結果、中選後當日購票、交通／請假可行性及購票後的入場抽選；沒有申請總量、中選機率、名單／實況或個人到場證據。海外資格及跨兩日總申請上限unknown。',
  '- 新增1來源／1主張／1群體排程事件／1矩陣gap；0成員列／身份／人年／日期presence。預期2144來源／2256主張／1599事件／5570成員候選／3688日期facts；矩陣537列／536 checks／519 gaps。Research-only；runtime／存檔／replay／v0.11未改。',
]);
prepend('TASKS.md', [
  '## H552｜SKE48到AKB48劇場：逐場申請與四場排程', '',
  '- [x] 直接開啟AKB48 Official Blog，核對6月6日一場與6月7日三場的預定時間。',
  '- [x] 保存官方各類申請窗口／列示名額／票價及「中選後當日購票」「購票後進場抽選」兩個關卡。',
  '- [x] 將6月7日多場需分開寄信、工作／地域／交通只改變玩家可行性、抽選結果與到場分離寫入研究事件；不推定機率、名單、海外資格或實況。',
  '- [ ] 執行指定研究驗收器，確認H538–H551累積相容視圖與H552新增資料。',
  '- [ ] 後續繼續找2009不同類型與非重複的成員／地域／媒體公開題材；無來源時保留缺口。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H552 (designated validator pending)', '',
  'H552 adds one directly opened official AKB48 Official Blog notice scheduling SKE48 at AKB48 Theater on June 6, 2009 at 18:00 and June 7 at 12:00/15:00/18:00. The notice gives six application categories, windows and listed slot counts; multiple June 7 sessions require separate emails naming the requested time. Selected applicants buy tickets on the show day, followed by a separate entrance lottery. It does not establish applicant totals, odds, draw independence, cast, as-run performance, overseas eligibility, a combined application cap across June 6–7, or individual attendance. No member row/year is added because the notice names no cast.',
  '',
  'Expected totals: 2144 sources / 2256 claims / 1599 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 537 rows / 536 checks / 519 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: docs/research/akb-2009-ske-akb-theater-ticket-access-h552.md. Pre-apply snapshot: output/r15/backups/H552-2026-11-19-preapply/. Apply script: scripts/apply-r15-h552-ske-2009-akb-theater-ticket-access.mjs. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H552 validation checkpoint — pending', '',
  '- H552 adds 1 official blog source / 1 claim / 1 scheduled group event covering four dates/times / 1 matrix gap; no member row, identity, member-year or date-presence fact.',
  '- Expected totals: 2144 sources, 2256 claims, 1599 group events, 5570 member candidates, 3688 date facts; matrix 537 / 536 / 519. Full member-year denominator remains unknown.',
  '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Preserve announced-only status, overseas unknowns, per-show application and entry-lottery separation, and frozen v0.11.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H552來源使用｜SKE48在AKB48劇場的2009年四場預定演出與票務', '',
  `- [AKB48 Official Blog「SKE48公演のご案内」](${sourceUrl})直接列出6月6日18:00、6月7日12:00／15:00／18:00，六類電郵申請窗口與列示名額、票價、當日購票及入場抽選；多場申請需分開寄信。公告沒有申請總數、中選結果、完整cast、實況、海外資格或個人到場。研究稿：${reportPath}。`,
]);
prepend('RESEARCH_REPORT.md', [
  '## H552｜SKE48到AKB48劇場的四場預定演出與申請流程', '',
  `- [AKB48 Official Blog](${sourceUrl})列出2009年6月6日一場及6月7日三場預定公演，逐類記錄申請窗口與票價；多場需分開寄信，中選後當日購票，進場另行抽選。`,
  '- 無申請總數、勝率、draw independence、cast、演出實況、海外資格或個別到場證據；新增1群體事件及矩陣gap，0成員工作題材。research-only。稿：docs/research/akb-2009-ske-akb-theater-ticket-access-h552.md。',
]);
prepend('README.md', [
  '## Latest research update — H552', '',
  'H552 records the official 2009 SKE48 four-show AKB48 Theater schedule and per-show email access rules. It separates application, selection, same-day ticket purchase, travel/leave feasibility and the later entrance lottery; no odds, cast, as-run result, overseas eligibility or attendance are inferred. The designated validator is pending; research-only, runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H552', latest_research_batch_note: 'H552 records an official four-session SKE48 schedule at AKB48 Theater and separates email application, selection, same-day purchase, travel feasibility and entrance lottery; no odds/as-run/cast/member topics are inferred.',
  sources: 2144, claims: 2256, group_event_research_rows: 1599, member_event_candidates: 5570,
  history_matrix_rows: 537, history_matrix_checks: 536, history_matrix_gaps: 519, history_matrix_gap: 519,
  h552_sources_added: 1, h552_claims_added: 1, h552_group_events_added: 1, h552_member_event_candidates_added: 0,
  h552_new_member_years_added: 0, h552_date_evidence_facts_added: 0, h552_identity_records_added: 0, h552_matrix_rows_added: 1,
  h552_runtime_changed: false, h552_validated: false, h552_validation_passed: 0, h552_validation_failed: 0,
  h552_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2144, latest_batch_claim_count: 2256, latest_batch_group_event_count: 1599,
  latest_batch_member_event_candidate_count: 5570, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});

for (const path of unique(Object.values(paths).filter((path) => path !== paths.validator && path !== paths.validation))) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.memberEvents ? memberEvents : path === paths.matrix ? matrix : path === paths.summary ? summary : null;
  if (value !== null) put(path, value);
}
console.log(JSON.stringify({ batch: 'H552', backup, added: { sources: 1, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2144, claims: 2256, groupEvents: 1599, memberCandidates: 5570, dateFacts: 3688, matrixRows: 537, checks: 536, gaps: 519 }, runtimeChanged: false }));

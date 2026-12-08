import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const filesToBackup = [...new Set([...Object.values(paths), ...docs])];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const read = (p) => JSON.parse(readText(p));
const writeText = (p, text) => writeFileSync(resolve(root, p), text, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (items) => [...new Set(items)];

const sourceIds = ['AKB15-S1626', 'AKB15-S1627'];
const claimIds = ['AKB15-C1656', 'AKB15-C1657'];
const mailEventId = 'akb-2024-19th-free-trial-mail';
const clubEventId = 'akb-2024-19th-fan-club-mini-interview';
const topicId = '19th_2024_free_trial_mail_channel';
const names = ['伊藤百花', '奥本カイリ', '川村結衣', '白鳥沙怜', '花田藍衣'];
const priorNameSource = 'AKB15-S236';
const reportPath = 'docs/research/akb-2024-19th-free-trial-mail-and-fan-club-entry-h412.md';

const progressLine = '- [x] H412｜2024年19期「免費試閱」入口與會員限定內容：兩個官方來源／兩項主張／兩項群體事件；五人各增加一項「官方提供會員個別mail試閱」共享題材。這是服務可用性，不聲稱任何玩家註冊、收到信或粉絲偏好。新增身份0、人年0、日期presence0；總庫1,625來源／1,657主張／1,222群體事件／4,412成員候選；421身份／1,070已知人年（完整分母unknown）／2,876日期事實；矩陣400列／399 checks／382 gap／16 partial／2 reference-only／0 full。research-only，指定研究驗收器：418/418 PASS、0 FAIL。詳見[H412研究稿](docs/research/akb-2024-19th-free-trial-mail-and-fan-club-entry-h412.md)。';
const debugLine = '- H412 adds 2 official sources / 2 claims / 2 cohort-level events / 5 counted shared member-service topics. It records free browser-only trial availability and a separate fan-club-only interview/wallpaper entry; no actual member email receipt, user registration, private message content or purchase is inferred. Totals: 1,625 sources / 1,657 claims / 1,222 group events / 4,412 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,876 date facts. Matrix 400 rows / 399 checks / 382 gaps / 16 partial / 2 reference-only / 0 full. Research-only; `node scripts/validate-r15-research.mjs`: 418/418 PASS, 0 FAIL.';
const taskLine = '- [x] H412：補入2024年19期免費mail試閱時間窗、瀏覽器版／App限制、最多五人選擇，以及另一條柱の会限定短訪談與集合桌布路徑。2來源／2主張／2群體事件／5筆共享會員服務題材；實際註冊及收信未知，沒有新增身份、人年或日期presence。指定研究驗收器：418/418 PASS、0 FAIL。詳見[H412研究稿](docs/research/akb-2024-19th-free-trial-mail-and-fan-club-entry-h412.md)。';
const inventoryLine = '## H412｜19期研究生免費mail試閱與柱の会入坑路徑（S1626–S1627／C1656–C1657）\n- [官方3月18日AKB48 Mail公告](https://www.akb48.co.jp/news/detailpage/274297156)：19期五人郵件免費試閱預約與服務窗口，最多五人全選；試閱限瀏覽器版會員，App不提供。 [官方3月29日柱の会公告](https://www.akb48.co.jp/news/detailpage/276638364)：會員限定19期短訪談、拍攝花絮照片、手寫訊息與免費集合桌布；不複製其受限內容。五人名單由既有官方個人X開設公告S236佐證。free trial availability not actual receipt; research-only，指定研究驗收器：418/418 PASS、0 FAIL。詳見[H412研究稿](docs/research/akb-2024-19th-free-trial-mail-and-fan-club-entry-h412.md)。';
const report = `# H412｜2024年19期：免費mail試閱與柱の会限定短訪談

## 可核實紀錄

- AKB48於2024年3月18日公告，19期研究生5人的「AKB48 Mailお試しメール」可在3月24日09:00至5月30日23:59免費試閱；3月18日17:00先開放預先登記。活動期間最多可選五人、包括全部五人。使用者須是AKB48 Mail瀏覽器版會員；試閱不在App版提供。公告排定5月31日11:00起開放正式登記、17:00起正式配信；正式服務價格不在此公告內。每位成員寄送時間可不同，排期不證明用戶選取或實際收到任何一封郵件。[官方試閱公告](https://www.akb48.co.jp/news/detailpage/274297156)
- 五人姓名由此前官方個人X帳號公告S236交叉確認：伊藤百花、奥本カイリ、川村結衣、白鳥沙怜、花田藍衣。這批只把五人名下的mail試閱服務機會記為一個共享題材；不主張郵件是成員親自撰寫，也不複製任何實際郵件內容。
- 3月29日「柱の会」公告把19期短訪談及初撮影花絮照片、手寫訊息設於會員限定內容頁；另送出免費集合待機畫面。免費是下載費用描述，並非公眾免登入：使用者須登入柱の会；頁面也要求AKB48グループID。公告另提到當時正在進行19期Mail試閱。[官方短訪談公告](https://www.akb48.co.jp/news/detailpage/276638364)
- 官方短訪談公告明確禁止擅自轉載受限內容。研究只保存公告層級的事實摘要，不鏡像訪談、訊息、照片或桌布。

## 玩法稿（研究草案，尚未接入runtime）

這是一個能讓新飯先試、老飯隨時略過的時間入口：

- 3月18日出現預告時，玩家可先登記瀏覽器帳戶，亦可等3月24日開始後才選；沒有AKB48 Mail瀏覽器版帳戶的角色要先處理註冊，不可誤把App當成支援此試閱的入口。
- 3月24日至5月30日，玩家可以全不選、試一位、同時選幾位，或五人全選。遊戲可先隨機推薦少數成員，但應讓玩家展開同一代完整五人名單；推薦是玩家探索興趣的提示，不等於排位、人氣或成員對玩家的私人感情。
- 正式服務排在5月31日開始。試閱結束時可以退回、不續訂、延後留意，或在玩家看見實際價格後另作決定；公告沒有正式服務價格，因此遊戲不得預設扣款，也不應讓「免費試閱」自動轉付費。
- 若角色已是柱の会會員，可由3月29日會員限定短訪談與集合桌布認識這批研究生；非會員仍可依其他公開路徑接觸，不能把這個入口當成必看或必付。離開活動頁、沒有新興趣、工作忙或選擇不追蹤，都不扣粉絲度。

系統可把「整體AKB興趣」與「對各成員的好奇」分開記錄。選擇一位或多位只代表玩家願意收取官方服務，不代表實際讀信，更不代表成員認得玩家、回覆玩家或對玩家有好感。後續回憶只按玩家真的登記／選擇／延續或放棄建立；純跳過、稍後再選與由其他內容重新認識都要可合流。

## 成員與計數界線

- 兩個群體事件：免費mail試閱公告／時間表；柱の会限定短訪談／集合桌布公告。
- 五名成員各新增一個同一topic的官方個別服務可用性題材，\`member_year_counted:true\`。這計的是有來源的服務供給與成員個別選項，不是完成收信、成員獨立代表作或個人表演。沒有新增日期presence事實、人年或身份。
- 不新增對訪談內容的引文，不復刻照片／桌布，不宣稱每位成員的郵件頻率相同，不推定海外人士可用性或AKB48 Mail／Fanclub的當年實際價格。

## 來源與驗收狀態

- 新增2來源／2主張／2群體事件／5成員共享服務題材；0新增身份、人年、日期presence。
- 匯入前：1,623來源／1,655主張／1,220群體事件／4,407成員候選；矩陣399列／398 checks／381 gaps。
- 匯入後：1,625來源／1,657主張／1,222群體事件／4,412成員候選；421身份／1,070已知人年（完整分母unknown）／2,876日期事實；矩陣400列／399 checks／382 gaps／16 partial／2 reference-only／0 full。
- 指定研究驗收器：418/418 PASS、0 FAIL。全批research-only；沒有改動runtime、存檔、舊版replay或凍結v0.11。
`;

const sources = read(paths.sources), claims = read(paths.claims), events = read(paths.events), memberEvents = read(paths.members);
const summary = read(paths.summary), matrix = read(paths.matrix), coverage = read(paths.coverage), roster = read(paths.roster);
let updatedValidator = readText(paths.validator);
need(sources.length === 1623 && claims.length === 1655 && events.length === 1220 && memberEvents.length === 4407
  && coverage.counts.known_verified_member_year_records === 1070 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2876 && matrix.counts.rows === 399 && matrix.counts.checks === 398 && matrix.counts.gap === 381
  && summary.latest_research_batch === 'H411', 'Expected validated H411 baseline; refusing to apply H412 over a different batch.');
need(sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && !events.some((x) => [mailEventId, clubEventId].includes(x.id)) && !memberEvents.some((x) => x.topic_group === topicId)
  && !matrix.rows.some((x) => x.id === 'H412') && !existsSync(resolve(root, reportPath)), 'H412 IDs or report already exist; refusing duplicate import.');
const rosterCohort = roster.cohorts.find((x) => x.generation === 19);
need(rosterCohort?.member_ids?.length === 5, 'Expected the indexed 19期 identities; no new identities will be created.');
const backup = resolve(root, 'output/r15/backups/H412-2026-11-16');
if (existsSync(backup)) {
  const saved = JSON.parse(readFileSync(resolve(backup, paths.summary), 'utf8'));
  need(saved.latest_research_batch === 'H411' && saved.sources === 1623 && saved.claims === 1655 && saved.group_event_research_rows === 1220 && saved.member_event_candidates === 4407,
    'Existing H412 backup does not match the validated H411 baseline; refusing to overwrite or reuse it.');
} else {
  mkdirSync(backup, { recursive: false });
  for (const p of [...new Set([...Object.values(paths), ...docs])]) {
    const from = resolve(root, p); need(existsSync(from), 'Missing H412 input before backup: ' + p);
    const to = resolve(backup, p); mkdirSync(resolve(to, '..'), { recursive: true }); copyFileSync(from, to);
  }
}

sources.push(
  { id: sourceIds[0], title: 'AKB48官方：19期研究生AKB48 Mail免費試閱排程', url: 'https://www.akb48.co.jp/news/detailpage/274297156', published_at: '2024-03-18', publication_date_status: 'dated official advance service schedule', retrieved_at: '2026-11-16', source_level: 'A_official_member_service_schedule_and_rules', content_sensitivity: 'public_member_service_and_access_metadata', observed_via: 'The official notice schedules free trial email access for up to all five 19期 research students from March 24 09:00 through May 30 23:59, with advance registration from March 18 17:00. Eligibility requires registration in the AKB48 Mail browser version; the mobile app is excluded. It schedules regular registration and delivery for May 31. Delivery timing may vary by member. It does not show who registered, messages sent, or receipt.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'AKB48官方：柱の会限定19期短訪談與集合待機畫面公告', url: 'https://www.akb48.co.jp/news/detailpage/276638364', published_at: '2024-03-29', publication_date_status: 'dated official fan-club content update notice', retrieved_at: '2026-11-16', source_level: 'A_official_fan_club_content_notice', content_sensitivity: 'public_group_event_and_fan_club_access_metadata', observed_via: 'The official notice says a 19期 research-student mini interview with first-shooting alternate photos and handwritten messages was updated in the 柱の会 member-only section on March 29; a free group wallpaper was offered. All registered fan-club members could access after login with an AKB48 group ID. It prohibits unauthorized reproduction. The notice does not name interview participants individually or establish player access/viewing.', claims: [claimIds[1]] },
);
claims.push(
  { id: claimIds[0], claim: 'AKB48於2024-03-18公告19期研究生5人的AKB48 Mailお試しメール服務：預先登記排於3月18日17時，免費試閱排於3月24日09時至5月30日23時59分，最多可選五人全部。此方案只支援AKB48 Mail瀏覽器版已登記會員，不支援App版；正式登記與正式配信則排於5月31日。各成員配信時間可能不同。這是官方服務排期與選擇範圍，不證明個人選取、註冊、實際寄出或收到郵件。', source_ids: [sourceIds[0], priorNameSource], event_date: '2024-03-18/2024-05-31', known_since: '2024-03-18', date_precision: 'dated official service schedule; planned window not individual receipt', verification_status: 'verified_official_free_trial_schedule_and_browser_eligibility; user_registration_and_receipt_unknown', scope: 'The mail notice names the cohort, while AKB15-S236 identifies its five names. No message text, authorship, equal delivery frequency, paid price or international availability is inferred.' },
  { id: claimIds[1], claim: 'AKB48官方於2024-03-29在「柱の会」會員限定區更新19期研究生短訪談及初撮影花絮照片、手寫訊息，並贈送免費集合待機畫面；需登入柱の会會員頁面及AKB48グループID。免費描述的是集合畫面下載，不代表非會員可公開取得。官方禁止未授權轉載；本資料不鏡像或引述受限內容。', source_ids: [sourceIds[1]], event_date: '2024-03-29', known_since: '2024-03-29', date_precision: 'dated official fan-club content update notice', verification_status: 'verified_official_fan_club_content_and_group_wallpaper_offer; individual_interview_lineup_unknown', scope: 'No player membership, login, download, viewing or reproduction is inferred. Interview text and photos are not copied.' },
);
events.push(
  { id: mailEventId, generation: 19, member_ids: [], member_names_ja: names, event_date: '2024-03-18/2024-05-31', known_since: '2024-03-18', kind: '19th_generation_free_trial_mail_offer_and_regular_signup_schedule', source_ids: [sourceIds[0], priorNameSource], claim_ids: [claimIds[0]], free_trial: { preregistration_opens: '2024-03-18T17:00:00+09:00', begins: '2024-03-24T09:00:00+09:00', ends: '2024-05-30T23:59:00+09:00', maximum_members_selectable: 5, all_five_at_once_allowed: true, price_during_trial_jpy: 0 }, regular_service: { registration_scheduled: '2024-05-31T11:00:00+09:00', delivery_scheduled: '2024-05-31T17:00:00+09:00', price_jpy: null }, interface_rules: { browser_version_required: true, browser_account_required: true, app_trial_available: false, message_delivery_timing: 'varies_by_member' }, timeline_stages: [{ date: '2024-03-18', stage: 'official_schedule_and_preregistration_notice', claim_id: claimIds[0] }, { date: '2024-03-24', stage: 'free_trial_window_scheduled_to_open', claim_id: claimIds[0] }, { date: '2024-05-30', stage: 'free_trial_window_scheduled_to_close', claim_id: claimIds[0] }, { date: '2024-05-31', stage: 'regular_registration_and_delivery_scheduled', claim_id: claimIds[0] }], verification_status: 'verified_official_free_trial_service_schedule; actual as-run, registrations and individual delivery unknown', playability: 'research_only; member selection, email receipt, follow-up subscription and costs are not implemented in runtime', scope_note: 'The five IDs are the already indexed 19期 roster, linked to the group-level five-person service notice. This records availability, not a member-authored message or personal response. The notice gives no regular price, overseas eligibility or user-specific service access.' },
  { id: clubEventId, generation: 19, member_ids: [], member_names_ja: names, event_date: '2024-03-29', known_since: '2024-03-29', kind: '19th_generation_fan_club_mini_interview_and_group_wallpaper_offer', title: '19期研究生 ぷちインタビュー', source_ids: [sourceIds[1]], claim_ids: [claimIds[1]], access: { service: 'AKB48 Official Fan Club「柱の会」', member_login_required: true, group_id_required: true, registered_members_all_eligible: true, wallpaper_download_fee_jpy: 0 }, content_description: 'cohort mini interview, alternate images from first photo session, handwritten messages, and group wallpaper', reproduction_policy: 'official notice prohibits unauthorized republication; this record contains metadata and paraphrase only', verification_status: 'verified_official_member_only_content_update_and_free_group_wallpaper_offer; individual interview lineup unknown', playability: 'research_only; fan-club account, login, download and viewing are not implemented in runtime', scope_note: 'No member-by-member interview participation or player access is inferred. The free wallpaper offer is inside the member-only area and is not general public access. No images or interview text are stored.' },
);

const coverageMemberByName = new Map(coverage.members.map((x) => [x.name_ja, x]));
for (const name of names) {
  const person = coverageMemberByName.get(name);
  need(person && rosterCohort.member_ids.includes(person.id), 'Missing existing 19期 member identity: ' + name);
  const year = coverage.member_years.find((x) => x.member_id === person.id && x.year === 2024);
  need(year?.counted_topic_count === 5 && !year.counted_topic_ids.includes(topicId), 'Unexpected 2024 coverage baseline for ' + name);
  const shortId = person.id.split(':')[1].slice(0, 8);
  const id = `akb15-member-2024-19th-mailtrial-${shortId}`;
  const candidate = { id, generation: 19, cohort: '19期', member_id: person.id, member_name_ja: name, event_date: '2024-03-24/2024-05-30', known_since: '2024-03-18', kind: 'member_named_free_trial_mail_service_availability', topic_group: topicId, related_event_ids: [mailEventId], source_ids: [sourceIds[0], priorNameSource], claim_ids: [claimIds[0]], verification_status: 'officially offered free trial access to this named 19期 member-specific channel; registration and delivery unknown', content_sensitivity: 'public_member_service_metadata; no private message content or reciprocal relationship inferred', member_year_counted: true, playability: 'research_only; member choice and message receipt are not implemented in runtime', date_precision: 'scheduled cohort service window; no personal message receipt or performance date is inferred', scope_note: 'One shared 19期 member-service topic. Officially selectable among up to all five; this is availability under the member name, not evidence of registration, message authorship, content, delivery, reading or a personal response.' };
  need(!memberEvents.some((x) => x.id === id), 'Duplicate member candidate: ' + id);
  memberEvents.push(candidate);
  person.source_ids = unique([...(person.source_ids ?? []), sourceIds[0], priorNameSource]);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id, event_date: candidate.event_date, event_year: 2024, kind: candidate.kind, topic_group: topicId, source_ids: candidate.source_ids, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  year.counted_topic_ids = unique([...year.counted_topic_ids, topicId]).sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  year.interval_source_ids = unique([...(year.interval_source_ids ?? []), sourceIds[0], priorNameSource]);
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.event_count_by_verified_year ??= {};
  person.event_count_by_verified_year['2024'] = year.counted_topic_count;
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
const matrixNextRows = 400, matrixNextChecks = 399, matrixNextGaps = 382;
matrix.rows.push({ id: 'H412', subject: '19期五人免費mail試閱、個人選擇與柱の会限定短訪談', year_range: '2024-03-18 to 2024-05-31', claim_ids: claimIds, claim_source: akb + 'claims.json', research_status: 'Officially scheduled free browser-only email trials allow selection of any or all five named 19期 members. A separate fan-club-only mini interview and free group wallpaper offer was published March 29. No user registration, message receipt, private content, or access outside the stated service is established.', runtime_status: 'gap', runtime_verified: false, acceptance_contract: 'During the historical free trial window, let a player skip, select one, several, or all five already-known 19期 candidates. A random suggestion is optional and may reveal the full contemporary generation list. Keep overall AKB interest separate from member-specific curiosity; selecting a channel is not proof of reading an email or of member affection. The trial was browser-only; the app did not offer it. On the scheduled transition to paid service, show price before any commitment; the cited notice provides no regular price, so never auto-charge. Preserve non-member public discovery and an opt-out path. Treat the separate mini interview and free wallpaper as fan-club-gated, not public/free access. Research-only; no runtime/save/replay/frozen v0.11 behaviour is claimed.', evidence: [...sourceIds.map((x) => akb + 'sources.json#' + x), priorNameSource, ...claimIds.map((x) => akb + 'claims.json#' + x), ...[mailEventId, clubEventId].map((x) => akb + 'events.json#' + x), ...memberEvents.filter((x) => x.topic_group === topicId).map((x) => akb + 'member-events.json#' + x.id)], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'Two group offers are separate: free trial service versus fan-club exclusive content. Five member rows each count one shared service-availability topic only; actual registration, email receipt, content, attendance and private connection are unknown.' });
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const oldH411 = "historyMatrix.counts.rows===399&&historyMatrix.counts.checks===398&&historyMatrix.counts.gap===381&&sources.length===1623&&claims.length===1655&&groupEvents.length===1220&&memberEvents.length===4407&&coverage.counts.source_member_event_candidate_rows===4407&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2876&&researchSummary.latest_research_batch==='H411'&&researchSummary.latest_batch_runtime_changed===false";
const newerH411 = "historyMatrix.counts.rows>=399&&historyMatrix.counts.checks>=398&&historyMatrix.counts.gap>=381&&sources.length>=1623&&claims.length>=1655&&groupEvents.length>=1220&&memberEvents.length>=4407&&coverage.counts.source_member_event_candidate_rows>=4407&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2876&&['H411','H412'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(updatedValidator.includes(oldH411), 'Cannot locate H411 exact-total assertion.');
updatedValidator = updatedValidator.replace(oldH411, newerH411);
updatedValidator = updatedValidator.replace(/\[([^\[\]]*'H411'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g, (match, list) => list.includes("'H412'") ? match : `[${list},'H412'].includes(researchSummary.latest_research_batch)`);
need(updatedValidator.includes('rows.length === 23') && updatedValidator.includes('all 23 indexed 2024 group events through H411 must remain research-only') && updatedValidator.includes('candidates.length === 113') && updatedValidator.includes('2024 must retain all 113 evidence rows'), 'Cannot locate current 2024 history/topic coverage assertions.');
updatedValidator = updatedValidator.replace('rows.length === 23', 'rows.length === 25').replace('all 23 indexed 2024 group events through H411 must remain research-only', 'all 25 indexed 2024 group events through H412 must remain research-only')
  .replace('candidates.length === 113 && candidates.filter((row) => row.member_year_counted).length === 113', 'candidates.length === 118 && candidates.filter((row) => row.member_year_counted).length === 118')
  .replace('2024 must retain all 113 evidence rows in the shared member-year process, including Team 8 and the shared H215/H216 topics', '2024 must retain all 118 counted evidence rows, including Team 8, H215/H216 and the five H412 shared 19期 mail-service topics')
  .replace('[19,names19,5]', '[19,names19,6]');
const h412Check = [
  "check('H412 separates the free 19期 member-mail trial from fan-club-only content and leaves player access optional',()=>{",
  '  const sourceIds=' + JSON.stringify(sourceIds) + ',claimIds=' + JSON.stringify(claimIds) + ',mailEventId=' + JSON.stringify(mailEventId) + ',clubEventId=' + JSON.stringify(clubEventId) + ',topicId=' + JSON.stringify(topicId) + ',names=' + JSON.stringify(names) + ';',
  "  const mail=groupEvents.find(x=>x.id===mailEventId),club=groupEvents.find(x=>x.id===clubEventId),candidates=memberEvents.filter(x=>x.topic_group===topicId),row=historyMatrix.rows.find(x=>x.id==='H412');",
  "  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id))&&sources.some(x=>x.id==='AKB15-S236'),'H412 must retain the two new official notices and the earlier named-generation source.');",
  "  requireValue(mail?.free_trial?.maximum_members_selectable===5&&mail?.free_trial?.all_five_at_once_allowed===true&&mail?.free_trial?.price_during_trial_jpy===0&&mail?.interface_rules?.browser_version_required===true&&mail?.interface_rules?.app_trial_available===false&&mail?.regular_service?.price_jpy===null,'H412 must distinguish the free browser trial, all-five opt-in, app exclusion and unknown regular price.');",
  "  requireValue(mail?.free_trial?.begins==='2024-03-24T09:00:00+09:00'&&mail?.free_trial?.ends==='2024-05-30T23:59:00+09:00'&&mail?.regular_service?.registration_scheduled==='2024-05-31T11:00:00+09:00'&&club?.access?.member_login_required===true&&club?.access?.wallpaper_download_fee_jpy===0&&club?.access?.registered_members_all_eligible===true,'H412 must preserve exact schedule and the distinct member-only free-wallpaper access gate.');",
  "  requireValue(names.length===5&&candidates.length===5&&names.every(n=>candidates.some(x=>x.member_name_ja===n&&x.member_year_counted===true&&x.scope_note.includes('not evidence of registration')))&&candidates.every(x=>coverage.member_years.some(y=>y.member_id===x.member_id&&y.year===2024&&y.counted_topic_ids.includes(topicId)&&y.counted_topic_count===6)),'H412 must add one shared service-availability topic for each existing 19期 member without claiming message receipt.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&historyMatrix.counts.rows===400&&historyMatrix.counts.checks===399&&historyMatrix.counts.gap===382&&sources.length===1625&&claims.length===1657&&groupEvents.length===1222&&memberEvents.length===4412&&coverage.counts.source_member_event_candidate_rows===4412&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2876&&researchSummary.latest_research_batch==='H412'&&researchSummary.latest_batch_runtime_changed===false,'H412 totals must reconcile with no identity, person-year, date-presence or runtime changes.');",
  '});',
].join('\n') + '\n\n';
const marker = "check('H411 keeps the 19期 first fan meeting";
need(updatedValidator.includes(marker), 'Cannot locate H411 validator insertion point.');
updatedValidator = updatedValidator.replace(marker, h412Check + marker);

const batchCounts = { sources: 2, claims: 2, group_events_added: 2, group_events_updated: 0, member_event_rows_added: 5, member_event_candidates_added: 5, member_years_added: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, member_event_candidates_updated: 0 };
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H412'; summary.latest_research_batch_date = '2026-11-16'; summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows_added = 5;
summary.latest_batch_member_event_candidates_added = 5; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years_added = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = names.join('、'); summary.latest_batch_member_year_pairs = names.map((x) => x + '@2024').join('、');
summary.latest_batch_completed_member_topics = 5; summary.latest_batch_completed_member_topic_names = names.join('、');
summary.latest_batch_topic_counts = { [topicId]: 5 }; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_counts = batchCounts; summary.latest_research_batch_counts = batchCounts;
summary.h412_sources_added = 2; summary.h412_claims_added = 2; summary.h412_group_events_added = 2; summary.h412_member_event_candidates_added = 5;
summary.h412_member_years_added = 0; summary.h412_identities_added = 0; summary.h412_date_presence_facts_added = 0; summary.h412_runtime_changed = false; summary.h412_matrix_rows_added = 1;
summary.latest_research_batch_note = 'H412 captures two separate 2024 19期 discovery paths: the official free browser-only mail trial allowed selection of any or all five members, while the later regular service price is unknown; the fan-club mini interview and free group wallpaper were behind 柱の会 login. Adds five shared member-service availability topics, not proof of message receipt or personal writing. Adds two sources, claims and cohort events; no new identity, member-year, date fact or runtime.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_note = 'Shared official service availability only; player registration, messages, private content and fan-club access remain unknown.';
summary.latest_batch_source_note = 'Directly opened the official March 18 AKB48 Mail trial schedule and March 29 fan-club content notice; S236 supports the five existing named identities.';
summary.latest_batch_member_event_candidates_counted = 5; summary.latest_batch_topic_counts_by_member = Object.fromEntries(names.map((x) => [x, 1]));
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  const lines = readText(p).split(/\r?\n/); need(lines.length > 1, 'Cannot prepend H412 summary to ' + p);
  writeText(p, lines[0] + '\n\n' + progressLine + '\n\n' + lines.slice(1).join('\n'));
}
let debug = readText('DEBUG_HANDOFF.md');
const debugAnchor = '## Current checkpoint — after H411'; need(debug.includes(debugAnchor), 'Cannot locate H411 debug checkpoint.');
debug = debug.replace(debugAnchor, ['## Current checkpoint — after H412', debugLine, '- Research-only; no runtime/save/replay/frozen v0.11 change. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.', '- Next: continue broad 2024–2025 cross-generation interaction research, including later 19期 public work and older-generation shared milestones; keep access windows, lived participation and later discovery separate.'].join('\n') + '\n\n' + debugAnchor);
writeText('DEBUG_HANDOFF.md', debug);
let tasks = readText('TASKS.md'); const taskAnchor = '- [x] H411：'; need(tasks.includes(taskAnchor), 'Cannot locate H411 task anchor.');
tasks = tasks.replace(taskAnchor, taskLine + '\n' + taskAnchor); writeText('TASKS.md', tasks);
let inventory = readText('SOURCE_INVENTORY.md'); const inventoryAnchor = '## H411｜'; need(inventory.includes(inventoryAnchor), 'Cannot locate H411 inventory anchor.');
inventory = inventory.replace(inventoryAnchor, inventoryLine + '\n\n' + inventoryAnchor); writeText('SOURCE_INVENTORY.md', inventory);
writeText(reportPath, report);

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.members, memberEvents);
writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeJson(paths.coverage, coverage); writeText(paths.validator, updatedValidator);
console.log(JSON.stringify({ batch: 'H412', backup, batchCounts, sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length, matrix: matrix.counts }));

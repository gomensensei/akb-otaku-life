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
const backupDir = 'output/r15/backups/H502-2026-11-18-preapply';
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
must(summary.latest_research_batch === 'H501' && summary.h501_validated === true, 'H502 requires finalized H501.');
must(sources.length === 2063 && claims.length === 2175 && events.length === 1549 && memberEvents.length === 5399, 'H502 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 488 && matrix.counts.checks === 487 && matrix.counts.gap === 470, 'H502 identity/year/date/matrix baseline changed.');
must(!claims.some((x) => x.id === 'AKB15-C2183') && !events.some((x) => x.id === 'akb-2006-team-a-fan-letter-handoff-delay-during-rehearsal') && !matrix.rows.some((x) => x.id === 'H502'), 'H502 records already exist.');

const radioSource = sources.find((x) => x.id === 'AKB15-S1493');
must(radioSource?.url.includes('entry-10010784912.html') && radioSource.claims.includes('AKB15-C1510'), 'H502 existing official source changed.');
if (!radioSource.claims.includes('AKB15-C2183')) radioSource.claims.push('AKB15-C2183');
radioSource.retrieved_at = '2026-11-18';
radioSource.observed_via += ' The same official post also says Team A members had a short Apr. 1–14 rehearsal period for the Apr. 15 new stage; theater fan letters would be accepted, but the staff could not promise they would be handed to members on the same day. This does not provide mail response, delivery timing or member-recognition evidence.';

claims.push({
  id: 'AKB15-C2183',
  claim: 'AKB48官方Blog表示，Team A成員需要在2006年4月1日至14日短期內準備4月15日的新公演；劇場會代收粉絲信，但工作人員不能保證當天交到成員手上。此為官方對收信與轉交延遲可能性的通知，不證明任何信件已送達、成員已讀、回覆或認得寄件者。',
  source_ids: ['AKB15-S1493'], event_date: '2006-04-01/2006-04-14', known_since: '2006-04',
  date_precision: 'The official post explicitly names the Apr. 1–14 preparation window and Apr. 15 new stage; its own publication timestamp is not visible.',
  verification_status: 'official_contemporaneous_fan_letter_handling_notice_directly_opened; individual_receipt_reading_and_reply_unknown',
  scope: 'Record that the theater accepted fan letters while same-day handoff to Team A members could not be promised during the short new-stage rehearsal period. Do not infer that no letters were delivered, that letters were refused, that any member read/replied, or that a fan had personal contact.',
  claim_type: 'OFFICIAL_FAN_LETTER_ACCEPTANCE_AND_HANDOFF_DELAY_NOTICE', module: 'FAN_MEMBER_CONTACT_AND_THEATER_OPERATIONS',
  sensitivity: 'normal', content_sensitivity: 'public_group_fan_letter_handling_notice', rights_status: 'Metadata and concise paraphrase only.',
});

const eventId = 'akb-2006-team-a-fan-letter-handoff-delay-during-rehearsal';
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-04-01/2006-04-14', known_since: '2006-04',
  kind: 'team_a_fan_letter_collection_with_handoff_delay_warning',
  title: '新公演排練窗口：劇場代收信件，但不保證當日轉交', venue: 'AKB48劇場收信處；Team A新公演排練',
  source_ids: ['AKB15-S1493'], claim_ids: ['AKB15-C2183'],
  verification_status: 'Official blog explicitly states Apr. 1–14 was a short Team A rehearsal period for the Apr. 15 new stage and that theater letters were accepted but might not reach members the same day. Exact post timestamp and all individual delivery outcomes are unknown.',
  actual_attendance: 'Not a fan-attendance report. No letter count, named sender, receipt, reading, reply or member recognition is documented.',
  access: {
    announced_rehearsal_window: { start: '2006-04-01', end: '2006-04-14' },
    new_stage_date: '2006-04-15',
    theater_accepts_letters: true,
    same_day_handoff: 'not guaranteed during the short rehearsal period',
    later_delivery_timing: 'unknown',
    member_reading_or_reply: 'unknown',
    player_letter_or_member_recognition: 'unknown',
  },
  playability: 'research_only; a fictional fan may write and leave a letter at the theater, keep it until another visit, or decide not to write. If they learn about the rehearsal period, they can understand that same-day handoff is uncertain and choose a no-expectation expression of support, wait, or skip. A missed same-day transfer is not rejection; later delivery, reading, reply and recognition remain unknown. The event is about the organization’s handling notice, not private dialogue with a real member. No runtime behavior exists.',
  scope_note: 'Keep separate from the three-radio schedule also announced in the same official post. The source says letters were accepted at the theater, not that every submitted letter was delivered late; the caution was that delivery on the same day could not be guaranteed. No named Team A member, individual letter, reply or fan outcome is added.',
  related_event_ids: ['akb-2006-april-team-schedule-and-team-k-stage', 'akb-2006-three-radio-regular-slots-announced'],
});

matrix.rows.push({
  id: 'H502', subject: 'Team A新公演排練期間劇場代收信件與當日轉交不保證', year_range: '2006-04-01/2006-04-14',
  claim_ids: ['AKB15-C2183'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'one reused, directly reopened official source / one added claim / one group-only fan-letter handling event; rehearsal window and no-same-day-delivery-guarantee sourced; individual letter receipt, reading and reply unknown',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the Apr. 1–14 Team A rehearsal window for the Apr. 15 stage and the official notice that the theater accepted letters but could not guarantee same-day handoff. Do not imply refusal, confirmed delayed delivery, a member reading/replying, or recognition. Provide fictional send/hold/skip routes without treating a real member’s private response as a reward. Keep this group-only and distinct from the co-announced radio slots; research-only with no runtime/save/replay/frozen v0.11 behavior asserted.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1493',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2183',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2006-team-a-letter-delivery-delay-h502.md',
  ],
  note: 'The official announcement is reused from the existing H? radio-schedule research. Its page was directly reopened on 2026-11-18; body exposes the rehearsal and letter-handling dates but not publication timestamp or individual outcomes.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = `# H502研究稿｜2006年Team A新公演排練與粉絲信件轉交提示

## 史料與日期

AKB48 Official Blog〈AKBラジオレギュラー決定！！〉公布三個春季電台節目的同一篇文章，另答覆粉絲對4月1日至14日寄給Team A成員的信件安排。官方說成員需在這段短時間內排練4月15日的新公演；劇場會代收信件，但無法承諾當日就交到本人手上。

文章原頁未顯示精確發文timestamp；它明確列出排練期間與新公演日，因此事件期限可以精確記錄。這是「無法保證當天轉交」而非「不收信」或「所有信都延遲」：沒有信件數、實際轉交日、已讀、回覆或成員認出寄件人的資料。舊有團體電台事件保留三個節目安排，本批僅從同一來源抽出另一個彼此不同的劇場信件處理資訊。

來源A：<https://ameblo.jp/akihabara48/entry-10010784912.html>；官方2006年3月檔案列出該文：<https://ameblo.jp/akihabara48/archive-200603.html>。文章正文直接開啟，但發文時間未顯示。

## 群體事件與成員範圍

重用AKB15-S1493並增加AKB15-C2183、1個group-only信件處理事件及H502研究矩陣列；不增加來源或成員資料。來源所說的是Team A整體排練安排，沒有列具名收信者或個別信件結果。

## 遊戲敘事研究稿（research-only）

- 粉絲在劇場留下一封信，可以把它當作自己整理思緒的方式，而不把得到回信當目標；也可以因需要親手交達而暫存，等日後再訪，或決定不寫。
- 玩家若在公演準備期間才得知通知，可理解工作人員不能保證當日交信，但不能把延遲解讀為成員拒絕或冷淡。是否繼續追劇場可由玩家自己的時間、交通和情緒狀態決定。
- 新公演前排練與信件處理作為團體工作環境背景，讓粉絲不一定能即時把心意交到成員手上；若多年後才看到公告，也可以成為回看那次公演週期時的記憶。

這是匿名玩家的原創可能性，並非任何真實粉絲寄信或成員回覆的紀錄。不能捏造成員讀信、特別記住玩家、私訊回應或因投入程度而增加私人好感。事件未接入runtime，也未實玩。

## 未知與邊界

- 官方文章的精確刊登時間unknown；4月1–14排練期限與4月15新公演日期則由正文直接列出。
- 代收後實際交付日期、各封信是否送達、寄件方式、是否有回覆／已讀／記住寄件人unknown。
- 未列Team A具名成員，不以既有公演cast或電台名單推定每人收到信件。
- 這項告示與同篇電台節目安排分開建模；不把信件規則套用到公開播送、握手會或其他年份。

## H502驗收界線

重用1份已入庫官方來源，新增1主張、1個group-only事件及1筆矩陣研究缺口；來源總數不變，成員／人年／日期presence不變。未改runtime、存檔、replay或凍結v0.11；通過研究資料驗證不等於已實玩。`;
write('docs/research/akb-2006-team-a-letter-delivery-delay-h502.md', report);

let validator = read(p.validator);
const allowToken = "'H501']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H501 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H501','H502']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H501')", "researchSummary.latest_research_batch==='H501'||researchSummary.latest_research_batch==='H502')");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H501'&&", "(researchSummary.latest_research_batch==='H501'||researchSummary.latest_research_batch==='H502')&&");
validator = validator.replace("sources.length===2063&&claims.length===2175&&groupEvents.length===1549&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===488&&historyMatrix.counts.checks===487&&historyMatrix.counts.gap===470", "sources.length>=2063&&claims.length>=2175&&groupEvents.length>=1549&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=488&&historyMatrix.counts.checks>=487&&historyMatrix.counts.gap>=470");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H502 "), 'H502 validator insertion point missing or already present.');
const acceptance = `check('H502 models theater fan-letter acceptance and uncertain same-day handoff separately from radio programming',()=>{
 const s=sources.find(x=>x.id==='AKB15-S1493'),c=claims.find(x=>x.id==='AKB15-C2183'),e=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H502'),report=readFileSync(resolve(root,'docs/research/akb-2006-team-a-letter-delivery-delay-h502.md'),'utf8');
 requireValue(s?.claims.includes('AKB15-C1510')&&s?.claims.includes('AKB15-C2183')&&s?.retrieval_status==='directly_opened_official_blog_post; original_posting_date_not_visible'&&s?.url.includes('entry-10010784912.html'),'H502 reuses the directly reopened official radio notice without replacing its existing claim.');
 requireValue(c?.event_date==='2006-04-01/2006-04-14'&&c?.claim.includes('不能保證當天交到成員手上')&&c?.claim.includes('不證明任何信件已送達'),'H502 records the rehearsal window and no-guarantee caveat without inventing actual delivery.');
 requireValue(e?.member_ids.length===0&&e?.access?.theater_accepts_letters===true&&e?.access?.same_day_handoff.includes('not guaranteed')&&e?.access?.member_reading_or_reply==='unknown'&&e?.related_event_ids?.includes('akb-2006-three-radio-regular-slots-announced'),'H502 remains group-only and distinct yet linked to the same-source radio schedule.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('未接入runtime')&&report.includes('不能捏造成員讀信'),'H502 remains research-only and forbids fabricated personal response.');
 requireValue(sources.length===2063&&claims.length===2176&&groupEvents.length===1550&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===489&&historyMatrix.counts.checks===488&&historyMatrix.counts.gap===471,'H502 reuses one source and adds one claim/event/matrix gap without member/year/date-presence additions.');
 requireValue(researchSummary.latest_research_batch==='H502'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h502_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H502 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H502'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H502 reuses the directly reopened official spring radio-schedule post to capture a separate Team A rehearsal/fan-letter notice: theater letters were accepted, but same-day handoff during Apr. 1–14 preparations for the Apr. 15 stage was not guaranteed. Individual delivery, reading and reply are unknown. One group-only event; no runtime changes.';
summary.latest_research_batch_counts = { sources: 0, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h502_runtime_changed = false;
for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H502', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

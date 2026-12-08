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
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'data/research/2026-10-25-member-chronology/member-year-coverage.json', 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md', 'docs/research/akb-2006-densha-otoko-extra-casting-h505.md'];
const backupDir = 'output/r15/backups/H506-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) { const destination = resolve(root, backupDir, file.replaceAll('/', '__')); mkdirSync(dirname(destination), { recursive: true }); copyFileSync(resolve(root, file), destination); }
}
const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents), matrix = json(p.matrix), summary = json(p.summary);
let validator = read(p.validator);
must(summary.latest_research_batch === 'H505' && summary.h505_runtime_changed === false, 'H506 requires finalized H505.');
must(sources.length === 2066 && claims.length === 2179 && events.length === 1553 && memberEvents.length === 5401 && matrix.counts.rows === 492 && matrix.counts.checks === 491 && matrix.counts.gap === 474, 'H506 corpus baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2069') && !claims.some((x) => x.id === 'AKB15-C2187') && !matrix.rows.some((x) => x.id === 'H506'), 'H506 records already exist.');
const eventId = 'akb-2006-densha-otoko-theater-extra-casting-call';
const event = events.find((x) => x.id === eventId);
must(event && event.source_ids.includes('AKB15-S2068') && event.scheduled_member_names_ja.join('|') === '高橋みなみ|中西里菜', 'H505 Densha Otoko event or scheduled members are missing.');
const memberCandidates = ['高橋みなみ', '中西里菜'].map((name) => memberEvents.find((x) => x.related_event_id === eventId && x.member_name_ja === name));
must(memberCandidates.every(Boolean), 'Expected both scheduled-member candidates from H505.');

sources.push({
  id: 'AKB15-S2069', title: 'AKB48 Official Blog：「撮影終了」',
  url: 'https://ameblo.jp/akihabara48/entry-10012903106.html', archive_url: 'https://ameblo.jp/akihabara48/archive-200605.html',
  published_at: null, publication_date_status: 'The official May 2006 archive establishes the month. The body says 本日 and does not show the exact publication or event day; the matching shoot is linked to H505 from the identical 07:30 arrival and 16:00 planned finish.',
  retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_as_run_shoot_followup_and_guest_voucher_rules',
  observed_via: 'Directly opened the official AKB48 blog article and May archive. It says filming had just ended; thanks extras who arrived from 07:30; apologizes that the planned 16:00 end ran late; reports a theater invitation voucher valid June 1–30 as an apology for those present; states entry from position 21 without a lottery number, reservation at the theater from the following day, a maximum of five invitees per show, and a theater lottery if more than five request the same date. It does not give the actual finishing time, number of extras, named recipients, voucher use or member attendance. The body says 本日 and the post timestamp is not visible; match to H505 is based on the same 2006 May archive and exact 07:30/16:00 schedule details.',
  content_sensitivity: 'public_official_group_filming_followup_and_theater_access_terms',
  rights_status: 'Metadata and concise paraphrase only; no image, full text or contact details copied.', claims: ['AKB15-C2187'],
});
claims.push({
  id: 'AKB15-C2187',
  claim: 'AKB48 Official Blog〈撮影終了〉於2006年5月官方月檔的無日期正文稱「本日」拍攝剛結束，並感謝自早上7時30分到場參與的臨時演員；原定16時結束但實際延遲。當日到場者獲有效期為6月1日至6月30日的劇場公演招待券作為歉意；公告稱該券沒有抽選號碼，可由第21位起入場，須由翌日起到劇場預約，每場招待上限5名，如同日希望人數超過5人則由劇場抽選，並建議填寫多個希望日期。本文無精確日期／刊登時間、實際結束時刻、出席臨演數、券使用／抽選結果或成員實際出席名單。其7時30分到場與預定16時結束細節，與H505官方5月26日招募公告相符；兩者在同一官方5月月檔，故連結為同一場拍攝，但把本文自身的精確刊登日保留為unknown。',
  source_ids: ['AKB15-S2069'], event_date: '2006-05-26', known_since: '2006-05',
  date_precision: 'The notice itself says 本日 and has no visible date. Its 07:30 arrival and planned 16:00 end match H505’s May 26 (Friday) official schedule inside the same May archive; use May 26 only as a cross-source event match, not as the post publication timestamp.',
  verification_status: 'official_as_run_group_filming_completion_and_attendee_voucher_terms_directly_opened; exact post date and named-member attendance unconfirmed',
  scope: 'Confirm only that the group shoot ended and extras attended, that the planned 16:00 finish ran late, and that the described apology voucher/reservation rules were announced for people present. Do not infer actual end time, applicant/attendee count, that all 100 slots filled, member attendance, voucher use, selected date, or player access. Link to H505 by the matching schedule details.',
  claim_type: 'OFFICIAL_AS_RUN_GROUP_FILMING_FOLLOWUP_AND_THEATER_INVITATION_ACCESS_RULES', module: 'FAN_PARTICIPATION_AND_GROUP_WORK',
  sensitivity: 'normal', content_sensitivity: 'public_group_activity_and_ticket_access', rights_status: 'Concise paraphrase only.',
});

event.source_ids.push('AKB15-S2069'); event.claim_ids.push('AKB15-C2187');
event.verification_status = 'Official H505 notice scheduled the shoot and two members; H506 directly confirms group-level filming finished and extras attended, but does not identify named-member as-run presence.';
event.actual_attendance = 'Official follow-up says filming had just finished and thanks participating extras who arrived from 07:30. It confirms group-level completion and that the planned 16:00 finish ran late; it gives no exact finish time, applicant/attendee count, selected-extra list, or named-member as-run roster. The 100-person figure is the earlier recruitment limit, not actual attendance.';
event.kind = 'television_drama_theater_filming_as_run_and_extra_recruitment';
event.access.as_run_followup = {
  completion: 'official follow-up reports the shoot had just finished',
  scheduled_finish: '16:00', actual_finish: 'later than planned; exact time unknown',
  extras_attendance: 'participants thanked; count and names unknown',
  apology_voucher: 'people present were given a theater performance invitation voucher as an apology for the delay',
  validity: '2006-06-01 through 2006-06-30', entry_order: 'no lottery number; entry from position 21',
  reservation: 'from the next day at the theater; show date to be reserved by presenting voucher',
  daily_limit: 5, same_date_over_limit: 'theater lottery if more than five invitees request the same date',
  multiple_preferences: 'officially requested that invitees list multiple preferred days',
  actual_redemption_or_draw_result: 'unknown',
};
event.playability = 'research_only; a fictional extra may weigh an unexpectedly extended shoot against school, shift work, leave, family and transport, then if present choose whether to reserve one of several June shows. The source announces five invitees per show and a same-date lottery above five; it does not establish the fictional player’s voucher, booking, draw, entry or show attendance. No player or member outcome is simulated in runtime.';
event.scope_note = 'H506 confirms the group-level shoot was completed and the planned 16:00 finish ran late. Its article does not name the two H505 scheduled members, so both member candidates remain provisional and uncounted. Voucher use, draw result, exact shoot end and final September broadcast footage remain unknown.';

for (const member of memberCandidates) {
  member.verification_status = 'provisional_member_research_lead_not_counted; H505 lists planned participation; H506 confirms group-level filming completed but does not identify this member’s actual presence';
  member.date_precision = 'H505 supplies the scheduled May 26 date from the May archive and 26日（金); H506 confirms the group shoot finished but gives no named-member as-run presence or exact follow-up post date.';
  member.scope_note = 'H505 official notice lists this member as planned for the theater shoot. H506 confirms the group shoot completed but names no members. Do not assert this member attended, a scene/role/line, interaction with extras or personal response; candidate remains uncounted.';
}

const h505 = matrix.rows.find((x) => x.id === 'H505');
must(h505, 'H505 matrix contract missing.');
h505.research_status = 'H505 official schedule linked by H506 to a completed group shoot and delayed finish; H506 adds the June invitation-voucher rules. Two named H505 member schedules remain provisional because H506 does not identify member attendance.';
h505.acceptance_contract = 'Preserve H505 May 26 schedule, first-100 email recruitment, 07:30 meeting and planned 16:00 finish. H506 confirms the group shoot completed and ran late; keep 高橋みなみ and 中西里菜 as scheduled-only member candidates because H506 names neither. Do not infer application acceptance, member attendance, compensation beyond the specifically described invitation voucher, age rules, selected date, voucher redemption, final broadcast presence or player/member interaction. Keep the September broadcast separate. No runtime/save/replay/frozen v0.11 change.';
h505.note = 'H505 adds the scheduled-member candidates. H506 resolves only group-level as-run completion and voucher terms; both member rows remain uncounted. Full member-year denominator unknown.';
h505.evidence = [...new Set([...h505.evidence, 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2069', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2187'])];

const report = `# H506研究稿｜《電車男》拍攝完成、臨演延時與劇場招待券\n\n## 史料與交叉配對\n\nAKB48 Official Blog〈撮影終了〉在2006年5月官方月檔中，正文說「本日の撮影が今、終了いたしました」，並感謝自早上7時30分到場的臨時演員。官方表示原本預計16時結束，但實際延誤，因而向當日到場者提供6月劇場公演招待券作歉意。該帖沒有可見精確刊登日期，正文也只寫「本日」。\n\nH505的另一篇同月官方公告排定《電車男》特別劇在5月26日（星期五）拍攝，集合時間同為7時30分、預計16時結束。H506後續報告重複這兩個精確時程元素，並在同一個官方5月檔案內，因此高可信度地配對同一場拍攝；H506文章本身的刊登時間仍保留unknown，不把它當成精確時間戳。來源：<https://ameblo.jp/akihabara48/entry-10012903106.html>；月檔：<https://ameblo.jp/akihabara48/archive-200605.html>。\n\n## 招待券規則與未知\n\n公告稱招待券有效期為2006年6月1日至6月30日，券上不印抽選號碼並由第21位起入場。參加者須由翌日起到劇場出示招待券預約日期；每場最多5名招待者，同一日期的希望人數超過5名便由劇場抽選。官方鼓勵填寫多個希望日期；5名的入場順序仍須遵守劇場指示。\n\n文章確認團體拍攝已完成、臨演有到場及拍攝超過預定時間，不提供確切完結時間、實際臨演人數、是否滿100人、每名到場者是否都成功取得／使用招待券、日期抽選結果、預約後實際入場或座位狀況。道歉招待券是明確提及的入場安排，不等同現金報酬，也不把它折算成可比較的金額。\n\n## 成員資料界線\n\nH505排程公告點名高橋みなみ、中西里菜預定參與；H506拍攝完成報告沒有列出成員名單。兩人的研究候選仍保留為「預定但個人實際出席未證實」，不增加已計人年題材或日期presence，也不推演角色、台詞、出鏡、與臨演接觸或成員對粉絲感想。\n\n## 玩家遭遇提案（research-only）\n\n- 早上集合後，拍攝延至預定時間以後：學生可能要聯絡家人或老師，輪班者可能要面對交班，成年受薪者可能需重新安排請假，遠方玩家要重算末班交通；也可以選擇只參加上午、當日不申請、或因無法接受時間不明而放棄。這些是虛構玩家條件，不是來源描述的具名粉絲經歷。\n- 若玩家確為到場臨演之一，六月招待券提供另一條接觸劇場的機會，但名額按每場五人、超額時同日抽選。玩家可以列出多個方便日期、挑一個最能配合工作／學校的日子、讓出優先日給同行者、預約落空後改選，或最後不用。來源沒有抽選機率或券使用統計，不保證抽中／到場。\n- 拍攝延誤可以留下「原來一日拍攝會比預期長」的記憶，也可能令玩家覺得再參加同類招募成本太高。兩種反應均為個人遊戲感受，不宣稱代表當年粉絲共識。\n- 沒有收到臨演名額者仍可於多年後只從官方存檔得知這場拍攝；故事不會讓所有玩家自動成為臨演或拿到招待券。\n\n以上均屬research-only故事設計，尚未接入runtime，沒有測試抽選、預約或存檔回放。\n\n## H506增量與驗收邊界\n\n新增1來源、1主張、更新1個既有群體事件及2筆既有的未計數成員候選，新增1項矩陣缺口。成員候選總數不變：5401；已知人年1298、完整分母unknown；日期presence事實3612。H505事件不重複建第二個group event，H506只補上後續as-run與入場規則。未改runtime、存檔、replay或凍結v0.11。\n`;
write('docs/research/akb-2006-densha-otoko-shoot-followup-h506.md', report);

matrix.rows.push({
  id: 'H506', subject: '《電車男》拍攝實際完成、超時補償及六月劇場招待券抽選規則', year_range: '2006-05/2006-06',
  claim_ids: ['AKB15-C2187'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'one directly opened official May follow-up / one claim / update to existing H505 group event / no new member candidates; as-run shoot complete, finish delayed, invitation-voucher use unknown',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the reported completed group shoot, delay beyond planned 16:00, June 1–30 invitation voucher, entry from position 21, next-day theater reservation, five invitees per show, same-date lottery above five and multiple preferred dates. Keep actual shoot end, number of extras, individual voucher receipt/use, draw/attendance outcome and member presence unknown. Update the existing H505 event, do not duplicate it. Named-member candidates stay provisional; no runtime/save/replay/frozen-v0.11 change.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2069', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2187', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, ...memberCandidates.map((m) => `data/research/2026-10-25-akb-milestones/member-events.json#${m.id}`), 'docs/research/akb-2006-densha-otoko-shoot-followup-h506.md'],
  note: 'H506 is group-level as-run follow-up. The article does not identify scheduled members, exact publication day, actual delay length, invitee headcount or voucher redemption. The player scheduling/lottery path is a research proposal only.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const allowToken = "'H505']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H505 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H505','H506']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H505')", "researchSummary.latest_research_batch==='H505'||researchSummary.latest_research_batch==='H506')");
const exactH505Totals = "sources.length===2066&&claims.length===2179&&groupEvents.length===1553&&memberEvents.length===5401&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===492&&historyMatrix.counts.checks===491&&historyMatrix.counts.gap===474";
must(validator.includes(exactH505Totals), 'H505 exact validator contract changed unexpectedly.');
validator = validator.replace(exactH505Totals, "sources.length>=2066&&claims.length>=2179&&groupEvents.length===1553&&memberEvents.length===5401&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=493&&historyMatrix.counts.checks>=492&&historyMatrix.counts.gap>=475");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H505'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h505_runtime_changed===false", "(researchSummary.latest_research_batch==='H505'||researchSummary.latest_research_batch==='H506')&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h505_runtime_changed===false");
validator = validator.replaceAll("ta?.verification_status.includes('as-run filming/presence is unconfirmed')&&nr?.verification_status.includes('as-run filming/presence is unconfirmed')", "ta?.verification_status.includes('does not identify this member’s actual presence')&&nr?.verification_status.includes('does not identify this member’s actual presence')");
must(validator.includes('does not identify this member’s actual presence'), 'H505 scheduled-member acceptance update did not apply.');
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H506 "), 'H506 validator insertion point missing or already present.');
const acceptance = `check('H506 confirms the Densha Otoko group shoot and limited apology-voucher route without identifying named-member attendance',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2069'),c=claims.find(x=>x.id==='AKB15-C2187'),e=groupEvents.find(x=>x.id==='${eventId}'),h505=historyMatrix.rows.find(x=>x.id==='H505'),h506=historyMatrix.rows.find(x=>x.id==='H506'),report=readFileSync(resolve(root,'docs/research/akb-2006-densha-otoko-shoot-followup-h506.md'),'utf8'),ta=memberEvents.find(x=>x.id==='akb15-member-2006-高橋みなみ-densha_otoko_theater_filming_schedule'),nr=memberEvents.find(x=>x.id==='akb15-member-2006-中西里菜-densha_otoko_theater_filming_schedule');
 requireValue(s?.source_level==='A_official_contemporaneous_as_run_shoot_followup_and_guest_voucher_rules'&&s?.retrieval_status==='direct_official_post_and_month_archive_opened'&&s?.published_at===null&&s?.url.includes('entry-10012903106.html')&&s?.archive_url.includes('archive-200605.html'),'H506 must use the directly opened official follow-up and May archive while preserving its hidden date.');
 requireValue(c?.event_date==='2006-05-26'&&c?.known_since==='2006-05'&&c?.date_precision.includes('says 本日')&&c?.claim.includes('實際延遲')&&c?.claim.includes('6月1日至6月30日')&&c?.claim.includes('第21位')&&c?.claim.includes('每場招待上限5名')&&c?.claim.includes('把本文自身的精確刊登日保留為unknown'),'H506 must retain the cross-source date match, delay and exact announced voucher rules without converting publication month into a day.');
 requireValue(e?.source_ids.includes('AKB15-S2069')&&e?.claim_ids.includes('AKB15-C2187')&&e?.actual_attendance.includes('group-level completion')&&e?.access?.as_run_followup?.daily_limit===5&&e?.access?.as_run_followup?.same_date_over_limit.includes('lottery')&&e?.access?.as_run_followup?.actual_redemption_or_draw_result==='unknown','H506 must update the existing group event with completion and bounded voucher terms, not duplicate it.');
 requireValue(ta?.member_year_counted===false&&nr?.member_year_counted===false&&ta?.verification_status.includes('does not identify this member’s actual presence')&&nr?.verification_status.includes('does not identify this member’s actual presence')&&ta?.source_ids.includes('AKB15-S2068')&&!ta?.source_ids.includes('AKB15-S2069'),'H506 must keep both named candidates uncounted and not cite an unnamed group follow-up as individual proof.');
 requireValue(h505?.research_status.includes('completed group shoot')&&h506?.runtime_status==='gap'&&h506.runtime_verified===false&&h506.partial_mechanism_verified===false&&h506.tested_engine===null&&report.includes('尚未接入runtime')&&report.includes('不增加已計人年'),'H506 updates H505’s evidence boundary and remains research-only.');
 requireValue(sources.length===2067&&claims.length===2180&&groupEvents.length===1553&&memberEvents.length===5401&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===493&&historyMatrix.counts.checks===492&&historyMatrix.counts.gap===475,'H506 adds one source/claim/matrix gap and updates one group event/two candidates only.');
 requireValue(researchSummary.latest_research_batch==='H506'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h506_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H506 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H506'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_research_batch_runtime_changed = false; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H506 directly confirms that the May 2006 Densha Otoko theater shoot finished after its planned 16:00 end, and records the June 1–30 apology invitation-voucher route: entry from position 21, reservation from the next day, five invitees per show, and a same-date lottery above five. It updates the H505 group event; named-member as-run presence and voucher outcomes remain unknown.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 2, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h506_runtime_changed = false; summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.memberEvents, memberEvents], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator); put(p.summary, summary); write('docs/research/akb-2006-densha-otoko-shoot-followup-h506.md', report);
console.log(JSON.stringify({ batch: 'H506', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

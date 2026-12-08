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
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H508-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) { const destination = resolve(root, backupDir, file.replaceAll('/', '__')); mkdirSync(dirname(destination), { recursive: true }); copyFileSync(resolve(root, file), destination); }
}
const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents), matrix = json(p.matrix), summary = json(p.summary);
let validator = read(p.validator);
must(summary.latest_research_batch === 'H507' && summary.h507_validated === true, 'H508 requires finalized H507.');
must(sources.length === 2069 && claims.length === 2182 && events.length === 1553 && memberEvents.length === 5403 && matrix.counts.rows === 494 && matrix.counts.checks === 493 && matrix.counts.gap === 476, 'H508 corpus baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2072') && !claims.some((x) => x.id === 'AKB15-C2190') && !events.some((x) => x.id === 'akb-2006-theater-crowding-incident-and-temporary-sales-cap-250') && !matrix.rows.some((x) => x.id === 'H508'), 'H508 records already exist.');

sources.push({
  id: 'AKB15-S2072', title: 'AKB48 Official Blog：「本日」', url: 'https://ameblo.jp/akihabara48/entry-10012769645.html',
  archive_url: 'https://ameblo.jp/akihabara48/archive-200605.html', published_at: null,
  publication_date_status: 'The official May 2006 archive establishes the month. The post body uses 本日 for the incident and does not display its exact publication or performance date.',
  retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_theater_safety_incident_and_ticketing_notice',
  observed_via: 'Directly opened the official post and May archive. It reports an unnamed standing-area audience member losing balance after contact with another viewer and bumping into an unnamed woman in the final chair row; she felt unwell, staff took her to hospital, and the examination found no serious condition. The post also describes prior changes from purchase-order entry to lottery, multiple-ticket sales and a discrepancy between issued tickets and entrants, a prior 300-to-275 ticket-sales change with the stated actual-entry figure changed to 240 after removal of the back chair row, and a provisional reduction to 250 tickets after the incident. No fan names, audited counts, exact dates, implementation end date or independent medical record are provided.',
  content_sensitivity: 'anonymized_public_safety_incident_and_theater_ticket_policy',
  rights_status: 'Metadata and concise paraphrase only; no image or full text copied.', claims: ['AKB15-C2190'],
});
claims.push({
  id: 'AKB15-C2190',
  claim: 'AKB48 Official Blog〈本日〉於2006年5月官方月檔報告，某場劇場公演中一名站立區觀眾與後方觀眾接觸後失去平衡，撞到坐席末排一名女性觀眾；她受驚不適，由劇場工作人員陪同到醫院，檢查稱無大礙。官方沒有公開任何人的姓名或完整事故調查。公告另稱先前因通宵排隊影響鄰近商戶及地域而由按購票先後改為抽選入場；營運方其後認為多票購買造成發券與實際入場人數差異，移除後排椅席後把售票數由300改為275、所述實入場者數改為240。針對本次安全事故，官方再暫定把售票數下調至250，並說明目的為安全與觀賞秩序。正文與刊登日期只標示「本日」且無精確timestamp；「240」是公告所述調整值，不是本次事故場次的獨立點算觀眾數，250的實際生效日期／延續期亦unknown。',
  source_ids: ['AKB15-S2072'], event_date: '2006-05', known_since: '2006-05',
  date_precision: 'The official May archive confirms the month; the body says 本日 without a visible calendar date. All policy changes are preserved in the announcement’s relative sequence; no exact effective dates inferred.',
  verification_status: 'official_contemporaneous_notice_directly_opened; incident, stated policy values and response are management-reported; no independent incident or ticket audit',
  scope: 'Keep the anonymous visitor’s reported non-serious outcome non-sensational. Distinguish purchase-order to lottery, the stated 300→275 sale limit/240 entry figure, and the new temporary 250 sale limit. Do not infer a survey, actual number of multi-ticket purchasers, actual incident-show attendance, the 250 cap end date, or a causal link to H503 beyond shared theater safety context.',
  claim_type: 'OFFICIAL_THEATER_SAFETY_REPORT_AND_TEMPORARY_TICKET_SALES_CAP', module: 'THEATER_ACCESS_AND_SAFETY',
  sensitivity: 'sensitive_anonymized_non_serious_injury', content_sensitivity: 'non_graphic_anonymized_audience_safety_event', rights_status: 'Concise paraphrase only; no identifying information.',
});
events.push({
  id: 'akb-2006-theater-crowding-incident-and-temporary-sales-cap-250', generation: null,
  member_ids: [], member_names_ja: [], event_date: '2006-05', known_since: '2006-05',
  kind: 'theater_safety_incident_and_temporary_ticket_sales_limit_notice',
  title: '劇場安全事故後暫定下調售票數：300→275→250（公告中的政策序列）', venue: 'AKB48劇場',
  source_ids: ['AKB15-S2072'], claim_ids: ['AKB15-C2190'],
  verification_status: 'official month-level management notice; anonymous non-serious incident and operational figures reported by organizer; no independent audit',
  actual_attendance: 'The post reports the incident and says the woman was examined at a hospital without a serious condition. The stated 240 entry figure is an announced adjustment, not an independently audited count for the incident performance. Actual attendees for this notice are unknown.',
  safety: {
    incident_summary: 'Official account: contact in standing area led one unnamed viewer to lose balance and bump an unnamed woman in the last chair row; she felt unwell, staff accompanied her to hospital, and examination found no serious condition.',
    identifying_details: 'none published in the notice; do not infer names, fault or motive',
    staff_response: 'staff accompanied the affected audience member to a hospital as a precaution',
    independent_investigation: 'not included in the source',
  },
  ticketing: {
    earlier_purchase_order_method: 'changed from purchase-order entry to lottery because overnight queues affected neighboring businesses/local area',
    lottery_effect_report: 'management says multiple-ticket buying led to a discrepancy between tickets issued and people entering; no count or rate provided',
    prior_seat_and_limit_change: { stated_cause: 'back chair row removed after audience-contact concerns', ticket_sales_limit_previous: 300, ticket_sales_limit_changed_to: 275, stated_entry_count_changed_to: 240, independently_audited: false },
    response_to_current_incident: { ticket_sales_limit: 250, status: 'provisional', effective_date: 'unknown', end_date: 'unknown' },
    actual_incident_show_admissions: 'unknown',
  },
  related_event_ids: ['akb-2006-theater-cheering-manners-and-safety-reminder', 'akb-2006-theater-275-capacity-88-chairs-layout-trial'],
  related_event_relation_note: 'H503 is a separate conduct reminder; H504 is a separate single-show 275-capacity seating notice. This source gives adjacent safety/ticket-policy context, but does not prove same-day identity or that the H503 reminder caused this incident.',
  playability: 'research_only; a fictional fan may weigh whether to seek a theater ticket when access is limited and safety procedures are changing, or choose a later show/remote interest/skip. Present the reported incident neutrally with no named fan, blame, injury spectacle or reward. Ticket scarcity and the announced 240/250 figures do not predict a player’s lottery result or attendance.',
  scope_note: 'Month-level group-only policy and safety history. Preserve the official value sequence and its differing meanings; do not merge the 240 entry figure with H504’s 275/88 single-show layout or treat 250 as an audited attendance number.',
});
matrix.rows.push({
  id: 'H508', subject: '劇場匿名觀眾碰撞、售票制度變更與暫定250張售票數', year_range: '2006-05',
  claim_ids: ['AKB15-C2190'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'one directly opened official May notice / one claim / one group-only safety and ticket policy event; month-level; stated 300→275 / 240 entry figure / provisional 250; no independent audit or member cast',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the anonymous non-serious incident non-graphic and attributed to the official notice. Preserve purchase-order to lottery history, management-reported multiple-ticket mismatch, the stated 300→275 sale limit and 240 entry figure, and the subsequent provisional 250 sale limit as distinct values. Do not treat 240 as independently audited incident-show attendance, infer the temporary cap duration, name/blame audience members, or merge with H503/H504. No member, runtime, save/replay or frozen-v0.11 change.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2072', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2190', 'data/research/2026-10-25-akb-milestones/events.json#akb-2006-theater-crowding-incident-and-temporary-sales-cap-250', 'docs/research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md'],
  note: 'Safety and admission rules are direct group history. No fan identity, medical detail beyond the official non-serious result, audience denominator, independently audited attendance, or player ticket outcome is known.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const terminalAllow = "'H507']"; const allowCount = validator.split(terminalAllow).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H507 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(terminalAllow, "'H507','H508']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H507')", "researchSummary.latest_research_batch==='H507'||researchSummary.latest_research_batch==='H508')");
validator = validator.replace("researchSummary.latest_research_batch==='H507'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h507_runtime_changed===false", "(researchSummary.latest_research_batch==='H507'||researchSummary.latest_research_batch==='H508')&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h507_runtime_changed===false");
const h507Totals = 'sources.length===2069&&claims.length===2182&&groupEvents.length===1553&&memberEvents.length===5403&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.member_years_meeting_assigned_topic_target===695&&coverageRaw.counts.member_years_below_assigned_topic_target===603&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===494&&historyMatrix.counts.checks===493&&historyMatrix.counts.gap===476';
must(validator.includes(h507Totals), 'H507 exact validator contract changed unexpectedly.');
validator = validator.replace(h507Totals, 'sources.length>=2069&&claims.length>=2182&&groupEvents.length>=1553&&memberEvents.length>=5403&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.member_years_meeting_assigned_topic_target>=695&&coverageRaw.counts.member_years_below_assigned_topic_target>=603&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=495&&historyMatrix.counts.checks>=494&&historyMatrix.counts.gap>=477');
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H508 "), 'H508 validator insertion point missing or already present.');
const acceptance = `check('H508 preserves the official non-graphic theater incident and distinct 300/275/240/250 ticket-policy values',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2072'),c=claims.find(x=>x.id==='AKB15-C2190'),e=groupEvents.find(x=>x.id==='akb-2006-theater-crowding-incident-and-temporary-sales-cap-250'),r=historyMatrix.rows.find(x=>x.id==='H508'),report=readFileSync(resolve(root,'docs/research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md'),'utf8');
 requireValue(s?.source_level==='A_official_contemporaneous_theater_safety_incident_and_ticketing_notice'&&s?.retrieval_status==='direct_official_post_and_month_archive_opened'&&s?.published_at===null&&s?.url.includes('entry-10012769645.html')&&s?.archive_url.includes('archive-200605.html'),'H508 must use the directly opened official May safety notice with its exact day unknown.');
 requireValue(c?.event_date==='2006-05'&&c?.date_precision.includes('本日')&&c?.claim.includes('300改為275')&&c?.claim.includes('240')&&c?.claim.includes('暫定把售票數下調至250')&&c?.claim.includes('不是本次事故場次的獨立點算觀眾數'),'H508 must preserve month precision and distinguish the policy numbers from audited attendance.');
 requireValue(e?.member_ids.length===0&&e?.safety?.identifying_details.includes('do not infer names')&&e?.safety?.independent_investigation.includes('not included')&&e?.ticketing?.prior_seat_and_limit_change?.ticket_sales_limit_previous===300&&e?.ticketing?.prior_seat_and_limit_change?.ticket_sales_limit_changed_to===275&&e?.ticketing?.prior_seat_and_limit_change?.stated_entry_count_changed_to===240&&e?.ticketing?.response_to_current_incident?.ticket_sales_limit===250&&e?.ticketing?.response_to_current_incident?.end_date==='unknown','H508 must keep anonymization, source limits and all four distinct ticket figures.');
 requireValue(e?.related_event_relation_note.includes('does not prove same-day identity')&&e?.playability.startsWith('research_only')&&r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&report.includes('不把觀眾事故寫成戲劇高潮')&&report.includes('未接入runtime'),'H508 stays group-only, non-sensational and research-only.');
 requireValue(sources.length>=2070&&claims.length>=2183&&groupEvents.length>=1554&&memberEvents.length>=5403&&coverageRaw.members.length>=421&&coverageRaw.member_years.length>=1298&&coverageRaw.counts.source_member_event_candidate_rows===memberEvents.length&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length>=3612&&historyMatrix.counts.rows>=495&&historyMatrix.counts.checks>=494&&historyMatrix.counts.gap>=477,'H508 adds one source/claim/group event/gap and no member/year/date-presence facts.');
 requireValue(researchSummary.latest_research_batch==='H508'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h508_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H508 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H508'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_research_batch_runtime_changed = false; summary.latest_batch_runtime_changed = false; summary.h508_runtime_changed = false;
summary.latest_research_batch_note = 'H508 adds an anonymized official May theater-safety report and the associated admission-policy sequence: purchase-order entry to lottery, stated 300-to-275 ticket-sales change with a stated 240 entry figure, then a provisional 250 ticket-sales cap after an unnamed non-serious audience collision. The 240 is not independently audited attendance for the incident show; dates and cap duration remain unknown. No member rows or date-presence facts added.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };

const report = `# H508研究稿｜劇場匿名事故、售票程序與暫定250張上限\n\n## 官方公告記錄\n\nAKB48 Official Blog〈本日〉列於2006年5月官方月檔，正文稱當日劇場公演中，一名站立區觀眾與後方人士接觸後失衡，撞到坐席末排一名女性觀眾。她受驚不適，由劇場工作人員陪同到醫院；官方稱檢查結果無大礙。公告沒有公布姓名、病歷、長期後果或獨立調查。本研究保留非具名、非圖像化安全記錄，不把觀眾事故寫成戲劇高潮。來源：<https://ameblo.jp/akihabara48/entry-10012769645.html>；[2006年5月官方月檔](https://ameblo.jp/akihabara48/archive-200605.html)。\n\n## 票務數字的先後與口徑\n\n官方說明數次運作調整：因有人通宵排隊而影響鄰近商戶與地域，入場方式由按購票先後改為抽選；營運方稱抽選後多票購買造成「已發券數」與「實際入場人數」有差距，但沒有給差距或購票者總數。其後因觀眾身體碰撞疑慮，移除椅席最後排，售票數由300改成275，公告稱所述實入場者數改為240。本次安全事故後，官方再決定暫定把售票數減至250。\n\n300、275、240、250不是同一種數字：前兩者是不同階段的售票數，240是官方所稱的入場者數調整值，250是事故後暫行售票上限。沒有獨立票務帳目、單場實際點算、算法、上限結束日或確切生效日期；不能把240當成事故場實際出席數，亦不能推算抽選率或座位容量。\n\nH503另有劇場行為提醒，H504另有一場275人／88椅公告。本批把它們作相鄰安全與座位政策來源，不宣稱同日、同場，也不推定H503公告導致本次事故。\n\n## 玩家情境提案（research-only）\n\n- 玩家可能記得劇場入場由排隊先後轉為抽選，也可能在售票數暫降時選擇試抽、改看其他演出、等到日後規則清楚，或只透過媒體／朋友得知；不保證抽中或入場。\n- 票數縮減後，學生、遠方觀眾、工作者可以衡量一次劇場旅程的時間與交通；選擇略過不扣粉絲忠誠，也不把消費作為成功指標。\n- 安全事故只以匿名政策回顧呈現，不播放碰撞畫面、不安排玩家靠近受傷觀眾、不把傷害或責任推給具名粉絲。\n\n以上是根據售票規則及公告限制設計的虛構玩家分支，尚未接入runtime、存檔或replay。\n\n## H508增量與驗收界線\n\n新增1來源、1主張、1個group-only事件及1項矩陣缺口；新增0成員候選／身份／人年／日期presence。索引2070來源／2183主張／1554群體事件／5403成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣495列／494 checks／477 gaps。未改runtime或凍結v0.11。`;
write('docs/research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md', report);

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator); put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H508', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

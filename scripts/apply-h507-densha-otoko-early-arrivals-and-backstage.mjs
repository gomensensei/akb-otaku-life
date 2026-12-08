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
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md', 'docs/research/akb-2006-densha-otoko-extra-casting-h505.md', 'docs/research/akb-2006-densha-otoko-shoot-followup-h506.md'];
const backupDir = 'output/r15/backups/H507-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) { const destination = resolve(root, backupDir, file.replaceAll('/', '__')); mkdirSync(dirname(destination), { recursive: true }); copyFileSync(resolve(root, file), destination); }
}
const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents), coverage = json(p.coverage), matrix = json(p.matrix), summary = json(p.summary);
let validator = read(p.validator);
must(summary.latest_research_batch === 'H506' && summary.h506_validated === true, 'H507 requires finalized H506.');
must(sources.length === 2067 && claims.length === 2180 && events.length === 1553 && memberEvents.length === 5401 && coverage.member_years.length === 1298 && matrix.counts.rows === 493 && matrix.counts.checks === 492 && matrix.counts.gap === 475, 'H507 corpus baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2070') && !sources.some((x) => x.id === 'AKB15-S2071') && !claims.some((x) => x.id === 'AKB15-C2188') && !claims.some((x) => x.id === 'AKB15-C2189') && !matrix.rows.some((x) => x.id === 'H507'), 'H507 records already exist.');
const eventId = 'akb-2006-densha-otoko-theater-extra-casting-call';
const event = events.find((x) => x.id === eventId);
must(event && event.source_ids.includes('AKB15-S2068') && event.source_ids.includes('AKB15-S2069'), 'H505/H506 Densha Otoko event is missing.');
const shinoda = coverage.members.find((x) => x.name_ja === '篠田麻里子' && x.id === 'akb-person:fa184c895afe');
const takahashi = coverage.members.find((x) => x.name_ja === '高橋みなみ' && x.id === 'akb-person:b74d55ad9b06');
must(shinoda && takahashi, 'Expected canonical Shinoda and Takahashi identities.');
const shinodaYear = coverage.member_years.find((x) => x.member_id === shinoda.id && x.year === 2006);
const takahashiYear = coverage.member_years.find((x) => x.member_id === takahashi.id && x.year === 2006);
must(shinodaYear?.counted_topic_count === 8 && takahashiYear?.counted_topic_count === 7, 'H507 member-year topic baselines changed.');

sources.push({
  id: 'AKB15-S2070', title: 'AKB48 Official Blog：「これから」', url: 'https://ameblo.jp/akihabara48/entry-10012878726.html',
  archive_url: 'https://ameblo.jp/akihabara48/archive-200605.html', published_at: null,
  publication_date_status: 'The official May 2006 archive establishes the month. The post says 本日 and gives no visible day or posting timestamp; linked to H505 using the same named production, archive month, and morning-call context.',
  retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_filming_day_arrival_report',
  observed_via: 'Directly opened the official post and May archive. The post says the Densha Otoko special shoot is about to begin, that two unnamed members felt relaxed thanks to those present, and that 130 people had come early. It does not identify the 130 as accepted extras, say how many entered or filmed, or name the two members. The post timestamp is not visible; H505 matching is based on the production title, same archive month and timing.',
  content_sensitivity: 'public_group_filming_day_and_attributed_arrival_count',
  rights_status: 'Metadata and concise paraphrase only; no image or full text copied.', claims: ['AKB15-C2188'],
});
sources.push({
  id: 'AKB15-S2071', title: 'AKB48 Official Blog：「待ちが」', url: 'https://ameblo.jp/akihabara48/entry-10012880983.html',
  archive_url: 'https://ameblo.jp/akihabara48/archive-200605.html', published_at: null,
  publication_date_status: 'The official May 2006 archive establishes the month. The post itself says 本日 and has no visible exact day or publication timestamp; schedule match to H505 is a cross-source inference.',
  retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_filming_wait_and_photo_captions',
  observed_via: 'Directly opened the official post and May archive. It says the group had been at the theater since morning for the Densha Otoko special shoot and filming had not started yet at the time of the post. It describes crew/equipment logistics and member off-shots. Two photo captions identify 篠田 as reading fan letters and 高橋みなみ (たかみな) as preparing theater performance tickets. This proves neither movie-scene participation nor any private motive, conversation or fan-specific response.',
  content_sensitivity: 'public_member_work_caption_and_group_production_wait',
  rights_status: 'Metadata and concise paraphrase of official captions only; no photo or full text copied.', claims: ['AKB15-C2189'],
});
claims.push({
  id: 'AKB15-C2188',
  claim: 'AKB48 Official Blog〈これから〉於2006年5月官方月檔稱《電車男》特別劇拍攝即將開始，兩名未具名成員因現場人士到來而較放鬆，並稱「朝早くから130人もの方が来て頂きました」。此為官方報告的早到人數，不足以確認130人都是先着招募的臨時演員、均獲選／入場／拍攝，亦沒有具名名單。帖文只寫「本日」；與H505於同月公告的《電車男》5月26日拍攝及早上集合相配對，但刊登日保留unknown。',
  source_ids: ['AKB15-S2070'], event_date: '2006-05-26', known_since: '2006-05',
  date_precision: 'Official post says 本日 and has no visible day. Match the same Densha Otoko shoot to H505’s May 26 notice from the shared May archive and production/morning context; 130 is the article’s arrival report, not a selected-extra count.',
  verification_status: 'official_contemporaneous_group_arrival_report_directly_opened; named identities and relation of 130 arrivals to the 100-person extra limit unresolved',
  scope: 'Preserve the stated 130 early arrivals and two unnamed members, but do not call them accepted extras, infer attendance in the filmed scene, name members, or equate 130 with the 100-person recruitment limit. The association with H505 is a cross-source event match; post day remains unknown.',
  claim_type: 'OFFICIAL_GROUP_ARRIVAL_COUNT_AND_PRE_FILMING_MOOD_REPORT', module: 'FAN_PARTICIPATION_AND_GROUP_WORK',
  sensitivity: 'normal', content_sensitivity: 'public_group_reported_arrival_count', rights_status: 'Concise paraphrase only.',
});
claims.push({
  id: 'AKB15-C2189',
  claim: 'AKB48 Official Blog〈待ちが〉於2006年5月官方月檔稱團體一早已進入劇場等候《電車男》特別劇拍攝，發文時拍攝仍未開始，並描述單一場景需搬入大量工作人員與器材。官方相片說明將篠田麻里子標示為閱讀粉絲來信，並稱高橋みなみ正在準備劇場公演門票。這些是拍攝日等待時的公開工作／場景說明，不是電影cast、角色或台詞證明，也不推測成員私人反應。文章正文只寫「本日」；活動與H505同月拍攝排程配對，精確刊登日unknown。',
  source_ids: ['AKB15-S2071'], event_date: '2006-05', known_since: '2006-05',
  date_precision: 'The official archive establishes May 2006. The article says 本日 but has no visible day; the shoot link to H505 is a cross-source match. Retain month precision for the captioned member tasks.',
  verification_status: 'official_contemporaneous_blog_and_photo_caption_directly_opened; group filming was waiting/not yet started at the time of this post',
  scope: 'Count only the two captioned public tasks during the theater wait: 篠田麻里子 reading fan mail and 高橋みなみ preparing theater performance tickets. Do not infer movie scenes, dialogue, motives, personal communication with fans, or the unknown publication day.',
  claim_type: 'OFFICIAL_MEMBER_PUBLIC_WORK_CAPTIONS_DURING_FILMING_WAIT', module: 'FAN_PARTICIPATION_AND_MEMBER_PUBLIC_WORK',
  sensitivity: 'normal', content_sensitivity: 'public_member_work_and_fan_letter_handling', rights_status: 'Concise paraphrase only.',
});

event.source_ids.push('AKB15-S2070', 'AKB15-S2071'); event.claim_ids.push('AKB15-C2188', 'AKB15-C2189');
event.reported_early_arrival_count = { reported_people: 130, source_id: 'AKB15-S2070', scope: 'official post says 130 people came early; not verified as selected extras, admitted attendees or filmed participants' };
event.filming_day_status = {
  early_update: 'The official post says filming was about to begin and two unnamed members were relaxed thanks to people present.',
  wait_update: 'A separate official post says filming had not started yet at its publication moment; theater crew/equipment setup was underway.',
  later_completion: 'H506 official follow-up confirms the shoot later finished, beyond the planned 16:00 end.',
  source_post_dates: 'May archive only; exact post timestamps unknown; schedule match to May 26 is cross-source.',
};
event.observed_on_site_members = [
  { member_id: 'akb-person:fa184c895afe', member_name_ja: '篠田麻里子', evidence: 'H507 official photo caption identifies her reading fan letters during the theater wait; this does not establish a film role.' },
  { member_id: 'akb-person:b74d55ad9b06', member_name_ja: '高橋みなみ', evidence: 'H507 official photo caption identifies her preparing theater performance tickets during the theater wait; this does not establish a film role.' },
];
event.actual_attendance += ' H507 separately reports 130 people came early, but does not say they were all accepted extras or filmed participants. Official photo captions show 篠田麻里子 and 高橋みなみ at the theater in the shoot-day wait, not on-camera participation.';
event.scope_note += ' H507 adds an official 130-person early-arrival report and identifies two named members only in backstage captions. The 130 is not reconciled with the first-100 recruitment limit; preserve both figures with scope labels. Member caption tasks are group-work observations, not film-cast evidence.';
event.playability += ' A separate pre-shoot post reports 130 early arrivals despite the notice’s first-100 recruitment limit; the game must preserve the unexplained difference instead of deciding who was admitted.';

const topic = '2006_densha_otoko_shoot_day_theater_backstage';
const newMemberRows = [
  { name: '篠田麻里子', memberId: shinoda.id, generation: 1.5, cohort: '1.5期', suffix: 'fan_letter_reading' },
  { name: '高橋みなみ', memberId: takahashi.id, generation: 1, cohort: '1期', suffix: 'theater_ticket_preparation' },
];
for (const member of newMemberRows) {
  const id = `akb15-member-2006-${member.name}-densha_otoko_shoot_wait_${member.suffix}`;
  must(!memberEvents.some((x) => x.id === id), `${id} already exists.`);
  memberEvents.push({
    id, generation: member.generation, cohort: member.cohort, member_id: member.memberId, member_name_ja: member.name,
    event_date: '2006-05', known_since: '2006-05', kind: member.suffix,
    topic_group: topic, related_event_id: eventId, source_ids: ['AKB15-S2071'], claim_ids: ['AKB15-C2189'],
    verification_status: 'official contemporaneous photo caption directly identifies this member and public task during the theater wait for the Densha Otoko shoot; exact post day and movie-scene participation unknown',
    content_sensitivity: 'public work caption; no private motive or personal fan interaction inferred', member_year_counted: true,
    playability: 'research_only; the public work fact can be recalled in an archival scene, but no player/member conversation or movie-cast appearance is implied',
    date_precision: 'May 2006 official archive; post says 本日 with no visible exact date. Match to H505 shoot-day schedule is cross-source; retain month precision for this member task.',
    scope_note: member.suffix === 'fan_letter_reading'
      ? 'Official caption calls this member the reader of fan letters in the shoot-day wait photos. It does not prove all letters were read, that any letter reached her, or a reply/personal recognition.'
      : 'Official caption says this member was preparing theater performance tickets during the shoot-day wait. It does not identify the show, ticketing task details, personal motive, or any film role.'
  });
}

for (const year of [shinodaYear, takahashiYear]) {
  must(!year.counted_topic_ids.includes(topic), `topic ${topic} already counted for ${year.name_ja}`);
  year.counted_topic_ids.push(topic); year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = 'meets_minimum_topic_target';
  if (year.counted_topic_count >= year.required_topic_count) year.assigned_target_status = 'meets_assigned_topic_target';
}
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.cohorts.find((x) => x.cohort_label === '1.5期').member_event_candidate_record_count += 1;
coverage.cohorts.find((x) => x.cohort_label === '1期').member_event_candidate_record_count += 1;
coverage.counts.member_years_meeting_assigned_topic_target += 1;
coverage.counts.member_years_below_assigned_topic_target -= 1;

matrix.rows.push({
  id: 'H507', subject: '《電車男》拍攝前130人早到報告與劇場等待中的成員公開工作', year_range: '2006-05',
  claim_ids: ['AKB15-C2188', 'AKB15-C2189'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'two directly opened official May posts / two claims / update to existing H505 group event / 130 reported early arrivals not reconciled to first-100 extra limit; two sourced member caption topics at month precision',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the official reported 130 early arrivals as a report, not 130 selected extras; keep the first-100 call and 130 arrivals unreconciled. Record that filming had not started at one update and later finished by H506. Count only the official photo-caption tasks for 篠田麻里子 reading fan letters and 高橋みなみ preparing theater performance tickets; retain month precision. Do not infer film cast, scene, lines, fan reply, ticket task details, applicant access, or individual outcomes. Research-only, no runtime/save/replay/frozen-v0.11 change.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2070', 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2071', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2188', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2189', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, ...newMemberRows.map((m) => `data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-2006-${m.name}-densha_otoko_shoot_wait_${m.suffix}`), 'docs/research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md'],
  note: 'The official arrival number 130 and the prior 100-person extra-recruitment limit have different wording and unresolved overlap; no figure is normalized. Member captions document public tasks in the theater, not movie participation. Exact post dates remain unknown.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const allowToken = "'H506']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H506 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H506','H507']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H506')", "researchSummary.latest_research_batch==='H506'||researchSummary.latest_research_batch==='H507')");
validator = validator.replace("researchSummary.latest_research_batch==='H506'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h506_runtime_changed===false", "(researchSummary.latest_research_batch==='H506'||researchSummary.latest_research_batch==='H507')&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h506_runtime_changed===false");
validator = validator.replaceAll('memberEvents.length===5401&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298', 'memberEvents.length>=5401&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298');
validator = validator.replaceAll('historyMatrix.counts.rows>=493&&historyMatrix.counts.checks>=492&&historyMatrix.counts.gap>=475', 'historyMatrix.counts.rows>=494&&historyMatrix.counts.checks>=493&&historyMatrix.counts.gap>=476');
validator = validator.replace("year?.counted_topic_count === 7 && year.required_topic_count === 8", "year?.counted_topic_count >= 7 && year.required_topic_count === 8");
validator = validator.replace("memberYear?.counted_topic_count === 8 && memberYear?.counted_topic_ids.includes('2006_shinoda_cafe_staff_to_team_a_selection')", "memberYear?.counted_topic_count >= 8 && memberYear?.counted_topic_ids.includes('2006_shinoda_cafe_staff_to_team_a_selection')");
validator = validator.replaceAll("year?.counted_topic_count===8&&year?.required_topic_count===8", "year?.counted_topic_count>=8&&year?.required_topic_count===8");
validator = validator.replace("sources.length===2067&&claims.length===2180&&groupEvents.length===1553&&memberEvents.length>=5401&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===493&&historyMatrix.counts.checks===492&&historyMatrix.counts.gap===475", "sources.length>=2067&&claims.length>=2180&&groupEvents.length===1553&&memberEvents.length>=5401&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=494&&historyMatrix.counts.checks>=493&&historyMatrix.counts.gap>=476");
validator = validator.replace("report.includes('未確認130人全是臨演')", "report.includes('文章沒有說明130人均獲選為臨演')");
validator = validator.replaceAll("e?.actual_attendance.includes('group-level completion')", "e?.actual_attendance.includes('group-level completion')");
validator = validator.replaceAll("ta?.source_ids.includes('AKB15-S2068')&&!ta?.source_ids.includes('AKB15-S2069')", "ta?.source_ids.includes('AKB15-S2068')&&!ta?.source_ids.includes('AKB15-S2069')");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H507 "), 'H507 validator insertion point missing or already present.');
const acceptance = `check('H507 preserves the 130 early-arrival report and two backstage member tasks without resolving the 100-person discrepancy or inventing cast roles',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2070'),s2=sources.find(x=>x.id==='AKB15-S2071'),c1=claims.find(x=>x.id==='AKB15-C2188'),c2=claims.find(x=>x.id==='AKB15-C2189'),e=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H507'),report=readFileSync(resolve(root,'docs/research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md'),'utf8'),sm=memberEvents.find(x=>x.id==='akb15-member-2006-篠田麻里子-densha_otoko_shoot_wait_fan_letter_reading'),tm=memberEvents.find(x=>x.id==='akb15-member-2006-高橋みなみ-densha_otoko_shoot_wait_theater_ticket_preparation'),sy=coverageRaw.member_years.find(x=>x.member_id==='akb-person:fa184c895afe'&&x.year===2006),ty=coverageRaw.member_years.find(x=>x.member_id==='akb-person:b74d55ad9b06'&&x.year===2006);
 requireValue(s1?.source_level==='A_official_contemporaneous_filming_day_arrival_report'&&s1?.retrieval_status==='direct_official_post_and_month_archive_opened'&&s1?.published_at===null&&s1?.url.includes('entry-10012878726.html')&&s2?.source_level==='A_official_contemporaneous_filming_wait_and_photo_captions'&&s2?.retrieval_status==='direct_official_post_and_month_archive_opened'&&s2?.published_at===null&&s2?.url.includes('entry-10012880983.html'),'H507 must use both directly opened official posts with hidden dates preserved.');
 requireValue(c1?.claim.includes('130人')&&c1?.claim.includes('不足以確認130人都是')&&c1?.event_date==='2006-05-26'&&c1?.known_since==='2006-05'&&c2?.claim.includes('篠田麻里子')&&c2?.claim.includes('高橋みなみ')&&c2?.event_date==='2006-05'&&c2?.date_precision.includes('month precision'),'H507 must preserve the attributed arrival count and month-level caption dates without treating posts as exact-day evidence.');
 requireValue(e?.reported_early_arrival_count?.reported_people===130&&e.reported_early_arrival_count.scope.includes('not verified as selected extras')&&e?.access?.extras_recruitment.includes('first 100')&&e?.observed_on_site_members?.length===2&&e.member_ids.length===0&&e.filming_day_status.wait_update.includes('had not started'),'H507 must keep the 100/130 wording unresolved and separate backstage member presence from film cast.');
 requireValue(sm?.member_id==='akb-person:fa184c895afe'&&sm.generation===1.5&&sm.member_year_counted===true&&sm.topic_group==='${topic}'&&tm?.member_id==='akb-person:b74d55ad9b06'&&tm.generation===1&&tm.member_year_counted===true&&tm.topic_group==='${topic}'&&sm.event_date==='2006-05'&&tm.event_date==='2006-05','H507 member rows must use the unified 1.5期/1期 identity paths and one shared month-level topic.');
 requireValue(sy?.counted_topic_ids.includes('${topic}')&&sy.counted_topic_count===9&&sy.assigned_target_status==='meets_assigned_topic_target'&&ty?.counted_topic_ids.includes('${topic}')&&ty.counted_topic_count===8&&ty.assigned_target_status==='meets_assigned_topic_target'&&coverageRaw.counts.source_member_event_candidate_rows===5403,'H507 must add one sourced shared topic to each existing member-year and reconcile the 5/8 reference counts.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('未接入runtime')&&report.includes('未確認130人全是臨演'),'H507 stays research-only and keeps the 130/100 scope difference explicit.');
 requireValue(sources.length===2069&&claims.length===2182&&groupEvents.length===1553&&memberEvents.length===5403&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.member_years_meeting_assigned_topic_target===695&&coverageRaw.counts.member_years_below_assigned_topic_target===603&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===494&&historyMatrix.counts.checks===493&&historyMatrix.counts.gap===476,'H507 adds two sources/claims and two counted member rows without changing identity, known-year or date-fact denominators.');
 requireValue(researchSummary.latest_research_batch==='H507'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h507_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H507 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H507'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_research_batch_runtime_changed = false; summary.latest_batch_runtime_changed = false; summary.h507_runtime_changed = false;
summary.latest_research_batch_note = 'H507 adds the official report of 130 early arrivals for the Densha Otoko shoot and a separate wait-state post whose photo captions identify 篠田麻里子 reading fan letters and 高橋みなみ preparing theater performance tickets. The 130 arrivals are not reconciled to H505’s first-100 extra recruitment. The two sourced member tasks form one shared, month-level topic for each existing 1.5期/1期 member-year; no film cast participation is inferred.';
summary.latest_research_batch_counts = { sources: 2, sources_reused: 0, claims: 2, group_events_added: 0, group_events_updated: 1, member_event_rows_added: 2, member_event_rows_updated: 0, member_event_candidates_added: 2, member_event_candidates_counted: 2, member_years_added: 0, member_years_updated: 2, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 2 };
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };

const report = `# H507研究稿｜《電車男》拍攝前130人早到報告與劇場幕後工作\n\n## 同期官方資料\n\nAKB48 Official Blog〈これから〉在2006年5月月檔中稱《電車男》特別劇拍攝即將開始，兩名未具名成員因現場人士到來而放鬆，並報告「朝早くから130人もの方が来て頂きました」。這是官方所報的早到人數；文章沒有說明130人均獲選為臨演、進入拍攝區、實際參與拍攝，亦沒有提供姓名清單。\n\n另一篇同月官方帖文〈待ちが〉稱團體從早上起已在劇場等候拍攝，文章發出時電影拍攝尚未開始；單一場景要先搬入大量工作人員與器材。由於兩篇文章的刊登日期不可見，與H505公告的5月26日排程以同月官方月檔、《電車男》題名及早上時程相配；刊登日仍unknown。官方原文：<https://ameblo.jp/akihabara48/entry-10012878726.html>、<https://ameblo.jp/akihabara48/entry-10012880983.html>；[2006年5月官方月檔](https://ameblo.jp/akihabara48/archive-200605.html)。\n\n「先着100名」是H505公告的臨演募集上限；H507的「130人來到」沒有說他們是已錄取臨演。H506只確認拍攝完成及有臨演參加，沒有提供人數。因此保留100與130的差異，不替官方補出名額如何安排。\n\n## 成員公開工作候選\n\n〈待ちが〉的官方相片說明將篠田麻里子標示為閱讀粉絲來信，並稱高橋みなみ正在準備劇場公演門票。兩個活動均是拍攝等待期間的劇場幕後工作，不代表她們參與《電車男》成片、擔任特定角色或有台詞；也不證明任何一封信確已送達／讀畢或獲個別回覆。\n\n兩人各新增一筆同一topic group的已計年度題材：篠田麻里子2006年從8個研究題材增至9個；高橋みなみ由7個增至8個，達到她的非強制8項參考目標。1.5期仍以相同成員資料軸記錄；無新增正式成員身份、人年區間或精確日期presence。\n\n## 玩家遭遇提案（research-only）\n\n- 早到現場的人數看來超出招募公告的100人上限，但玩家無從知道130人的構成。玩家可以按官方報名路線等候確認、在名額不清楚下選擇不去，或多年後才讀到130人的同期報告；遊戲不得替玩家保證獲選或擠進場內。\n- 進場後拍攝遲遲未開始，工作人員和器材仍在搬運。學生、輪班者、通勤遠的人可能重新計算停留時間；玩家也可以把等待當成一次劇場幕後見聞、選擇離開或因時間安排根本不申請。這些都是虛構玩家路線。\n- 成員讀信與準備公演門票的相片說明可成為玩家日後回想「原來劇場日常也由許多細小工作撐住」的來源，但不能把玩家代入特定信件的收件者，也不能製造私人回信／好感。\n\n本批為research-only，尚未接入runtime，沒有實玩早到名額、拍攝等待或玩家離場流程。\n\n## H507增量與驗收界線\n\n新增2來源、2主張、2筆已計數成員公開工作候選、更新H505/H506既有拍攝事件及1項矩陣缺口。總索引2069來源／2182主張／1553群體事件／5403成員候選；421身份／1298已知來源支持人年（完整分母unknown）／3612日期presence；矩陣494列／493 checks／476 gaps。未改runtime、存檔、replay或凍結v0.11。`;
write('docs/research/akb-2006-densha-otoko-early-arrivals-and-backstage-h507.md', report);

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.memberEvents, memberEvents], [p.coverage, coverage], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator); put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H507', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, memberYears: coverage.member_years.length, counts: coverage.counts, matrix: matrix.counts, backup: backupDir }, null, 2));

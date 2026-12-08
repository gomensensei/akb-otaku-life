import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H541-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const documents = [
  'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md',
  'docs/research/akb-member-generation-coverage.md',
];
const reportPath = 'docs/research/akb-2007-bingo-tower-shibuya-lottery-roster-h541.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => [...new Set(values)];

ensure(!existsSync(backup) && !existsSync(resolve(root, reportPath)), 'H541 backup or report already exists; inspect before rerunning.');
const sources = json(paths.sources);
const claims = json(paths.claims);
const events = json(paths.events);
const memberEvents = json(paths.memberEvents);
const coverage = json(paths.coverage);
const staged = json(paths.staged);
const matrix = json(paths.matrix);
const summary = json(paths.summary);
let validator = read(paths.validator);

ensure(summary.latest_research_batch === 'H540' && summary.h540_validated === true && summary.h540_validation_passed === 547 && summary.h540_validation_failed === 0, 'H541 requires the validated H540 baseline.');
ensure(sources.length === 2126 && claims.length === 2235 && events.length === 1591 && memberEvents.length === 5550 && coverage.members.length === 421 && coverage.member_years.length === 1304 && matrix.counts.rows === 525 && matrix.counts.checks === 524 && matrix.counts.gap === 507, 'H541 baseline changed; inspect before applying.');

const sourceId = 'AKB15-S42';
const claimId = 'AKB15-C2244';
const eventId = 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20';
const topic = 'tower_shibuya_bingo_buyer_lottery_event';
const publishedAt = '2007-07-15T07:38:08+09:00';
const participantNames = ['前田敦子','高橋みなみ','篠田麻里子','板野友美','峯岸みなみ','中西里菜','大島麻衣','秋元才加','宮澤佐江','小野恵令奈','河西智美','大島優子','増田有華','奥真奈美'];
const newTopicRows = participantNames.filter((name) => !memberEvents.some((row) => row.topic_group === topic && row.member_name_ja === name));
ensure(sources.some((row) => row.id === sourceId && row.url === 'https://ameblo.jp/akihabara48/entry-10039920992.html'), 'H541 must enrich the already indexed official source, not duplicate its URL.');
ensure(!claims.some((row) => row.id === claimId) && !matrix.rows.some((row) => row.id === 'H541'), 'H541 claim or matrix row already exists.');
ensure(participantNames.length === 14 && newTopicRows.length === 11, `Expected 14 official roster names and 11 additions; found ${participantNames.length}/${newTopicRows.length}.`);

const source = sources.find((row) => row.id === sourceId);
const event = events.find((row) => row.id === eventId);
ensure(event && event.event_date === '2007-07-20' && event.member_names_ja.length === 3, 'Expected to expand the existing partial Tower Shibuya event record.');
const people = participantNames.map((name) => {
  const member = coverage.members.find((row) => row.name_ja === name);
  const year = member && coverage.member_years.find((row) => row.member_id === member.id && row.year === 2007);
  const cohortPath = member?.cohort_memberships?.find((row) => row.cohort_label === year?.cohort_label);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === year?.cohort_label);
  const existing = memberEvents.find((row) => row.topic_group === topic && row.member_name_ja === name);
  ensure(member && year && cohortPath && cohort, `Missing canonical 2007 identity/year/cohort for ${name}.`);
  ensure(!year.counted_topic_ids.includes(topic) || existing?.member_year_counted === true, `H541 topic duplication or inconsistent prior count for ${name}.`);
  return { name, member, year, cohortPath, cohort, existing, generation: year.generation, cohortLabel: year.cohort_label };
});
ensure(new Set(people.map((person) => person.member.id)).size === 14, 'Official roster names must resolve to 14 distinct identities.');

source.published_at = publishedAt;
source.publication_date_status = 'The official blog entry’s indexed rendering shows 2007-07-15 07:38:08 JST; the directly opened body does not render that timestamp. Preserve the observed timestamp precision and provenance.';
source.retrieved_at = '2026-11-19';
source.retrieval_status = 'Direct official blog notice opened; the official entry’s indexed rendering displays 2007-07-15 07:38:08 JST. The article schedules the event and lists 14 participants; no as-run report was located.';
source.observed_via = 'Directly opened 2026-11-19. The notice schedules the Tower Records Shibuya B1F STAGE ONE special BINGO game and handshake event for 2007-07-20 at 19:00 and names 14 planned AKB48 participants. Its indexed rendering displays 2007-07-15 07:38:08 JST; that timestamp is not visible in the opened body text. It describes eligible「BINGO!」CD purchase at the Tower Records Shibuya shop from product arrival on July 17 through closing at 23:00 on July 18 for one numbered lottery ticket per CD; reservations alone and purchases from July 19 do not qualify. Winners are announced July 19 at noon; selected numbered tickets must be exchanged for admission tickets from July 20 at 17:30, with admission number separately drawn. Multiple admission tickets still permit only one handshake per person. The source gives no number of winning tickets, stock, probability, CD price, event as-run record or individual attendance.';
source.content_sensitivity = 'Public event schedule, rules and member metadata only; no private interaction asserted.';
source.rights_status = 'Store factual metadata and concise paraphrase only; no photographs, artwork, lyrics, audio, video or full article copied.';
source.claims = unique([...(source.claims ?? []), claimId]);

const claim = {
  id: claimId,
  claim: 'AKB48 Official Blog’s indexed post timestamp is 2007-07-15 07:38:08 JST; its contemporaneous notice schedules the Tower Records Shibuya「BINGO!」special BINGO and handshake event for July 20 at 19:00 and names 14 members. The physical-store purchase window (July 17 product arrival through July 18 closing at 23:00) gives one numbered lottery ticket per eligible CD; winners are announced July 19 at noon and must exchange the winning ticket for an admission ticket on July 20 from 17:30. Admission numbers are separately drawn, and each person may handshake once even with multiple tickets. The source is an announcement, not proof that the event ran or anyone attended; winning quantity, odds, ticket stock and CD price are not stated.',
  source_ids: [sourceId],
  event_date: '2007-07-20',
  known_since: publishedAt,
  valid_from: null,
  valid_to: null,
  date_precision: 'The indexed rendering displays the post time to the second in JST; the event is scheduled for July 20 at 19:00, with entry-ticket exchange from 17:30.',
  verification_status: 'Directly opened official contemporaneous notice; exact post timestamp is shown in the indexed rendering and was not visible in the opened body. Roster and rules are announcement evidence only; as-run status and individual attendance are unverified.',
  claim_type: 'AKB48_2007_BINGO_TOWER_SHIBUYA_LOTTERY_ROSTER_AND_ACCESS_RULES',
  module: 'MEMBER_PUBLIC_WORK_AND_FAN_DISCOVERY',
  sensitivity: 'normal',
  content_sensitivity: 'Public announced group work and event access rules only; no private member-player interaction inferred.',
  rights_status: 'Metadata and concise factual paraphrase only; no full blog, image, video, artwork or lyrics copied.',
  content_review_status: 'Expand the existing Tower Shibuya event and its shared member topic from three named candidates to the complete 14-person official planned roster. The three historical counted rows are preserved; the eleven newly added names remain uncounted schedule candidates because the notice does not verify as-run participation. Do not infer event completion, individual attendance, player eligibility, ticket odds, price or member response. Research-only.'
};
claims.push(claim);

event.member_names_ja = participantNames;
event.member_ids = people.map((person) => person.member.id);
event.known_since = publishedAt;
event.source_ids = unique([...(event.source_ids ?? []), sourceId]);
event.claim_ids = unique([...(event.claim_ids ?? []), claimId]);
event.related_event_ids = unique([...(event.related_event_ids ?? []), 'akb-2007-bingo-release-handshake-campaign-schedule']);
event.verification_status = 'Direct official contemporaneous notice names 14 planned participants, specifies the July 20 event and its purchase/lottery/exchange rules; the indexed rendering supplies the July 15 publication timestamp. This is schedule/announcement evidence only; event completion and individual attendance remain unverified.';
event.actual_attendance = 'Announcement only: the official notice schedules the event and lists 14 planned participants; no as-run report or individual attendance proof is supplied.';
event.playability = 'research_only; an optional fictional player route may weigh the July 17–18 shop-only CD purchase window, budget, school/work schedule, travel and lottery result, then decide whether to check the July 19 announcement and attempt the July 20 ticket exchange. Purchase does not guarantee winning or admission; preserve no-purchase, loss, skip, delay, later discovery and non-fan routes. No runtime behavior is implemented.';
event.scope_note = 'One existing Tower Records Shibuya event expanded from a three-person research subset to the 14 names in the official planned roster. The article is an advance notice, not an as-run cast or player attendance record. Its two lottery gates and one-handshake cap are kept separate from H540’s multi-store July 17–22 schedule; exact odds, ticket quantity, price and event completion remain unknown.';
event.event_access = 'Official notice: one numbered lottery ticket per eligible CD bought in person at Tower Records Shibuya from product arrival July 17 through store closing at 23:00 July 18; reservations alone and purchases from July 19 do not qualify. Winning numbers posted July 19 at noon. Winners exchange the numbered ticket for an admission ticket at the store from July 20 at 17:30; admission number is drawn separately. Event scheduled July 20 at 19:00 at B1F STAGE ONE. One handshake per person even when holding multiple admission tickets. No winning-ticket total, odds, ticket stock or CD price is given.';
event.planned_members = participantNames;

for (const person of people) {
  const { name, member, year, cohortPath, cohort, existing } = person;
  const rowId = existing?.id ?? `akb15-member-h541-bingo-tower-shibuya-${member.id.split(':')[1]}`;
  if (!existing) {
    const row = {
      id: rowId,
      generation: person.generation,
      cohort: person.cohortLabel,
      member_id: member.id,
      member_name_ja: name,
      event_date: '2007-07-20',
      event_year: 2007,
      announcement_date: '2007-07-15',
      known_since: publishedAt,
      kind: 'named_member_buyer_lottery_bingo_and_handshake_event_candidate',
      participation_role: 'The official notice names this member in the planned Tower Records Shibuya「BINGO!」special BINGO and handshake roster; this confirms a public scheduled-work listing, not as-run appearance or individual attendance.',
      topic_group: topic,
      campaign_group: 'bingo_single_release_2007',
      related_event_id: eventId,
      related_event_ids: [eventId, 'akb-2007-bingo-release-handshake-campaign-schedule'],
      source_ids: [sourceId],
      claim_ids: [claimId],
      verification_status: 'Named in an official contemporaneous planned roster. Event date and exact announcement timestamp are source-indexed; event completion, individual attendance and player access are not verified.',
      content_sensitivity: 'Public scheduled work only; no private member-player interaction inferred.',
      member_year_counted: false,
      playability: 'research_only; one shared scheduled-work topic, no runtime choice or player participation implemented.',
      date_precision: 'Event scheduled for 2007-07-20; indexed post timestamp 2007-07-15 07:38:08 JST. This is not individual attendance evidence.',
      scope_note: 'The official notice names the member in a planned 14-person roster. One eligible in-store CD purchase provided one lottery ticket, not guaranteed admission; no event completion, player purchase, win, attendance or personal response is inferred.'
    };
    memberEvents.push(row);
    member.member_event_candidates.push({
      id: rowId,
      event_date: '2007-07-20',
      event_year: 2007,
      kind: row.kind,
      topic_group: topic,
      source_ids: [sourceId],
      verification_status: row.verification_status,
      counted_toward_member_year_target: false,
    });
    member.source_ids = unique([...(member.source_ids ?? []), sourceId]);
    const note = 'H541: official Tower Records Shibuya BINGO event announcement roster; scheduled listing only, not attendance proof.';
    cohortPath.source_ids = unique([...(cohortPath.source_ids ?? []), sourceId]);
    cohortPath.verification_status ??= [];
    if (Array.isArray(cohortPath.verification_status)) cohortPath.verification_status.push(note);
    else cohortPath.verification_status += `; ${note}`;
    cohort.member_event_candidate_record_count++;
    cohort.member_event_candidate_ids.push(rowId);
    const stagedMember = staged.find((candidate) => candidate.id === member.id);
    if (stagedMember) {
      stagedMember.source_ids = unique([...(stagedMember.source_ids ?? []), sourceId]);
      stagedMember.verification_status = `${stagedMember.verification_status}; H541 official Tower Shibuya planned roster only; individual attendance unverified`;
    }
  } else {
    existing.known_since = publishedAt;
    existing.announcement_date = '2007-07-15';
    existing.claim_ids = unique([...(existing.claim_ids ?? []), claimId]);
    existing.related_event_ids = unique([...(existing.related_event_ids ?? []), 'akb-2007-bingo-release-handshake-campaign-schedule']);
    existing.date_precision = 'Event scheduled for 2007-07-20; indexed post timestamp 2007-07-15 07:38:08 JST. This is not individual attendance evidence.';
    existing.scope_note = `${existing.scope_note} H541 supplies the full 14-person official planned roster and indexed announcement timestamp; no as-run appearance or attendance inferred.`;
  }
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-19';

matrix.rows.push({
  id: 'H541',
  subject: 'Tower Records渋谷「BINGO!」購買者抽選活動：完整預定名單與兩道入場門檻',
  year_range: '2007-07-15 announcement / 2007-07-17–18 CD-ticket window / 2007-07-20 scheduled event',
  claim_ids: [claimId],
  claim_source: paths.claims,
  research_status: '沿用AKB15-S42，補錄索引顯示的精確公告時間、完整14名預定名單與購買／抽選／換票規則；擴充既有事件，不新建事件或來源。公告不證明如期舉行或個別出席。新增1主張／11筆未計數候選列；既有3筆計數列不改寫；0新來源、事件、身份、人年或date-presence。',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: '同一官方文章只保存一個Tower Records渋谷活動：2007-07-15 07:38:08 JST公告、7月17日到貨至7月18日23:00限Tower Records渋谷店實體購入指定CD，每張CD一張編號抽選券；7月19日中午公布當選，7月20日17:30換入場券並另抽入場號碼，19:00活動；每人即使有多張入場券亦只可握手一次。完整預定名單14人；既有3筆成員題材保留，另11人以未計數預定名單候選記錄，不把公告當成實績或新增年度題數。H540跨店排程保持獨立連結。實況、名額、機率、價格與個人出席未知。Research-only；凍結v0.11／runtime／存檔／replay不變。',
  evidence: [
    `${paths.sources}#${sourceId}`, `${paths.claims}#${claimId}`,
    `${paths.events}#${eventId}`, `${paths.memberEvents}#tower_shibuya_bingo_buyer_lottery_event-14-shared-rows`,
    `${paths.coverage}#2007-shared-topic-for-all-14-named-members`, reportPath
  ],
  note: '玩家草案可依7月15日已知消息、7月17–18日購買窗口、預算／距離／上課或輪班、兩道抽選門檻分支；拒買、落選、略過、延後與日後補看均保留。僅研究提案，沒有runtime或實玩驗證。'
});

matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = 2;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_verified === true).length;
matrix.counts.runtime_verified_contracts = matrix.rows.filter((row) => row.runtime_verified === true).length;

summary.latest_research_batch = 'H541';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.member_years.length;
summary.verified_member_year_denominator = null;
summary.member_date_evidence_facts = 3673;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.latest_batch_source_count = sources.length;
summary.latest_batch_claim_count = claims.length;
summary.latest_batch_group_event_count = events.length;
summary.latest_batch_member_event_candidate_count = memberEvents.length;
summary.latest_batch_member_year_count = coverage.member_years.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_save_changed = false;
summary.latest_batch_replay_changed = false;
summary.latest_batch_runtime_verified = false;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
Object.assign(summary, {
  h541_sources_added: 0, h541_claims_added: 1, h541_group_events_added: 0,
  h541_group_events_updated: 1, h541_member_event_candidates_added: newTopicRows.length,
  h541_shared_member_topic_groups_added: 0, h541_shared_member_topic_rows_added: 0,
  h541_full_roster_size: participantNames.length, h541_new_member_years_added: 0,
  h541_date_evidence_facts_added: 0, h541_identity_records_added: 0,
  h541_matrix_rows_added: 1, h541_runtime_changed: false, h541_validated: false,
});

const mapping = "const latestResearchBatch = ['H538', 'H539', 'H540'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;";
ensure(validator.includes(mapping), 'Cannot locate historical latest-batch compatibility mapping.');
validator = validator.replace(mapping, "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;");

const h538Start = validator.indexOf('  const h538Baseline = actualLatestResearchBatch');
const h538BlockEnd = validator.indexOf('\n});', h538Start);
ensure(h538Start >= 0 && h538BlockEnd > h538Start, 'Cannot locate H538/H539/H540 cumulative assertions.');
let h538Block = validator.slice(h538Start, h538BlockEnd);
ensure(!h538Block.includes('h541Cumulative'), 'H541 cumulative branch already exists.');
h538Block = h538Block.replace(
  '  const h540Cumulative = actualLatestResearchBatch === \'H540\' && sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507;\n  requireValue(sources.length === 2124 || h540Cumulative,',
  '  const h540Cumulative = actualLatestResearchBatch === \'H540\' && sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507;\n  const h541Cumulative = actualLatestResearchBatch === \'H541\' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;\n  requireValue(sources.length === 2124 || h540Cumulative || h541Cumulative,'
);
h538Block = h538Block.replace('(h538Baseline || h539Cumulative || h540Cumulative)', '(h538Baseline || h539Cumulative || h540Cumulative || h541Cumulative)');
ensure(h538Block.includes('h541Cumulative') && h538Block.includes('h540Cumulative || h541Cumulative'), 'Failed to add H541 compatibility to the H538 check.');
validator = validator.slice(0, h538Start) + h538Block + validator.slice(h538BlockEnd);

const h539Start = validator.indexOf(' const h539Baseline = actualLatestResearchBatch');
const h539BlockEnd = validator.indexOf('\n});', h539Start);
ensure(h539Start >= 0 && h539BlockEnd > h539Start && !validator.slice(h539Start, h539BlockEnd).includes('h541Cumulative'), 'Cannot locate H539 totals or H541 branch already exists.');
let h539Block = validator.slice(h539Start, h539BlockEnd);
h539Block = h539Block.replace(
  ' const h540Cumulative = actualLatestResearchBatch === \'H540\' && sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507;\n requireValue(coverageRaw.members.length',
  ' const h540Cumulative = actualLatestResearchBatch === \'H540\' && sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507;\n const h541Cumulative = actualLatestResearchBatch === \'H541\' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;\n requireValue(coverageRaw.members.length'
);
h539Block = h539Block.replace('(h539Baseline || h540Cumulative)', '(h539Baseline || h540Cumulative || h541Cumulative)');
ensure(h539Block.includes('h541Cumulative'), 'Failed to add H541 compatibility to the H539 check.');
validator = validator.slice(0, h539Start) + h539Block + validator.slice(h539BlockEnd);

const h540Final = "  requireValue(sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507 && actualLatestResearchBatch === 'H540' && researchSummary.h540_sources_added === 2";
ensure(validator.includes(h540Final), 'Cannot locate the H540 final cumulative assertion.');
validator = validator.replace(h540Final, "  const h540Baseline = actualLatestResearchBatch === 'H540' && sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507;\n  const h541Cumulative = actualLatestResearchBatch === 'H541' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;\n  requireValue((h540Baseline || h541Cumulative) && researchSummary.latest_research_batch === actualLatestResearchBatch && researchSummary.h540_sources_added === 2");

const h541Check = `
check('H541 expands the existing Tower Shibuya BINGO event to the official 14-name schedule and preserves lottery gates', () => {
  const source = sources.find((row) => row.id === 'AKB15-S42');
  const claim = claims.find((row) => row.id === 'AKB15-C2244');
  const event = groupEvents.find((row) => row.id === 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20');
  const candidates = memberEvents.filter((row) => row.topic_group === 'tower_shibuya_bingo_buyer_lottery_event');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H541');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-bingo-tower-shibuya-lottery-roster-h541.md'), 'utf8');
  const names = ['前田敦子','高橋みなみ','篠田麻里子','板野友美','峯岸みなみ','中西里菜','大島麻衣','秋元才加','宮澤佐江','小野恵令奈','河西智美','大島優子','増田有華','奥真奈美'];
  const newRows = candidates.filter((row) => row.id.startsWith('akb15-member-h541-'));
  requireValue(source?.published_at === '2007-07-15T07:38:08+09:00' && source?.url === 'https://ameblo.jp/akihabara48/entry-10039920992.html' && source?.observed_via.includes('14 planned AKB48 participants') && source?.observed_via.includes('timestamp is not visible in the opened body'), 'H541 must enrich the original official source without duplicating it or hiding date provenance.');
  requireValue(claim?.known_since === '2007-07-15T07:38:08+09:00' && claim?.event_date === '2007-07-20' && claim?.source_ids.join('|') === 'AKB15-S42' && claim?.claim.includes('one numbered lottery ticket per eligible CD') && claim?.claim.includes('14 members') && claim?.claim.includes('not proof that the event ran'), 'H541 claim must retain timestamp, the complete planned roster, access gates and announced/as-run boundary.');
  requireValue(event?.known_since === '2007-07-15T07:38:08+09:00' && event?.member_names_ja.join('|') === names.join('|') && event?.member_ids.length === 14 && event?.related_event_ids.includes('akb-2007-bingo-release-handshake-campaign-schedule') && event?.actual_attendance.includes('no as-run report') && event?.event_access.includes('July 19 at noon') && event?.event_access.includes('one handshake per person') && event?.playability.startsWith('research_only;'), 'H541 must update the existing event with 14 names and not add a duplicate event or claim attendance.');
  requireValue(candidates.length === 14 && candidates.map((row) => row.member_name_ja).sort().join('|') === [...names].sort().join('|') && candidates.every((row) => row.known_since === '2007-07-15T07:38:08+09:00' && row.source_ids.includes('AKB15-S42') && row.claim_ids.includes('AKB15-C2244')) && candidates.filter((row) => row.member_year_counted === true).length === 3 && newRows.length === 11 && newRows.every((row) => row.member_year_counted === false), 'H541 must add 11 uncounted planned-roster candidates while preserving the three existing counted rows.');
  requireValue(coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.source_member_event_candidate_rows === memberEvents.length && memberRosterRegister.date_evidence.length === 3673 && coverageRaw.counts.verified_member_year_denominator === null && names.filter((name) => ['高橋みなみ','板野友美','峯岸みなみ'].includes(name)).every((name) => { const member=coverageRaw.members.find(x=>x.name_ja===name); const year=coverageRaw.member_years.find(x=>x.member_id===member?.id&&x.year===2007); return year?.counted_topic_ids.includes('tower_shibuya_bingo_buyer_lottery_event'); }) && names.filter((name) => !['高橋みなみ','板野友美','峯岸みなみ'].includes(name)).every((name) => { const member=coverageRaw.members.find(x=>x.name_ja===name); const year=coverageRaw.member_years.find(x=>x.member_id===member?.id&&x.year===2007); return !year?.counted_topic_ids.includes('tower_shibuya_bingo_buyer_lottery_event'); }), 'H541 must preserve pre-existing topic counts while keeping new announced-only rows uncounted.');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2244' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only') && report.includes('兩道門檻'), 'H541 acceptance row and report must remain research-only.');
  requireValue(sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508 && actualLatestResearchBatch === 'H541' && researchSummary.h541_sources_added === 0 && researchSummary.h541_claims_added === 1 && researchSummary.h541_group_events_added === 0 && researchSummary.h541_group_events_updated === 1 && researchSummary.h541_member_event_candidates_added === 11 && researchSummary.h541_shared_member_topic_rows_added === 0 && researchSummary.h541_full_roster_size === 14 && researchSummary.h541_new_member_years_added === 0 && researchSummary.h541_date_evidence_facts_added === 0 && researchSummary.h541_identity_records_added === 0 && researchSummary.h541_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H541 totals and frozen runtime/save/replay boundary must match.');
});
`;
const resultMarker = '\nconst result = {\n';
ensure(validator.includes(resultMarker) && !validator.includes("check('H541 expands the existing Tower Shibuya"), 'Cannot safely insert H541 acceptance check.');
validator = validator.replace(resultMarker, `\n${h541Check}${resultMarker}`);
const summaryMarker = 'summary.h540_validation_scope = result.scope;';
ensure(validator.includes(summaryMarker) && !validator.includes('summary.h541_validation_passed = result.passed;'), 'Cannot safely append H541 validator summary fields.');
validator = validator.replace(summaryMarker, `${summaryMarker}\nsummary.h541_validated = result.failed === 0;\nsummary.h541_validation_passed = result.passed;\nsummary.h541_validation_failed = result.failed;\nsummary.h541_validation_scope = result.scope;`);

const progress = [
  '# H541｜Tower Records渋谷「BINGO!」抽選活動完整名冊與兩道入場門檻（驗收待跑）',
  '',
  '- 沿用官方來源 AKB15-S42，從官方文章的索引呈現補錄2007-07-15 07:38:08 JST公告時間，正文列14名預定參加者、7月17–18店內購買窗口、7月19抽選公告、7月20換票及活動；公告不證明活動如期舉行或任何人到場。',
  '- 擴充既有 Tower Shibuya 群體事件，新增1主張／11筆未計數預定名單候選，完整14人一覽；原3筆計數成員列保持原樣。0來源、0新群體事件、0新身份／人年/date-presence。H540跨店排程另存並連結，不重複合併或建立另一場。',
  '- 累計暫定：2126 sources／2236 claims／1591 events／5561 member candidates；421 identities／1304 known member-years（完整分母unknown）／3673 date facts；矩陣526 rows／525 checks／508 gaps／16 partial／2 reference-only／0 full／0 runtime verified。',
  '- 已加入 H541 來源研究、完整共享名單、驗收列及研究故事草稿；凍結v0.11、runtime、存檔、replay不變。只可執行指定 `node scripts/validate-r15-research.mjs`；驗收尚待跑，不代表runtime或實玩。',
  '',
  '### 未完成／下一步',
  '',
  '- 執行指定R15研究驗收器；若舊批次累計斷言與H541增量衝突，保留舊基線並增加明確相容分支，再回歸同一驗收器。',
  '- 如驗收通過，封存H541文件和交接，繼續去重查找2007年未覆蓋媒介／地域公開工作；不以官方預告冒充活動實況，不硬湊獨立成員名場面。',
  '',
].join('\n');
const task = [
  '## H541｜Tower Records渋谷「BINGO!」抽選活動完整名冊與兩道入場門檻',
  '',
  '- [x] 直接開啟 AKB48 Official Blog 原文，核對2007-07-20 19:00活動、B1F STAGE ONE及14名預定成員；以官方文章索引呈現記錄2007-07-15 07:38:08 JST刊登時間，標出時間顯示位置。',
  '- [x] 抽取實體店購買截止、每張CD一張編號抽選券、7月19中選公布、7月20換入場券／再抽號碼及每人一次握手；不推測名額、機率、價格或活動實況。',
  '- [x] 擴充 AKB15-S42 已有事件，不重複建來源／群體事件；14人共享一個2007 topic，其中11人新增候選列，更新舊3列刊登時間；0新身份／人年／日期presence。',
  '- [x] 建立H541研究稿、matrix列、備份及與H540排程關聯；更新來源庫、成員年度數、README、進度與交接；runtime／存檔／replay／v0.11不變。',
  '- [ ] 執行 `node scripts/validate-r15-research.mjs` 並按輸出收斂累計相容斷言。',
  '',
  '## H540｜「BINGO!」發售週握手會官方預定排程（已驗收）',
  ''
].join('\n');
const sourceInventory = [
  '## H541來源更新｜Tower Records渋谷「BINGO!」購買者抽選活動',
  '',
  '- 沿用 **AKB15-S42**：[AKB48 Official Blog：BINGO大会！参加メンバー](https://ameblo.jp/akihabara48/entry-10039920992.html)。原頁直讀列2007-07-20 19:00、TOWER渋谷B1F『STAGE ONE』及14名預定成員；官方文章的索引呈現顯示2007-07-15 07:38:08 JST，但該時間未顯示於本次直讀正文，來源欄保留此證據界線。',
  '- 公告規則：7月17商品到貨起至7月18店舖閉店23:00，在Tower Records渋谷實體店購買指定CD，每張CD換一張編號抽選券；預約不算、7月19後購買沒有抽選券；7月19中午公布當選，7月20 17:30起換入場券並另抽入場號碼；活動預定19:00；多人券仍限每人握手一次。名額、票券總數、機率、CD價及是否如期舉行unknown。',
  '- H541新增0來源／1主張／0群體事件（更新既有1筆）／11個未計數預定名單候選；完整公告名單14人。既有3筆計數題材不變，0新identity、人年、date-presence；1 matrix gap；research-only。研究稿：[H541](docs/research/akb-2007-bingo-tower-shibuya-lottery-roster-h541.md)。',
  '',
  '## H540新增來源｜「BINGO!」發售週跨店握手會排程',
  ''
].join('\n');
const latestReport = [
  '## Latest research checkpoint — H541 (designated validation pending)',
  '',
  'H541 expands the already indexed Tower Records Shibuya「BINGO!」event instead of duplicating it. The official AKB48 blog notice schedules July 20, 2007 at 19:00 and names 14 planned members; its indexed rendering shows a July 15, 2007 07:38:08 JST publication timestamp that is not visible in the opened body. The notice documents a shop-only July 17–18 CD purchase window, one numbered lottery ticket per eligible CD, July 19 noon winner posting, July 20 17:30 admission-ticket exchange and a separately drawn entry number; each person is limited to one handshake even with multiple tickets. No winning-ticket quantity, odds, price, as-run report or personal attendance is inferred.',
  '',
  'Adds 0 sources / 1 claim / 0 new group events (1 existing event updated) / 11 new uncounted planned-roster candidates; three previously counted member rows are preserved without adding topic-count increments. Adds 0 identities / member-years / date-presence facts. Totals: 2126 sources / 2236 claims / 1591 group events / 5561 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3673 date facts; matrix 526 rows / 525 checks / 508 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. H540’s multi-store schedule remains separate and linked.',
  '',
  'Report: [H541](docs/research/akb-2007-bingo-tower-shibuya-lottery-roster-h541.md). Pre-apply backup: output/r15/backups/H541-2026-11-19-preapply/. Validation pending. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  '',
  '## Latest research checkpoint — H540 (designated validator 547/547 PASS)',
  ''
].join('\n');
const coverageNote = 'H541（2026-11-19）補全Tower Records渋谷「BINGO!」官方預定14人名單並更新公告時間；沿用既有事件，新增11筆未計數候選，既有3筆計數成員題材不變；0新身份／人年／日期presence。公告不證明活動實況或個別出席，完整人年分母仍unknown。\n\n';

const replaceFirst = (text, from, to, label) => {
  ensure(text.includes(from), `Cannot locate ${label} insertion point.`);
  return text.replace(from, to);
};
const updatedDocs = new Map();
updatedDocs.set('PROGRESS.md', replaceFirst(read('PROGRESS.md'), '# H540｜', progress + '# H540｜', 'PROGRESS H540 heading'));
updatedDocs.set('TASKS.md', replaceFirst(read('TASKS.md'), '## H540｜', task + '## H540｜', 'TASKS H540 heading'));
updatedDocs.set('SOURCE_INVENTORY.md', replaceFirst(read('SOURCE_INVENTORY.md'), '## H540新增來源｜', sourceInventory + '## H540新增來源｜', 'SOURCE_INVENTORY H540 heading'));
for (const file of ['RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md']) {
  const text = read(file);
  const entry = file === 'RESEARCH_REPORT.md' || file === 'README.md' ? latestReport : latestReport.replace('## Latest research checkpoint', '## Latest research checkpoint');
  updatedDocs.set(file, replaceFirst(text, '## Latest research checkpoint — H540', entry + '## Latest research checkpoint — H540', `${file} H540 heading`));
}
let coverageDoc = coverageNote + read('docs/research/akb-member-generation-coverage.md');
coverageDoc = coverageDoc.replace('表格快照：2026-11-18；史實資料截止：2026-10-23。H535（2026-11-19）後，canonical JSON有1304筆來源限定人年（完整分母unknown）及3652筆日期事實；梅田彩佳、柏木由紀、井上奈瑠各新增一項共享2007福岡巡演題材。', '表格快照：2026-11-18；史實資料截止：2026-10-23。H541（2026-11-19）後，canonical JSON仍有1304筆來源限定人年（完整分母unknown）及3673筆日期事實；Tower Records渋谷「BINGO!」擴充14名官方預定名單，其中11名保留未計數候選。以下逐人長表尚未重建；逐人題材數以 data/research/2026-10-25-member-chronology/member-year-coverage.json 為準，驗收矩陣以 config/qa/history-interaction-matrix.json 為準。');
updatedDocs.set('docs/research/akb-member-generation-coverage.md', coverageDoc);

const report = [
  '# H541｜Tower Records渋谷「BINGO!」購買者抽選活動：完整名單與兩道門檻',
  '',
  '研究日期：2026-11-19｜狀態：research-only；沒有接入runtime、存檔或replay。',
  '',
  '## 核實內容與來源時間',
  '',
  'AKB48 Official Blog 的「BINGO大会！参加メンバー」公告把「BINGO!」發售活動排在2007-07-20 19:00，地點是タワーレコード渋谷店B1F『STAGE ONE』，列出前田敦子、高橋みなみ、篠田麻里子、板野友美、峯岸みなみ、中西里菜、大島麻衣、秋元才加、宮澤佐江、小野恵令奈、河西智美、大島優子、増田有華、奥真奈美，共14名預定成員。',
  '',
  '該文章的索引呈現顯示發文時間為2007-07-15 07:38:08 JST；本次開啟的文章正文中沒有顯示這個時間。資料因此將日期來源標為「索引呈現」，不假裝正文可見時間。公告本身是預告而非as-run報道。',
  '',
  '## 購買、抽選與入場的不同關卡',
  '',
  '- 指定「BINGO!」初回生產限定盤或通常盤，必須於タワーレコード渋谷店實體購買；抽選券發放期為商品在7月17日到貨時起，至7月18日店舖閉店23:00止，每買一張CD發一張編號抽選券。預約單本身不符合，7月19日以後購買也沒有抽選券。',
  '- 7月19日中午公布當選編號；只有當選者可於7月20日17:30起到店內指定櫃位，把抽選券換成入場券。入場號碼再獨立抽選，先到先換不會決定號碼。',
  '- 活動預定7月20日19:00開始。公告限定每位參與者只握手一次，即使持有多張入場券亦一樣。公告沒有公布當選名額、抽選母數、勝算、CD價格或最終執行情況。',
  '',
  '## 人物、事件與遊戲研究界線',
  '',
  'H541 沿用 AKB15-S42 和既有 Tower Records 渋谷事件，只補入完整14人名單、公告時間及可追溯的分層門檻；不新增另一個同場事件。三位既有成員題材保持原記錄，另為其餘11人加入同一共享的2007預定公開工作題材。這只證明官方公告列名，並不證明活動真的如期舉行或任何成員實際出席。H540 的石丸ソフト１、石丸ソフト２與ヤマギワソフト跨店排程是另一份公告，兩者連結但不合併。',
  '',
  '研究故事可在7月15日看見消息後，考慮7月17–18日是否能到指定分店、是否願意買CD承擔落選風險，以及7月19中午能否查榜、20日17:30換票與19:00活動是否撞上上學、工作或交通。沒錢、住得遠、需輪班、沒有抽中、決定不買、略過或日後才看見舊報告都能成為合理分支。這些是研究草稿，不是已接runtime的玩法；不把花費換算成私人好感或勝算。',
  '',
  '## 入庫與驗收',
  '',
  '新增0來源／1主張／0群體事件（擴充既有1筆）／11個未計數預定名單候選；完整公告名單14人，既有3筆計數題材不變。新增0身份、人年及date-presence；1個驗收矩陣gap。累計2126 sources／2236 claims／1591 group events／5561 member candidates；421 identities／1304 known member-years（完整分母unknown）／3673 date facts；矩陣526 rows／525 checks／508 gaps／16 partial／2 reference-only／0 full／0 runtime verified。指定研究驗收器結果待執行。',
  '',
  '## 來源',
  '',
  '- [AKB48 Official Blog：BINGO大会！参加メンバー](https://ameblo.jp/akihabara48/entry-10039920992.html)（官方同時期公告原文；正文列活動時間、14人名單與購買／抽選／換票條件；文章索引呈現顯示2007-07-15 07:38:08 JST，該時間未見於正文。）',
].join('\n') + '\n';

mkdirSync(backup, { recursive: true });
for (const file of [...Object.values(paths), ...documents]) {
  const target = resolve(backup, file.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}
put(paths.sources, sources); put(paths.claims, claims); put(paths.events, events);
put(paths.memberEvents, memberEvents); put(paths.coverage, coverage); put(paths.staged, staged);
put(paths.matrix, matrix); put(paths.summary, summary); write(paths.validator, validator);
write(reportPath, report);
for (const [path, content] of updatedDocs) write(path, content);

console.log(JSON.stringify({
  batch: 'H541', backup, sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEventCandidates: memberEvents.length,
  newSharedMemberRows: newTopicRows.length, fullRoster: participantNames.length,
  identities: coverage.members.length, memberYears: coverage.member_years.length,
  dateFacts: 3673, matrix: matrix.counts, validation: 'pending',
}, null, 2));

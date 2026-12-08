import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, row, label) => {
  const old = rows.find((entry) => entry.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} exists with different contents`);
  if (!old) rows.push(row);
};

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const personId = 'akb-person:7b452b2b3e1f';
const personName = '春本ゆき';
const person = stagedMembers.find((row) => row.id === personId && row.name_ja === personName);
if (!person) throw new Error('H162 canonical Harumoto Yuki identity must resolve to the shared staged-members table');
if (person.cohort !== 'チーム8') throw new Error('H162 Harumoto identity must stay on the shared Team 8 cohort path');

const sourceIds = ['AKB15-S888', 'AKB15-S889'];
const claimIds = ['AKB15-C887', 'AKB15-C888'];
const auditionEventId = 'akb-2017-team8-tokushima-representative-audition-window';
const revealEventId = 'akb-2017-minna-no-corolla-matsuri-harumoto-public-reveal';
const memberEventId = 'akb15-member-h162-tokushima-audition-reveal-harumoto-yuki';
const topicGroup = 'akb_2017_team8_tokushima_representative_audition_and_reveal';

const sourceRows = [
  {
    id: sourceIds[0],
    title: 'AKB48 Team 8公式：徳島県代表 新メンバー募集開始',
    url: 'https://www.akb48team8.jp/news/chugoku_shikoku/20170703-023108533552809.php',
    published_at: '2017-07-03',
    publication_date_status: 'The directly opened official Team 8 archive page is dated July 3, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_team8_audition_notice_directly_opened',
    observed_via: 'Directly opened AKB48 Team 8 official archive notice. It opens applications for the vacant Tokushima representative, gives the online/postal July 31 deadline, eligibility rules, local-residence requirement, under-15 guardian consent, Tokyo training travel expectations, post-acceptance fee/transport/pay conditions, and applicant-paid audition travel/lodging. It does not state application totals, stage-by-stage selection dates/results, successful candidate identity, or formal membership start.',
    content_sensitivity: 'official public audition terms; no applicant personal data',
    rights_status: 'metadata_and_paraphrase_only; no page or application form reproduced',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: 'AKB48 Team 8公式：徳島県代表 新メンバーが決定しました！',
    url: 'https://www.akb48team8.jp/news/chugoku_shikoku/20170910-123249681459080.php',
    published_at: '2017-09-10',
    publication_date_status: 'The directly opened official Team 8 archive page is dated September 10, 2017 and says the reveal happened that day at the Tokushima Corolla festival.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_team8_new_member_public_reveal_directly_opened',
    observed_via: 'Directly opened AKB48 Team 8 official page. It states that new Tokushima representative 春本ゆき was unveiled at that day’s みんなのカローラまつり2017 and describes her as 17 and a high-school senior. It includes her brief public aspiration about improving her singing/dancing. It is a public introduction record, not a formal accession notice or full event report; it gives no stage schedule, set list, audience count, selection rate, or fan reaction.',
    content_sensitivity: 'official public member introduction; minimize personal detail to age/school stage published by source',
    rights_status: 'metadata_and_paraphrase_only; no page images or full statement reproduced',
    claims: [claimIds[1]],
  },
];

const claimRows = [
  {
    id: claimIds[0],
    claim: 'AKB48 Team 8於2017-07-03公告招募徳島県代表，網上申請至2017-07-31中午、郵寄於當日截止；資格為居住徳島県、12至20歲且未隸屬事務所的女性，未滿15歲需監護人同意。公告要求合格者保留地元居住並日常往返東京都內練習，稱合格後不收課程費、交通費會支給、報酬按工作日與內容計算；甄選時前往會場的交通住宿自費。申請總數、各輪精確時間、結果通知及活動正式開始日未知。',
    source_ids: [sourceIds[0]],
    event_date: '2017-07-03/2017-07-31',
    known_since: '2017-07-03',
    date_precision: 'Official notice date and application deadline are day-specific; selection-round dates and final notice timing were not established.',
    verification_status: 'Directly opened official AKB48 Team 8 recruitment notice; all historical eligibility and cost terms are attributed to this specific Tokushima intake.',
    claim_type: 'TEAM8_TOKUSHIMA_REPRESENTATIVE_2017_AUDITION_RULES',
    module: 'TEAM8_LOCAL_RECRUITMENT_AND_FAMILY_EDUCATION_TRAVEL_CONSTRAINTS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Do not infer candidate counts, selection odds, named applicants, audition results, formal join date, or universal/current audition terms. Keep applicant-paid audition travel distinct from post-acceptance training transport support.',
  },
  {
    id: claimIds[1],
    claim: 'AKB48 Team 8官方於2017-09-10記錄新徳島県代表春本ゆき在當日的トヨタカローラ徳島「みんなのカローラまつり2017」公開亮相，並稱她當時17歲、高校三年級。她的公開意氣表示歌舞仍需磨練、希望努力追上前輩的表演水準。此為官方介紹與公開自述，不等同正式加入日、首個完整舞台紀錄、全體觀眾反應或甄選率。',
    source_ids: [sourceIds[1]],
    event_date: '2017-09-10',
    known_since: '2017-09-10',
    date_precision: 'The official page is dated September 10 and explicitly says the public reveal occurred at that day’s festival.',
    verification_status: 'Directly opened official Team 8 public reveal page; confirms the event-linked public introduction, name, age/school stage and attributed short aspiration only.',
    claim_type: 'TEAM8_HARUMOTO_YUKI_PUBLIC_REVEAL_AT_LOCAL_COROLLA_FESTIVAL',
    module: 'REGIONAL_MEMBER_REVEAL_AND_PLAYER_LOCAL_ENTRY_PATH',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Store only the source-supported public introduction and attributed aspiration. Do not invent a complete selection arc, member response, event set list, audience reaction, or formal start date.',
  },
];

const eventRows = [
  {
    id: auditionEventId,
    generation: null,
    group_relation: 'Team 8 official notice opened applications for the Tokushima representative vacancy. This is an eligibility/application window record, not evidence of candidate count, selection outcome, or an event attended by the player.',
    member_ids: [],
    member_names_ja: [],
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-07-03/2017-07-31',
    known_since: '2017-07-03',
    kind: 'team8_tokushima_representative_audition_notice_and_application_window',
    source_ids: [sourceIds[0]],
    claim_ids: [claimIds[0]],
    verification_status: 'Directly opened official Team 8 recruitment notice; application rules and deadline are source-specific.',
    actual_attendance: 'Not applicable to this recruitment notice. Application totals and audition attendance are unknown.',
    playability: 'research_only; no applicant simulation, guardian decision, commute, expenses, eligibility gate, selection odds, or outcomes are implemented',
    scope_note: 'This row records the announced application window. Keep applicant-paid audition travel/lodging separate from post-acceptance terms. Do not invent applicant names or selection odds.',
    related_event_ids: [revealEventId],
  },
  {
    id: revealEventId,
    generation: null,
    group_relation: 'AKB48 Team 8官方記錄春本ゆき於2017-09-10在「みんなのカローラまつり2017」公開亮相，並作為新的徳島県代表介紹。官方頁沒有提供完整活動流程、演出清單或正式加入日。',
    member_ids: [personId],
    member_names_ja: [personName],
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-09-10',
    known_since: '2017-09-10',
    kind: 'team8_regional_rep_public_introduction_at_local_corolla_festival',
    source_ids: [sourceIds[1]],
    claim_ids: [claimIds[1]],
    verification_status: 'Official Team 8 same-day page directly states that 春本ゆき was unveiled at the festival.',
    actual_attendance: 'The source confirms a public introduction at the event; it does not give an audience count or establish every planned program segment.',
    playability: 'research_only; player location, media exposure, festival attendance, costs, family schedule, and reactions are not implemented',
    scope_note: 'Count one member topic linking the sourced vacancy/recruitment path to this public reveal. The dated presence supports 2017 activity only, not formal accession or continuous membership.',
    related_event_ids: [auditionEventId],
  },
];

const memberRow = {
  id: memberEventId,
  generation: null,
  cohort: 'チーム8',
  member_id: personId,
  member_name_ja: personName,
  event_date: '2017-09-10',
  known_since: '2017-09-10',
  kind: 'official_same_day_public_reveal_as_tokushima_team8_representative',
  topic_group: topicGroup,
  related_event_id: revealEventId,
  source_ids: [sourceIds[1]],
  claim_ids: [claimIds[1]],
  verification_status: 'Official Team 8 page states that 春本ゆき was unveiled at みんなのカローラまつり2017 on this date; formal accession remains unknown.',
  content_sensitivity: 'public member introduction and short attributed aspiration; no private characterization stored',
  member_year_counted: true,
  research_target_tier: 'one sourced shared career-path topic; not a claim that the per-year research target is complete',
  participation_role: 'New Tokushima representative publicly introduced at the local festival; no full-stage role, set list, speech context, or fan interaction is inferred.',
  playability: 'research_only; player eligibility, awareness, attendance, application and later media exposure are not implemented',
  date_precision: 'The official same-day page identifies September 10, 2017 as the unveiling date.',
  scope_note: 'One topic links the official July recruitment window to the September public reveal. This source supports one date-specific activity slice only; it does not establish formal accession or uninterrupted membership.',
};

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of eventRows) {
  const old = events.find((entry) => entry.id === row.id);
  if (old && !old.source_ids?.includes(sourceIds[1]) && !old.source_ids?.includes(sourceIds[0])) throw new Error(`Refusing to replace unrelated event ${row.id}`);
  if (!old) events.push(row);
  else Object.assign(old, row);
}
const oldMember = memberEvents.find((row) => row.id === memberEventId);
if (oldMember && !oldMember.source_ids?.includes(sourceIds[1])) throw new Error(`Refusing to replace unrelated member event ${memberEventId}`);
if (oldMember) Object.assign(oldMember, memberRow);
else memberEvents.push(memberRow);

person.source_ids = [...new Set([...(person.source_ids ?? []), sourceIds[1]])];
person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2017])].sort((a, b) => a - b);
person.membership_intervals_verified ??= [];
const existingSlice = person.membership_intervals_verified.find((row) => row.activity_presence_at === '2017-09-10' && row.source_ids?.includes(sourceIds[1]));
if (!existingSlice) person.membership_intervals_verified.push({
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2017-09-10',
  interval_type: 'official same-day public introduction at regional festival; no formal accession or continuous interval inferred',
  source_ids: [sourceIds[1]],
  verification_status: 'H162 official Team 8 page says 春本ゆき was publicly unveiled as the new Tokushima representative at the festival on this date.',
  scope: 'This date-specific public activity supports the 2017 year only; formal joining, training start, first performance, departure, and continuity are not established.',
});
if (!String(person.verification_status ?? '').includes('H162 official Team 8 same-day page')) {
  person.verification_status = `${person.verification_status ?? 'staged_secondary_requires_interval_review'}; H162 official Team 8 same-day page supports 春本ゆき public introduction at the Tokushima local festival on 2017-09-10; no formal accession date inferred.`;
}

const matrixRow = {
  id: 'H162',
  subject: '2017徳島県代表招募與春本ゆき於みんなのカローラまつり公開亮相',
  year_range: '2017',
  claim_ids: claimIds,
  claim_source: pack + '/claims.json',
  research_status: 'Two directly opened official Team 8 notices record a July Tokushima-resident audition window and a September 10 public introduction of 春本ゆき at みんなのカローラまつり2017. Application terms are specific to this intake; candidate totals, round dates, selection odds and formal accession remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Store one canonical Team 8 identity for 春本ゆき and one 2017 date-specific public-introduction slice. Do not treat Sep 10 as formal accession or continuous membership start. Keep local-residency/age/agency/guardian criteria, self-funded audition travel, and post-acceptance training support distinct. No application counts, odds, unnamed candidates, complete festival program, player awareness/attendance, or fan reaction may be invented. Narrative remains research-only; runtime, save/replay and frozen 0.11 stay untouched.',
  evidence: [
    ...sourceIds.map((id) => pack + '/sources.json#' + id),
    ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...eventRows.map((row) => pack + '/events.json#' + row.id),
    pack + '/member-events.json#' + memberEventId,
    'data/research/2026-10-25-member-chronology/staged-members.json#' + personId,
    'docs/research/akb-2017-team8-tokushima-audition-corolla-reveal-h162.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Public audition terms and reveal are evidenced; the simulated fan/applicant pathways are narrative draft only and not implemented.',
};
const existingMatrix = matrix.rows.find((row) => row.id === 'H162');
if (existingMatrix && JSON.stringify(existingMatrix) !== JSON.stringify(matrixRow)) throw new Error('H162 history-matrix row exists with different contents');
if (!existingMatrix) matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h162-apply-summary.json', {
  batch: 'H162',
  sources_added: 2,
  claims_added: 2,
  group_events_added: 2,
  member_event_rows_added: 1,
  shared_topic_groups: 1,
  date_specific_member_presence_added: [personName],
  formal_membership_intervals_added: 0,
  research_only: true,
  runtime_changed: false,
  denominator: null,
});
console.log(JSON.stringify({ batch: 'H162', sources_added: 2, claims_added: 2, group_events_added: 2, member_event_rows_added: 1, counted_topics: 1, date_slice_added: personName, formal_join_date_inferred: false, research_only: true, runtime_changed: false }));

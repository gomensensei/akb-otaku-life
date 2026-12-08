import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const personId = (name) => `akb-person:${createHash('sha256').update(name, 'utf8').digest('hex').slice(0, 12)}`;

const sources = [
  {
    id: 'AKB15-S399',
    title: 'AKB48＠メモリスト：Team K 6th「RESET」初日出演者與前座ガールズ觀演紀錄',
    url: 'https://akb48.blog.fc2.com/blog-entry-3121.html',
    published_at: '2010-03-14T08:24:00+09:00',
    publication_date_status: 'Contemporaneous report displays the publication time 2010-03-14 08:24 JST; the performance described occurred on 2010-03-12.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_named_firsthand_performance_report',
    observed_via: 'Opened the dated observer report. It names 16 Team K stage performers grouped by their prior A/K/B paths and four 前座ガールズ: 石黒貴己, 島崎遥香, 竹内美宥, 島田晴香. It reports that all four presented 「檸檬の年頃」 before the main stage. One observer also records 仁藤萌乃’s public post-performance reflection, details for several units, and that the author perceived the promotion members as energetic; these comments are attributed to that observer and are not treated as universal fan opinion. The report describes one performance only.',
    content_sensitivity: 'public_performance_metadata_and_attributed_observer_opinion',
    claims: ['AKB15-C381'],
  },
  {
    id: 'AKB15-S400',
    title: 'AKB48官方：45th單曲選拔總選舉島崎遥香個人檔案',
    url: 'https://www.akb48.co.jp/sousenkyo_45th/member_detail.php?key=shimazaki_haruka',
    published_at: null,
    publication_date_status: 'Official 45th single election profile; page includes the candidate-registration date but does not display this profile’s original publication timestamp.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_member_profile',
    observed_via: 'Opened the official 45th single election profile. It names 島崎遥香 and labels her AKB48 9期, with nickname ぱるる. This resolves the same name appearing in the 2010 observer’s pre-show lineup; it does not establish formal accession, promotion, or a continuous 2010 membership interval.',
    content_sensitivity: 'public_member_metadata',
    claims: ['AKB15-C382'],
  },
];

const claims = [
  {
    id: 'AKB15-C381',
    claim: 'AKB48＠メモリスト的同期觀演紀錄指Team K 6th Stage「RESET」初日演出於2010-03-12，並列出16名Team K主舞台成員及四名前座ガールズ石黒貴己、島崎遥香、竹内美宥、島田晴香。文章於2010-03-14 08:24刊出；演出日與公開報告日必須分開。官方錄音檔所列前座名單另有横山由依而非石黒貴己，僅是後來錄音資料，不能覆蓋同期首日觀演者紀錄或推成固定輪替規則。',
    source_ids: ['AKB15-S392', 'AKB15-S399'],
    event_date: '2010-03-12',
    known_since: '2010-03-14',
    date_precision: 'performance date 2010-03-12; named observer report published 2010-03-14 08:24 JST; official recording-cast page has no original page publication date',
    verification_status: 'contemporaneous_single_observer_named_first_day_lineup; later official recording-cast difference retained as a separate evidence layer',
    scope: 'One reported performance and one author’s account. Do not treat the observer’s evaluations as consensus, add 横山由依 to the first-night pre-show based only on recording credits, or infer member presence on other dates or player attendance.',
  },
  {
    id: 'AKB15-C382',
    claim: 'AKB48官方45th單曲選拔總選舉個人檔案把島崎遥香的「デビュー期」列為AKB48 9期，並列暱稱「ぱるる」。此回顧檔案用於連結2010同期觀演紀錄中同名的前座出演者與唯一canonical member identity；原頁未顯示發布時間，亦不提供2009–2010正式加入、昇格或連續在籍日期。',
    source_ids: ['AKB15-S400'],
    event_date: null,
    known_since: null,
    date_precision: 'Official archived profile has no displayed original publication timestamp; no exact accession date is inferred.',
    verification_status: 'verified_official_retrospective_cohort_label_and_name_identity_only',
    scope: 'Use 9期 as the verified cohort label for the named 2010 performance candidate. Keep formal accession, continuous activity and promotion dates unknown unless separately sourced.',
  },
];

const openingMembers = [
  '秋元才加', '梅田彩佳', '大島優子', '小野恵令奈', '宮澤佐江',
  '板野友美', '峯岸みなみ', '藤江れいな',
  '田名部生来', '仁藤萌乃', '中塚智実', '米沢瑠美',
  '内田眞由美', '菊地あやか', '野中美郷', '松井咲子',
  '石黒貴己', '島崎遥香', '竹内美宥', '島田晴香',
];
const memberPath = `${milestoneDir}/member-events.json`;
const members = read(memberPath);
const stagedPath = `${chronologyDir}/staged-members.json`;
const staged = read(stagedPath);
const discoveriesPath = `${milestoneDir}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
let shimazaki = [...staged, ...discoveries].find((row) => row.name_ja === '島崎遥香');
if (!shimazaki) {
  shimazaki = {
    id: personId('島崎遥香'),
    name_ja: '島崎遥香',
    source_ids: ['AKB15-S399', 'AKB15-S400'],
    source_row: null,
    cohort: '9期',
    source_membership_status: 'date_specific_public_performance_presence',
    visible_from: null,
    joined_at: null,
    last_enrolled_at: null,
    last_enrolled_original: null,
    departure_type: 'unknown',
    promotion_date_original: null,
    verification_status: 'official_retrospective_profile_confirms_9期_identity; contemporary_report_confirms_public_performance_presence_on_2010-03-12_only; no formal accession or continuous interval inferred',
    eligible_for_runtime: false,
    content_sensitivity: 'public_member_metadata',
    valid_from: null,
    valid_to: null,
    membership_years_verified: [2010],
    membership_intervals_verified: [{
      valid_from: null,
      valid_to: null,
      activity_presence_at: '2010-03-12',
      interval_type: 'date-specific pre-show performance presence from one contemporaneous named observer report; no formal accession or continuous interval inferred',
      source_ids: ['AKB15-S399'],
      verification_status: 'verified_contemporaneous_named_performance_presence_on_one_date_only; official retrospective profile separately verifies 9期 identity',
    }],
  };
  staged.push(shimazaki);
}
const identities = new Map([...staged, ...discoveries].map((row) => [row.name_ja, row]));
function addDatePresence(person, name) {
  const date = '2010-03-12';
  const prior = person.membership_intervals_verified ?? [];
  const sameDay = prior.filter((row) => row.activity_presence_at === date);
  const interval = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: date,
    interval_type: ['石黒貴己', '島崎遥香', '竹内美宥', '島田晴香'].includes(name)
      ? 'date-specific public 前座ガールズ performance presence from one contemporaneous named observer report; no formal accession or continuous interval inferred'
      : 'date-specific public Team K 6th Stage first-night presence from one contemporaneous named observer report; no formal accession or continuous interval inferred',
    source_ids: ['AKB15-S399'],
    verification_status: 'verified_named_event_presence_on_one_date_only; no continuous membership interval inferred',
  };
  const merged = {
    ...interval,
    source_ids: [...new Set(['AKB15-S399', ...sameDay.flatMap((row) => row.source_ids ?? [])])],
  };
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), 'AKB15-S399', ...(name === '島崎遥香' ? ['AKB15-S400'] : [])])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2010])].sort((a, b) => a - b),
    membership_intervals_verified: [...prior.filter((row) => row.activity_presence_at !== date), merged],
    verification_status: `${String(person.verification_status ?? 'staged_identity_requires_interval_review').replaceAll('; verified named event presence on 2010-03-12 only; no continuous membership interval inferred', '')}; verified named event presence on 2010-03-12 only; no continuous membership interval inferred`,
  };
}
for (const name of openingMembers) {
  const person = identities.get(name);
  const updated = addDatePresence(person, name);
  const stagedIndex = staged.findIndex((row) => row.id === person.id);
  if (stagedIndex >= 0) staged[stagedIndex] = updated;
  else {
    const discoveryIndex = discoveries.findIndex((row) => row.id === person.id);
    if (discoveryIndex < 0) throw new Error(`Canonical identity row for ${name} is missing from both shared stores`);
    discoveries[discoveryIndex] = updated;
  }
  identities.set(name, updated);
}
const priorityNames = new Set(read(`${milestoneDir}/member-priority-tiers.json`).historical_kami8.member_names_ja);
const memberCandidates = openingMembers.map((name) => {
  const person = identities.get(name);
  if (!person) throw new Error(`Missing canonical identity for first-night named member ${name}`);
  const generation = Number(String(person.cohort).match(/^(\d+(?:\.\d+)?)期$/)?.[1]);
  if (!Number.isFinite(generation)) throw new Error(`Unresolved generation for ${name}: ${person.cohort}`);
  const sourceIds = name === '島崎遥香' ? ['AKB15-S399', 'AKB15-S400'] : ['AKB15-S399'];
  const claimIds = name === '島崎遥香' ? ['AKB15-C381', 'AKB15-C382'] : ['AKB15-C381'];
  return {
    id: `akb15-member-team-k6-reset-2010-03-12-${person.id.replace(/^akb-person:/, '')}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: name,
    event_date: '2010-03-12',
    known_since: '2010-03-14',
    kind: name === '石黒貴己' || name === '島崎遥香' || name === '竹内美宥' || name === '島田晴香'
      ? 'contemporaneous_team_k6_first_day_pre_show_performance'
      : 'contemporaneous_team_k6_first_day_main_stage_performance',
    topic_group: 'team_k6_reset_first_day_and_front_act_2010',
    related_event_id: 'akb-2010-team-k6-reset-first-day',
    related_event_ids: ['akb-2010-team-k6-reset-first-day'],
    source_ids: sourceIds,
    claim_ids: claimIds,
    verification_status: 'one contemporaneous observer names this performer on the 2010-03-12 first-night report; official recording roster is not substituted for first-night evidence',
    content_sensitivity: 'public_performance_metadata; observer opinion not generalized',
    member_year_counted: true,
    research_target_tier: priorityNames.has(name) ? 'historical_kami8_8_topics' : (generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics'),
    playability: 'research_only; ticket terms, player attendance, local media access, work/school leave and follow-up consequences are not implemented',
    date_precision: 'performance on 2010-03-12; the cited report naming the performer was published 2010-03-14',
    scope_note: name === '島崎遥香'
      ? 'The observer names this performer among four 前座ガールズ presenting 「檸檬の年頃」. The official retrospective 45th-election profile links the name to AKB48 9期; no accession date or continuous interval is inferred. The official recording archive later lists 横山由依 in the four-person 前座 section, so the two sources remain separate.'
      : (['石黒貴己', '島崎遥香', '竹内美宥', '島田晴香'].includes(name)
        ? 'The observer names this person among the four 前座ガールズ presenting 「檸檬の年頃」 before the main Team K stage. The official recording archive later lists 横山由依 instead of 石黒貴己 in its recording cast; this difference is not merged into the first-night roster.'
        : 'The observer names this person as a performer in the Team K 6th Stage「RESET」first-night main cast. This verifies one public performance date only, not the player’s attendance or a continuous membership interval.'),
  };
});

const currentEvents = read(`${milestoneDir}/events.json`);
const kEvent = currentEvents.find((row) => row.id === 'akb-2010-team-k6-reset-first-day');
if (!kEvent) throw new Error('H50 Team K opening event row is missing');
const event = {
  ...kEvent,
  member_ids: memberCandidates.map((row) => row.member_id),
  member_names_ja: openingMembers,
  known_since: '2010-03-14',
  source_ids: [...new Set([...kEvent.source_ids, 'AKB15-S399'])],
  claim_ids: [...new Set([...kEvent.claim_ids, 'AKB15-C381'])],
  verification_status: 'official chronology fixes the opening date; one contemporaneous named observer supplies the first-night roster, with a later recording-cast difference in the 前座 section retained separately',
  actual_attendance: 'One observer names 16 main-stage performers and four 前座ガールズ for the 2010-03-12 performance. No player attendance or universal reception is inferred.',
  scope_note: 'Team K 6th Stage「RESET」opened on 2010-03-12. The contemporaneous observer report published on 2010-03-14 names 16 main-stage performers and four 前座ガールズ who presented 「檸檬の年頃」. The official recording archive later lists 横山由依 rather than 石黒貴己 in its 前座 section; keep the archival recording roster separate from this single-performance report. The report’s evaluations and member remarks remain attributed. It does not establish ticket rules, audience-wide reactions, continuous team assignments, or player attendance.',
};

write(`${milestoneDir}/sources.json`, upsert(read(`${milestoneDir}/sources.json`), sources));
write(`${milestoneDir}/claims.json`, upsert(read(`${milestoneDir}/claims.json`), claims));
write(memberPath, upsert(members, memberCandidates));
write(`${milestoneDir}/events.json`, upsert(currentEvents, [event]));
write(stagedPath, staged);
write(discoveriesPath, discoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H51',
  subject: '2010 Team K「RESET」首日與四名前座ガールズ',
  year_range: '2010',
  claim_ids: claims.map((row) => row.id),
  research_status: 'A dated official chronology and stage archive establish the opening and recording metadata; a contemporaneous observer report names one first-night lineup, while the official recording roster’s different pre-show member remains a separate evidence layer. An official retrospective profile resolves 島崎遥香 to 9期 without establishing accession or a continuous interval.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '以2010-03-12為演出日、2010-03-14 08:24為具名觀演報告公開日，分開保存16位Team K主舞台出演者與四名前座ガールズ。20個成員切片使用共用canonical IDs及同一member-year表；島崎遥香以官方45th總選回顧檔案連結9期身份，但不補正式加入／升格／連續在籍日。同期觀演者稱前座4人演唱「檸檬の年頃」；官方後來錄音cast在前座名單列横山由依而非石黒貴己，兩份資料用途不混。玩家遭遇可由當時地域、年齡、可用媒體與上學／輪班／家庭／交通決定是否到場、稍後讀到報告、只認識主舞台或注意研究生，並可略過；票務與通路未核，不虛構中籤率或成員對玩家反應。全部research-only，runtime未接入。',
  evidence: [
    `${milestoneDir}/sources.json`, `${milestoneDir}/claims.json`, `${milestoneDir}/events.json`, `${milestoneDir}/member-events.json`,
    `${chronologyDir}/staged-members.json`, `${milestoneDir}/member-discoveries.json`, 'docs/research/akb-2009-2010-team-shuffle-rollout.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. The 16+4 roster is from one dated observer report; it is not a complete historical stage database, official ticket rule, or proof the player attended.',
};
const existingIndex = matrix.rows.findIndex((row) => row.id === 'H51');
if (existingIndex >= 0) matrix.rows[existingIndex] = acceptance;
else matrix.rows.push(acceptance);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'reference_study_only' || row.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ source_ids: sources.map((row) => row.id), claim_ids: claims.map((row) => row.id), event: event.id, member_candidates: memberCandidates.length, unresolved_identities: [], acceptance: acceptance.id }, null, 2));

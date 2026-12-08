import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const dir = 'data/research/2026-10-25-akb-milestones';
const sourceId = 'AKB15-S324';
const claimId = 'AKB15-C314';
const source = {
  id: sourceId,
  title: 'AKB48 Official Blog：メンバー移籍に関するお知らせ',
  url: 'https://ameblo.jp/akihabara48/entry-10038637344.html',
  published_at: '2007-07-03',
  publication_date_status: 'The official page JSON-LD datePublished and dateModified are both 2007-07-03T18:21:32+09:00.',
  retrieved_at: '2026-10-25',
  source_level: 'A_official_contemporaneous_agency_affiliation_announcement',
  observed_via: 'Read the official notice and inspected its page JSON-LD metadata. The notice says several theater members are to move to talent agencies, lists each public affiliation, says they will continue theater performances, anticipates more media activity, and notes that some members are still negotiating. It labels three people separately as graduates. This verifies the dated announcement and its wording, not contract terms, each affiliation effective date, or later individual work.',
  content_sensitivity: 'public_professional_affiliation_announcement; do not infer private response or contract terms',
  claims: [claimId],
};

const claim = {
  id: claimId,
  claim: 'AKB48 Official Blogの2007-07-03 18:21 JST付記事は、劇場所属メンバーの芸能事務所所属予定を公表し、現役メンバーとして板野友美、大島麻衣、河西智美、小嶋陽菜、高橋みなみ、峯岸みなみ、大島優子、小野恵令奈、前田敦子、増山加弥乃、秋元才加、中西里菜、宮澤佐江、梅田彩佳、奥真奈美、小林香菜、佐藤夏希、野呂佳代、増田有華と各所属先を列記する。告知は劇場公演を継続すると述べる一方、所属の正確な発効日は示さず、一部は交渉中と記す。',
  source_ids: [sourceId],
  event_date: '2007-07-03',
  known_since: '2007-07-03',
  date_precision: 'official page JSON-LD datePublished 2007-07-03 18:21:32 JST; this is the notice date, not an affiliation effective date',
  verification_status: 'verified_dated_official_publication_and_named_agency_affiliation_announcements; effective_dates_unresolved',
  scope: 'The official notice lists 19 current members and separately labels three graduates; its statement that theater work would continue is not proof of each later performance or media booking. The page says some negotiations remain open. Do not infer contract terms, individual jobs, income, player access, or member reactions. Count this as one shared public-affiliation announcement topic per named member, not one topic per agency or name.',
};

const activeNames = ['板野友美', '大島麻衣', '河西智美', '小嶋陽菜', '高橋みなみ', '峯岸みなみ', '大島優子', '小野恵令奈', '前田敦子', '増山加弥乃', '秋元才加', '中西里菜', '宮澤佐江', '梅田彩佳', '奥真奈美', '小林香菜', '佐藤夏希', '野呂佳代', '増田有華'];
const people = [
  ...read('data/research/2026-10-25-member-chronology/staged-members.json'),
  ...read(`${dir}/member-discoveries.json`),
];
const personByName = new Map(people.map((person) => [person.name_ja, person]));
const eventMembers = activeNames.map((name) => personByName.get(name));
if (eventMembers.some((person) => !person)) throw new Error('Officially named active member is missing from the current 1–22 / source-discovered research roster.');

const eventId = 'akb-2007-agency-affiliation-announcement';
const event = {
  id: eventId,
  generation: null,
  member_ids: eventMembers.map((person) => person.id),
  member_names_ja: activeNames,
  event_date: '2007-07-03',
  known_since: '2007-07-03',
  kind: 'official_agency_affiliation_announcement',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'verified_official_dated_announcement_of_planned_affiliations; individual effective dates not stated',
  actual_attendance: 'not_applicable_public_announcement; no member attendance, contract terms, or later media bookings inferred',
  scope_note: 'The notice names 19 current members and separately identifies three graduates. Its text says theater performances would continue and some negotiations remained open. This record is one dated announcement, not proof that every affiliation became effective that day.',
  playability: 'research_only_not_runtime_verified',
};

const countedNames = [
  ['大島麻衣', 1], ['小嶋陽菜', 1], ['高橋みなみ', 1], ['板野友美', 1],
  ['峯岸みなみ', 1], ['前田敦子', 1], ['大島優子', 2],
];
const memberDetails = countedNames.map(([name, generation]) => {
  const person = personByName.get(name);
  if (!person?.membership_years_verified?.includes(2007)) throw new Error(`${name} does not have a verified 2007 member-year row.`);
  const priority = person.research_priority_groups?.includes('historical_kami8') === true;
  return {
    id: `akb15-member-2007-agency-affiliation-${person.id.split(':')[1]}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: name,
    event_date: '2007-07-03',
    known_since: '2007-07-03',
    kind: 'named_member_agency_affiliation_announcement_candidate',
    topic_group: 'agency_affiliation_announcement_2007-07-03',
    related_event_id: eventId,
    source_ids: [sourceId],
    claim_ids: [claimId],
    verification_status: 'verified_member_named_in_official_2007-07-03_affiliation_announcement; affiliation_effective_date_unresolved',
    content_sensitivity: 'public_professional_affiliation_announcement; no contract details or private response inferred',
    member_year_counted: true,
    research_target_tier: priority ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; no runtime choice or player exposure implemented',
    date_precision: 'official announcement published 2007-07-03 18:21 JST; individual affiliation effective date not stated',
    scope_note: 'This adds one shared public-career announcement topic to the member research record. It does not imply a contract signing on that day, a specific media job, income change, player access, or a member response.',
  };
});

write(`${dir}/sources.json`, upsert(read(`${dir}/sources.json`), [source]));
write(`${dir}/claims.json`, upsert(read(`${dir}/claims.json`), [claim]));
write(`${dir}/events.json`, upsert(read(`${dir}/events.json`), [event]));
write(`${dir}/member-events.json`, upsert(read(`${dir}/member-events.json`), memberDetails));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H29',
  subject: '2007 official agency-affiliation announcement and theater continuity',
  year_range: '2007',
  claim_ids: [claimId],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'AKB48官方Blog頁面JSON-LD標示2007-07-03 18:21 JST刊出，公告列19位現役成員的芸能事務所所属先，並稱她們會繼續出演劇場公演；頁面同時指出部分談判仍在進行。分清公告日與各人所屬實際生效日，不推定合約、個人媒體工作或反應。七名已有2007來源支持人年者各記一個共用topic；所有資料research-only，尚未接runtime／browser驗收。',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ source: sourceId, claim: claimId, group_event: eventId, named_active_members: activeNames.length, counted_verified_2007_candidates: memberDetails.map((row) => ({ name: row.member_name_ja, generation: row.generation, tier: row.research_target_tier })), acceptance: acceptance.id }, null, 2));

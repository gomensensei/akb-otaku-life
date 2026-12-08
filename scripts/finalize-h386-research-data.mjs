import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const coveragePath = resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const coverage = JSON.parse(readFileSync(coveragePath, 'utf8'));
let validator = readFileSync(validatorPath, 'utf8');
const topic = 'akb_2008_entama_oogoe_diamond_udx_live';
const candidateIds = [
  'akb-person:b74d55ad9b06', 'akb-person:6df6b6046973', 'akb-person:d49b6f930135',
  'akb-person:58aae5951bd8', 'akb-person:fa184c895afe', 'akb-person:1cf17106cc30',
  'akb-candidate:g3-watanabe-mayu', 'akb-person:d05fc2cc24fd', 'akb-person:5c726a530349',
];
for (const memberId of candidateIds) {
  const year = coverage.member_years.find((row) => row.member_id === memberId && row.year === 2008);
  if (!year || year.counted_topic_ids.filter((id) => id === topic).length !== 1) {
    throw new Error(`H386 counted 2008 topic is missing or duplicated for ${memberId}.`);
  }
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
}
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years
  .filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years
  .filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;

const replacements = [
  ["oshimaYears.find((row) => row.year === 2008)?.counted_topic_count === 10 &&", "oshimaYears.find((row) => row.year === 2008)?.counted_topic_count >= 10 &&"],
  ["'akb_2008_charahobi_cross48_booth_live_video_games_shared_topic'].every((id) => oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes(id))", "'akb_2008_charahobi_cross48_booth_live_video_games_shared_topic', 'akb_2008_entama_oogoe_diamond_udx_live'].every((id) => oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes(id))"],
  ["maedaYear?.counted_topic_count===10&&maedaYear?.counted_topic_ids.length===10&&!maedaYear?.counted_topic_ids.includes('maeda_2008_public_interview_recalling_initial_audition_path')&&maedaIdentity?.event_count_by_verified_year?.['2008']===10", "maedaYear?.counted_topic_count>=10&&maedaYear?.counted_topic_ids.length===maedaYear?.counted_topic_count&&!maedaYear?.counted_topic_ids.includes('maeda_2008_public_interview_recalling_initial_audition_path')&&maedaYear?.counted_topic_ids.includes('akb_2008_entama_oogoe_diamond_udx_live')&&maedaIdentity?.event_count_by_verified_year?.['2008']>=10"],
  ["memberRosterRegister.counts.member_date_evidence_facts===2697,'H384 must add exactly two date-specific public-work facts'", "memberRosterRegister.counts.member_date_evidence_facts>=2697,'H384 must retain its two date-specific facts while later batches may add separately sourced evidence'"],
  ["memberEvents.length===4154,'H384 must add no identity, member-year row or candidate'", "memberEvents.length>=4154,'H384 must add no identity or member-year row; later batches may add separately sourced candidates'"],
];
for (const [before, after] of replacements) {
  if (!validator.includes(before)) throw new Error(`Expected historical-assertion text not found: ${before}`);
  validator = validator.replace(before, after);
}

writeFileSync(coveragePath, `${JSON.stringify(coverage, null, 2)}\n`, 'utf8');
writeFileSync(validatorPath, validator, 'utf8');
console.log(JSON.stringify({
  targetStatusesUpdated: candidateIds.length,
  memberYearsMeetingAssignedTarget: coverage.counts.member_years_meeting_assigned_topic_target,
  memberYearsBelowAssignedTarget: coverage.counts.member_years_below_assigned_topic_target,
  historicalAssertionsRelaxed: replacements.length,
}, null, 2));

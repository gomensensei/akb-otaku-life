import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, 'validate-r15-research.mjs');
let source = readFileSync(path, 'utf8');
const replacements = [
  ["coverage.counts.member_years_meeting_assigned_topic_target === 164 && coverage.counts.member_years_below_assigned_topic_target === 244", "coverage.counts.member_years_meeting_assigned_topic_target === 165 && coverage.counts.member_years_below_assigned_topic_target === 243"],
  ["'known subset currently has 164 rows at their assigned reference and 244 below; this is not a full-roster completion ratio'", "'known subset currently has 165 rows at their assigned reference and 243 below after H100; this is not a full-roster completion ratio'"],
  ["explicitlyCounted.length === 1234 && countedBefore2026.length === 1124", "explicitlyCounted.length === 1244 && countedBefore2026.length === 1134"],
  ["member_name_ja === '前田敦子').length === 43", "member_name_ja === '前田敦子').length === 44"],
  ["member_name_ja === '大島優子').length === 38", "member_name_ja === '大島優子').length === 39"],
  ["member_name_ja === '高橋みなみ').length === 40", "member_name_ja === '高橋みなみ').length === 41"],
  ["member_name_ja === '小嶋陽菜').length === 41", "member_name_ja === '小嶋陽菜').length === 42"],
  ["member_name_ja === '板野友美').length === 37", "member_name_ja === '板野友美').length === 38"],
  ["member_name_ja === '大島麻衣').length === 13", "member_name_ja === '大島麻衣').length === 14"],
  ["member_name_ja === '篠田麻里子').length === 23", "member_name_ja === '篠田麻里子').length === 24"],
  ["member_name_ja === '渡辺麻友').length === 17", "member_name_ja === '渡辺麻友').length === 18"],
  ["coverage.cohorts[0].member_event_candidate_record_count === 366 && coverage.cohorts[1].member_event_candidate_record_count === 282 && coverage.cohorts[2].member_event_candidate_record_count === 162", "coverage.cohorts[0].member_event_candidate_record_count === 371 && coverage.cohorts[1].member_event_candidate_record_count === 284 && coverage.cohorts[2].member_event_candidate_record_count === 163"],
  ["oshimaYears.find((row) => row.year === 2008)?.counted_topic_count === 4 && oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes('2008-09-21_anison_grand_prix_performance') && oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes('2008-01-24_request_hour_first_event_final_night')", "oshimaYears.find((row) => row.year === 2008)?.counted_topic_count === 5 && oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes('2008-09-21_anison_grand_prix_performance') && oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes('2008-01-24_request_hour_first_event_final_night') && oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes('2008-11-23_nhk_hall_89_member_cross_team_concert')"],
  ["'Oshima 2008 must include H98 and H99 as separate shared group topics'", "'Oshima 2008 must include H98, H99, and H100 as distinct source-backed shared group topics'"],
  ["return year?.counted_topic_count === 1 && year.interval_source_ids.includes('AKB15-S565');", "return year?.counted_topic_count === (name === '篠田麻里子' ? 2 : 1) && year.counted_topic_ids.includes('2008-01-24_request_hour_first_event_final_night') && year.interval_source_ids.includes('AKB15-S565');"],
  ["coverage.counts.source_member_event_candidate_rows === 1430", "coverage.counts.source_member_event_candidate_rows === 1440"],
  ["memberEvents.length === 1430", "memberEvents.length === 1440"],
  ["coverage.counts.member_years_meeting_assigned_topic_target === 164", "coverage.counts.member_years_meeting_assigned_topic_target === 165"],
  ["coverage.counts.member_years_below_assigned_topic_target === 244", "coverage.counts.member_years_below_assigned_topic_target === 243"],
  ["coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === 312", "coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === 313"],
  ["historyMatrix.counts.rows === 99", "historyMatrix.counts.rows === 100"],
  ["historyMatrix.counts.checks === 98", "historyMatrix.counts.checks === 99"],
  ["historyMatrix.counts.gap === 82", "historyMatrix.counts.gap === 83"],
  ["through2022.filter((row) => row.counted_topic_count >= 2).length === 203 && through2022.filter((row) => row.counted_topic_count < 2).length === 73", "through2022.filter((row) => row.counted_topic_count >= 2).length === 204 && through2022.filter((row) => row.counted_topic_count < 2).length === 72"],
  ["include H90/H92/H98/H99 date-specific years", "include H90/H92/H98/H99/H100 date-specific years"],
  ["scaleClaim.scope.includes('Do not infer the full roster')", "scaleClaim.scope.includes('Do not infer all members')"],
];
let applied = 0;
for (const [before, after] of replacements) {
  if (!source.includes(before)) {
    if (source.includes(after)) continue;
    throw new Error(`Could not find expected validator text: ${before.slice(0, 140)}`);
  }
  source = source.replaceAll(before, after);
  applied += 1;
}

const h100 = `check('H100 preserves the 89-member cross-team concert context and avoids duplicating the five-member farewell arc', () => {
  const h100 = historyMatrix.rows.find((row) => row.id === 'H100');
  const article = sources.find((row) => row.id === 'AKB15-S569');
  const scaleClaim = claims.find((row) => row.id === 'AKB15-C559');
  const captionClaim = claims.find((row) => row.id === 'AKB15-C560');
  const crowdClaim = claims.find((row) => row.id === 'AKB15-C330');
  const event = groupEvents.find((row) => row.id === 'akb-2008-nhk-hall-89-member-cross-team-concert-context');
  const farewell = groupEvents.find((row) => row.id === 'akb-2008-five-first-generation-members-nhk-hall-final-stage');
  const rows = memberEvents.filter((row) => row.related_event_id === event?.id);
  const report = readFileSync(resolve(root, 'docs/research/akb-2008-nhk-hall-89-member-h100.md'), 'utf8');
  const timeline = readFileSync(resolve(root, 'docs/research/akb-2005-2008-timeline.md'), 'utf8');
  const expected = [
    ['板野友美', 'akb-person:58aae5951bd8', '1期'], ['大島麻衣', 'akb-person:69638ebca3fb', '1期'],
    ['前田敦子', 'akb-person:6df6b6046973', '1期'], ['小嶋陽菜', 'akb-person:d49b6f930135', '1期'],
    ['渡辺麻友', 'akb-candidate:g3-watanabe-mayu', '3期'], ['高橋みなみ', 'akb-person:b74d55ad9b06', '1期'],
    ['篠田麻里子', 'akb-person:fa184c895afe', '1.5期'], ['宮澤佐江', 'akb-person:6e30a19da54e', '2期'],
    ['松井珠理奈', 'akb-person:d6bade0931c7', 'SKE48 1期'], ['大島優子', 'akb-person:1cf17106cc30', '2期'],
  ];
  const graduates = ['大江朝美', '駒谷仁美', '戸島花', '中西里菜', '成田梨紗'];
  requireValue(h100?.claim_ids.join('|') === 'AKB15-C559|AKB15-C560' && h100.runtime_status === 'gap' && h100.runtime_verified === false && h100.partial_mechanism_verified === false, 'H100 must remain a research-only matrix gap');
  requireValue(article?.published_at === '2008-11-24T11:30:00+09:00' && article.url === 'https://news.mynavi.jp/article/20081124-a003/' && article.source_level.includes('contemporary'), 'H100 must retain the directly accessed next-day article date, URL, and source level');
  requireValue(scaleClaim?.known_since === '2008-11-24T11:30:00+09:00' && scaleClaim.claim.includes('89名') && scaleClaim.claim.includes('33曲') && scaleClaim.claim.includes('SKE48') && scaleClaim.scope.includes('Do not infer all members') && captionClaim?.claim.includes('12人') && captionClaim.claim.includes('松井珠理奈'), 'H100 claims must attribute the reported scale and bound the photo-caption names');
  requireValue(crowdClaim?.source_ids.includes('AKB15-S340') && crowdClaim.source_ids.includes('AKB15-S341') && crowdClaim.source_ids.includes('AKB15-S569') && crowdClaim.claim.includes('3,000') && crowdClaim.claim.includes('3,800') && crowdClaim.claim.includes('不合併'), 'H100 must keep competing 3,000/3,800 audience or ticket counts source-attributed');
  requireValue(event?.event_date === '2008-11-23' && event.known_since === '2008-11-24T11:30:00+09:00' && event.member_names_ja.length === 15 && event.member_ids.length === 15 && event.source_ids.includes('AKB15-S569') && event.playability.startsWith('research_only') && farewell?.id === 'akb-2008-five-first-generation-members-nhk-hall-final-stage', 'H100 must attach to the existing concert and retain only 15 source-named members, not assert a complete 89-person roster');
  requireValue(rows.length === 10 && new Set(rows.map((row) => row.topic_group)).size === 1 && rows.every((row) => row.member_year_counted && row.event_date === '2008-11-23' && row.known_since === '2008-11-24T11:30:00+09:00' && row.source_ids.includes('AKB15-S569') && row.claim_ids.includes('AKB15-C560')), 'ten additional photo-caption names must share one dated topic without splitting the concert into individual highlights');
  requireValue(expected.every(([name, id, cohort]) => {
    const row = rows.find((candidate) => candidate.member_name_ja === name && candidate.member_id === id && candidate.cohort === cohort);
    const person = coverageMembersById.get(id);
    const year = coverage.member_years.find((candidate) => candidate.member_id === id && candidate.year === 2008);
    return row && person?.membership_intervals_verified?.some((slice) => slice.activity_presence_at === '2008-11-23' && slice.source_ids.includes('AKB15-S569')) && year?.counted_topic_ids.includes('2008-11-23_nhk_hall_89_member_cross_team_concert');
  }), 'H100 names must reuse existing unified identities, keep 松井珠理奈 in SKE48 1期, and add only date-specific presence');
  requireValue(graduates.every((name) => {
    const person = [...coverage.members].find((member) => member.name_ja === name);
    const row = memberEvents.find((candidate) => candidate.member_name_ja === name && candidate.event_date === '2008-11-23' && candidate.topic_group === '2008-five-first-generation-members-graduation-arc');
    return row?.related_event_ids?.includes(event.id) && row.topic_group !== '2008-11-23_nhk_hall_89_member_cross_team_concert' && person?.membership_intervals_verified?.some((slice) => slice.activity_presence_at === '2008-11-23' && slice.source_ids.includes('AKB15-S569'));
  }), 'the five graduates must link to H100 without a duplicate member topic');
  requireValue(report.includes('11月25日') && report.includes('沒有AKB48') && report.includes('略過') && report.includes('沒有runtime') && timeline.includes('H100 research-only') && historyMatrix.rows.find((row) => row.id === 'H73')?.claim_ids.some((id) => claims.find((claim) => claim.id === id)?.claim.includes('沒有AKB48')), 'H100 must preserve a delayed H73 echo as optional, non-universal player memory');
  requireValue(memberEvents.length === 1440 && coverage.counts.source_member_event_candidate_rows === 1440 && coverage.counts.known_verified_member_year_records === 408 && coverage.counts.verified_member_year_denominator === null && historyMatrix.counts.rows === 100 && historyMatrix.counts.checks === 99 && historyMatrix.counts.gap === 83, 'H100 totals must include ten shared member candidates while preserving the unknown full denominator');
});
`;
if (!source.includes("check('H100 preserves the 89-member cross-team concert context")) {
  const anchor = "check('R15 moment catalogue IDs are unique'";
  if (!source.includes(anchor)) throw new Error('Could not find the final validator insertion point.');
  source = source.replace(anchor, `${h100}\n${anchor}`);
}
writeFileSync(path, source, 'utf8');
console.log(JSON.stringify({ validator_updates: applied, h100_check_added: source.includes("check('H100 preserves the 89-member cross-team concert context"), expected_counts: { member_rows: 1440, member_years: 408, matrix_rows: 100, matrix_checks: 99, matrix_gaps: 83 } }, null, 2));

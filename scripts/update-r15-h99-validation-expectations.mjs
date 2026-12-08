import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, 'validate-r15-research.mjs');
let source = readFileSync(path, 'utf8');
const replacements = [
  ['explicitlyCounted.length === 1183 && countedBefore2026.length === 1073', 'explicitlyCounted.length === 1234 && countedBefore2026.length === 1124'],
  ["member_name_ja === '前田敦子').length === 42", "member_name_ja === '前田敦子').length === 43"],
  ["member_name_ja === '大島優子').length === 37", "member_name_ja === '大島優子').length === 38"],
  ["member_name_ja === '高橋みなみ').length === 39", "member_name_ja === '高橋みなみ').length === 40"],
  ["member_name_ja === '小嶋陽菜').length === 40", "member_name_ja === '小嶋陽菜').length === 41"],
  ["member_name_ja === '板野友美').length === 36", "member_name_ja === '板野友美').length === 37"],
  ["member_name_ja === '峯岸みなみ').length === 39", "member_name_ja === '峯岸みなみ').length === 40"],
  ["member_name_ja === '大島麻衣').length === 12", "member_name_ja === '大島麻衣').length === 13"],
  ["member_name_ja === '成田梨紗').length === 8", "member_name_ja === '成田梨紗').length === 9"],
  ["member_name_ja === '戸島花').length === 8", "member_name_ja === '戸島花').length === 9"],
  ["member_name_ja === '中西里菜').length === 10", "member_name_ja === '中西里菜').length === 11"],
  ["member_name_ja === '柏木由紀').length === 39", "member_name_ja === '柏木由紀').length === 40"],
  ["member_name_ja === '小野恵令奈').length === 16", "member_name_ja === '小野恵令奈').length === 17"],
  ["member_name_ja === '秋元才加').length === 18", "member_name_ja === '秋元才加').length === 19"],
  ["member_name_ja === '浦野一美').length === 7", "member_name_ja === '浦野一美').length === 8"],
  ["member_name_ja === '篠田麻里子').length === 22", "member_name_ja === '篠田麻里子').length === 23"],
  ["member_name_ja === '渡辺麻友').length === 16", "member_name_ja === '渡辺麻友').length === 17"],
  ["member_name_ja === '梅田彩佳').length === 14", "member_name_ja === '梅田彩佳').length === 15"],
  ['coverage.cohorts[0].member_event_candidate_record_count === 352', 'coverage.cohorts[0].member_event_candidate_record_count === 366'],
  ['coverage.cohorts[1].member_event_candidate_record_count === 268', 'coverage.cohorts[1].member_event_candidate_record_count === 282'],
  ['coverage.cohorts[2].member_event_candidate_record_count === 149', 'coverage.cohorts[2].member_event_candidate_record_count === 162'],
  ['coverage.cohorts[3].member_event_candidate_record_count === 55', 'coverage.cohorts[3].member_event_candidate_record_count === 61'],
  ['coverage.cohorts[4].member_event_candidate_record_count === 51', 'coverage.cohorts[4].member_event_candidate_record_count === 54'],
  ['coverage.counts.source_member_event_candidate_rows === 1379', 'coverage.counts.source_member_event_candidate_rows === 1430'],
  ['memberEvents.length === 1379', 'memberEvents.length === 1430'],
  ['coverage.counts.known_verified_member_year_records === 404', 'coverage.counts.known_verified_member_year_records === 408'],
  ['coverage.counts.member_years_meeting_assigned_topic_target === 162', 'coverage.counts.member_years_meeting_assigned_topic_target === 164'],
  ['coverage.counts.member_years_below_assigned_topic_target === 242', 'coverage.counts.member_years_below_assigned_topic_target === 244'],
  ['coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === 299', 'coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === 312'],
  ['historyMatrix.counts.rows === 98', 'historyMatrix.counts.rows === 99'],
  ['historyMatrix.counts.checks === 97', 'historyMatrix.counts.checks === 98'],
  ['historyMatrix.counts.gap === 81', 'historyMatrix.counts.gap === 82'],
  ["'H96/H97/H98 must preserve an unknown full denominator and retain the research matrix gaps'", "'H96/H97/H98/H99 must preserve an unknown full denominator and retain the research matrix gaps'"],
  ["oshimaYears.find((row) => row.year === 2008)?.counted_topic_count === 3 && oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes('2008-09-21_anison_grand_prix_performance') && oshimaYears.find((row) => row.year === 2008)?.coverage_status === 'meets_minimum_topic_target'", "oshimaYears.find((row) => row.year === 2008)?.counted_topic_count === 4 && oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes('2008-09-21_anison_grand_prix_performance') && oshimaYears.find((row) => row.year === 2008)?.counted_topic_ids.includes('2008-01-24_request_hour_first_event_final_night') && oshimaYears.find((row) => row.year === 2008)?.coverage_status === 'meets_minimum_topic_target'"],
  ["'Oshima 2008 must count the separately sourced 57th/80th performances and H98 appearance'", "'Oshima 2008 must include H98 and H99 as separate shared group topics'"],
  ["nakataYear?.counted_topic_count === 2 && nakataYear.counted_topic_ids.includes('nakata_chisato_team_a_assignment_2008-10-19') && nakataYear.counted_topic_ids.includes('2008-09-21_anison_grand_prix_performance') && nakataYear.required_topic_count === 5", "nakataYear?.counted_topic_count === 3 && nakataYear.counted_topic_ids.includes('nakata_chisato_team_a_assignment_2008-10-19') && nakataYear.counted_topic_ids.includes('2008-09-21_anison_grand_prix_performance') && nakataYear.counted_topic_ids.includes('2008-01-24_request_hour_first_event_final_night') && nakataYear.required_topic_count === 5"],
  ["'Nakata’s Team A assignment and H98 appearance must remain distinct date-supported topics without inventing formal accession or a full interval'", "'Nakata’s assignment, H98 and H99 must remain distinct date-supported group topics without inventing formal accession or a full interval'"],
  ["return row?.counted_topic_count === 1 && row.interval_source_ids.includes('AKB15-S564');", "return row?.counted_topic_ids.includes('2008-09-21_anison_grand_prix_performance') && row.interval_source_ids.includes('AKB15-S564');"],
  ["'H98 must add exactly the five previously uncounted 2008 presence years supported by the attendee list'", "'H98 five previously uncounted 2008 presence years must remain linked after H99 adds the separate final-night topic'"],
  ["'H98 counts must include its twenty source-linked topics and five newly verified person-years without claiming a full denominator'", "'current counts must include H99 while preserving the unknown full denominator'"],
];

for (const [before, after] of replacements) {
  if (source.includes(before)) source = source.replaceAll(before, after);
  else if (!source.includes(after)) throw new Error(`Expected validator text not found: ${before}`);
}

const marker = "check('R15 moment catalogue IDs are unique', () => {";
const h99 = `check('H99 preserves the first Request Hour facts, source-limited final-night participant list, and later DVD budget route', () => {
  const h99 = historyMatrix.rows.find((row) => row.id === 'H99');
  const observer = sources.find((row) => row.id === 'AKB15-S565');
  const officialProduct = sources.find((row) => row.id === 'AKB15-S566');
  const oricon = sources.find((row) => row.id === 'AKB15-S567');
  const catalogue = sources.find((row) => row.id === 'AKB15-S568');
  const eventClaim = claims.find((row) => row.id === 'AKB15-C555');
  const observerClaim = claims.find((row) => row.id === 'AKB15-C556');
  const retrospectiveClaim = claims.find((row) => row.id === 'AKB15-C557');
  const productClaim = claims.find((row) => row.id === 'AKB15-C558');
  const concert = groupEvents.find((row) => row.id === 'akb-2008-request-hour-first-four-night-event');
  const product = groupEvents.find((row) => row.id === 'akb-2008-request-hour-dvd-photo-book-preorder');
  const rows = memberEvents.filter((row) => row.related_event_id === concert?.id);
  const report = readFileSync(resolve(root, 'docs/research/akb-2008-request-hour-h99.md'), 'utf8');
  const timeline = readFileSync(resolve(root, 'docs/research/akb-2005-2008-timeline.md'), 'utf8');
  requireValue(h99?.claim_ids.join('|') === 'AKB15-C555|AKB15-C556|AKB15-C557|AKB15-C558' && h99.runtime_status === 'gap' && h99.runtime_verified === false && h99.partial_mechanism_verified === false, 'H99 must remain a research-only matrix gap');
  requireValue(observer?.published_at === '2008-01-24' && observer.url === 'https://uranokazumi.hatenadiary.jp/entry/20080124/p1' && officialProduct?.published_at === '2008-07-04' && officialProduct.url === 'https://ameblo.jp/akihabara48/entry-10112853630.html' && oricon?.published_at === '2014-01-23T00:00:00+09:00' && oricon.url === 'https://www.oricon.co.jp/special/913/4/' && catalogue?.source_level.includes('search_index_only'), 'H99 must retain the same-day account, official product notice, later ORICON retrospective and index-only catalog conflict');
  requireValue(eventClaim?.claim.includes('1月21日至24日') && eventClaim.claim.includes('SHIBUYA-AX') && observerClaim?.claim.includes('51名') && observerClaim.claim.includes('第1位') && retrospectiveClaim?.known_since === '2014-01-23' && retrospectiveClaim.claim.includes('投票期限') && productClaim?.claim.includes('16,800円') && productClaim.claim.includes('7月25日') && productClaim.claim.includes('7月26日'), 'H99 must separate official event/product facts, observer evidence, later knowledge and date uncertainty');
  requireValue(concert?.event_date === '2008-01-21/2008-01-24' && concert.member_ids.length === 51 && concert.member_names_ja.length === 51 && concert.playability.startsWith('research_only') && product?.member_ids.length === 0 && product.playability.startsWith('research_only'), 'H99 group events must preserve the source-limited final-night list and a group-only purchase option');
  requireValue(rows.length === 51 && new Set(rows.map((row) => row.topic_group)).size === 1 && rows.every((row) => row.member_year_counted === true && row.event_date === '2008-01-24' && row.known_since === '2008-01-24' && row.source_ids.includes('AKB15-S565') && row.claim_ids.includes('AKB15-C556')), 'H99 names must share one date-limited topic, not become 51 independent highlights');
  const shinoda = rows.find((row) => row.member_name_ja === '篠田麻里子');
  const shinodaYear = coverage.member_years.find((row) => row.member_id === 'akb-person:fa184c895afe' && row.year === 2008);
  requireValue(shinoda?.cohort === '1.5期' && shinoda.research_target_tier === 'generation_1_to_7_5_topics' && shinodaYear?.counted_topic_ids.includes('2008-01-24_request_hour_first_event_final_night'), 'H99 must keep 1.5期 in the shared identity/year system and the same nonbinding early-cohort reference tier');
  const newYears = ['篠田麻里子', '瓜屋茜', '小原春香', '近野莉菜'];
  requireValue(newYears.every((name) => {
    const year = coverage.member_years.find((row) => row.name_ja === name && row.year === 2008);
    return year?.counted_topic_count === 1 && year.interval_source_ids.includes('AKB15-S565');
  }), 'H99 must add exactly four previously unknown 2008 person-years and keep the full denominator unknown');
  requireValue(coverage.counts.source_member_event_candidate_rows === 1430 && coverage.counts.known_verified_member_year_records === 408 && coverage.counts.member_years_meeting_assigned_topic_target === 164 && coverage.counts.member_years_below_assigned_topic_target === 244 && coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === 312 && coverage.counts.verified_member_year_denominator === null && historyMatrix.counts.rows === 99 && historyMatrix.counts.checks === 98 && historyMatrix.counts.gap === 82, 'H99 counts must include 51 shared candidates/four sourced years without implying complete coverage');
  requireValue(report.includes('2008年的投票期限') && report.includes('不聲稱官方完整cast') && report.includes('16,800円') && report.includes('7月25日') && report.includes('7月26日') && report.includes('research-only') && timeline.includes('H99 research-only'), 'H99 report and timeline must preserve ballot uncertainty, source limits, budget terms and research-only status');
});
`;
if (!source.includes("check('H99 preserves the first Request Hour facts")) {
  if (!source.includes(marker)) throw new Error('Could not find research validator insertion point.');
  source = source.replace(marker, `${h99}${marker}`);
}

writeFileSync(path, source, 'utf8');
console.log(JSON.stringify({ validator: 'scripts/validate-r15-research.mjs', expectation_updates: replacements.length, h99_check_added: source.includes("check('H99 preserves the first Request Hour facts") }, null, 2));

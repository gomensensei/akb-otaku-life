import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const load = (name) => JSON.parse(readFileSync(resolve(root, base + name), 'utf8'));
const save = (name, data) => writeFileSync(resolve(root, base + name), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
function appendUnique(rows, additions) {
  const ids = new Set(rows.map((row) => row.id));
  for (const row of additions) if (!ids.has(row.id)) { rows.push(row); ids.add(row.id); }
  return rows;
}

const sources = load('sources.json');
appendUnique(sources, [
  { id: 'AKB15-S17', title: 'CESA／日経BP：TOKYO GAME SHOW 2006日期與幕張會場', url: 'https://expo.nikkeibp.co.jp/tgs/2006/english/news/20060220.html', published_at: '2006-02-20', publication_date_status: 'page states press release dated 2006-02-20', retrieved_at: '2026-10-25', source_level: 'A_event_organizer_archive', observed_via: 'official CESA/Nikkei BP release opened; dates and Makuhari Messe in Chiba confirmed', claims: ['TGS 2006 ran 2006-09-22 to 2006-09-24 at Makuhari Messe in Chiba; 09-22 was Business Day and 09-23/24 public days'] },
  { id: 'AKB15-S18', title: 'AKB48官方：Team B 1st Stage「青春ガールズ」錄音及收錄成員', url: 'https://www.akb48.co.jp/studio_recordings_collection/sp/b1/index.php', published_at: null, publication_date_status: 'archive page states recording release on 2013-01-01; web publication date not established', retrieved_at: '2026-10-25', source_level: 'A_official_stage_recording_archive', observed_via: 'official page opened; stage period and 16 recording-member names reviewed', claims: ['Team B 1st Stage「青春ガールズ」period began 2007-04-08; page lists 16 recording members but does not certify opening-day attendance or complete 3期 roster'] },
]);
const chronology = sources.find((row) => row.id === 'AKB15-S01');
chronology.claims = [...new Set([...(chronology.claims ?? []), '2006年Team A 3rd Stage、柱の会、幕張メッセTGS活動、公演200回、俱樂部秋祭、Team Kハイタッチ、一周年、Team B候補生UDX亮相與Team K 3rd Stage等年表索引條目；原頁直接取用503', '2007年Team B 1st Stage公演起始日另以官方錄音頁交叉核對'])];
save('sources.json', sources);

const additions = [
  ['AKB15-C19', 'Team A 3rd Stage「誰かのために」於2006-08-20開幕；官方年表記錄當日13時場後有握手活動、18時場後有指印活動。', ['AKB15-S01', 'AKB15-S03'], '2006-08-20', 'official_chronicle_search_index_excerpt; stage range crosschecked in official archive', 'The retrospective index does not prove the player attended, held a ticket, or personally participated in either after-show activity.'],
  ['AKB15-C20', 'AKB48官方年表記錄官方粉絲俱樂部「柱の会」於2006-08-22成立。', ['AKB15-S01'], '2006-08-22', 'official_chronicle_search_index_excerpt; direct page body unavailable', 'The original public notice, fee, eligibility, and player membership are not established here.'],
  ['AKB15-C21', 'AKB48官方年表記錄Team A於2006-09-22在東京ゲームショウ的Docomo攤位活動；CESA／日経BP官方檔案記錄TGS 2006於09-22至24在千葉市幕張メッセ舉行，09-22為商務日。', ['AKB15-S01', 'AKB15-S17'], '2006-09-22', 'official_chronicle_index_excerpt_plus_event_organizer_archive', 'The AKB appearance time, public access conditions, and original notice are not established; venue geography is Chiba, not Tokyo.'],
  ['AKB15-C22', 'AKB48官方年表記錄Team A公演於2006-10-03達到第200回。', ['AKB15-S01'], '2006-10-03', 'official_chronicle_search_index_excerpt; direct page body unavailable', 'A group performance count, not a member-by-member appearance count or the player’s personal attendance.'],
  ['AKB15-C23', 'AKB48官方年表記錄柱の会於2006-10-21舉辦首次線下聚會「第1回秋祭り」。', ['AKB15-S01'], '2006-10-21', 'official_chronicle_search_index_excerpt; direct page body unavailable', 'Does not establish eligibility, attendance, or an individual fan membership.'],
  ['AKB15-C24', 'AKB48官方年表記錄Team K於2006-10-26公演後以驚喜形式舉辦ハイタッチ。', ['AKB15-S01', 'AKB15-S03'], '2006-10-26', 'official_chronicle_search_index_excerpt; Team K stage range crosschecked in official archive', 'Does not prove all attendees participated or establish private familiarity.'],
  ['AKB15-C25', 'AKB48官方年表記錄劇場於2006-12-08舉行一周年特別公演，並記載花束與公演後手寫信安排。', ['AKB15-S01'], '2006-12-08', 'official_chronicle_search_index_excerpt; direct page body unavailable', 'The recipient/distribution scope of handwritten letters is not established; no player is presumed to have received one.'],
  ['AKB15-C26', 'AKB48官方年表記錄2006-12-09於UDX舉辦Team A、Team K演出並公開Team B候補生。', ['AKB15-S01'], '2006-12-09', 'official_chronicle_search_index_excerpt; direct page body unavailable', 'Candidate count and public name list are not inferred from this entry.'],
  ['AKB15-C27', 'AKB48官方年表記錄Team K 3rd Stage「脳内パラダイス」於2006-12-17開幕；官方studio recordings目錄列出同一Stage期間。', ['AKB15-S01', 'AKB15-S03'], '2006-12-17', 'official_chronicle_index_excerpt_plus_official_stage_archive', 'Group stage event; no automatic member-year event assignment.'],
  ['AKB15-C28', 'AKB48官方Team B 1st Stage archive列出「青春ガールズ」公演期間由2007-04-08開始，並列出16名錄音成員。', ['AKB15-S18'], '2007-04-08', 'verified_official_stage_recording_archive', 'The 16-person recording cast spans a stage period and is not proof of opening-day lineup or complete generation membership.'],
];
const claims = load('claims.json');
appendUnique(claims, additions.map(([id, claim, source_ids, event_date, verification_status, scope]) => ({
  id, claim, source_ids, event_date, known_since: null, date_precision: 'day in an official retrospective or archive; original publication time is unknown unless separately stated', verification_status, scope,
})));
save('claims.json', claims);

const eventData = [
  ['akb-team-a-third-stage-extras-2006', 1, '2006-08-20', 'team_a_third_stage_and_after_show', ['AKB15-S01','AKB15-S03'], 'official_chronicle_search_index_excerpt; direct_body_503', 'The two after-show activities are recorded by performance time; no player attendance or participation is inferred.'],
  ['akb-hashira-no-kai-founded-2006', 1, '2006-08-22', 'official_fan_club_formed', ['AKB15-S01'], 'official_chronicle_search_index_excerpt; direct_body_503', 'Original announcement date, terms, fees, eligibility, or player enrollment are unknown.'],
  ['akb-tgs-docomo-booth-2006', 1, '2006-09-22', 'team_a_docomo_booth_appearance', ['AKB15-S01','AKB15-S17'], 'official_index_excerpt_plus_event_organizer_archive', 'Team appearance date comes from official chronology index; venue and Business Day/public days come from TGS organizer archive. No booth access or meeting is inferred.'],
  ['akb-team-a-200-performances-2006', 1, '2006-10-03', 'team_a_two_hundredth_performance', ['AKB15-S01'], 'official_chronicle_search_index_excerpt; direct_body_503', 'Group milestone; does not count for every individual member-year.'],
  ['akb-hashira-no-kai-autumn-festival-2006', 1, '2006-10-21', 'fan_club_first_offsite_festival', ['AKB15-S01'], 'official_chronicle_search_index_excerpt; direct_body_503', 'No eligibility or player attendance is inferred.'],
  ['akb-team-k-post-show-high-touch-2006', 2, '2006-10-26', 'team_k_post_show_high_touch', ['AKB15-S01','AKB15-S03'], 'official_chronicle_search_index_excerpt; direct_body_503', 'Does not assert all audience members participated.'],
  ['akb-theater-first-anniversary-2006', 1, '2006-12-08', 'theater_first_anniversary_stage', ['AKB15-S01'], 'official_chronicle_search_index_excerpt; direct_body_503', 'The letter recipient/distribution scope and player attendance are unknown.'],
  ['akb-team-b-candidates-udx-2006', 3, '2006-12-09', 'team_b_candidates_first_public_showcase', ['AKB15-S01'], 'official_chronicle_search_index_excerpt; direct_body_503', 'Do not infer candidate count or reveal unnamed candidates in advance.'],
  ['akb-team-k-third-stage-2006', 2, '2006-12-17', 'team_k_third_stage_opens', ['AKB15-S01','AKB15-S03'], 'official_chronicle_index_excerpt_plus_official_stage_archive', 'Group stage event; not a per-member event count.'],
  ['akb-team-b-first-stage-2007', 3, '2007-04-08', 'team_b_first_stage_recording_period_begins', ['AKB15-S18'], 'verified_official_stage_recording_archive', 'Official recording-member list spans the stage period; not the exact opening-day lineup or complete 3期 roster.'],
];
const events = load('events.json');
appendUnique(events, eventData.map(([id, generation, event_date, kind, source_ids, verification_status, scope_note]) => ({
  id, generation, member_ids: [], member_names_ja: [], event_date, known_since: null, kind, source_ids, verification_status,
  playability: 'optional_history_encounter_candidate; original_publication_or_full_access_conditions_not_established', scope_note,
})));
save('events.json', events);

const discoveries = load('member-discoveries.json');
appendUnique(discoveries, [
  { id: 'akb-candidate:g3-kikuchi-ayaka', name_ja: '菊地彩香', cohort: '3期', source_ids: ['AKB15-S18'], verification_status: 'official_team_b_stage_recording_cast_candidate; cohort_identity_and_full_interval_require_crosscheck', joined_at: null, last_enrolled_at: null, content_sensitivity: 'public_member_metadata', next_action: 'cross-check generation identity, public name changes, joining/announcement date, active intervals, and departure against contemporary official sources; stage recording cast alone is not a complete roster' },
  { id: 'akb-candidate:g3-watanabe-mayu', name_ja: '渡辺麻友', cohort: '3期', source_ids: ['AKB15-S18'], verification_status: 'official_team_b_stage_recording_cast_candidate; cohort_identity_and_full_interval_require_crosscheck', joined_at: null, last_enrolled_at: null, content_sensitivity: 'public_member_metadata', next_action: 'cross-check generation identity, joining/announcement date, active intervals, and departure against contemporary official sources; stage recording cast alone is not a complete roster' },
]);
save('member-discoveries.json', discoveries);

const memberEvents = load('member-events.json');
const teamBStageCast = [
  [1, '浦野一美'], [3, '井上奈瑠'], [3, '多田愛佳'], [3, '柏木由紀'],
  [3, '片山陽加'], [3, '菊地彩香'], [3, '早乙女美樹'], [3, '田名部生来'],
  [3, '仲川遥香'], [3, '仲谷明香'], [3, '野口玲菜'], [1, '平嶋夏海'],
  [3, '松岡由紀'], [3, '米沢瑠美'], [1, '渡邊志穂'], [3, '渡辺麻友'],
];
appendUnique(memberEvents, teamBStageCast.map(([generation, member_name_ja]) => ({
  id: `akb15-b1-stage-cast-${generation}-${member_name_ja}`,
  generation,
  member_id: null,
  member_name_ja,
  event_date: '2007-04-08/2007-10-02',
  known_since: null,
  kind: 'official_stage_recording_cast_period_candidate',
  source_ids: ['AKB15-S18'],
  verification_status: 'official_recording_cast_name; individual appearance dates and cohort/active interval are not established by this source alone',
  content_sensitivity: 'public_member_metadata',
  member_year_counted: false,
  playability: 'research_only_until_individual_identity_cohort_and_active_interval_are_crosschecked',
  date_precision: 'the official recording page gives the full stage period, not each member’s performance dates',
  scope_note: 'This name appears in the Team B 1st Stage recording-member list; do not infer participation in every performance, opening-day attendance, complete roster membership, or personal player contact.',
})));
save('member-events.json', memberEvents);

console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, sourceDiscoveredNames: discoveries.length }, null, 2));

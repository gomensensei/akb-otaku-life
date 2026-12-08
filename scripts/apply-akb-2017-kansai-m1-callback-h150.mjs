import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const oldIds = { sources: new Set(sources.map((row) => row.id)), claims: new Set(claims.map((row) => row.id)), events: new Set(events.map((row) => row.id)) };
const scheduledNames = ['永野芹佳','太田奈緒','山田菜々美','大西桃香','濵咲友菜'];
const scheduledIds = scheduledNames.map((name) => {
  const matches = stagedMembers.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error('Expected one canonical identity for ' + name + '; found ' + matches.length);
  return matches[0].id;
});

const newSources = [
  {
    id: 'AKB15-S853', title: 'M-1グランプリ官方：2017年大會決賽排名與ミキ季軍',
    url: 'https://www.m-1gp.com/history/', published_at: null,
    publication_date_status: 'Official M-1 historical results page directly opened; page publication date is not stated. 2017 section lists the tournament period and final ranking.', retrieved_at: '2026-10-28',
    source_level: 'A_official_tournament_history_and_final_ranking_directly_opened',
    observed_via: 'The official history page lists the 2017 tournament period as August 1 to December 3, 4,094 entries, and the final top three as とろサーモン 645 points, 和牛 653 points and ミキ 650 points. It distinguishes final placing from first-round score order. This page is retrospective and does not establish when a particular fan first learned the result.',
    content_sensitivity: 'public competition metadata; no player viewing inferred', claims: ['AKB15-C853'],
  },
  {
    id: 'AKB15-S854', title: 'M-1グランプリ官方：2017決賽現場報道與ミキ進入最終決戰',
    url: 'https://www.m-1gp.com/archive/2017/report/', published_at: null,
    publication_date_status: 'Official M-1 2017 final report directly opened; publication date is not stated on the retrieved page.', retrieved_at: '2026-10-28',
    source_level: 'A_official_final_report_directly_opened',
    observed_via: 'The official report describes ミキ as a sibling comedy duo using fast Kansai-dialect manzai, says they received the highest first-round score and advanced to the final round, and lists 和牛、ミキ、 とろサーモン as the final three. This is event reportage, not a record of an AKB fan watching or responding.',
    content_sensitivity: 'public competition reportage; paraphrased, no audience consensus inferred', claims: ['AKB15-C853'],
  },
  {
    id: 'AKB15-S855', title: 'AKB48 Team 8官方索引：KANSAI白書第21集「M-1季軍慰勞SP」預告',
    url: 'https://www.akb48team8.jp/news/kansai/20171208-525169501671789.php', published_at: '2017-12-08',
    publication_date_status: 'Official Team 8 indexed result identifies the notice as December 8, 2017; direct page fetch returned cache miss. Indexed text was reviewed.', retrieved_at: '2026-10-28',
    source_level: 'A_official_episode_preview_search_index_only',
    observed_via: 'The official indexed notice schedules KawaiianTV 「KANSAI白書」 episode #21 for December 11 at 19:00 and describes a special to慰勞 ミキ after reaching the 2017 M-1 final and placing third. The planned cast shown in the indexed notice is 永野芹佳、太田奈緒、山田菜々美、大西桃香、濵咲友菜 with MC ミキ; 山本瑠香 is not in this notice’s listed lineup. The page is a schedule/preview, not evidence of completion, actual attendance or a reason for any unlisted member.',
    content_sensitivity: 'official programme preview and scheduled cast; direct page, episode outcome and viewer access unknown', claims: ['AKB15-C854'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C853', claim: 'M-1グランプリ官方2017年歷史頁列出該年大會期間為8月1日至12月3日、4,094組參賽，決賽結果為とろサーモン第一（645分）、和牛第二（653分）、ミキ第三（650分）；官方現場報道另記ミキ首輪獲最高分並進入最終決戰。決賽排名按最終投票後名次記錄，650分是首輪得分，不等於季軍計分。資料能核比賽結果，不代表玩家當日觀看或已知情。',
    source_ids: ['AKB15-S853','AKB15-S854'], event_date: '2017-12-03', known_since: '2017-12-03 (event date; retrieved official historical pages do not state their original publication date)', date_precision: 'The official history page states the 2017 competition period ended December 3 and lists final ranking; historical page publication date is not stated.',
    verification_status: 'verified_official_2017_m1_final_rank_and_first_round_score; individual_fan_knowledge_and_viewing_unknown', claim_type: '2017_M1_FINAL_RESULT_AND_COMEDY_MEDIA_CONTEXT', module: 'GROUP_MEDIA_EVENT', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official result and report paraphrased; no full performance text reproduced',
  },
  {
    id: 'AKB15-C854', claim: 'Team 8官方搜尋索引所載2017年12月8日預告，把KawaiianTV「KANSAI白書」第21集排於12月11日19:00，並稱該集是慰勞剛在M-1決賽取得第三名的MCミキ之特別企劃；預定出演名單列永野芹佳、太田奈緒、山田菜々美、大西桃香、濵咲友菜及ミキ，未列山本瑠香。索引原頁本次cache miss，內容只作官方播前預告保存；不推定實際播出、未列名成員的原因、節目結果、地方接收、玩家可看資格或收看。',
    source_ids: ['AKB15-S855','AKB15-S853'], event_date: '2017-12-08', scheduled_event_date: '2017-12-11 19:00', known_since: '2017-12-08', date_precision: 'The indexed official notice is dated December 8; December 11 19:00 is the scheduled episode time.',
    verification_status: 'official_search_index_preview_only; scheduled_cast_and_m1_callback_cross_checked_against_official_m1_results; episode_completion_and_access_unknown', claim_type: 'KANSAI_SHOW_M1_CALLBACK_EPISODE_PREVIEW', module: 'REGIONAL_MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_only', content_review_status: 'official indexed preview paraphrased; no outcomes inferred',
  },
];

const ev = (row) => ({ generation: null, playability: 'research_only', ...row });
const newEvents = [
  ev({
    id: 'akb-2017-m1-final-miki-third-place', group_relation: 'M-1グランプリ官方記錄2017年決賽名次，ミキ獲季軍。', member_ids: [], member_names_ja: [],
    event_date: '2017-12-03', known_since: '2017-12-03 (event date; original archive-publication date unknown)', kind: 'm1_2017_final_reported_result',
    source_ids: ['AKB15-S853','AKB15-S854'], claim_ids: ['AKB15-C853'], verification_status: 'Official M-1 history page records the 2017 final result; official report records the first-round/final-round context.',
    actual_attendance: 'Competition result only; no evidence of any AKB fan or player viewing the broadcast.',
    scope_note: 'Final placement and first-round score are separate: ミキ was third overall with a listed 650 first-round points, after advancing to the final vote. A fan’s exposure must be modeled separately.',
  }),
  ev({
    id: 'akb-2017-team8-kansai-hakusho-21-m1-callback-preview', group_relation: '「KANSAI白書」第21集播前公告以慰勞M-1季軍MCミキ為企劃，連接地方冠名節目與當年全國競賽話題。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: scheduledIds, scheduled_member_names_ja: scheduledNames,
    event_date: '2017-12-08', known_since: '2017-12-08', scheduled_event_date: '2017-12-11 19:00', kind: 'team8_kansai_hakusho_episode_21_m1_callback_schedule',
    source_ids: ['AKB15-S855','AKB15-S853'], claim_ids: ['AKB15-C854'], verification_status: 'Official site search index previews a December 11 episode and five planned Team 8 members; the linked page was unavailable and no post-air source is added.',
    actual_attendance: 'Planned episode and cast only; actual transmission, attendance, episode contents and a player’s viewing/access are not established.',
    scope_note: 'One member is absent from this preview’s scheduled lineup; this does not establish absence from the group, a departure, or the reason. No member-year or completed appearance row is inferred.',
    related_event_ids: ['akb-2017-m1-final-miki-third-place'],
  }),
];

const sourcesNext = upsert(sources, newSources);
const claimsNext = upsert(claims, newClaims);
const eventsNext = upsert(events, newEvents);
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H150'), {
  id: 'H150', subject: '2017年 M-1季軍ミキ與Team 8關西冠名節目的年末回響', year_range: '2017',
  claim_ids: newClaims.map((row) => row.id), claim_source: pack + '/claims.json',
  research_status: 'Two official M-1 pages establish the December 3 final context and ミキ’s third-place ranking (650 first-round points, separate from the final placement). A Team 8 official search-index notice previews the December 11 #21 KANSAI白書 as a M-1 result慰勞 special with five scheduled Team 8 members; linked page direct fetch failed. The episode outcome, the omitted member’s reason, KawaiianTV eligibility, regional reception and player viewing remain unknown. This is a later cross-media callback, not evidence of a member’s personal reaction.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保留AKB15-S853–S855／C853–C854及兩項團體事件。官方M-1結果將ミキ列為2017年第三名、首輪650分；第三名與650分分欄記，不混淆。官方Team 8搜尋索引只預告12月11日19:00第21集為慰勞ミキ的特別企劃，原頁cache miss；五名成員只是scheduled cast，不新增個人活動列、人年或完播。預告未列山本瑠香的原因unknown。玩家可看M-1、後來接觸地方節目、只讀摘要、錯過、無資格或略過；不假設全國可收KawaiianTV或玩家觀看。全部research-only，不改runtime／存檔／replay。',
  evidence: [pack + '/sources.json', pack + '/claims.json', pack + '/events.json', 'docs/research/akb-2017-kansai-hakusho-m1-callback-h150.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Official M-1 historical result and report are distinct from the KANSAI白書 pre-air search-index notice. The episode is not treated as completed, and scheduled cast is not counted as attendance.',
}];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(pack + '/sources.json', sourcesNext); write(pack + '/claims.json', claimsNext); write(pack + '/events.json', eventsNext); write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h150-apply-summary.json', {
  batch: 'H150', sources_added: newSources.length, claims_added: newClaims.length, group_events_added: newEvents.length, member_event_rows_added: 0,
  sources_inserted_this_run: newSources.filter((row) => !oldIds.sources.has(row.id)).length,
  claims_inserted_this_run: newClaims.filter((row) => !oldIds.claims.has(row.id)).length,
  group_events_inserted_this_run: newEvents.filter((row) => !oldIds.events.has(row.id)).length,
  member_event_rows_inserted_this_run: 0, counted_member_rows: 0, distinct_counted_members: 0, counted_member_names: [],
  scheduled_cast_count: 5, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, research_only: true,
});
console.log(JSON.stringify({ batch: 'H150', sources: sourcesNext.length, claims: claimsNext.length, group_events: eventsNext.length, member_events: read(pack + '/member-events.json').length, scheduled_cast: 5, member_years_added: 0, matrix: matrix.counts }));

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S489',
    title: 'TOWER RECORDS 2012粉絲生活訪談：工作地點、平日公演與錯過首次滿席',
    url: 'https://tower.jp/article/series/2012/05/28/idlelife_01/idlelife_01_01',
    published_at: '2012-05-28T13:00:00+09:00',
    publication_date_status: 'Page displays publication and update at 2012-05-28 13:00; the first-person respondent is not named in the excerpt.',
    retrieved_at: '2026-10-26',
    source_level: 'B_named_editorial_fan_life_interview',
    observed_via: 'The first-person respondent recalls arriving at a show after work because his workplace was near Akihabara and weekday performances ended around 20:30. He says a Saturday in early February was the first time 250 tickets sold out, but explicitly says he did not attend that Saturday because he could not go on weekends. The page also relays a line attributed to 大島麻衣 about being happy at the full house; because the respondent says he was absent, this batch excludes the attributed quote as secondhand. It is one published fan experience, not a population pattern or proof of any player’s schedule.',
    content_sensitivity: 'published_fan_experience_and_work_schedule; member_quote_excluded_as_secondhand',
    claims: ['AKB15-C476'],
  },
  {
    id: 'AKB15-S490',
    title: '日刊スポーツ2012回顧：AKB48劇場初期售票位置與抽選制度轉變',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20120820-1003426.html',
    published_at: '2012-08-20T07:09:00+09:00',
    publication_date_status: 'Article displays 2012-08-20 07:09 and describes the 2012 graduation show as upcoming; exact publication history beyond the displayed date is not available.',
    retrieved_at: '2026-10-26',
    source_level: 'B_national_press_retrospective',
    observed_via: 'The article says early theater tickets were first sold at the 8th-floor entrance in first-come order; after applicants increased in February 2006 and the space became too small, sales moved to the front of Don Quijote. It says some shows adopted internet and other lotteries in autumn 2006, and nearly all had lottery admission by March 2008. This is a 2012 retrospective account, not a preserved ticket notice or complete per-show rule table; it gives no individual odds, applicant denominators, or proof of player access.',
    content_sensitivity: 'retrospective_ticket_access_history; show_specific_rules_and_odds_unknown',
    claims: ['AKB15-C475'],
  },
];

const claims = [
  {
    id: 'AKB15-C474',
    claim: 'Daily Sports於2015-02-26回顧AKB48劇場於2006-02-04首次大入滿席；Real Sound 2021回顧同樣列2月4日，並稱當時成員數已增至21人。TOWER RECORDS 2012粉絲生活訪談則只把首次250張門票售罄說成「2月頭一個星期六」，受訪敘述者明言自己因週末不能出席。日期以有明確年月日的回顧來源為準；所有來源均為事後記錄，不是2006年同期入場驗票／售票紀錄或玩家出席證據。',
    source_ids: ['AKB15-S486', 'AKB15-S488', 'AKB15-S489'],
    event_date: '2006-02-04',
    known_since: '2015-02-26',
    date_precision: 'Daily Sports gives the exact date in a 2015 retrospective; Real Sound provides another later account. The 2012 fan interview supports only an early-February Saturday and explicitly says the respondent was absent.',
    verification_status: 'two_later_media_retrospectives_give_2006_02_04_first_full_house; fan_interview_recounts_250_ticket_sellout_early_february_but_respondent_did_not_attend; no_contemporaneous_admission_record',
    scope: 'The milestone may inspire an optional later look-back or a conditional fictional attempt to attend if contemporary access evidence is sourced; never force the player into the sold-out audience.',
  },
  {
    id: 'AKB15-C475',
    claim: '日刊スポーツ於2012-08-20回顧：劇場早期在8樓入口先到先售；2006年2月起應募增加、入口空間不足後，售票位置移到ドン・キホーテ店前；2006年秋部分公演採網路等抽選，2008年3月起幾乎所有公演抽選入場。這是回顧性的時期概述，不等於逐場票務規則，沒有實際中選率、申請母數、票價、玩家地域可及性或個人申請紀錄。',
    source_ids: ['AKB15-S490'],
    event_date: '2006-02 onward / 2006 autumn / 2008-03',
    known_since: '2012-08-20',
    date_precision: 'Source gives month/season transitions, not the exact date for moving the sales point or each lottery adoption.',
    verification_status: '2012_national_press_retrospective_describes_first_come_to_external_queue_to_partial_lottery_to_nearly_all_lottery; no_performance_level_rules_or_odds',
    scope: 'Do not map the transition to fixed draw probabilities. A story can model queue location, work availability and travel as separate constraints only after each historical scenario has a valid access rule.',
  },
  {
    id: 'AKB15-C476',
    claim: 'TOWER RECORDS於2012-05-28刊出一篇粉絲生活第一身訪談：受訪敘述者說自己公司在秋葉原附近，平日可以下班後去劇場，當時公演約20:30前結束；他回憶2006年2月初一個星期六首次賣完250張門票，但明言自己週末不能去、沒有出席該場。這是一位匿名受訪者的個人經驗；報道內轉述的大島麻衣反應因敘述者未出席而不作成員公開引句或親歷證據。',
    source_ids: ['AKB15-S489'],
    event_date: '2012-05-28 publication; 2006 early-February memory',
    known_since: '2012-05-28',
    date_precision: 'The interview page is dated 2012-05-28; the informant recalls only early February and says he missed the Saturday sellout.',
    verification_status: 'one_published_fan_interview; workplace_distance_and_weekday_availability_are_individual_testimony; no_population_generalization; secondhand_member_quote_excluded',
    scope: 'Use only as a design counterexample: proximity and interest do not erase weekend work, family or rest constraints. Do not infer the player has the same job, attends regularly, or shares the respondent’s feelings.',
  },
];

const events = [
  {
    id: 'akb-2006-first-theater-full-house-retrospective',
    generation: null, member_ids: [], member_names_ja: [], event_date: '2006-02-04', known_since: '2015-02-26',
    kind: 'first_reported_theater_full_house',
    source_ids: ['AKB15-S486', 'AKB15-S488', 'AKB15-S489'], claim_ids: ['AKB15-C474'],
    verification_status: 'Exact date appears in 2015 and 2021 retrospective media; 2012 fan interview says early-February Saturday but respondent missed the event. No contemporaneous ticket ledger or full attendance roll.',
    actual_attendance: 'Media reports the first full house / 250 tickets sold out; named audience and all 21 performers on that date are not established by this batch.',
    playability: 'research_only; later report or recollection can be encountered by a player if their media path allows; a fictional 2006 attempt requires venue, time and historically sourced access rules and can miss the sold-out show.',
    scope_note: 'No member-specific events are added. Do not import the secondhand 大島麻衣 quotation from the interview or assume player attendance.',
  },
  {
    id: 'akb-2006-2008-theater-ticket-access-transition-retrospective',
    generation: null, member_ids: [], member_names_ja: [], event_date: '2006-02 onward / 2006 autumn / 2008-03', known_since: '2012-08-20',
    kind: 'theater_ticket_sales_location_and_lottery_transition_retrospective',
    source_ids: ['AKB15-S490'], claim_ids: ['AKB15-C475'],
    verification_status: 'Nikkansports retrospective describes time-bounded ticket access changes; no contemporary notice archive or per-show lottery implementation was added.',
    actual_attendance: 'This is a retrospective account of admission methods, not proof of a particular player application, ticket win or attendance.',
    playability: 'research_only; later overview may explain why a player remembers queueing or lottery frustration, but exact scenario rules and success odds remain unimplemented and unsourced.',
    scope_note: 'Preserve early first-come entry, the February move outside, autumn partial lotteries and March 2008 near-universal lotteries as separate time ranges; do not flatten them into one ticket mechanic.',
  },
];

const sourcesPath = `${pack}/sources.json`;
const savedSources = upsert(read(sourcesPath), sources);
for (const id of ['AKB15-S486', 'AKB15-S488']) {
  const row = savedSources.find((source) => source.id === id);
  if (row) row.claims = [...new Set([...(row.claims ?? []), 'AKB15-C474'])];
}
write(sourcesPath, savedSources);
const claimsPath = `${pack}/claims.json`;
const eventsPath = `${pack}/events.json`;
write(claimsPath, upsert(read(claimsPath), claims));
write(eventsPath, upsert(read(eventsPath), events));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H71',
  title: '2006首次劇場滿席、售票排隊／抽選轉變與下班後追公演的老飯反例',
  year_range: '2006–2008',
  claim_ids: ['AKB15-C474', 'AKB15-C475', 'AKB15-C476'],
  research_status: 'Daily Sports 2015 and Real Sound 2021 date the first reported full house to 2006-02-04; a TOWER RECORDS 2012 first-person fan interview recalls the sellout as early February Saturday and says the respondent did not attend. Nikkansports 2012 outlines the move from first-come tickets at the 8F entrance to the Don Quijote frontage, partial autumn 2006 internet lotteries and near-universal lottery admission by March 2008. Exact per-show terms, odds and contemporaneous notices remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把2006-02-04首次滿席、售票地點轉移及抽選制度變化分開記錄，保持回顧來源的刊登時間，不倒填2006玩家知情。TOWER訪談中的第一身受訪者在秋葉原附近上班、平日下班看公演但因週末不能去而錯過首次滿席，僅是一位受訪者的生活反例；不泛化成玩家職業分支統計。該文轉述大島麻衣反應但受訪者明言當日不在場，故不當成親歷或可靠公開引句。機率、逐場規則、玩家出席與個人成員事件均未核；不得把研究構想或媒體回顧當可玩runtime。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S486',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S488',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S489',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S490',
    'docs/research/akb-2006-first-full-house-ticketing-and-work-access.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Two group events; no member events or counted member-years. This documents one fan’s work/weekday/weekend experience and press-reported ticket-history, not a general fan statistic or tested game feature.',
}]);
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'complete' && row.runtime_verified === true).length;
write(matrixPath, matrix);

console.log(JSON.stringify({ sourcesAdded: sources.length, claimsAdded: claims.length, groupEventsAdded: events.length, memberEventsAdded: 0, matrixRows: matrix.rows.length, matrixCounts: matrix.counts }, null, 2));

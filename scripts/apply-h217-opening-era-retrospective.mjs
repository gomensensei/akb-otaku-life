import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const memberEvents = readJson(`${dataDir}/member-events.json`);
const history = readJson('config/qa/history-interaction-matrix.json');

const before = { sources: 1207, claims: 1197, events: 979, members: 3683, rows: 217, checks: 216, gaps: 200 };
const count = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  members: memberEvents.length,
  rows: history.rows.length,
  checks: history.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: history.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(count) !== JSON.stringify(before)) throw new Error(`Unexpected H217 base state: ${JSON.stringify(count)}`);
const expectedIds = ['AKB15-S1208', 'AKB15-S1209', 'AKB15-C1198', 'AKB15-C1199', 'AKB15-C1200', 'H217', 'akb-2005-theater-public-rehearsal', 'akb-2006-theater-first-anniversary-reprise-retrospective', 'akb-2018-theater-13th-anniversary-retrospective'];
if ([...sources, ...claims, ...events, ...memberEvents, ...history.rows].some((row) => expectedIds.includes(row.id)) || memberEvents.some((row) => row.id === 'akb15-member-h217-minegishi-2018-theater-13th-anniversary-quote')) {
  throw new Error('An H217 one-shot ID already exists; do not apply twice.');
}
const source = (id) => sources.find((row) => row.id === id);
const event = (id) => events.find((row) => row.id === id);
const claim = (id) => claims.find((row) => row.id === id);
const addUnique = (row, key, value) => { row[key] ??= []; if (!row[key].includes(value)) row[key].push(value); };

const chronology = source('AKB15-S06');
chronology.retrieved_at = '2026-10-29';
chronology.observed_via = 'AKB48公式クロニクルを2026-10-29に直接取得・閲覧。2005年欄は12月7日の公開リハーサル（チームAの20人が初登台し、1回目はマスコミ向け、2回目は一般向け）と、12月8日の劇場グランドオープン（関係者を含め72名）を別日として記載する。年表の原公開日は不明であり、2005年当日のファンへの告知時点は証明しない。';
chronology.claims.push('AKB15-C1198');

const newSources = [
  {
    id: 'AKB15-S1208',
    title: 'ORICON：劇場13周年記念公演と峯岸みなみの劇場回顧',
    url: 'https://www.oricon.co.jp/news/2125010/full/',
    published_at: '2018-12-08T21:35:00+09:00',
    publication_date_status: 'same-day contemporaneous report dated 2018-12-08 21:35 JST',
    retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_anniversary_performance_report_and_attributed_member_statement',
    observed_via: 'Reports the completed 13th anniversary performance, 109 members on stage over two parts, six hours and 57 songs. It quotes 峯岸みなみ saying that coming to the theater still makes her feel at ease, and retrospectively describes the opening-day audience as seven. The latter is a media retrospective shorthand, not a contemporaneous ticket or attendance ledger.',
    content_sensitivity: 'public_anniversary_performance_and_attributed_statement; opening_day_audience_is_retrospective',
    claims: ['AKB15-C1200'],
  },
  {
    id: 'AKB15-S1209',
    title: 'AKB48 Official Blog：劇場一周年回顧與初期宣傳記憶',
    url: 'https://ameblo.jp/akihabara48/entry-10021290174.html',
    published_at: null,
    publication_date_status: 'The original post timestamp is not visible in the retrieved page; its text says the writer is reflecting on the day after the theater first anniversary.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_blog_retrospective_with_original_post_date_unknown',
    observed_via: 'The blog retrospectively says the first anniversary recreated the 2005-12-08 set list and performance time; recalls 20 members including 宇佐美友紀 standing on stage in the first year; and describes 篠田麻里子 then working in the cafe, helping distribute free performance tickets outside Don Quijote, and historical chair/standing prices of ¥1,000/¥500. Because the post timestamp and exact ticket-distribution date are not established, these recollections do not prove that the action or price applied specifically to the December 8 opening show or that any individual player encountered it.',
    content_sensitivity: 'official_manager_retrospective; not a contemporaneous attendance record or player exposure proof',
    claims: ['AKB15-C1199'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C1198',
    claim: 'AKB48公式クロニクルは2005-12-07の公開リハーサルと12-08の劇場グランドオープンを別日に記録する。12月7日はチームAの20人が初めて舞台に立ち、1回目は報道向け、2回目は一般向けの公演だったと説明する。12月8日の72名（関係者を含む）は開幕日の総数として別に記載される。',
    source_ids: ['AKB15-S06'],
    event_date: '2005-12-07',
    known_since: null,
    date_precision: 'Official chronology dates the rehearsal and the grand opening on consecutive separate days; its original publication date is unknown.',
    verification_status: 'verified_current_official_retrospective_distinguishes_public_rehearsal_from_grand_opening; contemporaneous_2005_notice_and_individual_cast_unknown',
    scope: 'Do not combine the December 7 public rehearsal with the December 8 grand opening or assign individual attendance from the 20-member cohort listing. The chronology does not establish when this information first became public to fans.',
  },
  {
    id: 'AKB15-C1199',
    claim: 'AKB48公式クロニクルは2006-12-08にTeam Aの劇場一周年公演を記載する。日付未確認の公式Blog回顧は、一年前の2005-12-08と同じセットリスト・時間を再現したと述べ、初期の無料チケット配布、当時の椅子席1,000円／立見500円、20人の初期Team A出演を回想する。回顧文はチケット配布の正確な日付・対象公演を特定していない。',
    source_ids: ['AKB15-S01', 'AKB15-S1209'],
    event_date: '2006-12-08',
    known_since: null,
    date_precision: 'Official retrospective chronology dates the anniversary performance; the linked official blog page does not expose its original publication timestamp.',
    verification_status: 'anniversary_date_verified_by_official_chronology; setlist_reprise_and_ticketing_details_attributed_to_undated_official_retrospective; exact_ticket_distribution_date_unknown',
    scope: 'Historical access details are the author’s later recollection. Do not infer that the opening show required payment, that free tickets were offered on a particular date, or that the recollected ticketing rules applied to a specific show or that a player received or accepted one.',
  },
  {
    id: 'AKB15-C1200',
    claim: 'ORICON於2018-12-08報道AKB48劇場13周年公演已舉行，稱兩部共六小時、57首歌曲及109名成員登台；同文引述峯岸みなみ表示「今でもここにくるとホッとします」。報道以「20人に対し観客7人」回顧2005初公演，該數字是2018年文章的回溯口徑，不是同期驗票紀錄。',
    source_ids: ['AKB15-S1208'],
    event_date: '2018-12-08',
    known_since: '2018-12-08',
    date_precision: 'Contemporaneous report dated 2018-12-08 21:35 JST.',
    verification_status: 'verified_contemporaneous_anniversary_report_and_attributed_minegishi_statement; opening_day_seven_audience_phrase_is_retrospective_media_wording',
    scope: 'The quote is publicly attributed to 峯岸みなみ at the anniversary event. It does not establish her private feelings beyond the quoted remark or imply any fan’s personal relationship. Treat the 2005 seven-spectator wording as retrospective, separate from official chronology’s 72-person total including related parties.',
  },
];

const newEvents = [
  {
    id: 'akb-2005-theater-public-rehearsal', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2005-12-07', known_since: null, kind: 'public_rehearsal_before_theater_grand_opening',
    source_ids: ['AKB15-S06'], claim_ids: ['AKB15-C1198'],
    verification_status: 'verified_current_official_retrospective; original announcement date and individual performance credits unknown',
    actual_attendance: 'The official chronology describes two runs, one for media and one for the public. It does not provide attendance numbers or identify individual performers in this research record.',
    playability: 'research_only; no 2005 contemporaneous notice or player exposure route is verified',
    scope_note: 'Group-level precursor on 2005-12-07; not the 2005-12-08 grand-opening entry. The official cohort count of 20 is not expanded into 20 individual performance credits.',
  },
  {
    id: 'akb-2006-theater-first-anniversary-reprise-retrospective', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-12-08', known_since: null, kind: 'theater_first_anniversary_stage_and_later_operational_recollection',
    source_ids: ['AKB15-S01', 'AKB15-S1209'], claim_ids: ['AKB15-C1199'],
    verification_status: 'anniversary_event_date_in_official_chronicle; set-list reprise and early ticketing conditions attributed to an official blog retrospective with original timestamp unknown',
    actual_attendance: 'The official chronology records Team A’s anniversary stage and handwritten letters for fans. The blog recalls a recreation of the original set list/time and early free-ticket distribution, but no final audience or member-by-member event roster is established here.',
    playability: 'research_only; the historical event date is known but the original retrospective post date and real-time player awareness are not',
    scope_note: 'Keep the 2006 anniversary event separate from the 2005 December 7 rehearsal and December 8 opening. The manager’s recalled free tickets and prices are not assigned to a precise 2005 show or to the player.',
  },
  {
    id: 'akb-2018-theater-13th-anniversary-retrospective', generation: null, member_ids: [], member_names_ja: ['峯岸みなみ'],
    event_date: '2018-12-08', known_since: '2018-12-08', kind: 'theater_anniversary_performance_and_public_historical_reflection',
    source_ids: ['AKB15-S1208'], claim_ids: ['AKB15-C1200'],
    verification_status: 'verified_same_day_contemporaneous_report_for_anniversary_performance_and_attributed_public_remark',
    actual_attendance: 'ORICON reports 109 members on stage across two parts, six hours and 57 songs. It attributes the quoted theater reflection to 峯岸みなみ. The article’s seven-spectator phrase is a retrospective shorthand for 2005, not an attendance ledger.',
    playability: 'research_only; historical public report and original player choices are not implemented in runtime',
    scope_note: 'One shared anniversary-and-memory topic; do not infer every member’s attendance, universal fan reaction, or a personal bond with 峯岸みなみ.',
  },
];

const minegishiTopic = {
  id: 'akb15-member-h217-minegishi-2018-theater-13th-anniversary-quote',
  generation: 1, cohort: '1期', member_id: 'akb-person:268d09987699', member_name_ja: '峯岸みなみ',
  event_date: '2018-12-08', known_since: '2018-12-08', kind: 'member_public_statement_at_theater_anniversary',
  topic_group: 'akb_2018_theater_13th_anniversary_shared_retrospective',
  related_event_ids: ['akb-2018-theater-13th-anniversary-retrospective'],
  source_ids: ['AKB15-S1208'], claim_ids: ['AKB15-C1200'],
  verification_status: 'Contemporaneous report attributes a public theater-reflection statement to the named member; shared anniversary topic only.',
  content_sensitivity: 'publicly_attributed_statement; do not infer private feelings beyond the reported words or any fan-member relationship',
  member_year_counted: true, research_target_tier: 'One shared group-memory topic; annual topic count is not a quota.',
  participation_role: 'ORICON quotes 峯岸みなみ during the 13th anniversary performance as saying that coming to the theater still makes her feel at ease.',
  playability: 'research_only; player exposure, attendance, memory and reaction are unknown',
  date_precision: 'Same-day ORICON report dated 2018-12-08 21:35 JST.',
  scope_note: 'This is one shared group topic supported by a directly attributed public statement, not a separate invented solo storyline or evidence about her private relationship with fans.',
};

const matrixRow = {
  id: 'H217', subject: '2005劇場開荒：公開排練與開幕分日、周年回顧和峯岸みなみ公開記憶', year_range: '2005–2018',
  claim_ids: ['AKB15-C1198', 'AKB15-C1199', 'AKB15-C1200'], claim_source: `${dataDir}/claims.json`,
  research_status: 'Directly reread the current official chronology to separate the December 7 public rehearsal from the December 8 grand opening, added an undated official first-anniversary retrospective for early access context, and connected a dated 2018 anniversary report and 峯岸みなみ’s attributed public remark. Retrospective access, first-show attendance denominator and player exposure remain separate unknowns.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2005-12-07 press/public rehearsal separate from the 2005-12-08 grand opening. Official chronology’s 72 includes related parties; the 7-general-audience phrasing is attributed retrospective reporting, not a ticket ledger. The 2006 anniversary blog is official but its original post timestamp and exact ticket-distribution date are unknown; its ¥1,000/¥500 recollection is not assigned to a specific show. A 2018 report can offer later discovery and a directly attributed 峯岸みなみ public remark, but no player must have attended, known the group in 2005, bought a ticket, or reacted the same way. Branches by age, residence, work/school/care time, money, local media and delayed discovery; preserve free, decline, skip, never-trigger and later-entry paths. All branches remain research-only; do not modify runtime, saves, replay or frozen v0.11.',
  evidence: [
    `${dataDir}/sources.json#AKB15-S06`, `${dataDir}/sources.json#AKB15-S1208`, `${dataDir}/sources.json#AKB15-S1209`,
    `${dataDir}/claims.json#AKB15-C1198`, `${dataDir}/claims.json#AKB15-C1199`, `${dataDir}/claims.json#AKB15-C1200`,
    `${dataDir}/events.json#akb-2005-theater-public-rehearsal`,
    `${dataDir}/events.json#akb-2006-theater-first-anniversary-reprise-retrospective`,
    `${dataDir}/events.json#akb-2018-theater-13th-anniversary-retrospective`,
    `${dataDir}/member-events.json#${minegishiTopic.id}`,
    'docs/research/akb-2005-theater-opening-anniversary-and-memory-h217.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds two sources, three claims, three group events and one shared, directly sourced member topic; it adds no unique member-year and remains research-only. Existing 2005 records are clarified, not duplicated.',
};

const oldOpening = event('akb-2005-theater-grand-opening-and-small-audience-retrospective');
addUnique(oldOpening, 'source_ids', 'AKB15-S06');
addUnique(oldOpening, 'claim_ids', 'AKB15-C1198');
oldOpening.verification_status = 'Official current chronology directly separates the December 7 public rehearsal from the December 8 grand opening and reports 72 total people including related parties. Later media report seven general spectators; this remains retrospective wording, not an original attendance ledger.';
oldOpening.actual_attendance = 'Official current chronology says 72 people attended the December 8 opening ceremony, including involved parties and fans. Later reports describe seven general visitors/spectators, including Real Sound’s 65 related parties plus seven general visitors. These retrospective counts are not a ticket ledger, and none establishes player attendance.';
oldOpening.scope_note += ' H217 directly verifies the official page text and keeps the previous 7/72 distinction; 2005-12-07 public rehearsal is a separate event.';

const simpleOpening = event('akb-theater-opening');
addUnique(simpleOpening, 'source_ids', 'AKB15-S06');
addUnique(simpleOpening, 'claim_ids', 'AKB15-C1198');
simpleOpening.scope_note += '; the official chronology separately lists a public rehearsal on 2005-12-07 and grand opening on 2005-12-08';

sources.push(...newSources);
claims.push(...newClaims);
events.push(...newEvents);
memberEvents.push(minegishiTopic);
history.rows.push(matrixRow);
history.date = '2026-10-29';
history.counts.rows = history.rows.length;
history.counts.checks = history.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
history.counts.fully_verified_contracts = history.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
 history.counts.partial_mechanism = history.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
history.counts.gap = history.rows.filter((row) => row.runtime_status === 'gap').length;
history.counts.reference_study_only = history.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson(`${dataDir}/member-events.json`, memberEvents);
writeJson('config/qa/history-interaction-matrix.json', history);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, members: memberEvents.length, matrixRows: history.rows.length, checks: history.counts.checks, gaps: history.counts.gap }, null, 2));

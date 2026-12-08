import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const chronologyRoot = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, row, label) => {
  const existing = rows.find((candidate) => candidate.id === row.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(label + ' ' + row.id + ' exists but differs; review before changing it');
    return false;
  }
  rows.push(row);
  return true;
};
const appendUnique = (array, values) => [...new Set([...(array ?? []), ...values])];

const sources = read(dataRoot + '/sources.json');
const claims = read(dataRoot + '/claims.json');
const events = read(dataRoot + '/events.json');
const memberEvents = read(dataRoot + '/member-events.json');
const coverage = read(chronologyRoot + '/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');

const batchSources = [
  {
    id: 'AKB15-S635',
    title: 'NaKaMaism：2008年AKB48夏祭りの日比谷野外大音楽堂觀演記錄與SKE48初披露',
    url: 'https://nakamaism.hatenablog.com/entry/2008/08/23/233000',
    published_at: '2008-08-23T23:30:00+09:00',
    publication_date_status: 'The attendee post displays August 23, 2008 at 23:30 JST, the same day as the event.',
    retrieved_at: '2026-10-27',
    source_level: 'C_contemporaneous_single_attendee_account_directly_accessed',
    observed_via: 'Directly opened the contemporaneous personal account. The writer records the August 23 AKB48 Summer Festival at Hibiya Yagai Ongakudo, their own transferred ticket and seat, rain, and the SKE48 introduction segment, including 「PARTYが始まるよ」 and the announcement that AKB48 4期研究生 中西優香 would move to SKE48. Ticket amount and weather are one attendee’s account, not official conditions or a population measure; the post is not a complete AKB48/SKE48 cast list.',
    content_sensitivity: 'One fan’s public event diary; attribute the ticket, weather and observations, do not generalize or reproduce the setlist wholesale',
    claims: ['AKB15-C626'],
  },
  {
    id: 'AKB15-S636',
    title: 'SKE48官方大矢真那回顧頁：2008年日比谷初披露與劇場公演出道',
    url: 'https://oyamasana.ske48.co.jp/history/',
    published_at: null,
    publication_date_status: 'Official member retrospective page; the original publication timestamp is not shown.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_member_retrospective_directly_accessed',
    observed_via: 'Directly opened the official SKE48 graduation special site. Oya Masana’s history lists her first introduction at the August 23 AKB48 Summer Festival in Hibiya, then her October 5 debut as one of 16 selected performers in the SKE48 Team S 1st Stage 「PARTYが始まるよ」. It supports Oya’s own dated history, not the full first-generation roster or every performer at either event.',
    content_sensitivity: 'Official individual public career timeline; do not infer a complete group roster or continuous interval',
    claims: ['AKB15-C626'],
  },
  {
    id: 'AKB15-S637',
    title: '東海ウォーカー：SKE48於SUNSHINE SAKAE舉行劇場初日的同期報道',
    url: 'https://www.walkerplus.com/article/938/',
    published_at: '2008-10-06',
    publication_date_status: 'The directly opened article is dated October 6, 2008 and reports on the previous day’s debut performance.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_local_event_report_directly_accessed',
    observed_via: 'Directly opened the next-day report. It says the SKE48 debut performance took place on October 5 at SUNSHINE STUDIO in SUNSHINE SAKAE, in Nagoya/Sakae, and reports that the stage finished. It describes rain and fans coming from across Japan, but gives no measured crowd count or full lineup. The article also reports a high-five event and a planned weekly weekend schedule; those are attributed reporting and a forward schedule, not player access or proof every later date occurred.',
    content_sensitivity: 'Contemporaneous local report; distinguish completed stage from reported access details and future schedule',
    claims: ['AKB15-C627', 'AKB15-C628'],
  },
  {
    id: 'AKB15-S638',
    title: '東海ウォーカー：SKE48デビューライブ後の秋元康・メンバーインタビュー',
    url: 'https://www.walkerplus.com/article/937/',
    published_at: '2008-10-06',
    publication_date_status: 'The directly opened article is dated October 6, 2008 and identifies the interviews as after the October 5 debut live.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_local_post_event_interview_directly_accessed',
    observed_via: 'Directly opened the post-event interview. It names 平田璃香子, 松井珠理奈 and 高田志織 and attributes comments to them about their first stage. The report says Matsui recalled that some people who could not enter the theater watched from an outdoor monitor; it does not state why they could not enter, the screen’s access rules, seat capacity, or the number of viewers. Akimoto Yasushi described the performance as using AKB48 songs and discussed future SKE48 originals and other regional projects as plans, not completed outcomes.',
    content_sensitivity: 'Named public interview and reported group plans; paraphrase, attribute statements, and do not infer private attitudes or future outcomes',
    claims: ['AKB15-C629', 'AKB15-C630'],
  },
];

const batchClaims = [
  {
    id: 'AKB15-C626',
    claim: 'SKE48は2008-08-23のAKB48夏祭り（日比谷野外大音楽堂）で初披露された。SKE48公式の大矢真那回顧は大矢自身の初披露日として記載し、同日付の一観眾觀演記錄はSKE48の紹介、「PARTYが始まるよ」披露及び中西優香の移籍発表を記録する。これは完全な一期生名簿、正式加入日期或每名團員的個人初亮相證明ではない。',
    source_ids: ['AKB15-S635', 'AKB15-S636'],
    event_date: '2008-08-23',
    known_since: '2008-08-23T23:30:00+09:00',
    date_precision: 'The public introduction and the attendee’s post are dated August 23; the official member retrospective does not show its publication date.',
    verification_status: 'official individual retrospective plus one same-day attendee record; public group introduction supported but full roster and exact contemporary announcement scope unknown',
    scope: '將東京AKB活動中的姊妹團首次介紹與後來名古屋劇場初日分開保存。不得把中西優香的移籍公告推成其他成員入團日期，亦不從單一觀演者的席位、票價或雨天體驗推定一般票務／交通。',
  },
  {
    id: 'AKB15-C627',
    claim: '東海ウォーカー於2008-10-06報道SKE48前一日已在名古屋・栄的SUNSHINE SAKAE內SUNSHINE STUDIO完成劇場初日公演；官方12周年公演檔案亦將Team S 1st Stage「PARTYが始まるよ」列為2008-10-05至2009-02-08。報道與回顧不提供完整初日cast或各地媒體接觸。',
    source_ids: ['AKB15-S383', 'AKB15-S384', 'AKB15-S637'],
    event_date: '2008-10-05',
    known_since: '2008-10-06',
    date_precision: 'The stage history gives exact start/end dates; the local report is dated the following day.',
    verification_status: 'completed debut performance reported contemporaneously and corroborated by official retrospective stage archive; complete first-night cast unknown',
    scope: 'The event belongs to SKE48, not an AKB48 numbered generation. Keep the later retrospective separate from what a player could know before October 6, 2008.',
  },
  {
    id: 'AKB15-C628',
    claim: '東海ウォーカー的同期報道描述初日遇上惡劣天氣、觀眾從各地到名古屋，並稱演出後有high-five活動，包括當日抽選未中的粉絲。這是該篇地方報道的描述，並非經審核的到場數、票務資格、所有人均可參加或全日本粉絲統計；每週末公演亦只記作當時的預定。',
    source_ids: ['AKB15-S637'],
    event_date: '2008-10-05',
    known_since: '2008-10-06',
    date_precision: 'The next-day article reports the event and these observations; no separate admission rule or attendance count is given.',
    verification_status: 'single contemporaneous local report with attributed qualitative observations; exact access, attendee totals, and subsequent scheduled performances unknown',
    scope: 'Rain may be a contextual encounter condition, but no transport disruption, ticket outcome, player entry, or universal high-five access is inferred.',
  },
  {
    id: 'AKB15-C629',
    claim: '東海ウォーカー於2008-10-06刊出劇場初日後訪問，點名平田璃香子、松井珠理奈及高田志織並轉述其公開回應；其中松井提到有未能進入劇場的人在戶外螢幕前觀看。報道沒有交代未能入場原因、螢幕規則或觀看人數，亦不代表所有成員或觀眾的共同感受。',
    source_ids: ['AKB15-S638'],
    event_date: '2008-10-05',
    known_since: '2008-10-06',
    date_precision: 'The performance occurred October 5; the named interview was published October 6.',
    verification_status: 'contemporaneous attributed post-event interview; only named interviewees and the reported outdoor-monitor observation are supported',
    scope: 'Use as a public story lead about distinct viewing positions; do not write invented dialogue, member affection, admission policy, or a complete debut lineup.',
  },
  {
    id: 'AKB15-C630',
    claim: '同一篇東海ウォーカー訪問記錄秋元康將初日演目描述為AKB48歌曲，並談到日後SKE48原創公演與其他地區企劃。這些是2008年公開訪問中的內容描述及未來構想，不能倒寫成當時已完成原創曲目或已成立其他地區團體。',
    source_ids: ['AKB15-S638'],
    event_date: '2008-10-05',
    known_since: '2008-10-06',
    date_precision: 'Interview published October 6; future items remain plans stated at that time.',
    verification_status: 'contemporaneous interview report; performance repertoire described and future plans attributed, no later outcome inferred',
    scope: 'The recognized AKB repertoire can be a path into SKE for an existing AKB fan; no automatic interest gain or guaranteed later group formation is implied.',
  },
];

const introductionId = 'ske48-first-public-introduction-at-akb48-summer-festival-2008-08-23';
const batchEvents = [
  {
    id: introductionId,
    generation: null,
    group_relation: 'SKE48 sister-group introduction within an AKB48 Tokyo live event; not an AKB cohort event',
    member_ids: [],
    member_names_ja: [],
    event_date: '2008-08-23',
    known_since: '2008-08-23T23:30:00+09:00',
    kind: 'ske48_public_introduction_at_akb48_summer_festival',
    source_ids: ['AKB15-S635', 'AKB15-S636'],
    claim_ids: ['AKB15-C626'],
    verification_status: 'official individual retrospective and same-day attendee record support the dated public introduction; no complete SKE48 introduction roster inferred',
    actual_attendance: 'The SKE48 introduction segment is documented; no player attendance or full event lineup is inferred.',
    playability: 'research_only; an AKB fan may notice a new regional group during the Tokyo event, hear about it later, or miss it; travel, ticket transfer and rain details remain one attendee’s account, not universal conditions.',
    related_event_ids: ['ske48-theater-debut-party-ga-hajimaru-2008-10-05'],
    scope_note: 'The August Tokyo reveal and the October Sakae theater launch are separate events. No exact roster, general ticket rule, migration date for anyone except the reported 中西優香 announcement, or automatic interest increase is implied.',
  },
];

for (const row of batchSources) addExact(sources, row, 'source');
for (const row of batchClaims) addExact(claims, row, 'claim');
for (const row of batchEvents) addExact(events, row, 'event');

const debut = events.find((row) => row.id === 'ske48-theater-debut-party-ga-hajimaru-2008-10-05');
if (!debut) throw new Error('Missing existing SKE48 Oct. 5 debut event');
debut.source_ids = appendUnique(debut.source_ids, ['AKB15-S636', 'AKB15-S637', 'AKB15-S638']);
debut.claim_ids = appendUnique(debut.claim_ids, ['AKB15-C627', 'AKB15-C628', 'AKB15-C629', 'AKB15-C630']);
debut.related_event_ids = appendUnique(debut.related_event_ids, [introductionId]);
debut.verification_status = 'official retrospective and next-day local reporting confirm the SKE48 debut stage; named interview and access observations remain attributed, with complete opening cast unknown';
debut.actual_attendance = 'The group performance is confirmed by a next-day local report and official stage history. The report describes an outdoor monitor, but player attendance, screen access, and a complete first-night roster are not established.';
debut.playability = 'research_only; a Nagoya-area character may encounter the local debut if time, transport and entry conditions allow, a person outside the theater may notice a monitor only if accessible, and others may learn through later regional reporting or remain with AKB/another interest; no branch is implemented or tested.';
debut.scope_note = 'SKE48 is a sister-group path, not an AKB48 numbered generation. The next-day Tokai Walker report covers rain, a reported high-five, named interviews and plans; these are attributed, not a crowd census, universal access rule, or completed future expansion. The August Tokyo introduction is a separate linked event. No complete first-night cast or 2008 regional media map is known.';

const jurina = memberEvents.find((row) => row.id === 'akb15-member-ske-jurina-stage-debut-2008-10-05');
if (!jurina) throw new Error('Missing existing Matsui Jurina SKE48 stage-debut member row');
jurina.known_since = '2008-10-06';
jurina.source_ids = appendUnique(jurina.source_ids, ['AKB15-S638']);
jurina.claim_ids = appendUnique(jurina.claim_ids, ['AKB15-C629']);
jurina.verification_status = 'official agency biography confirms Matsui Jurina’s October 5 stage debut; the October 6 local report names her in a post-event interview and records an attributed outdoor-monitor recollection; full first-night cast and screen access rules remain unknown';
jurina.playability = 'research_only; keep the interview as a source-attributed public recollection, not invented member dialogue, a guaranteed player sighting, or a claim of private recognition';
jurina.date_precision = 'Exact stage debut is dated October 5 in the 2020 official agency biography and official retrospective archive; the contemporary interview was published October 6.';
jurina.scope_note = 'A one-date SKE48 1期 activity slice, not an AKB48 generation event; exact accession day and continuous SKE48 interval remain unknown. Outdoor monitor access is mentioned in one media-reported recollection only.';

for (const sourceId of ['AKB15-S383', 'AKB15-S384']) {
  const source = sources.find((row) => row.id === sourceId);
  if (!source) throw new Error('Missing existing SKE stage-history source ' + sourceId);
  source.claims = appendUnique(source.claims, ['AKB15-C627']);
}

const coverageMember = coverage.members.find((row) => row.id === jurina.member_id);
const coverageYear = coverage.member_years.find((row) => row.id === jurina.member_id + '@2008');
if (!coverageMember || !coverageYear) throw new Error('Missing canonical Matsui Jurina identity or 2008 member-year row');
coverageMember.source_ids = appendUnique(coverageMember.source_ids, ['AKB15-S638']);
const coverageCandidate = coverageMember.member_event_candidates.find((row) => row.id === jurina.id);
if (!coverageCandidate) throw new Error('Missing Matsui Jurina coverage candidate for the existing shared topic');
coverageCandidate.source_ids = appendUnique(coverageCandidate.source_ids, ['AKB15-S638']);
coverageCandidate.verification_status = jurina.verification_status;
coverageYear.interval_source_ids = appendUnique(coverageYear.interval_source_ids, ['AKB15-S638']);

const h48 = matrix.rows.find((row) => row.id === 'H48');
if (!h48) throw new Error('Missing H48 SKE48 regional path research contract');
h48.claim_ids = appendUnique(h48.claim_ids, batchClaims.map((row) => row.id));
h48.evidence = appendUnique(h48.evidence, [
  ...batchSources.map((row) => dataRoot + '/sources.json#' + row.id),
  dataRoot + '/events.json#' + introductionId,
  dataRoot + '/member-events.json#' + jurina.id,
  'docs/research/akb-2008-ske-public-introduction-and-theater-debut-h114.md',
]);
h48.research_status = 'Official SKE48 profile and anniversary archive plus contemporary attendee and Tokai Walker reporting connect the August 23 Tokyo public introduction to the completed October 5 Sakae theater debut. A next-day interview names three members and reports Matsui Jurina’s outdoor-monitor recollection; exact access rules, full debut cast, and 2008 regional media reach remain unknown. The October 2018 anniversary stays a separate later-knowledge path.';
h48.acceptance_contract = 'Keep the August 23 AKB48 Summer Festival introduction, October 5 SKE48 debut, October 6 local report/interview, and October 2018 anniversary as separate knowledge states. SKE48 remains a sister-group affiliation path in the shared canonical identity model, never an AKB48 numbered cohort. A same-day attendee account and regional press can inspire separate Tokyo/Nagoya/local-monitor/late-news routes, while preserving unknown roster, ticket and screen rules, weather impact, media reach and player presence. Plans for original SKE48 work and other regions are not completed outcomes. The work is research-only; no runtime, save/replay, or browser claim.';
h48.note = 'H114 adds a dated Tokyo introduction event and contemporaneous local evidence to the existing SKE48 launch path; it enriches Matsui Jurina’s already-counted 2008 stage topic without creating a second member-year topic. Full first-night roster and public-access rules remain unknown; all routes are research-only.';

const matrixRow = {
  id: 'H114',
  subject: '2008年SKE48東京初披露、名古屋劇場初日與場外觀看報道',
  year_range: '2008',
  claim_ids: batchClaims.map((row) => row.id),
  claim_source: dataRoot + '/claims.json',
  research_status: 'A same-day attendee record and an official SKE48 member timeline support the August 23 public introduction at AKB48’s Hibiya summer event. A directly accessed next-day Tokai Walker report confirms the October 5 SKE48 stage at SUNSHINE SAKAE and describes weather, high-five access and a planned weekly schedule; a separate next-day interview names three members and reports an outdoor-monitor observation. Exact admission rules, complete cast, attendee counts, player visibility and regional news reach remain unknown. The existing October 5 group event and Matsui Jurina topic are enriched rather than duplicated.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep August 23 public introduction, October 5 completed local stage, October 6 reports, and any later archived viewing in distinct dates. Use the stage’s reported AKB repertoire as a possible bridge for an already-interested fan, not as an automatic fan-growth effect. Preserve local/remote/work/family access differences as unimplemented story conditions; do not infer ticket rules from one fan’s transfer, assume outdoor-screen access, copy private dialogue, promote future proposals as fact, invent a full lineup, or turn weather into an unsupported transport outcome. No-contact, later discovery, opt-out and continuing other interests remain valid. Research-only; no runtime or save/replay validation.',
  evidence: [
    ...batchSources.map((row) => dataRoot + '/sources.json#' + row.id),
    ...batchClaims.map((row) => dataRoot + '/claims.json#' + row.id),
    dataRoot + '/events.json#' + introductionId,
    dataRoot + '/events.json#ske48-theater-debut-party-ga-hajimaru-2008-10-05',
    dataRoot + '/member-events.json#' + jurina.id,
    'docs/research/akb-2008-ske-public-introduction-and-theater-debut-h114.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds four source records, five claims and one new SKE48 group event; enriches one existing group event and one existing Matsui Jurina member-year topic; adds no member-event row or member-year. SKE48 remains separate from AKB48 numbered cohorts. All player routes remain research-only.',
};
addExact(matrix.rows, matrixRow, 'history matrix row');
matrix.date = '2026-10-27';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;

const reportPath = resolve(root, 'docs/research/akb-2008-ske-public-introduction-and-theater-debut-h114.md');
const report = `# 2008年SKE48：AKB48夏祭り初披露、栄の劇場初日與場外觀看\n\n更新：2026-10-27。狀態：已直接查看同期個人記錄、地方媒體及官方回顧；新事件資料research-only，未接runtime、未做browser分支或存檔replay。\n\n## 查證時間線\n\n| 日期 | 可核內容 | 知識日期與界線 |\n|---|---|---|\n| 2008-08-23 | AKB48夏祭り在日比谷野外大音楽堂的演出中介紹SKE48。SKE48官方大矢真那回顧列出她本人當天首次披露；一名當日觀眾記錄SKE48介紹、「PARTYが始まるよ」及中西優香移籍消息。 | 觀演者於當晚23:30刊文；官方人物回顧發表時間不明。沒有完整演出者名單或完整SKE48第一期名冊。觀演者的座位、轉讓票價與雨天體驗只代表其個人。 |\n| 2008-10-05 | 東海ウォーカー翌日報道SKE48在名古屋・栄SUNSHINE SAKAE內的SUNSHINE STUDIO完成劇場初日；官方回顧列「PARTYが始まるよ」為Team S 1st Stage，2008-10-05至2009-02-08。 | 同期媒體發表日為10月6日；官方頁為後見資料。初日完整cast、抽選規則與座位數未由本批來源確認。 |\n| 2008-10-05／06 | 東海ウォーカー同時刊出初日後訪問，點名平田璃香子、松井珠理奈、高田志織；文章轉述松井提到有些未能入場的人在戶外螢幕觀看。 | 這是有日期的媒體轉述，不是完整逐字稿、正式入場政策或實際螢幕觀眾數。未能進場原因與戶外觀看資格未知。 |\n| 同篇訪問 | 記者轉述初日演目使用AKB48歌曲，秋元康談及將來SKE48原創作品及其他地域企劃。 | 屬當時公開訪問中的作品描述與未來構想；不得把構想寫成已完成的其他地區團體或後續結果。 |\n\n## 可寫成遊戲遭遇的因果線（未實作）\n\n- **東京先看到新團體**：已看AKB48夏祭り的玩家可能注意到SKE48亮相；只去看AKB、當日沒留意、沒入坑或後來才讀到舊報道都成立。中西優香移籍可作AKB研究生變動的公共消息，但本稿不把移籍公告延伸成所有成員的加入日期。\n- **名古屋初日與天氣**：住在栄附近的學生、輪班者或上班族，可以考慮當天行程；雨天只作同期報道的情境，不假設交通受阻。遠方玩家可能看不到或選擇不追。\n- **劇場外的螢幕**：一篇訪問轉述有觀眾無法進入劇場、在戶外螢幕前觀看。遊戲只有在所在地和當時接觸條件容許時，才可讓角色考慮這條路；不可推定螢幕對所有人開放、免費或一定看得到。角色也可以離開、看翌日報道或不在意。\n- **先認識AKB歌曲，再考慮SKE**：首演以AKB48歌曲組成，可能令既有AKB飯容易辨認作品；這只是接觸線索，不自動增加粉絲度或推し忠誠。訪問中的原創曲與其他地域提案仍是當時計畫，玩家可等後續消息或略過。\n- **世代與個人記憶**：2008年尚未入坑者、名古屋居民、東京演唱會觀眾、海外玩家及多年後看回顧的人，各自可能只接觸整段故事的一小部分。所有人物言論均以媒體轉述及公開訪問標示，不捏造私下對話、個人好感或成員對玩家的認知。\n\n## 矩陣處理與限制\n\nH114新增4個來源、5條claim及1個SKE48群體事件，並補強既有10月5日劇場事件。松井珠理奈的2008成員題材仍只計既有劇場出道topic；本批新增1條來源支持，不增加成員事件列或人年。其他公開訪問姓名保留在群體訪問claim，不為建立全體名單而新增未核身份列。SKE48維持姊妹團路徑，不進AKB數字期別。\n\n未核：初日完整出演名單、抽選規則、容量與中選率、戶外螢幕開放條件、各地媒體覆蓋、雨天實際交通影響、其後每週預定公演是否全數完成。全部遭遇為research-only，沒有runtime／存檔／replay／browser驗收。\n\n## 來源\n\n- [NaKaMaism：2008-08-23夏祭り觀演記錄](https://nakamaism.hatenablog.com/entry/2008/08/23/233000)\n- [SKE48官方：大矢真那九年履歷](https://oyamasana.ske48.co.jp/history/)\n- [東海ウォーカー：SKE48劇場初日報道](https://www.walkerplus.com/article/938/)\n- [東海ウォーカー：初日後秋元康與成員訪問](https://www.walkerplus.com/article/937/)\n- [SKE48官方12周年Stage年表](https://12th.ske48.co.jp/timetable/)\n- [ゼスト官方松井珠理奈履歷](https://www.zest-corp.com/wp/wp-content/uploads/2020/02/578591020f8f114da87ebc462a79e67e.pdf)\n`;
try {
  const existing = readFileSync(reportPath, 'utf8');
  if (existing !== report) throw new Error('H114 report exists but differs; review before replacing');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  writeFileSync(reportPath, report, 'utf8');
}

write(dataRoot + '/sources.json', sources);
write(dataRoot + '/claims.json', claims);
write(dataRoot + '/events.json', events);
write(dataRoot + '/member-events.json', memberEvents);
write(chronologyRoot + '/member-year-coverage.json', coverage);
write('config/qa/history-interaction-matrix.json', matrix);

console.log(JSON.stringify({
  batch: 'H114',
  sources_added: batchSources.length,
  claims_added: batchClaims.length,
  group_events_added: batchEvents.length,
  existing_group_events_enriched: 1,
  existing_member_event_rows_enriched: 1,
  new_member_event_rows: 0,
  new_member_years: 0,
  matrix: matrix.counts,
}));

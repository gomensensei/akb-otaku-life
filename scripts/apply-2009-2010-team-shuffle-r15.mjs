import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const unique = (rows) => [...new Map(rows.map((row) => [JSON.stringify(row), row])).values()];

const sources = [
  {
    id: 'AKB15-S390',
    title: 'AKB48官方年表：2009年新内閣公布與2010年三隊新公演',
    url: 'https://www.akb48.co.jp/about/chronicle/index.php?year=2010',
    published_at: null,
    publication_date_status: 'Current official retrospective chronology; original page publication date unknown.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_chronology',
    observed_via: 'Read the official 2010 chronology page, including its 2009 section. It lists the AKB48 New Naikaku announcement and AKB104 Selected Member Sokaku Matsuri at NIPPON BUDOKAN on 2009-08-23, Team K 6th「RESET」first day on 2010-03-12, and Team B 5th「シアターの女神」first day on 2010-05-21. This later chronology is an event-date source, not evidence of who attended or what each fan knew.',
    content_sensitivity: 'public_group_event_history',
    claims: ['AKB15-C377', 'AKB15-C378'],
  },
  {
    id: 'AKB15-S391',
    title: 'AKB48 Official Blog：組閣祭りを終えて',
    url: 'https://ameblo.jp/akihabara48/entry-10327259832.html',
    published_at: '2009-08-23T15:52:05+09:00',
    publication_date_status: 'Official blog page gives 2009-08-23 15:52:05 JST. Several Budokan performances took place around this date; the post timestamp does not identify which performance slot its wording follows.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_staff_perspective_same_day',
    observed_via: 'Read the official staff blog. It describes a few unnamed members as shocked or unsettled after the new-team announcement and gives the producer/staff perspective on why the reorganization was made. It names no affected members and is not a survey of all members or fans; its clock time is not mapped to a specific Budokan show slot.',
    content_sensitivity: 'public_staff_account; unnamed reactions only; do not infer private reactions for named members',
    claims: ['AKB15-C377'],
  },
  {
    id: 'AKB15-S392',
    title: 'AKB48官方：Team K 6th Stage「RESET」公演期間與收錄名單',
    url: 'https://www.akb48.co.jp/studio_recordings_collection/sp/k6/index.php',
    published_at: null,
    publication_date_status: 'Living official archive; it lists the stage period and 2013 recording-release details, not its original page publication date.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_stage_archive_period_and_recording_cast',
    observed_via: 'Opened the official stage archive. It lists the Team K 6th「RESET」period from 2010-03-12 and a recording cast. Recording-cast names are not treated as the exact first-night cast or continuous team membership proof.',
    content_sensitivity: 'public_performance_metadata',
    claims: ['AKB15-C378'],
  },
  {
    id: 'AKB15-S393',
    title: 'AKB48官方：Team B 5th Stage「シアターの女神」公演期間與收錄名單',
    url: 'https://www.akb48.co.jp/studio_recordings_collection/b5/index.php',
    published_at: null,
    publication_date_status: 'Living official archive; stage period and recording-release metadata are listed, but original page publication date is unknown.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_stage_archive_period_and_recording_cast',
    observed_via: 'The official archive lists Team B 5th Stage「シアターの女神」from 2010-05-21 and recording members. The archive cast is not used as a first-night lineup.',
    content_sensitivity: 'public_performance_metadata',
    claims: ['AKB15-C378'],
  },
  {
    id: 'AKB15-S394',
    title: 'AKB48官方：Team A 6th Stage「目撃者」公演期間與收錄名單',
    url: 'https://www.akb48.co.jp/studio_recordings_collection/sp/a6/index.php',
    published_at: null,
    publication_date_status: 'Living official archive; it states stage period and recording cast, but no original publication date.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_stage_archive_period_and_recording_cast',
    observed_via: 'The official archive lists Team A 6th Stage「目撃者」from 2010-07-27 and 19 recording members (16 Team A plus three 前座ガールズ). This corroborates the stage and catalog roster only; exact first-night attendance is checked separately against the date-stamped observer report.',
    content_sensitivity: 'public_performance_metadata',
    claims: ['AKB15-C379'],
  },
  {
    id: 'AKB15-S395',
    title: '日刊スポーツ：新Team A「目撃者」公演初日與兩度延期',
    url: 'https://www.nikkansports.com/entertainment/news/f-et-tp0-20100728-658884.html',
    published_at: '2010-07-28T10:30:00+09:00',
    publication_date_status: 'Contemporaneous report timestamp is displayed on the article.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_news_report',
    observed_via: 'The report says new Team A opened「目撃者」at AKB48 Theater on 2010-07-27, after two postponements which it attributes to members’ busy schedules. It describes the new stage’s dance direction and attributes brief public comments to 篠田麻里子 and 前田敦子. It does not establish all fans’ reactions or the unreported original planned dates.',
    content_sensitivity: 'public_performance_and_attributed_public_comments; paraphrase only',
    claims: ['AKB15-C379'],
  },
  {
    id: 'AKB15-S396',
    title: 'AKB48＠メモリスト：Team A 6th「目撃者」初日トピックス與setlist',
    url: 'https://akb48.blog.fc2.com/blog-entry-3566.html',
    published_at: '2010-07-27T22:39:00+09:00',
    publication_date_status: 'Contemporaneous observer report displays 2010-07-27 22:39 JST; not an official cast sheet.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_firsthand_fan_performance_report',
    observed_via: 'The report names 16 Team A performers and three 前座ガールズ; notes 岩佐美咲・大家志津香・前田亜美’s first stage after promotion, 874 days between 大家志津香’s reported 2008-03-07 trainee stage debut and this promoted-Team-A stage, 仲谷明香 playing keyboard, 高橋みなみ’s first solo stage number, and an on-stage preview of the「ヘビーローテーション」music clip. The author’s observations and the scheduled 23:00 on-demand note are not treated as universal reactions or proof that the stream actually became available at that time.',
    content_sensitivity: 'public_performance_report; observer opinions attributed and not generalized',
    claims: ['AKB15-C379'],
  },
  {
    id: 'AKB15-S397',
    title: 'AKB48官方：2010年大阪なんばHatch「目撃者」公演與研究生代演',
    url: 'https://www.akb48.co.jp/news/detailpage/6350',
    published_at: '2010-08-19',
    publication_date_status: 'Official news page dated 2010-08-19; page text concerns that day’s Osaka performance.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_tour_report',
    observed_via: 'The official report says Team A performed「目撃者」at なんばHatch in Osaka; for the first performance that day, 篠田麻里子 was absent and research student 横山由依 appeared. It is one dated substitute appearance, not proof of a permanent team transfer, a full tour policy, or the player’s attendance.',
    content_sensitivity: 'public_performance_and_substitute_metadata',
    claims: ['AKB15-C380'],
  },
  {
    id: 'AKB15-S398',
    title: 'AKB48官方：Team A 6th「目撃者」setlist CD公告',
    url: 'https://www.akb48.co.jp/news/detailpage/5362',
    published_at: '2010-09-17',
    publication_date_status: 'Official notice dated 2010-09-17; page says the stage had been performed since 2010-07-27.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_stage_release_notice',
    observed_via: 'The official notice for the Team A 6th「目撃者」setlist CD explicitly says the theater stage had been running since 2010-07-27. This independently supports the opening date, but the notice is about the later CD release and does not provide first-day member attendance.',
    content_sensitivity: 'public_performance_and_release_metadata',
    claims: ['AKB15-C379'],
  },
];

const claims = [
  {
    id: 'AKB15-C377',
    claim: 'AKB48官方年表列出2009-08-23於日本武道館舉行「AKB104選抜メンバー組閣祭り」及新內閣公布。官方staff blog同日記述有數名未具名成員在公告後受到衝擊或不安，並呈現管理方對重組的解釋；文章沒有指出哪幾位成員，也不是全體成員或粉絲反應調查。',
    source_ids: ['AKB15-S390', 'AKB15-S391'],
    event_date: '2009-08-23',
    known_since: '2009-08-23',
    date_precision: 'official chronology supplies event date and venue; same-day blog timestamp is 15:52:05 JST but cannot be mapped reliably to one of the event slots',
    verification_status: 'official_retrospective_chronology_crosschecked_with_same_day_official_staff_perspective; named individual reactions unavailable',
    scope: 'The event is historically fixed, but the blog’s unnamed member reactions must not be assigned to real members. Do not assume every player heard the announcement, welcomed or opposed the changes, or attended the Budokan event.',
  },
  {
    id: 'AKB15-C378',
    claim: 'AKB48官方年表與官方公演檔案列Team K 6th Stage「RESET」自2010-03-12開始、Team B 5th Stage「シアターの女神」自2010-05-21開始，顯示2009年宣布的編成並非同日全部以新公演落地。官方檔案所列錄音cast不能代替首日出演名單。',
    source_ids: ['AKB15-S390', 'AKB15-S392', 'AKB15-S393'],
    event_date: '2010-03-12/2010-05-21',
    known_since: null,
    date_precision: 'official retrospective chronology and official stage-period archives; original archive publication dates unknown',
    verification_status: 'official_group_timeline_crosschecked_with_stage_period_archives; cast membership not inferred from recording credits',
    scope: 'Use separate K and B opening dates. Do not infer all transfers became effective on the announcement date or that archive recording members appeared at every show.',
  },
  {
    id: 'AKB15-C379',
    claim: 'Team A 6th Stage「目撃者」於2010-07-27在AKB48劇場開演；日刊體育翌日報道指新Team A經兩次延期後開始，並把延期歸因於成員繁忙。同期觀演者記錄16位Team A舞台出演者及三位前座女孩，並記下三位成員升格後首次正式Team A舞台、大き志津香延遲874日才站上升格隊伍舞台、仲谷明香彈鍵盤、高橋みなみ首次個人舞台曲，以及現場播放《ヘビーローテーション》MV。這些逐人觀演細節屬一位同期作者的紀錄；公告、舞台出席、演出者個人情緒和玩家到場必須分開。',
    source_ids: ['AKB15-S394', 'AKB15-S395', 'AKB15-S396', 'AKB15-S398'],
    event_date: '2010-07-27',
    known_since: '2010-07-27',
    date_precision: 'official archive and September official notice confirm stage period; Nikkan report published 2010-07-28 10:30 JST; observer report published 2010-07-27 22:39 JST',
    verification_status: 'official_stage_date_crosschecked_with_contemporaneous_press_and_named_observer_report; complete continuous member intervals not inferred',
    scope: 'Use observer details only as source-attributed event records. The report’s audience evaluation is one person’s opinion. Do not assert a universal fan response, exact first-day ticket price or lottery odds, or actual on-demand availability based on a scheduled-time note.',
  },
  {
    id: 'AKB15-C380',
    claim: 'AKB48官方2010-08-19大阪なんばHatch演出報告記載，當日第一場因篠田麻里子缺席而由研究生横山由依代演。這是一次有日期與地點的公開舞台切片，不代表永久隊伍調動或其他場次安排。',
    source_ids: ['AKB15-S397'],
    event_date: '2010-08-19',
    known_since: '2010-08-19',
    date_precision: 'official report and performance date are both 2010-08-19',
    verification_status: 'official_named_public_substitute_performance_on_one_date_only',
    scope: 'The report records one show and the official author’s positive description of Yokoyama’s performance. It does not verify the player’s attendance, an ongoing appointment, or all audience opinion.',
  },
];

const stagedPath = `${chronology}/staged-members.json`;
const discoveriesPath = `${milestones}/member-discoveries.json`;
const staged = read(stagedPath);
const discoveries = read(discoveriesPath);
const allPeople = [...staged, ...discoveries];
const byName = new Map(allPeople.map((person) => [person.name_ja, person]));
const tiers = read(`${milestones}/member-priority-tiers.json`).historical_kami8.member_names_ja;
const openingNames = [
  '岩佐美咲', '多田愛佳', '大家志津香', '片山陽加', '倉持明日香', '小嶋陽菜', '指原莉乃', '篠田麻里子',
  '高城亜樹', '高橋みなみ', '仲川遥香', '中田ちさと', '仲谷明香', '前田敦子', '前田亜美', '松原夏海',
  '島田晴香', '竹内美宥',
];
const specs = [
  ...openingNames.map((name) => ({ name, event_date: '2010-07-27', topic_group: 'team_a6_mokugekisha_opening_night_2010', event_id: 'akb-2010-team-a6-mokugekisha-first-night', source_ids: ['AKB15-S394', 'AKB15-S396', 'AKB15-S398'], claim_id: 'AKB15-C379', detail: 'Named in one contemporaneous first-night report. For 島田晴香 and 竹内美宥, the source places them in the pre-show act, not the Team A main cast.' })),
  { name: '横山由依', event_date: '2010-08-19', topic_group: 'team_a_namba_hatch_yokoyama_substitute_2010-08-19', event_id: 'akb-2010-team-a-namba-hatch-substitute-yokoyama', source_ids: ['AKB15-S397'], claim_id: 'AKB15-C380', detail: 'AKB48 official report names her as a research student appearing in place of absent 篠田麻里子 at the first Osaka show on this date only.' },
];

function addPresence(person, spec) {
  const date = spec.event_date;
  const presence = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: date,
    interval_type: 'date-specific public stage presence supported by a contemporaneous named report; this slice does not establish formal accession, full roster interval, or presence at another performance',
    source_ids: spec.source_ids,
    verification_status: 'verified_named_event_presence_on_one_date_only; no continuous membership interval inferred',
  };
  const intervals = person.membership_intervals_verified ?? [];
  const sameDay = intervals.filter((row) => row.activity_presence_at === date);
  const merged = {
    ...presence,
    source_ids: [...new Set([...spec.source_ids, ...sameDay.flatMap((row) => row.source_ids ?? [])])],
  };
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), ...spec.source_ids])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), Number(date.slice(0, 4))])].sort((a, b) => a - b),
    membership_intervals_verified: [...intervals.filter((row) => row.activity_presence_at !== date), merged],
    verification_status: `${String(person.verification_status ?? 'staged_identity_requires_interval_review').replaceAll(`; verified named event presence on ${date} only; no continuous membership interval inferred`, '')}; verified named event presence on ${date} only; no continuous membership interval inferred`,
  };
}

const candidates = specs.map((spec) => {
  const person = byName.get(spec.name);
  if (!person) throw new Error(`Unresolved canonical identity for ${spec.name}; do not silently create a duplicate.`);
  const generation = Number(String(person.cohort).match(/^(\d+(?:\.\d+)?)期$/)?.[1]);
  if (!Number.isFinite(generation)) throw new Error(`Unresolved cohort for ${spec.name}: ${person.cohort}`);
  const tier = tiers.includes(spec.name) ? 'historical_kami8_8_topics' : (generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics');
  return {
    id: `akb15-member-team-shuffle-${spec.event_date}-${person.id.split(':')[1]}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: spec.name,
    event_date: spec.event_date,
    announcement_date: spec.event_id.includes('first-night') ? '2009-08-23' : null,
    known_since: spec.event_date,
    kind: spec.event_id.includes('first-night') ? 'contemporaneous_team_a6_opening_stage_participation' : 'officially_reported_one_show_substitute_appearance',
    topic_group: spec.topic_group,
    related_event_id: spec.event_id,
    related_event_ids: [spec.event_id],
    source_ids: spec.source_ids,
    claim_ids: [spec.claim_id],
    verification_status: 'source_named_public_performance_presence_on_one_date; no full membership interval or personal reaction inferred',
    content_sensitivity: 'public_performance_metadata; contemporary observer opinion not generalized',
    member_year_counted: true,
    research_target_tier: tier,
    playability: 'research_only; player attendance, ticket access, media availability, work leave, and personal reactions are not implemented',
    date_precision: 'exact performance date; one event-presence slice only',
    scope_note: `${spec.detail} This is one source-supported topic for the ${spec.event_date.slice(0, 4)} member-year; it does not imply the player attended or that the member personally reacted to the player.`,
  };
});

for (const spec of specs) {
  const person = byName.get(spec.name);
  const changed = addPresence(person, spec);
  const idx = staged.findIndex((row) => row.id === person.id);
  if (idx >= 0) staged[idx] = changed;
  else {
    const discoveryIdx = discoveries.findIndex((row) => row.id === person.id);
    if (discoveryIdx < 0) throw new Error(`Canonical identity row disappeared for ${spec.name}`);
    discoveries[discoveryIdx] = changed;
  }
}

const events = [
  {
    id: 'akb-2009-team-shuffle-announcement', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2009-08-23', known_since: '2009-08-23', kind: 'team_shuffle_announcement',
    source_ids: ['AKB15-S390', 'AKB15-S391'], claim_ids: ['AKB15-C377'],
    verification_status: 'official retrospective event date plus same-day official staff account; unnamed reactions remain unattributed',
    actual_attendance: 'not_assumed', playability: 'research_only; no announcement-access channel or player attendance implemented',
    scope_note: 'A real organizational announcement at 日本武道館; the contemporaneous staff blog describes only unnamed members’ reactions. The player may receive the news then, later, or not at all. No named member is assigned a private emotion.',
  },
  {
    id: 'akb-2010-team-k6-reset-first-day', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-03-12', known_since: null, kind: 'team_k_new_stage_first_day',
    source_ids: ['AKB15-S390', 'AKB15-S392'], claim_ids: ['AKB15-C378'],
    verification_status: 'official chronology and stage archive agree on the opening date; first-night cast not asserted',
    actual_attendance: 'not_assumed', playability: 'research_only; attendance and ticket rules not implemented',
    scope_note: 'Team K 6th Stage「RESET」begins. The official catalog lists a recording cast, which is not treated as the exact opening-night lineup.',
  },
  {
    id: 'akb-2010-team-b5-theater-no-megami-first-day', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2010-05-21', known_since: null, kind: 'team_b_new_stage_first_day',
    source_ids: ['AKB15-S390', 'AKB15-S393'], claim_ids: ['AKB15-C378'],
    verification_status: 'official chronology and stage archive agree on the opening date; first-night cast not asserted',
    actual_attendance: 'not_assumed', playability: 'research_only; attendance and ticket rules not implemented',
    scope_note: 'Team B 5th Stage「シアターの女神」begins. The official catalog lists a recording cast, which is not treated as the exact opening-night lineup.',
  },
  {
    id: 'akb-2010-team-a6-mokugekisha-first-night', generation: null,
    member_ids: candidates.filter((row) => row.related_event_id === 'akb-2010-team-a6-mokugekisha-first-night').map((row) => row.member_id),
    member_names_ja: openingNames,
    unresolved_named_roster_member_names_ja: ['森 杏奈'],
    event_date: '2010-07-27', known_since: '2010-07-27', kind: 'team_a_new_stage_first_day_and_named_observer_record',
    source_ids: ['AKB15-S394', 'AKB15-S395', 'AKB15-S396', 'AKB15-S398'], claim_ids: ['AKB15-C379'],
    verification_status: 'official stage start crosschecked by contemporary press and observer; 18 canonical identities linked, one source-named pre-show identity remains unresolved in the shared roster',
    actual_attendance: 'An observer names 16 Team A stage performers and three pre-show performers; no player attendance inferred.',
    playability: 'research_only; the player may learn through a locally available report, an accessible recording, a later account, or not at all',
    scope_note: '「目撃者」opened after delays reported by Nikkan Sports. The observer report records member-specific stage details and one scheduled stream time; stream availability and the author’s audience evaluations remain source-attributed. 森 杏奈 is retained as a source spelling in the unresolved-name field and is not silently assigned a canonical identity or cohort.',
  },
  {
    id: 'akb-2010-team-a-namba-hatch-substitute-yokoyama', generation: null,
    member_ids: [byName.get('横山由依').id], member_names_ja: ['横山由依'],
    event_date: '2010-08-19', known_since: '2010-08-19', kind: 'team_a_osaka_tour_one_show_substitute',
    source_ids: ['AKB15-S397'], claim_ids: ['AKB15-C380'],
    verification_status: 'official report confirms one named substitute appearance only', actual_attendance: 'not_assumed',
    playability: 'research_only; player location, travel, ticket availability and attendance not implemented',
    scope_note: 'At なんばHatch, Osaka, the official report says research student 横山由依 appeared in the first performance because 篠田麻里子 was absent. This is one substitute appearance, not a transfer or permanent replacement.',
  },
];

write(`${milestones}/sources.json`, upsert(read(`${milestones}/sources.json`), sources));
write(`${milestones}/claims.json`, upsert(read(`${milestones}/claims.json`), claims));
write(`${milestones}/events.json`, upsert(read(`${milestones}/events.json`), events));
write(`${milestones}/member-events.json`, upsert(read(`${milestones}/member-events.json`), candidates));
write(stagedPath, staged);
write(discoveriesPath, discoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H50',
  subject: '2009組閣公布、三隊新公演分期開始、Team A首日與大阪代演',
  year_range: '2009–2010',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Official dated chronology and stage catalogs confirm announcement/opening dates; contemporary press and an observer report give attributed Team A details; one official Osaka report confirms 横山由依 substituted for one show. Full access conditions and complete active intervals remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留2009-08-23公布與2010年K（03-12）、B（05-21）、A（07-27）分期展開的時間差；官方錄音cast不代替首日名單。Team A首日16位台上成員及三位前座女孩只按同期觀演者原文記錄，逐人加精確活動日切片；18個已解析canonical ID沿共用數字期別／特殊期／選秀／Team8身份，不複製人物。森 杏奈依官方錄音檔與觀演者來源保留為待解析名稱，不猜cohort、不漏記。官方staff blog中未具名成員的震驚不可分配至實名角色。另記2010-08-19大阪なんばHatch一場由研究生横山由依代演，不能推成正式調動。玩法上讓不同地域、當年入坑時點、家庭／上學／輪班／交通、休假與可用媒體影響玩家何時知道、能否到場、是否等待或略過；門票抽選率、上網實際可看及成員私下反應未核，不可捏造。所有資料research-only，runtime/browser/舊存檔replay仍未驗。',
  evidence: [
    `${milestones}/sources.json`, `${milestones}/claims.json`, `${milestones}/events.json`, `${milestones}/member-events.json`,
    `${chronology}/staged-members.json`, `${milestones}/member-discoveries.json`,
    'docs/research/akb-2009-2010-team-shuffle-rollout.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Do not treat an official recording roster as each show lineup, an observer report as consensus, or an announcement as an immediate effective date for every team action.',
};
const existing = matrix.rows.findIndex((row) => row.id === 'H50');
if (existing < 0) matrix.rows.push(acceptance); else matrix.rows[existing] = acceptance;
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'reference_study_only' || row.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ source_ids: sources.map((row) => row.id), claim_ids: claims.map((row) => row.id), group_events: events.map((row) => row.id), member_candidates: candidates.length, unresolved_names: ['森 杏奈'], acceptance: acceptance.id }, null, 2));

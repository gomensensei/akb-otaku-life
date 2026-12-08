import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: base + 'sources.json',
  claims: base + 'claims.json',
  events: base + 'events.json',
  members: base + 'member-events.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  coverage: chronology + 'member-year-coverage.json',
  register: chronology + 'member-roster-register.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = [
  'PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md',
  'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md',
];
const text = (path) => readFileSync(resolve(root, path), 'utf8');
const read = (path) => JSON.parse(text(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const need = (ok, message) => { if (!ok) throw new Error(message); };

const backup = resolve(root, 'output/r15/backups/H401-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(files), ...docs]) {
  const src = resolve(root, path), dst = resolve(backup, path.replaceAll('/', '__'));
  need(existsSync(src), 'Missing H401 input: ' + path);
  if (!existsSync(dst)) copyFileSync(src, dst);
}

const sources = read(files.sources), claims = read(files.claims), events = read(files.events);
const memberEvents = read(files.members), summary = read(files.summary), matrix = read(files.matrix);
const coverage = read(files.coverage), roster = read(files.register);
let validator = text(files.validator);
need(summary.latest_research_batch === 'H400'
  && sources.length === 1567 && claims.length === 1603 && events.length === 1177
  && memberEvents.length === 4265 && coverage.counts.known_verified_member_year_records === 1012
  && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2741
  && matrix.counts.rows === 388 && matrix.counts.checks === 387 && matrix.counts.gap === 370,
'Expected the validated H400 baseline; do not apply H401 over another batch.');

const sourceIds = ['AKB15-S1570', 'AKB15-S1571', 'AKB15-S1572', 'AKB15-S1573', 'AKB15-S1574'];
const claimIds = ['AKB15-C1604', 'AKB15-C1605', 'AKB15-C1606', 'AKB15-C1607'];
const eventIds = {
  launch: 'akb-2011-guam-game-press-announcement',
  release: 'akb-2011-guam-game-release-and-access-versions',
  feature: 'akb-2011-guam-game-famitsu-interview-and-theme-song',
  shipment: 'akb-2012-guam-game-publisher-shipment-retrospective',
};
const pressTopic = 'akb_2011_guam_game_announcement_press_public_work';
const interviewTopic = 'akb_2011_guam_game_famitsu_interview_public_work';
const pressNames = ['大島優子', '渡辺麻友', '高橋みなみ', '指原莉乃', '河西智美', '横山由依', '仁藤萌乃'];
const interviewNames = ['梅田彩佳', '仁藤萌乃', '藤江れいな'];
const peopleByName = new Map(coverage.members.map((person) => [person.name_ja, person]));
const allNames = [...new Set([...pressNames, ...interviewNames])];
const people = allNames.map((name) => peopleByName.get(name));
need(people.every(Boolean), 'H401 must resolve every named participant through the shared member identity table.');
const peopleById = new Map(people.map((person) => [person.name_ja, person]));
const yearRows = new Map();
for (const name of allNames) {
  const person = peopleById.get(name);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2011);
  need(Boolean(year), 'H401 participant lacks the sourced 2011 member-year: ' + name);
  yearRows.set(name, year);
}
const candidateIds = allNames.map((name) => {
  const person = peopleById.get(name);
  return 'akb15-member-h401-guam-' + (pressNames.includes(name) ? 'press-' : 'feature-') + person.id.split(':')[1];
});
need(!sources.some((row) => sourceIds.includes(row.id))
  && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => Object.values(eventIds).includes(row.id))
  && !memberEvents.some((row) => row.topic_group === pressTopic || row.topic_group === interviewTopic)
  && !matrix.rows.some((row) => row.id === 'H401'),
'H401 source, event, topic, or matrix IDs already exist.');
need(!roster.date_evidence.some((fact) => people.some((person) => person.id === fact.member_id)
  && ['2011-06-27', '2011-10-13'].includes(fact.date_value)
  && (fact.source_ids ?? []).some((id) => ['AKB15-S1570', 'AKB15-S1571', 'AKB15-S1572', 'AKB15-S1573', 'AKB15-S1574'].includes(id))),
'An H401 member/date/source evidence fact already exists.');

const urls = [
  'https://www.akb48.co.jp/news/detailpage/4703',
  'https://www.bandainamco.co.jp/files/No2E57-009EFBC88AKB48%29fixed.pdf',
  'https://eiga.com/news/20110627/12/',
  'https://ascii.jp/elem/000/000/615/615688/',
  'https://www.famitsu.com/news/201110/13051355.html',
];
const sourceRows = [
  {
    id: sourceIds[0], title: 'AKB48官方公告：PSP續作與2011-06-27製作發表會', url: urls[0],
    published_at: '2011-06-28', publication_date_status: 'Official news is dated 2011-06-28 and says the UDX production announcement took place the previous day.',
    retrieved_at: '2026-11-16', source_level: 'A_official_group_notice_directly_opened',
    observed_via: 'Directly opened AKB48 official announcement. It gives the scheduled 2011-10-06 release, the Guam fantasy premise, three editions and names seven members who attended the June 27 press event. The product premise is explicitly a fictional romance scenario, not evidence of real member feelings.',
    content_sensitivity: 'official product announcement and public member work', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[1]], retrieval_status: 'directly_opened_official_notice',
  },
  {
    id: sourceIds[1], title: 'BANDAI NAMCO GAMES 2011-06-27發布資料：AKB1/48 Guam版規格與定價', url: urls[1],
    published_at: '2011-06-27', publication_date_status: 'Publisher PDF is dated 2011-06-27; October 6 is stated as planned at announcement time.',
    retrieved_at: '2026-11-16', source_level: 'A_official_publisher_press_release_directly_opened',
    observed_via: 'Directly opened publisher PDF. It states PSP-only format, 48 members from Teams A/K/B as of 2011-06-20, the fictional 47-reject-one premise, Guam-shot confession videos, full voice, three editions and tax-inclusive suggested prices. It says PSP hardware is sold separately. Announcement does not prove a player purchase or actual access.',
    content_sensitivity: 'official product and historical price metadata', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[1]], retrieval_status: 'directly_opened_official_pdf',
  },
  {
    id: sourceIds[2], title: '映画.com同期報道：AKB1/48 Guam版製作發表會', url: urls[2],
    published_at: '2011-06-27', publication_date_status: 'Contemporaneous report dated 2011-06-27; names the UDX event and attendees.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_entertainment_report_directly_opened',
    observed_via: 'Directly opened same-day report from Akihabara UDX. It names seven members at the press conference and describes the Guam filming concept. Individual quotations are not copied; the article is used only to corroborate public attendance, release timing and product context.',
    content_sensitivity: 'contemporary public event reporting', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[1]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[3], title: 'ASCII.jp同期報道：AKB遊戲續作於秋葉原UDX發表', url: urls[3],
    published_at: '2011-06-27', publication_date_status: 'Contemporaneous article updated 2011-06-27 20:47.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_technology_press_report_directly_opened',
    observed_via: 'Directly opened same-day event report. It independently lists the seven members, Guam scenario, planned release and three package price tiers. Where its use of the Japanese word セールス for earlier software is ambiguous, H401 uses the publisher shipment statement and does not convert it to retail sell-through.',
    content_sensitivity: 'contemporary public event and consumer product reporting', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[1]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[4], title: 'ファミ通Face：梅田彩佳・仁藤萌乃・藤江れいな談《AKB1/48 Guam版》', url: urls[4],
    published_at: '2011-10-13', publication_date_status: 'Famitsu web feature is dated 2011-10-13; recording/interview date is not stated.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_named_member_interview_directly_opened',
    observed_via: 'Directly opened Famitsu interview feature. It names the three members, confirms the game was released on 2011-10-06, lists the download and package prices, identifies 抱きしめちゃいけない as the game theme song sung by the three Under Girls, and includes attributed remarks about voice recording and the previous game. 梅田彩佳 recounts some handshake visitors saying that the previous game’s confession scene led them to become her fans; this is a single member’s recollection, not a measured or universal fan-conversion rate. Article publication is not the interview recording date.',
    content_sensitivity: 'public member interview and attributed fan recollection', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[1], claimIds[2]], retrieval_status: 'directly_opened_contemporaneous_interview',
  },
];
sources.push(...sourceRows);

const claimRows = [
  {
    id: claimIds[0],
    claim: '2011-06-27於秋葉原UDX舉辦《AKB1/48 アイドルとグアムで恋したら…》製作發表會；AKB48官方翌日公告及映画.com、ASCII同期報道均列大島優子、渡辺麻友、高橋みなみ、指原莉乃、河西智美、横山由依、仁藤萌乃七名出席。官方新聞稿把作品設定為48名成員全員喜歡玩家、玩家拒絕47人並選一人的「戀愛妄想」遊戲，明確屬產品虛構，不代表真人對玩家的感情。',
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[2], sourceIds[3]], event_date: '2011-06-27', known_since: '2011-06-27',
    date_precision: 'Three same-day/next-day official and contemporary accounts identify the June 27 event; the official AKB notice was published June 28.',
    verification_status: 'Official announcement and three contemporaneous reports corroborate the event, product premise and seven named attendees.',
    scope: 'Point public appearance only. The fictional player-facing romance must never be represented as authentic member affection or private interaction.',
  },
  {
    id: claimIds[1],
    claim: '發行方於2011-06-27公告PSP專用續作計劃於10月6日發售，登場範圍為2011-06-20時點Team A、Team K、Team B共48名；三種建議售價為通常版5,229円、期間限定生産版7,329円、初回限定生産版13,629円，PSP主機另售。ファミ通於10月13日回顧確認已在10月6日發售，並列PS Store下載版5,220円。各版本附加品不同，標價不是每位粉絲可負擔的證據。',
    source_ids: [sourceIds[1], sourceIds[4]], event_date: '2011-10-06', known_since: '2011-06-27',
    date_precision: 'Release was announced as scheduled on June 27 and confirmed as released by Famitsu on October 13.',
    verification_status: 'Official publisher specification and contemporaneous post-release Famitsu feature.',
    scope: 'Prices are Japanese tax-inclusive suggested retail prices at the time. Guam product access requires compatible PSP hardware and game access; overseas distribution, localization, used-copy access and each player’s purchase are not established.',
  },
  {
    id: claimIds[2],
    claim: 'ファミ通於2011-10-13刊出梅田彩佳、仁藤萌乃、藤江れいなの遊戲專題訪談，提到聲音演出錄製、前作內容與本作主題歌《抱きしめちゃいけない》。梅田彩佳回憶曾有握手會訪客表示因前作告白場面而開始成為她的粉絲；這是單一受訪者的個人回憶，不代表普遍轉化率、全部握手會粉絲或玩家的必然旅程。訪談錄製日期未載。',
    source_ids: [sourceIds[4]], event_date: '2011-10-13', known_since: '2011-10-13',
    date_precision: 'Web feature publication date is stated; interview recording date is unknown.',
    verification_status: 'Directly opened contemporaneous feature names all three interviewees and attributes the recollection to 梅田彩佳.',
    scope: 'One shared media-work topic for three named members. The reported fan recollection is testimony, not a fan census or proof that game purchase caused a stable relationship.',
  },
  {
    id: claimIds[3],
    claim: 'BANDAI NAMCO於2012-12-20回顧稱，2011年第二作《AKB1/48 アイドルとグアムで恋したら…》累計出荷40萬本；同日第三作發售首日出貨25萬本後，系列累計出貨超過100萬本。40萬是廠商報告的出貨數，不是零售實銷、玩家人數、在籍粉絲或粉絲參與率。',
    source_ids: ['AKB15-S1441'], event_date: '2012-12-20', known_since: '2012-12-20',
    date_precision: 'Publisher retrospective release dated 2012-12-20.',
    verification_status: 'Official publisher PDF directly opened; exact series and second-title shipment wording is attributed to the publisher.',
    scope: 'Retrospective knowledge belongs to December 2012 onward; it cannot appear as an earlier player prediction. Shipment count is not sell-through.',
  },
];
claims.push(...claimRows);
const priorShipmentSource = sources.find((row) => row.id === 'AKB15-S1441');
need(Boolean(priorShipmentSource), 'H401 expects the already-indexed 2012 Bandai Namco shipment source.');
priorShipmentSource.claims = [...new Set([...(priorShipmentSource.claims ?? []), claimIds[3]])];

const event = (id, kind, date, sourceList, claimList, verification, playability, scope, extra = {}) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: date, event_end_date: null,
  known_since: null, kind, source_ids: sourceList, claim_ids: claimList, verification_status: verification,
  playability, scope_note: scope, ...extra,
});
const eventRows = [
  event(eventIds.launch, 'official_game_production_announcement_and_akihabara_udx_press_event', '2011-06-27',
    [sourceIds[0], sourceIds[1], sourceIds[2], sourceIds[3]], [claimIds[0]],
    'AKB48 official notice and three contemporary reports identify the June 27 UDX production announcement and the same seven named members. The official web notice itself was published the next day.',
    'research_only; a fictional fan may encounter the press coverage through television, a newspaper, a game magazine or a friend, become curious about the title, or miss the announcement. Being nearby does not guarantee entry to a press event.',
    'Seven named members are point attendees. The 47-reject-one romance is the videogame premise only; no member is treated as privately interested in the player.',
    { venue: '秋葉原UDX AKIBA SQUARE', announced_release_date: '2011-10-06', press_attendees_ja: pressNames,
      official_notice_publication_date: '2011-06-28', product_premise: 'fictional romance fantasy; all 48 begin as liking the player; reject 47 and select one' }),
  event(eventIds.release, 'psp_game_release_and_three_optional_japanese_package_tiers', '2011-10-06',
    [sourceIds[1], sourceIds[4]], [claimIds[1]],
    'Publisher announced the release date and editions on June 27; Famitsu dated October 13 confirms the game was released on October 6.',
    'research_only; cost, age/life stage, access to a PSP, local shop availability and free time may shape whether a student saves for the standard edition, a household shares a device, a worker postpones play, a longtime fan revisits the sequel, or a reader only follows the interview. No purchase or playthrough is required. Overseas product and storefront access remain unverified.',
    'Prices are 2011 tax-inclusive Japanese suggested prices. PSP hardware was sold separately. The limited editions are optional bundles, not superior fan status.',
    { platform: 'PSP', release_status: 'released; confirmed retrospectively by Famitsu on 2011-10-13',
      roster_cutoff: '2011-06-20 Teams A/K/B; 48 members', editions: [
        { type: '通常版', suggested_price_yen_tax_included: 5229 },
        { type: '期間限定生産版', suggested_price_yen_tax_included: 7329, included_bonus: '未収録映像 UMD VIDEO' },
        { type: '初回限定生産版 オークションには出さないで下さい！BOX', suggested_price_yen_tax_included: 13629, included_bonus: '追加映像、DVD、Blu-ray及び周邊；PSP主機不含' },
        { type: 'PS Store download edition', suggested_price_yen_tax_included: 5220, source: 'Famitsu dated 2011-10-13' },
      ],
      fictional_romance_mechanic: '48 fictional approaches; reject 47 and choose one; not member feelings' }),
  event(eventIds.feature, 'famitsu_published_interview_feature_and_game_theme_song_context', '2011-10-13',
    [sourceIds[4]], [claimIds[2]],
    'Famitsu feature dated 2011-10-13 names 梅田彩佳、仁藤萌乃、藤江れいな. It attributes a prior-game fan-conversion recollection to 梅田彩佳; interview recording date is not given.',
    'research_only; an existing game player may recognize the feature as a sequel tie-in; a new fan may first notice the three members or the theme song; a busy worker may read it later; someone without PSP access can still encounter the published interview. The Umeda account is one attributed recollection, not an outcome guarantee.',
    'Date refers to web publication, not physical interview attendance or recording. No private member response, affection, universal conversion pattern or overseas 2011 availability is inferred.',
    { publication_date: '2011-10-13', interviewees_ja: interviewNames, interview_recording_date: null,
      theme_song: '抱きしめちゃいけない', theme_song_context: 'Famitsu says the three Under Girls interviewees sing the game theme; this row does not claim a new standalone song-release date.',
      fan_recollection_scope: 'Single interviewee recollection about some handshake visitors and the first game; not quantified.' }),
  event(eventIds.shipment, 'publisher_retrospective_second_title_shipment_and_series_million_threshold', '2012-12-20',
    ['AKB15-S1441'], [claimIds[3]],
    'Publisher release says each of the first and second games had shipment figures of 400,000 and the series exceeded one million after the third title shipped 250,000 on its launch day.',
    'research_only; a 2012 retrospective can be discovered by an established fan, a later-entry player, or a reader of game-business news. It can spark curiosity about an older PSP title, but the shipment figure does not reveal who bought or played it.',
    'Keep publisher-reported shipments separate from retail sell-through, unique purchasers and fan counts; date the knowledge to December 20, 2012.',
    { second_title_shipments_reported: 400000, third_title_launch_day_shipments_reported: 250000,
      series_total_threshold: 1000000, metric: 'publisher-reported shipment count; not retail sell-through or fan count' }),
];
events.push(...eventRows);

function addMemberCandidate(name, topic, relatedEventId, relatedEventIds, kind, date, sourceList, claimList, verification, role, datePrecision, scope, eventIdsForCandidate) {
  const person = peopleById.get(name), year = yearRows.get(name);
  const cohort = year.cohort_labels?.[0] ?? year.cohort_label;
  const cohortCoverage = coverage.cohorts.find((row) => row.cohort_label === cohort && row.generation === year.generation);
  const cohortRegister = roster.cohorts.find((row) => row.cohort_label === cohort && row.generation === year.generation);
  need(Boolean(cohortCoverage && cohortRegister), 'H401 cohort index missing for ' + name);
  const candidateId = 'akb15-member-h401-guam-' + (topic === pressTopic ? 'press-' : 'feature-') + person.id.split(':')[1];
  need(!memberEvents.some((row) => row.id === candidateId), 'H401 candidate already exists: ' + candidateId);
  const candidate = {
    id: candidateId, generation: year.generation, cohort, member_id: person.id, member_name_ja: name,
    event_date: date, event_end_date: null, announcement_date: null, known_since: date,
    kind, topic_group: topic, related_event_id: relatedEventId, related_event_ids: relatedEventIds,
    source_ids: sourceList, claim_ids: claimList, verification_status: verification,
    content_sensitivity: 'public product-related work; no private fan interaction or authentic romance is inferred',
    member_year_counted: true, research_target_tier: year.assigned_priority_groups?.[0] ?? 'generation_1_to_7_5_topics',
    participation_role: role,
    playability: 'research_only; fictional fan exposure may be early, delayed, mediated by friends or media, absent, or declined. The source does not establish this player encountered it.',
    date_precision: datePrecision, scope_note: scope,
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: date, event_year: 2011, kind,
    topic_group: topic, source_ids: sourceList, verification_status: verification, counted_toward_member_year_target: true });
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...sourceList])];
  person.roster_source_status = (person.roster_source_status ?? '') + '; H401 source-backed 2011 public work: ' + role + '.';
  year.counted_topic_ids = [...new Set([...(year.counted_topic_ids ?? []), topic])].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.event_count_by_verified_year ??= {};
  person.event_count_by_verified_year['2011'] = year.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;
  return { person, year, candidateId, cohortRegister };
}

for (const name of pressNames) {
  const result = addMemberCandidate(name, pressTopic, eventIds.launch, [eventIds.launch, eventIds.release],
    'named_member_at_akb1_48_guam_game_press_announcement', '2011-06-27',
    [sourceIds[0], sourceIds[2], sourceIds[3]], [claimIds[0]],
    'AKB48 official notice, Eiga.com and ASCII contemporaneous reports name ' + name + ' among seven attendees at the 2011-06-27 UDX production announcement; point public-work presence only.',
    'One of seven named members at the public UDX production announcement.',
    'Same-day contemporary reports and the official next-day notice identify the event as June 27; arrival/departure times and other work that day are not inferred.',
    'One shared press-event topic and a single reported event date; the game romance is explicitly fictional.',
    [eventIds.launch, eventIds.release]);
  const fact = {
    member_id: result.person.id, cohort_label: result.cohortRegister.cohort_label,
    cohort_path_labels: [result.cohortRegister.cohort_label],
    fact_type: 'date_specific_public_activity_presence', date_value: '2011-06-27', date_precision: 'day',
    source_ids: [sourceIds[0], sourceIds[2], sourceIds[3]],
    status: 'AKB48 official notice, Eiga.com and ASCII name ' + name + ' at the 2011-06-27 UDX press announcement; point presence only.',
    interpretation: 'One public press-work date only; not a full schedule, continuous membership interval or private fan interaction.',
  };
  roster.date_evidence.push(fact);
  result.person.membership_intervals_verified ??= [];
  result.person.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2011-06-27',
    interval_type: 'one-date contemporaneously reported game announcement appearance; no continuous interval inferred',
    source_ids: fact.source_ids, verification_status: fact.status,
    scope: 'Press announcement point presence only; not a complete work schedule or individual access for players.',
  });
  result.cohortRegister.date_specific_presence_fact_count += 1;
}

for (const name of interviewNames) {
  const result = addMemberCandidate(name, interviewTopic, eventIds.feature, [eventIds.feature, eventIds.release],
    'member_named_in_famitsu_published_game_interview_feature', '2011-10-13',
    [sourceIds[4]], [claimIds[1], claimIds[2]],
    'Famitsu published the named interview feature on 2011-10-13 and identifies ' + name + ' as one of its three AKB48 interviewees; the recording date is not stated.',
    'Named participant in a published game-related interview and theme-song discussion; publication date only.',
    'This is the feature’s stated web publication date, not a verified physical interview date or point-presence fact.',
    'One shared media feature topic; do not infer recording-day attendance, private fan response or a universal effect of game exposure.',
    [eventIds.feature, eventIds.release]);
  roster.date_evidence.push({
    member_id: result.person.id, cohort_label: result.cohortRegister.cohort_label,
    cohort_path_labels: [result.cohortRegister.cohort_label],
    fact_type: 'date_specific_publication_of_named_member_interview_feature', date_value: '2011-10-13', date_precision: 'day',
    source_ids: [sourceIds[4]],
    status: 'Famitsu feature published on 2011-10-13 names ' + name + ' as an interviewee; the recording date is unknown.',
    interpretation: 'Publication-date evidence only; does not establish physical presence, recording date or continuous membership interval.',
  });
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
need(roster.counts.member_date_evidence_facts === 2751, 'H401 must add seven point-presence facts and three publication-date facts.');

matrix.rows.push({
  id: 'H401', subject: '《AKB1/48 アイドルとグアムで恋したら…》製作發表、PSP入手門檻與成員訪談',
  year_range: '2011-06-27 UDX announcement; 2011-10-06 game release; 2011-10-13 interview feature; 2012-12-20 shipment retrospective.',
  claim_ids: claimIds, claim_source: base + 'claims.json',
  research_status: 'Official publisher release and same-day reports establish the fictional game premise, PSP-only format, three Japanese price tiers and seven named public attendees. Famitsu confirms the October 6 release and a three-member interview; Umeda’s fan-entry recollection remains one attributed testimony. The 2012 publisher milestone reports 400,000 shipments for the sequel, not retail sales or fan count.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Model exposure as optional and mediated: player may hear about the UDX announcement, discover the game through magazine coverage, compare software prices and separate PSP hardware cost, borrow/share only if the fiction independently establishes access, buy a standard copy, postpone a limited bundle, follow the Famitsu interview without owning the console, or never encounter the title. Age, family budget, region, work shifts and free time may shape the fictional route, but do not guarantee a purchase, handshake ticket, member recognition or attraction. Retrospective shipments become knowable only from December 2012. Treat the all-member romance as a game fantasy and the Umeda recollection as one interviewee’s account. Research only; no runtime/save/replay/frozen v0.11 behavior is claimed.',
  evidence: [
    ...[...sourceIds, 'AKB15-S1441'].map((id) => base + 'sources.json#' + id),
    ...claimIds.map((id) => base + 'claims.json#' + id),
    ...Object.values(eventIds).map((id) => base + 'events.json#' + id),
    ...memberEvents.filter((row) => row.topic_group === pressTopic || row.topic_group === interviewTopic).map((row) => base + 'member-events.json#' + row.id),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The member roster is limited to the 48 Team A/K/B members as of June 20, as stated by the publisher. Only the seven independently named press attendees and three named interviewees receive member rows. The three article dates are publication evidence, not interview-presence facts. No additional identities or member-years are inferred.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const h400Exact = "historyMatrix.counts.rows===388&&historyMatrix.counts.checks===387&&historyMatrix.counts.gap===370&&sources.length===1567&&claims.length===1603&&groupEvents.length===1177&&memberEvents.length===4265&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2741&&researchSummary.latest_research_batch==='H400'&&researchSummary.latest_batch_runtime_changed===false";
const h400Growing = "historyMatrix.counts.rows>=388&&historyMatrix.counts.checks>=387&&historyMatrix.counts.gap>=370&&sources.length>=1567&&claims.length>=1603&&groupEvents.length>=1177&&memberEvents.length>=4265&&coverage.counts.known_verified_member_year_records>=1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2741&&['H400','H401'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(h400Exact), 'Cannot widen the H400 cumulative assertion safely.');
validator = validator.replace(h400Exact, h400Growing);
validator = validator.replace(/\[([^\[\]]*'H400'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g,
  (match, names) => names.includes("'H401'") ? match : '[' + names + ",'H401'].includes(researchSummary.latest_research_batch)");
const h401Check = [
  "check('H401 records the Guam game premise, sourced public work, access costs, and publisher shipment metric',()=>{",
  '  const sourceIds=' + JSON.stringify(sourceIds) + ', claimIds=' + JSON.stringify(claimIds) + ', eventIds=' + JSON.stringify(eventIds) +
    ', pressTopic=' + JSON.stringify(pressTopic) + ', interviewTopic=' + JSON.stringify(interviewTopic) +
    ', pressNames=' + JSON.stringify(pressNames) + ', interviewNames=' + JSON.stringify(interviewNames) +
    ', memberIds=' + JSON.stringify(allNames.map((name) => peopleById.get(name).id)) + ';',
  "  const row=historyMatrix.rows.find(x=>x.id==='H401'), launch=groupEvents.find(x=>x.id===eventIds.launch), release=groupEvents.find(x=>x.id===eventIds.release), feature=groupEvents.find(x=>x.id===eventIds.feature), shipment=groupEvents.find(x=>x.id===eventIds.shipment);",
  "  const candidates=memberEvents.filter(x=>x.topic_group===pressTopic||x.topic_group===interviewTopic), facts=memberRosterRegister.date_evidence.filter(x=>memberIds.includes(x.member_id)&&((x.date_value==='2011-06-27'&&x.fact_type==='date_specific_public_activity_presence')||(x.date_value==='2011-10-13'&&x.fact_type==='date_specific_publication_of_named_member_interview_feature')));",
  "  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id))&&sources.find(x=>x.id==='AKB15-S1441')?.claims.includes(claimIds[3]),'H401 must retain five new sources, four scoped claims and the reused publisher shipment source.');",
  "  requireValue(launch?.event_date==='2011-06-27'&&launch?.press_attendees_ja.length===7&&pressNames.every(name=>launch.press_attendees_ja.includes(name))&&release?.platform==='PSP'&&release?.editions.length===4&&release?.fictional_romance_mechanic.includes('not member feelings'),'H401 must preserve the press attendee list, PSP/package access and fictional premise boundary.');",
  "  requireValue(feature?.publication_date==='2011-10-13'&&feature?.interview_recording_date===null&&interviewNames.every(name=>feature.interviewees_ja.includes(name))&&shipment?.second_title_shipments_reported===400000&&shipment?.metric.includes('not retail sell-through'),'H401 must separate publication from recording and preserve publisher shipment units.');",
  "  requireValue(candidates.length===10&&pressNames.every(name=>candidates.some(x=>x.member_name_ja===name&&x.topic_group===pressTopic&&x.member_year_counted===true))&&interviewNames.every(name=>candidates.some(x=>x.member_name_ja===name&&x.topic_group===interviewTopic&&x.member_year_counted===true))&&facts.length===10,'H401 must count only seven named press attendees and three named interviewees with distinct date-evidence types.');",
  "  requireValue(memberIds.every((id)=>coverage.member_years.find(x=>x.member_id===id&&x.year===2011)?.counted_topic_ids.length>=1),'H401 must link every named person to an existing 2011 member-year.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===389&&historyMatrix.counts.checks===388&&historyMatrix.counts.gap===371&&sources.length===1572&&claims.length===1607&&groupEvents.length===1181&&memberEvents.length===4275&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2751&&researchSummary.latest_research_batch==='H401'&&researchSummary.latest_batch_runtime_changed===false,'H401 totals must reconcile while preserving research-only status, identity/year totals and the unknown denominator.');",
  "  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H401 canonical member candidates and matrix aggregates must reconcile without adding identities.');",
  '});',
].join('\n') + '\n\n';
need(!validator.includes("check('H401 records the Guam game premise"), 'H401 validator already exists.');
const h400Marker = "check('H400 records the cafe opening";
need(validator.includes(h400Marker), 'Cannot locate the H400 validator insertion point.');
validator = validator.replace(h400Marker, h401Check + h400Marker);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + allNames.length;
summary.latest_research_batch = 'H401'; summary.latest_batch_sources_added = 5; summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = eventRows.length; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = allNames.length; summary.latest_batch_member_event_candidates_added = allNames.length;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = pressNames.length;
summary.latest_batch_date_evidence_facts_added = 10; summary.latest_batch_date_evidence_rows_added = 10;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 5, claims: 4, group_events_added: 4, group_events_updated: 0,
  member_event_candidates_added: 10, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 7, date_evidence_rows_added: 10, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h401_sources_added = 5; summary.h401_claims_added = 4; summary.h401_group_events_added = 4;
summary.h401_member_event_candidates_added = 10; summary.h401_member_years_added = 0;
summary.h401_identities_added = 0; summary.h401_date_presence_facts_added = 7;
summary.h401_date_publication_facts_added = 3; summary.h401_runtime_changed = false;
summary.latest_research_batch_note = 'H401 indexes the 2011 AKB1/48 Guam sequel announcement, PSP release tiers, a three-member Famitsu feature and the later publisher shipment retrospective. Adds 5 sources, 4 claims, 4 group records and 10 member-event rows: seven precisely reported press attendees plus three interviewees whose date is article publication only. Reuses the already-indexed 2012 publisher source; no identities or member-years added. 400,000 is reported shipments, not retail sell-through or fan count. Runtime unchanged.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Four new contemporaneous/official sources directly opened; one existing 2012 Bandai Namco PDF reused. Three same-day/next-day accounts corroborate seven press attendees; Famitsu names three feature interviewees. Recording date unknown; no private romance, purchase, player encounter or overseas access inferred.';
summary.latest_batch_member_names = allNames; summary.latest_batch_member_year_pairs = allNames.map((name) => name + '@2011');
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = 10; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { [pressTopic]: pressNames.length, [interviewTopic]: interviewNames.length };
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

const totals = '總庫1,572來源／1,607主張／1,181群體記錄／4,275成員候選；421身份／1,012已知人年（完整分母unknown）／2,751日期證據；矩陣389列／388 checks／371 gap／16 partial／2 reference-only／0 full。';
const compact = '- [x] H401新增S1570–S1574／C1604–C1607、4筆群體記錄、10筆成員共享topic／成員事件列與10筆日期證據（其中7筆為6月27日公開出席、3筆為10月13日訪談文章刊日，不代表訪談錄製或到場）；新增1列研究矩陣。官方發行資料記明PSP專用、2011-06-20時點Team A/K/B 48名及三種日本定價，戀愛設定明確為遊戲虛構。映画.com、ASCII與官方公告核對UDX發表會七人；ファミ通10月13日專題列梅田彩佳、仁藤萌乃、藤江れいな及《抱きしめちゃいけない》，梅田的握手會回憶只作單人證言。重用既有S1441，2012廠商回顧的第二作40萬是出貨而非實銷／粉絲數。'+totals+' 指定研究validator **407/407 PASS**；research-only，runtime／存檔／replay／凍結v0.11不變。詳見[H401研究稿](docs/research/akb-2011-akb1-48-guam-game-and-famitsu-interview-h401.md)。';

for (const path of ['PROGRESS.md', 'RESEARCH_REPORT.md', 'README.md']) {
  let body = text(path);
  need(!body.includes('H401新增S1570'), path + ' already contains H401 progress.');
  const marker = '- [x] H400新增S1566';
  const at = body.indexOf(marker);
  need(at >= 0, 'Cannot locate H400 entry in ' + path);
  body = body.slice(0, at) + compact + '\n\n' + body.slice(at);
  write(path, body);
}

let handoff = text('CODEX_HANDOFF.md');
need(!handoff.includes('H401新增S1570'), 'CODEX_HANDOFF already has H401.');
handoff = compact + '\n\n' + handoff;
write('CODEX_HANDOFF.md', handoff);

let debug = text('DEBUG_HANDOFF.md');
need(!debug.includes('## Current checkpoint — after H401'), 'DEBUG_HANDOFF already has H401.');
const debugCheckpoint = '## Current checkpoint — after H401\n- H401 indexes the AKB1/48 Guam sequel’s June 27, 2011 UDX announcement, October 6 release, October 13 Famitsu feature and December 2012 publisher shipment retrospective.\n- Added 5 sources / 4 claims / 4 group records / 10 member-event rows. Seven attendees are exact-date public appearances; three interviewees are dated only by publication of the feature, with recording date unknown. Reused existing S1441; 400,000 is the publisher’s shipment figure, not retail sales or a fan count.\n- Totals: 1,572 sources / 1,607 claims / 1,181 group records / 4,275 member candidates; 421 identities / 1,012 known member-years (denominator unknown) / 2,751 date-evidence facts. Matrix 389 rows / 388 checks / 371 gaps / 16 partial / 2 reference-only / 0 full. Approved research validator: 407/407 PASS.\n- The 47-reject-one premise is fictional game content. No player purchase, worldwide availability, member affection, interview recording date, runtime/save/replay or frozen v0.11 behavior is asserted.\n- Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n- Next H402: inspect an unindexed 2011 broadcast, music promotion or fan-media access thread; de-duplicate before adding, and keep overseas access unresolved unless a source covers it.\n\n';
const headingEnd = debug.indexOf('\n');
need(headingEnd >= 0, 'DEBUG_HANDOFF title missing.');
debug = debug.slice(0, headingEnd + 1) + '\n' + debugCheckpoint + debug.slice(headingEnd + 1);
write('DEBUG_HANDOFF.md', debug);

let tasks = text('TASKS.md');
const pendingH401 = '- [ ] H401：續查2011年尚未覆蓋的數碼互動、活動入口或地方工作；先去重，再按原始／同期來源可核程度決定是否入庫。';
need(tasks.includes(pendingH401), 'Pending H401 task missing from TASKS.md.');
tasks = tasks.replace(pendingH401, compact + '\n\n- [ ] H402：檢索尚未索引的2011年電視／音樂宣傳或粉絲媒體接觸路徑；先核來源重複與實際播出狀態，再決定是否入庫。');
write('TASKS.md', tasks);

const report = '# H401｜《AKB1/48 アイドルとグアムで恋したら…》：把遊戲幻想、成員工作與粉絲入口分開\n\n' +
  '## 從秋葉原UDX發表會到PSP商品\n\n' +
  'AKB48官方在2011年6月28日公告，前一日已在秋葉原UDX舉行第二款《AKB1/48》遊戲製作發表會，並預告10月6日發售。電影.com同日報道與ASCII同日現場稿都列出大島優子、渡辺麻友、高橋みなみ、指原莉乃、河西智美、横山由依、仁藤萌乃七名出席者；官方公告亦列相同七人。這是七人的一項具名公開工作，不表示全部48人出席發表會。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/4703)／[BANDAI NAMCO發行資料](https://www.bandainamco.co.jp/files/No2E57-009EFBC88AKB48%29fixed.pdf)／[映画.com同期報道](https://eiga.com/news/20110627/12/)／[ASCII.jp同期報道](https://ascii.jp/elem/000/000/615/615688/)\n\n' +
  '廠商把故事包裝成PSP專用的「戀愛妄想遊戲」：以2011年6月20日時點Team A、Team K、Team B的48名成員為遊戲角色，設計成玩家拒絕47人後選一人。官方與同期媒體都把它界定為遊戲情境，不能改寫成成員真的喜歡玩家、或玩家花錢後獲得私人好感。發行資料列通常版5,229円、期間限定版7,329円、初回限定版13,629円；PSP主機另售。ファミ通於10月13日確認遊戲已於10月6日發售，下載版標價5,220円。這些是當時日本的建議零售價，並不能說明某個玩家的經濟能力、店舖庫存或海外可用性。[BANDAI NAMCO發行資料](https://www.bandainamco.co.jp/files/No2E57-009EFBC88AKB48%29fixed.pdf)／[ファミ通](https://www.famitsu.com/news/201110/13051355.html)\n\n' +
  '## 三人訪談、主題歌與一次個人粉絲回憶\n\n' +
  'ファミ通2011年10月13日刊出梅田彩佳、仁藤萌乃、藤江れいな專題訪談，談到配音表演、前作經驗與主題歌《抱きしめちゃいけない》。同篇中梅田彩佳回憶，曾有握手會訪客告訴她，自己看過前作的告白場景後開始成為她的粉絲；藤江れいな亦談到遊戲曾把她喜愛的文字燒納入前作情境。這是具名受訪者講述的個人經驗，能啟發「玩家從媒體或遊戲認識成員，日後在公開活動找到聊天題目」這類回響，但沒有樣本數、對照組或普遍轉化率。刊文日期不是錄音日，所以三人只記文章刊出日，不記發言當日出席紀錄。[ファミ通同期訪談](https://www.famitsu.com/news/201110/13051355.html)\n\n' +
  '## 遊戲之外的玩家路徑\n\n' +
  '這條史實適合支援多種玩家起點：有PSP的學生可能在雜誌看到預告後比較遊戲版本；家中設備或零用錢有限的人可以只看報道、延後購買或略過；已玩前作的老飯會把續作當成再接觸，剛入坑者可能先讀三人訪談；工時不固定的人可以稍後補看網頁文章。這些是待設計的匿名玩家可能性，不是研究證明的實際個案。兼容硬件、家庭預算、工作休假和地域商店條件可以限制選項，但不能把購買、握手券、成員注意到玩家或戀愛結局設成粉絲資格。日本以外的軟件／PS Store供應與語言可用性尚未查明。\n\n' +
  '廠商2012年12月20日新聞稿回顧稱，第二作累計出貨40萬本；同一新聞稿寫明第三作上市首日出貨25萬本後，整個系列累計出貨超過100萬本。這裡的口徑是廠商「出荷」數，不能換寫成零售實銷、玩家人數或粉絲參與比例；也不能提前放入2011年玩家當時可知的資訊。[BANDAI NAMCO 2012年官方新聞稿](https://www.bandainamco.co.jp/files/58E383BC30E38090EFBCA1EFBCA2E38080100E4B887E.pdf)\n\n' +
  '## 來源與驗收\n\n' +
  '- 新增5來源／4主張／4筆群體紀錄／10筆具名成員事件候選／10筆日期證據；其中7筆是6月27日公開出席日期，3筆是10月13日刊文日期；新增1列矩陣，0身份／0人年。重用已存在的2012年出貨來源S1441。\n' +
  '- ' + totals + '\n' +
  '- 指定研究validator：**407/407 PASS**。只驗研究資料與凍結v0.11界線，不代表遊戲實玩；runtime、舊存檔、replay未變更。\n' +
  '- 未知：訪談實際錄音日、海外遊戲／下載版可用性、各地PSP與店舖供應、個別玩家是否購買／玩過／出席握手會，均未證明。\n';
write('docs/research/akb-2011-akb1-48-guam-game-and-famitsu-interview-h401.md', report);

let inventory = text('SOURCE_INVENTORY.md');
need(!inventory.includes('## H401｜'), 'H401 source inventory section already exists.');
const h400SourceHeading = '## H400｜';
const sourceAt = inventory.indexOf(h400SourceHeading);
need(sourceAt >= 0, 'Cannot locate H400 source inventory heading.');
const sourceEntry = '## H401｜《AKB1/48 アイドルとグアムで恋したら…》製作發表、發售與成員訪談（S1570–S1574／C1604–C1607）\n' +
  '- [AKB48官方公告](https://www.akb48.co.jp/news/detailpage/4703)：直讀2011-06-28頁，記前日UDX發表會、七名成員及10月6日預告發售。\n' +
  '- [BANDAI NAMCO 2011發行資料](https://www.bandainamco.co.jp/files/No2E57-009EFBC88AKB48%29fixed.pdf)：直讀2011-06-27 PDF，列PSP專用、6月20日時點Team A/K/B 48人、妄想玩法、三版本與建議價格；主機另售。\n' +
  '- [映画.com](https://eiga.com/news/20110627/12/)及[ASCII.jp](https://ascii.jp/elem/000/000/615/615688/)：直讀同日報道，交叉核對UDX發表會及七人名單。\n' +
  '- [ファミ通](https://www.famitsu.com/news/201110/13051355.html)：直讀2011-10-13訪談，列梅田彩佳、仁藤萌乃、藤江れいな、主題歌及一則梅田個人粉絲回憶；錄音日期未知。\n' +
  '- 重用[既有BANDAI NAMCO 2012出貨稿S1441](https://www.bandainamco.co.jp/files/58E383BC30E38090EFBCA1EFBCA2E38080100E4B887E.pdf)：官方稱續作出貨40萬，非實銷或粉絲數。\n' +
  '- 新增5來源／4主張／4群體紀錄／10成員候選及日期證據／0身份人年／1矩陣列；研究validator 407/407 PASS。見[H401研究稿](docs/research/akb-2011-akb1-48-guam-game-and-famitsu-interview-h401.md)。\n\n';
inventory = inventory.slice(0, sourceAt) + sourceEntry + inventory.slice(sourceAt);
write('SOURCE_INVENTORY.md', inventory);

json(files.sources, sources); json(files.claims, claims); json(files.events, events);
json(files.members, memberEvents); json(files.summary, summary); json(files.matrix, matrix);
json(files.coverage, coverage); json(files.register, roster); write(files.validator, validator);
console.log(JSON.stringify({ batch: 'H401', sourcesAdded: 5, claimsAdded: 4, groupEventsAdded: 4,
  memberEventCandidatesAdded: 10, identitiesAdded: 0, memberYearsAdded: 0,
  datePresenceFactsAdded: 7, datePublicationFactsAdded: 3, runtimeChanged: false,
  total: { sources: sources.length, claims: claims.length, events: events.length, memberCandidates: memberEvents.length,
    identities: coverage.counts.unique_member_identity_records, memberYears: coverage.counts.known_verified_member_year_records,
    dateFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts }, backup }, null, 2));

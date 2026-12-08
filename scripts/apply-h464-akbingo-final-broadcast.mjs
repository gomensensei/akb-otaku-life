import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', inventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2019-akbingo-final-broadcast-and-alumni-echo-h464.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H464-2026-11-17-preapply';
const SOURCE = (i) => `AKB15-S${1966 + i}`;
const CLAIM = (i) => `AKB15-C${2056 + i}`;
const FINAL_EVENT = 'akb-2019-akbingo-final-broadcast-and-31-member-studio-live';
const ECHO_EVENT = 'akb-2019-akbingo-former-members-published-finale-reflections';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(readText(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const text = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (array, value) => { if (!array.includes(value)) array.push(value); };
const sources = json(P.sources), claims = json(P.claims), events = json(P.events), members = json(P.members),
  coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);

must(summary.latest_research_batch === 'H463' && summary.sources === 1963 && summary.claims === 2048 &&
  summary.group_event_research_rows === 1497 && summary.member_event_candidates === 5274 &&
  summary.research_validation_passed === 471 && summary.research_validation_failed === 0,
  'H464 requires the validated H463 baseline.');
must(coverage.members.length === 421 && coverage.member_years.length === 1272 &&
  roster.date_evidence.length === 3524 && matrix.counts.rows === 451 && matrix.counts.checks === 450 && matrix.counts.gap === 433,
  'H464 baseline indexes do not match.');
must(!matrix.rows.some((row) => row.id === 'H464') &&
  !sources.some((row) => [0, 1, 2, 3].some((i) => row.id === SOURCE(i))) &&
  !claims.some((row) => [0, 1, 2, 3].some((i) => row.id === CLAIM(i))) &&
  !events.some((row) => [FINAL_EVENT, ECHO_EVENT].includes(row.id)) &&
  !members.some((row) => row.id.startsWith('akb15-member-h464-')),
  'H464 is partially applied; stop and inspect instead of overwriting.');

if (!existsSync(resolve(root, backup))) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of [...Object.values(P), 'output/r15/research-validation.json', 'output/r15/H463-validator.log']) {
    if (!existsSync(resolve(root, path))) continue;
    const target = resolve(root, backup, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(root, path), target);
  }
} else {
  must(existsSync(resolve(root, backup, P.sources)) && existsSync(resolve(root, backup, P.events)) &&
    existsSync(resolve(root, backup, P.validator)), 'H464 pre-apply backup exists but is incomplete.');
}

const urls = [
  'https://www.ntv.co.jp/AKBINGO/onair/2019/09/24/',
  'https://www.akb48team8.jp/news/list/20190924-177446011261803.php',
  'https://www.j-cast.com/2019/10/01369034.html',
  'https://news.livedoor.com/article/detail/17130872/',
];
const sourceDefs = [
  ['日本テレビ《AKBINGO!》2019年9月24日最終回節目檔案', urls[0], '2019-09-24',
    'A_official_broadcaster_episode_archive_directly_opened',
    'Directly opened official episode page labels the programme listing 2019-09-24, calls it the final episode, describes an 11.5-year retrospective and members’ final comments, and lists the last studio live as 31 people singing AKB48「前しか向かねえ」. The page does not enumerate the 31 people or establish any individual viewing.'],
  ['AKB48 Team 8官方：2019年9月24日《AKBINGO!》最終回播出預告', urls[1], '2019-09-24',
    'A_official_group_notice_directly_opened',
    'Directly opened Team 8 archive notice dated 2019-09-24 says the NTV series aired Tuesdays at 24:59, except in some regions, and announces the final episode and a video retrospective. It does not identify which specific local affiliates carried the programme.'],
  ['J-CAST：AKBINGO!終播回顧與節目沿革', urls[2], '2019-10-01',
    'B_contemporaneous_news_retrospective_directly_opened',
    'Directly opened contemporaneous report distinguishes AKB1じ59ふん！（January–March 2008）, AKB0じ59ふん！（April–September 2008） and the AKBINGO! title beginning in October 2008; it says the final episode aired in the early morning of 2019-09-25. It includes an attributed commentator’s assessment, not a measured audience or universal fan opinion.'],
  ['Livedoor News轉載Smart FLASH：《AKBINGO!》最終回前的三位前成員回顧', urls[3], '2019-09-24',
    'B_contemporaneous_magazine_interview_republication_directly_opened',
    'Directly opened Livedoor republication of a Smart FLASH interview, time-stamped 2019-09-24 19:21, reproduces public reflections by former members 前田敦子, 大島優子 and 小嶋陽菜 ahead of the finale. The article identifies its source as 週刊FLASH 2019年10月8日号; paraphrases are attributed recollections, not the episode cast or general fan consensus.'],
];
const newSources = sourceDefs.map((row, index) => ({
  id: SOURCE(index), title: row[0], url: row[1], published_at: row[2],
  publication_date_status: index === 0 ? 'Date displayed as the programme broadcast listing, not necessarily the page upload timestamp; the 24:59 weekly slot crosses to 2019-09-25 00:59.' : 'Date displayed by the official archive or contemporaneous report.',
  retrieved_at: '2026-11-17', retrieval_status: row[3], source_level: row[3], observed_via: row[4],
  content_sensitivity: 'public_group_television_history_and_attributed_alumni_media_reflections',
  rights_status: 'Metadata and factual paraphrase only; no episode video, stills, music, full interview text or fan posts copied.',
  claims: [],
}));
const newClaims = [
  {
    id: CLAIM(0),
    claim: '日本テレビ官方《AKBINGO!》節目檔案把最終回列為2019-09-24播出，安排回顧節目11年半的歷程與成員名場面、公開最後的本音；檔案並記載最後演播室Live由31人演唱AKB48「前しか向かねえ」。官方頁沒有列出31人姓名，亦不能證明任何玩家曾觀看。',
    source_ids: [SOURCE(0)], event_date: '2019-09-24', known_since: '2019-09-24', date_precision: 'official programme listing date; weekly 24:59 slot crosses into the next calendar day',
    verification_status: 'directly opened official broadcaster episode archive; performer count and song attributed to the archive; no named as-run roster',
    scope: 'Do not infer the 31 performers’ identities, a specific viewer, the complete as-run cast, or audience reaction from the official programme copy.',
  },
  {
    id: CLAIM(1),
    claim: 'AKB48 Team 8官方2019-09-24公告說明《AKBINGO!》於每週二24:59播出，部分地域除外，並預告當晚節目為最終回。J-CAST其後寫明最終回於2019-09-25凌晨播出；24:59按時鐘換算為翌日00:59。未核到每個地方電視台的播出表、海外可收看範圍或玩家個人收看。',
    source_ids: [SOURCE(1), SOURCE(2)], event_date: '2019-09-25', known_since: '2019-09-24', date_precision: 'weekly slot is 24:59 on the programme listing date; civil-clock conversion and next-morning report agree on 2019-09-25',
    verification_status: 'official group notice for the slot and some-region exception; contemporaneous retrospective confirms early-morning calendar date',
    scope: 'The regional caveat is generic. Do not assign a particular prefecture affiliate, reception, recording, catch-up service or overseas access.',
  },
  {
    id: CLAIM(2),
    claim: 'J-CAST的同期回顧把節目沿革分成《AKB1じ59ふん！》（2008年1至3月）、《AKB0じ59ふん！》（2008年4至9月）及2008年10月開始使用的《AKBINGO!》名稱；日本テレビ官方頁則把整條節目脈絡概括為2008年1月開始、歷時11年半。這些口徑不應被合併成AKBINGO!節目名稱自2008年1月起已存在。',
    source_ids: [SOURCE(0), SOURCE(2)], event_date: '2008-01', known_since: '2019-10-01', date_precision: 'month-level series lineage',
    verification_status: 'official broadcaster summary cross-read with a contemporaneous detailed media chronology',
    scope: 'Keep programme-family start separate from the AKBINGO! title era; the report’s evaluative commentary remains attributed opinion.',
  },
  {
    id: CLAIM(3),
    claim: '最終回播出前刊出的Smart FLASH訪問由Livedoor轉載，記錄前田敦子回顧節目工作曾讓成員個性被看見、大島優子回顧從節目學習與成長、小嶋陽菜回顧節目給大團體成員被發掘和獲得機會的場域，並提及粉絲仍在SNS談論舊出演。這是三位已畢業成員的具名媒體回憶，不是當晚演出名單，也不能代表所有粉絲。',
    source_ids: [SOURCE(3)], event_date: '2019-09-24', known_since: '2019-09-24', date_precision: 'article publication date shown by Livedoor',
    verification_status: 'directly opened contemporaneous republication attributing the interview to Smart FLASH; paraphrase only',
    scope: 'Treat each recollection as an attributed former-member perspective; do not invent member-to-player dialogue or universal fan consensus.',
  },
];
for (const claim of newClaims) for (const sourceId of claim.source_ids) {
  const source = newSources.find((row) => row.id === sourceId);
  must(source, `H464 claim ${claim.id} references a source outside the batch.`);
  add(source.claims, claim.id);
}
sources.push(...newSources); claims.push(...newClaims);

const finalEvent = {
  id: FINAL_EVENT, event_date: '2019-09-24', known_since: '2019-09-24',
  title: '《AKBINGO!》最終回：節目回顧與31人「前しか向かねえ」最後演播室Live',
  kind: 'official_television_series_final_episode_listing_and_final_studio_performance',
  member_ids: [], member_names_ja: [],
  member_names_scope: 'Official archive gives a total of 31 studio performers but no names. The three alumni reflections are a separate media item and must not be treated as the final-episode cast.',
  source_ids: [SOURCE(0), SOURCE(1), SOURCE(2)], claim_ids: [CLAIM(0), CLAIM(1), CLAIM(2)],
  verification_status: 'official NTV episode archive directly opened; Team 8 official pre-broadcast notice; contemporaneous J-CAST retrospective clarifies title lineage and calendar date',
  actual_attendance: 'Player viewing is unknown. The official episode archive records a 31-person final studio live but does not enumerate the performers.',
  playability: 'research_only; a player may have followed the late-night show as a child, discovered it through clips or peers, watched the finale if the local broadcaster carried it and their schedule allowed, skipped it for sleep/work/family, or encountered it later through lawful archives or discussion. Region-by-region carriage and catch-up access are unknown; no route is mandatory.',
  scope_note: 'NTV programme listing date is 2019-09-24, while the regular 24:59 slot and next-day report place the actual clock time at 2019-09-25 00:59 JST. Distinguish the AKB1じ59ふん！/AKB0じ59ふん！ predecessor titles from AKBINGO! beginning in October 2008. Do not infer named performers, local affiliate availability, recording/catch-up rights, viewing or a universal farewell reaction.',
  access: {
    programme_listing_date: '2019-09-24',
    weekly_slot: 'Tuesday 24:59 JST; the clock-time slot crosses into 2019-09-25 00:59 JST',
    official_regional_caveat: 'Some regions excluded; specific affiliate-by-affiliate 2019 coverage not established.',
    episode_format_as_described: '11.5-year programme history and member moments; final comments; final studio performance',
    last_studio_live_song: '前しか向かねえ',
    last_studio_live_member_count: 31,
    last_studio_live_member_names: 'not listed in the opened official episode page',
    predecessor_titles: [
      { title: 'AKB1じ59ふん！', period: '2008-01 to 2008-03', source_type: 'contemporaneous retrospective' },
      { title: 'AKB0じ59ふん！', period: '2008-04 to 2008-09', source_type: 'contemporaneous retrospective' },
      { title: 'AKBINGO!', period: 'from 2008-10', source_type: 'contemporaneous retrospective' },
    ],
    player_viewing: 'unknown', local_affiliate_schedule: 'unknown', lawful_later_access: 'not researched in this batch',
  },
};
const echoEvent = {
  id: ECHO_EVENT, event_date: '2019-09-24', known_since: '2019-09-24',
  title: '前田敦子・大島優子・小嶋陽菜：最終回前公開的前成員節目回顧',
  kind: 'former_members_attributed_media_reflections_ahead_of_group_programme_finale',
  member_ids: ['akb-person:6df6b6046973', 'akb-person:1cf17106cc30', 'akb-person:d49b6f930135'],
  member_names_ja: ['前田敦子', '大島優子', '小嶋陽菜'],
  member_names_scope: 'Three former members quoted in a separate Smart FLASH interview republished before the final broadcast; none is asserted to be among the final-episode 31 performers.',
  source_ids: [SOURCE(3)], claim_ids: [CLAIM(3)],
  verification_status: 'contemporaneous attributed interview republication directly opened; reflections paraphrased and kept separate from final episode as-run cast',
  actual_attendance: 'Not applicable to the article; it does not establish a player’s viewing or any member appearing in the finale.',
  playability: 'research_only; a returning or later-arriving fan might encounter these alumni recollections as an archival echo. Reading them is optional and does not establish shared fan sentiment.',
  scope_note: 'Published 2019-09-24 before the broadcast slot. The three speakers were former members by this date. Paraphrase their public recollections only; do not invent personal reactions, private motives or member-to-player exchanges.',
  access: { publication_time: '2019-09-24 19:21 JST', original_publication: 'Smart FLASH / 週刊FLASH 2019年10月8日号, as identified by Livedoor republication', alumni_are_final_episode_cast: false },
};
events.push(finalEvent, echoEvent);

const memberRows = [
  ['maeda', 1, '1期生', 'akb-person:6df6b6046973', '前田敦子', '她回顧節目開播初期未能到場、以等身大立牌代替，並感謝製作團隊令成員個性被看見。', 'AKB48を卒業した2012年後の2019年回顧であり、2019年現役活動や最終回出演を意味しない。'],
  ['oshima', 2, '2期生', 'akb-person:1cf17106cc30', '大島優子', '她回顧節目讓自己學習團體與綜藝，也把在節目中嘗試與成長的經驗視作珍貴記憶。', 'AKB48を卒業した2014年後の2019年回顧であり、2019年現役活動や最終回出演を意味しない。'],
  ['kojima', 1, '1期生', 'akb-person:d49b6f930135', '小嶋陽菜', '她回顧節目讓大團體中的成員有被發掘、獲得機會的場域，並提到粉絲仍在SNS談論過往出演。', 'AKB48を卒業した2017年後の2019年回顧であり，SNS回憶只屬受訪者觀察，不代表所有粉絲。'],
].map(([slug, generation, cohort, member_id, member_name_ja, participation_role, member_year_count_reason]) => ({
  id: `akb15-member-h464-akbingo-alumni-reflection-${slug}`, generation, cohort, member_id, member_name_ja,
  event_date: '2019-09-24', event_year: 2019, announcement_date: null, known_since: '2019-09-24',
  kind: 'former_member_media_reflection_about_program_before_final_broadcast',
  topic_group: '2019_akbingo_finale_alumni_media_reflections', related_event_id: ECHO_EVENT, related_event_ids: [ECHO_EVENT, FINAL_EVENT],
  source_ids: [SOURCE(3)], claim_ids: [CLAIM(3)],
  verification_status: 'Attributable public reflection in a contemporaneous Smart FLASH interview republished by Livedoor; former-member status verified by existing chronology; not a final-episode cast record.',
  content_sensitivity: 'public_attributed_media_reflection; no private relationship or individual fan reaction inferred',
  member_year_counted: false,
  research_target_tier: 'archival former-member echo; excluded from 2019 active AKB48 member-year topic target',
  participation_role, playability: 'research_only; may appear as an optional archival perspective for a returning or later-arriving fan, not as a live encounter or evidence of a personal bond.',
  date_precision: 'date shown by the Livedoor republication; the original magazine issue is identified but its separate publication time is not established here.',
  scope_note: 'This is a former-member retrospective, not a 2019 AKB48 membership activity, final-broadcast performer credit, fan consensus, or dialogue with the player.',
  member_year_count_reason,
}));
members.push(...memberRows);
coverage.counts.source_member_event_candidate_rows = members.length;
summary.member_year_coverage.source_member_event_candidate_rows = members.length;

const matrixRow = {
  id: 'H464', subject: '《AKBINGO!》最終回、播出地域／深夜時段與前成員回顧',
  year_range: '2008-01 to 2019-10', claim_ids: newClaims.map((claim) => claim.id), claim_source: P.claims,
  research_status: 'Four sources / four claims / two group events and three named former-member retrospective rows. Official episode archive records the final listing and 31-person「前しか向かねえ」studio live but gives no performer names; Team 8 notice gives the 24:59 slot and a generic regional exception; J-CAST distinguishes predecessor-title dates; a Livedoor republication attributes reflections to three alumni. Zero new identities, active member-years or date-presence facts. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Represent finale access through era-specific age, local broadcast availability, late-night schedule, work/school/family constraints and later optional recall. Keep the programme listing date 2019-09-24 distinct from the 24:59 slot crossing to 2019-09-25; distinguish predecessor titles from AKBINGO! from October 2008. Allow watch, miss, skip, record only where actually available, or discover later. Never invent a local affiliate schedule, named final cast, catch-up access, personal viewing or universal fan response. Keep the three named alumni recollections as dated former-member media echoes, excluded from 2019 active-year counts and separate from the 31 performers. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...newSources.map((source) => P.sources + '#' + source.id), P.events + '#' + FINAL_EVENT, P.events + '#' + ECHO_EVENT, ...memberRows.map((row) => P.members + '#' + row.id)],
  note: 'Unknown: individual cast names among the 31, exact affiliate carriage, audience/ratings, lawful later archive availability, player viewing, and whether any player followed the show during childhood or later. The former-member interview is an attributed recollection, not a fan survey.',
};
matrix.rows.unshift(matrixRow);
matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = readText(P.validator);
const priorAllowLists = validator.match(/'H463'\]/g) || [];
must(priorAllowLists.length > 0, 'H464 could not find an H463 latest-batch allowlist.');
validator = validator.replaceAll("'H463']", "'H463','H464']");
const h464Check = [
  "check('H464 distinguishes AKBINGO! finale listing, late-night slot, series lineage and alumni retrospectives',()=>{",
  ` const fin=groupEvents.find(x=>x.id==='${FINAL_EVENT}'),echo=groupEvents.find(x=>x.id==='${ECHO_EVENT}'),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h464-')),row=historyMatrix.rows.find(x=>x.id==='H464'),report=readFileSync(resolve(root,'${P.report}'),'utf8'),ids=['akb-person:6df6b6046973','akb-person:1cf17106cc30','akb-person:d49b6f930135'];`,
  ` requireValue(Array.from({length:4},(_,i)=>sourceIds.has('AKB15-S'+(1966+i))).every(Boolean)&&Array.from({length:4},(_,i)=>claimIds.has('AKB15-C'+(2056+i))).every(Boolean)&&fin&&echo&&rows.length===3,'H464 source, claim, event and alumni reflection rows are complete.');`,
  ` requireValue(fin.event_date==='2019-09-24'&&fin.access.weekly_slot.includes('24:59')&&fin.access.weekly_slot.includes('2019-09-25 00:59')&&fin.access.official_regional_caveat.includes('Some regions')&&fin.access.last_studio_live_song==='前しか向かねえ'&&fin.access.last_studio_live_member_count===31&&fin.member_ids.length===0&&fin.access.last_studio_live_member_names.includes('not listed'),'H464 separates the listing date, clock-time rollover, generic regional exception and unnamed 31-person performance.');`,
  ` requireValue(echo.member_ids.join('|')===ids.join('|')&&rows.every(x=>x.member_year_counted===false&&x.related_event_id==='${ECHO_EVENT}'&&x.source_ids.includes('AKB15-S1969'))&&rows.every(x=>x.member_year_count_reason.includes('2019'))&&new Set(rows.map(x=>x.member_name_ja)).size===3,'H464 keeps the three named speakers as former-member retrospectives excluded from 2019 active-year coverage.');`,
  ` requireValue(row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&researchSummary.h464_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1272&&memberRosterRegister.date_evidence.length===3524&&historyMatrix.counts.rows===452&&historyMatrix.counts.checks===451&&historyMatrix.counts.gap===434,'H464 remains research-only with no new identity, active year or date evidence; frozen runtime/save/replay remain unchanged.');`,
  '});',
].join('\n');
const marker = '\nconst result = {';
must(validator.lastIndexOf(marker) !== -1, 'H464 validator insertion point missing.');
validator = validator.slice(0, validator.lastIndexOf(marker)) + '\n' + h464Check + '\n' + validator.slice(validator.lastIndexOf(marker) + 1);

const report = [
  '# H464｜《AKBINGO!》最終回：節目記憶、深夜播出與三位前成員回顧', '',
  '## 可核實的節目紀錄', '',
  '- 日本テレビ官方節目檔案把最終回列作「2019年9月24日放送」，描述節目回顧11年半的歷程與成員名場面、聽取成員最後的本音，並記錄最後演播室Live由31人演唱「前しか向かねえ」。頁面沒有列出31人名單，所以本研究不把當屆選拔或預告名單猜作完整演出者。',
  '- AKB48 Team 8官方公告寫明《AKBINGO!》平日播出時段為星期二24:59，部分地域除外，並預告9月24日最終回。按日本時間時鐘換算，24:59即翌日00:59；J-CAST在10月1日回顧中亦把最終回記為2019年9月25日凌晨。資料以官方節目頁的「節目日期」和實際跨日播出時刻分開記錄。',
  '- 同一篇J-CAST同期回顧把節目沿革分為《AKB1じ59ふん！》（2008年1至3月）、《AKB0じ59ふん！》（2008年4至9月）及2008年10月啟用的《AKBINGO!》名稱。日本テレビ頁以2008年1月作整條節目脈絡的起點；不能把這個系列起點說成《AKBINGO!》名稱自1月已播出。',
  '- 最終回播出前，Smart FLASH訪問由Livedoor轉載，刊出前田敦子、大島優子、小嶋陽菜三位畢業成員的回顧。訪問分別談到成員個性被節目呈現、自己從節目學習與成長，以及大型團體中有人被發掘的機會；小嶋亦提及她觀察到粉絲仍在SNS談論昔日片段。這些是三位受訪者的事後記憶，不代表全體成員或飯圈，也不表示三人在最後一回出演。',
  '', '## 玩家遭遇構想（research-only，未接入遊戲）', '',
  '### 「我那時候看過，還是長大後才補到？」', '',
  '同一個最終回可由不同人生階段遇見：小學生／中學生可能因家中晚間作息而只聽同學提起某個單元；大學生或上班族可能在星期二夜班、通勤或隔日早班間衡量是否守候；外地玩家先確認當年本地電視台是否播出；多年後回坑者則可把節目史、訪問與自己的舊記憶拼起來。這些是可選的玩家處境，不是史實斷言。',
  '- **守候播出**：只有在玩家當年所在地確有播出、年齡與家人作息允許，而且當晚沒有工作／上學衝突時，才可走到觀看遭遇。完成觀看會留下節目記憶；不代表必然成為粉絲。',
  '- **睡眠或工作優先**：夜班、早班、考試、照顧家人，或只是想休息，都可選擇不看；之後是否從朋友談話、新聞或自己找到的合法回看材料得知內容，仍是另一個條件分支。現有來源沒有證明當年各地播映、錄影或回放服務，因此遊戲不可保證補看入口。',
  '- **錯過地上波**：官方只說「部分地域除外」，沒有列出本批可核的完整地方電視台名單。玩家可以遇上「本地沒有播出／無法確認」的未知狀況，走向朋友口述、同人討論或放下話題；不可把所有日本地區或海外玩家一概判為可看／不可看。',
  '- **回憶回響**：多年後讀到三位前成員各自的訪問，再決定把這檔節目當成某個世代的入坑入口、綜藝記憶，或一段自己沒有參與的歷史。回顧可增添記憶深度，但沒有消費門檻、成員私人好感或「所有人都哭了」的必然結果。',
  '', '這些情境、資源變化、記憶標籤及分支合流目前只是設計草案。H464只完成研究索引，沒有把事件接入runtime，亦沒有進行遊戲實玩。',
  '', '## 本批資料與邊界', '',
  '- 4個來源／4項主張／2筆群體事件／3筆前成員回顧候選。三筆成員列全標示 `member_year_counted=false`，不增加2019年AKB48現役人年；沒有新增身份、日期presence或新在籍區間。',
  '- 名冊顯示前田敦子2012年、大島優子2014年、小嶋陽菜2017年離隊；2019年的訪問當作畢業後回顧保存，並與最終回31人分開。',
  '- 未知：31名演出者姓名、每個都道府縣的實際播出表、收視與觀眾規模、海外播出、玩家當年收看、可合法補看平台及節目逐項實際播放流程。',
  '- 套用後待跑指定研究驗收器；驗收僅覆蓋研究資料與凍結v0.11完整性，不代表runtime、存檔、replay或瀏覽器實玩。',
  '', '## 來源', '', ...urls.map((url, i) => `- ${SOURCE(i)}：${url}`),
].join('\n');

const totals = {
  sources: sources.length, claims: claims.length, groups: events.length, members: members.length,
  identities: coverage.members.length, years: coverage.member_years.length, dates: roster.date_evidence.length,
  matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap,
};
const progressBlock = [
  '## H464｜《AKBINGO!》最終回與前成員回顧（研究已寫入，驗收待跑）', '',
  '- 新增4來源／4主張／2群體事件／3筆已畢業成員回顧列；回顧列均不計入2019年現役人年。沒有新增身份、人年或日期presence。',
  '- 區分官方節目日期2019-09-24、星期二24:59跨日為9月25日00:59、節目系列前身與《AKBINGO!》標題啟用時間；官方記錄31人演唱「前しか向かねえ」但未列姓名。',
  '- 總庫：' + totals.sources + '來源／' + totals.claims + '主張／' + totals.groups + '群體事件／' + totals.members + '成員候選；' + totals.identities + '身份／' + totals.years + '已知人年（分母unknown）／' + totals.dates + '日期；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap。research-only。',
  '- 下一步：跑指定研究驗收器；若通過，再沿2019時間線找不同題材。詳見[H464研究稿](' + P.report + ')。',
].join('\n');
const prepend = (path, block) => {
  const original = readText(path), eol = original.includes('\r\n') ? '\r\n' : '\n';
  text(path, block.replace(/\n/g, eol) + eol + eol + original);
};

text(P.report, report + '\n');
prepend(P.progress, progressBlock); prepend(P.tasks, progressBlock);
prepend(P.readme, '# H464研究進度｜AKBINGO!最終回與畢業成員回顧\n\n' +
  '4 sources / 4 claims / 2 group rows / 3 former-member retrospective candidates (0 counted active-year topics). ' +
  totals.sources + ' / ' + totals.claims + ' / ' + totals.groups + ' / ' + totals.members + '; ' + totals.identities +
  ' identities / ' + totals.years + ' known point-years (denominator unknown) / ' + totals.dates + ' date facts; matrix ' +
  totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap. Research-only; validator pending.');
prepend(P.index, '## H464｜《AKBINGO!》最終回、深夜播出與前成員回顧（驗收待跑）\n\n' +
  '- 4來源／4主張／2群體事件／3筆已畢業成員回顧列（0計入2019現役人年）；節目頁列31人與「前しか向かねえ」但不列姓名，官方時段24:59跨至9月25日，地方播出與個人收看unknown。總庫' +
  totals.sources + '／' + totals.claims + '／' + totals.groups + '／' + totals.members + '；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap；research-only。詳見[H464研究稿](' + P.report + ')。');

const inventory = readText(P.inventory);
text(P.inventory, [
  '## H464來源｜《AKBINGO!》最終回、播出時段與前成員回顧（AKB15-S1966–S1969）', '',
  '| ID | 來源 | URL | 層級與限制 |', '|---|---|---|---|',
  '| AKB15-S1966 | 日本テレビ官方最終回節目檔案 | ' + urls[0] + ' | A；節目日期列2019-09-24，31人「前しか向かねえ」；未列完整名單。 |',
  '| AKB15-S1967 | AKB48 Team 8官方最終回預告 | ' + urls[1] + ' | A；確認星期二24:59及部分地域除外；不列地方台清單。 |',
  '| AKB15-S1968 | J-CAST同期節目沿革回顧 | ' + urls[2] + ' | B；區分三個節目標題時段及9月25日凌晨最終回。 |',
  '| AKB15-S1969 | Livedoor轉載Smart FLASH三位畢業成員回顧 | ' + urls[3] + ' | B；前成員歸因訪問，非最終回演出名單或粉絲調查。 |',
].join('\n') + '\n\n' + inventory);

let handoff = readText(P.handoff);
const handoffStart = handoff.indexOf('## Latest checkpoint — H463');
const handoffEnd = handoff.indexOf('## Previous checkpoint — H462', handoffStart);
must(handoffStart >= 0 && handoffEnd > handoffStart, 'H464 cannot locate the current H463 handoff block.');
handoff = handoff.slice(0, handoffStart) +
  `## Latest checkpoint — H464 (research applied; validator pending)\n- Backup: ${backup}.\n` +
  `- Sources S1966–S1969 / claims C2056–C2059; two group rows and three alumni retrospective rows excluded from 2019 active-year topic counts; zero new identities, member-years or date facts.\n` +
  `- Totals: ${totals.sources} sources / ${totals.claims} claims / ${totals.groups} group rows / ${totals.members} member candidates; ${totals.identities} identities / ${totals.years} point-years (denominator unknown) / ${totals.dates} dates; matrix ${totals.matrixRows} / ${totals.matrixChecks} / ${totals.matrixGaps} gap.\n` +
  `- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n` + handoff.slice(handoffEnd);
text(P.handoff, handoff);
let debug = readText(P.debug);
const debugStart = debug.indexOf('## Current checkpoint — H463');
const debugEnd = debug.indexOf('## Previous checkpoint — H462', debugStart);
must(debugStart >= 0 && debugEnd > debugStart, 'H464 cannot locate the current H463 debug block.');
debug = debug.slice(0, debugStart) +
  `## Current checkpoint — H464 (research applied; validator pending)\n- Backup: ${backup}.\n` +
  '- S1966–S1969 / C2056–C2059; two group events, three former-member reflections excluded from active-year counts; zero new identities/point-years/date facts.\n' +
  '- Pending designated research validator only. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n' + debug.slice(debugEnd);
text(P.debug, debug);

Object.assign(summary, {
  latest_research_batch: 'H464', latest_batch: 'H464', latest_research_batch_date: '2026-11-17', latest_batch_runtime_changed: false,
  h464_runtime_changed: false, h464_sources_added: 4, h464_claims_added: 4, h464_group_events_added: 2,
  h464_member_rows_added: 3, h464_member_rows_counted: 0, h464_identities_added: 0, h464_point_years_added: 0, h464_date_facts_added: 0,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: members.length,
  known_verified_member_year_records: coverage.member_years.length, member_date_evidence_facts: roster.date_evidence.length,
  latest_batch_sources_added: 4, latest_batch_claims_added: 4, latest_batch_group_events_added: 2, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 3, latest_batch_member_event_rows_added: 3, latest_batch_member_event_candidates_added: 3,
  latest_batch_member_event_candidates_counted: 0, latest_batch_member_years_added: 0, latest_batch_member_years_updated: 0,
  latest_batch_member_names: ['前田敦子', '大島優子', '小嶋陽菜'], latest_batch_new_member_year_names: [],
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 0, latest_batch_identity_records_added: 0,
  latest_batch_member_event_rows_promoted: 0, latest_batch_existing_member_rows_enriched: 0,
  latest_batch_counts: {
    sources: 4, claims: 4, group_events_added: 2, group_events_updated: 0, member_event_rows_added: 3,
    member_event_candidates_added: 3, member_event_candidates_counted: 0, scheduled_only_member_candidates: 0,
    identity_unresolved_name_only_candidates: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0,
    date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0,
  },
  latest_batch_note: 'H464 records the NTV AKBINGO! finale archive and 24:59 regional-access caveat, distinguishes the 2008 predecessor titles from AKBINGO!, and stores three attributed former-member reflections as optional archival echoes excluded from 2019 active-year counts. No named 31-person cast or individual viewing is inferred.',
  latest_research_batch_note: 'H464 separates programme date from the next-day 24:59 clock slot and documents two group media events plus three alumni recollection candidates; all remain research-only.',
  latest_research_batch_counts: {
    sources: 4, claims: 4, group_events_added: 2, group_events_updated: 0, member_event_rows_added: 3,
    member_event_candidates_added: 3, member_event_candidates_counted: 0, scheduled_only_member_candidates: 0,
    member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
    date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0,
  },
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H464; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
});
put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, members);
put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix); text(P.validator, validator);
console.log(JSON.stringify({ batch: 'H464', backup, sources: sources.length, claims: claims.length, groupEvents: events.length,
  memberCandidates: members.length, countedMemberYearRows: memberRows.filter((row) => row.member_year_counted).length,
  identities: coverage.members.length, memberYears: coverage.member_years.length, dateEvidence: roster.date_evidence.length,
  matrix: matrix.counts, researchOnly: true }, null, 2));

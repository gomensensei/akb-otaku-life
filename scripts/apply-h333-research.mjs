import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  memberEvents: `${corpus}/member-events.json`, coverage: `${chronology}/member-year-coverage.json`,
  roster: `${chronology}/member-roster-register.json`, matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
assert(data.sources.length === 1402 && data.claims.length === 1410 && data.events.length === 1084 && data.memberEvents.length === 4036, 'H333 corpus baseline changed; reconcile before applying.');
assert(data.coverage.counts.known_verified_member_year_records === 991 && data.coverage.counts.verified_member_year_denominator === null && data.roster.counts.member_date_evidence_facts === 2603, 'H333 shared identity/year/date baseline changed.');
assert(data.matrix.counts.rows === 320 && data.matrix.counts.checks === 319 && data.matrix.counts.gap === 303 && data.summary.latest_research_batch === 'H332', 'H333 matrix/latest batch baseline changed.');

const ids = {
  sources: ['AKB15-S1404','AKB15-S1405'], claims: ['AKB15-C1411','AKB15-C1412'],
  mobileEvent: 'akb-2010-ann-mobile-radio-content-launch', memoryEvent: 'akb-2018-ann-400th-listener-memory-retrospective',
  topic: 'akb_2010_ann_mobile_radio_and_captains_free_talk', matrix: 'H333',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/5697',
  'https://www.allnightnippon.com/akb/akb_blog/20180503-19369/',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H333 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => [ids.mobileEvent,ids.memoryEvent].includes(row.id)) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H333 claim, event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => row.topic_group === ids.topic), 'H333 member topic already exists.');
const names = ['高橋みなみ','秋元才加','柏木由紀'];
const slugs = ['takahashi-minami','akimoto-sayaka','kashiwagi-yuki'];
const identities = names.map((name) => {
  const member = data.coverage.members.find((row) => row.name_ja === name);
  const year = data.coverage.member_years.find((row) => row.member_id === member?.id && row.year === 2010);
  const prior = data.memberEvents.find((row) => row.member_id === member?.id);
  assert(member && year && prior, `H333 requires existing canonical identity and 2010 member-year for ${name}.`);
  assert(!year.counted_topic_ids.includes(ids.topic), `H333 duplicate counted topic for ${name}.`);
  assert(!member.membership_intervals_verified.some((row) => row.activity_presence_at === '2010-04-09' && row.source_ids.includes(ids.sources[0])), `H333 date presence already exists for ${name}.`);
  return { member, year, prior };
});

const sourceRows = [
  {
    id: ids.sources[0], title: 'AKB48官方公告：オールナイトニッポンモバイル配信開始與48個人檔案', url: urls[0],
    published_at: '2010-04-09', publication_date_status: 'Official AKB48 news page directly displays 2010-04-09; no time or timezone is shown.', retrieved_at: '2026-11-16',
    source_level: 'A_official_group_announcement_of_mobile_radio_launch_directly_opened',
    observed_via: 'Directly opened AKB48 official notice dated 2010-04-09. It says the new AKB48 All Night Nippon programme starts Friday late-night 25:00, and that Mobile 1242 begins distributing the first individual seven-minute programme for each of 48 AKB48 members on the same date. Each individual file costs ¥105 tax-included. Three named team captains—高橋みなみ, 秋元才加 and 柏木由紀—also have a free group talk. The announcement says only a member reaching 1,000 downloads can handle a second file. This is the published format/threshold, not evidence of actual downloads, later file delivery, listener access or member outcomes.',
    content_sensitivity: 'Public media-release terms and named group work; no individual download data.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0]],
    retrieval_status: 'Direct official AKB48 announcement opened, including date, time, file format, price, captains and second-file threshold; the linked historical Mobile 1242 playback page was not reviewed.',
  },
  {
    id: ids.sources[1], title: 'ニッポン放送官方第400回回顧：第一回音源與聽眾記憶', url: urls[1],
    published_at: '2018-05-03', publication_date_status: 'The official All Night Nippon page is dated 2018-05-03; it describes the 400th broadcast but does not state its exact on-air date.', retrieved_at: '2026-11-16',
    source_level: 'A_official_radio_program_retrospective_directly_opened',
    observed_via: 'Directly opened Nippon Broadcasting System AKB48 All Night Nippon official programme report. The page dated 2018-05-03 identifies the programme as its 400th broadcast, invites email memories from long-time, returning and recent listeners, and says archival audio from the first broadcast on 2010-04-09 was played. It documents the programme’s retrospective framing and a memory-request segment, not the number or demographic of all listeners, a response rate, or any one fan’s actual life history.',
    content_sensitivity: 'Public programme retrospective and aggregate mail-theme description; no listener identity copied.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[1]],
    retrieval_status: 'Direct official All Night Nippon programme report opened; it names five guests for the 400th retrospective but supplies no listener identities or population survey.',
  },
];
const claimRows = [
  {
    id: ids.claims[0],
    claim: 'AKB48官方於2010-04-09公布，ニッポン放送新節目「AKB48のオールナイトニッポン」於星期五深夜25:00開始；同日Mobile 1242推出當時Team A/K/B共48名成員各自的第一個7分鐘「オールナイトニッポンモバイル」檔案，每檔105円含稅。高橋みなみ、秋元才加、柏木由紀三位Team Captain另有免費談話；第二檔只安排給達到1,000次下載的成員。公告沒有列48個人完整姓名與實際下載數，也不證明特定玩家下載、有人達標或第二檔實際發布。',
    source_ids: [ids.sources[0]], event_date: '2010-04-09', known_since: '2010-04-09', valid_from: null, valid_to: null,
    date_precision: 'Official notice is dated 2010-04-09 and gives the standard programme start as Friday late-night 25:00; exact transmission/timezone and mobile-site reach are not stated.',
    verification_status: 'Direct official group notice lists the dated start, 48 individual seven-minute mobile files, ¥105 tax-included per file, a free three-captain talk and the 1,000-download threshold for a second file.',
    claim_type: '2010_AKB_ANN_WEEKLY_RADIO_AND_MEMBER_MOBILE_FILE_LAUNCH', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal',
    content_sensitivity: 'Public audio-distribution product terms and group work.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The notice gives a count of 48 files, not their complete names or a verified roster. A 1,000-download rule is a stated eligibility threshold for a second file; no member’s actual download result, which people downloaded, later file release or conversion to private popularity is established. The free three-captain group talk is distinct from the 105-yen individual files. Mobile/carrier/device compatibility, region, overseas access and actual playback are unknown.',
    content_review_status: 'A fictional player may compare one 105-yen file with the free captain talk, listen later, skip spending, or miss the late-night show because of age, school, shift work, device or location. Do not require a purchase or sleep loss, and do not convert fictional downloads into claims about real historical thresholds. Research-only.',
  },
  {
    id: ids.claims[1],
    claim: 'ニッポン放送官方頁於2018-05-03發表第400回「AKB48のオールナイトニッポン」回顧，記述節目邀請一直收聽、曾回來收聽及最近才開始收聽的人投稿各自記得的場面，並在節目播放2010-04-09第一回的舊音源。這是官方節目對一個記憶投稿環節與舊音源播放的記錄，不是聽眾人口統計，也不代表每名老飯、新飯或回坑者的共同經歷。頁面刊登日不等於未經核實的第400回確切播出日期。',
    source_ids: [ids.sources[1]], event_date: '2018-05-03', known_since: '2018-05-03', valid_from: null, valid_to: null,
    date_precision: 'The official web report is dated 2018-05-03 and calls the episode the 400th broadcast; the exact radio on-air date is not shown on this page.',
    verification_status: 'Direct official broadcaster report describes the 400th-show listener-memory mail theme and says first-show audio dated 2010-04-09 was played.',
    claim_type: '2018_AKB_ANN_400TH_SHOW_LISTENER_MEMORY_RETROSPECTIVE', module: 'GROUP_PUBLIC_WORK_AND_FAN_MEMORY', sensitivity: 'normal',
    content_sensitivity: 'Public radio programme and mail-theme recap; no private fan identity.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The page gives no listener names, message count, response rate, rating, geography, or survey. Its categories (continuous, returning, recent listeners) are the official programme’s prompt, not a universal fan typology. It proves the programme revisited the first show in a 2018 retrospective, not that an individual player listened to either broadcast.',
    content_review_status: 'A fictional player may reconnect through an anniversary recollection years after the first show, remember a different era, or remain uninterested. The echo is optional and can return through a radio archive, friend or media note only if a future version separately verifies access. Research-only.',
  },
];

const memberRows = identities.map(({ member, year, prior }, index) => {
  const historicalKami8 = (year.assigned_priority_groups ?? []).includes('historical_kami8') || (member.research_priority_groups ?? []).includes('historical_kami8');
  const target = historicalKami8 ? 'historical_kami8_priority_8_topics' : prior.generation >= 1 && prior.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics';
  const role = 'Named as one of the three team captains whose free All Night Nippon Mobile talk was released with the 2010-04-09 launch.';
  return {
    id: `akb15-member-h333-ann-mobile-${slugs[index]}-2010-04-09`, generation: prior.generation, cohort: prior.cohort,
    member_id: member.id, member_name_ja: member.name_ja, event_date: '2010-04-09', announcement_date: '2010-04-09', known_since: '2010-04-09',
    kind: 'official_group_captains_mobile_radio_content_release', participation_role: role,
    topic_group: ids.topic, related_event_id: ids.mobileEvent, related_event_ids: [ids.mobileEvent], source_ids: [ids.sources[0]], claim_ids: [ids.claims[0]],
    verification_status: `AKB48 official notice dated 2010-04-09 names ${member.name_ja} as a team captain with a free talk distribution at the Mobile 1242 launch. This verifies the public group-work offering, not an individual download or listener interaction.`,
    content_sensitivity: 'public_group_radio_work; no actual listener or download data inferred',
    member_year_counted: true, research_target_tier: target,
    playability: 'research_only; actual file access, player playback, regional/device eligibility and historical download count are not verified or implemented.',
    date_precision: 'The official announcement and stated distribution start are both dated 2010-04-09; no exact time or playback result is given.',
    scope_note: `One shared 2010 mobile-radio launch topic for ${member.name_ja}, one of the three named captains on the free talk. This does not assert that a player listened, that every individual file worked on all devices, or that this raised private member affection.`,
  };
});
const groupEvents = [
  {
    id: ids.mobileEvent, generation: null, member_ids: memberRows.map((row) => row.member_id), member_names_ja: names,
    event_date: '2010-04-09', known_since: '2010-04-09', kind: 'akb48_ann_weekly_radio_and_mobile_member_audio_launch',
    source_ids: [ids.sources[0]], claim_ids: [ids.claims[0]],
    verification_status: 'AKB48 official announcement dated 2010-04-09 describes the Friday 25:00 programme launch, 48 individual mobile files, three named captain talks and the next-file threshold.',
    actual_attendance: 'not_applicable; radio programme and mobile-audio release. The announcement does not establish individual listeners, downloads or listener access.',
    playability: 'research_only; a fictional fan can compare a named/free group talk with a 105-yen seven-minute personal file, consider the 1,000-download threshold, listen later, skip or be unable to access. No purchase, download, threshold success or fan feeling is presumed.',
    scope_note: 'The 48-member file count is not a complete name roster. Keep the three named captains’ free group talk separate from each paid individual file. The 1,000-download condition for file two is an official rule, but member-specific historical counts and results remain unknown.',
  },
  {
    id: ids.memoryEvent, generation: null, member_ids: [], member_names_ja: [], event_date: '2018-05-03', known_since: '2018-05-03',
    kind: 'official_ann_400th_broadcast_listener_memory_retrospective', source_ids: [ids.sources[1]], claim_ids: [ids.claims[1]],
    verification_status: 'Nippon Broadcasting System’s official web report dated 2018-05-03 identifies the programme as its 400th broadcast and says the first-show audio from 2010-04-09 was replayed. The page does not give the 400th broadcast’s exact air date.',
    actual_attendance: 'not_applicable; official web report says listener memory messages were solicited, but gives no identities, volume, response rate or audience measure.',
    playability: 'research_only; offers a possible multi-year return or memory callback. No historical player is forced to be a continuous, returning or recent listener.',
    scope_note: 'Use 2018-05-03 as the report date, not an inferred 400th episode air date. Listener categories come from the programme’s mail prompt and do not define the whole fandom.',
  },
];

const reportPath = 'docs/research/akb-2010-ann-mobile-radio-and-2018-memory-callback-h333.md';
const report = `# H333｜2010「AKB48のオールナイトニッポン」與Mobile 1242：付費短音源、免費隊長談話及八年後的記憶回聲

**研究日期：2026-11-16｜資料狀態：AKB48與ニッポン放送官方資料已直讀；玩家收聽／下載故事仍research-only，未接runtime、存檔或replay。**

## 2010年4月9日：兩條收聽入口

AKB48官方公告寫明，星期五深夜25:00開始新節目「AKB48のオールナイトニッポン」。同日，ニッポン放送的「モバイル1242」推出當時Team A、Team K、Team B的48名成員各自第一個7分鐘mobile radio檔案，每檔105円（含稅）；高橋みなみ、秋元才加、柏木由紀三位隊長另有免費談話。官方還寫出後續門檻：只有達到1,000次下載的成員可擔任第二檔。這是清楚的「粉絲支持會影響下一份公開工作機會」機制；它不是私人好感、成員人氣排名或已知下載結果。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5697)

公告用「携帯サイト」及含稅價描述下載，但沒有完整48人名單、各人實際下載數、手機／電訊商相容、地域限制、海外資格或第二檔發布紀錄。故三名隊長可以連到有名的免費群體談話工作；其他48人個別音源只記作群體形式，不能憑人數生造名字，也不能稱其中某人真的達標。

## 2018年：第一回成為回憶素材

ニッポン放送官方網站在2018年5月3日的第400回回顧，邀請一直收聽、曾經離開後再回來、以及最近才開始收聽的人投稿記憶，並表示節目播放了2010年4月9日第一回的舊音源。這提供一條有證據的延後回響：同一個節目可在多年後讓玩家再次碰到早年歷史；但官方列出的投稿分類不是收聽人口調查，也不代表所有粉絲都有某種連續人生。[ニッポン放送官方第400回回顧](https://www.allnightnippon.com/akb/akb_blog/20180503-19369/)

該網頁日期是2018年5月3日，沒有寫第400回確切播出日；本稿把5月3日當網頁刊登日期，不推成節目air-date。網頁證明官方回顧提到舊音源，不證明2010年的玩家能保存或在2018年重聽。

## 可轉成的玩家遭遇（尚未實裝）

2010年的玩家可以選免費隊長談話、用105円下載某一人的短音源、暫時不花錢或完全不收聽；如果玩家因輪班、上課、照顧家人、收音設備、地域或語言而錯過深夜節目，也可多年後才讀到有人談起第一回。只有確定本地玩家選擇下載後，遊戲中的資源才應相應改變；低消費、不消費與不追蹤都可以保留。

官方的1,000次門檻可以成為明確但有限的遊戲事件條件；虛構玩家的一次購買不能聲稱改變歷史真實總數或保證成員獲得第二檔。若日後做成完整「按人選檔」UI，需先另外核對當時48人的可選姓名表；本批只核出總數與三名隊長，暫不生成48個選項。

## 入庫差異與限制

- 新增2份官方來源／2項主張／2個群體事件；另為三名具名隊長新增1個共享的2010公開音源題材及3筆日期presence。0新身份／人年；完整成員／人年分母仍unknown。
- 高橋みなみ、秋元才加、柏木由紀只被記為官方公告中的免費隊長談話，不推論個人下載數、私下感受或對玩家回應。其他45名檔案未逐名入表。
- 新增玩家遭遇、延後回響及消費因果仍research-only；未修改runtime／存檔／replay，凍結0.11未改。指定研究validator不等於遊戲已可玩。
`;

const matrixRow = {
  id: ids.matrix, subject: '2010 ANN／Mobile 1242個人音源門檻及2018年第400回第一回記憶回聲', year_range: '2010-04-09/2018-05-03',
  claim_ids: ids.claims, claim_source: files.claims,
  research_status: 'AKB48官方直讀2010公告列週五深夜25:00新節目、48份7分鐘各人音源（每份105円）、三位隊長免費talk及第二檔1,000下載門檻；ニッポン放送2018-05-03官方回顧第400回時重播第一回舊音源並徵集長期、回坑、新聽眾回憶。無個別歷史下載結果或聽眾調查。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '保留免費隊長talk與每檔105円的7分鐘個人音源，第二檔須達1,000下載的官方條件，以及後來第400回的記憶回顧。玩家可付費選一份、選免費、略過或多年後才重遇舊音源；不得強迫消費、推定48個完整姓名／下載數／第二檔實際結果或玩家歷史收聽。三位隊長共用一個來源題材；資源因果、個人裝置／地域可用性及延後回響均未接runtime／存檔／replay。',
  evidence: [...ids.sources.map((id) => `${files.sources}#${id}`), ...ids.claims.map((id) => `${files.claims}#${id}`), ...[ids.mobileEvent,ids.memoryEvent].map((id) => `${files.events}#${id}`), `${files.memberEvents}#${ids.topic}`, reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'This is a well-sourced historical fan-support threshold and delayed callback, but not an implemented gameplay rule. Historical download totals and the 48-member name roster remain unknown here.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h333-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
copyFileSync(path.resolve(root, 'scripts/validate-r15-research.mjs'), path.join(backupDir, 'validate-r15-research.mjs'));

data.sources.push(...sourceRows); data.claims.push(...claimRows); data.events.push(...groupEvents); data.memberEvents.push(...memberRows);
const increments = new Map();
for (const row of memberRows) {
  const member = data.coverage.members.find((candidate) => candidate.id === row.member_id);
  const year = data.coverage.member_years.find((candidate) => candidate.member_id === row.member_id && candidate.year === 2010);
  member.member_event_candidates.push({
    id: row.id, event_date: row.event_date, event_year: 2010, kind: row.kind, topic_group: ids.topic,
    source_ids: [...row.source_ids], verification_status: row.verification_status, counted_toward_member_year_target: true,
  });
  member.event_count_by_verified_year['2010'] = (member.event_count_by_verified_year['2010'] ?? 0) + 1;
  year.counted_topic_ids.push(ids.topic); year.counted_topic_count = year.counted_topic_ids.length;
  const meets = year.counted_topic_count >= year.required_topic_count;
  year.coverage_status = meets ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  year.assigned_target_status = meets ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  member.membership_intervals_verified.push({
    activity_presence_at: '2010-04-09', valid_from: null, valid_to: null, source_ids: [ids.sources[0]],
    verification_status: `AKB48 official same-day notice names ${row.member_name_ja} for the free captain radio talk distributed at the Mobile 1242 launch; date-specific public work only, not a formal membership boundary or individual playback.`,
  });
  data.roster.date_evidence.push({
    member_id: row.member_id, cohort_label: row.cohort, cohort_path_labels: [row.cohort], fact_type: 'date_specific_public_activity_presence',
    date_value: '2010-04-09', date_precision: 'day', source_ids: [ids.sources[0]],
    status: `verified_named_group_radio_work_on_one_date_only; official launch notice names ${row.member_name_ja} among three captains with a free talk; no continuous membership inferred`,
    interpretation: row.participation_role,
  });
  increments.set(row.cohort, (increments.get(row.cohort) ?? 0) + 1);
}
for (const cohort of data.roster.cohorts) cohort.date_specific_presence_fact_count += increments.get(cohort.cohort_label) ?? 0;
data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.updated_at = '2026-11-16';
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length; data.roster.updated_at = '2026-11-16';
data.matrix.rows.push(matrixRow); data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only','not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
for (const key of ['sources','claims','events','memberEvents','coverage','roster','matrix']) write(files[key], data[key]);

const latest = 'H333: AKB48’s official 2010 notice records the Friday 25:00 radio start, 48 seven-minute mobile files at ¥105 each, a free three-captain talk and a 1,000-download condition for a second file. An official 2018 #400 retrospective revisits the first audio and solicits memories from long-time, returning and newer listeners. Adds three shared captain work topics; actual historical downloads, full roster and player listening remain unknown.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H333', latest_batch: 'H333', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: sourceRows.length, latest_batch_claims_added: claimRows.length,
  latest_batch_group_events_added: groupEvents.length, latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0,
  latest_batch_member_event_rows_added: memberRows.length, latest_batch_member_event_candidates_added: memberRows.length,
  latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0,
  latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: memberRows.length,
  latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: names,
  latest_batch_member_year_pairs: names.map((name) => `${name}@2010`), latest_batch_topic_counts: { [ids.topic]: memberRows.length },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H333 data ingested; run the permitted research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H333', additions: { sources: sourceRows.length, claims: claimRows.length, groupEvents: groupEvents.length, sharedMemberTopics: memberRows.length, identities: 0, personYears: 0, dateFacts: memberRows.length }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.memberEvents.length, identities: data.coverage.counts.unique_member_identity_records, personYears: data.coverage.counts.known_verified_member_year_records, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));

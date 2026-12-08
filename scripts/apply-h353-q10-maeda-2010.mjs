import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const memberId = 'akb-person:6df6b6046973';
const eventId = 'akb-2010-q10-maeda-first-serial-drama-heroine';
const candidateId = 'akb15-member-h353-maeda-q10-serial-drama-heroine-2010';
const topic = 'maeda_2010_q10_first_serial_drama_heroine_and_external_tv_entry';
const reportPath = 'docs/research/akb-2010-q10-maeda-prime-time-drama-entry-h353.md';
const S = ['AKB15-S1464', 'AKB15-S1465', 'AKB15-S1466'];
const C = ['AKB15-C1472', 'AKB15-C1473', 'AKB15-C1474'];
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`, memberEvents: `${corpus}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', report: reportPath,
};
const readJson = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const writeJson = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'report').map(([key, file]) => [key, readJson(file)]));

assert(data.sources.length === 1462 && data.claims.length === 1471 && data.events.length === 1107 && data.memberEvents.length === 4126,
  'H353 requires the validated H352 data baseline.');
assert(data.summary.latest_research_batch === 'H352' && data.summary.research_validation_passed === 356 && data.summary.research_validation_failed === 0,
  'H353 requires H352 at 356/356 PASS.');
assert(data.coverage.counts.unique_member_identity_records === 421 && data.coverage.counts.known_verified_member_year_records === 993 && data.coverage.counts.verified_member_year_denominator === null,
  'H353 must retain the unknown denominator and existing identities/year count.');
assert(data.roster.date_evidence.length === 2671 && data.matrix.counts.rows === 340 && data.matrix.counts.checks === 339 && data.matrix.counts.gap === 323,
  'H353 requires the synchronized H352 roster and matrix baseline.');
assert(!data.sources.some((row) => S.includes(row.id)) && !data.claims.some((row) => C.includes(row.id)) &&
  !data.events.some((row) => row.id === eventId) && !data.memberEvents.some((row) => row.id === candidateId) &&
  !data.matrix.rows.some((row) => row.id === 'H353') && !existsSync(path.resolve(root, reportPath)),
  'H353 identifiers or report already exist; do not duplicate.');

const member = data.coverage.members.find((row) => row.id === memberId && row.name_ja === '前田敦子');
const memberPath = member?.cohort_memberships?.find((row) => row.cohort_label === '1期');
const memberYear = data.coverage.member_years.find((row) => row.id === `${memberId}@2010`);
const cohort = data.coverage.cohorts.find((row) => row.cohort_label === '1期');
const rosterCohort = data.roster.cohorts.find((row) => row.cohort_label === '1期');
assert(member && memberPath && memberYear && cohort && rosterCohort, 'H353 requires Maeda’s existing canonical 1期 and 2010 records.');
assert(memberYear.counted_topic_count === 19 && memberYear.assigned_priority_groups.includes('historical_kami8') &&
  memberYear.required_topic_count === 8 && !memberYear.counted_topic_ids.includes(topic), 'H353 must append one distinct 2010 topic to Maeda’s existing year.');
assert(!data.events.some((row) => /Q10/.test(row.id)) && !data.memberEvents.some((row) => /q10/i.test(row.topic_group ?? '')),
  'A Q10 topic already exists in this corpus; deduplicate before proceeding.');

const sources = [
  {
    id: S[0], title: '放送ライブラリー「Ｑ１０（キュート）〔１〕」番組記録', url: 'https://www.bpcj.or.jp/program/detail/205898/',
    published_at: null, publication_date_status: 'No publication date for this archive entry is shown; directly opened on 2026-11-16.', retrieved_at: '2026-11-16',
    source_level: 'B_broadcast_archive_program_record_directly_opened',
    observed_via: 'Directly opened the Broadcast Program Library record for episode 1. It identifies Nippon TV (NTV), the first-episode broadcast slot as 2010-10-16 21:00–22:09, the series run as 2010-10-16 through 2010-12-11 with nine episodes, and 前田敦子 in the cast/synopsis as the girl/robot Q10. The archive record is not evidence of nationwide local coverage or of a particular viewer watching.',
    content_sensitivity: 'public_acting_role_and_broadcast_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[0]],
    retrieval_status: 'Directly opened; episode date, time, NTV channel, series run, episode count, and Maeda role are visible in the archive record.',
  },
  {
    id: S[1], title: '日本テレビ公式中國語節目頁「Q10」', url: 'https://www.ntv.co.jp/chinese/pc/2011/02/q10.html',
    published_at: null, publication_date_status: 'No publication date is shown. The /2011/02/ URL path is not treated as a verified publication date; directly opened on 2026-11-16.', retrieved_at: '2026-11-16',
    source_level: 'A_official_broadcaster_retrospective_program_page_directly_opened',
    observed_via: 'Directly opened the official NTV Chinese-language program page. It lists nine episodes, names Atsuko Maeda among performers and describes the Q10 premise. The page is an undated archive/translation and is not evidence that a Chinese-language version or the program itself was available to a 2010 Hong Kong, Taiwan, or overseas viewer.',
    content_sensitivity: 'official_retrospective_program_description', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[1]],
    retrieval_status: 'Official broadcaster page directly opened; nine episodes, cast including Maeda, and synopsis visible; page publication date unknown.',
  },
  {
    id: S[2], title: 'MANTANWEB「Q10：初回視聴率15.3％ 佐藤健が連ドラ初主演 AKB48前田敦子がロボットに」',
    url: 'https://mantan-web.jp/article/20101018dog00m200006000c.html', published_at: '2010-10-18T10:30:00+09:00',
    publication_date_status: 'Article page displays 2010-10-18 10:30 JST.', retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_news_report_directly_opened',
    observed_via: 'Directly opened contemporaneous MANTANWEB report: says the first episode aired on October 16, describes Maeda as the first heroine in a serial drama, states weekly Saturday 21:00 scheduling and a first-episode extension to 22:09, and attributes 15.3% average household audience rating in the Kanto region to Video Research. The rating is a regional household metric, not unique viewers, AKB fans, or evidence of any one player’s exposure.',
    content_sensitivity: 'public_work_and_attributed_regional_audience_metric', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[2]],
    retrieval_status: 'Directly opened; publication timestamp, broadcast completion, schedule, attributed role framing and Kanto household rating are visible.',
  },
];

const claims = [
  {
    id: C[0], claim: '放送ライブラリー收錄的日本電視台節目紀錄將《Q10》列為2010-10-16至2010-12-11播出的九集連續劇；第1集播出時段為2010-10-16 21:00–22:09，節目簡介及演出名單列前田敦子飾演Q10。這是播映／作品資料，不是收視地區全集或玩家實際收看證明。',
    source_ids: [S[0]], event_date: '2010-10-16/2010-12-11', known_since: '2010-10-16', date_precision: 'The archive identifies the series run and the first-episode start/end time; it does not provide every episode’s individual broadcast date.',
    verification_status: 'Directly opened broadcast archive program record; the page identifies NTV, the episode-one slot, nine-episode series span, cast and synopsis.',
    scope: 'Do not infer every episode was received in every Japanese prefecture or overseas, a local affiliate list, exact player viewing, or a formal employment/membership interval from the broadcast record.',
  },
  {
    id: C[1], claim: '日本電視台現行中國語節目頁將《Q10》列為九集，演出者包括前田敦子，並以機器人Q10進入高中生活為節目概要。頁面沒有刊出日期；它可供後來回顧作品，但不能證明2010年玩家已看過該頁、海外有播出或有中文字幕。',
    source_ids: [S[1]], event_date: '2010-10-16/2010-12-11', known_since: null, date_precision: 'Undated official retrospective program page; no publication date or 2010 foreign broadcast date is established.',
    verification_status: 'Directly opened official NTV Chinese-language program archive page; cast, episode count, and synopsis are visible.',
    scope: 'The language of this archive page is not evidence that a Chinese-language 2010 transmission or regional license existed. Do not backdate its publication or accessibility.',
  },
  {
    id: C[2], claim: 'MANTANWEB於2010-10-18報道《Q10》第1集已在10月16日播出，稱這是前田敦子首次擔任連續劇ヒロイン，並報首集關東地區平均世帶收視率15.3%（歸因Video Research）。該媒體描述及區域收視數字不代表全日本收視、獨立觀眾、AKB粉絲人數或玩家個人接觸。',
    source_ids: [S[2]], event_date: '2010-10-16', known_since: '2010-10-18', date_precision: 'The contemporaneous article is dated October 18 and reports the completed October 16 first broadcast.',
    verification_status: 'Directly opened contemporaneous MANTANWEB report; first-broadcast completion, attributed “first serial-drama heroine” framing and Kanto household rating are explicitly reported.',
    scope: 'Keep “first heroine” as MANTAN’s contemporary characterization. The 15.3% figure is a Kanto household rating attributed to Video Research; do not convert it to people, unique viewers, AKB fans, nationwide share, or a causal effect.',
  },
];

const event = {
  id: eventId, generation: null, member_ids: [memberId], member_names_ja: ['前田敦子'], event_date: '2010-10-16', known_since: '2010-10-16',
  kind: 'maeda_first_serial_drama_heroine_and_saturday_prime_time_series', source_ids: S, claim_ids: C,
  verification_status: 'Broadcast Program Library confirms the nine-episode NTV series run and first-episode slot; contemporaneous MANTAN reports that the first episode aired and calls this Maeda’s first serial-drama heroine role. NTV’s undated official Chinese archive page independently lists her in the cast. Regional reception and any player viewing remain unknown.',
  actual_attendance: 'A television broadcast is documented; no source establishes that any fictional player had a receivable local signal, watched the episode, or saw the later Chinese-language archive page.',
  playability: 'research_only; a player may encounter the drama only where the actual local schedule and household access permit, recognize Maeda from AKB, hear of the role from later Japanese media, miss it because of school/work/family time, prefer another interest, or never receive it. Overseas 2010 broadcast and subtitle availability are not established.',
  scope_note: 'This is one publicly documented acting-work topic for 前田敦子, not an AKB group performance and not proof of nationwide broadcast availability. The Saturday 21:00 schedule and Kanto 15.3% household rating are source-attributed only; neither establishes the player’s household or local reception. The NTV Chinese archive is undated and cannot be used as 2010 exposure. No private dialogue, fan consensus, member response to a player, episode-by-episode viewing, or future award callback is inferred.',
};

const memberEvent = {
  id: candidateId, generation: 1, cohort: '1期', member_id: memberId, member_name_ja: '前田敦子', event_date: '2010-10-16', known_since: '2010-10-16',
  kind: 'public_serial_drama_role_and_first_episode_broadcast',
  participation_role: '前田敦子 appeared in the NTV drama Q10 as its title character. The Broadcast Program Library lists her in the episode-one cast/synopsis; MANTAN contemporaneously described the role as her first serial-drama heroine role. This is recorded screen work, not physical attendance at a venue.',
  topic_group: topic, related_event_id: eventId, related_event_ids: [eventId], source_ids: S, claim_ids: C,
  verification_status: 'A broadcast archive and contemporaneous report establish the episode-one broadcast and Maeda’s public acting role. MANTAN’s “first heroine” label is retained as its media characterization; no audience access or player viewing is inferred.',
  content_sensitivity: 'public_acting_role_and_media_framing', member_year_counted: true,
  research_target_tier: 'historical_kami8_priority_8_topics',
  playability: 'research_only; a viewer in a receivable region may see Maeda in a Saturday drama outside AKB programming; a school/work shift, household TV schedule, another interest, regional schedule, or lack of overseas carriage may mean no live exposure. Later reports or archive discovery are separate and optional.',
  date_precision: 'First episode aired on 2010-10-16; the contemporaneous report naming the first-heroine framing and Kanto rating was published 2010-10-18. Neither establishes the viewer’s reception or a membership boundary.',
  scope_note: 'One date-specific public-work topic for 前田敦子 within her existing 1期 identity/year. Do not imply physical stage attendance, every-episode casting details beyond the source, a verified overseas broadcast, fan consensus, private feelings, or a formal AKB accession date.',
};

const report = `# H353｜《Q10》：前田敦子走進團體節目以外的星期六晚間劇

**研究日期：2026-11-16｜放送ライブラリー、日本電視台官方節目頁及MANTAN同期報道已直讀。**新增一個2010年具名公開演出題材，不新增身份或人年；故事與媒體接觸分支仍research-only。

## 史實：連續劇播映、角色與媒體描述分層

放送ライブラリー所收錄的《Q10》第1集節目紀錄標示：日本電視台（NTV）、2010年10月16日21:00–22:09；系列日期為10月16日至12月11日，共九集。其第一集簡介和演出名單列出前田敦子，劇中角色是標題人物Q10。這份節目檔案足以支持首集已播和公開演出工作，但沒有提供各地完整收視網、海外播出或任何玩家收看紀錄。[放送ライブラリー第1集檔案](https://www.bpcj.or.jp/program/detail/205898/)

日本電視台官方中國語節目頁同樣列九集、前田敦子及故事概要；頁面沒有可見刊出日期。網址中的「2011/02」不當作已核實刊日，亦不會把中國語頁面倒推成2010年香港、台灣或海外已有中文播映。[日本電視台官方Q10節目頁](https://www.ntv.co.jp/chinese/pc/2011/02/q10.html)

MANTAN於2010年10月18日刊出首集播出後報道，稱前田敦子首次擔任連續劇「ヒロイン」，並報告第1集關東地區平均世帶收視率15.3%，歸因Video Research。這是同期媒體描述和特定地區的世帶指標，不是全日本收視、獨立觀眾人數、AKB粉絲人數或角色本人被多少人注意。[MANTAN同期報道](https://mantan-web.jp/article/20101018dog00m200006000c.html)

## 成員軸：加入一項可追溯的個人演出，不寫私人反應

前田敦子已在AKB48 1期身份及2010人年紀錄內；本批新增一個與AKB團體演出不同的電視劇工作題材，沿用現有人年，不新增在籍日期或連續區間。她的2010年原有題材已超出歷代神8的八題研究參考線；本筆是新增的有來源工作紀錄，不代表需要繼續追高或每年填滿更多個人名場面。

## 可玩的原創遭遇草稿：晚飯後的電視，推し在演一個陌生角色

如果角色所在地當時有可收看的本地排播、家中可用電視和合適時段，週六晚21時可能偶然看到前田敦子在《Q10》演出的片段或首集；也可以先從10月18日的日文新聞標題知道她擔任連續劇ヒロイン。實際地方台排播、海外播出和字幕資訊未核，遊戲不得把這些渠道預設為每位日本居民或海外玩家都能接觸。

- **本來已是AKB粉絲：**可以把她的電視角色記作舞台／歌曲以外的新工作，繼續看、只看首集、等朋友提起，或覺得題材不合口味。
- **學生、輪班者或家庭照護者：**有機會因上課、夜班、家庭電視安排而錯過首播；之後遇到重播或報道才補看，也可以不再追。這些是角色條件分支，不是實際受訪者紀錄。
- **海外或非日語環境：**不能用日テレ官方中文回顧頁假定2010年已有中文播映。只有另有同時代地區播出證據，才可開相應的本地首播入口；否則可晚些透過資料回顧認識，或完全沒接觸。
- **選擇略過：**繼續看AKB節目、其他演員或另一種興趣，不會扣分；MANTAN所報收視率不會變成角色粉絲度或「全國都在看」的事件效果。

以上遭遇、玩家記憶與媒體接觸路線均屬創作設計，沒有接入runtime。真實角色／台詞不會被改寫成成員對玩家說話，也不推定玩家觀眾身份或前田敦子的私人感受。

## 入庫、驗收與缺口

- 新增3來源／3主張／1個媒體演出事件／1筆前田敦子年度題材／1筆2010-10-16日期限定公開工作證據；0新身份、0人年、0正式入退日期或連續區間。
- NTV官方中文頁刊出日未知；地方台與海外播出／字幕範圍未核；收視率僅保留關東世帶口徑。
- 故事仍research-only；runtime、存檔、replay及凍結0.11未改。
`;

const matrixRow = {
  id: 'H353', subject: '2010《Q10》：前田敦子首次連續劇ヒロイン工作與週六晚間媒體入口', year_range: '2010-10-16/2010-12-11',
  claim_ids: C, claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '放送ライブラリー與NTV官方節目頁確認九集系列、前田敦子演出與角色；MANTAN同期報導確認首集已播及其「連續劇初ヒロイン」媒體描述，並將15.3%標為關東地區Video Research世帶收視。只加前田敦子一筆2010-10-16公開工作題材／日期證據，沿用既有身份及人年。地方台範圍、香港／海外播出、字幕與玩家收看均未核。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '只在世界日曆到達首播或後續報道可得日期後，按角色所在地實際已核的電視渠道、家庭時段、語言、工作／上課／照護條件判斷能否接觸。可看首集、續看／停止、由日文報道先知、稍後補看、只記得AKB成員跨出演出、未接收、略過或轉看其他興趣。不得把關東15.3%世帶收視當全日本觀眾、粉絲人數或玩家效果；不得將NTV官方中文回顧頁倒灌成2010海外播映或字幕證據。前田敦子是公開角色演出，沒有玩家私人對話／好感。沒有runtime、存檔、replay或實玩驗收；凍結0.11不變。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${S[0]}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${S[1]}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${S[2]}`,
    ...C.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${candidateId}`,
    `data/research/2026-10-25-member-chronology/member-year-coverage.json#${memberId}@2010`,
    `data/research/2026-10-25-member-chronology/member-roster-register.json#${memberId}-2010-q10`,
    reportPath,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One sourced 2010 acting-work topic added to 前田敦子’s existing 1期 member-year; broadcast geography and player access remain unresolved. Research-only.',
};

const backup = path.resolve(root, 'output/r15/backups/h353-before-apply');
mkdirSync(backup, { recursive: true });
for (const file of Object.values(files)) if (existsSync(path.resolve(root, file))) copyFileSync(path.resolve(root, file), path.join(backup, path.basename(file)));

data.sources.push(...sources);
data.claims.push(...claims);
data.events.push(event);
data.memberEvents.push(memberEvent);
for (let i = 0; i < sources.length; i++) {
  const source = sources[i];
  for (const claimId of source.claims) {
    const claim = claims.find((row) => row.id === claimId);
    assert(claim.source_ids.includes(source.id), `${source.id}/${claimId} reference mismatch.`);
  }
}

member.source_ids = Array.from(new Set([...member.source_ids, ...S]));
member.event_count_by_verified_year['2010'] = (member.event_count_by_verified_year['2010'] ?? 0) + 1;
member.member_event_candidates.push({
  id: candidateId, event_date: '2010-10-16', event_year: 2010, kind: memberEvent.kind, topic_group: topic,
  source_ids: S, verification_status: memberEvent.verification_status, counted_toward_member_year_target: true,
});
memberYear.counted_topic_ids.push(topic);
memberYear.counted_topic_count += 1;
memberYear.coverage_status = 'meets_minimum_topic_target';
memberYear.assigned_target_status = 'meets_assigned_topic_target';
memberPath.source_ids = Array.from(new Set([...memberPath.source_ids, ...S]));
memberPath.verification_status.push('H353: Broadcast Program Library, NTV’s official program page and contemporaneous MANTAN coverage document 前田敦子’s Q10 acting work and first broadcast; no local or overseas viewer exposure inferred.');
cohort.member_event_candidate_record_count += 1;
cohort.member_event_candidate_ids.push(candidateId);

data.roster.date_evidence.push({
  member_id: memberId, cohort_label: '1期', cohort_path_labels: ['1期'], fact_type: 'date_specific_public_activity_presence',
  date_value: '2010-10-16', date_precision: 'day', source_ids: S, event_kind: memberEvent.kind, topic_group: topic,
  status: 'Broadcast Program Library lists 前田敦子 in the first episode of Q10, broadcast on NTV on 2010-10-16; MANTAN reports the broadcast on 2010-10-18.',
  interpretation: 'One date-specific recorded acting-work slice; this is not physical venue presence, proof of a particular viewer’s exposure, a formal accession date, or a continuous AKB48 membership interval.',
});
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.counts.full_member_year_denominator = null;
data.roster.counts.full_roster_denominator = null;
data.roster.updated_at = '2026-11-16';
rosterCohort.date_specific_presence_fact_count += 1;

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.known_verified_member_year_records = data.coverage.member_years.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = data.coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
data.coverage.counts.verified_member_year_denominator = null;
data.coverage.updated_at = '2026-11-16';

const priorMatrix = data.matrix.rows.find((row) => row.id === 'H352');
assert(priorMatrix, 'H352 matrix template missing.');
data.matrix.rows.push({ ...JSON.parse(JSON.stringify(priorMatrix)), ...matrixRow });
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

Object.assign(data.summary, {
  latest_research_batch: 'H353',
  latest_research_batch_note: 'H353 documents 前田敦子’s Q10 acting work and first broadcast from a broadcast archive, NTV’s official retrospective page, and contemporaneous MANTAN coverage. The Kanto 15.3% household rating is not a fan or unique-viewer count; regional and overseas access remain unknown.',
  latest_batch_sources_added: 3, latest_batch_claims_added: 3, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 1, sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, latest_batch_member_event_candidates_added: 1,
  known_verified_member_year_records: data.coverage.member_years.length, member_date_evidence_facts: data.roster.date_evidence.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap,
  history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  h353_sources_added: 3, h353_claims_added: 3, h353_group_events_added: 1, h353_member_event_candidates_added: 1,
  h353_member_years_added: 0, h353_date_evidence_facts_added: 1, h353_runtime_changed: false,
});
data.summary.member_years_meeting_assigned_topic_target = data.coverage.counts.member_years_meeting_assigned_topic_target;
data.summary.member_years_below_assigned_topic_target = data.coverage.counts.member_years_below_assigned_topic_target;
if (data.summary.member_year_coverage) {
  data.summary.member_year_coverage.known_verified_member_year_records = data.coverage.counts.known_verified_member_year_records;
  data.summary.member_year_coverage.verified_member_year_denominator = null;
  data.summary.member_year_coverage.unique_member_identity_records = data.coverage.counts.unique_member_identity_records;
  data.summary.member_year_coverage.member_years_meeting_assigned_topic_target = data.coverage.counts.member_years_meeting_assigned_topic_target;
  data.summary.member_year_coverage.member_years_below_assigned_topic_target = data.coverage.counts.member_years_below_assigned_topic_target;
  data.summary.member_year_coverage.source_member_event_candidate_rows = data.memberEvents.length;
}

writeJson(files.sources, data.sources); writeJson(files.claims, data.claims); writeJson(files.events, data.events); writeJson(files.memberEvents, data.memberEvents);
writeJson(files.coverage, data.coverage); writeJson(files.roster, data.roster); writeJson(files.matrix, data.matrix); writeJson(files.summary, data.summary);
writeFileSync(path.resolve(root, reportPath), `${report}\n`, 'utf8');
console.log(`H353 applied: +3 sources, +3 claims, +1 group event, +1 Maeda topic, +1 date fact, 0 new member-years; backup=${backup}`);

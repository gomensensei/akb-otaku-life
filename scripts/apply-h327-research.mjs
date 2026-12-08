import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`, memberEvents: `${base}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, roster: `${chronology}/member-roster-register.json`, staged: `${chronology}/staged-members.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const before = { sources: 1392, claims: 1400, events: 1078, memberEvents: 4014, identities: 421, years: 991, dateFacts: 2591, rows: 314, checks: 313, gaps: 297, latest: 'H326' };
assert(data.sources.length === before.sources && data.claims.length === before.claims && data.events.length === before.events && data.memberEvents.length === before.memberEvents, 'H327 baseline source corpus changed; reconcile before applying.');
assert(data.coverage.counts.unique_member_identity_records === before.identities && data.coverage.counts.known_verified_member_year_records === before.years && data.roster.counts.member_date_evidence_facts === before.dateFacts, 'H327 baseline identity/year/date counts changed; reconcile before applying.');
assert(data.matrix.counts.rows === before.rows && data.matrix.counts.checks === before.checks && data.matrix.counts.gap === before.gaps && data.summary.latest_research_batch === before.latest, 'H327 baseline matrix/latest batch changed; reconcile before applying.');

const ids = {
  source: 'AKB15-S1394', claim: 'AKB15-C1401', event: 'akb-2010-yonezawa-ameba-official-blog-launch-2010-05-18',
  topic: 'akb_2010_yonezawa_ameba_official_blog_launch', memberTopic: 'akb15-member-h327-yonezawa-blog-2010-05-18', matrix: 'H327',
};
const memberId = 'akb-person:a899b22c255e';
const memberName = '米沢瑠美';
const url = 'https://www.akb48.co.jp/news/detailpage/5601';
assert(!data.sources.some((row) => row.id === ids.source || row.url === url), 'H327 official page already exists; inspect before continuing.');
assert(!data.claims.some((row) => row.id === ids.claim) && !data.events.some((row) => row.id === ids.event) && !data.memberEvents.some((row) => row.id === ids.memberTopic) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H327 identifiers already exist; inspect before continuing.');
assert(!existsSync(path.resolve(root, 'docs/research/akb-2010-yonezawa-ameba-official-blog-launch-h327.md')), 'H327 report already exists; inspect instead of overwriting.');

const member = data.coverage.members.find((row) => row.id === memberId && row.name_ja === memberName);
const staged = data.staged.find((row) => row.id === memberId && row.name_ja === memberName);
const year = data.coverage.member_years.find((row) => row.member_id === memberId && row.year === 2010);
const cohort = data.coverage.cohorts.find((row) => row.cohort_label === '3期');
const rosterCohort = data.roster.cohorts.find((row) => row.cohort_label === '3期');
assert(member && staged && year && cohort && rosterCohort, 'H327 cannot resolve 米沢瑠美 in the unified member/year/cohort indexes.');
assert(year.counted_topic_count === 5 && year.required_topic_count === 5 && !year.counted_topic_ids.includes(ids.topic), 'H327 2010 member-year baseline changed; do not apply a duplicate or recalculate silently.');
assert(!member.membership_intervals_verified.some((row) => row.activity_presence_at === '2010-05-18' && row.source_ids?.includes(ids.source)), 'H327 date presence already exists.');

const source = {
  id: ids.source,
  title: 'AKB48官方：米沢瑠美 Ameba公式ブログ開始と公式バナー準備中のお知らせ',
  url,
  published_at: '2010-05-18',
  publication_date_status: 'Official news page directly displays 2010-05-18; no publication time or timezone is shown.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_contemporaneous_member_blog_launch_notice_directly_opened',
  observed_via: 'Directly opened AKB48 official notice. It says 米沢瑠美 began an Ameba official blog on that day. It also says work was in progress to add AKB48 members’ official-blog banners to Togablo, including 米沢’s blog, in response to fan requests; it asks readers to wait. The linked Ameba page returned a web-cache miss in this research pass, so no post text or independent access state is asserted. The notice does not establish when the banner work completed, that every member had a blog, how many fans requested it, or that any player read the blog.',
  content_sensitivity: 'Public official blog-start announcement and attributed generic fan-request context; no blog post, private correspondence, image or fan handle copied.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: 'Directly opened AKB48 official notice; blog-start and banner-work wording visible. Linked Ameba destination returned a cache miss and was not used as content evidence.',
};

const claim = {
  id: ids.claim,
  claim: 'AKB48官方新聞頁標示2010-05-18，稱米沢瑠美當日開始Ameba官方blog；同頁又稱包含她的AKB48成員官方blog banner正按粉絲請求進行加入「トガブロ」的作業，並請讀者稍候。這證明官方公告發布了blog開始及banner作業進行中的消息，不證明banner後來完成日期、所有成員均有blog、請求粉絲數、米沢其他文章內容或任何玩家實際閱讀。',
  source_ids: [ids.source],
  event_date: '2010-05-18',
  known_since: '2010-05-18',
  valid_from: null,
  valid_to: null,
  date_precision: 'Official notice is dated 2010-05-18 and says the blog starts “本日”; no publication time or timezone is shown.',
  verification_status: 'Directly opened official notice states 米沢瑠美 started an Ameba official blog that day and that adding official-member-blog banners to Togablo was in progress following fan requests; completion and individual reading remain unverified.',
  claim_type: '2010_MEMBER_OFFICIAL_BLOG_LAUNCH_AND_FAN_REQUESTED_BANNER_WORK',
  module: 'GROUP_PUBLIC_WORK_AND_MEMBER_YEAR_TOPICS',
  sensitivity: 'normal',
  content_sensitivity: 'Public official blog launch and generic attributed fan-request context only.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'One official dated announcement about 米沢瑠美’s Ameba blog launch and banner-linking work in progress on Togablo. The body does not say when the banner was ultimately added, whether all members had official blogs, how many fans asked, whether posts were public without an account, or whether any individual player accessed the linked destination. The linked Ameba destination was not independently inspected in this batch.',
  content_review_status: 'A fictional player may notice the public announcement, bookmark the blog link if their network and device allow, return after work/school, read only the announcement, or ignore it. Any interest response is authored player experience, not a fan survey or member reaction. No member dialogue, private response, player access or completed banner is inferred.',
};

const presence = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2010-05-18',
  interval_type: 'date-specific official member-blog launch announcement; supports the public activity notice on this date only and does not establish formal accession or a continuous membership interval',
  source_ids: [ids.source],
  verification_status: 'AKB48 official 2010-05-18 notice states 米沢瑠美 began an Ameba official blog that day; date-specific public activity only, no continuous membership inferred',
};

const memberTopic = {
  id: ids.memberTopic,
  generation: 3,
  cohort: '3期',
  member_id: memberId,
  member_name_ja: memberName,
  event_date: '2010-05-18',
  announcement_date: '2010-05-18',
  known_since: '2010-05-18',
  kind: 'officially_announced_member_official_blog_launch',
  topic_group: ids.topic,
  related_event_id: ids.event,
  related_event_ids: [ids.event],
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  verification_status: 'Official AKB48 news says 米沢瑠美 began an Ameba official blog on 2010-05-18; the announcement says member-blog banner work on Togablo was in progress after fan requests. It does not establish completed banner placement, blog post content or individual readership.',
  content_sensitivity: 'public_official_member_blog_launch_metadata',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; a fictional player may encounter the dated launch notice or bookmark the destination if network/device/location conditions permit, return later, or skip; no actual access or reading is proven',
  date_precision: 'Official notice is dated 2010-05-18 and says the blog starts “本日”; no publication time or timezone is shown.',
  scope_note: 'Counts one source-backed public online-communication topic for 米沢瑠美 in 2010. The page attributes banner-linking work to fan requests but gives no count or completed date. Do not invent a fan comment, a response by the member, blog text, or evidence that the player followed the blog.',
};

const event = {
  generation: 3,
  member_ids: [memberId],
  member_names_ja: [memberName],
  id: ids.event,
  event_date: '2010-05-18',
  known_since: '2010-05-18',
  kind: 'official_member_blog_launch_and_fan_requested_blog_banner_work',
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  verification_status: 'AKB48 official notice directly states 米沢瑠美 began an Ameba official blog on 2010-05-18 and that adding member-blog banners to Togablo was in progress following fan requests.',
  actual_attendance: 'not_applicable; online communication announcement, not an in-person event',
  scope_note: 'The notice describes one blog launch and banner-linking work still in progress. It does not establish the final banner launch date, universal member-blog coverage, the number or identity of requesters, blog contents, or a player’s visit.',
  playability: 'research_only; use as a low-cost digital discovery possibility only if an individual player had working network/device access. The player can bookmark, return later, read only the notice, or skip; no read, follow, fan-status change or member response is inferred.',
};

const matrixRow = {
  id: ids.matrix,
  subject: '2010-05-18米沢瑠美Ameba公式blog開始與粉絲請求官方blog banner',
  year_range: '2010-05-18',
  claim_ids: [ids.claim],
  claim_source: files.claims,
  research_status: 'AKB48官方直讀頁稱米沢瑠美當日開始Ameba公式blog，並稱把成員官方blog banner加入トガブロ的作業因粉絲請求而進行中；完成日期與個別讀者未知。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '只記錄官方2010-05-18公告確認的blog開始及banner作業中狀態。不要推測何時完成、全部成員是否有blog、請求人數或玩家閱讀。米沢瑠美仍掛在3期共用身份；只加一筆日期presence和一個2010 member-year topic，不把日期當入團／離團界線。把外部Ameba實際可讀性、地區／裝置／帳戶可用性保持未知。條件式原創玩家可遇到公告、稍後收藏連結、因上學／工作延期或略過；沒有真實玩家或成員反應。所有內容research-only，runtime／存檔／replay未接入。',
  evidence: [
    `${files.sources}#${ids.source}`, `${files.claims}#${ids.claim}`, `${files.events}#${ids.event}`,
    `${files.memberEvents}#${ids.memberTopic}`, `${files.coverage}#${memberId}@2010`, `${files.roster}#米沢瑠美 2010-05-18 date-presence fact`,
    'docs/research/akb-2010-yonezawa-ameba-official-blog-launch-h327.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One official digital-contact milestone is researched. The blog destination was not independently accessed; runtime fan-interest accumulation and player access remain unverified.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h327-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));

data.sources.push(source);
data.claims.push(claim);
data.events.push(event);
data.memberEvents.push(memberTopic);

member.source_ids = [...new Set([...(member.source_ids ?? []), ids.source])];
member.membership_intervals_verified.push(presence);
member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
member.roster_source_status += '; AKB48 official 2010-05-18 notice confirms 米沢瑠美’s Ameba official blog launch on that date only; banner work remained in progress; no continuous interval inferred';
member.event_count_by_verified_year['2010'] = (member.event_count_by_verified_year['2010'] ?? 0) + 1;
member.member_event_candidates.push({ id: ids.memberTopic, event_date: memberTopic.event_date, event_year: 2010, kind: memberTopic.kind, topic_group: ids.topic, source_ids: [ids.source], verification_status: memberTopic.verification_status, counted_toward_member_year_target: true });

staged.source_ids = [...new Set([...(staged.source_ids ?? []), ids.source])];
staged.membership_years_verified = [...new Set([...(staged.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
staged.membership_intervals_verified ??= [];
staged.membership_intervals_verified.push(presence);
staged.verification_status = `${staged.verification_status ?? ''}; official 2010-05-18 notice states 米沢瑠美 started an Ameba official blog that day; one-date public activity only; banner completion not asserted`;

year.interval_source_ids = [...new Set([...(year.interval_source_ids ?? []), ids.source])];
year.counted_topic_count += 1;
year.counted_topic_ids.push(ids.topic);
year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
cohort.member_event_candidate_record_count += 1;
cohort.member_event_candidate_ids.push(ids.memberTopic);
cohort.known_verified_member_year_count = data.coverage.member_years.filter((row) => row.cohort_label === '3期').length;

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.unique_member_identity_records = data.coverage.members.length;
data.coverage.counts.known_verified_member_year_records = data.coverage.member_years.length;
data.coverage.counts.source_discovered_candidate_names = data.discoveries?.length ?? data.coverage.counts.source_discovered_candidate_names;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
data.coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = data.coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
data.coverage.counts.verified_member_year_denominator = null;
data.coverage.updated_at = '2026-11-16';

const rosterMember = data.roster.members?.find((row) => row.member_id === memberId || row.id === memberId);
if (rosterMember?.source_ids) rosterMember.source_ids = [...new Set([...rosterMember.source_ids, ids.source])];
const rosterPathMember = rosterCohort.member_ids.includes(memberId);
assert(rosterPathMember, 'H327 3期 roster path no longer contains 米沢瑠美.');
rosterCohort.roster_source_ids = [...new Set([...(rosterCohort.roster_source_ids ?? []), ids.source])];
rosterCohort.date_specific_presence_fact_count += 1;
const cohortLabels = member.cohort_labels ?? ['3期'];
data.roster.date_evidence.push({
  member_id: memberId,
  cohort_label: '3期',
  cohort_path_labels: cohortLabels,
  fact_type: 'date_specific_public_activity_presence',
  date_value: '2010-05-18',
  date_precision: 'day',
  source_ids: [ids.source],
  status: 'AKB48 official 2010-05-18 notice states 米沢瑠美 began an Ameba official blog that day; the same page says member blog banners on Togablo were still being added following fan requests.',
  interpretation: 'One dated public-activity announcement only; no membership start/end, completed banner date, actual blog readership or fan count is inferred.',
});
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.counts.canonical_identity_records = data.coverage.members.length;
data.roster.counts.known_date_presence_member_year_records = data.coverage.member_years.length;
data.roster.updated_at = '2026-11-16';

data.matrix.rows.push(matrixRow);
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

const reportPath = 'docs/research/akb-2010-yonezawa-ameba-official-blog-launch-h327.md';
const report = `# H327｜2010-05-18 米沢瑠美 Ameba官方blog開始

**研究日期：2026-11-16｜狀態：research-only；沒有接入runtime、存檔或replay。**

## 官方公告

AKB48官方新聞頁標示2010年5月18日，稱米沢瑠美「本日より」開始Ameba公式blog。公告同時說，包含米沢在內，將AKB48成員官方blog banner貼到「トガブロ」的工作，正因應粉絲請求而進行，並請大家稍候。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5601)

這是官方對一個個人網上發文入口及團體連結工作的當日公告。頁面沒有說banner最終何時放上、是否所有成員都有公式blog、收到多少請求，亦沒有統計誰讀過。公告中的粉絲請求是官方對背景的描述，不是可泛化的粉絲民意調查。本批沒有使用外連Ameba文章內容；該連結在本次瀏覽擷取中回傳cache miss。

## 成員表與日期

米沢瑠美連回既有3期canonical身份，只增加一筆2010-05-18日期限定公開活動presence及一個可追來源topic。這不構成入團、轉隊、離團或連續在籍日期證據；她2010人年由5題增至6題。官方公告不解釋隔日另一則總選配信名單把她印作「SKE48チームK」的原因，該標籤仍保留未解，不以本公告推導隊伍歸屬。

同一週已索引的2010-05-17官方總選アピールコメント名單（H55），本頁的5月18日blog開始公告，以及5月19日官方逐日配信名單（H326），是各自日期、各自目的的公告；不代表每天皆有同樣可取得的項目、某一玩家實際看到整串內容，或必然觸發入坑。

## 原創玩家遭遇（未實作）

住在劇場圈以外、當日沒有電視節目可看的人，可能在瀏覽官方新聞時先看到「成員開始寫blog」的消息；他可以收藏連結，等放學、下班或網絡較穩時再試，亦可以只讀公告、覺得不合興趣而關頁。若當時設備或地域無法連上，玩家只會留下「看過開始公告、沒讀到內容」的記憶。這些是條件式虛構經歷，不是已證實的年代粉絲個案。

若未來接入runtime，這類低成本數位接觸可與遠距離、排班及可用網絡形成不同後果；興趣是否增加、是否記住米沢或日後回訪，都要由玩家選擇及後續遊戲狀態決定。目前沒有實作這條因果鏈，也不賦予消費或成員私人好感。

## 尚未核實

- 外連Ameba頁面與首篇文章原文、實際可讀性、文章日期與後續發布頻率。
- 「トガブロ」何時完成加入米沢或其他成員banner、完成名單及可用地域／裝置。
- 2010年個別粉絲是否收到、收藏或讀過公告／blog；粉絲請求數量與代表性。
- 米沢瑠美的官方member blog在籍起迄日期，以及其與2010-05-19來源印刷隊伍標籤的關係。

以上是來源研究與原創玩法提案，**尚未實作，也沒有遊戲、存檔、replay或瀏覽器實玩驗收。**
`;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');

write(files.sources, data.sources); write(files.claims, data.claims); write(files.events, data.events); write(files.memberEvents, data.memberEvents);
write(files.coverage, data.coverage); write(files.roster, data.roster); write(files.staged, data.staged); write(files.matrix, data.matrix);

const summary = data.summary;
const latest = 'H327: official 2010-05-18 notice says 米沢瑠美 began an Ameba official blog that day and that adding AKB48 member-blog banners to Togablo was in progress following fan requests. Adds one source, claim, group event, member topic and date-presence fact; no completed banner, actual readership or runtime path is established.';
Object.assign(summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length, member_event_candidates: data.memberEvents.length,
  source_discovered_member_candidates: data.coverage.counts.source_discovered_candidate_names,
  known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: ids.matrix, latest_batch: ids.matrix, latest_research_batch_note: latest, latest_batch_note: latest, latest: latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 1, latest_batch_member_event_candidates_added: 1,
  latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [],
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 1, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: [memberName], latest_batch_member_year_pairs: [`${memberName}@2010`], latest_batch_topic_counts: { [memberName]: 6 },
  member_year_coverage: { ...summary.member_year_coverage, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null, source_member_event_candidate_rows: data.coverage.counts.source_member_event_candidate_rows, member_years_meeting_assigned_topic_target: data.coverage.counts.member_years_meeting_assigned_topic_target, member_years_below_assigned_topic_target: data.coverage.counts.member_years_below_assigned_topic_target, latest_batch: latest, latest_batch_member_event_rows: 1, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 0, latest_batch_existing_member_rows_enriched: 1, early_member_event_candidates: data.memberEvents.length - 42, latest_batch_completed_member_topics: 1, latest_batch_member_names: [memberName], latest_batch_member_year_pairs: [`${memberName}@2010`], latest_batch_member_years_added: 0 },
  research_validation_passed: null, research_validation_failed: null, research_validation_note: 'H327 records are ingested; run scripts/validate-r15-research.mjs before reporting the final research validation count.', research_validation_run_at: null,
});
write(files.summary, summary);

console.log(JSON.stringify({ batch: 'H327', added: { sources: 1, claims: 1, groupEvents: 1, memberCandidates: 1, identities: 0, personYears: 0, dateFacts: 1 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberCandidates: data.memberEvents.length, identities: data.coverage.members.length, personYears: data.coverage.member_years.length, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts, yonezawa2010Topics: year.counted_topic_count }, backup: backupDir }, null, 2));

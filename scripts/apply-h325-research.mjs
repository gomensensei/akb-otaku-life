import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`, memberEvents: `${base}/member-events.json`,
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json', matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2010-election-official-guidebook-reader-predictions-and-erratum-h325.md',
};
const read = (relative) => JSON.parse(readFileSync(path.resolve(root, relative), 'utf8'));
const write = (relative, value) => writeFileSync(path.resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sources = read(files.sources), claims = read(files.claims), events = read(files.events), memberEvents = read(files.memberEvents);
const coverage = read(files.coverage), matrix = read(files.matrix), summary = read(files.summary);
const before = { sources: 1388, claims: 1395, events: 1076, members: 4008, years: 990, rows: 312, checks: 311, gaps: 295, latest: 'H324' };
assert(sources.length === before.sources && claims.length === before.claims && events.length === before.events && memberEvents.length === before.members, 'H325 corpus baseline changed; reconcile before apply.');
assert(coverage.counts.known_verified_member_year_records === before.years && coverage.counts.verified_member_year_denominator === null, 'H325 member-year denominator changed; reconcile before apply.');
assert(matrix.counts.rows === before.rows && matrix.counts.checks === before.checks && matrix.counts.gap === before.gaps && summary.latest_research_batch === before.latest, 'H325 matrix or handoff baseline changed; reconcile before apply.');
const reportPath = path.resolve(root, files.report);
const matrixRowExists = matrix.rows.some((row) => row.id === 'H325');
assert(!matrixRowExists && !events.some((row) => row.id === 'akb-2010-election-official-guidebook-reader-predictions-and-erratum') && !sources.some((row) => row.id === 'AKB15-S1390') && !claims.some((row) => row.id === 'AKB15-C1396') && !existsSync(reportPath), 'H325 appears partially applied; inspect and reconcile instead of duplicating.');

const ids = {
  official: 'AKB15-S1390', erratum: 'AKB15-S1391', kodansha: 'AKB15-S1392',
  releaseClaim: 'AKB15-C1396', contentsClaim: 'AKB15-C1397', erratumClaim: 'AKB15-C1398', conflictClaim: 'AKB15-C1399',
  event: 'akb-2010-election-official-guidebook-reader-predictions-and-erratum', topic: 'akb_2010_election_guidebook_profiles_prediction_and_erratum', matrix: 'H325',
};
const urls = {
  official: 'https://www.akb48.co.jp/news/detailpage/5621', erratum: 'https://www.akb48.co.jp/news/detailpage/5609',
  kodansha: 'https://www.kodansha.co.jp/book/products/0000223848',
};
const sourceRows = [
  {
    id: ids.official, title: 'AKB48官方「AKB48総選挙公式ガイドブック」發售公告與內容簡介', url: urls.official,
    published_at: '2010-05-11', publication_date_status: 'Official page directly displays 2010-05-11; it announces the book as scheduled for the next day, 2010-05-12.',
    retrieved_at: '2026-11-15', source_level: 'A_official_group_news_directly_opened',
    observed_via: 'Directly opened official AKB48 news page. Published May 11, it says the guidebook is scheduled for release May 12 at ¥1,000 tax included through Kodansha. It describes the book as introducing member profiles and the election to new fans while offering detailed predictions to long-time fans; lists photos/interviews for the previous year’s Top 10, profiles for 108 AKB48/SKE48/research-student candidates, a reader Top 10 exact-order prediction feature, media predictions, a producer preview and first-edition sticker/poster extras. The page is promotional copy, not evidence of readership, purchase, contest participation or conversion.',
    content_sensitivity: 'Public official product announcement and promotional description.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.releaseClaim, ids.contentsClaim],
    retrieval_status: 'Directly opened official page; announcement date, scheduled release date, stated price, listed features and promotional framing are visible.',
  },
  {
    id: ids.erratum, title: 'AKB48官方「総選挙公式ガイドブック誤植のお詫び」', url: urls.erratum,
    published_at: '2010-05-15', publication_date_status: 'Official page directly displays 2010-05-15.', retrieved_at: '2026-11-15',
    source_level: 'A_official_group_news_erratum_directly_opened',
    observed_via: 'Directly opened official AKB48 notice reproducing an apology by Kodansha FRIDAY editorial staff. It corrects profile data for 佐藤亜美菜 (old team A, not B) and 河西智美 (old team K, not B), and one phrase in Sato’s catchphrase. The notice says some copies among the first printing already in circulation had been corrected in time and that second and later printings would carry corrections; it gives no copy count, share, distribution map or buyer list.',
    content_sensitivity: 'Public editorial correction of printed profile metadata; no private information.', rights_status: 'limited_factual_paraphrase_only', claims: [ids.erratumClaim],
    retrieval_status: 'Directly opened official erratum; date, corrected fields and stated print-run handling are visible.',
  },
  {
    id: ids.kodansha, title: '講談社官方書目頁（搜尋索引摘錄；直頁HTTP 403）', url: urls.kodansha,
    published_at: null, publication_date_status: 'The official publisher search result displays the paper edition date as 2010-05-10; the page itself could not be directly fetched during this review, so this is index-only bibliographic metadata.',
    retrieved_at: '2026-11-15', source_level: 'A_official_publisher_search_index_excerpt_direct_page_403',
    observed_via: 'Official Kodansha search-result text for the guidebook lists paper-edition date 2010-05-10 and price ¥1,047 (base ¥952). Direct open of the same URL returned HTTP 403. The AKB48 official announcement directly opened on this date instead says scheduled release May 12 at ¥1,000 tax included. Keep date and price as an unresolved source/display discrepancy; do not assume the search excerpt proves a May 10 consumer release or explains the price difference.',
    content_sensitivity: 'Public bibliographic metadata; limited to an official search-index excerpt.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.conflictClaim],
    retrieval_status: 'Search result excerpt visible; direct page fetch returned HTTP 403. Not treated as a directly inspected page or as decisive evidence for the date/price conflict.',
  },
];

const claimRows = [
  {
    id: ids.releaseClaim,
    claim: 'AKB48官方於2010-05-11公告「AKB48総選挙公式ガイドブック」預定翌日5月12日發售，公告價格為含稅1,000円，發行方為講談社。這是同期官方發售公告所列的計畫與標價，不證明每個地區的到貨日、店舖庫存或玩家取得。',
    source_ids: [ids.official], event_date: '2010-05-12', known_since: '2010-05-11', valid_from: null, valid_to: null,
    date_precision: 'The official announcement is dated May 11 and says release is scheduled for the next day, May 12.',
    verification_status: 'Directly opened contemporaneous official notice; this records the stated schedule and price, not verified retail distribution or player access.',
    claim_type: '2010_ELECTION_GUIDEBOOK_OFFICIAL_ANNOUNCEMENT_AND_SCHEDULED_RELEASE', module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'Public product metadata only.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The publisher catalogue search result separately displays May 10 and ¥1,047 / base ¥952, but the publisher page returned HTTP 403 and remains index-only. Do not merge the dates/prices or infer a retail date, tax explanation, distribution region or actual purchase from this release notice.',
    content_review_status: 'A fictional player can encounter a copy only if a lawful local access route is established; purchase, browsing, borrowing, awareness and contest entry are not implied.',
  },
  {
    id: ids.contentsClaim,
    claim: 'AKB48官方公告將《AKB48総選挙公式ガイドブック》宣傳為同時供新飯認識成員與總選、供老飯預測的讀物；公告列出以1萬張以上照片選出的前一年Top 10照片／訪問、AKB48・SKE48・研究生108名候選人的profile，以及讀者按第1至第10位順序預測的企劃。這些是官方所述內容與推廣定位，不是實際閱讀效果或選舉參加人數。',
    source_ids: [ids.official], event_date: '2010-05-12', known_since: '2010-05-11', valid_from: null, valid_to: null,
    date_precision: 'Product content is in the 2010-05-11 official announcement for the scheduled 2010-05-12 release.',
    verification_status: 'Directly opened official announcement; wording is attributed to the publisher’s product description. The 108 refers to candidates profiled in this book notice, not a complete AKB48 roster snapshot.',
    claim_type: '2010_ELECTION_GUIDEBOOK_PROFILES_AND_READER_PREDICTION_FEATURE', module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'Public product description and election-related reading feature.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The official notice does not provide contest entry channel, deadline, eligibility, actual submissions, result, local availability or the contents of every member profile. The promotional claim about new and long-time fans is not a measured impact. Do not infer that all 108 were AKB48 members or that the book is the official candidate roster for all election records.',
    content_review_status: 'The player may privately make predictions only after their access to the book is established; formal contest entry remains unavailable in the story model until its terms and route are verified.',
  },
  {
    id: ids.erratumClaim,
    claim: 'AKB48官方於2010-05-15刊出講談社FRIDAY編集部道歉及勘誤：指南書中佐藤亜美菜profile的舊所屬Team標籤由誤記Team B更正為Team A，河西智美profile則由誤記Team B更正為Team K；同頁亦更正佐藤的一句catchphrase文字。公告稱已流通的初版中有部分及時訂正，第二刷及以後會用訂正後資料，但未提供各版本數量、流通比例或個別玩家持有版本。',
    source_ids: [ids.erratum], event_date: '2010-05-15', known_since: '2010-05-15', valid_from: null, valid_to: null,
    date_precision: 'The official erratum directly displays 2010-05-15.',
    verification_status: 'Directly opened official correction notice quoting the publisher’s editorial apology; correction is verified as an editorial record, not as a member-authored event or team-transfer date.',
    claim_type: '2010_ELECTION_GUIDEBOOK_PROFILE_ERRATUM', module: 'GROUP_PUBLIC_WORK_AND_MEMBER_YEAR_TOPICS', sensitivity: 'normal',
    content_sensitivity: 'Public correction of profile metadata; do not frame as a member error or private characterization.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The corrected “old team” labels are printed-profile metadata and must not be used to infer accession, team-transfer effective dates or uninterrupted membership. The notice does not say every first printing carried the error; it explicitly notes some first copies were corrected before circulation and later printings were corrected.',
    content_review_status: 'A fictional reader may or may not see the correction, own any edition, notice the discrepancy or remember the names; no member response, embarrassment or personal fan relationship is invented.',
  },
  {
    id: ids.conflictClaim,
    claim: '講談社官方書目頁的搜尋索引摘錄列紙本日期2010-05-10、定價1,047円（本體952円）；AKB48官方同期發售公告則列預定5月12日發售、含稅1,000円。講談社直頁本次HTTP 403，只能保存為官方索引摘錄；日期與價格差異未獲解釋，不能用索引內容改寫為確定的實際到貨日或歷史店頭價格。',
    source_ids: [ids.kodansha, ids.official], event_date: '2010-05-10/2010-05-12', known_since: '2026-11-15', valid_from: null, valid_to: null,
    date_precision: 'The May 10 date and ¥1,047/¥952 price are from a publisher search-result excerpt retrieved on 2026-11-15; the directly opened AKB notice dated 2010-05-11 schedules a May 12 release at ¥1,000 tax included.',
    verification_status: 'Unresolved source/display discrepancy. One source is a directly opened official notice; the official publisher page was visible only through search indexing and returned HTTP 403 when opened.',
    claim_type: '2010_ELECTION_GUIDEBOOK_PUBLISHER_CATALOGUE_DISCREPANCY', module: 'SOURCE_RECONCILIATION', sensitivity: 'normal',
    content_sensitivity: 'Public bibliographic and price metadata.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    scope: 'Do not silently choose one date or price. Tax regime, pre-release distribution, metadata updates or other explanations are hypotheses only and not established by these records. The player-side event may present only the directly announced planned date/price and keep the catalogue variation in research notes.',
    content_review_status: 'Never make a fictional buyer pay one universal price or infer a local stock date from this unresolved pair of official records.',
  },
];

const event = {
  generation: null, member_ids: [], member_names_ja: [], id: ids.event, event_date: '2010-05-10/2010-05-15', known_since: '2010-05-11',
  kind: '2010_election_official_guidebook_release_reader_predictions_and_editorial_erratum', source_ids: sourceRows.map((row) => row.id), claim_ids: claimRows.map((row) => row.id),
  verification_status: 'The AKB48 official notice dated May 11 schedules the guidebook for May 12 and describes profiles and reader predictions; an official May 15 notice records corrections for two printed profiles. The Kodansha search-index excerpt lists May 10 and different current price metadata but its page returned 403; keep this discrepancy unresolved.',
  actual_attendance: 'Not an attendance event; no store, presentation, contest entry or reader participation is established.',
  scope_note: 'The guidebook’s 108 profiles are the candidates enumerated by the official product announcement, not a complete all-group roster. The official promotional framing for new and long-time fans is not readership data. The reader prediction feature is confirmed, but its submission channel, eligibility, deadline and result are not in this evidence set. The May 15 erratum corrects profile metadata and does not prove team-transfer effective dates, who owned which printing, or that every first copy carried the error. Publisher catalogue date/price remains index-only and conflicts with the directly opened AKB notice.',
  status_timeline: [
    { status: 'official_guidebook_release_announced_for_next_day', date: '2010-05-11', source_ids: [ids.official], note: 'Announcement states planned May 12 release, ¥1,000 tax included; local stock and actual player access are not established.' },
    { status: 'publisher_catalogue_index_record', date: '2010-05-10', source_ids: [ids.kodansha], note: 'Official publisher search result shows a May 10 paper-edition date and ¥1,047/base ¥952; direct page fetch returned 403, so the mismatch is unresolved.' },
    { status: 'editorial_erratum_published', date: '2010-05-15', source_ids: [ids.erratum], note: 'Official notice corrects two profile team labels and a phrase; some first-print copies had been corrected in time and later printings were corrected.' },
  ],
  playability: 'research_only; a new fan may use an encountered copy to learn names and choose whom to follow, while a long-time fan may make a private Top 10 prediction; either route requires a verified local access path, available time and an affordable price. A reader may buy, browse without buying, use an independently verified library/friend route, defer until after work or school, read a later official correction, or skip the book. The official reader prediction feature is known but entry rules and a confirmed submission route are not, so no formal contest entry, prize or result is playable yet. No fan conversion, vote, oshi choice, member reaction, print version or access is guaranteed or implemented.',
};

const people = [
  { name: '佐藤亜美菜', id: 'akb-person:4be98a066377', generation: 4, cohort: '4期', countedBefore: 4, required: 5, reference: 5 },
  { name: '河西智美', id: 'akb-person:893bd299b707', generation: 2, cohort: '2期', countedBefore: 5, required: 5, reference: 5 },
];
const topicRows = people.map((person) => {
  const canonical = coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2010);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  assert(canonical && year && cohort, `H325 cannot resolve canonical member/year/cohort for ${person.name}.`);
  assert(year.counted_topic_count === person.countedBefore && year.required_topic_count === person.required && year.reference_topic_count === person.reference, `H325 expected 2010 topic baseline changed for ${person.name}.`);
  assert(!canonical.member_event_candidates.some((row) => row.topic_group === ids.topic) && !cohort.member_event_candidate_ids.some((id) => id === `akb15-member-h325-guidebook-${person.id.split(':').at(-1)}`), `H325 duplicate member topic for ${person.name}.`);
  return {
    id: `akb15-member-h325-guidebook-${person.id.split(':').at(-1)}`, generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: person.name,
    event_date: '2010-05-10/2010-05-15', known_since: '2010-05-15', kind: 'member_named_in_official_guidebook_profile_erratum', topic_group: ids.topic,
    related_event_id: ids.event, related_event_ids: [ids.event], source_ids: [ids.official, ids.erratum], claim_ids: [ids.contentsClaim, ids.erratumClaim],
    verification_status: 'One source-backed shared 2010 publication/correction topic: the official product notice describes candidate profiles and the official erratum names this person. The correction is editorial, not a member-authored action, a verified team-transfer date or proof of individual readership.',
    content_sensitivity: 'Public professional profile metadata; no private characterization.', member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; the fictional player may discover the guidebook, privately compare profiles, encounter the erratum later, or never see either; no entry, purchase, local availability or member response is implemented',
    date_precision: 'Guidebook announcement schedules May 12; the publisher catalogue search excerpt lists May 10 but the page is inaccessible; the directly opened erratum is dated May 15. The range documents publication/correction sources, not the member’s activity period.',
    scope_note: 'Count one shared editorial-publication topic for this named person. The “old team” correction is not a membership effective date and does not establish that every first-print copy had the error. Do not turn this correction into humor at the member’s expense.',
  };
});

const allIds = new Set([...sources.map((row) => row.id), ...claims.map((row) => row.id), ...events.map((row) => row.id), ...memberEvents.map((row) => row.id), ...matrix.rows.map((row) => row.id)]);
assert([...Object.values(ids)].every((id) => !allIds.has(id)) && topicRows.every((row) => !allIds.has(row.id)), 'H325 identifiers collide with existing research records.');
for (const row of sourceRows) assert(!sources.some((existing) => existing.url === row.url), `H325 source URL already exists: ${row.url}`);

const topicGroup = ids.topic;
for (const topic of topicRows) {
  const person = coverage.members.find((row) => row.id === topic.member_id);
  const year = coverage.member_years.find((row) => row.member_id === topic.member_id && row.year === 2010);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === topic.cohort);
  person.member_event_candidates.push({ id: topic.id, event_date: topic.event_date, event_year: 2010, kind: topic.kind, topic_group: topicGroup, source_ids: topic.source_ids, verification_status: topic.verification_status, counted_toward_member_year_target: true });
  person.event_count_by_verified_year['2010'] = (person.event_count_by_verified_year['2010'] ?? 0) + 1;
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(topicGroup);
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(topic.id);
}
coverage.counts.source_member_event_candidate_rows += topicRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;

const matrixRow = {
  id: ids.matrix, subject: '2010《AKB48総選挙公式ガイドブック》：新飯入門、TOP10預測與發售後勘誤',
  year_range: '2010-05-11 official release notice for planned May 12 / publisher search-index date May 10 unresolved / May 15 erratum',
  claim_ids: claimRows.map((row) => row.id), claim_source: files.claims,
  research_status: 'AKB48官方公告直讀發售預告、標價與書中108名候選人profile、讀者TOP10順序預測企劃及新飯／老飯定位；官方5月15日勘誤直讀，列佐藤亜美菜、河西智美的舊Team標籤更正。講談社官方書目搜尋索引顯示5月10日／1,047円（本體952円），但直頁HTTP 403；與官方5月11日公告所列5月12日／1,000円含稅不同，保留未解分歧。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把新飯透過profile認識候選人、老飯自行預測、按收入決定買／只翻閱／借閱（須有本地證據）／延期／略過，以及事後讀到勘誤，設計成條件式玩家可能性；不假設店舖供貨、讀者投稿方法／截止／資格、獎品或玩家擁有哪一刷。講談社索引資料不可當直接頁面驗證；5/10與5/12日期及1,047円與1,000円價格均保持來源分歧。佐藤與河西各共用一個公開編輯勘誤topic，不推正式隊伍轉移日期或會員讀者反應。無強制推し／購買／投票或成員好感。全部research-only，未實作或實玩。',
  evidence: [
    ...sourceRows.map((row) => `${files.sources}#${row.id}`), ...claimRows.map((row) => `${files.claims}#${row.id}`),
    `${files.events}#${ids.event}`, ...topicRows.map((row) => `${files.memberEvents}#${row.id}`), files.coverage + '#2010 Sato/Kasai counted-topic rows', `docs/research/${path.basename(files.report)}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H325 adds three sources, four claims, one group event and two shared member topics for existing 2010 person-years. 佐藤亜美菜 increases 4→5 counted topics and reaches her 1–7期 five-topic research reference; 河西智美 increases 5→6. No identities, member-years or date facts added. Publisher page remains index-only/HTTP 403; source date and price mismatch stays unresolved. Runtime and saves are untouched.',
};

const backups = ['data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/claims.json', 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json', files.coverage, 'config/qa/history-interaction-matrix.json', 'output/r15-summary.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'scripts/validate-r15-research.mjs'];
const backupDir = path.resolve(root, 'output/r15/backups/h325-before-apply');
assert(!existsSync(backupDir), 'H325 backup folder already exists; inspect manually before retrying.');
mkdirSync(backupDir, { recursive: false });
for (const relative of backups) {
  const from = path.resolve(root, relative);
  if (existsSync(from)) copyFileSync(from, path.resolve(backupDir, relative.replaceAll('/', '__')));
}

sources.push(...sourceRows); claims.push(...claimRows); events.push(event); memberEvents.push(...topicRows);
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
assert(matrix.counts.rows === matrix.rows.length && matrix.counts.checks === matrix.rows.filter((row) => row.id !== 'H19').length && matrix.counts.gap === matrix.rows.filter((row) => row.runtime_status === 'gap').length, 'H325 matrix aggregates did not reconcile.');

const report = `# H325｜2010《AKB48総選挙公式ガイドブック》：新飯入門、老飯預測與勘誤

**研究日期：2026-11-15｜狀態：research-only；事件不是已接入玩法**

## 可確認史實與資料邊界

AKB48官方頁面於2010年5月11日公告《AKB48総選挙公式ガイドブック》「明日5月12日」發售，列含稅1,000円及講談社為發行方。這是官方公告的預定發售日與售價，未證明全日本同日到貨或任何特定玩家能買到。[官方發售公告](https://www.akb48.co.jp/news/detailpage/5621)

官方把這本書介紹為新飯可認識成員特色與總選玩法、老飯可作細緻預測的讀物。公告所列內容包括：去年TOP10成員的照片／訪問（官方稱從1萬張以上照片中選出）、AKB48・SKE48・研究生合共108名候選人的profile，以及讀者將TOP10按名次精確排序預測的企劃。公告沒有提供投稿管道、截止日、資格、實際參與或結果；「適合新飯／老飯」是官方宣傳定位，不是調查到的閱讀或入坑成效。書內108人也只按這本公告所列候選人範圍記錄，不視作任何年度完整團體名冊。

5月15日的AKB官方勘誤公告轉述講談社FRIDAY編輯部道歉：佐藤亜美菜profile中舊所屬Team由誤記的Team B改為Team A；河西智美由誤記Team B改為Team K；佐藤另有一句catchphrase文字更正。公告稱已流通初版中有部分來得及訂正、第二刷及之後會使用更正資料，但沒有印數、比例、各地流通或買家名單。兩個「舊所屬Team」欄位只按勘誤保存，不能推成轉Team生效日或完整在籍區間；這是編輯資料更正，不是成員的錯誤或可供嘲笑的人設。[官方勘誤](https://www.akb48.co.jp/news/detailpage/5609)

講談社官方書目搜尋索引另顯示紙本日期2010年5月10日、定價1,047円（本體952円）；但直接開啟講談社頁本次回應HTTP 403，只能將搜尋索引保存為有限來源。這與AKB官方公告的預定5月12日／含稅1,000円不同，差異尚未解釋。本稿不猜測稅率、預售、書目更新或實際零售日，也不把索引摘錄當作直接核讀。[講談社書目索引](https://www.kodansha.co.jp/book/products/0000223848)

## 原創玩家故事入口（未實作）

- 剛入坑的中學生可能在已核實可到達的書店看見profile，挑一兩位名字回家查；若零用錢不足、家長不同意或沒遇上店貨，也可以只問同學、稍後再讀已核實的公開資料，或完全錯過。看到候選人不等於要立刻選推。
- 已追團多年的玩家可以先合上書，自己寫TOP10預測，再把媒體人士預測當作另一份參照；這只是玩家私下遊戲。除非另核投稿方法、資格與期限，不能把角色寫成已正式參加書內讀者企劃或贏得獎品。
- 輪班工作者可能在5月15日後才看到勘誤，並發現不同版次的資料可能不完全相同；遊戲只在玩家確實持有某本書、且當地資訊途徑被證實時，才呈現該支線。官方只說部分初版及時訂正，不能替玩家隨機指定錯版或正確版。
- 預算有限者可比較書價與交通、學校用品或家庭支出，選購買、稍後再決定、只讀勘誤、在可信借閱路徑確認後借看、或略過。價差仍留在研究註記，不統一設定玩家必付價格。

上面是依史實創作的可能經歷，不是2010年粉絲見證或已實玩結果。書籍銷售、讀者預測、成員人氣、投票或玩家粉絲度沒有自動增加；兩名成員反應、私人感情及讀者轉化均未推定。

## 入庫與成員年度處理

- 新增S1390–S1392三個來源、C1396–C1399四項主張、1個團體事件、佐藤亜美菜與河西智美各1個共享出版勘誤topic。
- 兩人都已有2010來源人年；沒有新增身份、在籍人年或日期事實。佐藤亜美菜@2010由4→5，達到1–7期五題研究參考；河西智美@2010由5→6。這是來源覆蓋參考，不代表個人故事完整或強制補題。
- 入庫後：1,391來源／1,399主張／1,077團體事件／4,010成員事件候選；990已核來源人年、2,587日期事實，完整分母unknown；matrix 313列／312檢查／296 gap／16 partial／1 reference／0 full。指定研究validator待執行。
- 所有故事入口均research-only，runtime／存檔／replay／凍結0.11未改；未實作、未實玩。

## 來源

- [AKB48官方「AKB48総選挙公式ガイドブック」發售公告（2010-05-11）](${urls.official})
- [AKB48官方勘誤（2010-05-15）](${urls.erratum})
- [講談社官方書目搜尋索引（直頁HTTP 403；僅作未解差異記錄）](${urls.kodansha})
`;

write(files.sources, sources); write(files.claims, claims); write(files.events, events); write(files.memberEvents, memberEvents); write(files.coverage, coverage); write('config/qa/history-interaction-matrix.json', matrix);
writeFileSync(reportPath, report, 'utf8');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts }; summary.latest_research_batch = ids.matrix; summary.latest_batch = ids.matrix;
summary.latest_batch_note = summary.latest_research_batch_note = 'H325: official AKB48 guidebook announcement and erratum document a 108-candidate profile/prediction book, its new-fan/long-time-fan promotional framing, corrections for 佐藤亜美菜 and 河西智美, and an unresolved publisher-index date/price discrepancy. Adds three sources, four claims, one group event and two shared member topics; no new identity, member-year or date fact.';
summary.latest_batch_runtime_changed = false; summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 4; summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0; summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 2; summary.latest_batch_member_event_candidates_added = 2; summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_new_member_years_added = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_year_names = []; summary.latest_batch_identity_records_added = 0;
summary.latest_batch_completed_member_topics = 2; summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_member_names = people.map((row) => row.name); summary.latest_batch_member_year_pairs = people.map((row) => `${row.name}@2010`); summary.latest_batch_topic_counts = { 佐藤亜美菜: 5, 河西智美: 6 };
summary.latest_research_batch_counts = { sources: 3, claims: 4, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 2, member_years_added: 0, identities_added: 0 };
summary.member_year_coverage = {
  ...summary.member_year_coverage, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator, source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target, member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  latest_batch: 'H325 adds two shared 2010 guidebook profile/erratum topics for existing 佐藤亜美菜 and 河西智美 person-years; no new member-year or date fact. Publisher catalogue metadata remains index-only and conflicts with the official scheduled release announcement.',
  latest_batch_member_event_rows: 2, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_sources_added: 3, latest_batch_claims_added: 4,
  latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 0, latest_batch_existing_member_rows_enriched: 0,
  early_member_event_candidates: memberEvents.length - 42, latest_batch_completed_member_topics: 2, latest_batch_member_names: people.map((row) => row.name), latest_batch_member_year_pairs: people.map((row) => `${row.name}@2010`),
  latest_batch_member_years_added: 0,
};
summary.research_validation_passed = null; summary.research_validation_failed = null; summary.research_validation_note = 'H325 records are ingested; run the specified R15 research validator before reporting a final pass count.';
write(files.summary, summary);

const h325Progress = `- [x] H325（2026-11-15）：查證2010《AKB48総選挙公式ガイドブック》的官方新飯／老飯定位、108名候選人profile、TOP10順序預測企劃及5月15日官方勘誤。講談社官方書目只取搜尋索引，直頁HTTP 403；其5月10日／1,047円與AKB官方5月11日公告所列5月12日／含稅1,000円分歧未解。新增3來源／4主張／1團體事件／2共享成員topic（佐藤亜美菜@2010 4→5、河西智美@2010 5→6）；0身份／新人年／日期事實。總數1,391／1,399／1,077／4,010；990人年、2,587日期事實，完整分母unknown；matrix 313／312／296 gap／16 partial／1 reference／0 full；研究validator待執行。預測投稿規則、地方供貨、玩家持有版次均未知；所有玩家分支research-only，runtime／存檔／replay／凍結0.11未改。詳見[H325研究稿](docs/research/akb-2010-election-official-guidebook-reader-predictions-and-erratum-h325.md)。\n\n`;
const insertAfter = (relative, heading, content) => {
  const file = path.resolve(root, relative); let text = readFileSync(file, 'utf8'); assert(text.includes(heading), `Missing insertion point: ${relative}`); text = text.replace(heading, `${heading}${content}`); writeFileSync(file, text, 'utf8');
};
insertAfter('PROGRESS.md', '### 名冊、日期與人年索引更新（2026-11-15）\n\n', h325Progress);
insertAfter('TASKS.md', '## R15實際執行子項\n\n', `### 2010總選官方指南書、讀者預測與profile勘誤（H325；S1390–S1392／C1396–C1399）\n\n- AKB官方5月11日公告預告5月12日發售與含稅1,000円；書內以108候選人profile和TOP10預測連接新飯認識與老飯討論。5月15日公告更正佐藤亜美菜、河西智美的profile資料。講談社搜尋索引顯示5月10日／1,047円但直頁403，分歧保留未解。\n- 新增3來源／4主張／1團體事件／2共享topic，0身份／新人年／日期事實；佐藤@2010 4→5、河西@2010 5→6。地方供貨、正式投稿規則、玩家持有版次未知；故事草稿research-only。詳見[H325稿](docs/research/akb-2010-election-official-guidebook-reader-predictions-and-erratum-h325.md)。\n\n`);

const inventory = path.resolve(root, 'SOURCE_INVENTORY.md');
let inventoryText = readFileSync(inventory, 'utf8');
inventoryText = `### 2010總選官方指南書、讀者預測與profile勘誤（H325；S1390–S1392／C1396–C1399）\n\n- [AKB48官方發售公告](https://www.akb48.co.jp/news/detailpage/5621)（2010-05-11）預告5月12日發售、含稅1,000円；介紹108名候選profile、TOP10讀者預測，並將新飯學習／老飯預測作為官方宣傳定位。\n- [AKB48官方勘誤](https://www.akb48.co.jp/news/detailpage/5609)（2010-05-15）更正佐藤亜美菜與河西智美profile的舊Team標籤及佐藤一句catchphrase。此為出版社編輯更正，不推正式隊伍轉移日或實際讀者反應。\n- [講談社書目](https://www.kodansha.co.jp/book/products/0000223848)僅搜尋索引可讀，直頁HTTP 403；索引顯示5月10日／1,047円（本體952円），與官方公告不一致，差異未解。\n- 新增3來源／4主張／1團體事件／2共享成員topic，無新身份、人年或日期事實。總數1,391／1,399／1,077／4,010；990已核來源人年、2,587日期事實，完整分母unknown；matrix 313／312／296 gap／16 partial／1 reference／0 full。研究validator待執行；research-only，runtime／存檔／replay／凍結0.11未改。詳見[H325研究稿](docs/research/akb-2010-election-official-guidebook-reader-predictions-and-erratum-h325.md)。\n\n${inventoryText}`;
writeFileSync(inventory, inventoryText, 'utf8');

const readme = path.resolve(root, 'README.md');
let readmeText = readFileSync(readme, 'utf8');
readmeText = readmeText.replace(/^> 研究狀態（2026-11-15）：.*$/m, '> 研究狀態（2026-11-15）：R15累積1,391來源／1,399主張／1,077團體事件／4,010成員事件候選；420身份、49條路徑、990個已核來源人年、2,587筆日期事實。完整名冊與人年分母仍unknown。matrix 313列（312檢查／296 gap／16 partial／1 reference／0 full）；指定研究validator待執行。H325新增三來源／四主張／一團體事件及佐藤亜美菜、河西智美兩項共享2010出版勘誤topic，講談社索引日期／價格與AKB同期公告差異未解；runtime／存檔／replay／凍結0.11未改。');
readmeText = readmeText.replace(/研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H324[\s\S]*?詳見\[H324研究稿\]\(docs\/research\/akb-2010-kamikyokutachi-first-weekly-album-no1-h324\.md\)\./, '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H325查證AKB48官方總選指南書發售公告、108名profile／TOP10預測設計及兩名成員profile勘誤；兩項成員topic沿用既有2010人年。講談社書目搜尋索引顯示5月10日／1,047円，但直頁HTTP 403；與AKB官方公告的5月12日／1,000円含稅差異未解。新增3來源／4主張／1團體事件／2共享topic，沒有新身份／人年／日期事實。累計1,391來源、1,399主張、1,077團體事件、4,010成員候選；990已核人年、2,587日期事實，完整分母unknown。History matrix 313列（312檢查／296 gap／16 partial／1 reference／0 full）；研究validator待執行。新飯認識profile、老飯私下預測、延後或略過都只作條件式原創故事，未假設玩家正式投稿、購買、地方供貨或持有哪一版。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H325研究稿](docs/research/akb-2010-election-official-guidebook-reader-predictions-and-erratum-h325.md)。');
writeFileSync(readme, readmeText, 'utf8');

for (const [relative, label] of [['CODEX_HANDOFF.md', 'CODEX_HANDOFF'], ['DEBUG_HANDOFF.md', 'DEBUG_HANDOFF']]) {
  const file = path.resolve(root, relative); let text = readFileSync(file, 'utf8');
  const heading = `# ${label}`;
  const line = `\n\n- **最新批次：H325；研究validator待執行。**AKB官方總選指南書公告及勘誤直讀，補新飯profile入門、老飯TOP10預測，以及佐藤亜美菜／河西智美兩個共享公開出版topic；講談社書目搜尋索引與AKB公告的發售日期／價格差異保留未解。新增3來源／4主張／1團體事件／2成員候選；無新身份／人年／日期事實。總數1,391／1,399／1,077／4,010；990已核人年、2,587日期事實，分母unknown；matrix 313／312／296 gap／16 partial／1 reference／0 full。玩家遭遇research-only，runtime／存檔／replay／凍結0.11未改。詳見[H325稿](docs/research/akb-2010-election-official-guidebook-reader-predictions-and-erratum-h325.md)。\n`;
  assert(text.startsWith(heading), `Unexpected handoff start: ${relative}`);
  const nextHeading = text.indexOf('\n\n', heading.length);
  text = text.slice(0, nextHeading < 0 ? heading.length : nextHeading) + line + text.slice(nextHeading < 0 ? heading.length : nextHeading);
  writeFileSync(file, text, 'utf8');
}

console.log(JSON.stringify({ batch: 'H325', counts: { sources: sources.length, claims: claims.length, events: events.length, memberEventCandidates: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, dateFacts: read('data/research/2026-10-25-member-chronology/member-roster-register.json').counts.member_date_evidence_facts, matrix: matrix.counts }, backups: backupDir }, null, 2));

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`, memberEvents: `${base}/member-events.json`, discoveries: `${base}/member-discoveries.json`,
  staged: `${chronology}/staged-members.json`, coverage: `${chronology}/member-year-coverage.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const before = { sources: 1391, claims: 1399, events: 1077, memberEvents: 4010, identities: 420, years: 990, dateFacts: 2587, rows: 313, checks: 312, gaps: 296, latest: 'H325' };
assert(data.sources.length === before.sources && data.claims.length === before.claims && data.events.length === before.events && data.memberEvents.length === before.memberEvents, 'H326 baseline corpus changed; reconcile before applying.');
assert(data.coverage.counts.unique_member_identity_records === before.identities && data.coverage.counts.known_verified_member_year_records === before.years && data.roster.counts.member_date_evidence_facts === before.dateFacts, 'H326 identity/year/date baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === before.rows && data.matrix.counts.checks === before.checks && data.matrix.counts.gap === before.gaps && data.summary.latest_research_batch === before.latest, 'H326 matrix or current handoff baseline changed; reconcile before applying.');

const ids = {
  source: 'AKB15-S1393', claim: 'AKB15-C1400', event: 'akb-2010-election-appeal-comment-distribution-2010-05-19',
  topic: 'akb_2010_election_appeal_comments_2010-05-19', matrix: 'H326',
};
assert(!data.sources.some((row) => row.id === ids.source || row.url === 'https://www.akb48.co.jp/news/detailpage/5599'), 'H326 official page already exists; inspect before continuing.');
assert(!data.claims.some((row) => row.id === ids.claim) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H326 identifiers already exist; inspect before continuing.');
assert(!existsSync(path.resolve(root, 'docs/research/akb-2010-election-appeal-comments-may19-h326.md')), 'H326 report already exists; inspect instead of overwriting.');

const people = [
  { id: 'akb-person:b112fb4e7fb7', name: '松原夏海', generation: 2, cohort: '2期', before: 4, target: 5, identityStore: 'staged' },
  { id: 'akb-person:a899b22c255e', name: '米沢瑠美', generation: 3, cohort: '3期', before: 4, target: 5, identityStore: 'staged', printed_label: 'SKE48チームK' },
  { id: 'akb-candidate:g3-watanabe-mayu', name: '渡辺麻友', generation: 3, cohort: '3期', before: 8, target: 8, identityStore: 'discovery', priority: 'historical_kami8' },
  { id: 'akb-candidate:ske-team-k2-wakabayashi-tomoka', name: '若林倫香', generation: null, cohort: 'SKE48 チームKⅡ', before: 0, target: 2, identityStore: 'new_discovery' },
];
for (const person of people.slice(0, 3)) {
  const member = data.coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  const year = data.coverage.member_years.find((row) => row.member_id === person.id && row.year === 2010);
  assert(member && year && year.counted_topic_count === person.before && year.reference_topic_count === person.target, `H326 baseline changed for ${person.name}.`);
  assert(!member.member_event_candidates.some((row) => row.topic_group === ids.topic) && !member.membership_intervals_verified.some((row) => row.activity_presence_at === '2010-05-19'), `H326 duplicate member/year evidence for ${person.name}.`);
}
assert(!data.coverage.members.some((row) => row.id === people[3].id || row.name_ja === people[3].name), 'H326 source-discovered identity already exists in the unified table.');
assert(!data.discoveries.some((row) => row.id === people[3].id || row.name_ja === people[3].name), 'H326 source-discovered identity already exists in the discovery queue.');

const source = {
  id: ids.source,
  title: 'AKB48官方：2010-05-19總選アピールコメント配信名單與DMM觀看條件',
  url: 'https://www.akb48.co.jp/news/detailpage/5599',
  published_at: '2010-05-19',
  publication_date_status: 'Official notice directly displays 2010-05-19; no publication time or timezone is shown.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_contemporaneous_daily_video_distribution_notice_directly_opened',
  observed_via: 'Directly opened AKB48 official notice. It says the May 19 election appeal-comment distribution list contains four people: AKB48チームA 松原夏海; the page prints “SKE48チームK 米沢 瑠美” (preserved as the page label; not normalized into her identity or affiliation); AKB48チームB 渡辺 麻友; and SKE48チームKⅡ 若林 倫香. It lists the same page-specific viewing-registration routes: AKB48 LIVE!! ON DEMAND monthly members, DMM.com free members, or email registration to the AKB48 version newsletter on the election special page. The notice calls viewing free for registered routes but does not establish total plan cost, account access by region, device compatibility, actual playback or ballot eligibility. It specifies 1MB streaming, no 3MB stream and no download.',
  content_sensitivity: 'Public campaign roster and video-access metadata; no video, transcript, image, private response or fan handle copied.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: 'Directly opened official page; dated roster, printed team labels and page-specific streaming/access wording visible.',
};

const claim = {
  id: ids.claim,
  claim: 'AKB48官方2010-05-19「AKB48総選挙」アピールコメント配信名單正文列四名：AKB48チームA松原夏海、頁面印作「SKE48チームK」的米沢瑠美、AKB48チームB渡辺麻友、SKE48チームKⅡ若林倫香。官方同頁列出指定登記路徑及1MB串流、不提供3MB串流或下載。米沢的隊伍標籤只按原頁保存，與既有身份資料的關係未在本頁解釋；列名不證明玩家播放、個別投票資格或連續在籍。',
  source_ids: [ids.source],
  event_date: '2010-05-19',
  known_since: '2010-05-19',
  valid_from: null,
  valid_to: null,
  date_precision: 'Official page date is 2010-05-19; no publication time or timezone is displayed.',
  verification_status: 'Directly opened official announcement lists four distribution participants and page-specific access/stream terms; the 米沢瑠美 affiliation label is preserved as printed and unresolved.',
  claim_type: '2010_ELECTION_APPEAL_COMMENT_DAILY_DISTRIBUTION_ROSTER_AND_ACCESS',
  module: 'GROUP_PUBLIC_WORK_AND_MEMBER_YEAR_TOPICS',
  sensitivity: 'normal',
  content_sensitivity: 'Public official participant listing and access metadata only.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'This is one date-specific official distribution roster, not a complete election candidate list, proof that every named clip played or was viewed, a voting rule, a full group snapshot, or evidence of an individual player’s access. Preserve the source’s “SKE48チームK 米沢 瑠美” string without changing 米沢瑠美’s canonical identity/cohort; the notice does not explain the label. The page lists monthly DMM membership, DMM free membership, and email registration as routes described under free viewing, but total plan cost, regional availability, account success and device support are unknown. It specifies 1MB streaming only, no 3MB and no download.',
  content_review_status: 'A fictional player may encounter the notice or attempt a clip only when their date, device, account, connection and location permit; reading the list, deferring or skipping also remain possible. No member dialogue, fan response, successful playback or private relationship is inferred.',
};

const presence = (person) => ({
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2010-05-19',
  interval_type: 'date-specific official election appeal-comment distribution listing; confirms the page names this person on one date only and does not establish formal accession, affiliation from an anomalous printed label, or continuous membership',
  source_ids: [ids.source],
  verification_status: `AKB48 official 2010-05-19 notice names ${person.name} in the dated distribution list; no continuous interval inferred${person.printed_label ? `; printed team string “${person.printed_label}” retained without normalization` : ''}`,
});

const memberRows = people.map((person) => {
  const slug = person.id.split(':').at(-1);
  const tier = person.priority ? 'historical_kami8_8_topics' : person.generation !== null && person.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_to_3_topics';
  return {
    id: `akb15-member-h326-appeal-${slug}-2010-05-19`,
    generation: person.generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: person.name,
    event_date: '2010-05-19',
    announcement_date: '2010-05-19',
    known_since: '2010-05-19',
    kind: 'officially_listed_2010_election_appeal_comment_distribution_member',
    topic_group: ids.topic,
    related_event_id: ids.event,
    related_event_ids: [ids.event],
    source_ids: [ids.source],
    claim_ids: [ids.claim],
    verification_status: `Official 2010-05-19 page body names ${person.name} in the dated election appeal-comment distribution list; a listing is not proof of video playback or individual player access${person.printed_label ? '; the anomalous “SKE48チームK” label is retained without canonical affiliation changes' : ''}.`,
    content_sensitivity: 'public_campaign_member_listing_metadata',
    member_year_counted: true,
    research_target_tier: tier,
    playability: 'research_only; listing does not establish the player saw the page, streamed the clip, met registration conditions, had a compatible device or could connect from their region',
    date_precision: 'Official page is dated 2010-05-19; no publication time or timezone is shown.',
    scope_note: `Counts one source-backed public campaign-listing topic for ${person.name}. The official page does not provide the video transcript or individual playback evidence. ${person.printed_label ? 'Preserve its printed SKE48 Team K label as an unresolved page string; do not use it to alter this member’s canonical cohort.' : person.generation === null ? 'The official SKE48 Team KII label supports only this dated presence; exact intake cohort and continuous service dates remain unknown.' : 'No formal membership boundary or continuous activity interval is inferred.'}`,
  };
});

const event = {
  generation: null,
  member_ids: people.map((person) => person.id),
  member_names_ja: people.map((person) => person.name),
  id: ids.event,
  event_date: '2010-05-19',
  known_since: '2010-05-19',
  kind: 'official_daily_election_appeal_comment_distribution_roster',
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  verification_status: 'Directly opened 2010-05-19 official notice lists four named distribution participants; the 米沢瑠美 team label is retained as printed and unresolved.',
  actual_attendance: 'not_applicable; the page lists online video-distribution names and does not establish a player viewing or in-person attendance',
  scope_note: 'The official page lists four names for the May 19 distribution and its specified registration routes, 1MB streaming, and no 3MB or download. The label “SKE48チームK 米沢 瑠美” is transcribed without normalization; no team transfer or affiliation change is inferred. The roster is not the complete election candidate list or a playback log. Device, connection, account cost, region and individual access remain unknown.',
  playability: 'research_only; a fictional player may see the list, try an eligible page-specific route if the necessary account/device/network/region conditions are met, defer until after school or work, read only, or skip. The source does not establish successful playback, voting eligibility, member response or private connection.',
};

const matrixRow = {
  id: ids.matrix,
  subject: '2010-05-19逐日總選アピールコメント名單、SKE列名異常與DMM串流路徑',
  year_range: '2010-05-19',
  claim_ids: [ids.claim],
  claim_source: files.claims,
  research_status: 'AKB48官方直讀頁列四名總選宣傳影片配信成員與頁面指定觀看路徑；米沢瑠美被標成「SKE48チームK」，照錄並保留疑義，不改canonical affiliation。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '只把官方2010-05-19頁面列名及其頁面文字當作已核事實；保存四名及原文team labels，尤其「SKE48チームK 米沢 瑠美」不可自動改隊／改期別。把若林倫香建立為SKE48チームKⅡ來源發現身份，僅有2010-05-19日期限定公開列名，不推加入日、期別、連續在籍或畢業日期。AKB既有三身份只加同日presence與一個共享topic。分開官方提供的月額DMM會員、DMM免費會員、總選特設頁電郵登記路徑及1MB串流、不提供3MB／下載；不假設免費方案總成本、海外/地域可用、裝置支援、實際播放或投票資格。保留只讀名單、成功/失敗嘗試、延期、工作／上學錯過及略過等條件分支。全部research-only，runtime未接入。',
  evidence: [
    `${files.sources}#${ids.source}`, `${files.claims}#${ids.claim}`, `${files.events}#${ids.event}`,
    ...memberRows.map((row) => `${files.memberEvents}#${row.id}`), `${files.coverage}#2010-05-19 dated presence for four listed names`, `${files.roster}#four source-linked date facts`, `docs/research/akb-2010-election-appeal-comments-may19-h326.md`,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one official date-specific roster, four member topics and one SKE48 Team KII source-discovered identity. It does not establish full election eligibility, individual playback or runtime playability.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h326-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), 'scripts/validate-r15-research.mjs']) {
  const sourcePath = path.resolve(root, file);
  if (existsSync(sourcePath)) copyFileSync(sourcePath, path.join(backupDir, path.basename(file)));
}

data.sources.push(source);
data.claims.push(claim);
data.events.push(event);
data.memberEvents.push(...memberRows);

for (const person of people) {
  const member = data.coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  const topic = memberRows.find((row) => row.member_id === person.id);
  const activity = presence(person);
  const stored = person.identityStore === 'staged'
    ? data.staged.find((row) => row.id === person.id && row.name_ja === person.name)
    : data.discoveries.find((row) => row.id === person.id && row.name_ja === person.name);

  if (person.identityStore !== 'new_discovery') assert(member && stored, `H326 cannot resolve an existing unified identity for ${person.name}.`);
  if (person.identityStore === 'new_discovery') {
    const discovery = {
      id: person.id, name_ja: person.name, cohort: person.cohort, cohort_labels: [person.cohort], source_ids: [ids.source],
      verification_status: 'AKB48 official 2010-05-19 notice names 若林倫香 under SKE48チームKⅡ in one dated distribution listing; the source confirms this dated public presence only, not intake generation, formal accession, continuous membership or departure.',
      joined_at: null, last_enrolled_at: null, content_sensitivity: 'public_member_metadata',
      next_action: 'Search official SKE48 intake and member-history sources for identity/cohort and lifecycle dates; retain this 2010-05-19 presence slice without inferring continuity.',
      membership_years_verified: [2010], membership_intervals_verified: [activity],
    };
    data.discoveries.push(discovery);
  } else {
    stored.source_ids = [...new Set([...(stored.source_ids ?? []), ids.source])];
    stored.membership_years_verified = [...new Set([...(stored.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
    stored.membership_intervals_verified ??= [];
    stored.membership_intervals_verified.push(activity);
    stored.verification_status = `${stored.verification_status ?? ''}; official 2010-05-19 election appeal-comment notice names ${person.name}; date-specific presence only${person.printed_label ? '; printed SKE48チームK label retained without changing canonical affiliation' : ''}`;
  }

  if (member) {
    member.source_ids = [...new Set([...(member.source_ids ?? []), ids.source])];
    member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
    member.membership_intervals_verified.push(activity);
    member.roster_source_status = `${member.roster_source_status}; AKB48 official 2010-05-19 appeal-comment page names ${person.name}; one-date presence only${person.printed_label ? '; page’s SKE48チームK string retained as an unresolved printed label' : ''}`;
    member.event_count_by_verified_year['2010'] = (member.event_count_by_verified_year['2010'] ?? 0) + 1;
    member.member_event_candidates.push({ id: topic.id, event_date: topic.event_date, event_year: 2010, kind: topic.kind, topic_group: topic.topic_group, source_ids: topic.source_ids, verification_status: topic.verification_status, counted_toward_member_year_target: true });
  } else {
    data.coverage.members.push({
      id: person.id, name_ja: person.name, roster_source_status: 'AKB48 official 2010-05-19 appeal-comment distribution page names 若林倫香 under SKE48チームKⅡ; exact intake generation, formal accession, and continuous membership boundaries remain unknown.',
      source_ids: [ids.source], joined_at: null, last_enrolled_at: null, withdrawal_request_announced_at: null,
      membership_intervals_verified: [activity], membership_years_verified: [2010],
      member_event_candidates: [{ id: topic.id, event_date: topic.event_date, event_year: 2010, kind: topic.kind, topic_group: topic.topic_group, source_ids: topic.source_ids, verification_status: topic.verification_status, counted_toward_member_year_target: true }],
      event_count_by_verified_year: { 2010: 1 }, research_priority_groups: [], research_priority_note: null, identity_alias_ids: [], identity_resolution_ids: [],
      next_action: 'Verify SKE48 intake generation and lifecycle dates using official sources; the May 19 official list proves only date-specific public activity.',
      cohort_labels: [person.cohort],
      cohort_memberships: [{ cohort_label: person.cohort, cohort_type: 'recruitment_or_affiliation_path', source_ids: [ids.source], verification_status: ['Official 2010-05-19 notice names 若林倫香 under SKE48チームKⅡ for one dated distribution listing; no generation or continuous interval inferred.'], joined_at: null, last_enrolled_at: null, withdrawal_request_announced_at: null, membership_years_verified: [2010], membership_intervals_verified: [activity] }],
      runtime_data: null, source_discovered_candidate: true,
    });
  }

  const year = data.coverage.member_years.find((row) => row.member_id === person.id && row.year === 2010);
  const cohort = data.coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  assert(cohort, `H326 cohort path missing for ${person.name}: ${person.cohort}`);
  if (person.identityStore !== 'new_discovery') {
    assert(year && year.counted_topic_count === person.before, `H326 counted-topic baseline changed for ${person.name}.`);
    year.interval_source_ids = [...new Set([...(year.interval_source_ids ?? []), ids.source])];
    year.counted_topic_count += 1;
    year.counted_topic_ids.push(ids.topic);
    year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  } else {
    data.coverage.member_years.push({
      member_id: person.id, name_ja: person.name, year: 2010, interval_source_ids: [ids.source], cohort_label: person.cohort,
      counted_topic_count: 1, counted_topic_ids: [ids.topic], generation: null, assigned_priority_groups: [], reference_topic_count: 2, required_topic_count: 2,
      target_is_mandatory: false, coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search',
      id: `${person.id}@2010`, cohort_labels: [person.cohort],
    });
    cohort.member_ids = [...new Set([...cohort.member_ids, person.id])];
    cohort.member_year_record_ids = [...new Set([...cohort.member_year_record_ids, `${person.id}@2010`])];
    cohort.source_discovered_name_count += 1;
    cohort.candidate_unique_name_count += 1;
  }
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(topic.id);
  cohort.known_verified_member_year_count = data.coverage.member_years.filter((row) => row.cohort_label === person.cohort).length;
  if (person.identityStore === 'new_discovery') {
    cohort.roster_scope_note = 'This path can hold source-discovered 48 Group identities without an AKB numbered intake generation. Each member-year remains limited to source-backed 48 Group public activity or membership evidence; unknown cohort and lifecycle boundaries stay unknown.';
    cohort.member_year_coverage_status = 'partial_source_verified_active_intervals_or_date_specific_presence; full cohort/year denominator unknown; no missing event is treated as verified absence';
    cohort.research_status = 'partial_source_named_activity; intake roster and full member/year denominator unknown';
  }
}

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.unique_member_identity_records = data.coverage.members.length;
data.coverage.counts.known_verified_member_year_records = data.coverage.member_years.length;
data.coverage.counts.source_discovered_candidate_names = data.discoveries.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
data.coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = data.coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
data.coverage.counts.verified_member_year_denominator = null;

data.roster.counts.canonical_identity_records = data.coverage.members.length;
data.roster.counts.known_date_presence_member_year_records = data.coverage.member_years.length;
data.roster.counts.member_date_evidence_facts += people.length;
data.roster.counts.full_member_year_denominator = null;
data.roster.counts.full_roster_denominator = null;

data.matrix.rows.push(matrixRow);
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.length - 1;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => row.runtime_status === 'reference_study_only' || row.runtime_status === 'not_applicable_reference_study').length;

const reportPath = 'docs/research/akb-2010-election-appeal-comments-may19-h326.md';
const report = `# H326｜2010-05-19 總選アピールコメント：逐日名單與觀看路徑\n\n**研究日期：2026-11-16｜狀態：research-only；沒有接入runtime、存檔或replay。**\n\n## 官方公告可核對內容\n\nAKB48官方新聞頁標示2010年5月19日，寫明當日總選アピールコメント配信名單為四人：AKB48チームA **松原夏海**、頁面原文標作「SKE48チームK」的 **米沢 瑠美**、AKB48チームB **渡辺 麻友**、SKE48チームKⅡ **若林 倫香**。逐字保留米沢頁面隊伍標籤；這個單頁沒有解釋原因，不能據此將她改編入SKE或重寫其canonical cohort。[AKB48官方公告（2010-05-19）](https://www.akb48.co.jp/news/detailpage/5599)\n\n同頁列出的觀看登記方法，是AKB48 LIVE!! ON DEMAND月額見放題會員、DMM.com免費會員，或在「AKB48 17thシングル 選抜総選挙」特設頁登記AKB48版郵件。頁面把這些路徑放在免費觀看說明下，但沒有交代月額方案總成本、地域／海外可用性、帳戶能否成功開通或裝置相容。公告另稱提供1MB串流、不提供3MB配信及下載；不把這寫成實際播放、保存時間或玩家看過影片的證據。\n\n這是一張日期限定的影片配信名單，不是完整總選候選人名冊、投票資格說明或出席記錄。來源只證明官方頁於該日列出四個名字；未核該日影片內容、完整活動進度、觀看數或玩家個人接觸。\n\n## 成員軸處理\n\n| 成員 | 在共用成員表的處理 | 2010研究topic |\n|---|---|---:|\n| 松原夏海 | 掛回既有2期身份；新增5月19日日期限定公開列名，不推連續在籍。 | 4→5 |\n| 米沢瑠美 | 掛回既有3期身份；保留來源印作「SKE48チームK」的異常標籤，不改身份／隊伍。 | 4→5 |\n| 渡辺麻友 | 掛回既有3期來源發現身份；原已達歷代神8的8題參考，新增一項不同日期的公開campaign topic。 | 8→9 |\n| 若林倫香 | 以SKE48チームKⅡ來源發現候選加入同一成員／人年表；僅確認2010-05-19被官方頁列名，期別、加入與離隊日期未知。 | 新增2010人年，1/2題 |\n\n共新增一個來源、一項主張、一個團體層日期事件及四個具名topic；若林使來源發現身份增加一名、人年增加一筆。四個名單日期切片增加四筆來源日期證據。完整名冊／人年分母仍unknown；不把這批四人當總選完整名單。松原與米沢達到1–7期每人五題的研究參考；渡辺麻友保留神8八題參考以上。目標只是資料覆蓋提示，並非要為玩家每年彈四題。\n\n## 原創玩家遭遇（未實作）\n\n新飯可以先讀到四個名字，選一個之後再找；老飯可以因已熟悉成員而略過熟人，只留意地方團／研究名單裡的新名字。中學生在家用共用電腦、通勤者只有短暫休息、輪班者下班才登入，都可以只看文字名單、在帳戶與網絡條件允許時再試播放，延期或錯過。想看而串流失敗、只記得名單、或完全不理會這項campaign也都是合理結果。\n\n這些是角色條件式原創故事，不是粉絲見證或真實玩家資料。沒有重寫影片台詞、虛構成員對玩家的反應、預設玩家投票／入坑，也不以花錢或成功播放作成就。\n\n## 尚未核實\n\n- 5月18日官方日期索引雖列同名配信公告，這批未取得該日正文名單；不能沿用到5月19日或推斷兩天人員差異。\n- 四段影片實際上架、內容、觀看次數、後續留存及任何個人播放紀錄。\n- DMM月額費用細目、海外可用性、電子郵件登記的地域資格、當時裝置／瀏覽器相容與角色實際上網條件。\n- 米沢瑠美被標作「SKE48チームK」的原因；本文保留原字樣、不自行修正。若林倫香的加入／期別／離隊有效日期。\n\n以上為來源研究與玩法草稿；**事件未實作，也沒有遊戲、存檔、replay或瀏覽器實玩驗收。**\n`;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');

write(files.sources, data.sources); write(files.claims, data.claims); write(files.events, data.events); write(files.memberEvents, data.memberEvents); write(files.discoveries, data.discoveries); write(files.staged, data.staged); write(files.coverage, data.coverage); write(files.roster, data.roster); write(files.matrix, data.matrix);

const summary = data.summary;
Object.assign(summary, {
  sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length, member_event_candidates: data.memberEvents.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap,
  history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism, history_matrix_reference_study_only: data.matrix.counts.reference_study_only, history_matrix_full: data.matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...data.matrix.counts }, latest_research_batch: ids.matrix, latest_batch: ids.matrix,
  latest_batch_note: 'H326: official 2010-05-19 election appeal-comment notice names four distribution participants and lists its DMM/email access paths and 1MB/no-download stream terms. The “SKE48チームK 米沢 瑠美” label remains verbatim and unresolved. Adds one official source, one claim, one group event, four member topics, one source-discovered identity/person-year and four date-presence facts; runtime unchanged.',
  latest_research_batch_note: 'H326 official 2010-05-19 dated campaign listing; one source/claim/group event, four member topics, one source-discovered identity/person-year, and four date facts. The 米沢瑠美 team label remains source-printed and unresolved; no video playback or player access is proven.',
  latest_batch_runtime_changed: false, latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 4, latest_batch_member_event_candidates_added: 4,
  latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 1, latest_batch_member_years_added: 1, latest_batch_new_member_year_names: ['若林倫香'],
  latest_batch_identity_records_added: 1, latest_batch_completed_member_topics: 4, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: people.map((row) => row.name), latest_batch_member_year_pairs: people.map((row) => `${row.name}@2010`),
  latest_batch_topic_counts: { 松原夏海: 5, 米沢瑠美: 5, 渡辺麻友: 9, 若林倫香: 1 },
  member_year_coverage: {
    ...summary.member_year_coverage, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
    verified_member_year_denominator: null, source_member_event_candidate_rows: data.coverage.counts.source_member_event_candidate_rows,
    member_years_meeting_assigned_topic_target: data.coverage.counts.member_years_meeting_assigned_topic_target,
    member_years_below_assigned_topic_target: data.coverage.counts.member_years_below_assigned_topic_target,
    latest_batch: 'H326 adds one source-discovered SKE48 Team KII identity/person-year for 若林倫香 from the official May 19 distribution listing and four date-specific member topics; no continuous membership dates inferred.',
    latest_batch_member_event_rows: 4, latest_batch_new_member_years: 1, latest_batch_new_member_year_names: ['若林倫香'], latest_batch_sources_added: 1,
    latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 0, latest_batch_existing_member_rows_enriched: 3,
    early_member_event_candidates: data.memberEvents.length - 42, latest_batch_completed_member_topics: 4, latest_batch_member_names: people.map((row) => row.name),
    latest_batch_member_year_pairs: people.map((row) => `${row.name}@2010`), latest_batch_member_years_added: 1,
  },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H326 records are ingested; run scripts/validate-r15-research.mjs before reporting the final research validation count.',
});
write(files.summary, summary);

console.log(JSON.stringify({ batch: 'H326', added: { sources: 1, claims: 1, groupEvents: 1, memberCandidates: 4, identities: 1, personYears: 1, dateFacts: 4 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberCandidates: data.memberEvents.length, identities: data.coverage.members.length, personYears: data.coverage.member_years.length, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, backup: backupDir }, null, 2));

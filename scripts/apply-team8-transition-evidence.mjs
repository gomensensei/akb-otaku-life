import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  stagedMembers: 'data/research/2026-10-25-member-chronology/staged-members.json',
  rosterScopes: 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const stagedMembers = read(paths.stagedMembers);
const rosterScopes = read(paths.rosterScopes);
const matrix = read(paths.matrix);
const unique = (rows) => [...new Set(rows)];
const addOrReplace = (rows, row) => {
  const index = rows.findIndex((item) => item.id === row.id);
  if (index === -1) rows.push(row);
  else rows[index] = { ...rows[index], ...row };
};
const addSourceClaim = (sourceId, claimId) => {
  const source = sources.find((row) => row.id === sourceId);
  const claim = claims.find((row) => row.id === claimId);
  if (!source || !claim) throw new Error(`Missing cross-reference ${sourceId}/${claimId}.`);
  source.claims = unique([...(source.claims ?? []), claimId]);
  claim.source_ids = unique([...(claim.source_ids ?? []), sourceId]);
};

const okuboId = 'akb-person:f5044e711024';
const moriwakiId = 'akb-person:1e5f2b2fe1bd';
const hattoriId = 'akb-person:d503ffec3a49';
const yoshidaId = 'akb-person:2655393a3dd0';
const okubo = stagedMembers.find((row) => row.id === okuboId && row.name_ja === '奥洞千捺');
const moriwaki = stagedMembers.find((row) => row.id === moriwakiId && row.name_ja === '森脇由衣');
if (!okubo || !moriwaki) throw new Error('Expected existing canonical Team 8 withdrawal records.');
const moriwakiHad2015Year = (moriwaki.membership_years_verified ?? []).includes(2015);

addOrReplace(sources, {
  id: 'AKB15-S1257',
  title: 'AKB48公式ニュース：チーム8の岐阜代表 奥洞千㮈卒業と岐阜県オーディションに関して（公式索引記録）',
  url: 'https://www.akb48.co.jp/news/detailpage/16590',
  published_at: '2014-06-18',
  publication_date_status: 'Official search-index result shows 2014-06-18; direct historical URL now redirects to the current official homepage.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary_search_index_only',
  retrieval_status: 'official_search_index_captured_direct_url_redirects_to_current_homepage',
  observed_via: 'The official search result preserves the headline spelling 奥洞千㮈 while the reproduced first-person message spells her name 奥洞千捺. It states the article records her request to leave Team 8, her message says she decided to withdraw from member activity, and a new Gifu audition is announced. The direct historical URL redirects to the current official homepage; retain the article content as official search-index evidence only.',
  content_sensitivity: 'Public member career announcement; use neutral paraphrase and do not infer private details.',
  rights_status: 'Metadata and limited paraphrase only; no full notice body mirrored.',
  claims: ['AKB15-C1246', 'AKB15-C1245'],
});
addOrReplace(sources, {
  id: 'AKB15-S1258',
  title: 'AKB48公式ニュース：福岡県代表 森脇由衣の活動辞退公告（公式索引記録）',
  url: 'https://www.akb48.co.jp/news/detailpage/19710',
  published_at: '2015-01-26',
  publication_date_status: 'Official search-index result shows 2015-01-26; direct historical URL currently returns 404.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary_search_index_only',
  retrieval_status: 'official_search_index_captured_direct_404',
  observed_via: 'The official indexed notice names 森脇由衣 as Team 8 Fukuoka representative, records her request to withdraw from Team 8 activity, and announces a future Fukuoka audition. The notice does not give an effective separation date or the later audition date/result. Direct retrieval of the historical page currently returns 404.',
  content_sensitivity: 'Public member career announcement; use neutral paraphrase and do not infer private details.',
  rights_status: 'Metadata and limited paraphrase only; no full notice body mirrored.',
  claims: ['AKB15-C1247', 'AKB15-C1245'],
});
addOrReplace(sources, {
  id: 'AKB15-S1259',
  title: 'AKB48 Team 8公式ニュース：福岡県代表メンバー決定、吉田華恋初披露',
  url: 'https://www.akb48team8.jp/news/kyushu/20150403-01.php',
  published_at: '2015-04-03',
  publication_date_status: 'Official Team 8 archive displays the publication date.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary',
  retrieval_status: 'directly_opened',
  observed_via: 'Direct official Team 8 article says the Fukuoka prefectural audition took place in March 2015 and 吉田華恋 was chosen as the new representative. It identifies her as 12 at the public announcement and says her first public presentation was at the 2015-04-03 anniversary concert, where she performed ロマンスかくれんぼ solo. The exact audition and selection dates are not stated.',
  content_sensitivity: 'Public member career and performance metadata; age is included only as contemporary official context.',
  rights_status: 'Metadata and limited paraphrase only; no image or article body mirrored.',
  claims: ['AKB15-C1248', 'AKB15-C1245'],
});
addOrReplace(sources, {
  id: 'AKB15-S1260',
  title: 'AKB48 Team 8公式アーカイブ：岐阜県代表 服部有菜の決定と初披露',
  url: 'https://www.akb48team8.jp/news/list/20140727-02.php',
  published_at: '2014-07-27',
  publication_date_status: 'Official Team 8 archive displays the publication date.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary',
  retrieval_status: 'directly_opened',
  observed_via: 'Direct Team 8 archive identifies 服部有菜 as selected in the earlier Gifu prefectural audition and scheduled for first presentation at the July 27 TBC Summer Festival. The page gives her age and school year as contemporary public context; no exact audition or selection day is stated.',
  content_sensitivity: 'Public member career metadata.',
  rights_status: 'Metadata and limited paraphrase only; no image or article body mirrored.',
  claims: ['AKB15-C767', 'AKB15-C1245'],
});

addOrReplace(claims, {
  id: 'AKB15-C1246',
  claim: 'AKB48官方索引所列2014-06-18公告記錄岐阜縣代表奥洞千捺提出退出Team 8活動的申請；索引捕獲的本人公開留言稱已決定辭退成員活動，公告同時招募新的岐阜縣代表。舊頁直連現導向官方首頁，故全文層級維持官方搜尋索引；公告／申請日期可核，正式最後活動日及有效離隊日未載。',
  source_ids: ['AKB15-S1257'],
  event_date: '2014-06-18',
  known_since: '2014-06-18',
  date_precision: 'Exact date displayed by official search index; announcement/request date only, not an independently confirmed effective separation date.',
  verification_status: 'official_search_index_only; member_message_attributes_decision_to_withdraw; effective_departure_and_last_activity_dates_unknown',
  claim_type: 'TEAM8_GIFU_MEMBER_WITHDRAWAL_ANNOUNCEMENT',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Neutral public career notice; preserve the source wording distinction between the article’s graduation-request heading and the member’s stated decision to withdraw from activity.',
});
addOrReplace(claims, {
  id: 'AKB15-C1247',
  claim: 'AKB48官方索引所列2015-01-26公告記錄福岡縣代表森脇由衣提出辭退Team 8活動的申請，並預告稍後舉行新福岡代表甄選。原公告沒有列出有效離隊日或後續甄選日期／結果；舊頁直連現404。',
  source_ids: ['AKB15-S1258'],
  event_date: '2015-01-26',
  known_since: '2015-01-26',
  date_precision: 'Exact official notice date from search index; announcement/request date only, effective separation date unknown.',
  verification_status: 'official_search_index_only; dated_withdrawal_request_and_future_audition_notice; no_effective_departure_or_audition_result_inferred',
  claim_type: 'TEAM8_FUKUOKA_MEMBER_WITHDRAWAL_AND_RECRUITMENT_ANNOUNCEMENT',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Public member notice; keep the audition as a plan until a later source confirms what happened.',
});
addOrReplace(claims, {
  id: 'AKB15-C1248',
  claim: 'AKB48 Team 8官方頁於2015-04-03記錄：福岡縣甄選在2015年3月舉行，吉田華恋獲選為新代表，並於4月3日Team 8一週年東京公演首次公開；官方記錄她在該場首次亮相時solo演出《ロマンスかくれんぼ》。甄選及選出均無精確日，故只記3月甄選月份與4月3日首次公開，不補推正式加入日。',
  source_ids: ['AKB15-S1259'],
  event_date: '2015-04-03',
  known_since: '2015-04-03',
  date_precision: 'Exact date for public introduction/performance; audition is month-only (March 2015), exact audition/selection date and formal accession date unknown.',
  verification_status: 'verified_direct_official_team8_archive; March audition and April 3 public solo introduction; exact selection and effective membership dates unknown',
  claim_type: 'TEAM8_FUKUOKA_REPRESENTATIVE_SELECTION_AND_FIRST_PUBLIC_PERFORMANCE',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Public audition and first-performance facts; do not infer prior private fan contact or formal membership boundary.',
});

const c1245 = claims.find((row) => row.id === 'AKB15-C1245');
if (!c1245) throw new Error('Missing Team 8 cross-snapshot identity claim C1245.');
c1245.claim = '以AKB48官方2014年Team 8初期47人搜尋索引及2016-02-17官方47CLUB頁的47名縣代表快照交叉對照，可得49個不同canonical身份；兩快照差異涉及岐阜縣的奥洞千捺／服部有菜及福岡縣的森脇由衣／吉田華恋。官方索引分別記錄奥洞2014-06-18退出申請與森脇2015-01-26退出申請；Team 8官方頁記錄福岡甄選在2015年3月舉行及吉田華恋於2015-04-03首次公開並solo演出《ロマンスかくれんぼ》。服部有菜亦於2014-07-27首次公開並演出。日期只作公告／公開活動切片，未補推正式加入或有效離隊日；49是兩個來源限定快照的身份聯集下限，不是歷來完整唯一成員總數。2014初始姓名仍只由官方搜尋索引捕獲，原頁直連404。';
c1245.source_ids = unique([...(c1245.source_ids ?? []), 'AKB15-S1255', 'AKB15-S1257', 'AKB15-S1258', 'AKB15-S1259', 'AKB15-S778']);
c1245.verification_status = 'derived_identity_union_across_two_official_roster_snapshots_with_prefecture_transition_crosschecks; 2014_initial_names_search_index_only_and_direct_404; exact member-year slices do not establish effective accession/departure; lower_bound_only';
for (const id of ['AKB15-S1255', 'AKB15-S1257', 'AKB15-S1258', 'AKB15-S1259', 'AKB15-S778']) addSourceClaim(id, 'AKB15-C1245');
addSourceClaim('AKB15-S1260', 'AKB15-C1245');
addSourceClaim('AKB15-S1260', 'AKB15-C767');

const findOrAddEvent = (row) => {
  const existing = events.find((item) => item.id === row.id);
  if (existing) return existing;
  events.push(row);
  return row;
};
const okuboEvent = findOrAddEvent({
  id: 'akb-2014-team8-gifu-representative-withdrawal-and-recruitment-announced',
  generation: null,
  group_relation: 'AKB48 Team 8岐阜縣代表奥洞千捺提出退出成員活動的申請；官方同時公布岐阜縣代表甄選。',
  member_ids: [okuboId],
  member_names_ja: ['奥洞千捺'],
  event_date: '2014-06-18',
  known_since: '2014-06-18',
  kind: 'official_team8_gifu_representative_withdrawal_and_recruitment_announcement',
  source_ids: ['AKB15-S1257'],
  claim_ids: ['AKB15-C1246', 'AKB15-C1245'],
  verification_status: 'Official public announcement recovered through official search index; the page title says graduation request and the member message says she decided to withdraw from activity. Effective departure and last public activity are unknown.',
  actual_attendance: 'Not applicable; this is a public career announcement and audition notice, not a performance roster.',
  playability: 'research_only; a player may encounter a local news notice or school/fan discussion, follow the Gifu selection, learn about it later in an archive, or miss/skip it; no private member interaction is implied',
  related_event_ids: ['akb-2014-team8-hattori-gifu-representative-debut'],
  scope_note: 'The notice date is source-supported. Do not treat it as the effective last activity date, infer a reason beyond the member’s attributed public note, or mark the later audition complete from this notice.',
});
okuboEvent.source_ids = unique([...(okuboEvent.source_ids ?? []), 'AKB15-S1257']);
okuboEvent.claim_ids = unique([...(okuboEvent.claim_ids ?? []), 'AKB15-C1246', 'AKB15-C1245']);
okuboEvent.related_event_ids = unique([...(okuboEvent.related_event_ids ?? []), 'akb-2014-team8-hattori-gifu-representative-debut']);
const hattoriEvent = events.find((row) => row.id === 'akb-2014-team8-hattori-gifu-representative-debut');
if (!hattoriEvent) throw new Error('Expected the 2014 Hattori first-public-performance event.');
hattoriEvent.related_event_ids = unique([...(hattoriEvent.related_event_ids ?? []), okuboEvent.id]);
hattoriEvent.source_ids = unique([...(hattoriEvent.source_ids ?? []), 'AKB15-S1260']);
const hattoriMemberTopic = memberEvents.find((row) => row.id === 'akb15-member-h134-hattori-yuna-gifu-debut-2014-07-27');
if (!hattoriMemberTopic) throw new Error('Expected the existing Hattori first-public-performance topic.');
hattoriMemberTopic.source_ids = unique([...(hattoriMemberTopic.source_ids ?? []), 'AKB15-S1260']);

const moriwakiEvent = findOrAddEvent({
  id: 'akb-2015-team8-fukuoka-representative-withdrawal-and-recruitment-announced',
  generation: null,
  group_relation: 'AKB48 Team 8福岡縣代表森脇由衣提出辭退成員活動的申請；官方預告稍後舉行新福岡代表甄選。',
  member_ids: [moriwakiId],
  member_names_ja: ['森脇由衣'],
  event_date: '2015-01-26',
  known_since: '2015-01-26',
  kind: 'official_team8_fukuoka_representative_withdrawal_and_recruitment_announcement',
  source_ids: ['AKB15-S1258'],
  claim_ids: ['AKB15-C1247', 'AKB15-C1245'],
  verification_status: 'Official public withdrawal notice recovered through official search index; notice date is verified, while effective departure, later audition date, and selection process are not supplied in this record.',
  actual_attendance: 'Not applicable; this is a public career announcement and future audition notice, not a performance roster.',
  playability: 'research_only; the player may encounter a Fukuoka news notice, follow the later public replacement, learn about it from an archive, or miss/skip it; do not turn the member’s public withdrawal into a private conversation',
  related_event_ids: ['akb-2015-team8-first-anniversary-concert'],
  scope_note: 'The audition is announced as a future plan here. The new representative 吉田華恋 is confirmed by the separate 2015-04-03 public notice; this record does not infer the selection date or effective separation date.',
});
moriwakiEvent.source_ids = unique([...(moriwakiEvent.source_ids ?? []), 'AKB15-S1258']);
moriwakiEvent.claim_ids = unique([...(moriwakiEvent.claim_ids ?? []), 'AKB15-C1247', 'AKB15-C1245']);
moriwakiEvent.related_event_ids = unique([...(moriwakiEvent.related_event_ids ?? []), 'akb-2015-team8-first-anniversary-concert']);
const anniversary = events.find((row) => row.id === 'akb-2015-team8-first-anniversary-concert');
if (!anniversary) throw new Error('Expected the 2015-04-03 Team 8 anniversary event.');
anniversary.related_event_ids = unique([...(anniversary.related_event_ids ?? []), moriwakiEvent.id]);
anniversary.source_ids = unique([...(anniversary.source_ids ?? []), 'AKB15-S1259']);
anniversary.claim_ids = unique([...(anniversary.claim_ids ?? []), 'AKB15-C1248']);

const upsertMemberEvent = (row) => {
  addOrReplace(memberEvents, row);
  return memberEvents.find((item) => item.id === row.id);
};
upsertMemberEvent({
  id: 'akb15-member-team8-2014-gifu-withdrawal-f5044e711024',
  generation: null,
  cohort: 'チーム8',
  member_id: okuboId,
  member_name_ja: '奥洞千捺',
  event_date: '2014-06-18',
  announcement_date: '2014-06-18',
  known_since: '2014-06-18',
  kind: 'official_team8_member_withdrawal_announcement',
  topic_group: 'team8_2014_gifu_representative_withdrawal_announcement',
  related_event_id: okuboEvent.id,
  source_ids: ['AKB15-S1257'],
  claim_ids: ['AKB15-C1246'],
  verification_status: 'official_search_index_only; dated_public_withdrawal_request; effective_separation_and_last_activity_dates_unknown',
  content_sensitivity: 'public_member_career_announcement',
  member_year_counted: true,
  research_priority_tier: 'shared_group_roster_and_lifecycle_topic; no personal highlight claimed',
  playability: 'research_only; the player may see a public notice, learn of the prefectural audition, encounter it later in an archive, or skip it; do not imply private member contact',
  date_precision: 'Official search-index date for public request/announcement only; not a confirmed final activity date.',
  scope_note: 'The member publicly stated a decision to withdraw from activity. The record distinguishes this from the article heading’s graduation-request wording and does not infer motive or effective departure date.',
});
upsertMemberEvent({
  id: 'akb15-member-team8-2015-fukuoka-withdrawal-1e5f2b2fe1bd',
  generation: null,
  cohort: 'チーム8',
  member_id: moriwakiId,
  member_name_ja: '森脇由衣',
  event_date: '2015-01-26',
  announcement_date: '2015-01-26',
  known_since: '2015-01-26',
  kind: 'official_team8_member_withdrawal_announcement',
  topic_group: 'team8_2015_fukuoka_representative_withdrawal_announcement',
  related_event_id: moriwakiEvent.id,
  source_ids: ['AKB15-S1258'],
  claim_ids: ['AKB15-C1247'],
  verification_status: 'official_search_index_only; dated_public_withdrawal_request; effective_separation_date_unknown',
  content_sensitivity: 'public_member_career_announcement',
  member_year_counted: true,
  research_priority_tier: 'shared_group_roster_and_lifecycle_topic; no personal highlight claimed',
  playability: 'research_only; the player may encounter the Fukuoka notice, follow the replacement process after it becomes public, read the notice later, or skip it; do not imply private member contact',
  date_precision: 'Official search-index date for public request/announcement only; not a confirmed final activity date.',
  scope_note: 'Official notice also announces a future audition. The later 吉田華恋 announcement is a separate event; no selection or effective departure date is inferred here.',
});
const yoshidaIntroduction = memberEvents.find((row) => row.id === 'akb15-member-h135-anniversary-concert-2655393a3dd0');
if (!yoshidaIntroduction) throw new Error('Expected the existing Yoshida anniversary/public-introduction topic.');
yoshidaIntroduction.source_ids = unique([...(yoshidaIntroduction.source_ids ?? []), 'AKB15-S1259']);
yoshidaIntroduction.claim_ids = unique([...(yoshidaIntroduction.claim_ids ?? []), 'AKB15-C1248']);
yoshidaIntroduction.verification_status += '; direct Team 8 archive states the Fukuoka audition occurred in March 2015 and names 吉田華恋 as first unveiled April 3 with solo ロマンスかくれんぼ; exact selection day unknown';
yoshidaIntroduction.scope_note += ' This same sourced anniversary topic also covers the documented Fukuoka audition month and 吉田華恋’s public solo first presentation; it does not set her formal membership start date.';

const upsertPresence = (member, year, sourceIds, status, scope) => {
  member.source_ids = unique([...(member.source_ids ?? []), ...sourceIds]);
  member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), year])].sort((a, b) => a - b);
  member.membership_intervals_verified ??= [];
  const interval = {
    year_presence_only: year,
    valid_from: null,
    valid_to: null,
    source_ids: sourceIds,
    interval_type: 'dated official public career notice names the person as a Team 8 prefectural representative; year presence only, no effective membership boundary inferred',
    verification_status: status,
    scope,
  };
  if (!member.membership_intervals_verified.some((row) => row.year_presence_only === year && row.source_ids?.includes(sourceIds[0]))) member.membership_intervals_verified.push(interval);
};
upsertPresence(
  moriwaki,
  2015,
  ['AKB15-S1258'],
  '2015-01-26 official search-index notice names 森脇由衣 as current Fukuoka representative and records a request to withdraw; effective end date unknown',
  'The public notice proves this Team 8 career path was represented in 2015. It does not say that the announcement date was the final performance or effective separation date.',
);
okubo.withdrawal_request_announced_at = '2014-06-18';
okubo.last_enrolled_at = null;
okubo.last_enrolled_date_status = 'Effective departure date unknown; the prior staged 2014-06-18 value is preserved in last_enrolled_original but is reclassified as the official withdrawal-request announcement date.';
okubo.source_membership_status = 'withdrawal_announced; effective_membership_end_date_unknown';
okubo.source_ids = unique([...(okubo.source_ids ?? []), 'AKB15-S1257']);
okubo.departure_type = 'withdrawal';
okubo.verification_status = `${okubo.verification_status}; AKB15-S1257 confirms a dated public withdrawal request on 2014-06-18; effective last activity date remains unknown`;
moriwaki.withdrawal_request_announced_at = '2015-01-26';
moriwaki.source_ids = unique([...(moriwaki.source_ids ?? []), 'AKB15-S1258']);
moriwaki.departure_type = 'withdrawal';
moriwaki.verification_status = `${moriwaki.verification_status}; AKB15-S1258 confirms a public withdrawal request on 2015-01-26; effective last activity date remains unknown`;
moriwaki.last_enrolled_date_status = 'Effective departure date unknown; the original date text is preserved in last_enrolled_original while the official 2015-01-26 notice is recorded as the withdrawal-request announcement date.';
moriwaki.source_membership_status = 'withdrawal_announced; effective_membership_end_date_unknown';

const transitions = [
  {
    id: 'team8-gifu-2014-representative-turnover-slice',
    cohort_label: 'チーム8',
    prefecture: '岐阜県',
    prior_representative: { name_ja: '奥洞千捺', canonical_member_id: okuboId, announced_withdrawal_request_date: '2014-06-18', effective_departure_date: null },
    successor_representative: { name_ja: '服部有菜', canonical_member_id: hattoriId, selected_date: null, first_public_presentation_date: '2014-07-27' },
    transition_status: 'source_bounded_departure_request_and_successor_public_introduction; effective and selection dates unknown',
    source_ids: ['AKB15-S1257', 'AKB15-S778', 'AKB15-S1260'],
    claim_ids: ['AKB15-C1246', 'AKB15-C767', 'AKB15-C1245'],
    scope_note: 'Official search index captures 奥洞千捺’s dated withdrawal request; directly opened Team 8 official notice identifies 服部有菜 as the new Gifu representative and says she was first unveiled/performed on July 27. Do not infer a continuous interval or exact selection date.',
  },
  {
    id: 'team8-fukuoka-2015-representative-turnover-slice',
    cohort_label: 'チーム8',
    prefecture: '福岡県',
    prior_representative: { name_ja: '森脇由衣', canonical_member_id: moriwakiId, announced_withdrawal_request_date: '2015-01-26', effective_departure_date: null },
    successor_representative: { name_ja: '吉田華恋', canonical_member_id: yoshidaId, audition_month: '2015-03', selected_date: null, first_public_presentation_date: '2015-04-03' },
    transition_status: 'source_bounded_departure_request_and_successor_public_introduction; effective and selection dates unknown',
    source_ids: ['AKB15-S1258', 'AKB15-S1255', 'AKB15-S1259', 'AKB15-S786'],
    claim_ids: ['AKB15-C1247', 'AKB15-C1243', 'AKB15-C1248', 'AKB15-C1245'],
    scope_note: 'Official indexed notice records 森脇由衣’s request and announces an audition. The direct Team 8 page later says the Fukuoka audition occurred in March 2015 and that 吉田華恋 was introduced April 3 with a solo song; exact selection and effective departure dates are unknown.',
  },
];
rosterScopes.documented_transition_slices ??= [];
for (const transition of transitions) addOrReplace(rosterScopes.documented_transition_slices, transition);
rosterScopes.cross_snapshot_identity_union.source_ids = unique([...(rosterScopes.cross_snapshot_identity_union.source_ids ?? []), 'AKB15-S1255', 'AKB15-S1257', 'AKB15-S1258', 'AKB15-S1259', 'AKB15-S778', 'AKB15-S1260']);
rosterScopes.cross_snapshot_identity_union.claim_ids = unique([...(rosterScopes.cross_snapshot_identity_union.claim_ids ?? []), 'AKB15-C1246', 'AKB15-C1247', 'AKB15-C1248']);

const h20 = matrix.rows.find((row) => row.id === 'H20');
if (!h20) throw new Error('H20 acceptance matrix row missing.');
const transitionClause = ' Team 8縣代表替補只按有來源的分段公告記錄：奥洞千捺2014-06-18退出申請與服部有菜2014-07-27首次公開分開；森脇由衣2015-01-26退出申請、官方所稱2015年3月福岡甄選及吉田華恋2015-04-03首次公開分開。吉田的首次亮相solo演出《ロマンスかくれんぼ》有Team 8官方頁支持。公告日不等於有效離隊／加入日；甄選及選出精確日、有效離隊／加入日不得補推。2014／2015本人事件都使用原有canonical ID，member-year只作來源支持的年份存在切片，所有候選research-only。';
if (!h20.acceptance_contract.includes('Team 8縣代表替補只按有來源的分段公告記錄')) h20.acceptance_contract += transitionClause;
h20.claim_ids = unique([...(h20.claim_ids ?? []), 'AKB15-C1246', 'AKB15-C1247', 'AKB15-C1248']);
h20.evidence = unique([...(h20.evidence ?? []),
  'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1257',
  'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1258',
  'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1259',
  'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1260',
  'data/research/2026-10-25-akb-milestones/events.json#akb-2014-team8-gifu-representative-withdrawal-and-recruitment-announced',
  'data/research/2026-10-25-akb-milestones/events.json#akb-2015-team8-fukuoka-representative-withdrawal-and-recruitment-announced',
]);

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.stagedMembers, stagedMembers);
write(paths.rosterScopes, rosterScopes);
write(paths.matrix, matrix);
console.log(JSON.stringify({
  source_records_added_or_updated: ['AKB15-S1257', 'AKB15-S1258', 'AKB15-S1259', 'AKB15-S1260'],
  claims_added_or_updated: ['AKB15-C1245', 'AKB15-C1246', 'AKB15-C1247', 'AKB15-C1248'],
  group_events_added_or_updated: [okuboEvent.id, moriwakiEvent.id],
  member_topics: memberEvents.filter((row) => ['team8_2014_gifu_representative_withdrawal_announcement', 'team8_2015_fukuoka_representative_withdrawal_announcement'].includes(row.topic_group)).length,
  new_member_years_added: !moriwakiHad2015Year && moriwaki.membership_years_verified.includes(2015) ? 1 : 0,
  gifu_successor: 'AKB15-S778 / AKB15-C767',
  fukuoka_successor: 'AKB15-S1259 / AKB15-C1248',
  full_roster_denominator: null,
}, null, 2));

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  groupEvents: 'data/research/2026-10-25-akb-milestones/events.json',
  stagedMembers: 'data/research/2026-10-25-member-chronology/staged-members.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  rosterScopes: 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const memberEvents = read(paths.memberEvents);
const groupEvents = read(paths.groupEvents);
const stagedMembers = read(paths.stagedMembers);
const coverage = read(paths.coverage);
const source = sources.find((row) => row.id === 'AKB15-S305');
const claim = claims.find((row) => row.id === 'AKB15-C280');
if (!source || !claim) throw new Error('Expected existing 22期 source/claim rows were not found.');
if (!source.url.includes('/484587463')) throw new Error('AKB15-S305 source URL changed; review before editing.');

source.retrieved_at = '2026-11-05';
source.observed_via = 'Directly opened the official page on 2026-11-05. It states that four named 22期研究生 were unveiled at the daytime K-Arena Yokohama performance on 2026-09-26. It also lists later photo-event schedules; those post-2026-10-23 activities remain future plans in this dataset and are not evidence of attendance. The page confirms public presentation and names, not formal accession dates or a complete historical cohort roster.';
source.claims = [...new Set([...(source.claims ?? []), 'AKB15-C280'])];
claim.source_ids = [...new Set([...(claim.source_ids ?? []), 'AKB15-S305'])];
claim.claim = '大西ゆな、長谷川百々花、前田衣澄、山内利乃明於2026-09-26在Kアリーナ横浜昼公演公開亮相；官方當日資料亦記錄四人各自開設X帳號。公開亮相由可直讀的官方後續活動公告交叉支持；帳號開設仍依官方搜尋索引捕捉的公告內容，兩者均不證明玩家追蹤或成員私下回覆。';
claim.date_precision = 'Public unveiling: exact date, directly confirmed by official announcement. Personal account opening: official notice captured through official search index; source-page availability differed.';
claim.verification_status = 'verified_official_named_public_presentation; account-opening subclaim remains official_search_index_capture';

const targetIds = new Set([
  'akb15-member-2026-22-大西ゆな-22nd-public-debut-and-channel',
  'akb15-member-2026-22-山内利乃明-22nd-public-debut-and-channel',
  'akb15-member-2026-22-長谷川百々花-22nd-public-debut-and-channel',
  'akb15-member-2026-22-前田衣澄-22nd-public-debut-and-channel',
]);
let updatedEventRows = 0;
for (const row of memberEvents) {
  if (!targetIds.has(row.id)) continue;
  row.source_ids = [...new Set([...(row.source_ids ?? []), 'AKB15-S305'])];
  row.date_precision = '2026-09-26 public presentation confirmed by directly opened official notice; the separate social-account subclaim retains official search-index provenance';
  row.verification_status = 'verified_official_public_presentation_and_named_cohort; social_account_detail_search_index_supported; complete_membership_interval_not_inferred';
  updatedEventRows++;
}
if (updatedEventRows !== 4) throw new Error(`Expected four 22期 public-presentation rows, found ${updatedEventRows}.`);

let updatedCoverageRows = 0;
for (const member of coverage.members) {
  for (const row of member.member_event_candidates ?? []) {
    if (!targetIds.has(row.id)) continue;
    row.source_ids = [...new Set([...(row.source_ids ?? []), 'AKB15-S305'])];
    row.verification_status = 'verified_official_public_presentation_and_named_cohort; social_account_detail_search_index_supported; complete_membership_interval_not_inferred';
    updatedCoverageRows++;
  }
}
if (updatedCoverageRows !== 4) throw new Error(`Expected four canonical member event rows, found ${updatedCoverageRows}.`);

const rosterScopes = read(paths.rosterScopes);
const team8Initial = rosterScopes.scopes.find((row) => row.id === 'team8-initial-2014-announced-intake');
const team8Replacement = rosterScopes.scopes.find((row) => row.id === 'team8-2015-fukuoka-seat-refill');
if (!team8Initial || !team8Replacement) throw new Error('Team 8 scope review records are missing.');

const karen = coverage.members.filter((member) => member.name_ja === '吉田華恋' && (member.cohort_labels ?? []).includes('チーム8'));
if (karen.length !== 1) throw new Error(`Expected one canonical Team 8 identity for 吉田華恋; found ${karen.length}.`);
team8Replacement.new_representative = { name_ja: '吉田華恋', canonical_member_id: karen[0].id };
const karenEventId = 'akb15-member-h135-anniversary-concert-2655393a3dd0';
const karenEvent = memberEvents.find((row) => row.id === karenEventId && row.member_id === karen[0].id);
const karenCoverageEvent = karen[0].member_event_candidates?.find((row) => row.id === karenEventId);
if (!karenEvent || !karenCoverageEvent) throw new Error('Expected existing 2015-04-03 吉田華恋 public activity topic in both member indexes.');
const karenPresence = karen[0].membership_intervals_verified?.find((row) => row.activity_presence_at === '2015-04-03');
if (!karenPresence) throw new Error('Expected an existing 2015-04-03 吉田華恋 activity-presence slice.');
if (karenPresence.source_ids?.includes('AKB15-S786')) karenPresence.source_ids = [...new Set([...karenPresence.source_ids, 'AKB15-S1255'])];
else throw new Error('Existing 吉田華恋 presence slice no longer carries the expected 2015 official source.');
if (!karenPresence.verification_status.includes('AKB15-S1255')) karenPresence.verification_status += '; directly cross-supported by official announcement AKB15-S1255';
const stagedKaren = stagedMembers.find((row) => row.id === karen[0].id && row.name_ja === '吉田華恋' && row.cohort === 'チーム8');
const stagedKarenPresence = stagedKaren?.membership_intervals_verified?.find((row) => row.activity_presence_at === '2015-04-03');
if (!stagedKarenPresence || !stagedKarenPresence.source_ids?.includes('AKB15-S786')) throw new Error('Expected the source-supported staged 2015-04-03 吉田華恋 presence slice.');
stagedKaren.source_ids = [...new Set([...(stagedKaren.source_ids ?? []), 'AKB15-S1255'])];
stagedKarenPresence.source_ids = [...new Set([...stagedKarenPresence.source_ids, 'AKB15-S1255'])];
if (!stagedKarenPresence.verification_status.includes('AKB15-S1255')) stagedKarenPresence.verification_status += '; directly cross-supported by official announcement AKB15-S1255';
for (const row of [karenEvent, karenCoverageEvent]) {
  row.source_ids = [...new Set([...(row.source_ids ?? []), 'AKB15-S1255'])];
  if (!row.verification_status.includes('newly selected Fukuoka representative')) row.verification_status += '; AKB15-S1255 directly cross-supports her first public appearance as the newly selected Fukuoka representative on 2015-04-03; public activity presence only, no formal accession boundary or continuous interval inferred';
}

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.memberEvents, memberEvents);
write(paths.coverage, coverage);
const sourceDoc = read(paths.sources);
const claimDoc = read(paths.claims);
const addSource = (row) => { if (!sourceDoc.some((item) => item.id === row.id)) sourceDoc.push(row); };
const addClaim = (row) => { if (!claimDoc.some((item) => item.id === row.id)) claimDoc.push(row); };
addSource({
  id: 'AKB15-S1253',
  title: 'AKB48公式チーム8オーディションページ：47名決定の検索インデックス記録',
  url: 'https://www.akb48.co.jp/team8/',
  published_at: null,
  publication_date_status: 'Original page publication date unknown; current direct URL returns 404.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary_search_index_only',
  retrieval_status: 'search_index_only_direct_404',
  observed_via: 'Official AKB48 audition-page search index states a nationwide audition across 47 prefectures selected and unveiled 47 Team 8 members, one representative per prefecture. Direct page retrieval currently returns 404. This supports the stated initial headcount and selection structure only; its full roster/name grid was not directly inspected in this retrieval.',
  content_sensitivity: 'Public group roster metadata.',
  rights_status: 'Metadata and limited paraphrase only; no images or page body mirrored.',
  claims: ['AKB15-C1242'],
});
addSource({
  id: 'AKB15-S1254',
  title: 'AKB48 Team 8公式ニュース：2014年4月3日47名発表',
  url: 'https://www.akb48team8.jp/news/list/20140403-01.php',
  published_at: '2014-04-03',
  publication_date_status: 'Official page displays the date.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary',
  retrieval_status: 'directly_opened',
  observed_via: 'Direct official archive page says the new Team 8 members were announced at MegaWeb on 2014-04-03 and states that all 47 members could stand in the 6th election. The page does not provide an individually readable name list in its text.',
  content_sensitivity: 'Public group announcement metadata.',
  rights_status: 'Metadata and limited paraphrase only; no images or article body mirrored.',
  claims: ['AKB15-C1242'],
});
addSource({
  id: 'AKB15-S1255',
  title: 'AKB48公式ニュース：Team 8福岡県代表を補充し47名体制を継続',
  url: 'https://www.akb48.co.jp/news/detailpage/223338',
  published_at: '2015-04-03',
  publication_date_status: 'Official page displays the date.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary',
  retrieval_status: 'directly_opened',
  observed_via: 'Official notice names 吉田華恋 as a new Fukuoka representative unveiled at the Tokyo tour show and says Team 8 would continue at a total of 47 prefecture representatives. This is a replacement/seat-count fact, not a complete list of all people who ever joined Team 8.',
  content_sensitivity: 'Public member appointment and roster metadata.',
  rights_status: 'Metadata and limited paraphrase only; no images or article body mirrored.',
  claims: ['AKB15-C1243'],
});
addClaim({
  id: 'AKB15-C1242',
  claim: 'Team 8の初期2014年4月3日公開編成は、公式の発表記事と公式オーディションページの索引記録で47名と確認できる。旧オーディションページは現在404で個人名一覧を直接検査できないため、この記録は初回人数の範囲に限定し、canonical member IDへの47名全員の対応付けは未完了とする。',
  source_ids: ['AKB15-S1253', 'AKB15-S1254'],
  event_date: '2014-04-03',
  known_since: '2014-04-03',
  date_precision: 'Official announcement date; direct announcement plus official indexed page text for the one-per-prefecture selection rule.',
  verification_status: 'official_initial_47_count_cross_supported; complete_name_to_ID_crosswalk_not_inspected',
  claim_type: 'TEAM8_INITIAL_INTAKE_COUNT',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Roster-scope research only; not a complete canonical identity roster or member-year denominator.',
});
addClaim({
  id: 'AKB15-C1243',
  claim: '2015-04-03官方公告記載吉田華恋以新福岡縣代表身分公開亮相，並稱Team 8會以各都道府縣代表合共47人繼續活動；因此47是該時點的代表席位數，不是歷來所有Team 8成員的總人數。',
  source_ids: ['AKB15-S1255'],
  event_date: '2015-04-03',
  known_since: '2015-04-03',
  date_precision: 'Exact day on official announcement.',
  verification_status: 'verified_official_new_fukuoka_representative_and_47_seat_statement',
  claim_type: 'TEAM8_PREFECTURE_REPLACEMENT_AND_SEAT_COUNT',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Member-specific intake record and total seat count only; not a complete historical identity count.',
});
const team8SnapshotNames = [
  ['北海道','坂口渚沙'],['青森県','横山結衣'],['秋田県','谷川聖'],['岩手県','佐藤七海'],['山形県','早坂つむぎ'],['宮城県','佐藤朱'],['福島県','舞木香純'],
  ['茨城県','岡部麟'],['栃木県','本田仁美'],['群馬県','清水麻璃亜'],['埼玉県','髙橋彩音'],['千葉県','吉川七瀬'],['東京都','小栗有以'],['神奈川県','小田えりな'],
  ['新潟県','佐藤栞'],['山梨県','左伴彩佳'],['愛知県','藤村菜月'],['静岡県','横道侑里'],['岐阜県','服部有菜'],['三重県','山本亜依'],['富山県','橋本陽菜'],
  ['石川県','北玲名'],['福井県','長久玲奈'],['長野県','近藤萌恵里'],['大阪府','永野芹佳'],['京都府','太田奈緒'],['兵庫県','山田菜々美'],['和歌山県','山本瑠香'],
  ['奈良県','大西桃香'],['滋賀県','濵咲友菜'],['鳥取県','中野郁海'],['島根県','阿部芽唯'],['岡山県','人見古都音'],['広島県','谷優里'],['山口県','下尾みう'],
  ['徳島県','濵松里緒菜'],['香川県','行天優莉奈'],['愛媛県','高岡薫'],['高知県','廣瀬なつき'],['福岡県','吉田華恋'],['佐賀県','福地礼奈'],['長崎県','岩﨑萌花'],
  ['熊本県','倉野尾成美'],['大分県','吉野未優'],['宮崎県','谷口もか'],['鹿児島県','下青木香鈴'],['沖縄県','宮里莉羅'],
];
if (team8SnapshotNames.length !== 47 || new Set(team8SnapshotNames.map(([prefecture]) => prefecture)).size !== 47 || new Set(team8SnapshotNames.map(([, name]) => name)).size !== 47) throw new Error('The official Team 8 named snapshot must contain 47 unique prefecture/name rows.');
const team8SnapshotRows = team8SnapshotNames.map(([prefecture, name_ja]) => {
  const matches = coverage.members.filter((member) => member.name_ja === name_ja && (member.cohort_labels ?? []).includes('チーム8'));
  if (matches.length !== 1) throw new Error(`Expected one canonical Team 8 identity for ${name_ja}; found ${matches.length}.`);
  return { prefecture, name_ja, canonical_member_id: matches[0].id };
});
const initialReplacementByPrefecture = { '福岡県': '森脇由衣', '岐阜県': '奥洞千捺' };
const team8InitialRows = team8SnapshotNames.map(([prefecture, snapshotName]) => {
  const name_ja = initialReplacementByPrefecture[prefecture] ?? snapshotName;
  const matches = coverage.members.filter((member) => member.name_ja === name_ja && (member.cohort_labels ?? []).includes('チーム8'));
  if (matches.length !== 1) throw new Error(`Expected one canonical initial Team 8 identity for ${name_ja}; found ${matches.length}.`);
  return { prefecture, name_ja, canonical_member_id: matches[0].id };
});
const initialIds = new Set(team8InitialRows.map((row) => row.canonical_member_id));
const snapshotIds = new Set(team8SnapshotRows.map((row) => row.canonical_member_id));
const crossSnapshotIds = [...new Set([...initialIds, ...snapshotIds])].sort();
if (team8InitialRows.length !== 47 || new Set(team8InitialRows.map((row) => row.prefecture)).size !== 47 || initialIds.size !== 47 || crossSnapshotIds.length !== 49) throw new Error('Team 8 initial and 2016 roster crosswalk did not produce the expected 47/47/49 distinct-identity structure.');

const initialRevealEvent = groupEvents.find((row) => row.id === 'akb-2014-team8-first-public-reveal');
if (!initialRevealEvent) throw new Error('Expected the existing 2014 Team 8 public-reveal group event.');
const team8RevealTopicGroup = 'akb_2014_team8_first_public_unveiling';
const team8RevealSourceIds = ['AKB15-S1253', 'AKB15-S1254'];
const team8RevealClaimIds = ['AKB15-C1242'];
let team8RevealMemberYearsAdded = 0;
let team8RevealMemberRowsAdded = 0;
for (const rosterRow of team8InitialRows) {
  const member = stagedMembers.find((row) => row.id === rosterRow.canonical_member_id && row.name_ja === rosterRow.name_ja && row.cohort === 'チーム8');
  if (!member) throw new Error(`Expected an existing staged Team 8 identity for ${rosterRow.name_ja} (${rosterRow.canonical_member_id}).`);
  const yearBefore = (member.membership_years_verified ?? []).includes(2014);
  member.source_ids = [...new Set([...(member.source_ids ?? []), ...team8RevealSourceIds])];
  member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), 2014])].sort((a, b) => a - b);
  const presence = {
    year_presence_only: 2014,
    valid_from: null,
    valid_to: null,
    source_ids: team8RevealSourceIds,
    interval_type: 'officially named original Team 8 cohort at the dated 2014 public unveiling; year/cohort association only, not individual physical attendance or a formal membership boundary',
    verification_status: '2014-04-03 official group unveiling plus official search-index initial roster; canonical identity crosswalked; no individual attendance, formal accession date, or continuity inferred',
    scope: 'This record links the canonical identity to the original Team 8 cohort publicly unveiled on 2014-04-03. The direct announcement confirms 47 members; each name/prefecture pair comes from the official search-index capture because the historical profile URL currently returns 404.',
  };
  const intervalKey = JSON.stringify({ year_presence_only: presence.year_presence_only, interval_type: presence.interval_type, source_ids: presence.source_ids });
  const intervalExists = (member.membership_intervals_verified ?? []).some((row) => JSON.stringify({ year_presence_only: row.year_presence_only, interval_type: row.interval_type, source_ids: row.source_ids }) === intervalKey);
  if (!intervalExists) member.membership_intervals_verified = [...(member.membership_intervals_verified ?? []), presence];
  if (!yearBefore) team8RevealMemberYearsAdded++;
  if (!member.verification_status.includes('2014 official Team 8 public unveiling roster association')) {
    member.verification_status = `${member.verification_status}; 2014 official Team 8 public unveiling roster association is year/cohort evidence only; no individual physical attendance, formal accession date, or continuity inferred`;
  }

  const memberEventId = `akb15-member-team8-2014-first-public-reveal-${rosterRow.canonical_member_id.replace('akb-person:', '')}`;
  let row = memberEvents.find((event) => event.id === memberEventId);
  if (!row) {
    row = {
      id: memberEventId,
      generation: null,
      cohort: 'チーム8',
      member_id: rosterRow.canonical_member_id,
      member_name_ja: rosterRow.name_ja,
      event_date: '2014-04-03',
      announcement_date: '2014-04-03',
      known_since: '2014-04-03',
      kind: 'official_shared_member_topic_team8_initial_public_reveal',
      topic_group: team8RevealTopicGroup,
      related_event_id: initialRevealEvent.id,
      source_ids: team8RevealSourceIds,
      claim_ids: team8RevealClaimIds,
      verification_status: 'verified_official_group_unveiling_and_official_search_index_named_initial_roster; cohort association only; individual physical attendance, formal accession date, and continuity not inferred',
      content_sensitivity: 'public_member_roster_metadata',
      member_year_counted: true,
      research_priority_tier: 'shared_group_topic_no_personal_highlight_claimed',
      playability: 'research_only; the player may notice the Team 8 announcement through a news path, encounter it later in an archive, follow the new regional cohort, or miss/skip it; no personal member interaction is implied',
      date_precision: 'Exact date of the official group announcement; the 47 named prefecture/member pairs are supported by the official search index because the original profile page currently returns 404.',
      scope_note: 'One shared cohort-introduction topic for each source-listed original member. This is not an individual highlight or proof that each member physically attended the MegaWeb announcement.',
    };
    memberEvents.push(row);
    team8RevealMemberRowsAdded++;
  }
  row.source_ids = [...new Set([...(row.source_ids ?? []), ...team8RevealSourceIds])];
  row.claim_ids = [...new Set([...(row.claim_ids ?? []), ...team8RevealClaimIds])];
  row.topic_group = team8RevealTopicGroup;
  row.member_year_counted = true;
}
initialRevealEvent.named_cohort_member_ids = team8InitialRows.map((row) => row.canonical_member_id);
initialRevealEvent.named_cohort_member_names_ja = team8InitialRows.map((row) => row.name_ja);
initialRevealEvent.named_cohort_roster_source_ids = team8RevealSourceIds;
initialRevealEvent.source_ids = [...new Set([...(initialRevealEvent.source_ids ?? []), ...team8RevealSourceIds])];
initialRevealEvent.claim_ids = [...new Set([...(initialRevealEvent.claim_ids ?? []), ...team8RevealClaimIds])];
initialRevealEvent.verification_status = 'Official 2014 Team 8 reveal announcement directly confirms the 47-person public unveiling; 47 original member/prefecture identities are mapped from the official search-index roster whose historical page currently returns 404. Named cohort association does not assert each person’s physical attendance, formal accession date, or uninterrupted membership.';
initialRevealEvent.scope_note = `${initialRevealEvent.scope_note ?? ''} The named_cohort_member_ids/names fields encode the initial cohort roster association, not an individual attendance list; names are supported by official search-index text because the original page returns 404.`.trim();
if (team8InitialRows.length !== 47 || initialRevealEvent.named_cohort_member_ids.length !== 47 || new Set(initialRevealEvent.named_cohort_member_ids).size !== 47) throw new Error('The shared Team 8 reveal association must map exactly 47 unique canonical identities.');
addSource({
  id: 'AKB15-S1256',
  title: 'AKB48 Team 8公式活動日記：47CLUB活動中の都道府県別メンバー一覧',
  url: 'https://www.akb48team8.jp/news/list/20160217-072285857226439.php',
  published_at: '2016-02-17',
  publication_date_status: 'Official archive page displays the date.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_primary',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened official Team 8 page lists 47 named representatives, each paired with one distinct prefecture, in its 47CLUB campaign entry. All 47 names were exact-matched to pre-existing canonical Team 8 identities. This is a dated named-page snapshot and campaign roster, not proof of individual attendance or a full lifetime member denominator.',
  content_sensitivity: 'Public group roster metadata.',
  rights_status: 'Metadata and limited paraphrase only; no images or article body mirrored.',
  claims: ['AKB15-C1244'],
});
addClaim({
  id: 'AKB15-C1244',
  claim: 'AKB48 Team 8公式頁面於2016-02-17的47CLUB活動記錄逐縣列出47名代表；47個姓名可一對一對回共用canonical身份主表。此為該官方活動頁所展示的具名快照，不證明個別到場、連續在籍或歷來不重複成員總數。',
  source_ids: ['AKB15-S1256'],
  event_date: '2016-02-17',
  known_since: '2016-02-17',
  date_precision: 'Exact official page publication date; roster names are a page snapshot, not attendance dates.',
  verification_status: 'verified_official_47_named_prefecture_rows_and_exact_canonical_crosswalk; no full_lifetime_denominator_inferred',
  claim_type: 'TEAM8_OFFICIAL_NAMED_PAGE_SNAPSHOT',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Officially listed 47-name page snapshot; not a lifetime unique-member denominator or per-person event attendance.',
});
addClaim({
  id: 'AKB15-C1245',
  claim: '以AKB48官方2014年Team 8頁面的47人初期名單索引文字及2016-02-17官方47CLUB頁的47名縣代表快照交叉對照，可對出49個不同canonical身份（兩名只見於初期索引、兩名只見於2016快照）。這是兩個有界時點名單之身份聯集下限；2014直接頁面現為404，故其姓名組合依官方搜尋索引保存；49不代表Team 8歷來完整唯一成員總數。',
  source_ids: ['AKB15-S1253', 'AKB15-S1254', 'AKB15-S1256'],
  event_date: '2014-04-03 to 2016-02-17',
  known_since: '2016-02-17',
  date_precision: 'Cross-snapshot range; first date is official announcement, second is official campaign-page date.',
  verification_status: 'derived_identity_union_across_two_official_roster_snapshots; 2014 name page is search_index_only_and_direct_404; lower_bound_only',
  claim_type: 'TEAM8_CROSS_SNAPSHOT_UNIQUE_IDENTITY_LOWER_BOUND',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Identity-set lower bound across two source-bounded roster snapshots; not a full lifetime denominator.',
});
const indexedInitialSource = sourceDoc.find((row) => row.id === 'AKB15-S1253');
const announcementSource = sourceDoc.find((row) => row.id === 'AKB15-S1254');
const namedSnapshotSource = sourceDoc.find((row) => row.id === 'AKB15-S1256');
const initialClaim = claimDoc.find((row) => row.id === 'AKB15-C1242');
if (!indexedInitialSource || !announcementSource || !namedSnapshotSource || !initialClaim) throw new Error('Expected Team 8 source and initial-scope claim rows were not found.');
indexedInitialSource.observed_via = 'Official AKB48 search-index result captured on 2026-11-06 displays all three 2014 initial Team 8 photo rows with 47 names and their prefectures. The underlying historical URL currently returns 404, so the names remain official search-index-only evidence; the direct 2014 Team 8 announcement independently supports the 47-person unveiling count.';
for (const row of [indexedInitialSource, announcementSource, namedSnapshotSource]) row.claims = [...new Set([...(row.claims ?? []), 'AKB15-C1245'])];
initialClaim.claim = '2014-04-03官方公告確認Team 8首次公開時有47名成員；AKB48官方舊オーディション頁面的搜尋索引文字列出47名初期成員與各自縣份，姓名可一對一映射至共用canonical表。原頁目前404，故姓名表的保存層級是官方搜尋索引而非直讀頁面。此名單只界定初始招募範圍，不等於歷年所有Team 8成員總數。';
initialClaim.verification_status = 'official_2014_direct_headcount_plus_official_search_index_47_name_rows; canonical_crosswalk_completed; old_source_page_direct_404';
initialClaim.date_precision = 'Official announcement date; count direct, full name grid from official search index only.';
const initialScope = {
  id: 'team8-initial-2014-announced-intake',
  cohort_label: 'チーム8',
  scope_type: 'initial_public_intake_count_and_search_index_name_list',
  scope_date: '2014-04-03',
  official_announced_member_count: 47,
  scoped_roster_member_count: 47,
  count_status: 'direct_official_announced_count_with_official_search_index_full_47_name_rows',
  official_complete_name_list_available_to_this_review: true,
  name_list_capture_status: 'official_search_index_full_result; direct_historical_page_returns_404',
  canonical_member_id_crosswalk_status: 'all_47_names_exactly_mapped_to_existing_canonical_ids',
  canonical_member_ids: team8InitialRows.map((row) => row.canonical_member_id),
  member_name_rows: team8InitialRows,
  source_ids: ['AKB15-S1253', 'AKB15-S1254'],
  claim_ids: ['AKB15-C1242'],
  scope_note: 'The 2014 direct Team 8 announcement confirms the 47-person unveiling. The official AKB48 audition-page search-index text captures all 47 prefecture/name rows, but the historical page itself currently returns 404; preserve that weaker retrieval level for the name grid. The initial intake list does not include later prefecture replacements and is not a full lifetime cohort denominator.',
  full_historical_cohort_denominator: null,
};
const initialScopeIndex = rosterScopes.scopes.findIndex((row) => row.id === initialScope.id);
if (initialScopeIndex === -1) rosterScopes.scopes.unshift(initialScope);
else rosterScopes.scopes[initialScopeIndex] = initialScope;
const snapshotScope = {
  id: 'team8-official-2016-02-17-named-roster-snapshot',
  cohort_label: 'チーム8',
  scope_type: 'official_named_campaign_page_roster_snapshot',
  scope_date: '2016-02-17',
  official_announced_member_count: 47,
  count_status: 'official_page_lists_47_named_representatives_across_47_distinct_prefectures',
  official_complete_name_list_available_to_this_review: true,
  canonical_member_id_crosswalk_status: 'all_47_names_exactly_map_to_existing_canonical_member_ids',
  canonical_member_ids: team8SnapshotRows.map((row) => row.canonical_member_id),
  member_name_rows: team8SnapshotRows,
  source_ids: ['AKB15-S1256'],
  claim_ids: ['AKB15-C1244'],
  scope_note: 'The official 2016-02-17 campaign page visibly enumerates one named Team 8 representative for each of the 47 prefectures. This is a named official page snapshot; it does not prove personal event attendance, uninterrupted membership, or the lifetime unique-person total. All 47 identities already have a 2016 presence record in the shared coverage table, so this snapshot adds no new member-year.',
  full_historical_cohort_denominator: null,
};
const snapshotIndex = rosterScopes.scopes.findIndex((row) => row.id === snapshotScope.id);
if (snapshotIndex === -1) rosterScopes.scopes.push(snapshotScope);
else rosterScopes.scopes[snapshotIndex] = snapshotScope;
rosterScopes.cross_snapshot_identity_union = {
  scope_ids: [initialScope.id, snapshotScope.id],
  observed_distinct_canonical_member_count: crossSnapshotIds.length,
  canonical_member_ids: crossSnapshotIds,
  source_ids: ['AKB15-S1253', 'AKB15-S1254', 'AKB15-S1256'],
  claim_ids: ['AKB15-C1245'],
  status: 'source_bounded_lower_bound_across_2014_initial_and_2016_named_page_snapshots',
  limitation: 'Not a complete historical denominator; the 2014 name list is official search-index text because its direct page currently returns 404, and later member years/replacements have not been exhaustively enumerated.',
};
write(paths.sources, sourceDoc);
write(paths.claims, claimDoc);
write(paths.rosterScopes, rosterScopes);
write(paths.memberEvents, memberEvents);
write(paths.groupEvents, groupEvents);
write(paths.stagedMembers, stagedMembers);
console.log(JSON.stringify({ updated_source: source.id, updated_claim: claim.id, updated_member_event_rows: updatedEventRows, updated_canonical_member_event_rows: updatedCoverageRows, team8_representative_member_id: karen[0].id, team8_event_rows_cross_sourced: 2, team8_initial_names: team8InitialRows.length, team8_snapshot_names: team8SnapshotRows.length, team8_distinct_identity_floor: crossSnapshotIds.length, team8_snapshot_new_member_years: 0, team8_shared_reveal_member_event_rows_added: team8RevealMemberRowsAdded, team8_new_2014_member_years_added: team8RevealMemberYearsAdded, new_roster_sources: ['AKB15-S1253', 'AKB15-S1254', 'AKB15-S1255', 'AKB15-S1256'], new_roster_claims: ['AKB15-C1242', 'AKB15-C1243', 'AKB15-C1244', 'AKB15-C1245'] }, null, 2));

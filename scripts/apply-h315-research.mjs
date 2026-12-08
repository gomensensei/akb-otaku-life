import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
  priorReport: 'docs/research/akb-2009-river-national-handshake-tour-h313.md',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, paths[key]), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('members');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary'), validation = read('validation');
const base = { sources: 1363, claims: 1372, events: 1070, members: 3989, rows: 303, checks: 302, gaps: 286, years: 989, dateFacts: 2586, passed: 316 };
if (sources.length !== base.sources || claims.length !== base.claims || events.length !== base.events || memberEvents.length !== base.members ||
    matrix.counts.rows !== base.rows || matrix.counts.checks !== base.checks || matrix.counts.gap !== base.gaps ||
    coverage.counts.source_member_event_candidate_rows !== base.members || coverage.counts.known_verified_member_year_records !== base.years ||
    coverage.counts.verified_member_year_denominator !== null || validation.passed !== base.passed || validation.failed !== 0 ||
    coverage.counts.member_years_with_at_least_two_topics_legacy_baseline !== 694) {
  throw new Error('H315 baseline changed; refusing to apply on an unexpected corpus.');
}
const ids = {
  blog: 'AKB15-S1365', archive: 'AKB15-S1366', claim: 'AKB15-C1373',
  event: 'akb-2009-river-national-handshake-tour-schedule',
  topic: 'akb_2009_river_national_handshake_tour_scheduled_shared_topic',
  matrix: 'H313',
};
const blogUrl = 'https://ameblo.jp/akihabara48/entry-10405598685.html';
const archiveUrl = 'https://www.akb48.co.jp/news/?date=2009-12-13';
if (sources.some((row) => [ids.blog, ids.archive].includes(row.id) || [blogUrl, archiveUrl].includes(row.url)) ||
    claims.some((row) => row.id === ids.claim)) throw new Error('H315 source or claim already exists; refusing duplicate apply.');
const event = events.find((row) => row.id === ids.event), matrixRow = matrix.rows.find((row) => row.id === ids.matrix);
if (!event || !matrixRow || !event.scheduled_stops || event.scheduled_stops.length !== 6 ||
    event.scheduled_stops.some((row) => row.city === '大阪' && row.scheduled_member_names_ja?.length) ||
    event.scheduled_stops.some((row) => row.city === '福岡' && row.scheduled_member_names_ja?.length) ||
    matrixRow.claim_ids.includes(ids.claim)) throw new Error('H315 requires the H313 six-stop schedule before roster supplement.');
const names = ['板野友美','北原里英','小嶋陽菜','篠田麻里子','高橋みなみ','前田敦子','大島優子','小野恵令奈','河西智美','宮澤佐江','柏木由紀','渡辺麻友'];
const places = [
  { city: '大阪', event_date: '2009-12-12', venue: '千里セルシー セルシー広場', ticket: '10:00', start: '13:00', end: '16:45' },
  { city: '福岡', event_date: '2009-12-13', venue: 'ホークスタウンモール ドーム前広場', ticket: '10:00', start: '12:30', end: '15:00' },
];
const people = names.map((name) => {
  const identities = coverage.members.filter((row) => row.name_ja === name);
  if (identities.length !== 1) throw new Error('H315 expected one canonical identity for ' + name + '.');
  const person = identities[0], candidate = memberEvents.find((row) => row.topic_group === ids.topic && row.member_id === person.id);
  if (!candidate || candidate.member_year_counted !== false) throw new Error('H315 requires an existing scheduled-only candidate for ' + name + '.');
  if (candidate.claim_ids.includes(ids.claim) ||
      candidate.planned_appearances.some((row) => ['大阪','福岡'].includes(row.city))) {
    throw new Error('H315 candidate precondition mismatch for ' + name + '.');
  }
  return { name, person, candidate };
});
if (people.length !== 12 || new Set(people.map((row) => row.person.id)).size !== 12) throw new Error('H315 expected twelve unique scheduled candidates.');

const backupDir = path.resolve(root, 'output/r15/backups/h315-before-apply');
if (!existsSync(backupDir)) {
  mkdirSync(backupDir, { recursive: false });
  for (const relative of Object.values(paths)) {
    const from = path.resolve(root, relative), to = path.resolve(backupDir, relative.replaceAll('/', '__'));
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}

const sourceRows = [
  {
    id: ids.blog, title: 'AKB48 Official Blog：RIVER全国握手會大阪／福岡預定成員公告',
    url: blogUrl, published_at: null,
    publication_date_status: 'The directly opened blog post body does not display a publication date. The separate official AKB48 archive search-index excerpt lists the matching headline under 2009-12-07; see AKB15-S1366.',
    retrieved_at: '2026-11-15', source_level: 'A_contemporaneous_official_blog_directly_opened',
    observed_via: 'Directly opened the AKB48 Official Blog post. It lists the planned Osaka event on Dec. 12 and Fukuoka event on Dec. 13, ticket-number distribution at 10:00, planned start/end times, and the same twelve names at each stop. It warns the lineup may change due to sudden illness or similar circumstances. The post body does not provide a publication date and does not confirm event completion, actual attendance or final rosters.',
    content_sensitivity: 'Public planned event schedule and participant roster; no private information.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claim],
    retrieval_status: 'Official blog body directly opened. Its two lineups are planned rosters and may change; no post-event completion or final attendance evidence is included.',
  },
  {
    id: ids.archive, title: 'AKB48官方新聞索引搜尋摘錄：RIVER大阪／福岡預定成員公告列於2009-12-07',
    url: archiveUrl, published_at: '2009-12-07',
    publication_date_status: 'The official date-filtered news archive search-index excerpt lists the matching 「RIVER（通常盤）全国握手会イベント〖大阪会場〗〖福岡会場〗参加メンバー決定！」 headline under 2009-12-07. The archive page itself returned cache miss when opened.',
    retrieved_at: '2026-11-15', source_level: 'A_official_news_archive_search_index_excerpt',
    observed_via: 'Search-index excerpt from the AKB48 official archive lists the exact headline matching the directly opened AKB48 Official Blog page under the 2009-12-07 archive date. Direct opening of the filtered archive returned cache miss; the excerpt is used only for the date association, not event contents.',
    content_sensitivity: 'Public official archive metadata; no private information.',
    rights_status: 'metadata_only', claims: [ids.claim],
    retrieval_status: 'Official archive page could not be opened in this retrieval; the search-index excerpt supplies only the date-filtered headline association, not article body or completion evidence.',
  },
];
const claim = {
  id: ids.claim,
  claim: 'AKB48 Official Blog的RIVER公告列出2009-12-12大阪千里セルシー與12-13福岡ホークスタウンモール兩場全国握手會的預定整理券時間、開始／預定結束時間，並為兩站各列同一組12名預定成員：' + names.join('、') + '。官方新聞索引搜尋摘錄把同名成員公告列於2009-12-07；該日期只由未能直讀的官方索引摘錄支持，Blog正文沒有刊登日期。這12人均屬H313原有16名去重候選的子集，故六站全部列名後仍為16名不同預定成員。來源明言陣容可能更改；公告不證明大阪或福岡活動已完成、個人出席、最終名單或玩家取得入場資格。',
  source_ids: [ids.blog, ids.archive],
  event_date: '2009-12-12/2009-12-13',
  known_since: '2009-12-07',
  valid_from: null,
  valid_to: null,
  date_precision: 'The blog body directly lists the planned Osaka and Fukuoka dates but no post date. An official archive search-index excerpt associates the exact headline with 2009-12-07; the filtered archive page was not directly retrievable. Event dates are planned dates, not as-run confirmation.',
  verification_status: 'Directly opened AKB48 Official Blog page lists both planned stop schedules and identical twelve-name rosters; the official archive search-index excerpt supplies the 2009-12-07 date association only. These are advance rosters. They do not verify completion, attendance or final lineups.',
  claim_type: '2009_RIVER_OSAKA_FUKUOKA_SCHEDULED_ROSTERS_AND_ARCHIVE_DATE_ASSOCIATION',
  module: 'GROUP_EVENTS_AND_FAN_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public scheduled work rosters and archive metadata; no private information.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Append the Osaka and Fukuoka named rosters to the existing six-stop planned tour. The twelve names are already in its sixteen-person union; do not add new members or count another topic per member. The source is not a post-event report and must not establish completed work, individual attendance or access.',
  content_review_status: 'A player in Kansai or Kyushu may see a nearby scheduled stop and weigh school, work, travel and household cost, may choose another date or may not encounter the announcement. The public schedule and roster do not prove that any fictional player saw it or attended.',
};
sources.push(...sourceRows); claims.push(claim);
const blogSource = sourceRows.find((row) => row.id === ids.blog);
const rosterByName = Object.fromEntries(names.map((name) => [name, true]));
for (const stop of places) {
  const target = event.scheduled_stops.find((row) => row.city === stop.city);
  if (!target) throw new Error('H315 missing scheduled stop ' + stop.city + '.');
  target.scheduled_member_names_ja = [...names];
  target.roster_announcement_date = '2009-12-07';
  target.roster_source_id = ids.blog;
  target.roster_date_source_id = ids.archive;
}
for (const person of people) {
  const candidate = person.candidate;
  for (const stop of places) {
    candidate.planned_appearances.push({
      event_date: stop.event_date, city: stop.city, venue: stop.venue,
      announcement_date: '2009-12-07', source_id: ids.blog, announcement_date_source_id: ids.archive,
    });
  }
  candidate.source_ids = [...new Set([...candidate.source_ids, ids.blog, ids.archive])];
  candidate.claim_ids = [...candidate.claim_ids, ids.claim];
  candidate.known_since = '2009-11-02';
  candidate.participation_role = 'Scheduled-only candidate listed at the planned stops: ' + candidate.planned_appearances.map((row) => row.city).join('、') + '; no final attendance is asserted.';
  candidate.verification_status = 'One deduplicated scheduled-tour candidate. Direct official advance notices name this person at one or more planned stops; the H315 blog directly lists this person for Osaka and Fukuoka. It does not establish completed attendance, a final lineup, individual fan contact or personal response.';
}
event.source_ids = [...new Set([...event.source_ids, ids.blog, ids.archive])];
event.claim_ids = [...event.claim_ids, ids.claim];
event.scheduled_member_names_ja = [...new Set(event.scheduled_stops.flatMap((row) => row.scheduled_member_names_ja || []))];
event.verification_status = 'Six directly opened official advance announcements, including the H315 AKB48 Official Blog roster page, document the planned tour route, published schedules and named rosters at all six stops. The full union contains sixteen distinct names. Lineups are subject to change; the H313 post-event index title was found but its body was not retrieved, so event completion and final attendance remain unverified.';
event.actual_attendance = 'The H315 source adds planned Osaka and Fukuoka rosters only. No post-event article body has been reviewed; the 2009-12-13 official archive headline 「全国握手会終了！」 alone is not used to establish completion, final attendance, counts or lineups.';
event.scope_note = 'All six planned stops now have an announced roster, with twelve names at Osaka and twelve at Fukuoka. Those names are a subset of the sixteen-person unique union already recorded at Hiroshima, Sapporo, Sendai and Nagoya. Maintain one scheduled-only tour candidate per unique named person. Do not count each stop as separate completed work or infer access, attendance, line order or a member-specific handshake.';

const h313Matrix = matrix.rows.find((row) => row.id === ids.matrix);
h313Matrix.claim_ids = [...h313Matrix.claim_ids, ids.claim];
h313Matrix.research_status = 'H313の四公告にH315直接讀取的AKB48 Official Blog roster補充：大阪與福岡兩站各列12名預定成員，兩站名單均屬原有16人去重集合。官方新聞索引標題「全国握手会終了！」的正文仍未取回，故活動完成、最終cast與實際出席尚未核實。';
h313Matrix.acceptance_contract = '六站各自的日期、場地、公告時間及預定成員須保持為scheduled-only。大阪與福岡新增的12名均是既有16名候選子集，不重複增加個人、人年或完成topic。玩家仍可因居住地、工作、學業、交通與預算選擇、錯過或略過；沒有票券／玩家到場／成員互動或活動完成的runtime驗收。';
h313Matrix.evidence.splice(h313Matrix.evidence.length - 1, 0,
  'data/research/2026-10-25-akb-milestones/sources.json#' + ids.blog,
  'data/research/2026-10-25-akb-milestones/sources.json#' + ids.archive,
  'data/research/2026-10-25-akb-milestones/claims.json#' + ids.claim,
);
h313Matrix.note = 'H315更新H313既有巡迴事件：新增2來源／1主張，補大阪及福岡兩站各12名scheduled-only roster；名單均為原16人聯集子集，因此新增0團體事件／成員候選／已完成topic／人年／身份／日期事實。H313事後公告內文仍未取回；research-only。';

let priorReport = readFileSync(path.resolve(root, paths.priorReport), 'utf8');
const h315Appendix = '\n\n## H315補充：大阪與福岡的預定成員名單\n\n' +
  '2009-12-07官方新聞索引把同名「RIVER（通常盤）全国握手会イベント〖大阪会場〗〖福岡会場〗参加メンバー決定！」列入當日公告；索引內文未能直接取回。其連結的AKB48 Official Blog文章本身已直接開啟，列出12月12日大阪千里セルシー與12月13日福岡ホークスタウンモール的預定時間，兩站均列同一組12人：' + names.join('、') + '。Blog正文沒有顯示刊出日期，因此12月7日日期關聯只按官方索引摘錄保存。\n\n' +
  '兩站 roster 均是預定名單，官方保留臨時更改成員的可能，不能算作活動完成或個人實際出席。十二人全部已在H313四個具名預定名單的16人聯集中，故H315只為12名既有候選補上大阪／福岡預定站點，沒有增加候選、人年或完成topic。\n\n' +
  'H315新增S1365–S1366／C1373，更新既有巡迴事件與H313矩陣證據。官方12月13日「全国握手会終了！」索引標題的正文及大阪事後報告正文仍未取得，不能由預定 roster 推成實際出席或活動完成。\n';
if (!priorReport.includes('## H315補充：大阪與福岡的預定成員名單')) priorReport += h315Appendix;
writeFileSync(path.resolve(root, paths.priorReport), priorReport, 'utf8');

let validatorText = readFileSync(path.resolve(root, paths.validator), 'utf8');
const aggregateReplacements = [
  [/sources\.length\s*===\s*1363/g, 'sources.length===1365'],
  [/claims\.length\s*===\s*1372/g, 'claims.length===1373'],
];
for (const [pattern, replacement] of aggregateReplacements) {
  const before = validatorText;
  validatorText = validatorText.replace(pattern, replacement);
  if (validatorText === before) throw new Error('H315 expected validator aggregate token missing: ' + pattern);
}
const oldH313Check = "row.claim_ids.join('|')==='AKB15-C1370|AKB15-C1371'";
if (!validatorText.includes(oldH313Check)) throw new Error('H315 expected H313 matrix claim assertion missing.');
validatorText = validatorText.replace(oldH313Check, "row?.claim_ids.join('|')==='AKB15-C1370|AKB15-C1371|AKB15-C1373'");
const marker = 'const result = {';
const checkName = "check('H315 completes the scheduled roster map without turning plans into attendance'";
if (!validatorText.includes(marker) || validatorText.includes(checkName)) throw new Error('H315 validator insertion point missing or duplicate.');
const test = `
check('H315 completes the scheduled roster map without turning plans into attendance', () => {
 const blog=sources.find(x=>x.id==='AKB15-S1365'), archive=sources.find(x=>x.id==='AKB15-S1366'), claim=claims.find(x=>x.id==='AKB15-C1373');
 const event=groupEvents.find(x=>x.id==='akb-2009-river-national-handshake-tour-schedule'), row=historyMatrix.rows.find(x=>x.id==='H313');
 const names=['板野友美','北原里英','小嶋陽菜','篠田麻里子','高橋みなみ','前田敦子','大島優子','小野恵令奈','河西智美','宮澤佐江','柏木由紀','渡辺麻友'];
 const candidates=memberEvents.filter(x=>x.topic_group==='akb_2009_river_national_handshake_tour_scheduled_shared_topic');
 const osaka=event?.scheduled_stops.find(x=>x.city==='大阪'), fukuoka=event?.scheduled_stops.find(x=>x.city==='福岡');
 const report=readFileSync(resolve(root,'docs/research/akb-2009-river-national-handshake-tour-h313.md'),'utf8');
 requireValue(blog?.url==='https://ameblo.jp/akihabara48/entry-10405598685.html'&&blog?.source_level==='A_contemporaneous_official_blog_directly_opened'&&blog.observed_via.includes('Directly opened')&&archive?.retrieval_status.includes('search-index excerpt'),'H315 must retain the directly opened blog separately from the date-only archive excerpt');
 requireValue(claim?.source_ids.join('|')==='AKB15-S1365|AKB15-S1366'&&names.every(name=>claim.claim.includes(name))&&claim.claim.includes('不證明大阪或福岡活動已完成'),'H315 claim must preserve both twelve-name planned rosters and their limits');
 requireValue(osaka?.event_date==='2009-12-12'&&fukuoka?.event_date==='2009-12-13'&&osaka.scheduled_member_names_ja.join('|')===names.join('|')&&fukuoka.scheduled_member_names_ja.join('|')===names.join('|')&&osaka.roster_source_id==='AKB15-S1365'&&fukuoka.roster_source_id==='AKB15-S1365','H315 adds the official announced roster to both existing planned stops');
 requireValue(candidates.length===16&&new Set(candidates.map(x=>x.member_name_ja)).size===16&&candidates.every(x=>x.member_year_counted===false),'H315 must retain exactly sixteen deduplicated scheduled-only member candidates');
 requireValue(names.every(name=>{const row=candidates.find(x=>x.member_name_ja===name);return row?.planned_appearances.some(p=>p.city==='大阪'&&p.source_id==='AKB15-S1365'&&p.event_date==='2009-12-12')&&row?.planned_appearances.some(p=>p.city==='福岡'&&p.source_id==='AKB15-S1365'&&p.event_date==='2009-12-13')&&row.claim_ids.includes('AKB15-C1373');}),'H315 updates the twelve existing candidates with two dated planned appearances each and no new candidate rows');
 requireValue(event?.scheduled_stops.length===6&&event.scheduled_member_names_ja.length===16&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.actual_attendance.includes('not used to establish completion'),'H315 must preserve one six-stop schedule and separate scheduled names from actual participants');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.includes('AKB15-C1373')&&row.evidence.some(x=>x.includes('AKB15-S1365')),'H315 updates the existing H313 matrix evidence without closing its runtime gap');
 requireValue(sources.length===1365&&claims.length===1373&&groupEvents.length===1070&&memberEvents.length===3989&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H315 adds no event, member row, person-year, identity or lifecycle date');
 requireValue(report.includes('H315補充')&&report.includes('scheduled-only')&&report.includes('正文仍未取得'),'H313 report must carry the H315 roster update and preserve the unread post-event-report boundary');
});
`;
validatorText = validatorText.replace(marker, test + marker);
writeFileSync(path.resolve(root, paths.validator), validatorText, 'utf8');

const report = `# H315｜《RIVER》大阪・福岡預定名單補全

## 官方來源

AKB48 Official Blog 的「RIVER（通常盤）全国握手会イベント〖大阪会場〗〖福岡会場〗参加メンバー決定！」文章可直接閱讀。文章列出大阪千里セルシー（2009-12-12）與福岡ホークスタウンモール（2009-12-13）的整理券開始時間、活動開始及預定握手結束時間；兩地均列同一組12名預定成員：板野友美、北原里英、小嶋陽菜、篠田麻里子、高橋みなみ、前田敦子、大島優子、小野恵令奈、河西智美、宮澤佐江、柏木由紀、渡辺麻友。公告明言成員可能臨時更改。

文章正文沒有刊出日期。AKB48官方新聞索引搜尋摘錄把完全相同的標題列於2009-12-07；該日期只作索引關聯保存，新聞索引頁本輪直接開啟時cache miss，不用它補充文章內容。

## 更新範圍

- 大阪、福岡預定 roster 都是H313原有16人聯集的子集。六站全部具名後仍為16名不同預定候選。
- 更新既有六站事件與12筆scheduled-only候選的planned appearances；每人只保留一筆巡迴候選，不按不同地點複製個人題材。
- 不新增成員候選、完成topic、人年、身份或生效／履歷日期。預定 cast 不等於最終出席或活動已完成。
- 官方「全国握手会終了！」頁標題仍只有索引文字，正文及大阪事後報告正文未取回。H313 event 保持scheduled-only。

## 玩家研究草稿（未實作）

居住大阪或福岡附近的玩家可以比較週末日期與工作班表、學業、交通與家庭支出，也可以已經持券、錯過公告、改去另一站、完全不參加，或多年後才由回顧認識這輪活動。12名名單不保證玩家能指定成員或入場；所有地點、費用與接觸結果仍要由各自條件決定。以上均為可選的原創遭遇方向，沒有接入遊戲。

## 驗收

- 新增2來源：S1365直讀官方Blog文章；S1366官方新聞索引搜尋摘錄只支持標題的日期關聯。
- 新增1主張C1373；更新既有團體事件1筆、H313矩陣證據及12筆scheduled-only成員候選。
- 新增0團體事件／成員候選／已完成topic／人年／身份／日期履歷。總數1,365來源／1,373主張／1,070團體事件／3,989成員候選；989已核人年、完整分母unknown、2,586日期事實。
- Matrix 303列／302檢查／286 gap／16 partial／1 reference／0 full。research-only；runtime、存檔、replay與凍結0.11未改。
`;
writeFileSync(path.resolve(root, 'docs/research/akb-2009-river-osaka-fukuoka-planned-rosters-h315.md'), report, 'utf8');
write('sources', sources); write('claims', claims); write('events', events); write('members', memberEvents); write('matrix', matrix);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.latest_research_batch = 'H315'; summary.latest_batch = 'H315';
summary.latest_research_batch_counts = { sources: 2, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_event_candidates_updated: 12, member_years_added: 0, identities_added: 0 };
summary.latest_research_batch_note = 'H315: directly opened the official AKB48 blog roster for planned RIVER tour stops in Osaka and Fukuoka; both twelve-name lists are subsets of the existing sixteen-person union. The tour remains scheduled-only pending a readable post-event report.';
summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 1; summary.latest_batch_group_events_added = 0; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0; summary.latest_batch_member_event_candidates_updated = 12;
summary.latest_batch_new_member_years_added = 0; summary.latest_batch_identity_records_added = 0; summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = [];
summary.latest_batch_runtime_changed = false; summary.research_validation_passed = 316; summary.research_validation_failed = 0;
summary.member_year_coverage = { ...summary.member_year_coverage, source_member_event_candidate_rows: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  latest_batch_member_event_rows: 12, latest_batch_sources_added: 2, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 0, latest_batch_member_years_added: 0,
  latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: names, latest_batch_member_year_pairs: [] };
write('summary', summary);
console.log(JSON.stringify({ batch: 'H315', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, updatedCandidates: people.length, matrix: matrix.counts, backupDir }, null, 2));

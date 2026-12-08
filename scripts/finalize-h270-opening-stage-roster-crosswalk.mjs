import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const add = (items, ...values) => [...new Set([...(items ?? []), ...values])];
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json', claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  groups: 'data/research/2026-10-25-akb-milestones/events.json', events: 'data/research/2026-10-25-akb-milestones/member-events.json',
  discoveries: 'data/research/2026-10-25-akb-milestones/member-discoveries.json', staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  scopes: 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json', matrix: 'config/qa/history-interaction-matrix.json',
};
const sourceId = 'AKB15-S1293', claimId = 'AKB15-C1304';
const groupId = 'akb-2005-theater-grand-opening-and-small-audience-retrospective';
const scopeId = 'akb-2005-12-08-former-member-retrospective-opening-stage-named-snapshot';
const reportPath = 'docs/research/akb-2005-opening-stage-named-roster-crosswalk-h270.md';
const topic = '2005_first_year_theater_stage_presence';
const names = ['板野友美','宇佐美友紀','浦野一美','大江朝美','大島麻衣','折井あゆみ','川崎希','小嶋陽菜','駒谷仁美','佐藤由加理','高橋みなみ','戸島花','中西里菜','成田梨紗','平嶋夏海','星野みちる','前田敦子','増山加弥乃','峯岸みなみ','渡邊志穂'];
const sources = read(p.sources), claims = read(p.claims), groups = read(p.groups), events = read(p.events);
const discoveries = read(p.discoveries), staged = read(p.staged), scopes = read(p.scopes), matrix = read(p.matrix);
if (sources.some((row) => row.id === sourceId)) throw new Error('H270 source already exists; inspect before rerunning.');
if (sources.length !== 1291 || claims.length !== 1303 || groups.length !== 1036 || events.length !== 3844 || matrix.rows.length !== 262) throw new Error('Unexpected pre-H270 totals; no changes applied.');
const identities = [...staged, ...discoveries];
const members = names.map((name) => {
  const matches = identities.filter((row) => row.name_ja === name && row.cohort === '1期');
  if (matches.length !== 1) throw new Error('Expected one existing canonical 1期 identity for ' + name + '; found ' + matches.length);
  return matches[0];
});
const memberIds = members.map((row) => row.id);
if (new Set(memberIds).size !== 20) throw new Error('Named list must crosswalk to 20 distinct identities.');
const group = groups.find((row) => row.id === groupId);
if (!group || events.some((row) => row.id.includes('-h270-opening-stage-'))) throw new Error('Opening event missing or partial H270 rows detected.');
const backupDir = resolve(root, 'output/r15/backups/h270-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const path of [...Object.values(p), 'PROGRESS.md','TASKS.md','README.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md']) copyFileSync(resolve(root, path), resolve(backupDir, path.replaceAll('/', '__')));

sources.push({
  id: sourceId, title: 'AKB48＠メモリスト「AKB48 1期生最終オーディションから12年」—折井あゆみのInstagram回憶轉載',
  url: 'https://akb48.blog.fc2.com/blog-entry-25565.html', published_at: '2017-10-30T17:23:00+09:00',
  publication_date_status: 'The directly opened archive article is timestamped 2017/10/30 17:23 JST. It reproduces an Instagram post bearing a 2017-10-29 PDT timestamp; the original Instagram page could not be independently opened.',
  retrieved_at: '2026-11-06', source_level: 'C_retrospective_former_member_account_reproduced_by_fan_archive_directly_opened',
  observed_via: 'Directly opened the 2017-10-30 AKB48＠メモリスト article. It reproduces a first-person Instagram retrospective attributed to former member 折井あゆみ and labels a 20-person list as people who stood on stage on the 2005-12-08 theater grand-opening day. The embedded Instagram link returned a cache miss in this review. This is attributed retrospective evidence, not an official stage log, formal membership register, or complete cohort denominator.',
  content_sensitivity: 'Public historical member names and attributed former-member recollection; no private behavior or feelings inferred.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only_no_instagram_text_mirrored', claims: [claimId],
  retrieval_status: 'archive_article_directly_opened; embedded_original_instagram_not_independently_retrieved; named_retrospective_list_only',
});
claims.push({
  id: claimId,
  claim: 'AKB48＠メモリスト於2017-10-30直接開啟的文章轉載前成員折井あゆみ的Instagram回憶，列出她稱於2005-12-08 AKB48劇場開幕日登台的20人：' + names.join('、') + '。這是經二手存檔重現的前成員具名回憶，不是官方場記或完整一期名冊；不據24名官方甄選合格數反推其餘四人身份、缺席原因、正式加入日或連續在籍。',
  source_ids: [sourceId], event_date: '2005-12-08', known_since: '2017-10-30', valid_from: null, valid_to: null,
  date_precision: 'Day-level date explicitly stated in the reproduced former-member retrospective; original Instagram page could not be independently opened.',
  verification_status: 'directly_opened_secondary_archive_reproduces_former_member_first_person_named_snapshot; original_instagram_not_independently_retrieved; not_official_stage_log',
  claim_type: 'RETROSPECTIVE_NAMED_OPENING_STAGE_MEMBER_SNAPSHOT', module: 'MEMBER_ROSTER_CROSSWALK_AND_THEATER_HISTORY',
  sensitivity: 'normal', content_sensitivity: 'Public historical activity and member identity only; no private characterization or individual performance detail inferred.',
  rights_status: 'limited_factual_paraphrase_only', content_review_status: 'Keep names scoped to this retrospective snapshot; do not close the cohort denominator or use 24-versus-20 to identify four people.',
});

group.generation = 1;
group.member_ids = add(group.member_ids, ...memberIds); group.member_names_ja = add(group.member_names_ja, ...names);
group.source_ids = add(group.source_ids, sourceId); group.claim_ids = add(group.claim_ids, claimId);
group.verification_status += ' H270 adds a 20-name 2005-12-08 stage snapshot reproduced from a former member’s retrospective by a secondary archive; the original Instagram post was not independently retrieved, so this is attributed evidence, not an official cast ledger.';
group.actual_attendance += ' A separate former-member retrospective reproduced by a secondary archive names 20 people said to have stood on the 2005-12-08 opening-day stage; it does not identify all ceremony attendees or the 24 final-audition passers.';
group.scope_note += ' H270 crosswalks the reproduced 20-person stage list to existing canonical 1期 identities. This is separate from the anonymous 2005-12-07 rehearsal count and the 2005-12-08/2006-03-31 Team A recording cast; full cohort denominator and unnamed audition-pass identities remain unknown.';

for (let i = 0; i < members.length; i += 1) {
  const member = members[i], name = names[i], eventId = 'akb15-member-2005-h270-opening-stage-' + member.id.replace('akb-person:', '');
  events.push({
    id: eventId, generation: 1, cohort: '1期', member_id: member.id, member_name_ja: name,
    event_date: '2005-12-08', announcement_date: null, known_since: '2017-10-30',
    kind: 'former_member_retrospective_named_theater_opening_stage_presence', topic_group: topic, related_event_id: groupId,
    source_ids: [sourceId], claim_ids: [claimId],
    verification_status: 'One named stage-presence slice from former member 折井あゆみ’s retrospective reproduced by a directly opened secondary archive; original Instagram not independently retrieved. No formal accession date or continuous interval inferred.',
    content_sensitivity: 'public_professional_context; no personal response or private relationship inferred', member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; retrospective source became publicly findable in 2017; player exposure and runtime behavior are not implemented',
    date_precision: 'Day-level date explicitly stated in the reproduced retrospective; individual roles and performance details are not listed.',
    scope_note: 'Count one shared first-year theater-stage topic, not a second topic for a member already connected to this event. The source names this person in its 20-person opening-day list; it does not establish exact duties, formal joining date, continuous service, or player attendance/knowledge in 2005.',
  });
  const identity = staged.find((row) => row.id === member.id) ?? discoveries.find((row) => row.id === member.id);
  if (!identity) throw new Error('Cannot edit identity row for ' + name);
  identity.membership_years_verified = add(identity.membership_years_verified, 2005).sort((a, b) => a - b);
  identity.membership_intervals_verified ??= [];
  if (!identity.membership_intervals_verified.some((slice) => slice.activity_presence_at === '2005-12-08' && slice.source_ids?.includes(sourceId))) identity.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2005-12-08',
    interval_type: 'date-specific opening-day stage presence named in a former-member retrospective reproduced by a secondary archive; no formal accession or continuous interval inferred',
    source_ids: [sourceId], verification_status: 'verified_named_retrospective_stage_presence_source_limited; original_instagram_not_independently_retrieved',
    scope: 'This source supports the person’s named presence on 2005-12-08 only. It does not establish formal join date, exact role, or activity on surrounding dates.',
  });
}
scopes.scopes.push({
  id: scopeId, cohort_label: '1期', scope_type: 'former_member_retrospective_named_opening_stage_roster_snapshot', scope_date: '2005-12-08',
  source_reported_member_count: 20, count_status: 'one_former_member_retrospective_reproduced_by_a_secondary_archive_names_20_opening_day_stage_members; not an official roster count',
  official_complete_name_list_available_to_this_review: false,
  named_list_status: 'The archive reproduces a named 20-person list attributed to former member 折井あゆみ; the embedded Instagram original was not independently retrievable.',
  name_list_capture_status: 'directly_opened_2017_secondary_archive_reproducing_former_member_Instagram; original_link_cache_miss',
  canonical_member_id_crosswalk_status: 'all_20_names_exactly_mapped_to_existing_canonical_1期_identities_in_the_unified_member_table; no_new_identities',
  canonical_member_ids: memberIds,
  member_name_rows: names.map((name, i) => ({ name_ja: name, canonical_member_id: memberIds[i], canonical_cohort_labels: ['1期'] })),
  source_ids: [sourceId], claim_ids: [claimId],
  scope_note: 'One named opening-day stage snapshot attributed to a former member and reproduced in a secondary fan archive. It is distinct from the anonymous 2005-12-07 rehearsal count, official 20-person recording cast snapshot, and 72-person opening ceremony attendance count. It does not resolve all 24 audition-pass identities, formal accession dates, continuous service, or the full historical 1期 cohort denominator.',
  full_historical_cohort_denominator: null,
});

const report = [
  '# H270 — 2005-12-08開幕舞台具名回憶與一期身份交叉索引', '',
  '## 來源及主張', '',
  '2017-10-30的AKB48＠メモリスト文章直接可讀，文中轉載前成員折井あゆみ的Instagram回憶，並列出她稱曾於2005-12-08劇場開幕日登台的20人。[存檔文章](https://akb48.blog.fc2.com/blog-entry-25565.html)直接支持記事日期、來源歸屬及名單文字；內嵌Instagram原文在本次查核無法獨立開啟，故按「前成員回憶由二手存檔轉載」保存，不標成官方場記。', '',
  '來源列出的20人為：' + names.join('、') + '。', '',
  '20個名字全部對應共用成員主表中既有的1期canonical身份，沒有新增身份，也沒有因為這張快照把一期完整名冊關閉。成田梨紗沿用來源發現後已存在的canonical ID，沒有另建身份。', '',
  '## 不同「20人」範圍不可互換', '',
  '- AKB48官方Chronicle列2005-10-30最終甄選合格者24人但沒有姓名；另列2005-12-07公開排練時20名Team A首次登台，以及12月8日開幕典禮72名出席者。三者是不同口徑。',
  '- 新增名單是前成員回憶轉載，所指為12月8日舞台上的20人；它不能反向指認「24減20」的四人，亦未證明四人缺席、退出或原因。',
  '- 官方Team A 1st Stage錄音cast也是20人，但名單與本批開幕舞台快照交集19人：錄音名單有篠田麻里子，開幕回憶名單有宇佐美友紀。這只呈現兩個有界名單不同，不是身份錯誤裁決，也不代表一期總人數。', '',
  '## 成員人年及日期索引', '',
  '20人各新增一筆2005-12-08具名公開舞台存在切片。12人因此新增來源支持的2005人年，另外8人原已由不同來源有2005年度存在紀錄；宇佐美友紀的H244官方周年回顧只支持年度點存在，本批另提供精確日期來源。兩筆採相同topic group，因此不把同一次舞台經歷算成兩個故事題材。每人的`joined_at`、`valid_from`及`valid_to`均不因此補值。', '',
  '## 玩法用途與限制', '',
  '玩家可能多年後才由舊文、周年整理或朋友分享認識這段歷史；本批不能設成2005年當下玩家已讀到的彈窗，也不能保證玩家見過該文。資料目前只標為`research-only`，尚未接入runtime、抉擇、地區／工作觸發或存檔。玩家可看見、略過、日後才遇到或完全不知道。', '',
  '## 驗收結果', '',
  '- 新增1來源／1主張／20成員事件候選；新增12個來源支持人年及20筆日期事實；新增1個具名範圍證據。',
  '- 20個成員全部沿用既有canonical身份；完整一期名冊、人年分母及24名合格者身份仍unknown。',
  '- History matrix 263列／262檢查；研究驗收實際結果以`output/r15/research-validation.json`為準。',
  '- Runtime、存檔、replay與凍結0.11未改；research-only。',
].join('\n') + '\n';
writeFileSync(resolve(root, reportPath), report, 'utf8');

matrix.rows.push({
  id: 'H270', subject: '2005-12-08開幕舞台：折井あゆみ回憶轉載中的20人與一期身份交叉索引',
  year_range: '2005-12-08 event; archive article published 2017-10-30', claim_ids: [claimId], claim_source: p.claims,
  research_status: 'A directly opened secondary fan archive reproduces former member 折井あゆみ’s first-person Instagram retrospective and a named 20-person opening-day stage list. All names crosswalk to existing canonical 1期 identities. The original Instagram page was not independently retrieved. This is not an official stage log or complete cohort denominator.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep retrospective attribution and secondary-archive retrieval limits visible. Distinguish the named 2005-12-08 stage snapshot from the unnamed 2005-12-07 public rehearsal count, the 72-person opening ceremony attendance count, and the official 20-person Team A recording cast. Do not infer identities or reasons for the difference between 24 final-audition passes and 20 named performers; do not set formal join or continuous membership dates. Add one sourced point-presence per named person and one shared topic only. Full 1期 roster/member-year denominators stay unknown; player exposure and runtime behavior remain unimplemented.',
  evidence: [p.sources + '#' + sourceId, p.claims + '#' + claimId, p.groups + '#' + groupId, p.scopes + '#' + scopeId, p.events + '#akb15-member-2005-h270-opening-stage-*', reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one source, one claim, 20 date-specific member candidates, 12 new person-year records and 20 date facts; adds no identity and does not close the denominator. The year-level point for 宇佐美友紀 shares the same topic group and does not inflate the topic count.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => !['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
write(p.sources, sources); write(p.claims, claims); write(p.groups, groups); write(p.events, events); write(p.staged, staged); write(p.discoveries, discoveries); write(p.scopes, scopes); write(p.matrix, matrix);

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
const inventory = [
  '### 一期開幕舞台20人回憶與canonical身份交叉索引（H270；S1293／C1304）', '',
  '- 直接開啟2017年AKB48＠メモリスト文章；文章轉載前成員折井あゆみ的Instagram回憶，列出她稱2005-12-08開幕舞台上的20人。原Instagram連結本次無法獨立取回，故按二手存檔轉載的前成員回憶分級，不當官方cast表。',
  '- 20人逐名映射至既有一期canonical身份；新增20個單日成員存在切片、13個新2005人年、20筆日期事實。宇佐美友紀另有官方年級點存在，但兩筆共用一個topic，不重複算題材。',
  '- 與12月7日匿名公開排練20人、12月8日72名開幕典禮出席者、官方錄音cast 20人分開；開幕回憶名單與錄音cast交集19、聯集21。不可用24名合格減20推四人身份／缺席原因。完整分母仍unknown。',
  '- 新增1來源／1主張／20成員候選／1範圍快照；research-only。見[H270研究稿](' + reportPath + ')。', '',
].join('\n');
const inventoryText = readFileSync(inventoryPath, 'utf8');
if (!inventoryText.includes('H270；S1293')) writeFileSync(inventoryPath, inventory + '\n' + inventoryText, 'utf8');

console.log(JSON.stringify({ batch: 'H270', sourceId, claimId, names: names.length, canonicalIds: memberIds.length, memberEventsAdded: 20, newMemberYearsExpected: 13, scopeCount: 20, backupDir }, null, 2));

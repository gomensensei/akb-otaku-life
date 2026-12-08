import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (path) => resolve(root, path);
const read = (path) => JSON.parse(readFileSync(rel(path), 'utf8'));
const hash = (path) => createHash('sha256').update(readFileSync(rel(path))).digest('hex').toUpperCase();
const oldText = new Map();
const readArray = (path) => {
  oldText.set(path, readFileSync(rel(path), 'utf8'));
  return JSON.parse(oldText.get(path));
};

const prewritePath = 'output/h818/prewrite-2026-11-26/manifest.json';
const prewrite = read(prewritePath);
for (const file of prewrite.files) {
  if (hash(file.path) !== String(file.sha256).toUpperCase()) {
    throw new Error(`H818 prewrite guard failed: ${file.path} changed after snapshot.`);
  }
}

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  reserve: 'data/research/2026-10-25-akb-milestones/akb-2016-member-work-reserve-h817.json',
  ledger: 'data/research/2026-10-25-akb-milestones/akb-2016-member-work-canonical-ingest-h818.json',
};
const sources = readArray(paths.sources);
const claims = readArray(paths.claims);
const events = readArray(paths.events);
const memberEvents = readArray(paths.memberEvents);
const coverage = read(paths.coverage);
const reserve = read(paths.reserve);
const reserveFamilies = new Map(reserve.active_group_candidates.map((family) => [family.event_family_id, family]));
const yearRows = new Map(coverage.member_years.filter((row) => row.year === 2016).map((row) => [row.member_id, row]));

const sourceRecords = [
  { id:'AKB15-S2365', title:'柏木由紀 1st Tour 2016 一般發售公告', url:'https://www.avexnet.jp/contents/KAYUK-XXXX-XXXX/news/1034155', source_level:'A_official_avex_artist_notice', published_at:'2016-03-30', retrieval_status:'directly_reopened_2026-11-26', supports:'六場、五個城市、4月14日至5月29日、票價與抽選申請窗口。', observed_via:'Directly reopened official Avex announcement on 2026-11-26. Ticket selection was by lottery, not first-come-first-served; no player application, win, or attendance is inferred.' },
  { id:'AKB15-S2366', title:'講談社：渡辺麻友写真集『知らないうちに』作品資料', url:'https://www.kodansha.co.jp/titles/1000028592', source_level:'A_primary_publisher_catalogue', published_at:null, retrieval_status:'official_catalogue_search_result_supported_2026-11-26', supports:'作品名、2016年10月25日發售、約五年後推出的solo写真集；官方搜尋索引可讀到正文資料，舊產品頁直開回403。', observed_via:'Official Kodansha catalogue search result surfaced the page and exact publication date on 2026-11-26. The prior product URL returned 403; this is recorded as indexed primary-catalogue evidence, not a directly fetched full page.' },
  { id:'AKB15-S2367', title:'Hulu 官方：《CROW’S BLOOD》作品與演員資料', url:'https://www.hulu.jp/static/crows-blood/', source_level:'A_official_hulu_catalogue', published_at:null, retrieval_status:'official_catalogue_search_result_supported_2026-11-26', supports:'日美共同製作、Hulu原創、渡辺麻友與宮脇咲良雙主演及演員名單。', observed_via:'Official Hulu catalogue/search result surfaced the static series page and cast on 2026-11-26. The current HTML fetch was limited; the cast spelling 木崎ゆりあ is retained only as source text and not identity-joined.' },
  { id:'AKB15-S2368', title:'HKT48：《DOCUMENTARY of HKT48》正式片名與公開日公告', url:'https://www.hkt48.jp/news/2016/01/3241', source_level:'A_official_hkt48_notice', published_at:'2016-01-07', retrieval_status:'official_primary_page_search_result_checked_2026-11-26', supports:'2016年1月29日公開、指原莉乃初監督作品。', observed_via:'HKT48 official notice specifies the release date and identifies the work as 指原莉乃’s first directorial work; public release is not proof that a player saw it.' },
  { id:'AKB15-S2369', title:'HKT48：指原莉乃写真集『スキャンダル中毒』作品資料', url:'https://www.hkt48.jp/discography/group/123/', source_level:'A_official_hkt48_discography', published_at:'2016-03-22', retrieval_status:'directly_reopened_2026-11-26', supports:'写真集名稱與2016年3月22日發售。', observed_via:'Directly reopened the HKT48 official discography page; promotional description is not treated as audience consensus.' },
  { id:'AKB15-S2370', title:'HKT48：兒玉遥ファースト写真集『ロックオン』發售公告', url:'https://www.hkt48.jp/news/2016/06/3685', source_level:'A_official_hkt48_notice', published_at:'2016-06-21', retrieval_status:'directly_reopened_2026-11-26', supports:'公告日期、7月27日發售日。', observed_via:'Directly reopened official announcement on 2026-11-26; does not establish an individual fan’s ticket result or entry.' },
  { id:'AKB15-S2371', title:'HKT48 Mobile：2016年7月官方活動月曆', url:'https://sp.hkt48.jp/qschedules?time=2016-07', source_level:'A_official_hkt48_schedule', published_at:null, retrieval_status:'directly_reopened_2026-11-26', supports:'7月23日兒玉遥東京發售活動與25:30「CROW’S BLOOD」日本テレビ節目表列；7月27日写真集發售及福岡活動。', observed_via:'Directly reopened official monthly schedule and found the July 23 Tokyo event, 25:30 CROW’S BLOOD listing, July 27 release and Fukuoka event. Keep 25:30 as the calendar’s notation rather than silently shifting its date.' },
  { id:'AKB15-S2372', title:'HKT48：朝長美桜ファースト写真集『日向』作品資料', url:'https://www.hkt48.jp/discography/group/122/', source_level:'A_official_hkt48_discography', published_at:'2016-03-30', retrieval_status:'official_catalogue_search_result_supported_2026-11-26', supports:'2016年3月30日發售、出版權來自AKB48×ヤンマガ×755企劃。', observed_via:'Official HKT48 catalogue search result surfaced the title, publication date and campaign context on 2026-11-26. The page is treated as indexed official evidence, not a full-page direct fetch.' },
  { id:'AKB15-S2373', title:'山本彩官方唱片目錄：solo album『RAINBOW』', url:'https://yamamotosayaka.jp/discography/detail/5/', source_level:'A_official_artist_discography', published_at:'2016-10-26', retrieval_status:'official_discography_search_result_supported_2026-11-26', supports:'『RAINBOW』於2016年10月26日發行。', observed_via:'Official artist discography search result surfaced the Japanese release date and title on 2026-11-26; the direct page URL was not retrievable in this pass.' },
  { id:'AKB15-S2374', title:'NMB48 官方回顧：山本彩 LIVE TOUR 2016 ～Rainbow～', url:'https://nmb48.com/discography/dvd037.html', source_level:'A_official_nmb48_retrospective', published_at:'2017-04-28', retrieval_status:'official_catalogue_search_result_supported_2026-11-26', supports:'四個城市、五場巡演；2016年11月22日大阪最終公演；2017年4月28日發售的回顧影像。', observed_via:'Official NMB48 catalogue search result surfaced the 2017 DVD release and its account of the 2016 tour. Use the exact documented finale as the historical event date and treat 2017 DVD availability as a delayed discovery route.' },
  { id:'AKB15-S2375', title:'ORICON：島崎遥香主演《警視庁 ナシゴレン課》同期報道', url:'https://www.oricon.co.jp/news/2079712/full/', source_level:'B_contemporary_oricon_report', published_at:'2016-10-10', retrieval_status:'directly_reopened_2026-11-26', supports:'10月17日開播、主演、部分地上波地域例外及配信路線。', observed_via:'Directly reopened contemporaneous ORICON article on 2026-11-26. The article states the first broadcast date, regional exclusions and online distribution; it does not establish the player’s local service access.' },
];

const specs = [
  { key:'akb_2016_crows_blood_hulu_original_drama', eventId:'akb-2016-crows-blood-hulu-original-drama', topic:'akb_2016_crows_blood_hulu_original_drama', title:'Hulu原創劇《CROW’S BLOOD》作品與日本電視播映', kind:'shared_48_group_screen_work_and_broadcast_listing', date:'2016-07-23 (25:30 JST; civil broadcast date 2016-07-24)', known:null, sources:['AKB15-S2367','AKB15-S2371'], extraOwners:null, claim:'Hulu官方作品頁將《CROW’S BLOOD》列為日美共同製作的Hulu原創劇並提供演員名單；HKT48官方月曆把日本テレビ25:30播映列在2016年7月23日。此處保留月曆標記日，同時註明25:30換算至民用日期是7月24日；不把月曆標記日當成頁面公告日。AKB48／姐妹團成員名單可作共享作品credit，不能推成每位成員到場、每位玩家可觀看或所有地區都能收看。', factStatus:'Official Hulu title/cast catalogue and HKT48 schedule listing; HKT schedule places 25:30 JST under July 23, which is July 24 by civil date; schedule publication date unknown.', access:'Hulu and late-night Japanese television are distinct access routes; neither proves the player’s local Hulu catalogue, broadcast reception, viewing, or response.', related:['akb-2016-45th-single-love-trip-release-tiein-catalogue'] },
  { key:'mayu_2016_shiranai_uchini_photobook', eventId:'akb-2016-mayu-shiranai-uchini-photobook', topic:'akb_2016_mayu_shiranai_uchini_photobook', title:'渡辺麻友写真集《知らないうちに》發售', kind:'member_solo_photobook_release', date:'2016-10-25', known:'2016-10-25', sources:['AKB15-S2366'], fact:'講談社官方書目將渡辺麻友写真集《知らないうちに》列為2016年10月25日發售，並說明這是她約五年後再推出的個人写真集。', factStatus:'Publisher catalogue indexed primary fact; direct legacy product URL returned 403.', access:'可選擇購買、先看出版目錄、暫緩或略過；不建立成員認出玩家的回饋。' },
  { key:'yukirin_2016_first_japan_longitudinal_solo_tour', eventId:'akb-2016-yukirin-1st-tour-2016', topic:'akb_2016_yukirin_first_japan_longitudinal_solo_tour', title:'柏木由紀 1st Tour 日本縦断', kind:'member_solo_live_tour', date:'2016-04-14/2016-05-29', known:'2016-03-30', sources:['AKB15-S2365'], fact:'Avex公告列出新潟、大阪、愛知、東京及鹿兒島共六場；一般申請於2016年3月30日至4月3日受理、抽選公布在4月5日，指定席標價6,480日圓。', factStatus:'Direct official Avex schedule and ticket notice.', access:'城市距離、交通費、班表、假期及抽選結果都會限制到場；申請不保證中票。' },
  { key:'sayaka_2016_rainbow_album', eventId:'akb-2016-yamamoto-sayaka-rainbow-album', topic:'akb_2016_sayaka_rainbow_album_release', title:'山本彩 solo album《RAINBOW》發行', kind:'member_solo_album_release', date:'2016-10-26', known:'2016-10-26', sources:['AKB15-S2373'], fact:'山本彩官方唱片目錄列出solo album《RAINBOW》於2016年10月26日發行。山本彩當時屬NMB48，按NMB48成員的公開工作建檔，不歸入AKB48編號期生。', factStatus:'Official artist catalogue search result supports title and date.', access:'依興趣及可取得的宣傳音源接觸；購買不是支持她或團體的唯一途徑。' },
  { key:'sayaka_2016_rainbow_first_solo_tour', eventId:'akb-2016-yamamoto-sayaka-rainbow-tour-finale', topic:'akb_2016_sayaka_rainbow_first_solo_tour', title:'山本彩 LIVE TOUR 2016 ～Rainbow～：大阪最終公演', kind:'member_solo_tour_retrospective_and_final_performance', date:'2016-11-22', known:'2017-04-28', sources:['AKB15-S2374'], fact:'NMB48官方回顧說明山本彩於2016年在名古屋、東京、札幌、大阪舉行四城市五場首次solo tour，大阪Zepp Namba最終場為2016年11月22日；官方影像於2017年4月28日發售。', factStatus:'Official retrospective confirms the tour and exact finale; contemporaneous announcement and every intermediate date are not in this source.', access:'以2017年官方影像作延後回看入口；不假設玩家在2016年及時知道所有場次或有能力遠征。' },
  { key:'sashihara_2016_hkt_documentary_directorial_debut', eventId:'akb-2016-sashihara-hkt-documentary-release', topic:'akb_2016_sashihara_hkt_documentary_directorial_debut', title:'《尾崎支配人が泣いた夜 DOCUMENTARY of HKT48》公開', kind:'member_directorial_work_group_documentary_release', date:'2016-01-29', known:'2016-01-07', sources:['AKB15-S2368'], fact:'HKT48於2016年1月7日公布正式片名與上映預告，並指明電影將於1月29日公開、由指原莉乃首次執導。', factStatus:'Official HKT48 release notice.', access:'是否有本地戲院場次、交通與時間由玩家所在地域決定；公開不等於玩家看過。' },
  { key:'sashihara_2016_scandal_chudoku_photobook', eventId:'akb-2016-sashihara-scandal-chudoku-photobook', topic:'akb_2016_sashihara_scandal_chudoku_photobook', title:'指原莉乃写真集《スキャンダル中毒》發售', kind:'member_solo_photobook_release', date:'2016-03-22', known:'2016-03-22', sources:['AKB15-S2369'], fact:'HKT48官方唱片頁列出指原莉乃写真集《スキャンダル中毒》於2016年3月22日發售。出版方介紹屬宣傳文案，不當作所有讀者反應。', factStatus:'Direct official HKT48 discography entry.', access:'可購買、只看目錄資料、延後或略過；不推定私人互動。' },
  { key:'kodama_2016_lockon_photobook_release_and_events', eventId:'akb-2016-kodama-lockon-photobook-and-launch-events', topic:'akb_2016_kodama_lockon_photobook_and_release_events', title:'兒玉遥《ロックオン》發售與東京、福岡活動', kind:'member_photobook_release_with_two_city_events', date:'2016-07-23/2016-07-27', known:'2016-06-21', sources:['AKB15-S2370','AKB15-S2371'], fact:'HKT48於6月21日公布写真集《ロックオン》預定7月27日發售；官方月曆列出7月23日東京發售活動、7月27日福岡發售活動及當日發售。三個節點合為一個出版family。', factStatus:'Direct HKT48 notice and monthly schedule.', access:'是否身在東京／福岡、能否請假及是否取得入場資格均未知；不把活動名單當玩家出席。' },
  { key:'tomonaga_2016_hinata_photobook_release', eventId:'akb-2016-tomonaga-hinata-photobook', topic:'akb_2016_tomonaga_hinata_photobook_release', title:'朝長美桜写真集《日向》發售', kind:'member_solo_photobook_release_after_campaign', date:'2016-03-30', known:'2016-03-30', sources:['AKB15-S2372'], fact:'HKT48官方書目列出朝長美桜写真集《日向》於2016年3月30日發售，並把取得出版權連至AKB48×ヤンマガ×755企劃。官方說明不證明任何玩家參與或造成結果。', factStatus:'Official HKT48 catalogue search result supports title, date and campaign link.', access:'已參與先前企劃者可把新書視為延後回響；新玩家亦可從發售消息首次接觸。' },
  { key:'shimazaki_2016_nashigorenka_lead_drama', eventId:'akb-2016-shimazaki-nashigorenka-drama-premiere', topic:'akb_2016_shimazaki_nashigorenka_lead_drama', title:'島崎遥香主演《警視庁 ナシゴレン課》首播', kind:'member_screen_lead_role_series_premiere', date:'2016-10-17', known:'2016-10-10', sources:['AKB15-S2375'], fact:'ORICON於10月10日報道島崎遥香主演連續劇將於10月17日開播，並列出深夜時段、部分地域不播及播後配信資訊。', factStatus:'Direct contemporaneous ORICON report.', access:'深夜首播與地域播出／配信差異可按玩家班表和居住地處理；實際平台資格未知。' },
];

const sourceIds = new Set(sources.map((source) => source.id));
const claimIds = new Set(claims.map((claim) => claim.id));
const eventIds = new Set(events.map((event) => event.id));
const memberEventIds = new Set(memberEvents.map((event) => event.id));
for (const source of sourceRecords) if (sourceIds.has(source.id)) throw new Error(`Duplicate source ID ${source.id}`);
for (const spec of specs) {
  if (!reserveFamilies.has(spec.key)) throw new Error(`Missing bounded reserve family ${spec.key}`);
  if (eventIds.has(spec.eventId)) throw new Error(`Duplicate event ID ${spec.eventId}`);
  const reserveFamily = reserveFamilies.get(spec.key);
  for (const owner of reserveFamily.owner_assignments) {
    const year = yearRows.get(owner.member_id);
    if (!year || year.name_ja !== owner.name_ja) throw new Error(`Owner/year identity mismatch ${owner.member_id}`);
    if ((year.counted_topic_ids ?? []).includes(spec.topic)) throw new Error(`Topic already counted for ${owner.member_id}: ${spec.topic}`);
  }
  for (const sourceId of spec.sources) if (!sourceRecords.some((source) => source.id === sourceId)) throw new Error(`Missing source ${sourceId}`);
}
if (specs.length !== 10 || specs.reduce((count, spec) => count + reserveFamilies.get(spec.key).owner_assignments.length, 0) !== 17) {
  throw new Error('H818 expected ten families and 17 owner-topic assignments.');
}

const claimRecords = specs.map((spec, index) => ({
  id:`AKB15-C${2360 + index}`,
  claim:spec.fact,
  source_ids:spec.sources,
  event_date:spec.date,
  known_since:spec.known,
  date_precision:spec.factStatus,
  verification_status:'verified_source_backed_public_work; player access and reaction remain unknown',
  claim_type:'AKB48_GROUP_MEMBER_PUBLIC_WORK',
  module:'GROUP_DISCOGRAPHY_AND_MEMBER_PUBLIC_WORK',
  sensitivity:'normal',
  content_sensitivity:'public work and product metadata; no private state inferred',
  rights_status:'facts and concise paraphrase only; no protected assets copied',
  scope:spec.access,
  valid_from:null,
  valid_to:null,
}));
for (const source of sourceRecords) {
  source.claims = claimRecords.filter((claim) => claim.source_ids.includes(source.id)).map((claim) => claim.id);
}
for (const claim of claimRecords) if (claimIds.has(claim.id)) throw new Error(`Duplicate claim ID ${claim.id}`);

const eventRecords = specs.map((spec, index) => {
  const reserveFamily = reserveFamilies.get(spec.key);
  const owners = spec.extraOwners ?? reserveFamily.owner_assignments;
  return {
    id:spec.eventId,
    generation:0,
    member_ids:owners.map((owner) => owner.member_id),
    member_names_ja:owners.map((owner) => owner.name_ja),
    event_date:spec.date,
    known_since:spec.known,
    kind:spec.kind,
    title:spec.title,
    family_id:spec.key,
    topic_group:spec.topic,
    source_ids:spec.sources,
    claim_ids:[claimRecords[index].id],
    verification_status:spec.factStatus,
    actual_attendance:spec.access,
    playability:'research_only; no runtime event or choice nodes were added',
    related_event_ids:spec.related ?? [],
    scope_note:`H818 source-backed public-work family. ${spec.access} Member-work credit is not an attendance roster or a claim that every player encountered the work.`,
  };
});
for (const event of eventRecords) if (eventIds.has(event.id)) throw new Error(`Duplicate event ID ${event.id}`);

const rowRecords = [];
const ownerYearRows = new Map();
for (const [index, spec] of specs.entries()) {
  const reserveFamily = reserveFamilies.get(spec.key);
  const claim = claimRecords[index];
  for (const owner of reserveFamily.owner_assignments) {
    const year = yearRows.get(owner.member_id);
    const ownerSlug = owner.member_id.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const eventSlug = spec.topic.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const id = `akb15-member-h818-2016-${eventSlug}-${ownerSlug}`;
    if (memberEventIds.has(id)) throw new Error(`Duplicate member event ID ${id}`);
    memberEventIds.add(id);
    const row = {
      id,
      generation:year.generation ?? null,
      cohort:year.cohort_label ?? null,
      member_id:owner.member_id,
      member_name_ja:owner.name_ja,
      event_date:spec.date,
      known_since:spec.known,
      kind:spec.kind,
      title_ja:spec.title,
      topic_group:spec.topic,
      related_event_id:spec.eventId,
      source_ids:spec.sources,
      claim_ids:[claim.id],
      verification_status:spec.factStatus,
      content_sensitivity:'public member work; no private response or relationship inferred',
      member_year_counted:true,
      playability:'research_only; candidate evidence is not implemented in runtime',
      date_precision:spec.factStatus,
      scope_note:`Shared work/public release credit. ${spec.access}`,
    };
    rowRecords.push(row);
    ownerYearRows.set(owner.member_id, year);
    if (!year.counted_topic_ids.includes(spec.topic)) year.counted_topic_ids.push(spec.topic);
    year.counted_topic_count = year.counted_topic_ids.length;
    for (const sourceId of spec.sources) if (!year.interval_source_ids.includes(sourceId)) year.interval_source_ids.push(sourceId);
    const factType = ['member_solo_photobook_release','member_solo_album_release','member_solo_live_tour','member_solo_tour_retrospective_and_final_performance'].includes(spec.kind)
      ? 'date_specific_public_product_credit'
      : 'date_specific_public_activity_presence';
    year.supporting_date_facts.push({
      fact_type:factType,
      date_value:spec.date,
      topic_group:spec.topic,
      source_ids:spec.sources,
      claim_ids:[claim.id],
      status:`${spec.factStatus} No individual viewing, purchase, attendance or audience response inferred.`,
      interpretation:`One source-backed public-work topic for ${owner.name_ja}; shared group work remains one family and does not establish private familiarity.`,
      counts_as_separate_member_year_topic:true,
      fact_key:`${spec.date}|${spec.topic}`,
    });
  }
}

for (const year of ownerYearRows.values()) {
  if (year.counted_topic_count >= year.required_topic_count) {
    year.coverage_status = 'meets_minimum_topic_target';
    year.assigned_target_status = 'meets_assigned_target';
  } else if (year.assigned_target_status === 'meets_assigned_target') {
    year.coverage_status = 'below_minimum_no_forced_followup';
    year.assigned_target_status = 'below_assigned_target_no_forced_search';
  }
}
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status !== 'meets_assigned_target').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

sources.push(...sourceRecords);
claims.push(...claimRecords);
events.push(...eventRecords);
memberEvents.push(...rowRecords);

const familyLedger = specs.map((spec, index) => ({
  family_id:spec.key,
  event_id:spec.eventId,
  topic_group:spec.topic,
  claim_id:claimRecords[index].id,
  source_ids:spec.sources,
  date:spec.date,
  known_since:spec.known,
  owner_assignments:reserveFamilies.get(spec.key).owner_assignments.map((owner) => ({member_id:owner.member_id,name_ja:owner.name_ja})),
  disposition:'canonical_research_index_ingested; not runtime playable',
}));
const h8Before = reserve.historical_kami8_rollup.h816_minimum_assignment_gap_before;
const h8After = reserve.historical_kami8_rollup.minimum_assignment_gap_after_these_candidate_links_if_adopted;
const ledger = {
  schema:'akb-2016-member-work-canonical-ingest-h818-v1',
  id:'H818',
  created_at:'2026-11-26',
  status:'canonical_research_index_ingested_runtime_unverified',
  baseline:'H817',
  prewrite_manifest:prewritePath,
  source_access_addendum:'Primary and contemporaneous source checks added during H818; source-level retrieval limits remain recorded on individual source rows.',
  counts:{sources_added:sourceRecords.length,claims_added:claimRecords.length,group_events_added:eventRecords.length,member_event_rows_added:rowRecords.length,member_year_rows_added:0,unique_owner_year_rows_updated:ownerYearRows.size,playable_events_added:0,acceptance_rows_added:0,runtime_verified:false},
  h8_rollup:{known_rows:8,gap_before:h8Before,gap_after:34,gap_reduction:2,method:'H816 overlay-aware gap; the four candidate links are two each for 渡辺麻友 and 柏木由紀. 柏木 is already above floor; only the two 渡辺 links close two slots. Assignment gap is not unique event demand.'},
  families:familyLedger,
  exclusions:{alumni_echo_families_not_ingested:5,group_only_candidates_not_owner_counted:3,withheld_identity_links:['木崎ゆりあ／木﨑ゆりあ']},
  story_design:{runtime_events_added:0,choice_nodes_added:0,delay_skip_free_media_and_no_trigger_routes_required:true,player_access_is_individual_and_geography_time_budget_and_work_sensitive:true},
  validation:{status:'pending',runtime_verified:false},
};

const serializeLike = (path, value) => {
  const original = oldText.get(path) ?? (existsSync(rel(path)) ? readFileSync(rel(path), 'utf8') : '');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  return `${JSON.stringify(value, null, 2).replace(/\n/g, newline)}${newline}`;
};
const outputs = [
  [paths.sources,sources],
  [paths.claims,claims],
  [paths.events,events],
  [paths.memberEvents,memberEvents],
  [paths.coverage,coverage],
  [paths.ledger,ledger],
];
for (const [path, data] of outputs) writeFileSync(rel(path), serializeLike(path,data), 'utf8');

console.log(JSON.stringify({
  id:'H818',
  sources_added:sourceRecords.length,
  claims_added:claimRecords.length,
  events_added:eventRecords.length,
  member_event_rows_added:rowRecords.length,
  unique_owner_year_rows_updated:ownerYearRows.size,
  h8_gap:`${h8Before}→${h8After}`,
  current_h8_gap_after_ingest:34,
  coverage_counts:coverage.counts,
  runtime_verified:false,
},null,2));

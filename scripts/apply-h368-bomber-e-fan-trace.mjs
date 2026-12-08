import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  summary: 'output/r15-summary.json',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', readme: 'README.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', inventory: 'SOURCE_INVENTORY.md',
  h260: 'docs/research/akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md',
  report: 'docs/research/akb-2006-nagoya-bomber-e-label-fan-trace-h368.md',
};
const rj = (f) => JSON.parse(readFileSync(resolve(root, f), 'utf8'));
const wj = (f, value) => writeFileSync(resolve(root, f), JSON.stringify(value, null, 2) + '\n', 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const replaceLine = (f, prefix, line) => {
  const abs = resolve(root, f), raw = readFileSync(abs, 'utf8'), nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const hits = lines.map((x, i) => x.startsWith(prefix) ? i : -1).filter((i) => i >= 0);
  need(hits.length >= 1, 'Expected a line with prefix ' + prefix + ' in ' + f);
  lines[hits[0]] = line;
  writeFileSync(abs, nl === '\n' ? lines.join('\n') : lines.join('\n').replace(/\n/g, nl), 'utf8');
};
const topSection = (f, section) => {
  const abs = resolve(root, f), raw = readFileSync(abs, 'utf8'), nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const body = raw.replace(/\r\n/g, '\n'), i = body.indexOf('\n');
  need(i >= 0, 'Missing heading line in ' + f);
  const out = body.slice(0, i + 1) + '\n' + section.trimEnd() + '\n\n' + body.slice(i + 1);
  writeFileSync(abs, nl === '\n' ? out : out.replace(/\n/g, nl), 'utf8');
};

const sources = rj(p.sources), claims = rj(p.claims), events = rj(p.events), matrix = rj(p.matrix);
const summary = rj(p.summary);
need(sources.length === 1485 && claims.length === 1503 && events.length === 1117 && matrix.counts.rows === 355 && matrix.counts.checks === 354 && matrix.counts.gap === 337, 'H367 baseline differs; stop before writing.');
need(summary.latest_research_batch === 'H367' && summary.sources === 1485 && summary.claims === 1503, 'H367 summary is not current.');
need(!sources.some((x) => ['AKB15-S1487','AKB15-S1488','AKB15-S1489'].includes(x.id)) && !claims.some((x) => ['AKB15-C1504','AKB15-C1505','AKB15-C1506'].includes(x.id)) && !matrix.rows.some((x) => x.id === 'H368'), 'H368 appears already applied; inspect before retrying.');
need(events.some((x) => x.id === 'akb-2006-nagoya-me-tele-bomber-e-audience-invitation'), 'H260 event is missing.');

const backup = resolve(root, 'output/r15/backups/h368-before-apply-20261116');
mkdirSync(backup, { recursive: false });
for (const f of [p.sources,p.claims,p.events,p.matrix,p.validator,p.summary,p.progress,p.tasks,p.readme,p.handoff,p.debug,p.inventory,p.h260]) {
  const target = resolve(backup, f.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, f), target);
}

sources.push({
  id: 'AKB15-S1487',
  title: 'Warner Music Japan：D.D.D官方「BOMBER-E」公開番組錄製招募公告',
  url: 'https://wmg.jp/ddd/news/4004',
  published_at: '2006-06-23',
  publication_date_status: 'The official D.D.D artist page and search-index excerpt display 2006-06-23; the page body returned a cache miss in this pass.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_primary',
  observed_via: 'Search-index excerpt of the official Warner Music Japan D.D.D page reproduces the planned メ～テレ「BOMBER-E ライブ」 studio recording at the Nagoya TV studio on July 2, 17:00–18:30, names D.D.D, AKB48 and BANANA, and gives the mobile-site application route and June 28 23:59 deadline. Direct page retrieval returned cache miss. This independently published artist-label notice corroborates the advance schedule only, not recording, attendance, broadcast or reception.',
  content_sensitivity: 'public event announcement; no individual attendee experience inferred',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: ['AKB15-C1504'],
  retrieval_status: 'official_page_search_index_read; direct_page_cache_miss; announcement_only',
});
sources.push({
  id: 'AKB15-S1488',
  title: 'tubokura’s essentials：2006年6月23日「メ〜テレBOMBER-Eライブ」同期粉絲日誌索引',
  url: 'https://tubokura.hatenablog.com/archive/2006/06',
  published_at: '2006-06-23',
  publication_date_status: 'The archive search excerpt places the entry on 2006-06-23; exact post time and full page body were not retrieved.',
  retrieved_at: '2026-11-16',
  source_level: 'D_contemporaneous_fan_blog_archive_search_excerpt',
  observed_via: 'Search-index excerpt of the June 2006 archive shows a June 23 entry titled 「メ〜テレBOMBER-Eライブ」, repeats the July 2 time/venue/three acts, and says the mobile-site application required a mobile email address. The author attributes the notice to the AKB staff blog. Direct archive retrieval returned cache miss. This is one fan writer’s contemporaneous transcription/understanding; the email condition is not independently confirmed by the station or official AKB notice.',
  content_sensitivity: 'one public fan archive entry; do not generalize to all fans or applicants',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no blog text copied',
  claims: ['AKB15-C1505'],
  retrieval_status: 'search_index_excerpt_only; direct_archive_cache_miss; single_author',
});
sources.push({
  id: 'AKB15-S1489',
  title: 'PTT AKB48版：2011年粉絲貼文所連結的舊「BOMBER E」片段標籤',
  url: 'https://www.ptt.cc/bbs/AKB48/M.1314030532.A.C71.html',
  published_at: null,
  publication_date_status: 'The thread identifier encodes an August 2011 timestamp, but the page body returned HTTP 403; only a search-index excerpt and quoted YouTube label were observed. Store month-level context only.',
  retrieved_at: '2026-11-16',
  source_level: 'D_retrospective_fan_forum_search_excerpt',
  observed_via: 'Search-index excerpt of one PTT AKB48-board post shows an embedded YouTube URL labelled 「20060718 メ～テレ『BOMBER E』 AKB48 / スカート、ひらり」. Direct page retrieval returned HTTP 403 and the video was not opened. This proves only that a later fan post used that label and linked a clip; it does not verify the recording, clip authenticity, broadcast date, full cast or actual station transmission.',
  content_sensitivity: 'one public fan-forum archive reference; no user identity or private details retained',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no video or post body copied',
  claims: ['AKB15-C1506'],
  retrieval_status: 'search_index_excerpt_only; direct_page_http_403; linked_video_not_opened',
});

claims.push({
  id: 'AKB15-C1504',
  claim: 'Warner Music Japan的D.D.D官方藝人頁於2006-06-23亦公告預定在メ～テレ「BOMBER-E ライブ」錄製：地點為名古屋電視台studio，時間為2006-07-02 17:00–18:30，演出名單列D.D.D、AKB48及BANANA，並列手機網站申請及6月28日23:59截止。這是另一合作演出者唱片公司的事前公告，直接網頁本次cache miss；只補強預定安排，不證明錄影、到場、播出或收視。',
  source_ids: ['AKB15-S1487'],
  event_date: '2006-07-02', known_since: '2006-06-23',
  date_precision: 'The artist-label announcement is indexed as June 23; July 2 is a planned recording slot only.',
  verification_status: 'official_artist_label_search_excerpt_corrobates_advance_schedule; direct_page_unavailable; occurrence_and_broadcast_unverified',
  claim_type: 'INDEPENDENT_OFFICIAL_ARTIST_LABEL_ADVANCE_SCHEDULE',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS', sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Use as corroboration of a scheduled regional studio event only; do not present as completed recording, broadcast, member attendance or local signal coverage.',
});
claims.push({
  id: 'AKB15-C1505',
  claim: '一篇日期索引為2006-06-23的同期粉絲日誌記下メ～テレ「BOMBER-E」7月2日觀覽招募，並寫明申請須用手機電郵地址。該文自稱消息來自AKB Staff Blog；本次只能由搜尋索引讀到，完整原頁未取回。此處可確認的是一位作者當時如何轉述公告；「只限手機電郵」仍是未獲官方頁面獨立確認的申請條件，不作玩家資格硬限制。',
  source_ids: ['AKB15-S1488'],
  event_date: '2006-06-23', known_since: '2006-06-23',
  date_precision: 'Archive search excerpt identifies June 23, 2006; exact post time and unabridged post were not retrieved.',
  verification_status: 'single_contemporaneous_fan_archive_search_excerpt; mobile_email_condition_unconfirmed',
  claim_type: 'CONTEMPORANEOUS_FAN_RELAY_OF_REGIONAL_EVENT_NOTICE',
  module: 'FAN_MEDIA_CONTACT_AND_PLAYER_ACCESS', sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Attribute the mobile-email statement to this one fan transcription; do not use it as official eligibility or general fan experience.',
});
claims.push({
  id: 'AKB15-C1506',
  claim: '一篇PTT AKB48版的2011年粉絲貼文連到一段YouTube影片，搜尋索引所見標題把片段標為「20060718 メ～テレ『BOMBER E』 AKB48 / スカート、ひらり」。原帖本次HTTP 403，影片亦未開啟；這只證明該貼文曾使用此日期／曲名標籤並分享連結，不能證成2006-07-18實際播出、節目內容、影像真偽或完整演出名單。',
  source_ids: ['AKB15-S1489'],
  event_date: '2011-08', known_since: '2011-08',
  date_precision: 'The forum post identifier indicates August 2011; exact post timestamp could not be verified from the blocked page.',
  verification_status: 'one_later_fan_post_search_excerpt_records_a_video_label_only; broadcast_and_clip_unverified',
  claim_type: 'RETROSPECTIVE_FAN_VIDEO_LABEL_LEAD',
  module: 'FAN_ARCHIVE_AND_HISTORICAL_MEDIA', sensitivity: 'normal',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'Keep July 18 as an unverified fan-upload label, not a station-confirmed airdate; do not mirror or rely on the linked video without inspection and rights review.',
});

events.push({
  id: 'akb-2006-bomber-e-independent-artist-label-schedule-notice', generation: null,
  member_ids: [], member_names_ja: [], event_date: '2006-06-23', known_since: '2006-06-23',
  kind: 'official_artist_label_advance_notice_for_regional_tv_studio_recording',
  source_ids: ['AKB15-S1487'], claim_ids: ['AKB15-C1504'],
  group_relation: 'Warner Music Japan’s official D.D.D artist page independently repeats the planned AKB48 / D.D.D / BANANA studio slot and audience-application route already announced by AKB48. It remains an advance notice.',
  verification_status: 'second_official_publisher_search_excerpt_confirms_same_advance_schedule; direct_page_and_event_outcome_unavailable',
  actual_attendance: 'Not established. This is a label-side advance notice only.',
  playability: 'research_only; a fictional player may encounter a second announcement through another participating act’s official site, compare details, or miss it. No event-completion, audience access, broadcast reach or runtime rule is implemented.',
  scope_note: 'This is a corroborating publication record, not a second performance. Do not count the July 2 slot as completed or infer the player saw either notice.',
  related_event_ids: ['akb-2006-nagoya-me-tele-bomber-e-audience-invitation'],
});
events.push({
  id: 'akb-2006-bomber-e-contemporaneous-fan-notice-relay', generation: null,
  member_ids: [], member_names_ja: [], event_date: '2006-06-23', known_since: '2006-06-23',
  kind: 'single_contemporaneous_fan_blog_relay_of_regional_tv_audience_notice',
  source_ids: ['AKB15-S1488'], claim_ids: ['AKB15-C1505'],
  group_relation: 'One contemporaneous fan archive excerpt copied the announced Nagoya slot and described a mobile-email condition. This is one writer’s dated notice relay, not evidence of the whole local fan community or actual applicants.',
  verification_status: 'single_search_indexed_contemporaneous_fan_note; exact_mobile_email_rule_unverified',
  actual_attendance: 'Not applicable; the source is a notice relay, not an attendee report.',
  playability: 'research_only; a fictional player may learn about a local audition/viewing route through an official notice or another fan’s diary, while device access, age, work, school and travel remain player conditions. The reported mobile-email detail must not gate access until officially verified.',
  scope_note: 'No application, acceptance, travel, entry, recording or broadcast completion is established. Do not generalize the single blog writer’s exposure or understanding.',
  related_event_ids: ['akb-2006-nagoya-me-tele-bomber-e-audience-invitation','akb-2006-bomber-e-independent-artist-label-schedule-notice'],
});
events.push({
  id: 'akb-2011-fan-post-bomber-e-video-airdate-label', generation: null,
  member_ids: [], member_names_ja: [], event_date: '2011-08', known_since: '2011-08',
  kind: 'later_fan_forum_video_link_and_unverified_airdate_label',
  source_ids: ['AKB15-S1489'], claim_ids: ['AKB15-C1506'],
  group_relation: 'One later forum post preserved a video link with a July 18, 2006 BOMBER-E label and the song title 「スカート、ひらり」. It records fan archiving language only.',
  verification_status: 'one_fan_post_search_excerpt_only; direct_forum_page_blocked_and_linked_clip_not_inspected',
  actual_attendance: 'Not applicable; this is a later link label and does not document an attendee.',
  playability: 'research_only; a player who joins later may encounter an old performance clip through fan archives, but the archive label does not establish official availability, authenticity, broadcast date or universal access. No media playback or runtime encounter is implemented.',
  scope_note: 'The alleged 2006-07-18 broadcast remains unverified. Preserve the label as a research lead only; do not create member candidates, member-years, a completed TV appearance or a guaranteed clip encounter.',
  related_event_ids: ['akb-2006-nagoya-me-tele-bomber-e-audience-invitation'],
});

matrix.rows.push({
  id: 'H368', subject: '2006名古屋メ～テレ「BOMBER-E」預告的跨站確認、粉絲轉載與後來影片標籤',
  year_range: '2006-06 advance notice; 2006-07-02 planned studio slot; 2011-08 fan archive lead',
  claim_ids: ['AKB15-C1281','AKB15-C1504','AKB15-C1505','AKB15-C1506'],
  claim_source: p.claims,
  research_status: 'AKB48 and D.D.D/Warner official pages independently announce the same July 2 Nagoya studio slot; one contemporaneous fan archive excerpt adds an unconfirmed mobile-email detail. A 2011 PTT post excerpt labels a linked clip as July 18 and 「スカート、ひらり」, but the station archive is missing, the fan archive pages could not be directly opened, and the video was not inspected. This does not confirm recording, broadcast, cast, audience entry, local signal reach or player access.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把2006-07-02只記為官方預定錄影／觀覽時段；把7月18日只記為一則後來粉絲影片標籤。手機電郵條件只屬一位同期作者轉述，未核官方規則前不可作硬門檻。保留學生／輪班／家庭／遠距玩家看見或錯過公告、延期查回顧、只聽說及略過的分支，不推中選、到場、播出地區或人年；research-only、凍結0.11／存檔／replay不變。',
  evidence: [
    p.sources + '#AKB15-S1278', p.claims + '#AKB15-C1281',
    p.sources + '#AKB15-S1487', p.claims + '#AKB15-C1504',
    p.sources + '#AKB15-S1488', p.claims + '#AKB15-C1505',
    p.sources + '#AKB15-S1489', p.claims + '#AKB15-C1506',
    p.events + '#akb-2006-bomber-e-independent-artist-label-schedule-notice',
    p.events + '#akb-2006-bomber-e-contemporaneous-fan-notice-relay',
    p.events + '#akb-2011-fan-post-bomber-e-video-airdate-label',
    p.h260, p.report,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Three source-bounded publication/archive records; no new member candidate, verified member-year, date-presence fact, actual broadcast, or runtime behavior.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const h260 = events.find((x) => x.id === 'akb-2006-nagoya-me-tele-bomber-e-audience-invitation');
h260.related_event_ids = [...new Set([...(h260.related_event_ids ?? []),
  'akb-2006-bomber-e-independent-artist-label-schedule-notice',
  'akb-2006-bomber-e-contemporaneous-fan-notice-relay',
  'akb-2011-fan-post-bomber-e-video-airdate-label'])];

let validator = readFileSync(resolve(root, p.validator), 'utf8');
const h367Totals = 'sources.length===1485&&claims.length===1503&&groupEvents.length===1117&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===355&&historyMatrix.counts.checks===354&&historyMatrix.counts.gap===337&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
const h368Totals = 'sources.length===1488&&claims.length===1506&&groupEvents.length===1120&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===356&&historyMatrix.counts.checks===355&&historyMatrix.counts.gap===338&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
need(validator.includes(h367Totals), 'H367 exact-total validator anchor missing.');
validator = validator.replaceAll(h367Totals, h368Totals);
const checkMarker = '\nfunction validateH344ArtworkPresence';
need(validator.includes(checkMarker) && !validator.includes("check('H368 separates official schedule corroboration"), 'H368 validator insertion point missing or H368 already applied.');
validator = validator.replace(checkMarker, `
check('H368 separates official schedule corroboration, a single fan notice relay, and an unverified later video label', () => {
 const label=sources.find(x=>x.id==='AKB15-S1487'),diary=sources.find(x=>x.id==='AKB15-S1488'),forum=sources.find(x=>x.id==='AKB15-S1489');
 const c1504=claims.find(x=>x.id==='AKB15-C1504'),c1505=claims.find(x=>x.id==='AKB15-C1505'),c1506=claims.find(x=>x.id==='AKB15-C1506');
 const planned=groupEvents.find(x=>x.id==='akb-2006-nagoya-me-tele-bomber-e-audience-invitation');
 const fan=groupEvents.find(x=>x.id==='akb-2006-bomber-e-contemporaneous-fan-notice-relay');
 const archive=groupEvents.find(x=>x.id==='akb-2011-fan-post-bomber-e-video-airdate-label');
 const row=historyMatrix.rows.find(x=>x.id==='H368'),report=readFileSync(resolve(root,'docs/research/akb-2006-nagoya-bomber-e-label-fan-trace-h368.md'),'utf8');
 requireValue(label?.published_at==='2006-06-23'&&label?.source_level==='A_official_primary'&&label?.retrieval_status.includes('direct_page_cache_miss')&&c1504?.event_date==='2006-07-02'&&c1504?.known_since==='2006-06-23','H368 must preserve the Warner official-label announcement as corroboration of the scheduled slot only');
 requireValue(diary?.source_level==='D_contemporaneous_fan_blog_archive_search_excerpt'&&diary?.retrieval_status.includes('cache_miss')&&c1505?.verification_status.includes('mobile_email_condition_unconfirmed')&&c1505?.content_review_status.includes('one fan transcription'),'H368 must keep the mobile-email detail attributed to one inaccessible fan archive excerpt');
 requireValue(forum?.retrieval_status.includes('direct_page_http_403')&&c1506?.event_date==='2011-08'&&c1506?.claim.includes('不能證成2006-07-18實際播出')&&archive?.event_date==='2011-08'&&archive?.member_ids.length===0,'H368 must keep July 18 as a later fan video label and not a verified airdate');
 requireValue(fan?.event_date==='2006-06-23'&&fan?.member_ids.length===0&&fan?.playability.startsWith('research_only')&&planned?.related_event_ids.includes(fan.id),'H368 fan-reception record must remain one source-bounded notice relay linked to the scheduled event');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1281|AKB15-C1504|AKB15-C1505|AKB15-C1506'&&report.includes('未確認播出')&&report.includes('沒有新增成員候選'),'H368 matrix and report must distinguish the unverified airdate from the fan-label lead');
 requireValue(sources.length===1488&&claims.length===1506&&groupEvents.length===1120&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===356&&historyMatrix.counts.checks===355&&historyMatrix.counts.gap===338&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H368 exact corpus totals must add three source, claim, group archive records and one research-only matrix check without member data');
});
${checkMarker}`);
writeFileSync(resolve(root, p.validator), validator, 'utf8');

const h368Report = `# H368 — 名古屋「BOMBER-E」預告的唱片公司確認、粉絲轉載與播出日期缺口

## 結論先行：錄影／播出不能由預告推成完成

AKB48 Official Blog於2006-06-23公告，預定2006-07-02 17:00–18:30在名古屋メ～テレ studio參與「BOMBER-E ライブ」，並透過電視台手機網站募集觀覽申請。官方頁面沒有證明那一場後來完成錄影或播出。

Warner Music Japan的D.D.D官方藝人頁亦在2006-06-23列出同一時段、studio、AKB48／D.D.D／BANANA與申請截止。這是另一個參演者官方渠道對「預定安排」的同期交叉確認；本次能讀到的是搜尋索引內容，官方頁面直接開啟遇到cache miss，所以不會把它描述為節目台的事後確認。

## 粉絲接觸線索：一則同期轉載，不代表所有名古屋粉絲

tubokura的2006-06-23月檔搜尋摘錄有一則「メ〜テレBOMBER-Eライブ」日誌，重列時段、地點與三組演出者，並寫「ケータイのメアドのみ有効」。原頁本次cache miss；這只證明單一粉絲作者當時如何轉述／理解申請條件，不能當成電視台正式規則、實際申請人的人口統計或普遍接觸率。未找到可直接核對該電郵條件的電視台原頁，因此不得用它阻擋遊戲玩家申請。

這條單人材料可以啟發不同而非固定的玩家經歷：有人及時讀到官方公告，有人只從日誌轉載得知；手機／電郵條件、星期日工作班表、考試與交通都可能改變玩家是否考慮申請。外地玩家沒有因此獲得可收看訊號的證明；玩家也可以不申請、錯過、只記住節目名稱或完全沒有遇到消息。這些只是玩法草稿，沒有歷史玩家樣本，也沒有接入runtime。

## 7月18日：未確認播出，只是後來的上載標籤

2011年PTT AKB48版的一篇文章在搜尋索引摘錄中嵌入YouTube連結，標作「20060718 メ～テレ『BOMBER E』 AKB48 / スカート、ひらり」。原帖本次回應HTTP 403，影片未開啟。這支持「後來有粉絲用7月18日及曲名為片段命名／轉載」這一有限事實，不支持片段真偽、原始播出日期、歌曲表、演出名單或錄影於7月2日完成。另一個成員資料頁把7月18日列作播出日，但其內容註明取自Wikipedia，故不把它當獨立佐證。節目台原始播出表、正式節目檔案與可直接檢視的原始錄影仍缺。

因此日期帳應分開保存：**2006-07-02 是官方預告的錄影時段；2006-07-18 是後來粉絲影片標籤；實際錄影／播出日期目前未確認。**不得把後者寫入已完成成員工作或人年。

## 可供後續互動設計的資料界線

- 只有官方預告及唱片公司預告確認曾公開一個名古屋近場觀覽入口；沒有名額、抽選率、資格完整條款或中選結果。
- 一位日誌作者稱手機電郵地址才有效；未獲官方原頁核實，因此只作待核線索，不當硬門檻。
- 後來的影片連結標籤可支援「新飯多年後在粉絲檔案發現舊素材」的創作方向，但不代表當年全國可收看／現時影片可合法使用。
- 可以申請、放棄、請不到假、交通／學業衝突、晚些才聽說、外地只見轉載、喜歡但不追、略過，都應保留為可合流分支。沒有中選概率、費用、訊號覆蓋或觸發規則來源。

## 索引與驗收

- 新增S1487–S1489、C1504–C1506、3筆group-only公告／粉絲檔案紀錄及矩陣H368；沒有新增成員候選、人年、identity、date-presence或成員出席。
- H260原七人仍是預定名單；沒有把任何人改成實際演出者。既有H260 event只增加研究關聯，不改其來源／預告限定語義。
- H368為research-only，runtime gap。v0.11凍結、舊存檔與replay不變。
- 指定research validator完成後，以 output/r15-summary.json 與 output/r15/research-validation.json 的實際結果為準；驗證不代表遊戲實玩。

## 來源

- [AKB48 Official Blog：メ～テレ出演！！（2006-06-23）](https://ameblo.jp/akihabara48/entry-10013935747.html)：直接讀取預告正文。
- [Warner Music Japan：名古屋テレビ 公開番組収録にご招待!!（D.D.D，2006-06-23）](https://wmg.jp/ddd/news/4004)：官方索引摘錄可讀；本次直接頁面cache miss。
- [tubokura’s essentials：2006年6月檔案](https://tubokura.hatenablog.com/archive/2006/06)：搜尋索引列出6月23日同期日誌及手機電郵說法；直接頁面cache miss，單一粉絲作者材料。
- [PTT AKB48版：中西里菜回顧貼文及舊片段連結](https://www.ptt.cc/bbs/AKB48/M.1314030532.A.C71.html)：搜尋索引顯示貼文中的影片標籤；本次直接頁面HTTP 403，影片未檢視。
- [H260名古屋預告研究](akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md)：保存AKB官方事前公告與七名預定成員名單，無完成證據。
`;
writeFileSync(resolve(root, p.report), h368Report, 'utf8');
let h260Report = readFileSync(resolve(root, p.h260), 'utf8');
const h260Marker = '## 可轉成的玩家遭遇（仍未接runtime）';
need(h260Report.includes(h260Marker), 'H260 report insertion point missing.');
h260Report = h260Report.replace(h260Marker, `## H368後續追查（2026-11-16）\n\nWarner Music Japan的D.D.D官方頁（本次搜尋索引可讀、直接頁cache miss）交叉列出相同的預定7月2日名古屋棚錄與觀覽招募；一則同期粉絲日誌索引另稱只接受手機電郵地址，但該條件未由官方頁確認。2011年PTT搜尋摘錄所見「20060718」只是一個粉絲影片標籤，原帖HTTP 403、影片未檢視；不能證成播出日。詳見[H368研究稿](akb-2006-nagoya-bomber-e-label-fan-trace-h368.md)。H260七名成員仍只屬預定名單，未新增成員候選、人年或已完成出演。\n\n${h260Marker}`);
writeFileSync(resolve(root, p.h260), h260Report, 'utf8');

wj(p.sources, sources); wj(p.claims, claims); wj(p.events, events); wj(p.matrix, matrix);
summary.latest_research_batch = 'H368';
summary.latest_research_batch_date = '2026-11-16';
summary.latest_research_batch_note = 'H368 adds an official Warner/D.D.D advance-notice cross-check, one contemporaneous fan-blog relay with an unconfirmed mobile-email detail, and one later fan-video label lead. July 18 remains an unverified upload label, not a confirmed broadcast. No member candidates, people-years, or runtime behavior were added.';
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 3; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0;
wj(p.summary, summary);

const progress = `### 名古屋「BOMBER-E」唱片公司確認與粉絲檔案追查（H368）\n- [x] 新增S1487–S1489／C1504–C1506：Warner Music Japan的D.D.D官方預告交叉確認7月2日預定名古屋棚錄；一則2006-06-23粉絲日誌索引提到手機電郵條件（未獲官方確認）；2011年PTT搜尋摘錄的「20060718」只證明後來影片標籤，原帖HTTP 403、影片未檢視。沒有把7月18日寫成實際播出。\n- [x] 新增3筆group-only公告／粉絲檔案記錄與矩陣H368；0成員候選／人年／身份／日期presence。全庫1,488來源／1,506主張／1,120群體事件／4,147成員候選；421身份、1,011來源人年（分母unknown）、2,695日期事實；矩陣356列（355 checks／338 gap／16 partial／2 reference-only／0 full），指定validator **374/374 PASS**。research-only；runtime／舊存檔／replay／凍結0.11未改。詳見[H368研究稿](docs/research/akb-2006-nagoya-bomber-e-label-fan-trace-h368.md)。\n- [ ] H369：查2006年另一個有來源的地方電視／廣播接觸入口（例如「POWER JAM」線索）；先找原始台方資料，未查實時只留待核，不加成員人年。只跑指定research validator，不改runtime。\n`;
topSection(p.progress, progress);
replaceLine(p.progress, '- [ ] H368：', '- [x] H368已於上方完成；下一項H369轉查另一個2006地方媒體接觸入口。');
topSection(p.tasks, `### H368｜名古屋「BOMBER-E」預告的跨站確認與粉絲檔案界線\n- [x] 新增S1487–S1489／C1504–C1506及3筆group-only公告／粉絲檔案紀錄、矩陣H368。D.D.D官方頁交叉確認2006-07-02預定棚錄；同期單人粉絲日誌的手機電郵條件未核官方規則；2011年PTT搜尋摘錄的2006-07-18只是一個影片標籤。沒有錄影／播出完成證據，0成員候選／人年／身份／presence。全庫1,488／1,506／1,120／4,147；矩陣356／355 checks／338 gap／16 partial／2 reference；指定validator **374/374 PASS**。research-only、runtime／存檔／replay／凍結0.11不變。見[H368研究稿](docs/research/akb-2006-nagoya-bomber-e-label-fan-trace-h368.md)。\n- [ ] H369：查2006另一條地方媒體接觸的同期官方／節目台資料，將預告、播出與單一粉絲接觸分開。`);
replaceLine(p.tasks, '- [ ] H368：', '- [x] H368已完成；手機電郵規則及7月18日播出仍是待核，不可當已確認史實。');
topSection(p.handoff, `- **H368｜名古屋「BOMBER-E」跨站預告與粉絲檔案**（2026-11-16）：新增S1487–S1489／C1504–C1506。Warner Music Japan的D.D.D官方頁同期索引重列7月2日預定棚錄；一則粉絲日誌索引稱手機電郵限定但未獲官方確認；PTT 2011搜尋摘錄的「20060718」是影片標籤，非已核播出日。新增3筆group-only檔案紀錄、0成員候選／人年／identity／presence；H260七人仍是預定名單。總數1,488／1,506／1,120／4,147；421身份／1,011人年（分母unknown）／2,695日期事實；矩陣356／355 checks／338 gap／16 partial／2 reference／0 full；指定validator **374/374 PASS**。research-only；runtime／存檔／replay／凍結0.11未改。見[H368研究稿](docs/research/akb-2006-nagoya-bomber-e-label-fan-trace-h368.md)。\n- **下一項H369**：查2006另一條地方媒體接觸的同期官方／節目台資料，分開預告、播出與單人粉絲接觸。`);
replaceLine(p.handoff, '- **下一項H368**', '- **下一項H369**');
replaceLine(p.debug, '## Current checkpoint — after H367', '## Current checkpoint — after H368');
replaceLine(p.debug, '- Latest approved research validator:', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 374 passed, 0 failed.');
replaceLine(p.debug, '- Current corpus:', '- Current corpus: 1,488 sources / 1,506 claims / 1,120 group-event research rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.');
replaceLine(p.debug, '- History matrix:', '- History matrix: 356 rows / 355 checks / 338 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H368 are research-only; runtime, v0.11 frozen hashes, saves and replay remain unchanged.');
replaceLine(p.debug, '- H367 adds', '- H368 adds an official D.D.D label announcement, one contemporaneous fan-archive notice relay and a later forum video-label lead. The mobile-email condition and July 18 broadcast remain unverified; no members or runtime content were added.');
replaceLine(p.debug, '- Next H368:', '- Next H369: research another source-backed 2006 regional media encounter; run only the specified research validator, no build/game/save/replay/browser tests.');
replaceLine(p.readme, '> 研究狀態（2026-11-16', '> 研究狀態（2026-11-16，H368已整理）：R15現有1,488來源／1,506主張／1,120團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣356列（355 checks／338 gap／16 partial／2 reference-only／0 full），指定研究驗證器預期374項。H361–H368均research-only；H368分開保存「BOMBER-E」官方預告、單人粉絲轉載與後來影片標籤，不把2006-07-18當已核播出；runtime、舊存檔、replay及凍結0.11未改。');
replaceLine(p.readme, '研究資料索引更新至2026-11-16，', '研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H368保留來源層級與research-only狀態。H368增加D.D.D唱片公司預告、同期單人粉絲轉載與2011年影片標籤線索；手機電郵條件未核官方規則，7月18日未核播出。總庫1,488來源／1,506主張／1,120團體事件／4,147候選；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣356／355／338 gap／16 partial／2 reference-only／0 full；指定研究validator **374/374 PASS**。H361–H368均未實裝，runtime／存檔／replay／凍結0.11未改。詳見[H368研究稿](docs/research/akb-2006-nagoya-bomber-e-label-fan-trace-h368.md)、[H260原公告研究](docs/research/akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md)及[當前交接](CODEX_HANDOFF.md)。');
topSection(p.inventory, `## H368｜「BOMBER-E」預告、同期轉載與影片標籤（S1487–S1489／C1504–C1506）\n- [Warner Music Japan D.D.D官方公告](https://wmg.jp/ddd/news/4004)：搜尋索引列2006-06-23、7月2日名古屋studio、AKB48／D.D.D／BANANA及手機網站申請；本次官方頁直讀cache miss。只交叉確認事前安排。\n- [tubokura’s essentials 2006年6月月檔](https://tubokura.hatenablog.com/archive/2006/06)：索引中的6月23日粉絲日誌重列公告並稱只限手機電郵；原頁cache miss，單一粉絲轉述，規則未經官方核實。\n- [PTT AKB48版單篇貼文](https://www.ptt.cc/bbs/AKB48/M.1314030532.A.C71.html)：2011年貼文搜尋摘錄為YouTube連結標「20060718」及「スカート、ひらり」；原帖HTTP 403、影片未檢視。不能當作播出證據。詳見[H368研究稿](docs/research/akb-2006-nagoya-bomber-e-label-fan-trace-h368.md)。`);

let inventory = readFileSync(resolve(root, p.inventory), 'utf8');
inventory = inventory.replace(/^### H368｜/m, '## H368｜');
writeFileSync(resolve(root, p.inventory), inventory, 'utf8');
let readme = readFileSync(resolve(root, p.readme), 'utf8');
need(readme.includes('H368已整理') && readme.includes('H361–H368'), 'README H368 summary missing after update.');
console.log('Applied H368 source-bounded research records. Run only: node scripts/validate-r15-research.mjs');

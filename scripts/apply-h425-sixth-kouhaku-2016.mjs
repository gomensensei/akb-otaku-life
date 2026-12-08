import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const p = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  staged: chronology + 'staged-members.json', roster: chronology + 'member-roster-register.json', coverage: chronology + 'member-year-coverage.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2016-sixth-kouhaku-one-night-and-delayed-access-h425.md',
  inventory: 'SOURCE_INVENTORY.md', readme: 'README.md', progress: 'PROGRESS.md', reportIndex: 'RESEARCH_REPORT.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', tasks: 'TASKS.md',
};
const backup = 'output/r15/backups/H425-2026-11-17-preapply';
const sourceIds = Array.from({ length: 7 }, (_, i) => `AKB15-S${1704 + i}`);
const claimIds = Array.from({ length: 6 }, (_, i) => `AKB15-C${1733 + i}`);
const eventIds = [
  'akb-2016-sixth-kouhaku-one-night-ticket-window',
  'akb-2016-sixth-kouhaku-completed-show',
  'akb-2016-sixth-kouhaku-live-viewing-route',
  'akb-2016-sixth-kouhaku-showroom-backstage-route',
  'akb-2017-sixth-kouhaku-bs-skyperfectv-scheduled-broadcast',
  'akb-2017-sixth-kouhaku-official-dvd-bluray-release',
];
const topicGroup = 'akb_2016_sixth_kouhaku_shared_performance';
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const put = (f, s) => writeFileSync(resolve(root, f), s, 'utf8');
const putJson = (f, x) => put(f, JSON.stringify(x, null, 2) + '\n');
const requireValue = (ok, reason) => { if (!ok) throw new Error(reason); };
const replaceOnce = (s, a, b, reason) => { requireValue(s.includes(a), reason); return s.replace(a, b); };
const unique = (arr, ...items) => [...new Set([...arr, ...items])];
const preserveEol = (f, value) => { const eol = read(f).includes('\r\n') ? '\r\n' : '\n'; put(f, value.replace(/\r?\n/g, eol)); };

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.members);
const staged = json(p.staged), roster = json(p.roster), summary = json(p.summary), matrix = json(p.matrix);
requireValue(sources.length === 1701 && claims.length === 1732 && events.length === 1280 && memberEvents.length === 4446
  && summary.latest_research_batch === 'H424' && summary.latest_batch_runtime_changed === false
  && matrix.counts.rows === 412 && matrix.counts.checks === 411 && matrix.counts.gap === 394,
  'Expected the repaired and validated H424 corpus; refusing to apply H425 to a changed baseline.');
requireValue(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, p.report))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && !matrix.rows.some((x) => x.id === 'H425'),
  'H425 IDs, report or backup already exist; refusing duplicate import.');

const names = ['柏木由紀','小嶋陽菜','指原莉乃','中野郁海','島崎遥香','加藤玲奈','久保怜音','小栗有以','横山由依'];
const stagedByName = new Map(staged.map((x) => [x.name_ja, x]));
const people = names.map((name) => stagedByName.get(name));
requireValue(people.every((x) => x?.id?.startsWith('akb-person:') && x.cohort), 'Expected nine already-resolved AKB member identities; no identity will be created by name alone.');

const sourceRows = [
  { id: sourceIds[0], title: 'AKB48官方：「第6回 AKB48紅白対抗歌合戦」開催與會員先行抽選', url: 'https://www.akb48.co.jp/news/detailpage/9238901', published_at: '2016-11-29', publication_date_status: 'Official page displays 2016-11-29.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_event_notice_and_ticket_rules', source_level: 'A_official_event_and_ticket_notice', observed_via: 'Direct official event notice identifies the 2016-12-15 Tokyo Dome City Hall show as one performance only; lists ¥5,800 seat types, member presale dates, lottery/cancellation-wait route, ID checks and no transfer/resale. This is the presale path, not evidence that it was the only ticket route.', content_sensitivity: 'public_event_and_ticketing_rules', rights_status: 'Metadata and paraphrase only; no images or full notice copied.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'AKB48官方：第6回紅白對抗歌合戰全國ライブ・ビューイング公告', url: 'https://www.akb48.co.jp/news/detailpage/9367610', published_at: '2016-12-05', publication_date_status: 'Official page displays 2016-12-05.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_live_viewing_announcement_and_sales_rules', source_level: 'A_official_live_viewing_notice', observed_via: 'Official notice schedules a 2016-12-15 18:45 relay at 60-plus cinemas from Hokkaido to Okinawa, lists ¥2,800 presale and ¥3,100 day ticket, first-come caps, sale window and prefecture-specific minor curfew rules. It does not supply the full venue list in the page body or prove any player could reach one.', content_sensitivity: 'public_live_viewing_access_and_age_rules', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[1]] },
  { id: sourceIds[2], title: 'AKB48官方：第6回AKB48紅白對抗歌合戰出演名單PDF', url: 'https://www.akb48.co.jp/akb48_kouhaku_6th/member.pdf', published_at: null, publication_date_status: 'Official event roster PDF; the page does not display a publication date.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_event_roster_pdf', source_level: 'A_official_event_roster', observed_via: 'Official roster lists Red/White captains and domestic-group participants. Used to distinguish announced lineup from the smaller set of individually described moments in same-day reporting; not interpreted as proof that every listed member had a separate highlight.', content_sensitivity: 'public_group_roster', rights_status: 'Names and roles only; no PDF image reproduced.', claims: [claimIds[2]] },
  { id: sourceIds[3], title: 'ORICON同期報道：第6回AKB48紅白對抗歌合戰結果與表演片段', url: 'https://www.oricon.co.jp/news/2083076/full/', published_at: '2016-12-15T22:56:00+09:00', publication_date_status: 'Page displays 2016-12-15 22:56.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_night_completed_event_report', source_level: 'B_contemporaneous_entertainment_news_report', observed_via: 'Same-night report confirms the show took place, reports 140 participants across five domestic groups and Red team victory after four years, and describes several named performances including captain pair, power-riser song, Christmas medley, judge 小嶋陽菜 singing and finale. Reported scenes are paraphrased; the cast count is attributed to ORICON.', content_sensitivity: 'public_group_performance_and_member_work', rights_status: 'Metadata and paraphrase only; no images, lyrics or full article copied.', claims: [claimIds[2]] },
  { id: sourceIds[4], title: 'AKB48官方唱片目錄：第6回AKB48紅白對抗歌合戰Blu-ray', url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=325&po=2', published_at: '2017-03-01', publication_date_status: 'Official catalogue displays release date 2017-03-01.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_discography_release_detail', source_level: 'A_official_discography_and_product_catalogue', observed_via: 'Official catalogue confirms 2017-03-01 release, red win 6–5, performances, first-press serial video and three random enclosed photos. Catalogue does not establish a player bought, saw or can currently access the item.', content_sensitivity: 'public_archival_video_product_metadata', rights_status: 'Metadata and paraphrase only; no jacket art, footage or lyrics copied.', claims: [claimIds[3]] },
  { id: sourceIds[5], title: 'スカパーJSAT新聞稿：第6回紅白對抗歌合戰翌年獨占完全放送公告', url: 'https://storage.googleapis.com/studio-design-asset-files/projects/7kadAYozW3/s-1x1_e6e39474-2fee-4bff-b9bf-e2fa30e0949f.pdf', published_at: '2016-12-15', publication_date_status: 'Press release displays 2016-12-15.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_provider_press_release_scheduled_broadcast', source_level: 'A_provider_press_release_for_future_broadcast_schedule', observed_via: 'Provider announced an exclusive complete broadcast for 2017-01-14 13:00 on BSスカパー!, viewable with a subscribed channel/package, but excluded from the two-week trial. This verifies a scheduled delayed route, not its as-run completion or every household’s reception.', content_sensitivity: 'public_broadcast_schedule_and_subscription_terms', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[4]] },
  { id: sourceIds[6], title: 'SHOWROOM官方新聞稿索引：第6回紅白對抗歌合戰後台直播及觀看數', url: 'https://showroom.co.jp/news/2016/1215/', published_at: '2016-12-15', publication_date_status: 'Official search result displays page title and date; direct page retrieval returned cache miss.', retrieved_at: '2026-11-17', retrieval_status: 'official_provider_search_excerpt_only_direct_page_cache_miss', source_level: 'A_provider_search_index_excerpt_pending_direct_page_verification', observed_via: 'Official provider search-result excerpt says a backstage live stream was conducted and reports more than 125,000 views. The body was not directly retrieved; metric definition and unique viewers are unknown. Retained as a lead, not a confirmed audience count or required game path.', content_sensitivity: 'public_platform_stream_metadata_lead', rights_status: 'Title/metadata paraphrase only; no page body copied.', claims: [claimIds[5]] },
];
const claimRows = [
  { id: claimIds[0], claim: 'AKB48官方於2016-11-29公布第6回活動定於12月15日在TOKYO DOME CITY HALL舉行，而且是一年一度、只演一場的特別公演；會員先行（AKB48 Mobile、二本柱の会及SKE/NMB/HKT/NGT Mobile）於11月30日至12月2日受理，採抽選並設取消候補。指定席／Family席各¥5,800，當日身份核對與禁止轉讓規則另列。這是已查到的先行路線，不等於唯一售票路徑。', source_ids: [sourceIds[0]], event_date: '2016-11-29/2016-12-15', known_since: '2016-11-29', date_precision: 'dated official event notice and advance ticket window', verification_status: 'direct_official_notice; presale_route_verified; full_later_ticket_inventory_not_established', scope: 'One-night structure creates a missed-show risk; never infer membership, application, lottery outcome, legal eligibility or player attendance.', valid_from: null, valid_to: null },
  { id: claimIds[1], claim: 'AKB48官方於2016-12-05公布12月15日18:45全國ライブ・ビューイング，稱由北海道至沖繩超過60間戲院中繼。預售¥2,800、先到先得、12月6日至14日發售；戲院當日票¥3,100且只在有餘位時出售。群馬／大阪與岐阜／三重／高知的未成年人夜場規定不同。公告未證明每個居住地都有影院、角色能趕及下班或成功買票。', source_ids: [sourceIds[1]], event_date: '2016-12-05/2016-12-15', known_since: '2016-12-05', date_precision: 'official dated announcement and ticket window', verification_status: 'direct_official_live_viewing_notice; cinema_list_and_local_player_reach_not_reconstructed', scope: 'Model the cinema as a separate access route with price, time, stock, geography, age and work-shift constraints; allow no-show/skip.', valid_from: null, valid_to: null },
  { id: claimIds[2], claim: '官方出演表列紅白兩組與跨五個日本國內團體的參演名單；ORICON同夜報道稱140人參賽，柏木由紀與宮脇咲良以隊長先行、若干公開表演片段，以及紅組隔四年再勝。報道具名小嶋陽菜審查員演唱、指原莉乃領紅組作最後表演、中野郁海參與「Gonna Jump」、島崎遥香等演出聖誕組曲；這些是可核的共同舞台工作片段，不把全部140人虛構成個人名場面。', source_ids: [sourceIds[2], sourceIds[3], sourceIds[4]], event_date: '2016-12-15', known_since: '2016-12-15', date_precision: 'official roster plus same-night report and official retrospective catalogue', verification_status: 'roster_official; 140_and_named_as_run_scenes_reported_by_ORICON; red_6_to_5_crosschecked_official_catalogue', scope: 'The year-end in-house AKB紅白 is distinct from NHK紅白; the same-night NHK interim 48 reveal is a separate linked contest and not this score.', valid_from: null, valid_to: null },
  { id: claimIds[3], claim: 'AKB48官方唱片目錄確認第6回DVD／Blu-ray於2017-03-01發售，收錄本場與特別影像序號，首回版有隨機封入生写真；官方產品頁記錄紅組以6比5獲勝。現時可購性、個別玩家購買及播放情況未知。', source_ids: [sourceIds[4]], event_date: '2017-03-01', known_since: '2017-03-01', date_precision: 'official product release date', verification_status: 'direct_official_discography_catalogue', scope: 'Later media can be a delayed discovery/re-entry path, not a guaranteed possession or investment.', valid_from: null, valid_to: null },
  { id: claimIds[4], claim: 'スカパーJSAT於2016-12-15公布計劃在2017-01-14 13:00由BSスカパー！獨占完整重播；須有指定頻道／組合訂閱，且不適用「兩週お試し体験」。原文加有節目表可能變更提示；本來源核實的是排程公告，不是as-run或每位角色的訊號可達性。', source_ids: [sourceIds[5]], event_date: '2016-12-15/2017-01-14', known_since: '2016-12-15', date_precision: 'dated provider announcement for a future broadcast', verification_status: 'provider_schedule_verified_as_announced; as_run_and_household_reception_unknown', scope: 'Delayed home viewing competes with subscription cost, broadcast timing, household TV access and rest; do not mark the broadcast as completed from the schedule alone.', valid_from: null, valid_to: null },
  { id: claimIds[5], claim: 'SHOWROOM官方搜尋結果標題／摘錄稱2016-12-15曾進行本場後台直播，並稱觀看數超過125,000；該頁正文本輪無法直接取得，故保留為供應商自報線索。觀看數不可換算為獨立觀眾、成員接觸或玩家觀看。', source_ids: [sourceIds[6]], event_date: '2016-12-15', known_since: '2016-12-15', date_precision: 'provider search-result excerpt date; full source body unavailable', verification_status: 'official_provider_excerpt_only; direct_page_cache_miss; metric_definition_unknown', scope: 'Use only as an optional reported digital route pending direct source verification; never treat views as unique people.', valid_from: null, valid_to: null },
];

const lineup = json(p.sources).find((x) => x.id === sourceIds[2]);
const eventRows = [
  { id: eventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-11-29/2016-12-02', known_since: '2016-11-29', kind: 'one_night_group_event_advance_ticket_lottery', title: '一年只有一場：先行抽票在平日早上截止', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]], verification_status: 'Official notice verifies this member-presale window and terms; it does not establish the only ticket route.', actual_attendance: 'This is an advance-application announcement, not proof of player application, winning or attendance.', playability: 'research_only; a Tokyo-area adult with flexible leave and an eligible membership could apply; a distant fan could weigh travel and cost; shift work, caregiving, school or a missed deadline can close this route; refusal, no application and lottery loss remain valid. No runtime implementation.', ticketing: { event_date: '2016-12-15', venue: 'TOKYO DOME CITY HALL', seat_price_jpy: 5800, member_presale_window: ['2016-11-30T10:00+09:00','2016-12-02T10:00+09:00'], member_routes: ['AKB48 Mobile','二本柱の会','SKE48 Mobile','NMB48 Mobile','HKT48 Mobile','NGT48 Mobile'], lottery_not_first_come: true, cancellation_wait_second_lottery: true, transfer_prohibited: true, id_check: true, general_sale_scope: 'not established in this source' }, related_event_ids: [eventIds[1]] },
  { id: eventIds[1], generation: 0, member_ids: people.map((x) => x.id), member_names_ja: names, event_date: '2016-12-15', known_since: '2016-12-15', kind: 'completed_annual_group_red_white_concert', title: '跨團隊的一晚限定紅白對決：熟悉的歌換了搭檔', source_ids: [sourceIds[2], sourceIds[3], sourceIds[4]], claim_ids: [claimIds[2]], verification_status: 'Official lineup PDF and same-night ORICON report support the team rosters and completed event; official discography corroborates the final 6–5 result.', actual_attendance: 'Public event completion and reported participants are documented; no individual player application, ticket, attendance or viewing is inferred.', playability: 'research_only; possible memories include a red/white prediction, seeing a named song performed by an unexpected pairing, or following only one member. The player may hear a recap, miss the one-night show, discover it on replay, or never encounter it. No invented member-to-player conversation.', performance_facts: { venue: 'TOKYO DOME CITY HALL', red_captain: '柏木由紀', white_captain: '宮脇咲良', oricon_reported_participants: 140, participant_scope: 'five domestic groups per ORICON; lineup PDF is source for listed names', red_victory: true, score: '6-5', named_scene_examples: ['柏木由紀／宮脇咲良互唱對方公演曲', '小嶋陽菜以審查員身分演唱「泣きながら微笑んで」', '中野郁海參與「Gonna Jump」', '島崎遥香、加藤玲奈、久保怜音、小栗有以演出聖誕組曲', '横山由依吉他自彈唱「365日の紙飛行機」'], not_an_exhaustive_member_highlight_list: true }, related_event_ids: ['akb-2016-yume-kouhaku-midterm-48-without-ranks', eventIds[2], eventIds[3], eventIds[4], eventIds[5]], scope_note: 'The AKB event stages NHK’s separately governed 夢の紅白選抜 midterm reveal, as H418 records; these competitions and result systems remain separate.' },
  { id: eventIds[2], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-15', known_since: '2016-12-05', kind: 'nationwide_live_viewing_ticketed_route', title: '趕不到東京，附近影院可能接上同一晚直播', source_ids: [sourceIds[1]], claim_ids: [claimIds[1]], verification_status: 'Official dated notice verifies plan, advertised cinema scale, sale window, prices and listed minor curfew differences; venue-by-venue completion and player access are unknown.', actual_attendance: 'Announcement and sales route only; this does not identify any player purchase or attendance.', playability: 'research_only; try the listed cinema route if geography, age rules, release time, work shift, transport and available tickets align; otherwise keep work, watch another route later, or skip. The 60-plus figure does not guarantee a venue near every player.', access: { announced_cinema_count: '60+', advertised_reach: 'Hokkaido through Okinawa', advance_price_jpy: 2800, day_price_jpy: 3100, advance_window: ['2016-12-06T12:00+09:00','2016-12-14T12:00+09:00'], advance_is_first_come_capped: true, day_ticket_only_if_seats_remain: true, minor_restrictions: { Gunma_Osaka: 'under-18 may not enter screenings ending after 22:00, even with guardian', Gifu_Mie_Kochi: 'under-18/high-school students need guardian if ending after 22:00' }, full_venue_list_captured: false } },
  { id: eventIds[3], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-15', known_since: '2016-12-15', kind: 'reported_backstage_live_stream_provider_excerpt', title: '另一個螢幕：後台直播的觀看數被報為12萬5千以上', source_ids: [sourceIds[6]], claim_ids: [claimIds[5]], verification_status: 'Provider search excerpt only; body not retrievable, definition of views not provided.', actual_attendance: 'Provider-reported stream/view count only; unique viewers and player viewing unknown.', playability: 'research_only; keep as an optional phone/later recap route pending direct source check; never use 125,000 as a player count or unique audience. No runtime implementation.', access: { source_page_directly_opened: false, reported_views_lower_bound: 125000, unique_viewers_known: false } },
  { id: eventIds[4], generation: 0, member_ids: [], member_names_ja: [], event_date: '2017-01-14', known_since: '2016-12-15', kind: 'announced_delayed_full_broadcast', title: '翌年午間重播：要有BSスカパー！訂閱才看得到', source_ids: [sourceIds[5]], claim_ids: [claimIds[4]], verification_status: 'Provider press release verifies the planned broadcast and service condition only; as-run status and reception are unknown.', actual_attendance: 'A future broadcast was announced; no completion or individual household reception claimed.', playability: 'research_only; a fan unable to travel may wait, while a fixed daytime shift, shared television, subscription cost or unavailable reception may prevent viewing; later DVD or no viewing remain possible.', broadcast: { scheduled_for: '2017-01-14T13:00+09:00', channel: 'BSスカパー！', requirement: 'channel/package subscription', excluded_trial: 'two-week trial', schedule_change_caveat: true, as_run_confirmed: false } },
  { id: eventIds[5], generation: 0, member_ids: [], member_names_ja: [], event_date: '2017-03-01', known_since: '2017-03-01', kind: 'official_discography_physical_video_release', title: '錯過現場後的實體補看：DVD／Blu-ray正式發售', source_ids: [sourceIds[4]], claim_ids: [claimIds[3]], verification_status: 'Official catalogue confirms release date and contents; current sale status and individual ownership unknown.', actual_attendance: 'Product release only; no player purchase or viewing inferred.', playability: 'research_only; later-career viewing may revive an old interest or leave it as a catalogue item; purchase is optional and never a success condition.', product: { release_date: '2017-03-01', release_confirmed: true, first_press_serial_bonus: true, included_random_photos: 3, current_availability: 'unknown', individual_purchase_or_viewing: 'unknown' } },
];
events.push(...eventRows);
const liveReveal = events.find((x) => x.id === 'akb-2016-yume-kouhaku-midterm-48-without-ranks');
requireValue(liveReveal, 'Expected the H418 NHK midpoint event for a cross-link.');
liveReveal.related_event_ids = unique(liveReveal.related_event_ids ?? [], eventIds[1]);

const rowSources = new Map([
  ['柏木由紀',[sourceIds[2],sourceIds[3],sourceIds[4]]], ['小嶋陽菜',[sourceIds[3],sourceIds[4]]],
  ['指原莉乃',[sourceIds[2],sourceIds[3],sourceIds[4]]], ['中野郁海',[sourceIds[2],sourceIds[3]]],
  ['島崎遥香',[sourceIds[2],sourceIds[3]]], ['加藤玲奈',[sourceIds[2],sourceIds[3]]],
  ['久保怜音',[sourceIds[2],sourceIds[3]]], ['小栗有以',[sourceIds[2],sourceIds[3]]],
  ['横山由依',[sourceIds[2],sourceIds[4]]],
]);
const memberRows = people.map((person) => {
  const ids = rowSources.get(person.name_ja);
  return { id: `akb15-member-h425-sixth-kouhaku-2016-${person.id.replace(':','-')}`, generation: Number.isInteger(person.generation) ? person.generation : null,
    cohort: person.cohort, member_id: person.id, member_name_ja: person.name_ja, event_date: '2016-12-15', announcement_date: '2016-11-29', known_since: '2016-12-15',
    kind: 'one_night_group_red_white_performance_or_public_role', topic_group: topicGroup, related_event_id: eventIds[1], related_event_ids: eventIds,
    source_ids: ids, claim_ids: [claimIds[2]], verification_status: 'One shared group-work topic, limited to a named public role or performance supported by the official roster and/or same-night report/catalogue; no private personality or fan relationship inferred.',
    content_sensitivity: 'public_named_group_performance_or_judge_role', member_year_counted: true,
    member_year_count_reason: 'A dated official roster or completed same-night report/catalogue names this person in a public role/performance on 2016-12-15; supports one 2016 public-work date only, not continuous membership.',
    participation_role: person.name_ja === '小嶋陽菜' ? '審查員及公開演唱；一筆共享活動題材' : person.name_ja === '横山由依' ? '白組副隊長及吉他自彈唱；一筆共享活動題材' : '具名隊長／表演者公開工作；一筆共享活動題材',
    research_target_tier: 'shared_group_work_topic_non_mandatory', playability: 'research_only; may discover through live, cinema, stream, scheduled broadcast, DVD, friend recap, later history or no route; no player encounter implemented',
    date_precision: 'one dated public activity on 2016-12-15; no continuous membership inferred', scope_note: 'These nine are named examples with resolved AKB identities, not a complete member highlight list. ORICON also names sister-group performers; they remain in group-event notes and do not create AKB member identities here.' };
});
memberEvents.push(...memberRows);
for (const person of people) {
  const ids = rowSources.get(person.name_ja);
  person.source_ids = unique(person.source_ids ?? [], ...ids);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2016])].sort((a,b) => a-b);
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((x) => x.activity_presence_at === '2016-12-15' && x.source_ids?.includes(sourceIds[3]))) person.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2016-12-15', interval_type: 'date-specific named role or public performance in the completed sixth AKB48 Red/White contest; no continuous membership inferred',
    source_ids: ids, verification_status: 'Official roster and/or same-night completed event report names this person in a public role/performance; dated presence only',
    scope: 'One event date only; no formal joining/departure date or surrounding continuous interval inferred.',
  });
}
const dateFacts = people.map((person) => ({ member_id: person.id, cohort_label: person.cohort, cohort_path_labels: [person.cohort], fact_type: 'date_specific_public_activity_presence', date_value: '2016-12-15', date_precision: 'day', source_ids: rowSources.get(person.name_ja), status: 'Official roster and/or directly opened same-night report/catalogue names this member in a dated public role/performance; one-date evidence only.', interpretation: 'Supports one 2016 shared-work topic and public activity date; not a formal joining/departure date, continuous service, player attendance or private interaction.' }));
roster.date_evidence.push(...dateFacts);
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += dateFacts.length;

const matrixRow = { id: 'H425', subject: '2016年第6回AKB48紅白對抗歌合戰：一晚現場、影院、數碼後台與延後回看', year_range: '2016-11-29 to 2017-03-01', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Official event/ticket and cinema-relay notices, official roster and discography, a same-night ORICON report, and provider broadcast schedule establish distinct live and delayed routes. SHOWROOM is only an official search excerpt with the direct page unavailable; the BS broadcast is schedule-only evidence. Player access and viewing are unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Separate the annual one-performance event, member presale lottery, nationwide cinema relay, search-excerpt-only backstage stream, scheduled BS rerun and confirmed 2017 DVD/Blu-ray release. Ticket price, membership presale, age-curfew rules, geography, work shift, household reception and delayed discovery may open or close routes; allow no application, lottery loss, skip, missed event, friend recap, later re-entry or no encounter. The reported 140 members are not 140 individual highlights. Keep the NHK 夢の紅白選抜 interim reveal and the in-house AKB contest as linked but distinct systems. No player attendance, purchase or viewing; research-only, no runtime/save/replay change.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id), ...memberRows.map((x) => akb + 'member-events.json#' + x.id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'Nine source-named AKB roles share one group-work topic. Five new date-specific member-years are expected from exact 2016-12-15 activity evidence; four existing years gain one topic. The full denominator remains unknown.' };
matrix.rows.push(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;

const report = `# H425｜第6回AKB48紅白對抗歌合戰：一晚限定、多種補看路線

日期：2026-11-17。狀態：research-only；未接入runtime，未更動存檔／replay或凍結v0.11。

## 查證後的時間線與資料邊界

1. **2016-11-29：只開一晚的活動公布。** 官方把它描述為一年一次、只演一場，安排在12月15日TOKYO DOME CITY HALL。會員先行時段是11月30日10時至12月2日10時；六個48集團會員路線合併抽選，另設取消候補。指定席／Family席各¥5,800；當日有本人核對與禁止轉讓規則。這是已核實的會員先行，不表示只有會員路線或整場票務已完整查明。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/9238901)
2. **2016-12-05：多了一條影院路線。** 官方安排北海道至沖繩60間以上影院直播，12月15日18:45開始。預售¥2,800、先到先得；當日票¥3,100但要有餘位。群馬／大阪及岐阜／三重／高知的未成年人夜場規則不同。公告沒有重建完整戲院名單；「全國」不代表每個玩家附近都有場次。[官方影院公告](https://www.akb48.co.jp/news/detailpage/9367610)
3. **2016-12-15：現場公演確已舉行。** 官方PDF保存出演名單；ORICON同夜報道說五個日本國內團體合共140人，紅組隔四年再勝。官方目錄記錄最終6比5。報道可見的畫面包括柏木由紀與宮脇咲良隊長互唱對方公演曲、小嶋陽菜以審查員身份登台演唱、部分成員把動作歌做成舞台挑戰，以及島崎遥香等人的聖誕組曲。它們是少數有來源的共同工作切片，不代表140人各有獨立名場面。[官方名單PDF](https://www.akb48.co.jp/akb48_kouhaku_6th/member.pdf)；[ORICON同期報道](https://www.oricon.co.jp/news/2083076/full/)；[官方影像目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=325&po=2)
4. **同一晚的NHK中間48人公布是另一場選拔。** H418記錄了在這個舞台公布NHK「夢の紅白選抜」中間名單的串接；NHK選拔的投票、48人中間名單與12月31日結果，不與AKB自辦紅白的紅白隊比分合併。[H418研究稿](akb-2016-yume-kouhaku-selection-live-reveal-h418.md)
5. **延後觀看分三種證據。** スカパーJSAT新聞稿預告2017-01-14 13時由BSスカパー！完整重播，須有指定頻道／組合訂閱，兩週試用不包括；這是排程公告，本批未獨立證明實際as-run。AKB官方目錄確認DVD／Blu-ray於2017-03-01發售。SHOWROOM官方搜尋摘錄稱當晚有後台直播及「12萬5千以上」觀看，但原頁正文本輪無法取得；觀看數定義及獨立觀眾數都未知，只列待直讀來源，不當作穩固總人數。[スカパーJSAT公告](https://storage.googleapis.com/studio-design-asset-files/projects/7kadAYozW3/s-1x1_e6e39474-2fee-4bff-b9bf-e2fa30e0949f.pdf)；[官方Blu-ray目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=325&po=2)；[SHOWROOM官方來源索引](https://showroom.co.jp/news/2016/1215/)

## 可寫成玩家遭遇的路徑（研究提案，未實作）

- **抽東京現場**：角色可以因一晚限定、喜歡的成員配對或朋友揪團而想申請；要考慮¥5,800、交通、能否請假、會員資格與抽選。抽不中、錯過申請、不想入會都可以自然合流，不把抽選結果寫死。
- **下班趕影院**：同一晚有較近的直播場，選擇還受住址／影院清單、18:45開演、當地年齡規則、下班時間、票量與返家交通左右。角色可買票、撲空、留在工作現場、只在社群看到散場討論，亦可完全不參與。
- **在家看後台或等重播**：SHOWROOM保留為官方搜尋摘錄待核分支；BSスカパー！則是已公布的延後排程，需考慮訂閱、家中電視、工作班表。後來的DVD提供另一個可能入口。資訊晚到可以帶來「原來那一晚有這樣的組合」回響，但不保證角色持有任何產品。
- **選紅白，不等於追完整個集團**：對某名成員、某首歌、搞笑挑戰或紅白比分有興趣，都可以觸發不同注意點；當事人只按公開來源出場。其餘參演者共享一場團體活動，不為每人捏造名言或粉絲私下互動。
- **雙紅白記憶交叉**：熟悉NHK選拔機制的人可能把當晚中間名單視作懸念；新飯或只看影院轉播者也可能只記得一首表演。遊戲事件需要分開保存兩套比賽，玩家不參與也可在多年後從回顧得知。

這些選項是故事／系統提案，不是已接入的runtime條件或已實玩流程。金錢只是一項阻力，並非愛或成功的替代分數；不上場、拒絕、錯過與之後才入坑都可成立。

## 成員共享題材與驗收缺口

- 新增7來源／6主張／6群體事件／9名有來源的AKB成員共享一筆2016公開工作題材及9筆日期presence；其中預計新增5個來源支持的2016人年，另4個既有人年加一題。沒有新增身份，也未把報道中的全體140人展開為個人名場面。
- 未知：完整戲院清單／逐府縣放映完成情況、一般售票路線全貌、個人申請與中選、各角色能否接收BS或SHOWROOM、BS節目最終as-run、SHOWROOM「觀看」計數口徑、DVD個人購買與播放。
- 指定研究驗收器待執行；通過只代表來源連結、矩陣、日期presence及凍結版本資料檢查，不等於遊戲已可玩或已實玩。
`;

const h425Check = `check('H425 verifies the sixth AKB48 Red/White event and distinct access/replay paths',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify(eventIds)},names=${JSON.stringify(names)};
 const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h425-sixth-kouhaku-2016-')),row=historyMatrix.rows.find(x=>x.id==='H425'),report=readFileSync(resolve(root,'${p.report}'),'utf8'),facts=memberRosterRegister.date_evidence.filter(x=>x.date_value==='2016-12-15'&&x.source_ids.some(id=>ids.includes(id))&&names.includes(staged.find(p=>p.id===x.member_id)?.name_ja)),mid=groupEvents.find(x=>x.id==='akb-2016-yume-kouhaku-midterm-48-without-ranks');
 requireValue(src.length===7&&src[0]?.retrieval_status.includes('official_event_notice')&&src[1]?.retrieval_status.includes('live_viewing')&&src[2]?.retrieval_status.includes('official_event_roster_pdf')&&src[3]?.retrieval_status.includes('same_night')&&src[4]?.retrieval_status.includes('discography')&&src[5]?.retrieval_status.includes('scheduled_broadcast')&&src[6]?.retrieval_status.includes('excerpt_only'),'H425 must retain primary, same-night and excerpt-only source tiers.');
 requireValue(cls.length===6&&cls[0]?.claim.includes('一年一次')&&cls[1]?.claim.includes('60間以上')&&cls[2]?.claim.includes('140人')&&cls[3]?.claim.includes('2017-03-01')&&cls[4]?.claim.includes('as-run')&&cls[5]?.claim.includes('125,000'),'H425 claims must distinguish presale, relay, completed event, later media, schedule and provider metric.');
 requireValue(ev.length===6&&ev.every(x=>x?.playability?.includes('research_only'))&&ev[0]?.ticketing?.lottery_not_first_come===true&&ev[1]?.performance_facts?.score==='6-5'&&ev[1]?.related_event_ids.includes('akb-2016-yume-kouhaku-midterm-48-without-ranks')&&ev[2]?.access?.full_venue_list_captured===false&&ev[3]?.access?.unique_viewers_known===false&&ev[4]?.broadcast?.as_run_confirmed===false&&ev[5]?.product?.release_date==='2017-03-01'&&mid?.related_event_ids.includes(eids[1]),'H425 events must separate access routes, preserve unresolved metrics, and link rather than conflate NHK’s interim contest.');
 requireValue(rows.length===9&&new Set(rows.map(x=>x.member_id)).size===9&&new Set(rows.map(x=>x.topic_group)).size===1&&rows.every(x=>x.event_date==='2016-12-15'&&x.member_year_counted===true)&&facts.length===9,'H425 must add nine named AKB member work slices sharing one date-limited topic.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===413&&historyMatrix.counts.checks===412&&historyMatrix.counts.gap===395&&sources.length===1708&&claims.length===1738&&groupEvents.length===1286&&memberEvents.length===4455&&coverage.counts.source_member_event_candidate_rows===4455&&coverage.counts.known_verified_member_year_records===1088&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2920&&researchSummary.latest_research_batch==='H425'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('未獨立證明實際as-run'),'H425 totals, denominator and research-only boundary must reconcile.');
});`;

let validator = read(p.validator);
requireValue(!validator.includes("check('H425 verifies the sixth AKB48"), 'H425 validator check already exists.');
validator = validator.replaceAll("'H424']", "'H424','H425']");
validator = validator.replace("historyMatrix.counts.rows===412&&historyMatrix.counts.checks===411&&historyMatrix.counts.gap===394&&sources.length===1701&&claims.length===1732&&groupEvents.length===1280&&memberEvents.length===4446&&coverage.counts.source_member_event_candidate_rows===4446&&coverage.counts.known_verified_member_year_records===1083&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2911&&researchSummary.latest_research_batch==='H424'", "historyMatrix.counts.rows>=412&&historyMatrix.counts.checks>=411&&historyMatrix.counts.gap>=394&&sources.length>=1701&&claims.length>=1732&&groupEvents.length>=1280&&memberEvents.length>=4446&&coverage.counts.source_member_event_candidate_rows>=4446&&coverage.counts.known_verified_member_year_records>=1083&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2911&&['H424','H425'].includes(researchSummary.latest_research_batch)");
validator = replaceOnce(validator, "check('H424 verifies the 2016 first-party", h425Check + "\n\ncheck('H424 verifies the 2016 first-party", 'Cannot insert H425 validator before H424.');

const filesToBackup = [...new Set([...Object.values(p), chronology + 'member-year-coverage.json', 'output/r15/research-validation.json'])];
mkdirSync(resolve(root, backup), { recursive: false });
for (const f of filesToBackup) if (existsSync(resolve(root, f))) copyFileSync(resolve(root, f), resolve(root, backup, f.replaceAll('/', '__')));

putJson(p.sources, [...sources, ...sourceRows]);
putJson(p.claims, [...claims, ...claimRows]);
putJson(p.events, events);
putJson(p.members, memberEvents);
putJson(p.staged, staged);
putJson(p.roster, roster);
putJson(p.matrix, matrix);
put(p.validator, validator);
put(p.report, report);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
const coverage = json(p.coverage);
roster.counts.known_date_presence_member_year_records = coverage.counts.known_verified_member_year_records;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
putJson(p.roster, roster);

summary.sources = sources.length + sourceRows.length;
summary.claims = claims.length + claimRows.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H425';
summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = sourceRows.length;
summary.latest_batch_claims_added = claimRows.length;
summary.latest_batch_group_events_added = eventRows.length;
summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = memberRows.length;
summary.latest_batch_member_event_candidates_added = memberRows.length;
summary.latest_batch_member_years_added = coverage.counts.known_verified_member_year_records - 1083;
summary.latest_batch_new_member_years = summary.latest_batch_member_years_added;
summary.latest_batch_member_years_updated = names.length - summary.latest_batch_member_years_added;
summary.latest_batch_member_year_names_updated = names.slice(summary.latest_batch_member_years_added).join('、');
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_identities_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_rows_added = dateFacts.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = names.join('、');
summary.latest_batch_completed_member_topics = names.length;
summary.latest_batch_completed_member_topic_names = names.join('、');
summary.latest_batch_topic_counts = { '2016': names.length };
summary.latest_batch_member_event_candidates_counted = names.length;
summary.latest_batch_topic_counts_by_member = Object.fromEntries(names.map((name) => [name, 1]));
summary.latest_batch_counts = { sources: sourceRows.length, claims: claimRows.length, group_events_added: eventRows.length, group_events_updated: 1,
  member_event_rows_added: memberRows.length, member_event_candidates_added: memberRows.length, member_event_candidates_updated: 0,
  member_years_added: summary.latest_batch_member_years_added, member_years_updated: summary.latest_batch_member_years_updated,
  identities_added: 0, date_presence_facts_added: dateFacts.length, date_evidence_rows_added: dateFacts.length, matrix_rows_added: 1, annual_topic_counts_added: names.length };
summary.latest_research_batch_counts = summary.latest_batch_counts;
for (const [key,value] of Object.entries({sources_added:sourceRows.length,claims_added:claimRows.length,group_events_added:eventRows.length,group_events_updated:1,member_event_candidates_added:memberRows.length,member_years_added:summary.latest_batch_member_years_added,identities_added:0,runtime_changed:false,matrix_rows_added:1})) summary[`h425_${key}`]=value;
summary.latest_batch_note = 'One-night AKB contest with separately sourced member presale, cinema relay, search-excerpt-only backstage stream, scheduled BS rerun and confirmed DVD release; player access remains unknown.';
summary.latest_batch_source_note = summary.latest_batch_note;
summary.latest_research_batch_note = summary.latest_batch_note;
summary.latest_batch = summary.latest_batch_note;
summary.member_year_coverage.source_member_event_candidate_rows = coverage.counts.source_member_event_candidate_rows;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
putJson(p.summary, summary);

const batch = `- [x] H425｜第6回AKB48紅白對抗歌合戰：新增7來源／6主張／6群體事件、9名具名AKB成員共享題材及9個12月15日presence（預計5新人年、4舊人年加題）。官方核實只演一場的會員抽選、60+影院直播、6比5紅組勝、翌年BS排程及DVD／BD發售；SHOWROOM只留官方搜尋摘錄、BS as-run與個人接觸未知。NHK中間48公布保持與自辦紅白分開。research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H425研究稿](${p.report})。`;
const inventoryBlock = `### H425｜第6回AKB48紅白對抗歌合戰與一晚多入口（S1704–S1710／C1733–C1738）\n- [官方活動及抽選公告](https://www.akb48.co.jp/news/detailpage/9238901)列只演一場、¥5,800與會員先行抽選；[官方影院公告](https://www.akb48.co.jp/news/detailpage/9367610)列60間以上、¥2,800／¥3,100與五府縣未成年人夜場差別。官方出演PDF及[ORICON同夜報道](https://www.oricon.co.jp/news/2083076/full/)確認名單、140人報道口徑、表演例子及紅組獲勝；[官方Blu-ray目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=325&po=2)確認6比5及2017-03-01發售。\n- [スカパーJSAT新聞稿](https://storage.googleapis.com/studio-design-asset-files/projects/7kadAYozW3/s-1x1_e6e39474-2fee-4bff-b9bf-e2fa30e0949f.pdf)只證明2017-01-14 BS排程，未證as-run；[SHOWROOM官方搜尋摘錄](https://showroom.co.jp/news/2016/1215/)頁身未直讀，12萬5千觀看數口徑unknown。新增7來源／6主張／6群體事件／9共享題材／9日期presence；五個新人年與四個既有人年須以重建輸出核對。研究提案尚未接runtime。見[H425研究稿](${p.report})。\n\n`;
let inventory = replaceOnce(read(p.inventory), '### H424｜', inventoryBlock + '### H424｜', 'Cannot find H424 source-inventory anchor.');
let readme = replaceOnce(read(p.readme), '- [x] H424｜', batch + '\n- [x] H424｜', 'Cannot find README H424 anchor.');
readme = replaceOnce(readme, 'H424已完成，另已修復成員人年重建時遺失既有研究資料的問題：保留1,070筆先前已驗收人年（79筆原輸入缺漏、4筆只有已核區間支持），連同H424新資料共1,083筆已知人年；完整母數仍未知。指定研究驗收器431/431通過；這是資料完整性與凍結版本檢查，不代表玩法已接入或實玩。', 'H425已完成；目前1,708來源／1,738主張／1,286群體記錄／4,455成員題材候選、421身份／1,088已知人年（完整分母未知）／2,920日期presence；矩陣413列／412檢查／395缺口。指定驗收器結果待本批檢查；research-only，不代表玩法已接入或實玩。', 'Cannot update README current data-health line.');
let progress = replaceOnce(read(p.progress), '- [x] H424｜', batch + '\n- [x] H424｜', 'Cannot find PROGRESS H424 anchor.');
progress = replaceOnce(progress, '- [x] 覆蓋重建修復（2026-11-17）', '- [x] H425驗收完成後回填此行的實際計數。\n- [x] 覆蓋重建修復（2026-11-17）', 'Cannot find PROGRESS coverage-rebuild anchor.');
let reportIndex = replaceOnce(read(p.reportIndex), '- [x] H424｜', batch + '\n- [x] H424｜', 'Cannot find RESEARCH_REPORT H424 anchor.');
let tasks = read(p.tasks);
tasks = replaceOnce(tasks, '- [ ] 下一批歷史研究：', `- [x] H425：第6回AKB48紅白對抗歌合戰與分流觀賞；新增7來源／6主張／6群體事件、9共享題材、9個日期presence；五新人年、四舊年更新，research-only。\n- [ ] 下一批歷史研究：`, 'Cannot find TASKS next-history item.');
let handoff = replaceOnce(read(p.handoff), '## Latest checkpoint — H424', `## Latest checkpoint — H425\n- ${batch}\n- Totals after apply: ${sources.length+sourceRows.length} sources / ${claims.length+claimRows.length} claims / ${events.length} group records / ${memberEvents.length} member candidates; 421 identities / ${coverage.counts.known_verified_member_year_records} known member-years (denominator unknown) / ${roster.counts.member_date_evidence_facts} date facts. Matrix ${matrix.counts.rows} / ${matrix.counts.checks} / ${matrix.counts.gap} / ${matrix.counts.partial_mechanism} partial / ${matrix.counts.reference_study_only} reference-only / ${matrix.counts.fully_verified_contracts} full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator result pending this batch.\n\n## Previous checkpoint — H424`, 'Cannot find CODEX_HANDOFF H424 anchor.');
let debug = replaceOnce(read(p.debug), '## Current checkpoint — after H424', `## Current checkpoint — after H425\n- H425 separates member-only advance lottery, nationwide cinema relay, SHOWROOM provider excerpt, scheduled BS rerun and confirmed DVD release for the one-night December 15 event. Nine directly named AKB members share one topic; five source-supported 2016 member-years are expected to be new and four existing rows updated. SHOWROOM page body and BS as-run remain unverified; individual access is unknown.\n- Totals after apply: ${sources.length+sourceRows.length} sources / ${claims.length+claimRows.length} claims / ${events.length} group records / ${memberEvents.length} member candidates; 421 identities / ${coverage.counts.known_verified_member_year_records} known member-years (denominator unknown) / ${roster.counts.member_date_evidence_facts} date facts. Matrix ${matrix.counts.rows} / ${matrix.counts.checks} / ${matrix.counts.gap} / ${matrix.counts.partial_mechanism} partial / ${matrix.counts.reference_study_only} reference-only / ${matrix.counts.fully_verified_contracts} full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator result pending this batch.\n\n## Previous checkpoint — after H424`, 'Cannot find DEBUG_HANDOFF H424 anchor.');

for (const [file, value] of [[p.inventory,inventory],[p.readme,readme],[p.progress,progress],[p.reportIndex,reportIndex],[p.tasks,tasks],[p.handoff,handoff],[p.debug,debug]]) preserveEol(file,value);

execFileSync(process.execPath, ['scripts/validate-r15-research.mjs'], { cwd: root, stdio: 'inherit' });
const validated = json('output/r15/research-validation.json');
requireValue(validated.failed === 0, 'Designated H425 research validator reported failures.');
const passed = validated.passed;
const validationLine = `- H425驗收：${summary.sources}來源／${summary.claims}主張／${summary.group_event_research_rows}群體記錄／${summary.member_event_candidates}成員候選；${coverage.counts.unique_member_identity_records}身份／${coverage.counts.known_verified_member_year_records}已知人年（分母unknown）／${roster.counts.member_date_evidence_facts}日期事實；矩陣${matrix.counts.rows}列／${matrix.counts.checks}檢查／${matrix.counts.gap}缺口／${matrix.counts.partial_mechanism}部分／${matrix.counts.reference_study_only}僅參考／${matrix.counts.fully_verified_contracts}完整；指定研究驗收器${passed}/${passed} PASS、0 FAIL（研究資料與凍結版本檢查，不代表玩法或實玩）。research-only，runtime／存檔／replay／凍結v0.11不變。`;
let finalProgress = read(p.progress).replace('- [x] H425驗收完成後回填此行的實際計數。\n','');
finalProgress = replaceOnce(finalProgress, batch, batch + '\n' + validationLine, 'Cannot insert H425 validator result into PROGRESS.');
let finalReadme = read(p.readme).replace('指定驗收器結果待本批檢查', `指定研究驗收器${passed}/${passed}通過（只驗資料與凍結版本）`);
let finalInventory = replaceOnce(read(p.inventory), '- 研究提案尚未接runtime。', `- 矩陣H425已加入；總庫${summary.sources}來源／${summary.claims}主張／${summary.group_event_research_rows}群體記錄／${summary.member_event_candidates}成員候選，${coverage.counts.known_verified_member_year_records}已知人年（分母unknown）。指定驗收器${passed}/${passed} PASS、0 FAIL；research-only。`);
let finalHandoff = read(p.handoff).replace('- Validator result pending this batch.', `- Validator: \`node scripts/validate-r15-research.mjs\` → ${passed}/${passed} PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).`);
let finalDebug = read(p.debug).replace('- Validator result pending this batch.', `- Validator: \`node scripts/validate-r15-research.mjs\` → ${passed}/${passed} PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).`);
let finalTasks = read(p.tasks).replace('- [x] H425：第6回AKB48紅白對抗歌合戰與分流觀賞；新增7來源／6主張／6群體事件、9共享題材、9個日期presence；五新人年、四舊年更新，research-only。', `- [x] H425：第6回AKB48紅白對抗歌合戰與分流觀賞；新增7來源／6主張／6群體事件、9共享題材、9個日期presence；${summary.latest_batch_member_years_added}新人年、${summary.latest_batch_member_years_updated}舊年更新，驗收${passed}/${passed} PASS。research-only。`);
for (const [file,value] of [[p.progress,finalProgress],[p.readme,finalReadme],[p.inventory,finalInventory],[p.handoff,finalHandoff],[p.debug,finalDebug],[p.tasks,finalTasks]]) preserveEol(file,value);

console.log(JSON.stringify({ batch:'H425', backup, sources_added:sourceRows.length, claims_added:claimRows.length, group_events_added:eventRows.length, group_events_updated:1, member_topics_added:memberRows.length, member_years_added:summary.latest_batch_member_years_added, member_years_updated:summary.latest_batch_member_years_updated, date_presence_added:dateFacts.length, validator:{passed,failed:validated.failed}, totals:{sources:summary.sources,claims:summary.claims,group_events:summary.group_event_research_rows,member_candidates:summary.member_event_candidates,identities:coverage.counts.unique_member_identity_records,member_years:coverage.counts.known_verified_member_year_records,member_year_denominator:coverage.counts.verified_member_year_denominator,date_facts:roster.counts.member_date_evidence_facts,matrix:matrix.counts}},null,2));

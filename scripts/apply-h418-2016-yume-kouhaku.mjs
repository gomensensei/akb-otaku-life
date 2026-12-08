import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs'
};
const reportPath = 'docs/research/akb-2016-yume-kouhaku-selection-live-reveal-h418.md';
const backupDir = 'output/r15/backups/H418-2026-11-17-preapply';
const sourceIds = Array.from({ length: 6 }, (_, i) => `AKB15-S${1659 + i}`);
const claimIds = Array.from({ length: 7 }, (_, i) => `AKB15-C${1690 + i}`);
const eventIds = [
  'akb-2016-yume-kouhaku-dream-profiles-and-purpose',
  'akb-2016-yume-kouhaku-voting-window-and-access',
  'akb-2016-yume-kouhaku-midterm-48-without-ranks',
  'akb-2016-yume-kouhaku-final-48-selection',
  'akb-2016-yume-kouhaku-junior-high-stage-restriction',
  'akb-2016-yume-kouhaku-dummy-rehearsal-order',
  'akb-2016-yume-kouhaku-live-rank-reveal'
];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const summary = readJson(paths.summary), matrix = readJson(paths.matrix);
need(sources.length === 1656 && claims.length === 1689 && events.length === 1244
  && summary.latest_research_batch === 'H417' && summary.latest_batch_runtime_changed === false
  && summary.member_event_candidates === 4428 && summary.member_date_evidence_facts === 2895
  && matrix.counts.rows === 405 && matrix.counts.checks === 404 && matrix.counts.gap === 387,
  'Expected the H417 baseline; refusing to apply H418 to a changed corpus.');
need(!existsSync(resolve(root, reportPath)) && !matrix.rows.some((x) => x.id === 'H418')
  && eventIds.every((id) => !events.some((x) => x.id === id)),
  'H418 report, matrix row or event IDs already exist; refusing duplicate import.');
need(sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id)),
  'H418 source or claim IDs already exist; refusing duplicate import.');
need(!existsSync(resolve(root, backupDir)), 'H418 backup folder already exists; refusing to overwrite it.');

const newSources = [
  {
    id: sourceIds[0], title: 'AKB48官方：NHK「AKB48 夢の紅白選抜」投票公告',
    url: 'https://www.akb48.co.jp/news/detailpage/9427288', published_at: '2016-12-08',
    publication_date_status: 'Official search-index result displays 2016-12-08 and the complete announcement text; direct page fetch returned 404.', retrieved_at: '2026-11-17',
    retrieval_status: 'official_search_index_full_text_excerpt_direct_page_404', source_level: 'A_official_campaign_scope_and_methods',
    observed_via: 'The official AKB48 search-index result reproduces the dated announcement body: the five domestic groups, 300-plus members, 48 stage places, the national-viewer selection framing, member dream profiles and NHK app/data-broadcast routes. Direct opening of this historical URL returned 404 on this retrieval date, so this is explicitly index-excerpt evidence rather than a successfully opened page. Use the corroborating contemporaneous reporting for detailed schedule and terms.',
    content_sensitivity: 'public_group_selection_announcement', rights_status: 'Metadata and paraphrase only; no member photographs, full dream statements or broadcast media copied.', claims: [claimIds[0], claimIds[1]]
  },
  {
    id: sourceIds[1], title: '共同通信系エンタメOVO同期報道：企劃公布、投票方式與NHK製作人說明',
    url: 'https://tvfan.kyodo.co.jp/news/topics/1079225', published_at: '2016-11-24T18:30:00+09:00',
    publication_date_status: 'Page displays 2016-11-24 18:30; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_press_conference_and_producer_comments', source_level: 'B_contemporaneous_event_announcement_and_attributed_producer_intent',
    observed_via: 'Directly opened the complete contemporaneous report of the 2016-11-24 press conference. It records the 300-plus domestic-member scope, the 48 stage places, the dream-profile format, NHK producer 矢島良 explaining that the企劃 was distinct from the annual AKB election, app/data-broadcast routes, and the staged announcement timetable. Interview remarks remain attributed to the named speaker, not generalized to every member or fan.',
    content_sensitivity: 'public_announcement_and_attributed_comments', rights_status: 'Paraphrase only; short attributed quotations are separately bounded in the research note.', claims: [claimIds[0], claimIds[1]]
  },
  {
    id: sourceIds[2], title: 'ORICON同期報道：12月15日中間公布48人及分階段日程',
    url: 'https://www.oricon.co.jp/news/2083103/full/', published_at: '2016-12-15T22:25:00+09:00',
    publication_date_status: 'Page displays 2016-12-15 22:25; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_midterm_report_and_schedule', source_level: 'B_contemporaneous_interim_results_and_ballot_methods',
    observed_via: 'Directly opened the full ORICON report. It says the interim top 48 were read by group in Japanese syllabary order without ranks, based on ballots through Dec 14 at 24:00; reports smartphone/tablet app voting as one vote per terminal; and lists Dec 16 data-broadcast voting, Dec 28 close, Dec 29 no-rank 48-person reveal and Dec 31 live ranking reveal. It does not establish a player’s device eligibility, household reception, location, vote or viewing.',
    content_sensitivity: 'public_interim_result_and_schedule', rights_status: 'Metadata and paraphrase only; no photographs or full member list reproduced.', claims: [claimIds[1], claimIds[2]]
  },
  {
    id: sourceIds[3], title: 'ORICON同期報道：12月29日最終48人、投票數及年齡限制安排',
    url: 'https://www.oricon.co.jp/news/2083875/full/', published_at: '2016-12-29T21:47:00+09:00',
    publication_date_status: 'Page displays 2016-12-29 21:47; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_final_selection_and_stage_eligibility_report', source_level: 'B_contemporaneous_final_result_and_production_constraints',
    observed_via: 'Directly opened the full contemporaneous ORICON report. It records 48 final selections from the five domestic groups, a reported 460,856 total votes (ballots, not established unique voters), the app ballot wording, and the production handling of two selected junior-high students when AKB48 was scheduled 31st after 21:00. The article says 矢吹奈子 and 田中美久 were not in the singing-stage lineup under the age restriction, with 北川綾巴 and 惣田紗莉渚 moved in; the two younger members were instead listed as support performers in an earlier 天童よしみ segment. This is the article’s account of the specific programme arrangement, not a general legal analysis.',
    content_sensitivity: 'public_member_stage_eligibility_and_broadcast_result', rights_status: 'Metadata and paraphrase only; no complete roster or photographs copied.', claims: [claimIds[3], claimIds[4]]
  },
  {
    id: sourceIds[4], title: 'マイナビニュース同期綵排報道：本番結果未明時的暫定站位',
    url: 'https://news.mynavi.jp/article/20161230-a233/', published_at: '2016-12-30T18:29:00+09:00',
    publication_date_status: 'Page displays 2016-12-30 18:29; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_rehearsal_and_dummy_formation_report', source_level: 'B_contemporaneous_rehearsal_and_attributed_reaction',
    observed_via: 'Directly opened the full rehearsal-day report. It describes the planned three-song flow: 「RIVER」, an upper-16 announcement to the music of 「フライングゲット」, and a top-16 「君はメロディー」 performance. Rehearsal positions used the June general-election order as a placeholder, placing 指原莉乃 provisionally at centre; the report attributes her remark that the actual result was unknowable and rehearsal difficult. The temporary formation is not the actual result.',
    content_sensitivity: 'public_rehearsal_format_and_attributed_member_comment', rights_status: 'Metadata and paraphrase only; no song lyrics or photographs copied.', claims: [claimIds[5], claimIds[6]]
  },
  {
    id: sourceIds[5], title: '日刊スポーツ同期報道：本番中公布山本彩第1位與上位成員反應',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/1759515.html', published_at: '2016-12-31T22:48:00+09:00',
    publication_date_status: 'Page displays 2016-12-31 22:48; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_live_result_and_attributed_reactions', source_level: 'B_contemporaneous_live_result_and_attributed_public_comments',
    observed_via: 'Directly opened the full same-night report. It confirms that the live 「夢の紅白選抜SPメドレー」 revealed NMB48’s 山本彩 at #1, HKT48’s 指原莉乃 at #2 and AKB48’s 島崎遥香 at #3; it quotes Sashihara’s view that this was one vote per person and Shimazaki saying she had no regrets. The quote is preserved as an attributed personal reaction; the app’s formal terminal rule and the additional data-broadcast route remain separately sourced and are not inferred from a member’s impression.',
    content_sensitivity: 'public_live_ranking_and_attributed_member_reactions', rights_status: 'Paraphrase and two short attributed phrase fragments only; no photographs or lyrics copied.', claims: [claimIds[6]]
  }
];

const newClaims = [
  {
    id: claimIds[0], claim: '2016-11-24企劃公布及AKB48官方12月8日公告指出，AKB48、SKE48、NMB48、HKT48、NGT48五個日本國內團體的300人以上成員，透過「今年叶えた夢」公開介紹，由視聽者從中選出可在第67回NHK紅白歌合戰舞台演出的48人。NHK製作人矢島良把企劃定位為傳達成員夢想、與年度選拔總選舉有別的紅白企劃；此為主辦方意圖，不能抹去成員當時面對競爭的個人感受。',
    source_ids: [sourceIds[0], sourceIds[1]], event_date: '2016-11-24/2016-12-08', known_since: '2016-11-24', date_precision: 'contemporaneous press announcement plus dated official search-index result',
    verification_status: 'verified_by_official_search_index_excerpt_and_contemporaneous_producer_report; official historical page direct fetch returned 404',
    scope: 'The 48 places determine this programme’s AKB Group stage lineup. Do not re-label it as the June single-election or claim that it measures all AKB fans or general population preference.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[1], claim: '投票程序的同期日程為：2016-12-08官方「NHK紅白」App開放投票；12月15日公布中間48人；12月16日增加NHK電視數據放送投票；12月28日截止；12月29日公布最終48人但不公布排名；12月31日紅白直播內揭示排名。NHK製作人同期表示形式為1端末1投票；ORICON明確把智能手機／平板App寫為1端末1票。數據放送的裝置資格、完整合併計票方式、各地可收視情況和海外App資格沒有由本批來源核清。',
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]], event_date: '2016-12-08/2016-12-31', known_since: '2016-11-24', date_precision: 'dated contemporaneous timetable; app terminal rule attributed separately from data-broadcast access',
    verification_status: 'verified_by_contemporaneous_announcement_and_ORICON_schedule; local reception, device eligibility, combined ballot treatment and overseas access unknown',
    scope: 'A route to cast one app vote is not a CD-vote bundle. Keep NHK app voting distinct from data broadcasting and do not assume either route is accessible to every player.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[2], claim: '2016-12-15「第6回AKB48紅白対抗歌合戦」尾聲公布了NHK企劃的中間48人；ORICON報道稱按團體分類、以五十音順序宣讀，沒有公開名次，統計截至12月14日24時的投票。這場AKB48自辦的「紅白対抗歌合戦」是中間公布舞台，與12月31日NHK紅白歌合戰的正式節目分開。',
    source_ids: [sourceIds[2]], event_date: '2016-12-15', known_since: '2016-12-15', date_precision: 'same-night contemporaneous report',
    verification_status: 'verified_by_contemporaneous_ORICON_report; individual viewers and every intermediate candidate’s personal supporter base unknown',
    scope: 'The public list permits suspense and discussion without revealing order. Do not treat an intermediate appearance as guaranteed final selection or player participation.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[3], claim: '2016-12-29的最終48人名單在NHK「Road to 紅白 スペシャル」內公布。ORICON報道列出投票總數460,856票；該數字是媒體所報票數，不等同唯一投票者人數，亦未由本批來源拆分至App、數據放送或成員。',
    source_ids: [sourceIds[3]], event_date: '2016-12-29', known_since: '2016-12-29', date_precision: 'contemporaneous broadcast-day report',
    verification_status: 'verified_by_contemporaneous_ORICON_report; ballot count source-attributed and not a unique-voter count',
    scope: 'The selected 48 and vote total are immutable world facts; a player may be absent from the process, receive the news later, or choose not to vote.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[4], claim: 'ORICON同期報道說AKB48在紅白曲序第31番、預計於晚間21時後演出，因此國中生成員不能參加該段歌唱。雖然矢吹奈子、田中美久在最終48人名單中，該報道記錄兩人未進入該歌曲的歌唱隊形，由北川綾巴、惣田紗莉渚繰上；矢吹與田中則在較早的天童よしみ歌曲段落應援出演。這是本屆製作安排的同期報道，不把「選上」與「實際唱該曲」混成一個狀態。',
    source_ids: [sourceIds[3]], event_date: '2016-12-29/2016-12-31', known_since: '2016-12-29', date_precision: 'final lineup announced Dec 29; report describes Dec 31 time and substitutions',
    verification_status: 'verified_as_reported_by_ORICON; this record does not supply a legal opinion on age restrictions',
    scope: 'The game may model age, programme time and production rules as separate access conditions. Do not imply illness, lack of merit, rejection or the player’s control over the historical replacement.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[5], claim: '2016-12-30的綵排報道記錄本番公布排名的隊形尚未揭曉，綵排暫用同年6月AKB48選拔總選舉名次作站位參照，令指原莉乃暫列中心；報道並轉述她說本番結果未知，綵排難以照正式站位排練。此為暫定綵排，不是紅白選拔的實際排名或本番隊形。',
    source_ids: [sourceIds[4]], event_date: '2016-12-30', known_since: '2016-12-30', date_precision: 'same-day rehearsal report',
    verification_status: 'verified_by_contemporaneous_Mynavi_rehearsal_report; final live arrangement separately reported',
    scope: 'A hidden result can change the apparent centre at the moment of reveal; do not expose the final result to the player before the broadcast if preserving historical discovery.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[6], claim: '2016-12-31直播中的「夢の紅白選抜SPメドレー」按同期綵排報道由「RIVER」開始，隨「フライングゲット」音樂公布上位16人，再由上位16人演出「君はメロディー」。日刊スポーツ同日晚報道確認山本彩第1、指原莉乃第2、島崎遥香第3。該報道亦把「1人1票だった」歸於指原本人，並記錄島崎以「もう悔いはない」表達個人感受；這些話不是全部粉絲的共同意見，也不能替代正式App／數據放送規則。',
    source_ids: [sourceIds[4], sourceIds[5]], event_date: '2016-12-31', known_since: '2016-12-30', date_precision: 'rehearsal preview plus live same-night result reporting',
    verification_status: 'top_three_verified_by_contemporaneous_Nikkan_Sports; performance structure described by contemporaneous rehearsal report; remarks attributed to individual speakers',
    scope: 'This is a broadcast reveal with an immutable top-three result; it does not represent a popularity measurement outside the ballot or a personal bond with the player.', valid_from: null, valid_to: null
  }
];

sources.push(...newSources);
claims.push(...newClaims);
const addEvent = (event) => { need(!events.some((x) => x.id === event.id), 'Duplicate H418 event: ' + event.id); events.push(event); };
addEvent({
  id: eventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-11-24/2016-12-07', known_since: '2016-11-24',
  kind: 'national_broadcast_dream_profile_selection_announcement', title: '先讀夢想，再決定要不要投：NHK紅白企劃公布',
  source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0]],
  format: { domestic_groups: ['AKB48', 'SKE48', 'NMB48', 'HKT48', 'NGT48'], eligible_member_count_official_wording: '300人以上', broadcast_stage_places: 48, member_public_prompt: '今年叶えた夢', stated_producer_intent: 'introduce each member’s dream and activities; not the annual AKB selection election' },
  narrative_access: { can_encounter_dream_profiles_before_vote: true, player_profile_reading_assumed: false, player_fandom_before_event_required: false, can_skip_or_become_interested_later: true },
  verification_status: 'Official search-index excerpt plus contemporaneous report of the NHK announcement and producer intent; historical official URL now returns 404.',
  actual_attendance: 'Announcement and planned 48 places are documented; no player profile reading, fan status or opinion is inferred.',
  playability: 'research_only; discovery conditions, selectable profile pool and later memory are not wired into runtime',
  scope_note: 'A casual viewer can first meet a member through a public dream statement; the player need not have followed AKB since its early years. Do not invent individual dream text.'
});
addEvent({
  id: eventIds[1], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-08/2016-12-28', known_since: '2016-11-24',
  kind: 'nhk_kouhaku_app_and_data_broadcast_ballot_window', title: '一票的時間窗：App先開、電視數據放送後加入',
  source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]], claim_ids: [claimIds[1]],
  voting_access: { app_window: '2016-12-08/2016-12-28', app_rule_reported: 'smartphone/tablet one terminal equals one vote', data_broadcast_starts: '2016-12-16', close_date: '2016-12-28', app_vote_assumed: false, data_vote_assumed: false, device_eligibility_known: false, reception_by_household_known: false, overseas_app_access_known: false, individual_cast_count_known: false },
  verification_status: 'Contemporaneous NHK campaign report and ORICON schedule; app rule is attributed to the app route and not silently generalized to all ballot paths.',
  actual_attendance: 'No player device, account, data-broadcast reception, vote or location access is documented.',
  playability: 'research_only; no eligible device, household reception, voting window or player schedule is implemented',
  scope_note: 'A student with a household TV, a night-shift worker, a viewer without the app, and an overseas fan must not be given identical assumed access. No CD purchase is a prerequisite in the described app route; cost and regional access are not fully known.'
});
addEvent({
  id: eventIds[2], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-15', known_since: '2016-12-15',
  kind: 'interim_member_list_revealed_without_order', title: '中間48人揭曉：有名單，暫時沒有名次',
  source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
  format: { revealed_during: '第6回AKB48紅白対抗歌合戦 at TOKYO DOME CITY HALL', result_scope: 'NHK 夢の紅白選抜', list_size: 48, order_disclosed: false, grouped_by_domestic_team_and_syllabary: true, counted_ballots_through: '2016-12-15T00:00:00+09:00', original_report_wording: 'through 2016-12-14 24:00 JST' },
  related_event_ids: [eventIds[1], eventIds[3], eventIds[6]],
  verification_status: 'Contemporaneous ORICON report; intermediate order was explicitly not disclosed.',
  actual_attendance: 'The event report confirms a public announcement at the AKB-hosted show; it does not establish any player attendance or ballot.',
  playability: 'research_only; announcement access and player discussion are not implemented',
  scope_note: 'Keep the in-house AKB紅白対抗歌合戦 distinct from the NHK year-end Red and White programme.'
});
addEvent({
  id: eventIds[3], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-29', known_since: '2016-12-29',
  kind: 'final_48_member_selection_announced_no_ranks', title: '最終48人公布：知道誰能去，仍不知道站位',
  source_ids: [sourceIds[3]], claim_ids: [claimIds[3]],
  result: { announced_in: 'NHK Road to 紅白 スペシャル', selected_stage_places: 48, reported_total_ballots: 460856, total_means_unique_people: false, ranks_disclosed: false, final_rank_known_before_live_show: false },
  related_event_ids: [eventIds[1], eventIds[4], eventIds[5], eventIds[6]],
  verification_status: 'Contemporaneous ORICON report; 460,856 is a reported ballot total, not a unique-voter total.',
  actual_attendance: 'Final selection announcement is documented; no player viewing or final individual roster tracking is inferred.',
  playability: 'research_only; selection broadcast, player familiarity, work schedule and delayed discovery are not implemented',
  scope_note: 'Selection and rank remain separate reveals. Historical world results cannot be changed by player spending or votes.'
});
addEvent({
  id: eventIds[4], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-29/2016-12-31', known_since: '2016-12-29',
  kind: 'selected_members_adjusted_for_programme_age_time_rule', title: '入選不等於可唱該段：深夜曲序與繰上出演',
  source_ids: [sourceIds[3]], claim_ids: [claimIds[4]],
  format: { programme_slot_reported: 31, expected_after: '21:00', selected_but_not_in_song_lineup_reported: ['矢吹奈子', '田中美久'], replacement_singers_reported: ['北川綾巴', '惣田紗莉渚'], earlier_support_segment_reported: { song_artist: '天童よしみ', role: '応援出演', members: ['矢吹奈子', '田中美久'] }, exact_legal_basis_reviewed: false },
  related_event_ids: [eventIds[3], eventIds[6]],
  verification_status: 'Specific production and age-time arrangement as reported by ORICON; not an independent legal finding.',
  actual_attendance: 'The article reports the lineup and substitution; no invented personal disappointment or player influence is added.',
  playability: 'research_only; historical stage-hour eligibility and alternate supporting role are not wired into runtime',
  scope_note: 'Model selection, singing eligibility and supporting appearances as separate states; do not erase the two selected members from the selection result.'
});
addEvent({
  id: eventIds[5], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-30', known_since: '2016-12-30',
  kind: 'rehearsal_uses_prior_election_order_as_placeholder', title: '本番名次未定，綵排先借用六月站位',
  source_ids: [sourceIds[4]], claim_ids: [claimIds[5]],
  format: { rehearsal_placeholder: '2016 June AKB48 election results', temporary_center: '指原莉乃', actual_kouhaku_rank_used: false, final_formation_known_at_rehearsal: false, song_flow_reported: ['RIVER', 'フライングゲット music for top-16 reveal', '君はメロディー'] },
  related_event_ids: [eventIds[6]],
  verification_status: 'Contemporaneous Mynavi rehearsal report; placeholder arrangement is explicitly distinct from actual results.',
  actual_attendance: 'Rehearsal coverage is documented; no player watched, rehearsed or predicted the final lineup.',
  playability: 'research_only; pre-show clues and uncertainty are not implemented',
  scope_note: 'A story can build anticipation without giving the player the historical winner early.'
});
addEvent({
  id: eventIds[6], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-12-31', known_since: '2016-12-30',
  kind: 'live_broadcast_rank_reveal_and_center_result', title: '直播揭榜：由「RIVER」走到夢の紅白選抜中心',
  source_ids: [sourceIds[4], sourceIds[5]], claim_ids: [claimIds[6]],
  format: { live_result_reveal: true, flow: ['RIVER', 'フライングゲット music with ranks 16–1 revealed', '君はメロディー by top 16'], top_three: [
    { rank: 1, name_ja: '山本彩', group: 'NMB48' }, { rank: 2, name_ja: '指原莉乃', group: 'HKT48' }, { rank: 3, name_ja: '島崎遥香', group: 'AKB48' }
  ], result_is_immutable: true, member_reactions_attributed_not_generalized: true },
  related_event_ids: [eventIds[0], eventIds[1], eventIds[2], eventIds[3], eventIds[4], eventIds[5]],
  named_public_roles: [
    { name_ja: '山本彩', role: 'NMB48; first place and center, as reported same night' },
    { name_ja: '指原莉乃', role: 'HKT48; second place; one-vote remark attributed by Nikkan Sports' },
    { name_ja: '島崎遥香', role: 'AKB48; third place; final-year public reaction attributed by Nikkan Sports' }
  ],
  verification_status: 'Result and attributed reactions from same-night Nikkan Sports; planned performance structure from contemporaneous rehearsal coverage.',
  actual_attendance: 'Broadcast and top-three result are documented; player viewing, voting, fan consensus and private relationships are not.',
  playability: 'research_only; live anticipation, personal circumstances, catch-up discovery and memory callbacks are not wired into runtime',
  scope_note: 'The reveal offers an unexpected result arc; the named comments remain personal public reactions, not words addressed to the player.'
});

const matrixRow = JSON.parse(JSON.stringify(matrix.rows.find((x) => x.id === 'H417')));
need(matrixRow, 'Cannot find H417 matrix row to clone.');
matrixRow.id = 'H418';
matrixRow.subject = '2016年AKB48 夢の紅白選抜：成員夢想頁、分段投票、未公布站位與直播揭榜';
matrixRow.year_range = '2016-11-24 to 2016-12-31';
matrixRow.claim_ids = claimIds;
matrixRow.research_status = 'The official AKB announcement is currently recoverable as a complete search-index excerpt but its historical detail URL returns 404; contemporaneous Kyodo/ORICON/Mynavi/Nikkan Sports reports directly verify the announcement, staged ballot, interim and final selections, age/time substitution, dummy rehearsal, live top-three result, and attributed remarks. NHK app/data-broadcast access by a specific player, regional reception and overseas eligibility remain unknown. No member candidate or person-year has been added; named results are stored as one shared group event.';
matrixRow.acceptance_contract = 'Keep the event distinct from AKB’s June single election and the separate in-house AKB紅白対抗歌合戦. Preserve the original 300-plus/48 framing, dated app then data-broadcast routes, no-rank interim and final reveals, age/time substitution, dummy rehearsal positions, and immutable live order. Permit no vote, delayed discovery, a profile-led new fan, a shift-work missed broadcast and region/device limits without forcing a personal response. No invented member dialogue, voter totals as unique people, private relationship, player vote or runtime/save/replay change.';
matrixRow.evidence = [
  ...sourceIds.map((id) => akb + 'sources.json#' + id),
  ...claimIds.map((id) => akb + 'claims.json#' + id),
  ...eventIds.map((id) => akb + 'events.json#' + id)
];
matrixRow.partial_mechanism_verified = false;
matrixRow.note = 'A strong group-history interaction candidate with documented participation rules and member-publicity design, but research-only. The exact NHK website is no longer directly retrievable; app/data-broadcast technical eligibility, regional carriage and overseas access are unknown. Player birth year, location, household device, work or school availability, vote and delayed memory remain unimplemented.';
matrix.rows.push(matrixRow);
matrix.counts.rows = 406; matrix.counts.checks = 405; matrix.counts.gap = 388;

const batchCounts = { sources: 6, claims: 7, group_events_added: 7, group_events_updated: 0, member_event_rows_added: 0, member_event_candidates_added: 0,
  member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
  date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
const batchNote = 'H418 adds the 2016 NHK AKB48 夢の紅白選抜 as a group-level, research-only arc: public dream profiles and stated programme intent, an app-first ballot followed by data broadcasting, a no-rank interim 48, the final 48, a reported age/time stage substitution, rehearsal placeholder positions, and the live top-three reveal. The official AKB notice is available as a full search-index excerpt but its historic detail URL now returns 404; contemporaneous press sources directly opened. Six sources, seven claims and seven group records; no individual member candidates, identities, member-years or date-presence facts.';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_date_evidence_facts = 2895; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H418'; summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = 6; summary.latest_batch_claims_added = 7; summary.latest_batch_group_events_added = 7; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_member_years_updated = 0; summary.latest_batch_member_year_names_updated = '';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = ''; summary.latest_batch_member_year_pairs = '';
summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {}; summary.latest_batch_member_event_candidates_counted = 0;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_topic_counts_by_member = {};
summary.latest_batch_counts = batchCounts; summary.latest_research_batch_counts = batchCounts;
summary.h418_sources_added = 6; summary.h418_claims_added = 7; summary.h418_group_events_added = 7; summary.h418_group_events_updated = 0;
summary.h418_member_event_candidates_added = 0; summary.h418_member_years_added = 0; summary.h418_member_years_updated = 0; summary.h418_identities_added = 0;
summary.h418_date_presence_facts_added = 0; summary.h418_runtime_changed = false; summary.h418_matrix_rows_added = 1;
summary.latest_research_batch_note = batchNote; summary.latest_batch = batchNote; summary.latest_batch_note = batchNote;

let validator = readText(paths.validator);
const h417Totals = "historyMatrix.counts.rows===405&&historyMatrix.counts.checks===404&&historyMatrix.counts.gap===387&&sources.length===1656&&claims.length===1689&&groupEvents.length===1244&&researchSummary.latest_research_batch==='H417'";
const h417ForwardTotals = "historyMatrix.counts.rows>=405&&historyMatrix.counts.checks>=404&&historyMatrix.counts.gap>=387&&sources.length>=1656&&claims.length>=1689&&groupEvents.length>=1244&&['H417','H418'].includes(researchSummary.latest_research_batch)";
need(validator.includes(h417Totals), 'Cannot find H417 exact totals to make forward-compatible.');
validator = validator.replace(h417Totals, h417ForwardTotals);
validator = validator.replace(/'H417'(?=\])/g, "'H417','H418'");
const h418Check = [
  "check('H418 preserves the 2016 NHK dream-profile selection, staged voting, age/time substitution and live result',()=>{",
  `  const src=${JSON.stringify(sourceIds)}.map(id=>sources.find(x=>x.id===id)),cls=${JSON.stringify(claimIds)}.map(id=>claims.find(x=>x.id===id));`,
  `  const announce=groupEvents.find(x=>x.id==='${eventIds[0]}'),ballot=groupEvents.find(x=>x.id==='${eventIds[1]}'),interim=groupEvents.find(x=>x.id==='${eventIds[2]}'),final=groupEvents.find(x=>x.id==='${eventIds[3]}'),age=groupEvents.find(x=>x.id==='${eventIds[4]}'),rehearsal=groupEvents.find(x=>x.id==='${eventIds[5]}'),live=groupEvents.find(x=>x.id==='${eventIds[6]}'),row=historyMatrix.rows.find(x=>x.id==='H418'),report=readFileSync(resolve(root,'${reportPath}'),'utf8');`,
  "  requireValue(src.length===6&&src[0]?.retrieval_status.includes('official_search_index_full_text_excerpt')&&src[1]?.retrieval_status.includes('producer_comments')&&src[2]?.retrieval_status.includes('midterm_report')&&src[3]?.retrieval_status.includes('final_selection')&&src[4]?.retrieval_status.includes('rehearsal')&&src[5]?.retrieval_status.includes('live_result'),'H418 must preserve the official retrieval limitation and directly opened contemporaneous reporting.');",
  "  requireValue(cls.length===7&&cls[0]?.claim.includes('今年叶えた夢')&&cls[0]?.claim.includes('有別')&&cls[1]?.claim.includes('12月16日')&&cls[2]?.claim.includes('沒有公開名次')&&cls[3]?.claim.includes('460,856票')&&cls[4]?.claim.includes('國中生')&&cls[5]?.claim.includes('暫定綵排')&&cls[6]?.claim.includes('山本彩第1'),'H418 claims must separate stated intent, vote routes, interim/final results, age eligibility, rehearsal and live outcome.');",
  "  requireValue(announce?.format?.broadcast_stage_places===48&&announce?.format?.eligible_member_count_official_wording==='300人以上'&&announce?.narrative_access?.player_profile_reading_assumed===false&&ballot?.voting_access?.app_window==='2016-12-08/2016-12-28'&&ballot?.voting_access?.data_broadcast_starts==='2016-12-16'&&ballot?.voting_access?.overseas_app_access_known===false,'H418 must keep the public dream-profile route and app/data-broadcast constraints without assuming player access.');",
  "  requireValue(interim?.format?.order_disclosed===false&&interim?.format?.list_size===48&&final?.result?.ranks_disclosed===false&&final?.result?.reported_total_ballots===460856&&final?.result?.total_means_unique_people===false,'H418 must preserve the unranked intermediate/final reveal and ballot count boundary.');",
  "  requireValue(age?.format?.selected_but_not_in_song_lineup_reported.includes('矢吹奈子')&&age?.format?.replacement_singers_reported.includes('北川綾巴')&&age?.format?.exact_legal_basis_reviewed===false&&rehearsal?.format?.actual_kouhaku_rank_used===false&&live?.format?.top_three?.[0]?.name_ja==='山本彩'&&live?.format?.top_three?.[2]?.name_ja==='島崎遥香','H418 must distinguish selected members from stage eligibility, placeholder rehearsal and immutable live results.');",
  "  requireValue(memberEvents.length===4428&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2895,'H418 must add no personal attendance, identity, member-year or date-presence claims.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('research-only')&&report.includes('海外')&&historyMatrix.counts.rows===406&&historyMatrix.counts.checks===405&&historyMatrix.counts.gap===388&&sources.length===1662&&claims.length===1696&&groupEvents.length===1251&&researchSummary.latest_research_batch==='H418'&&researchSummary.latest_batch_runtime_changed===false,'H418 totals and research-only boundary must reconcile.');",
  "});"
].join('\n');
need(validator.includes("check('H417 preserves the 2016 solo/Group Request Hour") && !validator.includes("check('H418 preserves the 2016 NHK"), 'Cannot find H417 insertion point or H418 validator already exists.');
validator = validator.replace("check('H417 preserves the 2016 solo/Group Request Hour", h418Check + "\ncheck('H417 preserves the 2016 solo/Group Request Hour");

const report = `# H418｜2016年「AKB48 夢の紅白選抜」：先讀成員的夢，再等直播揭榜

## 企劃不是六月總選舉的複製版

2016年11月24日，NHK公布紅白企劃：AKB48、SKE48、NMB48、HKT48、NGT48日本國內五團300人以上成員中，由視聽者選出48人登上年末舞台。成員先公開「今年叶えた夢」，讓觀眾認識她們這一年的目標與活動。NHK製作人同期解釋，這項企劃是紅白「夢を歌おう」主題下的夢想應援，與AKB48每年舉辦的單曲選拔總選舉有別。[共同通信系同期報道](https://tvfan.kyodo.co.jp/news/topics/1079225)；[AKB48官方公告搜尋索引全文摘錄](https://www.akb48.co.jp/news/detailpage/9427288)

官方舊頁目前可從搜尋索引讀到完整公告，但直開回傳404；因此本批保留這個來源限制，沒有假裝直接讀過已失效頁面。數量也按來源口徑寫作「300人以上」，不從後來不同日期的名冊倒推每個玩家看到的候選總數。

## 12月的選擇逐段展開

NHK紅白App於12月8日開始投票；12月15日先在東京ドームシティホール舉行的「第6回AKB48紅白対抗歌合戦」公布中間48人，名單按團體、五十音排序，沒有名次。這個名稱相近的AKB內部活動不能與大晦日NHK節目混成同一場。12月16日NHK數據放送投票加入，12月28日截止；12月29日的「Road to 紅白 スペシャル」公布最後48人但仍不揭排名，直到12月31日直播才公開次序。[ORICON中間公告與日程](https://www.oricon.co.jp/news/2083103/full/)

NHK製作人同期說明投票形式為「1端末、1投票」；ORICON也把智能手機／平板App寫成一個終端一票。這不能直接擴大解讀成數據放送也採完全相同的規則。ORICON報道最終共收到460,856票；這是票數，不是已核實的獨立投票人數，也沒有在本批拆成每個方法或成員的票數。裝置資格、住家收視、地方訊號、海外App使用條件及實際票務合併方法仍未知。

## 中間名單、年齡時段與綵排假站位

中間名單可以讓玩家開始留意一位原本不認識的成員，也可以只看名單不投票；被列入中間48人不保證最後入選。12月29日最終48人公布時，ORICON報道又留下另一條很具體的限制：AKB48節目排第31番，預計在21時後演出；矢吹奈子與田中美久雖入選，卻未進入該歌曲的歌唱隊形，由北川綾巴及惣田紗莉渚繰上。兩位年輕成員仍在較早的天童よしみ段落應援出演。資料要分開「入選」「可唱該段」「另一段公開出演」，不把其中一項覆蓋其他狀態。[ORICON最終名單與年齡時段報道](https://www.oricon.co.jp/news/2083875/full/)

12月30日綵排時，正式排名尚未公開；工作人員暫用6月總選舉次序安排站位，令指原莉乃暫時處於中心。報道轉述她認為結果未明，綵排很難按正式站位準備。這是一次有史料的「排練先用假名次」狀態，不是本番名次預告。[マイナビニュース綵排報道](https://news.mynavi.jp/article/20161230-a233/)

## 大晦日不是靜態榜單：名次在歌中公布

綵排報道介紹的流程是先唱「RIVER」，再用「フライングゲット」的音樂公布上位16人，之後由16人演出「君はメロディー」。12月31日當晚，日刊スポーツ記錄山本彩以第1名成為中心、指原莉乃第2、島崎遥香第3。報道把「1人1票だった」歸於指原本人，並記錄島崎說「もう悔いはない」；這些只是具名報道的個人公開反應，不能寫成全體粉絲的共識，也不能拿來取代正式App／數據放送規則。[マイナビニュース綵排流程](https://news.mynavi.jp/article/20161230-a233/)；[日刊スポーツ同日結果與發言](https://www.nikkansports.com/entertainment/akb48/news/1759515.html)

## 可轉成遊戲遭遇的原創分支（研究提案，未接runtime）

- **第一次認識成員**：玩家可先看一兩張「今年叶えた夢」公開資料，再決定投一票、繼續讀、只記住某個名字，或略過。資料沒有提供每位成員夢想原文時，遊戲不得代寫成真實自述。
- **設備與生活時間**：App開窗時可有手機但未必想投；12月16日後才可用數據放送的角色，取決於所在地接收、家中設備與本人是否能看電視。輪班者可能錯過12月31日直播，之後才從新聞、朋友談話或存檔回顧認識結果；後兩者作為玩家虛構途徑，不宣稱NHK提供了未核實的海外同步服務。
- **未成年人的家庭媒體**：學生可能要由家人決定大晦日看哪個節目、能否使用手機，也可以只在翌日聽同學談結果；不假設家長必定支持或反對。
- **結果帶出的新線索**：不論玩家有沒有投，舞台上公開揭榜都可能令其開始追蹤山本彩、指原莉乃、島崎遥香或另一位入選／未入選者。玩家的偏好是玩家自己的，不能改變歷史名次。
- **年齡與工作規則**：本次兩名成員因節目時段沒有唱該段，說明出場條件不只由名次決定。遊戲可以把資格、時段、交通、工作假期分開算，不把限制改寫為個人不足。

可略過、沒有裝置、無法收看、選擇不投、投票後忘記，或多年後才回看都應是平常分支，沒有懲罰。應援也不應以付費、熬夜或猜中結果作唯一「成功」標準。

## 驗收與缺口

- 已建7項群體事件：夢想介紹／投票窗口／中間公布／最終48人／年齡時段繰上／暫定綵排／直播揭榜。
- 新增6來源、7主張、7群體記錄、1列研究矩陣；新增成員候選0、身份0、人年0、日期presence 0。集體結果可以供全團同一歷史軸引用；本批沒有強迫每位參選者都產生獨立代表作或同一玩家感受。
- 歷史NHK官方公告的直頁已404；中間48名單及最終48完整個人名冊沒有逐一匯入；App／數據放送的完整資格、海外可用性、地方實際接收、不同方法合併票數未知。
- 紅白結果固定不變，玩家投票只改變自己的回憶和討論經驗。事件與故事內容仍是research-only；沒有runtime、存檔、replay或凍結v0.11更動。\n`;

const progressLine = '- [x] H418｜2016年NHK「AKB48 夢の紅白選抜」：新增6來源／7主張／7群體事件，記錄300人以上→48人、成員「今年叶えた夢」、App與數據放送分段投票、中間48不排名、最終名單、深夜時段繰上、六月總選站位作綵排假位置，以及直播歌中揭榜。官方公告舊頁直開404，只用官方搜尋索引全文摘錄並由同期媒體互證；460,856票不作獨立人數。新增成員候選／身份／人年／日期presence皆0；總庫1,662來源／1,696主張／1,251群體研究記錄／4,428成員候選；421身份／1,070已知人年（分母unknown）／2,895日期證據；矩陣406列／405 checks／388 gaps／16 partial／2 reference-only／0 full。指定研究驗收器424/424 PASS、0 FAIL。research-only，凍結v0.11不變。詳見[H418研究稿](docs/research/akb-2016-yume-kouhaku-selection-live-reveal-h418.md).';
const taskLine = '- [x] H418：查證NHK「夢の紅白選抜」的夢想介紹、App／數據放送投票、中間及最終名單、年齡時段替換、綵排假站位和直播揭榜。新增6來源／7主張／7群體事件；官方歷史頁直開404，保留搜尋索引來源層級；投票總量不是獨立人數，成員公開反應不泛化。成員人年／候選／runtime皆未改；詳見[H418研究稿](docs/research/akb-2016-yume-kouhaku-selection-live-reveal-h418.md).';
const debugLine = '- H418 adds six sources / seven claims / seven group records for the 2016 NHK 「AKB48 夢の紅白選抜」. It covers the public dream profiles and programme intent, app-first then data-broadcast voting, an unranked interim 48, final 48, age/time substitution, dummy rehearsal order and live rank reveal. The historical official notice is currently available only as a full search-index excerpt because its detail page returns 404; contemporaneous press reports were directly opened. The 460,856 figure is reported ballots, not unique voters. No member candidates, identities, person-years or date-presence facts; totals 1,662 sources / 1,696 claims / 1,251 group events / 4,428 candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 406 rows / 405 checks / 388 gaps / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 changes.';
const inventoryLine = '### H418｜2016年NHK「AKB48 夢の紅白選抜」投票與直播揭榜（S1659–S1664／C1690–C1696）\n- [AKB48官方公告索引全文摘錄](https://www.akb48.co.jp/news/detailpage/9427288)現可讀但原頁直開404；[共同通信系同期報道](https://tvfan.kyodo.co.jp/news/topics/1079225)直接記錄NHK製作人對夢想企劃、與AKB總選差異及投票方式的說明。\n- [ORICON中間公布](https://www.oricon.co.jp/news/2083103/full/)記App一端末一票、數據放送開始日、無排名中間48及日程；[ORICON最終名單](https://www.oricon.co.jp/news/2083875/full/)報總票數460,856和年齡時段繰上安排。票數不等同獨立投票者，後續各種收看／投票可及性未知。\n- [マイナビ綵排報道](https://news.mynavi.jp/article/20161230-a233/)記臨時借用六月總選名次排隊形及直播揭榜曲序；[日刊スポーツ本番報道](https://www.nikkansports.com/entertainment/akb48/news/1759515.html)記山本彩／指原莉乃／島崎遥香前三與各自被歸因的公開反應。\n- 七項群體事件、一列研究矩陣；無成員候選／人年／日期presence，research-only。詳見[H418研究稿](docs/research/akb-2016-yume-kouhaku-selection-live-reveal-h418.md)。';

let progress = readText('PROGRESS.md');
need(progress.includes('- [x] H417｜'), 'Cannot find H417 progress anchor.');
progress = progress.replace('- [x] H417｜', progressLine + '\n- [x] H417｜');
let handoff = readText('CODEX_HANDOFF.md');
need(handoff.includes('## Latest checkpoint — H417'), 'Cannot find H417 handoff checkpoint.');
handoff = handoff.replace('## Latest checkpoint — H417', '## Latest checkpoint — H418\n' + progressLine + '\n\n## Previous checkpoint — H417');
let debug = readText('DEBUG_HANDOFF.md');
need(debug.includes('## Current checkpoint — after H417'), 'Cannot find H417 debug checkpoint.');
debug = debug.replace('## Current checkpoint — after H417', ['## Current checkpoint — after H418', debugLine,
  '- Research-only. Do not edit runtime, saves, replay or frozen v0.11. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue deduplicated 2005–2026 event and member-year gaps; favour distinct public media/fan entry paths and keep group-shared work separate from member-year counts.'].join('\n') + '\n\n## Previous checkpoint — after H417');
let tasks = readText('TASKS.md');
need(tasks.includes('- [x] H417：'), 'Cannot find H417 task anchor.');
tasks = tasks.replace('- [x] H417：', taskLine + '\n- [x] H417：');
let inventory = readText('SOURCE_INVENTORY.md');
need(inventory.includes('### H417｜'), 'Cannot find H417 source inventory anchor.');
inventory = inventory.replace('### H417｜', inventoryLine + '\n\n### H417｜');
const insertAfterTitle = (content, line) => { const lines = content.split(/\r?\n/); need(lines.length > 1, 'Missing title line for status insertion.'); return lines[0] + '\n\n' + line + '\n\n' + lines.slice(1).join('\n'); };
const readme = insertAfterTitle(readText('README.md'), progressLine);
const researchReport = insertAfterTitle(readText('RESEARCH_REPORT.md'), progressLine);

const filesToBackup = [paths.sources, paths.claims, paths.events, paths.summary, paths.matrix, paths.validator,
  'PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const p of filesToBackup) copyFileSync(resolve(root, p), resolve(root, backupDir, p.replaceAll('/', '__')));
writeText('PROGRESS.md', progress); writeText('CODEX_HANDOFF.md', handoff); writeText('DEBUG_HANDOFF.md', debug);
writeText('TASKS.md', tasks); writeText('SOURCE_INVENTORY.md', inventory); writeText('README.md', readme); writeText('RESEARCH_REPORT.md', researchReport);
writeText(reportPath, report);
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeText(paths.validator, validator);
console.log(JSON.stringify({ batch: 'H418', backup: backupDir, batchCounts, totals: {
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: summary.member_event_candidates,
  identities: summary.unique_member_identity_records, known_member_years: summary.known_verified_member_year_records,
  date_facts: summary.member_date_evidence_facts, matrix: matrix.counts
} }, null, 2));

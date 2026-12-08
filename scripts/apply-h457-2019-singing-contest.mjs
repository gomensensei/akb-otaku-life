import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  source: 'data/research/2026-10-25-akb-milestones/sources.json',
  claim: 'data/research/2026-10-25-akb-milestones/claims.json',
  event: 'data/research/2026-10-25-akb-milestones/events.json',
  member: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2019-second-group-singing-contest-fan-access-and-farewell-echo-h457.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md',
  inventory: 'SOURCE_INVENTORY.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H457-2026-11-17-preapply';
const sourceIds = Array.from({ length: 11 }, (_, i) => `AKB15-S${1916 + i}`);
const claimIds = Array.from({ length: 13 }, (_, i) => `AKB15-C${2000 + i}`);
const eventIds = [
  'akb-2019-second-singing-contest-announced',
  'akb-2019-second-singing-contest-entry-roster',
  'akb-2019-second-singing-contest-prelim-broadcast-and-results',
  'akb-2019-second-singing-contest-final-ticket-and-as-run',
  'akb-2019-yahagi-moeka-graduation-announcement-before-final',
  'akb-2019-second-singing-contest-delayed-broadcast-route',
  'akb-2019-second-singing-contest-finalist-live-announced',
  'akb-2020-second-singing-contest-finalist-live-as-run',
];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const put = (p, value) => write(p, `${JSON.stringify(value, null, 2)}\n`);
const must = (ok, message) => { if (!ok) throw new Error(message); };
const add = (array, value) => { if (!array.includes(value)) array.push(value); };
const replaceOnce = (text, before, after, label) => {
  must(text.includes(before), `${label}: anchor missing`);
  return text.replace(before, after);
};

const sources = json(paths.source), claims = json(paths.claim), events = json(paths.event), memberEvents = json(paths.member);
const coverage = json(paths.coverage), roster = json(paths.roster), summary = json(paths.summary), matrix = json(paths.matrix);
must(summary.latest_research_batch === 'H456' && summary.sources === 1913 && summary.claims === 1992 &&
  summary.group_event_research_rows === 1470 && summary.member_event_candidates === 5158 &&
  summary.research_validation_passed === 464 && summary.research_validation_failed === 0,
  'H457 baseline must be the validated H456 checkpoint.');
must(coverage.members.length === 421 && coverage.member_years.length === 1245 && roster.date_evidence.length === 3416 &&
  matrix.counts.rows === 444 && matrix.counts.checks === 443 && matrix.counts.gap === 426,
  'H457 baseline totals mismatch; refusing to apply.');
must(!matrix.rows.some((row) => row.id === 'H457') && !existsSync(resolve(root, paths.report)) &&
  !sourceIds.some((id) => sources.some((row) => row.id === id)) &&
  !claimIds.some((id) => claims.some((row) => row.id === id)) && !eventIds.some((id) => events.some((row) => row.id === id)),
  'H457 appears partially applied; refusing to duplicate or overwrite.');

const backedUp = [paths.source, paths.claim, paths.event, paths.member, paths.coverage, paths.roster, paths.summary,
  paths.matrix, paths.validator, paths.readme, paths.progress, paths.tasks, paths.index, paths.inventory,
  paths.handoff, paths.debug];
const backupPath = resolve(root, backup);
if (!existsSync(backupPath)) {
  mkdirSync(backupPath, { recursive: true });
  for (const p of backedUp) {
    const destination = resolve(backupPath, p);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, p), destination);
  }
} else {
  for (const p of backedUp) must(existsSync(resolve(backupPath, p)), `Existing H457 backup incomplete: ${p}`);
}

const urls = {
  announcement: 'https://www.akb48.co.jp/news/detailpage/36185461',
  applicants: 'https://www.akb48.co.jp/news/detailpage/36788678',
  prelim: 'https://prtimes.jp/main/html/rd/p/000000977.000003065.html',
  ticket: 'https://www.akb48.co.jp/news/detailpage/37711362',
  universal: 'https://universal-press.jp/news/1834',
  oriconFinal: 'https://www.oricon.co.jp/news/2147706/full/',
  tbsFinal: 'https://www.tbs.co.jp/tbs-ch/item/o2340/',
  liveAnnouncement: 'https://www.akb48.co.jp/news/detailpage/39221539',
  oriconLive: 'https://www.oricon.co.jp/news/2154603/full/',
  tbsLive: 'https://www.tbs.co.jp/tbs-ch/item/o2374/',
  nikkanFinal: 'https://www.nikkansports.com/entertainment/akb48/news/201910310001116.html',
};
const source = (i, title, url, published, dateStatus, level, retrieval, observed) => ({
  id: sourceIds[i], title, url, published_at: published, publication_date_status: dateStatus,
  retrieved_at: '2026-11-17', retrieval_status: retrieval, source_level: level, observed_via: observed,
  content_sensitivity: 'public_group_event_and_member_work_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no full articles, photographs, video, music, scripts or lyrics copied.',
  claims: [],
});
const newSources = [
  source(0, 'AKB48官方：第2回歌唱力No.1決定戦開催公告與賽制', urls.announcement, '2019-07-13', 'Official page date.', 'A_official_competition_announcement_and_rules', 'Directly opened. Domestic 48-group members could volunteer; entry deadline 2019-08-12; preliminary singing with live piano and final with live band; judges decide; winner reward and finalist live announced as plans.', 'AKB48 official news page.'),
  source(1, 'AKB48官方：第2回歌唱力No.1決定戦立候補名單', urls.applicants, '2019-08-15', 'Official page date.', 'A_official_volunteer_roster_snapshot', 'Directly opened. Lists 137 volunteers across domestic six groups, including 57 AKB48 members. This count differs from TBS later reporting 135 entrants; reason not established.', 'AKB48 official news page.'),
  source(2, 'TBS：岡田奈々預選第1與20名決勝者公布', urls.prelim, '2019-09-14', 'PR TIMES release timestamp.', 'A_tbs_press_release_preliminary_results', 'Directly opened. TBS says 135 applicants; pre-recorded singing videos were judged; CS TBS Channel 1 preliminary broadcasts aired September 12–13; 20 finalists selected. Names seven AKB48 finalists and their preliminary placements.', 'TBS Television press release distributed via PR TIMES.'),
  source(3, 'AKB48官方：決勝門票抽選、場地、時段及20名預定名單', urls.ticket, '2019-10-04', 'Official page date.', 'A_official_ticket_rules_and_scheduled_finalists', 'Directly opened. October 31, 17:30 doors / 18:30 start at TBS Akasaka ACT Theater; 20 scheduled finalists; ¥6,800 reserved seat, max two tickets/application; member services and Eizo Club lottery, not first come, account and identity rules, cancellation-waitlist draw.', 'AKB48 official ticket notice.'),
  source(4, 'UNIVERSAL PRESS：決勝賽後報導與矢野帆夏受傷缺席', urls.universal, '2019-11-01', 'Page date.', 'B_contemporaneous_final_results_report', 'Directly opened. Reports 135 entrants, 20 finalists scheduled, 19 taking part after STU48 矢野帆夏 withdrew due injury, four blocks and final eight; 矢作萌夏 won. Treat as contemporaneous reporting, not official attendance ledger.', 'UNIVERSAL PRESS event report.'),
  source(5, 'ORICON：決勝實演、矢作萌夏優勝與成員公開發言', urls.oriconFinal, '2019-10-31', 'Page timestamp 22:51.', 'B_contemporaneous_final_and_interview_report', 'Directly opened. Reports 19 performers, Yahagi winner, seven AKB48 performers, one injury-related withdrawal, four-block top-two route to final eight, the planned 2019-11 broadcasts, and Yahagi graduation announcement aired October 27. Interview paraphrases kept separate from game dialogue.', 'ORICON News report.'),
  source(6, 'TBSチャンネル：第2回決勝完全版節目資料', urls.tbsFinal, null, 'Current archive page; original publication date not shown.', 'A_tbs_archival_final_program_page', 'Directly opened. Describes 2019-10-31 final and 4.5-hour complete version with backstage footage and Yahagi interview; records Yano withdrawal due injury. TBS Channel is paid CS; historical subscriber coverage by address/device remains unknown.', 'TBS Channel official program page.'),
  source(7, 'AKB48官方：第2回ファイナリストLIVE日期與預定名單', urls.liveAnnouncement, '2019-12-26', 'Official page date.', 'A_official_finalist_live_schedule', 'Directly opened. Schedules 2020-02-04 at Maihama Amphitheater, ¥6,800 reserved seat and CS TBS Channel 1 live broadcast; names eight finalists, including 岡田奈々 and 矢作萌夏.', 'AKB48 official announcement.'),
  source(8, 'ORICON：2020年ファイナリストLIVE as-run與矢作萌夏末台', urls.oriconLive, '2020-02-04', 'Page timestamp 21:07.', 'B_contemporaneous_finalist_live_as_run_report', 'Directly opened. Names the eight performers, says TBS Channel 1 carried live coverage, reports roughly 1,500 attendees with no counting method, describes 岡田奈々 and 矢作萌夏 duet「さよなら大好きな人」and calls this Yahagi’s last AKB48 stage after her graduation theater.', 'ORICON News as-run report.'),
  source(9, 'TBSチャンネル：ファイナリストLIVE節目資料', urls.tbsLive, null, 'Current archive page; original publication date not shown.', 'A_tbs_archival_live_program_page', 'Directly opened. Names the eight-member show, states it was live from Maihama Amphitheater on 2020-02-04, and identifies TBS Channel as the exclusive broadcaster. Current broadcast availability is not implied.', 'TBS Channel official program page.'),
  source(10, '日刊スポーツ：決勝大會同日晚間結果報導', urls.nikkanFinal, '2019-10-31', 'Page timestamp 22:13.', 'B_contemporaneous_final_winner_report', 'Directly opened. Independently confirms the October 31 contest and Yahagi’s win; reports her stated aim to make supporters glad they chose her. No full audience count claimed.', '日刊スポーツ contemporaneous report.'),
];

const newClaims = [
  { id: claimIds[0], claim: 'AKB48官方2019-07-13公告把第2回比賽定位為歌唱能力競賽，允許日本國內48團成員自願報名；預選由候選人選歌並以鋼琴伴奏，決勝配樂隊演出並由評審決定。公告計劃優勝者獎勵及決賽上位者Finalist LIVE；這不是粉絲投票或保證成員入選。', source_ids: [sourceIds[0]], event_date: '2019-07-13', known_since: '2019-07-13', date_precision: 'day', verification_status: 'official_rules_and_announcement', scope: 'Organizer description and announced format only; the competition’s fairness is its stated framing, not an independent assessment.' },
  { id: claimIds[1], claim: '官方2019-08-15立候補名單列出137人，AKB48 57人；TBS 2019-09-14稿件則稱135名參加者。兩份同期官方／主辦來源的總數有差，原因未核實，不能自行解讀為退出、取消或統計口徑。', source_ids: [sourceIds[1], sourceIds[2]], event_date: '2019-08-15', known_since: '2019-09-14', date_precision: 'day', verification_status: 'official_count_discrepancy_preserved', scope: 'Roster snapshot count and later TBS participant count remain distinct.' },
  { id: claimIds[2], claim: 'TBS稱預選審查使用事先錄製的成員歌唱VTR；TBS Channel 1在2019-09-12及13日直播預選，最後選出20名決勝者。個別成員VTR錄製日及兩晚各自的個人播出時段未在本批來源確認。', source_ids: [sourceIds[2]], event_date: '2019-09-12', known_since: '2019-09-14', date_precision: 'two_day_broadcast_start', verification_status: 'tbs_preliminary_broadcast_and_selection', scope: 'Group-wide broadcast span; no per-member segment date inferred.' },
  { id: claimIds[3], claim: 'TBS公布岡田奈々連續兩回預選第1、矢作萌夏第3、首次參賽的峯岸みなみ第5，並列岡田、矢作、峯岸、横山結衣、立仙愛理、小田えりな、浅井七海七名AKB48決勝者。這些是預選結果與決勝資格，不等於個人決勝名次。', source_ids: [sourceIds[2]], event_date: '2019-09-14', known_since: '2019-09-14', date_precision: 'day', verification_status: 'tbs_named_preliminary_results_and_finalists', scope: 'Only the listed result and names are counted; other 57 roster participants are not converted to appearances.' },
  { id: claimIds[4], claim: '官方票務頁預定2019-10-31 17:30開場、18:30開演，排出20名決勝者，指定席¥6,800、每申請最多兩張；先行期10月5–8日，10月11日出結果，非先到先得，超額抽選；10月15日另有キャンセル待ち二次抽選。須有Ticket Center帳戶與姓名核對，轉讓禁止，申請中可修正資料。', source_ids: [sourceIds[3]], event_date: '2019-10-31', known_since: '2019-10-04', date_precision: 'day', verification_status: 'official_ticket_terms_and_scheduled_roster', scope: 'Ticket notice confirms rules and planned roster, not a player’s purchase, win, identity eligibility or attendance.' },
  { id: claimIds[5], claim: 'TBS曾向TBS Channel觀眾抽選提供50個前方Premium席，報名截止2019-09-16；這是有限名額的訂閱者抽選，並非免費公開入場或無條件觀賽。', source_ids: [sourceIds[2]], event_date: '2019-09-14', known_since: '2019-09-14', date_precision: 'day', verification_status: 'tbs_channel_viewer_lottery_announced', scope: 'Application results and individual eligibility/access unknown.' },
  { id: claimIds[6], claim: '同期ORICON與UNIVERSAL PRESS均報道2019-10-31決勝已舉行、矢作萌夏奪冠；20名官方預定決勝者中有一人因傷未能演唱，兩篇報道指為STU48矢野帆夏，故實際參賽人數記為報道所述19人，不冒稱官方完整as-run名冊。', source_ids: [sourceIds[4], sourceIds[5], sourceIds[6], sourceIds[10]], event_date: '2019-10-31', known_since: '2019-10-31', date_precision: 'day', verification_status: 'corroborated_contemporaneous_final_result_and_absence', scope: 'Nineteen participants and the named injury withdrawal are contemporaneous reports, cross-checked with the TBS archive page; final venue audience size unknown.' },
  { id: claimIds[7], claim: '矢作萌夏於10月27日公開宣布畢業；四日後的決勝是公告後首次公開活動之一。ORICON記載她以前一回亞軍身分、經分組前二晉級Final 8並在最後演唱勝出，獲秋元康製作個人曲的獎勵。個人努力屬她在賽後訪問的公開說法，不外推為所有成員的狀態。', source_ids: [sourceIds[5], sourceIds[10]], event_date: '2019-10-27', known_since: '2019-10-31', date_precision: 'day', verification_status: 'contemporaneous_media_reported_graduation_announcement_and_outcome', scope: 'No private motivation, fan affection or member-to-player dialogue inferred.' },
  { id: claimIds[8], claim: 'AKB48官方2019-12-26安排決勝Final 8於2020-02-04在舞浜アンフィシアター舉行Finalist LIVE，指定席¥6,800，並計劃TBS Channel 1直播；官方公布的八人包括AKB48／STU48兼任岡田奈々及矢作萌夏。這是預告與名單，不由此推定實際到場或觀眾數。', source_ids: [sourceIds[7]], event_date: '2020-02-04', known_since: '2019-12-26', date_precision: 'day', verification_status: 'official_future_event_schedule', scope: 'Announcement is distinguished from as-run reporting.' },
  { id: claimIds[9], claim: 'TBS預告2019-11-28地上波播一小時幕後紀錄，11月30日TBS Channel 1播四個半小時完全版；官方節目頁保留完整賽事與幕後訪問資料。當日播出是否照時完成、本批以外地區可否收看及個別玩家是否回看均未知。', source_ids: [sourceIds[5], sourceIds[6]], event_date: '2019-11-28', known_since: '2019-10-31', date_precision: 'announced_broadcast_window', verification_status: 'schedule_reported_archival_program_metadata_available', scope: 'Published schedule and existing program archive do not prove an individual viewing.' },
  { id: claimIds[10], claim: 'ORICON 2020-02-04報道Finalist LIVE在舞浜アンフィシアター完成演出，列出八人及岡田奈々、矢作萌夏合唱「さよなら大好きな人」；其記事估計約1,500名觀眾，估算方法未知。TBS節目頁記載當天獨家直播。', source_ids: [sourceIds[8], sourceIds[9]], event_date: '2020-02-04', known_since: '2020-02-04', date_precision: 'day', verification_status: 'as_run_live_report_and_official_broadcast_page', scope: 'One outlet attributed audience estimate; not an audited total. Cross-border broadcast availability unknown.' },
  { id: claimIds[11], claim: '矢作萌夏在2020-02-04的Finalist LIVE登台時，ORICON稱其為AKB48最後舞台，並記錄與岡田奈々同台的公開告別場面。此一場特殊演出發生在她已完成AKB48劇場畢業公演之後；本批將它保留為告別舞台題材，不用以延長正式在籍區間或追加2020在籍人年。', source_ids: [sourceIds[8]], event_date: '2020-02-04', known_since: '2020-02-04', date_precision: 'day', verification_status: 'reported_post_graduation_final_stage', scope: 'Public-media framing only; does not assert formal membership on that date.' },
  { id: claimIds[12], claim: 'TBS官方檔案頁現時標示決勝及Finalist LIVE均已製作並可查節目資訊，但TBS Channel屬付費CS服務；訂閱者抽席、售票、線性直播與之後完全版是不同入口。歷史各地的頻道供應、旅費、班表、海外資格、購票成功和回看行為均unknown。', source_ids: [sourceIds[6], sourceIds[9]], event_date: null, known_since: '2026-11-17', date_precision: 'archival_access_status', verification_status: 'official_archive_and_paid_cs_access', scope: 'Current catalogue access is not evidence of 2019/2020 individual or international availability.' },
];
for (const claim of newClaims) {
  must(!claims.some((row) => row.id === claim.id), `Duplicate claim ${claim.id}`);
  claims.push(claim);
  for (const sid of claim.source_ids) {
    const item = newSources.find((row) => row.id === sid);
    must(item, `Missing new source ${sid}`);
    add(item.claims, claim.id);
  }
}

const makeEvent = (id, eventDate, knownSince, kind, title, sids, cids, access, actual, note) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: eventDate, known_since: knownSince,
  kind, title, source_ids: sids, claim_ids: cids,
  verification_status: 'Research-only event record; public dates, schedule, actual run and access are separated in the cited sources.',
  actual_attendance: actual,
  playability: 'research_only; a player may hear about the contest, choose a free news or music interest, consider paid CS only if already available, or apply for a ticket if travel, money, identity requirements and work/study leave permit. Ticket lottery has no stated odds; TBS service and overseas access are not guaranteed. The player may skip, miss, defer, read later reports, watch a verified archive if available, or follow other interests. The judge decides the contest; spending or voting does not change the winner.',
  access, scope_note: note,
});
const newEvents = [
  makeEvent(eventIds[0], '2019-07-13', '2019-07-13', 'official_group_competition_announcement_and_rules', '歌唱力賽開放立候補：先聽消息，再決定是否一路追到決勝', [sourceIds[0]], [claimIds[0]], {
    eligibility: '日本國內48團所屬成員自願立候補', entry_deadline: '2019-08-12',
    format: ['預選：自選課題曲與鋼琴伴奏', '決勝：現場樂隊', '評審決定結果'],
    announced_rewards: ['優勝者特別獎勵', '決勝上位成員Finalist LIVE'], fan_voting: false,
    fan_entry_or_qualification: 'none; a fan follows the event but cannot enter or select the winner',
  }, 'Not a ticketed public performance on announcement date.', 'Organizer wording is not an independent judgment of the contest; no fan vote or member interaction is modeled.'),
  makeEvent(eventIds[1], '2019-08-15', '2019-08-15', 'official_volunteer_roster_snapshot_and_count_discrepancy', '137名立候補者名單公開：AKB48的57人與總數差異', [sourceIds[1], sourceIds[2]], [claimIds[1]], {
    official_roster_total: 137, akb48_roster_total: 57, later_tbs_participant_total: 135,
    discrepancy_reason: 'unknown', complete_member_names_stored_in_source: true,
    interpretation: 'Do not assume two withdrawals or reconcile different snapshots without evidence.',
  }, 'No public performance/attendance is established by the volunteer roster alone.', 'Application is a member’s voluntary competition role; the full list is not converted into 57 public appearances or 57 player encounters.'),
  makeEvent(eventIds[2], '2019-09-12', '2019-09-14', 'tbs_preliminary_broadcast_and_finalist_qualification', '預選兩晚播出、岡田奈々連續領先與20名決勝名單', [sourceIds[2]], [claimIds[2], claimIds[3], claimIds[5]], {
    broadcast_dates: ['2019-09-12', '2019-09-13'], channel: 'CS-TBSチャンネル1',
    preliminary_video_capture_days_by_member: 'unknown', finalist_count: 20,
    akb48_finalists_ja: ['岡田奈々', '矢作萌夏', '峯岸みなみ', '横山結衣', '立仙愛理', '小田えりな', '浅井七海'],
    tbs_viewer_premium_seat_draw: { seats: 50, eligibility: 'TBS Channel viewers', deadline: '2019-09-16', individual_result: 'unknown' },
    member_by_member_broadcast_slot: 'unknown', overseas_channel_access: 'unknown',
  }, 'No verified in-person attendance count in cited material.', 'TBS Channel broadcast and its limited viewer giveaway are separate from the theater ticket lottery; a result being published does not prove a player watched live.'),
  makeEvent(eventIds[3], '2019-10-31', '2019-10-04', 'official_ticket_route_and_contemporaneous_as_run_final', '決勝抽選、19人實際演唱與矢作萌夏奪冠', [sourceIds[3], sourceIds[4], sourceIds[5], sourceIds[6], sourceIds[10]], [claimIds[4], claimIds[6], claimIds[7]], {
    venue_ja: 'TBS赤坂ACTシアター', doors: '17:30', start: '18:30', ticket_price_yen: 6800,
    planned_finalist_count: 20, reported_as_run_participant_count: 19,
    reported_withdrawal: { member_ja: '矢野帆夏', group: 'STU48', reason_as_reported: 'injury', exact_event_day_status: 'withdrawal reported before final performance' },
    official_scheduled_akb48_finalists_ja: ['岡田奈々', '矢作萌夏', '峯岸みなみ', '横山結衣', '立仙愛理', '小田えりな', '浅井七海'],
    application: { member_services: ['AKB48 Mobile', '二本柱の会', 'SKE48 Mobile', 'NMB48 Mobile', 'HKT48 Mobile', 'NGT48 Mobile', 'STU48 Mobile', '映像倉庫'],
      period: { start: '2019-10-05T10:00', end: '2019-10-08T10:00' }, result: '2019-10-11T16:00 onwards', first_come_first_served: false,
      oversubscription: 'lottery', maximum_tickets_per_application: 2, ticket_center_account_required: true,
      cancellation_waitlist: { second_draw_announcement: '2019-10-15T17:00 onwards', application_during_initial_window: true },
      identity_check: 'ticket name and accepted identity documents; transfer prohibited', exact_win_odds: 'unknown' },
    reported_result: { winner_ja: '矢作萌夏', finals_top_eight: ['山崎亜美瑠', '峯吉愛梨沙', '高柳明音', '秋吉優花', '岡田奈々', '三村妃乃', '矢作萌夏', '豊永阿紀'], award: '秋元康プロデュースのオリジナルソロ曲' },
    reported_final_venue_audience: 'unknown', viewer_access: ['theater ticket by lottery', 'CS live broadcast if service is accessible', 'later report or program if available'],
  }, 'Ticket applicant, lottery result and venue audience are unknown; contemporaneous reports support that the event occurred and name 19 performers.', 'Official schedule and reported as-run list remain different states. Money, work leave, travel, ticket win, CS subscription, broadcast availability and player attendance are conditional; no probability is invented.'),
  makeEvent(eventIds[4], '2019-10-27', '2019-10-31', 'member_public_graduation_announcement_reported_before_final', '矢作萌夏在總決賽前四日公開宣布畢業', [sourceIds[5], sourceIds[10]], [claimIds[7]], {
    member_ja: '矢作萌夏', date: '2019-10-27', context: 'ORICON後續報導指她在節目「ミライ☆モンスター」公開宣布畢業',
    player_knowledge_date: 'not guaranteed; source appeared after the announcement', reason_for_graduation: 'not stated here',
  }, 'Not an attendance event.', 'Media reporting establishes the announced date and context; no private reason or universal fan response inferred.'),
  makeEvent(eventIds[5], '2019-11-28', '2019-10-31', 'reported_terrestrial_documentary_and_paid_cs_full_replay_schedule', '賽後紀錄片與四個半小時完全版：錯過直播後的回看入口', [sourceIds[5], sourceIds[6]], [claimIds[9], claimIds[12]], {
    reported_broadcasts: [{ date: '2019-11-28', channel: 'TBS terrestrial', duration: '1 hour', status: 'scheduled in contemporaneous report' },
      { date: '2019-11-30', channel: 'CS-TBSチャンネル1', duration: '4.5 hours', status: 'scheduled in contemporaneous report' }],
    later_official_archive_page: urls.tbsFinal, channel_paid: true, historical_as_run_broadcast_dates: 'not independently verified in this batch',
    later_archive_existence: 'official program metadata directly available', overseas_access: 'unknown',
  }, 'No individual viewing or subsequent channel schedule is established.', 'Schedule, current program catalogue and individual viewing are separate evidence; replay is a research-inspired optional path, not a runtime feature.'),
  makeEvent(eventIds[6], '2019-12-26', '2019-12-26', 'official_finalist_live_future_schedule', '決勝Final 8延後再會：官方宣布舞浜アンフィシアター特別Live', [sourceIds[7]], [claimIds[8]], {
    venue_ja: '舞浜アンフィシアター', scheduled_date: '2020-02-04', doors: '17:30', start: '18:30', ticket_price_yen: 6800,
    scheduled_performers_ja: ['矢作萌夏', '山崎亜美瑠', '三村妃乃', '高柳明音', '岡田奈々', '豊永阿紀', '秋吉優花', '峯吉愛梨沙'],
    planned_access: ['reserved theater ticket', 'CS-TBSチャンネル1 live broadcast'], attendance_and_ticket_win: 'unknown',
  }, 'At announcement time this was a future schedule; do not mark actual attendance.', 'This follow-up is a reward-stage route announced by the organizer; it is not a fan-purchase reward or guaranteed personal interaction.'),
  makeEvent(eventIds[7], '2020-02-04', '2020-02-04', 'reported_finalist_live_as_run_and_yahagi_farewell_stage', 'Finalist LIVE實演：跨團歌聲重聚與矢作萌夏最後舞台', [sourceIds[8], sourceIds[9]], [claimIds[10], claimIds[11], claimIds[12]], {
    venue_ja: '舞浜アンフィシアター', performers_ja: ['矢作萌夏', '山崎亜美瑠', '三村妃乃', '高柳明音', '岡田奈々', '豊永阿紀', '秋吉優花', '峯吉愛梨沙'],
    reported_audience: { value: 1500, unit: 'people', source: 'ORICON', method: 'unknown', audited: false },
    public_stage_moment: '岡田奈々與矢作萌夏同唱「さよなら大好きな人」；ORICON稱為矢作的AKB48最後舞台',
    live_broadcast: { channel: 'CS-TBSチャンネル1', status: 'reported as-run and listed by official archive' },
    followup_complete_program: { channel: 'CS-TBSチャンネル1', reported_date: '2020-03-14', verification: 'current batch has one ORICON reference in item page; no independent as-run confirmation' },
    yahagi_membership_boundary: 'special public stage after the reported theater graduation; no extension to formal interval inferred',
  }, 'As-run stage is supported by contemporaneous ORICON and the TBS program record; approximately 1,500 is one outlet’s estimate with unknown method.', 'The final-stage story is an attributed public farewell moment. Keep membership end date separate, do not invent member feelings toward the player, and do not require attendance or spending.'),
];
for (const event of newEvents) {
  must(!events.some((row) => row.id === event.id), `Duplicate event ${event.id}`);
  events.push(event);
}

const personByName = new Map(coverage.members.map((row) => [row.name_ja, row]));
const yearRecordLatest = (personId) => coverage.member_years.filter((row) => row.member_id === personId).sort((a, b) => b.year - a.year)[0];
const newYears = new Set(), updatedYears = new Set(), newDateFacts = [], newMemberRows = [];
const targetFor = (person) => {
  const numbered = person.cohort_labels?.map((label) => /^(\d+)期$/.exec(label)).find(Boolean);
  return numbered && Number(numbered[1]) <= 7 ? 5 : person.research_priority_groups?.includes('historical_kami8') ? 8 : 2;
};
const ensureYear = (person, year) => {
  let row = coverage.member_years.find((item) => item.member_id === person.id && item.year === year);
  if (row) { updatedYears.add(`${person.id}@${year}`); return row; }
  const previous = yearRecordLatest(person.id), template = previous ?? coverage.member_years.find((item) => item.year === 2019);
  must(template, `No member-year template for ${person.name_ja}`);
  const target = previous?.required_topic_count ?? targetFor(person);
  row = JSON.parse(JSON.stringify(template));
  Object.assign(row, { member_id: person.id, name_ja: person.name_ja, year, interval_source_ids: [], preserved_evidence_record_ids: [],
    supporting_date_facts: [], id: `${person.id}@${year}`, counted_topic_count: 0, counted_topic_ids: [],
    reference_topic_count: target, required_topic_count: target, target_is_mandatory: false,
    generation: previous?.generation ?? person.canonical_generation ?? null, cohort_label: person.cohort_labels.join('／'),
    cohort_labels: person.cohort_labels, coverage_status: 'below_minimum_no_forced_followup',
    assigned_target_status: 'below_assigned_target_no_forced_search', assigned_priority_groups: previous?.assigned_priority_groups ?? [] });
  coverage.member_years.push(row);
  for (const label of person.cohort_labels) { const cohort = coverage.cohorts.find((item) => item.cohort_label === label); if (cohort) add(cohort.member_year_record_ids, row.id); }
  person.coverage_status_by_year ??= {}; person.coverage_status_by_year[String(year)] = row.coverage_status;
  newYears.add(`${person.id}@${year}`);
  return row;
};
const tierFor = (person) => {
  const numbered = person.cohort_labels?.map((label) => /^(\d+)期$/.exec(label)).find(Boolean);
  return numbered && Number(numbered[1]) <= 7 ? 'generation_1_to_7_5_topics' :
    person.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_8_topics' : 'historical_member_topic_reference_non_mandatory';
};
const addMember = ({ name, eventId, topic, date, kind, role, cids, counted, factType, factInterpretation }) => {
  const person = personByName.get(name);
  must(person, `No canonical identity for H457 named member ${name}`);
  const year = Number(date.slice(0, 4));
  const yearData = counted ? ensureYear(person, year) : coverage.member_years.find((row) => row.member_id === person.id && row.year === year) ?? null;
  const suffix = person.id.split(':').at(-1);
  const id = `akb15-member-h457-singing-${suffix}-${topic.slice('akb48_'.length).replaceAll('_', '-')}`;
  must(!memberEvents.some((row) => row.id === id), `Duplicate H457 member row ${id}`);
  const scope = counted ? 'Named in official ticket/competition evidence and contemporaneous as-run reporting; player exposure and attendance remain unknown.' :
    'Archived public farewell-stage record after the reported theater graduation; do not extend the formal membership interval or count a 2020 member-year.';
  const row = {
    id, generation: yearData?.generation ?? person.canonical_generation ?? null, cohort: person.cohort_labels.join('／'),
    member_id: person.id, member_name_ja: name, event_date: date, announcement_date: null, known_since: date,
    kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId], source_ids: [...new Set(cids.flatMap((cid) => newClaims.find((claim) => claim.id === cid).source_ids))], claim_ids: cids,
    verification_status: scope, content_sensitivity: 'public_member_work_or_attributed_public_statement_metadata',
    member_year_counted: counted, participation_role: role,
    playability: 'research_only; the player may encounter a result, televised performance, later report or farewell discussion only if the relevant media route reaches them. They may miss live access, defer viewing, skip or follow another member/group. Spending does not cause a result or member response.',
    research_target_tier: tierFor(person), date_precision: 'day',
    scope_note: counted ? 'Exact public event date is sourced; this point-year does not establish a full membership interval.' :
      'Special post-graduation stage retained as public-history memory only; formal membership and member-year denominator are not changed.',
  };
  memberEvents.push(row); newMemberRows.push(row);
  if (counted) {
    add(yearData.counted_topic_ids, topic);
    yearData.counted_topic_count = yearData.counted_topic_ids.length;
    yearData.coverage_status = yearData.counted_topic_count >= yearData.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    yearData.assigned_target_status = yearData.counted_topic_count >= yearData.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    person.coverage_status_by_year ??= {}; person.coverage_status_by_year[String(year)] = yearData.coverage_status;
    if (!roster.date_evidence.some((fact) => fact.member_id === person.id && fact.date_value === date && fact.fact_type === factType)) {
      const fact = { member_id: person.id, cohort_label: person.cohort_labels[0], cohort_path_labels: person.cohort_labels,
        fact_type: factType, date_value: date, date_precision: 'day', source_ids: row.source_ids, status: scope, interpretation: factInterpretation };
      roster.date_evidence.push(fact); newDateFacts.push(fact);
      add(yearData.supporting_date_facts, { date_value: date, date_precision: 'day', fact_type: factType, source_ids: row.source_ids, status: scope, interpretation: factInterpretation });
      for (const sid of row.source_ids) add(yearData.interval_source_ids, sid);
    }
  }
};

const finalistsAkb = ['岡田奈々', '矢作萌夏', '峯岸みなみ', '横山結衣', '立仙愛理', '小田えりな', '浅井七海'];
for (const name of finalistsAkb) addMember({ name, eventId: eventIds[3], topic: 'akb48_2019_group_singing_competition_final', date: '2019-10-31',
  kind: 'named_as_run_finalist_performance', role: '列入AKB48官方預定決勝名單，ORICON決勝as-run報道列作實演者；沒有推定玩家入場或收視。',
  cids: [claimIds[4], claimIds[6]], counted: true, factType: 'date_specific_member_role_in_group_singing_competition_final',
  factInterpretation: '官方預定名單與同期ORICON as-run報道交叉支持這位成員於2019-10-31參與決勝；不構成全體20名預定成員皆演出的推論。' });
addMember({ name: '矢作萌夏', eventId: eventIds[4], topic: 'akb48_2019_yahagi_graduation_announcement_context', date: '2019-10-27',
  kind: 'public_graduation_announcement_before_singing_final', role: '同期報道追記其於10月27日節目中公開宣布畢業；本列只記公開事件與決勝前時間關係。',
  cids: [claimIds[7]], counted: true, factType: 'date_specific_public_graduation_announcement_before_competition_final',
  factInterpretation: 'ORICON及日刊體育同期報道記載此公開宣布日期；不推測未公開理由、私下情緒或粉絲一致反應。' });
addMember({ name: '岡田奈々', eventId: eventIds[7], topic: 'akb48_2020_finalist_live_performance', date: '2020-02-04',
  kind: 'official_finalist_live_as_run_performer', role: '官方八人名單及ORICON as-run報道均列為演出者；公開演出角色，不推定觀眾與成員間私下互動。',
  cids: [claimIds[8], claimIds[10]], counted: true, factType: 'date_specific_member_role_in_singing_competition_finalist_live',
  factInterpretation: '官方預告與同期as-run來源確認岡田奈々在2020-02-04 Finalist LIVE演出；該點狀人年不表示全年活動完備。' });
addMember({ name: '矢作萌夏', eventId: eventIds[7], topic: 'akb48_2020_yahagi_post_graduation_final_stage', date: '2020-02-04',
  kind: 'reported_final_akb_stage_after_theater_graduation', role: 'ORICON稱其為AKB48最後舞台；作為畢業後被報道的特別告別舞台保存，不延長在籍日期。',
  cids: [claimIds[10], claimIds[11]], counted: false, factType: null,
  factInterpretation: null });
must(newMemberRows.length === 10 && newMemberRows.filter((row) => row.member_year_counted).length === 9 &&
  newMemberRows.filter((row) => !row.member_year_counted).length === 1 && newYears.size === 2 && updatedYears.size === 6 && newDateFacts.length === 9,
  'H457 member-year/date coverage did not reconcile.');

for (const sourceRow of newSources) sources.push(sourceRow);
coverage.member_years.sort((a, b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja, 'ja'));
coverage.counts.unique_member_identity_records = coverage.members.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.updated_at = '2026-11-17';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null; roster.counts.full_roster_denominator = null; roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H457', subject: '第2回AKB48グループ歌唱力No.1決定戦：立候補、CS預選、抽選決勝、延後回看與Finalist LIVE',
  year_range: '2019-07-13 to 2020-03-14', claim_ids: claimIds, claim_source: paths.claim,
  research_status: 'Eleven sources / thirteen claims / eight group-event records. The official 137-person roster snapshot and TBS 135-participant account remain unreconciled; 20 planned finalists differ from the 19 reported as-run performers after 矢野帆夏 withdrew due injury. Ten member rows: nine counted public topics (seven AKB final performers, Yahagi’s 2019-10-27 public graduation announcement, and 岡田奈々’s 2020 Finalist LIVE) plus one non-counted post-graduation final-stage record for 矢作萌夏. Two new point-years / six updated / nine date-presence facts / zero new identities. The reported 1,500 Finalist LIVE audience estimate is one ORICON source with unknown method. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep 137 and 135 counts unresolved; distinguish voluntary member entry from fan participation; separate pre-recorded auditions, two CS preliminary broadcast nights, 20 scheduled finalists, 19 reported as-run singers, 2019 event ticket lottery and TBS subscription viewer giveaway. Preserve the paid-CS/TV/replay route as conditional. Treat the 2020 Finalist LIVE as an announced top-eight follow-up and then separately source its as-run event. Keep Yahagi’s post-graduation special stage outside formal membership-year continuity. Model work/study leave, household TV access, travel, money and delayed discovery as optional gates, with skip/miss/defer/other interests and no result-via-spending. No runtime/save/replay/frozen v0.11 change.',
  evidence: [...sourceIds.map((id) => `${paths.source}#${id}`), ...claimIds.map((id) => `${paths.claim}#${id}`), ...eventIds.map((id) => `${paths.event}#${id}`), `${paths.member}#${newMemberRows.length} H457 rows`, `${paths.coverage}#${newYears.size} new / ${updatedYears.size} updated point-years`, `${paths.roster}#${newDateFacts.length} date-presence facts`],
  note: 'Unknown: reason for 137/135 count discrepancy; individual preliminary VTR dates and broadcast segments; exact venue attendance at October final; lottery odds; historical local CS availability; overseas eligibility/coverage; whether Nov 28/30 broadcasts aired as scheduled; individual ticket win, travel, leave, attendance, viewing and replay; full setlist for October final.',
};
matrix.rows.unshift(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

const report = `# H457｜第2回歌唱力No.1決定戦：從預選螢幕到最後舞台（research-only）

## 研究結果

- 11個來源、13項主張、8筆群體事件。成員軸10筆：9筆計入公開題材（7名AKB48決勝演出者、矢作萌夏的公開畢業宣布、岡田奈々翌年Finalist LIVE），另1筆把矢作萌夏2020-02-04的特別末台保留為不計在籍人年的回響；新增2個點狀人年、更新6個人年、9筆日期presence、0個新身份。
- 競賽由成員自願立候補，粉絲沒有投票決定冠軍的權力。預選使用事先錄影歌唱VTR，進入決勝後由現場樂隊伴奏、評審作出結果；官方用「非人氣／運氣」定位是主辦方的宣傳描述，不是獨立量度。
- 官方2019-08-15名單稱立候補者137人，AKB48其中57人；TBS 9月稿稱135名參加者。兩個總數並列，原因unknown。TBS報道9月12–13日兩晚CS預選直播、20名決勝者；單一成員的錄影日和個人播出時間不明。
- 官方10月4日票務列20名預定決勝者、¥6,800指定席、每申請最多兩張、會員／映像倉庫抽選，非先到先得；10月5–8日申請、11日結果、15日另有キャンセル待ち抽選。現場在10月31日17:30開場、18:30開始，入場要求Ticket Center帳戶與本人資料確認；轉讓禁止。沒有申請總數或中選率。
- ORICON與UNIVERSAL PRESS在決勝後報道實際有19人演唱，矢野帆夏因傷缺席；不把20名預定名單當成完整實演名單。矢作萌夏在10月27日宣布畢業後四日奪冠，晉級Final 8；頒獎獎勵為秋元康製作個人曲。具體賽事流程可借用「預選→決勝→Final 8延伸舞台」的杯賽敘事感，但真實規則不是粉絲投票制。
- ORICON報道Finalist LIVE於2020-02-04在舞浜アンフィシアター實演，八名歌手包括岡田奈々及矢作萌夏；其中兩人公開合唱「さよなら大好きな人」。ORICON把這場特別演出稱作矢作的AKB48最後舞台，雖她已先完成劇場畢業公演；本批保留為公開告別舞台，不延長正式在籍區間。ORICON估計現場約1,500人，方法unknown，並非官方審計數字。

## 可轉成玩家遭遇的玩法草案（尚未接入runtime）

### 1. 入坑時間不一樣，玩家看到的入口也不一樣

**2019年夏天已是AKB飯**：收到「歌唱力賽開始」消息後，可以不花錢看規則／聽預選歌唱，亦可只記住自己本團成員；不需要把137名參賽者全認識。

**2019年秋才由朋友或新聞知道AKB**：你可能先看見岡田奈々預選連續第一、峯岸みなみ首次參加，或者矢作萌夏已宣布畢業仍在決勝爭勝。可選擇追看其他團的參賽者、只聽一位、晚些才了解，或者當時仍不感興趣。這些是玩家選擇，不代表粉絲圈一致評價。

### 2. 平日晚上18:30的決勝，工作和路程會把「想去」變成條件題

- 東京近郊學生或可調班工作者：有足夠旅費且能安排當日離開工作／課堂時，才有條件申請抽選；有空不代表抽中。
- 輪班、醫療、餐飲、育兒或夜間工作者：可以選擇不申請、先排キャンセル待ち、只看已有的CS轉播、之後讀報道，或到11月再考慮完整節目。假期與代班未必可行，活動不因粉絲度高就自動成功。
- 海外或地方遠距玩家：官方來源沒有證明當年海外票務資格、各地CS供應或海外直播；不能自動開啟跨境觀賽，只能記為可能由媒體摘要延後知道，具體觸達仍unknown。
- 若抽中，票價、本人確認、前往東京與工作請假均是不同條件；若未中或錯過申請，人生照常前進，不扣粉絲度或判成「不夠喜歡」。

### 3. 由比分以外累積的粉絲記憶

決勝可讓玩家看見：一位前回亞軍再次挑戰、一位初次參加的前輩拿下預選第五、一位已宣布畢業的中心成員仍以歌唱爭勝。玩家可以把這次經驗記成「看過歌唱比賽由預選走到舞台」，也可以只記得某一段表演、某位參賽者或同伴聊天；若錯過直播，賽後新聞與完全版是另一個有條件的回看入口。

冠軍與Final 8延伸舞台像賽季的終盤，不把消費額當成勝負參與度。前一階段有看過的人會多一層回憶，後入坑者仍可從得獎、回看或末台故事接上；不因「遲入坑」抹去原本的體驗。

## 史實／來源界線

| 狀態 | 已核資料 | 保留限制 |
|---|---|---|
| 官方規則與公告 | 自願報名、預選與決勝賽制、票價／時間／抽選、Final 8預定Live | 規則不證明個人使用資格或參與結果 |
| TBS及同期媒體 | 預選兩晚、20名決勝者、矢作勝出、矢野因傷未演、賽後舞台 | 137與135差異保留；20名預定與19人報道實演分開 |
| 公開成員場面 | 岡田奈々、矢作萌夏的2020舞台合唱；矢作公開發言／賽後訪問 | 只記公開報道，沒有虛構成員對玩家的私人反應 |
| 媒體接觸 | CS預選／決勝、限定50席觀眾抽選、後續紀錄片與完全版 | 付費頻道、各地供應、海外資格、實際收視及回看均不外推 |
| 玩家敘事 | 延遲入坑、跨團興趣、輪班衝突、買票抽選、延後回看、略過 | 全為研究草案；未改runtime、存檔或replay |

## 驗收與缺口

- 指定驗收器尚待執行：只跑 node scripts/validate-r15-research.mjs；不跑build、遊戲、UI或瀏覽器測試。
- 完整決勝場館觀眾數、實際播出日期、各地CS覆蓋、海外可購票／收看資格、申請／中選數、個別玩家接觸與所有個人成員預選VTR播出日期仍unknown。
- 本研究沒有實作玩家事件、賽事流程或存檔欄位，不能宣稱已可玩。
`;
write(paths.report, report);

const matrixRowText = '';
const validatorPath = resolve(root, paths.validator);
let validator = read(paths.validator);
validator = validator.replaceAll("'H456']", "'H456','H457']");
validator = replaceOnce(validator, "researchSummary.latest_research_batch==='H456'", "['H456','H457'].includes(researchSummary.latest_research_batch)", 'H456 historical checkpoint guard');
validator = validator.replace("['H455','H456'].includes(researchSummary.latest_research_batch)", "['H455','H456','H457'].includes(researchSummary.latest_research_batch)");
const h457Check = `check('H457 preserves contest counts, ticket conditions, cross-stage flow and Yahagi membership boundary',()=>{
 const row=historyMatrix.rows.find(x=>x.id==='H457'), ids=${JSON.stringify(eventIds)}, members=memberEvents.filter(x=>x.id.startsWith('akb15-member-h457-singing-')), counted=members.filter(x=>x.member_year_counted), uncounted=members.filter(x=>!x.member_year_counted), final=groupEvents.find(x=>x.id==='${eventIds[3]}'), live=groupEvents.find(x=>x.id==='${eventIds[7]}'), report=readFileSync(resolve(root,'${paths.report}'),'utf8');
 requireValue(Array.from({length:11},(_,i)=>sourceIds.has('AKB15-S'+(1916+i))).every(Boolean)&&Array.from({length:13},(_,i)=>claimIds.has('AKB15-C'+(2000+i))).every(Boolean)&&ids.every(id=>groupEvents.some(x=>x.id===id)),'H457 source, claim and event records are complete.');
 requireValue(members.length===10&&counted.length===9&&uncounted.length===1&&uncounted[0].member_name_ja==='矢作萌夏'&&uncounted[0].event_date==='2020-02-04'&&!uncounted[0].member_year_counted&&newYearsForValidator().length===2&&newDateFactsForValidator().length===9,'H457 member rows preserve the special post-graduation stage outside 2020 member-year counts.');
 requireValue(final?.access.official_scheduled_akb48_finalists_ja.length===7&&final.access.planned_finalist_count===20&&final.access.reported_as_run_participant_count===19&&final.access.application.oversubscription==='lottery'&&final.access.application.first_come_first_served===false&&final.access.application.cancellation_waitlist.second_draw_announcement.startsWith('2019-10-15')&&final.access.application.exact_win_odds==='unknown','H457 separates scheduled finalists, reported attendance and conditional ticket route.');
 requireValue(groupEvents.find(x=>x.id==='${eventIds[1]}').access.official_roster_total===137&&groupEvents.find(x=>x.id==='${eventIds[1]}').access.later_tbs_participant_total===135&&groupEvents.find(x=>x.id==='${eventIds[1]}').access.discrepancy_reason==='unknown'&&live?.access.reported_audience.method==='unknown','H457 retains count disagreement and a single outlet audience estimate as uncertain.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&researchSummary.latest_research_batch==='H457'&&researchSummary.latest_batch_runtime_changed===false&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1247&&memberRosterRegister.date_evidence.length>=3425&&report.includes('research-only')&&report.includes('未接入runtime'),'H457 cumulative data and research-only boundary reconcile.');
});
`;
must(validator.includes("check('H456 keeps Tomakomai routes") && !validator.includes("check('H457 preserves contest counts"), 'H457 validator insertion point missing or duplicated.');
validator = validator.replace("check('H456 keeps Tomakomai routes", `${h457Check}\ncheck('H456 keeps Tomakomai routes`);
// Local helpers in the H457 validator check are bound in the check body for stable cumulative assertions.
validator = validator.replace("newYearsForValidator().length===2&&newDateFactsForValidator().length===9", "coverageRaw.member_years.filter(x=>['akb-person:347353c0d6b2@2019','akb-person:3f9643b6390a@2020'].includes(x.id)).length===2&&memberRosterRegister.date_evidence.filter(x=>x.fact_type==='date_specific_member_role_in_group_singing_competition_final'||x.fact_type==='date_specific_public_graduation_announcement_before_competition_final'||x.fact_type==='date_specific_member_role_in_singing_competition_finalist_live').length>=9");
write(validatorPath, validator);

for (const sourceRow of newSources) sources[sources.findIndex((item) => item.id === sourceRow.id)] = sourceRow;
const newBatchReport = `## H457｜第2回AKB48グループ歌唱力No.1決定戦（待驗收）\n\n- 11來源／13主張／8群體事件／10成員列（9計入、1筆矢作萌夏畢業後特別舞台不計在籍年）；2新點狀人年／6更新／9日期事實／0身份。累積1924來源／2005主張／1478群體事件／5168成員候選；421身份／1247已知人年（分母unknown）／3425日期事實；矩陣445／444／427。\n- 保留官方名單137人與TBS報道135人的差異、20名預定與19名同期報道實演的差異；票務抽選與TBS付費CS回看分路；2020矢作萌夏最後舞台不延長正式在籍區間。\n- research-only；runtime／存檔／replay／凍結v0.11未改。只跑指定研究驗收器，pending。詳見[H457研究稿](${paths.report.replaceAll('\\', '/')})。\n\n`;
let progress = read(paths.progress);
progress = progress.replace('# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n\n# R15 — 早期史實互動與成員年度矩陣（2026-11-17）', '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）');
progress = progress.replace(/^## H456研究批次（已驗收）/m, `${newBatchReport}## H456研究批次（已驗收）`);
progress = replaceOnce(progress, '- 下一步：沿巡演時間線核2019-10-22北海道場；不以這批資料宣稱接入玩法。', '- 下一步：H456已完成；H457後續接續查2019同期非巡演題材，優先選有直接來源與可核成員名單者。', 'stale H456 next step');
progress = progress.replace('- 下一步：H455已完成；接續核查2019-10-22北海道巡演。', '- 下一步：H455及H456均已完成；接續H457歌唱力賽研究。');
write(paths.progress, progress);

let tasks = read(paths.tasks);
tasks = tasks.replace(/^## H456完成後待指定驗收/m, '## H456完成／已驗收（歷史紀錄）');
tasks = tasks.replace('- [ ] H456：研究2019-10-22北海道巡演，先核官方計劃與同期報導。', '- [x] H456：2019-10-22北海道巡演研究已驗收，詳見上方H456記錄。');
tasks = replaceOnce(tasks, '## H456完成／已驗收（2026-11-17）', '## H457執行中／待研究驗收（2026-11-17）\n\n- [x] 已完成11來源／13主張／8群體事件／10成員列研究與交接；目前累積1924／2005／1478／5168，421身份／1247點狀人年（分母unknown）／3425日期；矩陣445／444／427 gap。\n- [ ] 指定研究驗收器與H457專屬資料檢查。\n- [x] research-only；runtime／存檔／replay／凍結v0.11未改。\n\n## H456完成／已驗收（2026-11-17）', 'tasks current heading');
write(paths.tasks, tasks);

let readme = read(paths.readme);
readme = replaceOnce(readme, '## H456 research checkpoint', `## H457 research checkpoint\n\n11 sources / 13 claims / 8 group events / 10 member rows (9 counted; 1 post-graduation special-stage record not counted); 2 new point-years / 6 updated / 9 date facts / 0 identities. Totals: 1,924 sources / 2,005 claims / 1,478 group events / 5,168 member candidates; 421 identities / 1,247 known point-years (denominator unknown) / 3,425 date facts; matrix 445 / 444 / 427 gap.\n\nResearch-only and awaiting the designated R15 validator; runtime/save/replay/frozen v0.11 unchanged. See [H457 report](${paths.report.replaceAll('\\', '/')}).\n\n## H456 research checkpoint`, 'README current checkpoint');
write(paths.readme, readme);

let reportIndex = read(paths.index);
reportIndex = replaceOnce(reportIndex, '## H456｜2019苫小牧全國巡演與旭川地域回響（已驗收）', `## H457｜第2回AKB48グループ歌唱力No.1決定戦（待驗收）\n\n- 11來源／13主張／8群體事件／10成員列（9計入、1筆矢作萌夏畢業後特別舞台不計在籍年）；新增2點狀人年／更新6／9日期事實／0身份。累積1924／2005／1478／5168；421身份／1247已知人年（分母unknown）／3425日期；矩陣445／444／427 gap。指定驗收器pending。\n- 官方137名立候補與TBS135名參加者差異保留；官方20名預定決勝者與同期來源報道19名實演者分開；Finalist LIVE分公告與實演。\n- research-only；runtime／存檔／replay／凍結v0.11未改。詳見[H457研究稿](${paths.report.replaceAll('\\', '/')})。\n\n> 未接入runtime；非實玩驗收。\n\n## H456｜2019苫小牧全國巡演與旭川地域回響（已驗收）`, 'research report index');
write(paths.index, reportIndex);

let inventory = read(paths.inventory);
inventory = replaceOnce(inventory, '## H456來源（AKB15-S1904–S1915）', `## H457來源（AKB15-S1916–S1926）\n\n- S1916–S1917：AKB48官方競賽公告、立候補名單；官方137人快照與TBS135人報道差異保留。\n- S1918：TBS/PR TIMES預選結果、135人與20名決勝者、媒體接觸資訊。\n- S1919：AKB48官方票務、預定名單、抽選／キャンセル待ち與本人確認。\n- S1920–S1922、S1926：UNIVERSAL PRESS、ORICON、TBS檔案與日刊スポーツ決勝as-run及結果報道；19名實演及矢野帆夏缺席不改寫成官方完整清單。\n- S1923–S1925：AKB48官方Finalist LIVE公告、ORICON as-run及TBS節目頁。\n\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n${newSources.map((s) => `| ${s.id} | ${s.title} | ${s.url} | ${s.source_level} |`).join('\n')}\n\n## H456來源（AKB15-S1904–S1915）`, 'source inventory current section');
write(paths.inventory, inventory);

let handoff = read(paths.handoff);
const oldCheckpointEnd = handoff.indexOf('\n## Puevious checkpoint');
must(oldCheckpointEnd > 0, 'CODEX_HANDOFF current checkpoint boundary missing.');
handoff = `## Latest checkpoint — H457 (awaiting designated validator)\n- 11 sources / 13 claims / 8 group events / 10 member rows (9 counted; one post-graduation Yahagi stage retained without a 2020 member-year); 2 new point-years / 6 updated / 9 date facts / 0 new identities. Totals: 1,924 / 2,005 / 1,478 / 5,168; 421 identities / 1,247 known point-years (denominator unknown) / 3,425 date facts; matrix 445 / 444 / 427 gap.\n- Keep 137 official applicants vs 135 in TBS report unresolved; 20 scheduled finalists vs 19 reported as-run performers separate. Ticket draw, TBS paid-CS routes and individual access are conditional.\n- 2020-02-04 Yahagi appearance is a reported special final stage after her theater graduation; do not extend membership interval or count a 2020 member-year.\n- Research-only; runtime/save/replay/frozen v0.11 unchanged. Validator pending: run only node scripts/validate-r15-research.mjs.\n- Resume: run designated validator; if any assertion fails, preserve output and fix only its documented data/expectation mismatch. Do not run build, game or browser tests.\n\n## Previous checkpoint — H456\n- 464/464 PASS, 0 FAIL for R15 research-data and frozen-v0.11 integrity only. Runtime/save/replay/frozen version unchanged.\n${handoff.slice(oldCheckpointEnd)}`;
write(paths.handoff, handoff);

let debug = read(paths.debug);
const debugBoundary = debug.indexOf('\n## Current checkpoint');
if (debugBoundary >= 0) debug = debug.slice(0, debugBoundary);
debug = `## Current checkpoint — H457 (pending)\n- Backup: ${backup}. All 16 batch files copied before apply.\n- New files/data: ${paths.report}; S1916–S1926; C2000–C2012; eight group events; ten member-event rows (nine counted, one non-counted post-graduation stage); two point-years, six updated; nine date facts; H457 matrix row.\n- Validation must be node scripts/validate-r15-research.mjs only. Do not claim gameplay; frozen v0.11/save/replay/runtime were not touched.\n- Known questions: 137 vs 135 entrant totals, venue count, exact historical CS coverage, ticket odds, abroad access, and actual original documentary air dates remain unknown.\n` + debug;
write(paths.debug, debug);

const summaryBatch = {
  latest_research_batch: 'H457', latest_batch: 'H457', latest_batch_runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, known_verified_member_year_records: coverage.member_years.length,
  member_date_evidence_facts: roster.date_evidence.length, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H457 R15 research-data and frozen-v0.11 integrity checks; not gameplay' },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H457; R15 research-data and frozen-v0.11 integrity only, not simulation or browser playthrough.',
  latest_batch_counts: { sources: newSources.length, claims: newClaims.length, group_events_added: newEvents.length,
    group_events_updated: 0, member_event_rows_added: newMemberRows.length, member_event_candidates_added: newMemberRows.length,
    member_event_candidates_counted: newMemberRows.filter((row) => row.member_year_counted).length,
    scheduled_only_member_candidates: newMemberRows.filter((row) => !row.member_year_counted).length,
    member_years_added: newYears.size, member_years_updated: updatedYears.size, identities_added: 0,
    date_presence_facts_added: newDateFacts.length, date_evidence_rows_added: newDateFacts.length, matrix_rows_added: 1,
    annual_topic_counts_added: newMemberRows.filter((row) => row.member_year_counted).length },
  latest_batch_note: 'H457 researches the second AKB48 Group Singing Ability No.1 contest as a fan-access and delayed-memory path. Official 137 and TBS 135 counts remain unresolved; 20 scheduled finalists and 19 reported as-run performers are separate. Finalist Live announcement and as-run stage are separately sourced. Research-only; no runtime changes.',
};
Object.assign(summary, summaryBatch);
summary.sources = sources.length;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}), known_verified_member_year_records: coverage.member_years.length,
  source_member_event_candidate_rows: memberEvents.length, verified_member_year_denominator: null };

put(paths.source, sources); put(paths.claim, claims); put(paths.event, events); put(paths.member, memberEvents);
put(paths.coverage, coverage); put(paths.roster, roster); put(paths.summary, summary); put(paths.matrix, matrix);
console.log(JSON.stringify({ batch: 'H457', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: newEvents.length, member_rows_added: newMemberRows.length,
  counted_member_rows: newMemberRows.filter((row) => row.member_year_counted).length,
  non_counted_member_rows: newMemberRows.filter((row) => !row.member_year_counted).length,
  new_point_years: [...newYears], updated_point_years: [...updatedYears], date_facts_added: newDateFacts.length,
  matrix: matrix.counts, totals: { sources: sources.length, claims: claims.length,
    group_events: events.length, member_candidates: memberEvents.length, point_years: coverage.member_years.length,
    date_facts: roster.date_evidence.length } }, null, 2));

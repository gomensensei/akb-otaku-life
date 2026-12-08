import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const addExact = (rows, row, label) => {
  const existing = rows.find((candidate) => candidate.id === row.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} differs; inspect before applying`);
    return false;
  }
  rows.push(row);
  return true;
};

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const staged = read(`${chronology}/staged-members.json`);
const discoveries = read(`${pack}/member-discoveries.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const people = [...staged, ...discoveries];
const byName = new Map(people.map((person) => [person.name_ja, person]));
const person = (name) => {
  const found = byName.get(name);
  if (!found) throw new Error(`Missing canonical or source-backed member identity for ${name}`);
  return found;
};

const sourceRows = [
  { id:'AKB15-S690', title:'AKB48官方：2013年第五回總選舉候選人、64個排名席位與投票條件', url:'https://www.akb48.co.jp/news/detail.php?id=10848', published_at:'2013-05-12', source_level:'A_official_election_rules_and_roster_directly_opened', observed_via:'直接開啟官方概要更新：總選決定32nd單曲及c/w合計64名；截至5月11日列246名立候補者，包括AKB72、SKE63、NMB63、HKT39、JKT1、SNH2及卒業成員6名；投票期5月21日10時至6月7日15時，列12種投票資格，含「さよならクロール」通常盤／劇場盤serial。團隊標記按4月7日立候補時狀態。', claims:['AKB15-C684','AKB15-C685'] },
  { id:'AKB15-S691', title:'AKB48官方：2013總選舉投票頁及手機合約票數限制', url:'https://www.akb48.co.jp/sousenkyo/32ndsingle/vote.html', published_at:'2013-05-21', source_level:'A_official_ballot_page_directly_opened', observed_via:'直接開啟官方投票頁：列2013-05-21 10:00至06-07 15:00的期間，展示AKB／SKE／NMB／HKT手機會籍及官方smartphone app等資格，並說各官方手機網站每一手機合約一票；不能據此推定每個人只有一張總票或可無限投票。', claims:['AKB15-C685'] },
  { id:'AKB15-S692', title:'AKB48官方：日產體育場雙部制Super Festival、票價及雨天規則', url:'https://www.akb48.co.jp/news/detail.php?id=10310', published_at:'2013-03-27', source_level:'A_official_event_announcement_directly_opened', observed_via:'直接開啟官方公告：2013-06-08日產スタジアム15:00預定AKB48 Group live、17:30為32nd總選舉開票，票價7,800日圓並列雨天決行。這是現場套票資訊與公告，不代表玩家買票、能出行或實際天氣。', claims:['AKB15-C686'] },
  { id:'AKB15-S693', title:'AKB48官方：5月22日總選舉速報與柴田阿弥暫列第8', url:'https://www.akb48.co.jp/news/detailpage/10991', published_at:'2013-05-22', source_level:'A_official_preliminary_result_directly_opened', observed_via:'直接開啟官方速報：指原莉乃28,563票第1、渡辺麻友14,885票第2、大島優子14,000票第3；柴田阿弥11,530票第8。官方明言是2013-05-22時點速報，非最終結果。', claims:['AKB15-C687','AKB15-C693'] },
  { id:'AKB15-S694', title:'AKB48官方：Google+與YouTube選舉支持留言企劃', url:'https://www.akb48.co.jp/news/detail.php?id=11201', published_at:'2013-06-04', source_level:'A_official_fan_participation_program_directly_opened', observed_via:'直接開啟官方公告：6月8日17:15起以Google+配合YouTube直播特別企劃，募集文字／相片及5–15秒YouTube祝福影片；帳戶名稱會同留言一同顯示，公告明言不是所有投稿都會被節目採用。是用戶生成內容活動規則，不是成員逐一看見或回覆每名玩家。', claims:['AKB15-C690'] },
  { id:'AKB15-S695', title:'AKB48官方博客：投票截止、富士電視台開票直播與官方結果更新', url:'https://ameblo.jp/akihabara48/entry-11546978504.html', published_at:'2013-06-07', source_level:'A_official_media_schedule_and_vote_closure_directly_opened', observed_via:'直接開啟官方博客：6月7日15時投票結束；6月8日富士電視台18:30–23:10播出特別節目，節目時間可能依電視台變更；AKB官方PC及各團mobile網站會逐步更新結果。公告未證明個別地區收視或上網成功。', claims:['AKB15-C691'] },
  { id:'AKB15-S696', title:'AKB48官方：第5回總選舉完整投票結果', url:'https://www.akb48.co.jp/sousenkyo/32ndsingle/result.php', published_at:'2013-06-08', source_level:'A_official_final_result_archive_directly_opened', observed_via:'直接開啟官方結果頁：指原莉乃第1位150,570票、 大島優子第2位136,503、渡辺麻友第3位101,210；最終64位中平嶋夏海以「卒業メンバー」列第62位。結果頁列16位選拔、17–32 Under Girls、33–48 Next Girls、49–64 Future Girls。', claims:['AKB15-C688','AKB15-C692','AKB15-C693'] },
  { id:'AKB15-S697', title:'ORICON同期報道：2,646,847總票數、CD首週銷售及日產活動媒體規模', url:'https://www.oricon.co.jp/news/2025446/full/', published_at:'2013-06-09', source_level:'B_contemporary_entertainment_report_directly_opened', observed_via:'直接開啟6月9日報道：寫總投票數2,646,847、上一屆1,384,122；另把「さよならクロール」初週銷售報為176.3萬枚，提到劇場盤此次附投票權。報道數字與計票結果屬同期媒體口徑；投票數不是獨立投票者數，也不等於推し的人數。', claims:['AKB15-C689'] },
  { id:'AKB15-S698', title:'Billboard JAPAN同期報道：指原莉乃得冠與大島優子公開支持', url:'https://www.billboard-japan.com/d_news/detail/12975/2', published_at:'2013-06-08', source_level:'B_contemporary_entertainment_report_directly_opened', observed_via:'直接開啟6月8日報道：記錄指原莉乃表示「我不會令AKB48崩壞」並承諾努力；報道引述大島優子說會與渡辺麻友在兩側支持她。只記這場記者會中被報道的公開說法，不推為成員間私交或所有粉絲觀感。', claims:['AKB15-C692'] },
  { id:'AKB15-S699', title:'シネマトゥデイ同期報道：柴田阿弥由速報第8到最終第17、峯岸みなみ第18', url:'https://www.cinematoday.jp/news/N0053708', published_at:'2013-06-08', source_level:'B_contemporary_entertainment_report_directly_opened', observed_via:'直接開啟6月8日18:52報道：記速報第8的柴田阿弥最後第17並成為Under Girls Center；峯岸みなみ以研究生身分第18。數字與官方速報／最終結果頁交叉核對；「逆轉」只描述兩個公開排名的差值，不推測投票原因或本人感受。', claims:['AKB15-C693'] },
  { id:'AKB15-S700', title:'AKB48官方：秋葉原總選舉博物館期間、年齡票價與候選海報', url:'https://www.akb48.co.jp/news/detail.php?id=11266', published_at:'2013-06-09', source_level:'A_official_museum_and_ticket_notice_directly_opened', observed_via:'直接開啟官方公告：選拔總選舉Museum於6月4–16日在ベルサール秋葉原開放；高中生以上1,500日圓、中學生以下1,000日圓，包含可選推し成員海報；停留最長兩小時。6月10日起再售最終選拔16人海報。這是當時的限時實體活動與價錢。', claims:['AKB15-C694'] },
  { id:'AKB15-S701', title:'ORICON同期報道：第五回總選舉64名最終結果表及多處票數差異', url:'https://contents.oricon.co.jp/news/2025436/full/', published_at:'2013-06-08', source_level:'B_contemporary_entertainment_result_list_directly_opened', observed_via:'直接開啟2013-06-08 21:21發布的同期64名名次表，並與AKB官方最終結果交叉核對。逐項核對發現第36、52、54、56、59及61位票數不同；ORICON第56位岩佐美咲列15,638，官方結果為12,638。其餘名次也以官方結果頁為準，不把ORICON列表當作已逐項驗證的結果資料。', claims:['AKB15-C688'] },
];

const claimRows = [
  { id:'AKB15-C684', claim:'AKB48官方5月12日更新的第五回總選概要以立候補名單計246名：AKB48 72、SKE48 63、NMB48 63、HKT48 39、JKT48 1、SNH48 2及卒業成員6名；64個名次分為選拔16、Under Girls 16、Next Girls 16、Future Girls 16。團隊表記按4月7日立候補時資訊，不等於玩家認識或支持每個團隊。', source_ids:['AKB15-S690'], event_date:'2013-05-12/2013-06-08', known_since:'2013-05-12', verification_status:'Official event overview directly opened; roster totals sum to 246 and outcome categories to 64.', scope:'Keep AKB, sister-group, overseas-group and former-member candidates in one shared ballot event; do not turn the list into 246 mandatory personal scenes.' },
  { id:'AKB15-C685', claim:'官方規則列12種投票資格，投票期為2013-05-21 10:00至06-07 15:00，包括「さよならクロール」通常盤／劇場盤serial及不同團體會籍、app與部分付費影音會員；官方投票頁另寫每一手機合約在各官方手機網站一票。這些路徑條件不同，不能把總票數換算成獨立粉絲或人均票數。', source_ids:['AKB15-S690','AKB15-S691'], event_date:'2013-05-21/2013-06-07', known_since:'2013-05-12', verification_status:'Official overview and ballot page directly opened; route count and mobile-contract caveat retained.', scope:'A player may use an already eligible route, buy a release if it fits their means, cast no vote, or learn the rules only after voting closes.' },
  { id:'AKB15-C686', claim:'官方公告把2013-06-08日產スタジアムSuper Festival安排為15:00預定AKB48 Group live、17:30總選開票，票價7,800日圓並雨天決行。這是一張套票與兩部制安排；交通、住宿、休假、入場和當日天氣仍是不同條件，公告不證明任何玩家曾到場。', source_ids:['AKB15-S692'], event_date:'2013-03-27/2013-06-08', known_since:'2013-03-27', verification_status:'Official event notice directly opened; schedule, announced price and rain-or-shine term transcribed.', scope:'On-site choice requires a feasible trip and schedule; a remote player can follow approved broadcast or updates, or ignore the live event.' },
  { id:'AKB15-C687', claim:'AKB官方5月22日速報把指原莉乃列第1、渡辺麻友第2、大島優子第3；柴田阿弥當時列第8。這是投票中途速報，非最終排名；訊息可以先經同學、報紙或劇場現場傳到玩家身邊。', source_ids:['AKB15-S693'], event_date:'2013-05-22', known_since:'2013-05-22', verification_status:'Official preliminary 1–64 result directly opened; exact listed values belong to the May 22 snapshot.', scope:'Do not make the player’s own guess, vote or awareness necessary for the preliminary-result event to occur.' },
  { id:'AKB15-C688', claim:'AKB48官方最終結果頁記錄指原莉乃以150,570票第1，大島優子136,503票第2，渡辺麻友101,210票第3；64位中包括平嶋夏海（已卒業成員）第62。這是排名結果，不是對成員價值或每名玩家支持對象的評價。', source_ids:['AKB15-S696','AKB15-S701'], event_date:'2013-06-08', known_since:'2013-06-08', verification_status:'Official final result is primary; spot checks of the contemporaneous ORICON 64-name table found six vote-count discrepancies at ranks 36, 52, 54, 56, 59 and 61, so the media list is not transcribed as the result.', scope:'A new HKT48 follower, a long-time AKB fan, or a former-member fan may each encounter the same results through a different personal frame.' },
  { id:'AKB15-C689', claim:'ORICON於2013-06-09報道本屆總投票數2,646,847，上一屆為1,384,122；同篇報道把「さよならクロール」初週銷售報為176.3萬枚，並指出劇場盤本屆附投票權。票是多種資格與CD serial累積的計數單位，不等於獨立投票者、獨立粉絲、現場觀眾或某一成員的私人人氣。', source_ids:['AKB15-S697'], event_date:'2013-06-08/2013-06-09', known_since:'2013-06-09', verification_status:'Contemporary ORICON report directly opened; vote totals, CD sales and time windows retained as separate reported measures.', scope:'Use the scale as a news hook, never as a target for the player to spend toward or as a love meter.' },
  { id:'AKB15-C690', claim:'官方於6月4日邀請粉絲向候選成員提交Google+文字／圖片或YouTube 5–15秒短片，6月8日17:15起的特別節目可能選取部分內容；公告說投稿帳戶名會在節目顯示，並明言不會展示全部投稿。參加者需考慮公開署名與時間，沒有投稿也完全不影響投票資格或粉絲身分。', source_ids:['AKB15-S694'], event_date:'2013-06-04/2013-06-08', known_since:'2013-06-04', verification_status:'Official fan-participation notice directly opened; format, times, visible account names and non-guaranteed inclusion recorded.', scope:'The player can make a brief public message, draft and decide against posting, watch only, or encounter a friend’s submission later.' },
  { id:'AKB15-C691', claim:'官方博客於6月7日記錄15時投票截止，公布翌日富士電視台18:30–23:10直播特別節目，並稱官方PC與各團mobile網站將更新結果；電視台可能調整播出時間。這些是日本的當時媒體路線，不證明海外電視／網路區域可用，也不要求玩家全程收看。', source_ids:['AKB15-S695'], event_date:'2013-06-07/2013-06-08', known_since:'2013-06-07', verification_status:'Official voting-closure and media notice directly opened; broadcast schedule caveat retained.', scope:'A student, night-shift worker, overseas household or viewer with limited data may catch one result, use text updates, or miss the broadcast.' },
  { id:'AKB15-C692', claim:'Billboard JAPAN同期報道引述指原莉乃在得冠後說會努力、不會令AKB48崩壞，並記大島優子公開表示會與渡辺麻友支持她。這些是記者會中的具名公開說話，不延伸成成員私下關係、永恆盟約或全體粉絲共同情緒。', source_ids:['AKB15-S698','AKB15-S696'], event_date:'2013-06-08', known_since:'2013-06-08', verification_status:'Contemporary report directly opened; two attributed public statements kept within the event context.', scope:'The player may feel surprised, relieved, amused, uninterested or learn the quote years later; no single response is compulsory.' },
  { id:'AKB15-C693', claim:'官方速報列柴田阿弥第8，最終頁列第17；シネマトゥデイ同期報道稱她因此成為Under Girls Center。峯岸みなみ以研究生身分列第18。兩人的公開名次與身分可供不同層級粉絲討論，排名變化不揭示投票者動機。', source_ids:['AKB15-S693','AKB15-S696','AKB15-S699'], event_date:'2013-05-22/2013-06-08', known_since:'2013-06-08', verification_status:'Official preliminary/final records cross-checked with contemporaneous report for Under Girls center context.', scope:'A player can follow a less-established member’s result without pretending to know the person or predicting a guaranteed career trajectory.' },
  { id:'AKB15-C694', claim:'官方總選舉Museum於2013-06-04至16在秋葉原ベルサール開放；當時公布高中生以上1,500日圓、中學生以下1,000日圓，含可選一位推し的選舉海報，並設最長兩小時停留限制。它是當年限時實體展覽，不是總選入場券，也不代表目前仍可參觀。', source_ids:['AKB15-S700'], event_date:'2013-06-04/2013-06-16', known_since:'2013-06-09', verification_status:'Official museum notice directly opened; venue dates, age-based price and visit limit transcribed.', scope:'A Tokyo resident can consider an after-school/after-work visit; a distant or budget-constrained fan can pass, ask a friend, or later see the result online.' },
];

const eventRows = [
  { id:'akb-2013-senbatsu-election-candidate-roster-and-64-result-bands', generation:null, group_relation:'AKB48 Group ballot with AKB, SKE, NMB, HKT, JKT, SNH and former members represented in one 246-person candidate roster', member_ids:[], member_names_ja:['指原莉乃','大島優子','渡辺麻友','平嶋夏海'], event_date:'2013-05-12/2013-06-08', known_since:'2013-05-12', kind:'official_candidate_roster_and_four_result_bands', source_ids:['AKB15-S690','AKB15-S696'], claim_ids:['AKB15-C684','AKB15-C688'], verification_status:'Official overview lists 246 candidates and 64 result slots; final result archive lists ranks and group bands.', actual_attendance:'Candidate roster and results do not establish any player’s vote, viewing or physical attendance.', playability:'research_only; candidate system and event outcomes are not connected to runtime', scope_note:'The group result is reusable shared history. A candidate list does not require 246 individualized story scenes.', related_event_ids:['akb-2011-hong-kong-local-election-and-cinema-route'] },
  { id:'akb-2013-senbatsu-election-vote-window-and-12-access-routes', generation:null, group_relation:'Twelve official voting qualifications including CD serials and group membership routes', member_ids:[], member_names_ja:[], event_date:'2013-05-21/2013-06-07', known_since:'2013-05-12', kind:'ballot_access_rules_and_deadline', source_ids:['AKB15-S690','AKB15-S691'], claim_ids:['AKB15-C685'], verification_status:'Official overview and ballot page record the window and listed routes; one ballot per mobile contract applies to each official mobile site.', actual_attendance:'No individual voting choice or aggregate voter count inferred.', playability:'research_only; player eligibility, spending and ballot are not simulated', scope_note:'Existing membership, optional CD purchase, no vote and learning after close remain distinct routes.', related_event_ids:['akb-2013-senbatsu-election-preliminary-results'] },
  { id:'akb-2013-nissan-super-festival-two-part-plan-and-weather-policy', generation:null, group_relation:'AKB48 Group outdoor live followed by the 32nd single election count at Nissan Stadium', member_ids:[], member_names_ja:[], event_date:'2013-03-27/2013-06-08', known_since:'2013-03-27', kind:'official_venue_schedule_ticket_price_and_weather_policy', source_ids:['AKB15-S692'], claim_ids:['AKB15-C686'], verification_status:'Official announcement directly records two-part schedule, ¥7,800 ticket and rain-or-shine policy.', actual_attendance:'The notice does not establish ticket purchase, travel feasibility or player attendance.', playability:'research_only; ticket, leave, travel and weather constraints are not simulated', scope_note:'A single-day stadium event competes with travel budget, school, work and caregiving time.', related_event_ids:['akb-2013-senbatsu-election-media-and-remote-following'] },
  { id:'akb-2013-senbatsu-election-preliminary-results', generation:null, group_relation:'Official mid-campaign top 64 snapshot, with Sashihara first and Shibata eighth', member_ids:[], member_names_ja:['指原莉乃','渡辺麻友','大島優子','柴田阿弥'], event_date:'2013-05-22', known_since:'2013-05-22', kind:'official_preliminary_ballot_snapshot', source_ids:['AKB15-S693'], claim_ids:['AKB15-C687'], verification_status:'Official AKB48 theater announcement gives the dated snapshot and exact ranking.', actual_attendance:'The ranking is official; individual player awareness and vote remain unknown.', playability:'research_only; no preliminary-result-trigger logic is implemented', scope_note:'A mobile alert, school conversation or missed news cycle can be the player’s first contact.', related_event_ids:['akb-2013-senbatsu-election-final-results-and-center-transition'] },
  { id:'akb-2013-senbatsu-election-fan-message-submissions', generation:null, group_relation:'Google+ and YouTube public-message submission project around election night', member_ids:[], member_names_ja:[], event_date:'2013-06-04/2013-06-08', known_since:'2013-06-04', kind:'official_user_generated_support_message_campaign', source_ids:['AKB15-S694'], claim_ids:['AKB15-C690'], verification_status:'Official notice documents submission format, times, visible account names and non-guaranteed selection.', actual_attendance:'No evidence that a particular player submitted or that a particular candidate saw every message.', playability:'research_only; posting choice, exposure and selection are not implemented', scope_note:'Public account attribution is part of the choice; never simulate a private member reply or personal affection.', related_event_ids:['akb-2013-senbatsu-election-media-and-remote-following'] },
  { id:'akb-2013-senbatsu-election-media-and-remote-following', generation:null, group_relation:'Fuji TV special broadcast and official online result updates for election night', member_ids:[], member_names_ja:[], event_date:'2013-06-07/2013-06-08', known_since:'2013-06-07', kind:'official_tv_schedule_and_live_result_updates', source_ids:['AKB15-S695'], claim_ids:['AKB15-C691'], verification_status:'Official notice directly documents the planned broadcast window, possible schedule changes and result-update routes.', actual_attendance:'Availability and reception in each region or household are not verified.', playability:'research_only; geography, shift schedules and broadcast reception are not implemented', scope_note:'The home route is a media option, not an assumption that every player has Japanese TV or stable internet.', related_event_ids:['akb-2013-senbatsu-election-final-results-and-center-transition'] },
  { id:'akb-2013-senbatsu-election-final-results-and-center-transition', generation:null, group_relation:'Sashihara’s first place and center selection, with Oshima second and Watanabe third', member_ids:[], member_names_ja:['指原莉乃','大島優子','渡辺麻友','平嶋夏海'], event_date:'2013-06-08', known_since:'2013-06-08', kind:'official_final_results_and_center_change', source_ids:['AKB15-S696','AKB15-S698'], claim_ids:['AKB15-C688','AKB15-C692'], verification_status:'Official results page lists exact ranks; one contemporary report attributes public statements to Sashihara and Oshima.', actual_attendance:'The outcome and press statements are public; player voting, viewing, travel and emotional response remain unknown.', playability:'research_only; event and player memory are not connected to runtime', scope_note:'A HKT48 newcomer, a long-time AKB fan, an alumnus follower and a casual viewer can meet one event differently.', related_event_ids:['akb-2013-senbatsu-election-preliminary-results'] },
  { id:'akb-2013-election-total-ballots-and-media-scale', generation:null, group_relation:'Contemporary report of 2,646,847 total ballots and comparison with CD sales', member_ids:[], member_names_ja:[], event_date:'2013-06-08/2013-06-09', known_since:'2013-06-09', kind:'contemporary_reported_vote_total_and_sales_measure', source_ids:['AKB15-S697'], claim_ids:['AKB15-C689'], verification_status:'ORICON reports the aggregate vote and single first-week sales; ballots are not unique voter or fan counts.', actual_attendance:'Aggregate data does not identify any player, voter, buyer or audience member.', playability:'research_only; no spending or vote-count goals are implemented', scope_note:'Do not turn ballot counts into intimacy, personal worth or the amount a player should spend.', related_event_ids:['akb-2013-senbatsu-election-final-results-and-center-transition'] },
  { id:'akb-2013-senbatsu-election-shibata-and-minegishi-public-results', generation:null, group_relation:'Shibata’s preliminary-to-final placement and Minegishi’s result as a research student', member_ids:[], member_names_ja:['柴田阿弥','峯岸みなみ'], event_date:'2013-05-22/2013-06-08', known_since:'2013-06-08', kind:'named_member_rank_change_and_status_report', source_ids:['AKB15-S693','AKB15-S696','AKB15-S699'], claim_ids:['AKB15-C693'], verification_status:'Official preliminary and final pages establish ranks; contemporary report adds the Under Girls center framing and research-student status.', actual_attendance:'Results and reported status are public; motivations and private reactions are unknown.', playability:'research_only; no fan forecast or ranking reaction is scripted', scope_note:'Do not claim vote causes, guaranteed career changes or a universal fan consensus.', related_event_ids:['akb-2013-senbatsu-election-final-results-and-center-transition'] },
  { id:'akb-2013-election-museum-akihabara-follow-up', generation:null, group_relation:'Time-limited Akihabara exhibition with age-based admission and selectable member posters', member_ids:[], member_names_ja:[], event_date:'2013-06-04/2013-06-16', known_since:'2013-06-09', kind:'official_election_museum_opening_and_ticket_route', source_ids:['AKB15-S700'], claim_ids:['AKB15-C694'], verification_status:'Official post-election museum notice directly lists venue, dates, ticket rates, visit limit and poster offer.', actual_attendance:'A venue notice and ticket price do not establish player travel or attendance.', playability:'research_only; no exhibition scene or purchase is implemented', scope_note:'A regional after-school/after-work outing is optional and distinct from following the election online.', related_event_ids:['akb-2013-senbatsu-election-final-results-and-center-transition'] },
];

for (const row of sourceRows) addExact(sources, { ...row, publication_date_status:'Source publication date retained separately from ballot, event and result dates.', retrieved_at:'2026-10-27', content_sensitivity:'Public election, member work, media and ticket material; no private relationship inferred.' }, 'source');
const finalClaim = claimRows.find((row) => row.id === 'AKB15-C688');
const existingFinalClaim = claims.find((row) => row.id === finalClaim.id);
if (existingFinalClaim && JSON.stringify(existingFinalClaim) !== JSON.stringify({ date_precision:'Distinguish rule update, ballot interval, preliminary result, live event, final result, media report and exhibition dates.', ...finalClaim })) {
  if (existingFinalClaim.claim !== finalClaim.claim || JSON.stringify(existingFinalClaim.source_ids) !== JSON.stringify(['AKB15-S696'])) throw new Error('H122 final-rank claim differs beyond the reviewed ORICON table cross-reference');
  existingFinalClaim.source_ids = finalClaim.source_ids;
  existingFinalClaim.verification_status = finalClaim.verification_status;
}
for (const row of claimRows) addExact(claims, { date_precision:'Distinguish rule update, ballot interval, preliminary result, live event, final result, media report and exhibition dates.', ...row }, 'claim');
for (const row of eventRows) addExact(events, row, 'group event');

function makeMemberRow(name, eventId, kind, topicGroup, sourceIds, claimIds, role, scope, counted = true) {
  const identity = person(name);
  const numeric = Number(String(identity.cohort ?? '').match(/\d+/)?.[0] ?? 0) || null;
  return {
    id:`akb15-member-h122-${topicGroup}-${identity.id.replace(/^akb-person:/,'')}`,
    generation:numeric,
    cohort:identity.cohort,
    member_id:identity.id,
    member_name_ja:identity.name_ja,
    event_date:'2013-06-08',
    announcement_date:'2013-06-08',
    known_since:'2013-06-08',
    kind,
    topic_group:topicGroup,
    related_event_id:eventId,
    related_event_ids:[eventId],
    source_ids:sourceIds,
    claim_ids:claimIds,
    verification_status:'official_final_result_and_contemporary_attributed_public_statement; shared event topic only, no private response inferred',
    content_sensitivity:'public_member_work_or_public_statement; no private motive or player relationship inferred',
    member_year_counted:counted,
    research_target_tier:(identity.research_priority_groups??[]).includes('historical_kami8')?'historical_kami8_8_topics':numeric!==null&&numeric>=1&&numeric<=7?'generation_1_to_7_5_topics':'other_generations_2_topics',
    participation_role:role,
    playability:'research_only; this shared, sourced event topic is not an implemented player encounter',
    date_precision:counted?'Official final result archive and contemporary report identify a current-member public event topic on June 8; report publication is stored separately.':'Official result archive identifies a former member; do not count this as an active AKB member-year.',
    scope_note:scope,
  };
}

const memberRows = [
  makeMemberRow('指原莉乃','akb-2013-senbatsu-election-final-results-and-center-transition','senbatsu_2013_first_place_and_public_center_statement','akb_2013_5th_senbatsu_public_result_sashihara',['AKB15-S696','AKB15-S698'],['AKB15-C688','AKB15-C692'],'Official result lists first place and the report attributes her public center-stage remarks.','The public quote is an event moment; do not script private feelings or promise that the player was acknowledged.'),
  makeMemberRow('大島優子','akb-2013-senbatsu-election-final-results-and-center-transition','senbatsu_2013_second_place_and_public_support_statement','akb_2013_5th_senbatsu_public_result_oshima',['AKB15-S696','AKB15-S698'],['AKB15-C688','AKB15-C692'],'Official result lists second place; one contemporary report quotes her public support for Sashihara.','A specific reported public statement, not a claim of private friendship or universal audience emotion.'),
  makeMemberRow('峯岸みなみ','akb-2013-senbatsu-election-shibata-and-minegishi-public-results','senbatsu_2013_rank_as_research_student','akb_2013_5th_senbatsu_public_result_minegishi',['AKB15-S696','AKB15-S699'],['AKB15-C693'],'Official result page lists 18th as an AKB48 research student; contemporaneous coverage reports her result.','Keep the stated status and public ranking; do not invent individual reaction or a guaranteed career consequence.'),
  makeMemberRow('平嶋夏海','akb-2013-senbatsu-election-final-results-and-center-transition','senbatsu_2013_former_member_candidate_rank','akb_2013_5th_senbatsu_public_result_hirajima',['AKB15-S696'],['AKB15-C688'],'Official result page lists her in the graduated-member category at 62nd place.','This is an alumnus result, not AKB48 active-member work, return or re-entry into the group.',false),
];
for (const row of memberRows) {
  const existing = memberEvents.find((candidate) => candidate.id === row.id);
  if (!existing || JSON.stringify(existing) === JSON.stringify(row)) continue;
  const reviewed = { ...existing, member_year_counted:row.member_year_counted, date_precision:row.date_precision, scope_note:row.scope_note };
  if (JSON.stringify(reviewed) !== JSON.stringify(row)) throw new Error(`H122 member row ${row.id} differs beyond reviewed evidence-scope corrections`);
  existing.member_year_counted = row.member_year_counted;
  existing.date_precision = row.date_precision;
  existing.scope_note = row.scope_note;
}
for (const row of memberRows) addExact(memberEvents, row, 'member event');

const reportPath = 'docs/research/akb-2013-fifth-senbatsu-election-h122.md';
const report = `# 2013：第五回選拔總選舉——立候補、速報、公開留言與日產開票夜

更新：2026-10-27。H122研究批次。下列史實分開記錄官方規則、官方名次與同期媒體報道；玩家故事為原創草稿，未接runtime／存檔／replay。

## 一個選舉季，幾種粉絲生活

- **不只一個團、也不只一代舊飯**：官方列246名立候補者，來自AKB48、SKE48、NMB48、HKT48、JKT48、SNH48，亦有六名卒業成員；64個名次再分四個unit。官方按4月7日立候補時資料標示隊伍。這份共同名單可支援所有玩家，不需要為每名候選人編一段個人名場面。遠方新飯可能只記得HKT48入面有一個名字，住在東京的學生則可能在秋葉原看見246張海報。
- **投票方式多，但每條規則不同**：官方概要列12種資格，包含通常盤／劇場盤CD序號、不同團體會籍、app與部分影音會員；投票期由5月21日10:00到6月7日15:00。手機網站寫每一手機合約一票。這不等於一人只能有一票，也不等於人人可以無上限投票；計票總數不能反推出有多少名獨立粉絲。玩家可用既有資格投一票、先看本月預算、只讀速報，或者不投票。
- **5月22日速報先把話題推到學校與工作群組**：官方速報先列指原莉乃第1、渡辺麻友第2、大島優子第3，SKE48的柴田阿弥第8。這只是中途畫面。到了6月8日，指原莉乃在HKT48身分下成為第1、以150,570票取得32nd Center；大島第2、渡辺第3。HKT48成員在結果名單裡有六人進64名。新飯可從新聞標題認識HKT；老飯也可以只關心自己已經追蹤的那一位。
- **開票夜不是只有日產スタジアム一種現場**：官方公告安排15:00演唱會及17:30開票，套票7,800日圓並雨天決行。官方預告富士電視台18:30–23:10播出特別節目，並更新網站結果；另外有Google+／YouTube支持留言特別企劃。旅行路線、工作假期、日本電視收訊和網路使用條件不同；不能因為某人住日本就假設他買到票或在家看到節目。
- **你也能投稿，但名字會出現**：官方接受5–15秒YouTube短片及Google+文字／圖片，投稿帳戶名會與留言一同顯示，節目只會選部分投稿。玩家可以錄下一句祝福、跟朋友商量署名、打好草稿後決定不公開，或只看其他粉絲的投稿；不會寫成成員逐一看過或回覆每名玩家。
- **速報與最終名次之間有自己的追看節奏**：柴田阿弥從速報第8到最終第17，並成為Under Girls Center；峯岸みなみ以研究生身分列第18。這些名次可成為同學之間的話題，亦可在多年後看回顧才發現。排名差本身不是粉絲情感的量表，也不證明投票者為何改票。
- **偶像的舊舞台也可能回到名單裡**：平嶋夏海以「卒業メンバー」列第62。對曾經追過她的玩家，這可以成為一次重新遇到舊名字的節點；對當年新飯，可能只是第一次在候選名單讀到她。它不表示她重新加入AKB48。
- **秋葉原另有付費的實體後續**：總選舉Museum於6月4–16日在ベルサール秋葉原開放，高中生以上1,500日圓、中學生以下1,000日圓，票含可選推し海報，停留最多兩小時。它是選擇性展覽，不是看開票的必要條件。住附近的玩家可放學／放工後考慮去；遠方玩家可以不去，日後讀報或只看名次。
- **媒體大數字保留原本口徑**：ORICON報道總投票數2,646,847，並列「さよならクロール」初週銷售176.3萬枚。這兩個數據的單位和期間不同；一票不是一位獨立選民或一名獨立粉絲，CD銷量也不是愛意測量。交叉核對64名結果表時，第36、52、54、56、59及61位票數與AKB官方結果不同；這是已逐項確認的六處差異，並非對全篇其他欄位或錯誤成因的調查。本批名次與得票採官方頁，不從ORICON表複製。

## 原創遭遇草稿（未實裝）

> **5月22日午休，速報推送在手機上彈出。你看見指原莉乃暫列第一，隔壁桌的人正在爭論結果會不會維持到開票夜。你只記得她現在在HKT48。**
>
> 可以加入討論並查下投票期與既有資格；可以只記住這個名字，今晚回家再看；亦可以把手機收好，趕下一堂／下一班。你沒有符合資格或不想參與，也能等官方結果。選擇會影響你之後是否留意開票和HKT48，不會把投票數直接加成永久推し或消費分。

> **6月4日，朋友想拍一段15秒支持片，問你要不要一起。**
>
> 你可先知道片段和帳戶名可能公開、而且未必被節目採用，再決定出鏡、只幫忙剪接、不投稿或只看直播。工作者可以在休息時留下文字；未成年人可以先與家人討論是否適合公開發文。玩家不會收到虛構成員私訊或私人愛意。

> **6月8日，你能否趕上日產場要看現實條件。**
>
> 有人已買套票並請到假；有人只能看家中富士電視台、讀官網更新；有人在海外看不到同一直播，只在翌日看到指原莉乃第一的新聞；也有人選擇照常返工。結果是共同歷史，入場與收看則是玩家各自的路。

回顧稱號可從真實經歷生成，例如「速報午休派」、「只投稿不出鏡」、「日產新聞翌日補看」、「舊名字再次相遇」。不要以票數、熬夜、買CD、到場或公開出鏡作唯一成功條件。粉絲度適合由多次主動接觸、選擇與記憶慢慢形成；單次總選結果不能鎖定終身推し。

## 成員題材與證據界線

H122有12個來源、11項主張、10個團體層級題材及4筆AKB成員題材，其中3筆計入當年在籍人年，平嶋夏海的卒業成員名次保留但不算活動人年。柴田阿弥是SKE48成員，作為跨團總選群體資料記錄，不混入AKB期別roster。沒有替246名候選人各自編場面。總投票數不換算獨立粉絲數；速報不冒充最終結果；帳戶名公開與投稿未必入選均保留。ORICON結果表至少六處票數與官方不同，本批只採AKB官方資料。全部遊戲故事仍是research-only，未接runtime／存檔／replay。

## 來源

- [AKB48官方：立候補人數、64席、投票期與12種資格](https://www.akb48.co.jp/news/detail.php?id=10848)
- [AKB48官方：總選舉投票頁與手機合約限制](https://www.akb48.co.jp/sousenkyo/32ndsingle/vote.html)
- [AKB48官方：日產スタジアム雙部制、票價與雨天決行](https://www.akb48.co.jp/news/detail.php?id=10310)
- [AKB48官方：速報結果](https://www.akb48.co.jp/news/detailpage/10991)
- [AKB48官方：Google+／YouTube支持留言企劃](https://www.akb48.co.jp/news/detail.php?id=11201)
- [AKB官方博客：投票截止與富士電視台開票直播安排](https://ameblo.jp/akihabara48/entry-11546978504.html)
- [AKB48官方：最終投票結果](https://www.akb48.co.jp/sousenkyo/32ndsingle/result.php)
- [ORICON同期報道：最終64名結果表（六處抽查票數與官方頁不同）](https://contents.oricon.co.jp/news/2025436/full/)
- [ORICON同期報道：總投票數與單曲初週銷售](https://www.oricon.co.jp/news/2025446/full/)
- [Billboard JAPAN同期報道：指原與大島的公開說話](https://www.billboard-japan.com/d_news/detail/12975/2)
- [シネマトゥデイ同期報道：Under Girls名次](https://www.cinematoday.jp/news/N0053708)
- [AKB48官方：總選舉Museum期間與票價](https://www.akb48.co.jp/news/detail.php?id=11266)
`;
const existingReport = (() => { try { return readFileSync(resolve(root, reportPath), 'utf8'); } catch { return null; } })();
if (existingReport && existingReport !== report) throw new Error('H122 report already exists with different contents; inspect before changing');
if (!existingReport) writeFileSync(resolve(root, reportPath), report, 'utf8');

const h122 = {
  id:'H122',
  subject:'2013年第五回選拔總選舉立候補與投票、速報／最終名次、公開留言、日產開票與秋葉原後續',
  year_range:'2013',
  claim_ids:claimRows.map((row)=>row.id),
  claim_source:`${pack}/claims.json`,
  research_status:'Official overview, vote page, preliminary result, final result, event notice, fan-message campaign, media schedule and museum notice establish distinct access routes. Contemporary press supplies the total ballot count, attributed public remarks and bounded named member result context. Player scenes remain original research drafts.',
  runtime_status:'gap',
  runtime_verified:false,
  acceptance_contract:'Keep the 246-person candidacy roster, 64 result slots, 12 ballot routes, preliminary and final ranks, live event schedule, TV/official update routes, public user-generated message choice, aggregate vote totals and museum visit distinct. Do not infer unique voters, regional media access, private member replies, attendee identity or universal fan sentiment. Record only sourced AKB member topics; cross-group SKE member result remains in group history. Keep all player story branches research-only.',
  evidence:[...claimRows.map((row)=>`${pack}/claims.json#${row.id}`),...sourceRows.map((row)=>`${pack}/sources.json#${row.id}`),...eventRows.map((row)=>`${pack}/events.json#${row.id}`),...memberRows.map((row)=>`${pack}/member-events.json#${row.id}`),`${chronology}/staged-members.json`,`${pack}/member-discoveries.json`,reportPath],
  partial_mechanism_verified:false,
  tested_engine:'growth-0.12.0',
  note:'Adds twelve sources, eleven claims, ten group-level events and four sourced AKB member topics. Three active-member topics enrich already-known member-years; one alumna result is not counted as an active year. One cross-group event covers the full public candidate/result record; the ORICON list is retained as a source with six verified spot-check discrepancies against the official table. No individual scene is fabricated for the remaining candidates. No runtime/save/replay changes.',
};
const existingH122 = matrix.rows.find((row) => row.id === 'H122');
if (existingH122 && JSON.stringify(existingH122) !== JSON.stringify(h122)) {
  const oldVersion = { ...h122, evidence:h122.evidence.filter((item) => item !== `${pack}/sources.json#AKB15-S701`), note:'Adds eleven sources, eleven claims, eleven group-level events and four sourced AKB member-year topics. One cross-group event covers the full public candidate/result record; no individual scene is fabricated for the remaining candidates. No runtime/save/replay changes.' };
  if (JSON.stringify(existingH122) !== JSON.stringify(oldVersion)) throw new Error('H122 matrix differs beyond reviewed ORICON source and active-year notes');
  existingH122.evidence = h122.evidence;
  existingH122.note = h122.note;
}
addExact(matrix.rows, h122, 'history matrix');
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row)=>row.id!=='H19').length;
matrix.counts.gap = matrix.rows.filter((row)=>row.runtime_status==='gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row)=>row.runtime_status==='partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row)=>['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row)=>row.runtime_status==='full'&&row.runtime_verified===true).length;

const summaryPath = 'output/r15-h122-apply-summary.json';
const summary = { batch:'H122',sources_added:sourceRows.length,claims_added:claimRows.length,group_events_added:eventRows.length,member_topic_rows_added:memberRows.length,reported_member_topics:4,new_active_member_years:memberRows.filter((row)=>row.member_year_counted).length,alumni_topic_rows:memberRows.filter((row)=>!row.member_year_counted).length,research_only:true };
for (const [path,value] of [[`${pack}/sources.json`,sources],[`${pack}/claims.json`,claims],[`${pack}/events.json`,events],[`${pack}/member-events.json`,memberEvents],['config/qa/history-interaction-matrix.json',matrix],[summaryPath,summary]]) write(path,value);
console.log(JSON.stringify(summary));

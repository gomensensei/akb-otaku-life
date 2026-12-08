import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [
  ...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md',
  'docs/qa/history-interactions.md',
];
const backupDir = 'output/r15/backups/H498-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) {
    const destination = resolve(root, backupDir, file.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, file), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), matrix = json(p.matrix), summary = json(p.summary);
must(summary.latest_research_batch === 'H497' && summary.h497_validated === true, 'H498 requires finalized H497.');
must(sources.length === 2055 && claims.length === 2167 && events.length === 1543 && memberEvents.length === 5399, 'H498 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 484 && matrix.counts.checks === 483 && matrix.counts.gap === 466, 'H498 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => ['AKB15-S2058', 'AKB15-S2059', 'AKB15-S2060'].includes(x.id)) && !claims.some((x) => ['AKB15-C2175', 'AKB15-C2176', 'AKB15-C2177'].includes(x.id)) && !matrix.rows.some((x) => x.id === 'H498'), 'H498 records already exist.');

sources.push(
  {
    id: 'AKB15-S2058',
    title: 'AKB48 Official Blog：「明日のイベント！」',
    url: 'https://ameblo.jp/akihabara48/entry-10008943313.html',
    archive_url: 'https://ameblo.jp/akihabara48/archive2-200602.html',
    published_at: null,
    publication_date_status: 'The page body uses relative wording (明日) and does not expose a publication timestamp in the retrieved view; the post appears in the February 2006 official archive.',
    retrieval_status: 'direct_official_post_opened',
    retrieved_at: '2026-11-18',
    source_level: 'A_official_contemporaneous_event_notice',
    observed_via: 'Directly opened the official AKB48 blog post. It says the following day’s NTT DoCoMo event at 新宿高島屋タイムズスクエア runs 11:00–19:00, with 21 members expected to appear in staggered turns from around 12:00 to 17:00, including talk and games with visitors; it then invites people to move from Shinjuku to the 19:00 theater performance. The post body does not expose its exact publication timestamp, event admission terms, fee, venue capacity, final cast or proof of every scheduled appearance.',
    content_sensitivity: 'public_official_event_notice',
    rights_status: 'Metadata and concise paraphrase only; no images or full article text copied.',
    claims: ['AKB15-C2175'],
  },
  {
    id: 'AKB15-S2059',
    title: 'AKB48 Official Blog：「タイムズスクエア」',
    url: 'https://ameblo.jp/akihabara48/entry-10008983228.html',
    archive_url: 'https://ameblo.jp/akihabara48/archive2-200602.html',
    published_at: null,
    publication_date_status: 'The page body does not expose a timestamp in the retrieved view; it appears in the February 2006 official archive. It describes the event and campaign as happening/starting that day.',
    retrieval_status: 'direct_official_post_opened',
    retrieved_at: '2026-11-18',
    source_level: 'A_official_contemporaneous_event_report_and_campaign_notice',
    observed_via: 'Directly opened the official AKB48 blog post. The author reports that the DoCoMo event at 新宿高島屋タイムズスクエア took place that day and describes member free talk and a rock-paper-scissors game. It says the remote 「テレビ電話で『会える』企画」 starts that day and runs until the end of March; members each carry a campaign FOMA handset and calls are invited. If a member cannot answer, a video message plays and the visitor can leave a video message; the post promises members will watch those messages. The post gives no exact fees, caller eligibility, compatible-device list, service hours, member selection procedure, successful-connection odds or personal replies.',
    content_sensitivity: 'public_official_event_report_and_service_notice',
    rights_status: 'Metadata and concise paraphrase only; no images or full article text copied.',
    claims: ['AKB15-C2176'],
  },
  {
    id: 'AKB15-S2060',
    title: 'T’s Cafe：「2006年02月11日」DoCoMoイベント参加記',
    url: 'https://blog.livedoor.jp/tyny228/?p=42',
    published_at: '2006-02-11',
    publication_date_status: 'A search-index excerpt shows a dated 2006-02-11 heading; the original page could not be retrieved directly in this pass.',
    retrieval_status: 'search_index_excerpt_only_direct_page_502',
    retrieved_at: '2026-11-18',
    source_level: 'C_single_contemporaneous_fan_account_search_excerpt',
    observed_via: 'A search-index excerpt from a contemporaneous fan blog describes the writer’s own visit to the Shinjuku Takashimaya DoCoMo event on Feb. 11, 2006. The writer says the audience joined a rock-paper-scissors game using FOMA video calls and that several FOMA video-call stations at the venue let them speak directly with members; they identify their own carrier as au. The original page returned HTTP 502 when opened, so these are one attendee’s indexed personal recollections, not official access terms, a full event record, a verified member roster or a general attendee experience.',
    content_sensitivity: 'public_single_fan_event_recollection',
    rights_status: 'Concise attributed paraphrase only; no photos, full text or user profile details copied.',
    claims: ['AKB15-C2177'],
  },
);

claims.push(
  {
    id: 'AKB15-C2175',
    claim: 'AKB48 Official Blog預告一場NTT DoCoMo活動：新宿高島屋タイムズスクエア安排11:00–19:00，預計21名成員在約12:00–17:00分批出演，內容包括談話及與到場者遊戲；活動後預告19:00回AKB48劇場公演。公告使用「明日」而本次擷取未顯示原文發文時間；預定時刻不證明每一段均如期完成，亦未列費用、入場規則、容量或最終出演名單。',
    source_ids: ['AKB15-S2058'],
    event_date: '2006-02-11',
    known_since: '2006-02',
    date_precision: 'The official post announces the event as tomorrow but its retrieved body has no visible timestamp. A separately indexed contemporary attendee entry dates the event to Feb. 11; preserve that attribution and do not claim the official post itself supplies the absolute date.',
    verification_status: 'official_advance_schedule_directly_opened; exact_post_timestamp_not_exposed; exact_day_crosschecked_to_one_contemporary_fan_excerpt',
    scope: 'A dated group promotional outing with split Shinjuku/theater time pressure. Keep announced staff/member count and times separate from confirmed performance, access, crowd size and player attendance.',
    claim_type: 'OFFICIAL_EVENT_SCHEDULE_NOTICE',
    module: 'THEATER_MEMBER_AND_FAN_CULTURE',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_event_schedule',
    rights_status: 'Concise paraphrase only.',
  },
  {
    id: 'AKB15-C2176',
    claim: 'AKB48 Official Blog的「タイムズスクエア」報告稱DoCoMo活動當天已舉行，並寫作者看到不少到場者及成員談話、猜拳遊戲；同篇稱FOMA電視電話見面企劃由當天開始至3月底，成員各自持活動用FOMA，未能接聽時會播放影片訊息，來電者可留下影片留言，官方帖文稱成員必定會觀看留言。這是活動主辦方的當時描述與承諾，不等同可回覆個別玩家、任意指定成員、任何人皆能成功接通或完整服務規則。',
    source_ids: ['AKB15-S2059'],
    event_date: '2006-02-11/2006-03',
    known_since: '2006-02',
    date_precision: 'The official page says the campaign starts that day and continues through the end of March, but its body timestamp is not visible. One indexed contemporary attendee account dates the event/day to 2006-02-11; the end is retained at month precision.',
    verification_status: 'official_same_day_event_and_campaign_report_directly_opened; exact_page_timestamp_and_service_terms_unknown',
    scope: 'Record only the official offer and its stated fallback. Caller eligibility, device compatibility, charges, call hours, member choice, response and successful connection remain unknown.',
    claim_type: 'OFFICIAL_EVENT_REPORT_AND_INTERACTION_OFFER',
    module: 'THEATER_MEMBER_AND_FAN_CULTURE',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_phone_interaction_campaign',
    rights_status: 'Concise paraphrase only.',
  },
  {
    id: 'AKB15-C2177',
    claim: '一篇搜尋索引可見的同時期粉絲日記以2006-02-11為日期，作者記述自己去了新宿高島屋DoCoMo活動、看到以FOMA視像電話參與的猜拳遊戲，以及在場設置數部可與成員通話的FOMA電話；作者自述使用au。原文本輪直連HTTP 502，因此只保留為一位參加者的個人記錄，不作官方票務／電話資格規則、完整現場流程或普遍觀眾經驗。',
    source_ids: ['AKB15-S2060'],
    event_date: '2006-02-11',
    known_since: '2006-02-11',
    date_precision: 'The search-index excerpt shows the page heading date, but the original page is unavailable in this pass.',
    verification_status: 'single_contemporaneous_fan_account_search_excerpt; original_page_http_502',
    scope: 'Use as one attributed witness for the date and one reported in-person interaction route; do not generalize its carrier, access or experience to other attendees.',
    claim_type: 'FAN_TESTIMONY_CONTEMPORANEOUS_EVENT_ATTENDANCE',
    module: 'THEATER_MEMBER_AND_FAN_CULTURE',
    sensitivity: 'normal',
    content_sensitivity: 'public_single_fan_memory',
    rights_status: 'Concise paraphrase only; no fan photos or full post copied.',
  },
);

const eventIds = [
  'akb-2006-shinjuku-takashimaya-docomo-promotion-event',
  'akb-2006-foma-member-videophone-campaign',
];
must(!events.some((x) => eventIds.includes(x.id)), 'H498 event already exists.');
events.push(
  {
    id: eventIds[0], generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-02-11', known_since: '2006-02',
    kind: 'shinjuku_docomo_promotion_event_and_theater_same_day_schedule',
    title: 'DoCoMo新宿活動、分批出演與當晚劇場公演',
    venue: '新宿高島屋タイムズスクエア；AKB48劇場',
    source_ids: ['AKB15-S2058', 'AKB15-S2059', 'AKB15-S2060'],
    claim_ids: ['AKB15-C2175', 'AKB15-C2176', 'AKB15-C2177'],
    verification_status: 'The official advance notice gives a schedule for the following day; the official same-day post reports the DoCoMo event occurred. The absolute Feb. 11 day is supported by one contemporaneous fan diary visible only in a search excerpt. The official post’s exact timestamp, complete cast, venue admission rules, fee and crowd count remain unknown.',
    actual_attendance: 'The official author says many people attended, in the author’s own impression; one contemporaneous fan diary excerpt reports the writer’s own attendance. No count, attendee list or representative audience experience is established.',
    schedule: {
      announced_event_hours: '11:00–19:00',
      announced_member_appearance_window: 'about 12:00–17:00, staggered appearances',
      announced_member_count: 21,
      announced_content: ['member talk', 'games with visitors'],
      following_theater_performance: '19:00 announced at AKB48劇場',
      admission_terms: 'unknown', fee: 'unknown', capacity: 'unknown',
      all_announced_appearances_completed: 'not established by the notice',
    },
    playability: 'research_only; a fictional fan who learns the notice in time can weigh school, work, household rules, travel, and whether to attend the Shinjuku event, the later theater show, neither, or only learn about it afterward. The sources do not establish admission success, cost or a guaranteed member encounter. No runtime rule is implemented.',
    scope_note: 'This is a group-level event. The notice’s 21-member count is not a roster; no member-specific attendance/presence rows are added. The fan source is one indexed account with an unavailable original, not the full event report.',
    related_event_ids: [eventIds[1]],
  },
  {
    id: eventIds[1], generation: null, member_ids: [], member_names_ja: [],
    event_date: '2006-02-11/2006-03', known_since: '2006-02',
    kind: 'foma_member_videophone_invitation_campaign',
    title: 'FOMA電視電話：即時接聽與影片留言的雙路互動',
    venue: '電話企劃；同日DoCoMo活動亦有現場FOMA視像電話（單一粉絲記錄）',
    source_ids: ['AKB15-S2059', 'AKB15-S2060'],
    claim_ids: ['AKB15-C2176', 'AKB15-C2177'],
    verification_status: 'The official post states the campaign starts that day and runs through the end of March. One contemporary fan excerpt dates the activity to Feb. 11 and describes a phone station at the venue; its original page returned HTTP 502. Exact service end day and user terms are unknown.',
    actual_attendance: 'Not an attendance claim. The official notice describes a remote phone/video-message offer; one attendee account reports using an on-site phone station. No call logs, view counts, member responses or success rate are available.',
    access: {
      campaign_handset: 'Official blog says each member carries an activity FOMA handset.',
      when_member_unavailable: 'video greeting played, with an option for caller to leave a video message',
      official_message_promise: 'the official post says members will watch messages',
      caller_carrier_or_device_eligibility: 'unknown',
      price_or_call_charges: 'unknown',
      service_hours: 'unknown',
      member_selection: 'unknown',
      actual_reply_or_viewing_time: 'unknown',
      campaign_end: 'through end of March 2006; exact final date not shown',
    },
    playability: 'research_only; a fictional fan may notice the temporary remote route and choose to investigate whether their phone, carrier, schedule and budget can use it; leave a message if the historical access route proves eligible; wait for another encounter; or skip it. Compatibility, fee, phone eligibility and individual replies are not inferred. The offer is not a promise of private affection. No runtime rule is implemented.',
    scope_note: 'Keep the remote campaign distinct from the local Shinjuku event and from the Feb. 19 FOMA audition: this was a fan communication offer, not an audition or a verified public stream. The official link points to an old mobile site whose current rules could not be recovered.',
    related_event_ids: [eventIds[0]],
  },
);

matrix.rows.push({
  id: 'H498', subject: '2006年新宿DoCoMo活動與限期FOMA視像電話留言互動', year_range: '2006-02/2006-03',
  claim_ids: ['AKB15-C2175', 'AKB15-C2176', 'AKB15-C2177'],
  claim_source: p.claims,
  research_status: '3 sources / 3 claims / 2 group-only events: one official advance notice, one official same-day report/temporary campaign notice, and one contemporaneous fan diary visible only as a search excerpt; no member roster or member-year/date-presence rows added',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the 21-member Shinjuku schedule as an advance notice and the later official post as the organizer’s same-day report; use one fan excerpt only to anchor Feb. 11 and attribute its individual on-site phone experience. Do not invent admission, fee, call eligibility, compatible handsets, service hours, member-selection rules, connection odds, personal responses or guaranteed audience access. Keep the remote campaign through March-end separate from the physical promotion and the later Feb. 19 FOMA audition. Treat a player’s work, school, travel, device and budget routes as scenario proposals; permit attending neither, learning late, leaving a message only if eligible, or skipping. No member-year, runtime, save/replay or frozen-v0.11 behavior is established.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2058',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2059',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2060',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2175',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2176',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2177',
    `data/research/2026-10-25-akb-milestones/events.json#${eventIds[0]}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventIds[1]}`,
    'docs/research/akb-2006-shinjuku-docomo-videophone-h498.md',
  ],
  note: 'The official Ameba pages are directly readable but the retrieved page body omits publication timestamps; the fan date crosscheck is indexed-only. Any playable decision and response simulation remains research design, not runtime.',
});
matrix.date = '2026-11-18';
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = `# H498研究稿｜2006年新宿DoCoMo活動與FOMA視像電話留言企劃

## 研究問題與結論

2006年早期AKB48的「接觸」不只在劇場。官方網誌記錄了新宿高島屋タイムズスクエア的NTT DoCoMo公開宣傳活動，也宣布一項暫行至3月底的FOMA視像電話企劃：成員各持活動用FOMA，若未能接聽，來電者可看影片留言並留下自己的影片訊息；官方帖文稱成員會觀看留言。這提供了「現場活動／劇場之間趕場」和「遠方粉絲嘗試電話互動」兩種不同路徑。

官方預告〈明日のイベント！〉以「明日」安排11:00–19:00活動，稱21名成員會在約12:00–17:00分批出演，內容有談話和遊戲，之後預告19:00劇場公演。官方另一篇〈タイムズスクエア〉寫「本日」已舉辦活動，並稱見到不少到場者；這是作者的主觀描述，沒有入場數。兩篇官方頁面在本次讀取時均未顯示文章發文時間；單一同期粉絲頁面的索引摘錄標示2006-02-11，並記載作者到場。因此本稿以2006-02-11作為由同期個人記錄交叉定位的活動日，不聲稱官方頁面本身展示了絕對日期。

## 可核實記錄與來源層級

1. **官方預告（A級）**：<https://ameblo.jp/akihabara48/entry-10008943313.html>。記錄翌日活動時段、預計成員數、約略出場時窗、談話／遊戲及當晚劇場公演。這是預告，不是完整執行表、名單或票務條款。
2. **官方活動回報與企劃公告（A級）**：<https://ameblo.jp/akihabara48/entry-10008983228.html>。作者稱當日活動已舉行、有人到場、成員談話及猜拳遊戲；宣布「テレビ電話で『会える』企画」由當日開始至3月底。官方描述未能接聽時會播放影片訊息，來電者可留影片訊息，並稱成員必定觀看。這是官方對活動／服務的同期描述與承諾，並不證明所有留言均即時看畢、回覆個別粉絲或人人成功接通。
3. **單一粉絲同期記錄（C級、索引摘錄）**：<https://blog.livedoor.jp/tyny228/?p=42>。索引摘錄顯示2006-02-11，作者描述自己到場及使用現場FOMA視像電話。原頁本輪HTTP 502；只歸因於該作者，不能推成普遍票務／電訊條款、完整現場情況或代表性粉絲經驗。

資料表：來源AKB15-S2058–S2060；主張AKB15-C2175–C2177；群體事件akb-2006-shinjuku-takashimaya-docomo-promotion-event及akb-2006-foma-member-videophone-campaign。事件僅屬群體層，沒有新增具名成員、成員候選、人年或日期presence。21人的預告數不可當成出席名冊。

## 玩家故事研究稿（非已實裝玩法）

同一項活動可由不同人生條件形成不同遭遇：秋葉原通學者可能看到DoCoMo宣傳後衡量去新宿再趕19時劇場；神奈川或東京近郊學生可能先處理家長接送與交通；遠方住民可留意官方所稱的電話路線；輪班工作者可能只趕上其中一段，或等候班表才決定；有家庭照顧責任的人可選擇不赴場；對新團體尚未熟悉的人亦可只把它當路過的手機活動。這些是遊戲設計分流，不是史料對真實粉絲的統計。

研究中的選項可以是：

- 依公布的時間表安排新宿活動、劇場或兩者之一；活動入場、費用和實際趕場可行性仍須按未來取得的證據處理，不能保證兩場都能進。
- 先查官方提及的手機網站／活動細則，再決定是否嘗試電話。手機／電訊商相容條件、通話費、開放時段、能否挑選成員、接通率、留言實際觀看時間均unknown；尚未查得前不設假價格或抽選率。
- 若對方未能接聽，可依官方說明看到影片訊息並考慮留下影片訊息；官方「會觀看」不等於成員私下回覆或對玩家有私人感情。
- 略過、等待同事或朋友轉述、等回到家才查資料、甚至從未遇到都應是有效分支。3月底的限期創造「先查清楚／錯過窗口」的時間壓力，但不應用付費或留言成功量作唯一成就。

可用作生涯回顧的原創記憶語氣例子：多年後玩家看到舊手機廣告，才想起曾經猶豫要不要打那通電話；有人真的只留下問候，沒有等到回覆，也仍然把那次「第一次可以隔著螢幕說話」記在心裡。此類回憶須標示為玩家虛構人生，不為真實成員捏造回答。

## 未知與禁止推論

- 官方頁面發文時間沒有由本次直接擷取顯示；確切活動日由單一同期粉絲索引摘錄定位，原頁未能取回。官方活動預告／回報正文使用相對時間。
- 官方預告稱21人，沒有姓名表；不新增成員出演／在籍日期資料。
- DoCoMo活動實際入場規則、是否收費、容納量、每個時段出席名單及總人數unknown。官方作者的「很多人」不換算成數字。
- 電話活動的用戶電訊商／裝置相容、專用撥號條件、通話費、營運時段、能否點選成員、實際接通、成員是否及何時觀看留言、回覆與存檔狀態皆unknown。現場有數部FOMA電話的說法來自一位原頁不可取回的粉絲。
- 「成員會看」是官方帖文的宣傳承諾，不表示個人被記住、收到回覆或有私人感情。
- FOMA電話活動是粉絲互動企劃，不能與2月19日FOMA遠距審查／Vライブ公開直播混為一談。

## 驗收界線

H498新增3來源、3主張、2個group-only事件及1項矩陣研究缺口；成員候選、人年與個別presence增量均為0。這是research-only設計稿：沒有改runtime、save/replay、凍結v0.11或可玩事件。指定研究驗證器只驗研究資料與凍結版本完整性，不等於實玩、通話服務測試或瀏覽器驗收。
`;
write('docs/research/akb-2006-shinjuku-docomo-videophone-h498.md', report);

let validator = read(p.validator);
const allowToken = "'H497']";
const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H497 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H497','H498']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H497')", "researchSummary.latest_research_batch==='H497'||researchSummary.latest_research_batch==='H498')");
validator = validator.replace("sources.length===2055&&claims.length===2167&&groupEvents.length===1543", "sources.length>=2055&&claims.length>=2167&&groupEvents.length>=1543");
validator = validator.replace("researchSummary.latest_research_batch==='H497'&&researchSummary.latest_batch_runtime_changed===false", "(researchSummary.latest_research_batch==='H497'||researchSummary.latest_research_batch==='H498')&&researchSummary.latest_batch_runtime_changed===false");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H498 "), 'H498 validator insertion point missing or already present.');
const acceptance = `check('H498 distinguishes the official Shinjuku DoCoMo schedule from the time-bounded FOMA video-message offer and a single fan account',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2058'),s2=sources.find(x=>x.id==='AKB15-S2059'),s3=sources.find(x=>x.id==='AKB15-S2060'),c1=claims.find(x=>x.id==='AKB15-C2175'),c2=claims.find(x=>x.id==='AKB15-C2176'),c3=claims.find(x=>x.id==='AKB15-C2177'),e1=groupEvents.find(x=>x.id==='${eventIds[0]}'),e2=groupEvents.find(x=>x.id==='${eventIds[1]}'),r=historyMatrix.rows.find(x=>x.id==='H498'),report=readFileSync(resolve(root,'docs/research/akb-2006-shinjuku-docomo-videophone-h498.md'),'utf8');
 requireValue(s1?.source_level==='A_official_contemporaneous_event_notice'&&s1?.retrieval_status==='direct_official_post_opened'&&s1?.published_at===null&&s1?.url.includes('entry-10008943313.html')&&s2?.source_level==='A_official_contemporaneous_event_report_and_campaign_notice'&&s2?.retrieval_status==='direct_official_post_opened'&&s2?.published_at===null&&s2?.url.includes('entry-10008983228.html'),'H498 must keep both primary sources direct-opened with publication timestamps unknown.');
 requireValue(s3?.source_level==='C_single_contemporaneous_fan_account_search_excerpt'&&s3?.retrieval_status==='search_index_excerpt_only_direct_page_502'&&s3?.published_at==='2006-02-11'&&s3?.url.includes('tyny228')&&c3?.verification_status.includes('http_502'),'H498 must keep the one personal fan date/access account indexed-only and attributed.');
 requireValue(c1?.event_date==='2006-02-11'&&c1?.date_precision.includes('attendee')&&c2?.event_date==='2006-02-11/2006-03'&&c2?.date_precision.includes('month precision')&&c2?.claim.includes('官方帖文稱成員必定會觀看'),'H498 date and service promise must be bounded and attributed.');
 requireValue(e1?.member_ids.length===0&&e1?.event_date==='2006-02-11'&&e1?.schedule?.announced_member_count===21&&e1?.schedule?.admission_terms==='unknown'&&e1?.schedule?.fee==='unknown'&&e1?.actual_attendance.includes('No count')&&e2?.member_ids.length===0&&e2?.event_date==='2006-02-11/2006-03'&&e2?.access?.price_or_call_charges==='unknown'&&e2?.access?.caller_carrier_or_device_eligibility==='unknown'&&e2?.access?.member_selection==='unknown'&&e2?.access?.campaign_end.includes('exact final date not shown'),'H498 must not invent a named cast, event count, call charge, device eligibility or caller odds.');
  requireValue(e1?.related_event_ids.includes(e2.id)&&e2?.related_event_ids.includes(e1.id)&&r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('HTTP 502')&&report.includes('非已實裝玩法')&&report.includes('unknown'),'H498 links the two group topics but remains research-only.');
 requireValue(sources.length===2058&&claims.length===2170&&groupEvents.length===1545&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===485&&historyMatrix.counts.checks===484&&historyMatrix.counts.gap===467&&historyMatrix.counts.fully_verified_contracts===0,'H498 adds three sources/claims, two group events and one matrix gap without member/year/date-presence rows.');
 requireValue(researchSummary.latest_research_batch==='H498'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h498_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H498 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H498';
summary.latest_research_batch_date = '2026-11-18';
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H498 adds the official Shinjuku DoCoMo event schedule and same-day FOMA video-message offer, plus one contemporaneous attendee account available only as a search excerpt to anchor Feb. 11. Adds two group-only events, no member/year/date-presence facts; fees, eligibility, call costs and connection outcomes remain unknown.';
summary.latest_research_batch_counts = {
  sources: 3, sources_reused: 0, claims: 3, group_events_added: 2, group_events_updated: 0,
  member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0,
  member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0,
  matrix_rows_added: 1, annual_topic_counts_added: 0,
};
summary.h498_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H498', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));

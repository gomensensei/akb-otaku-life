import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', validation: 'output/r15/research-validation.json',
  report: 'docs/research/akb-2020-year-end-theater-performance-access-h469.md',
};
const backup = 'output/r15/backups/H469-2026-11-17-preapply';
const docs = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const touched = [...Object.values(P), ...docs];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (list, item) => { if (!list.includes(item)) list.push(item); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events);
const coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H468' && sources.length === 1981 && claims.length === 2070 && events.length === 1506, 'H469 expected the validated H468 baseline; stop if research data changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1278 && roster.date_evidence.length === 3535 && matrix.counts.rows === 456 && matrix.counts.checks === 455 && matrix.counts.gap === 438, 'H469 cumulative research baseline changed.');
must(!existsSync(resolve(root, backup)), 'H469 pre-apply backup already exists; inspect it before retrying.');
const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const file of touched) {
  if (!existsSync(resolve(root, file))) continue;
  mkdirSync(dirname(resolve(backupRoot, file)), { recursive: true });
  copyFileSync(resolve(root, file), resolve(backupRoot, file));
}
writeFileSync(resolve(backupRoot, 'new-files.txt'), `${P.report}\n`, 'utf8');

const newSources = [
  {
    id: 'AKB15-S1984', title: 'AKB48官方：15周年年末公演15名預定成員、申請與三平台配信規則',
    url: 'https://cdn.akb48.co.jp/news/detailpage/44956301', published_at: '2020-12-25',
    publication_date_status: 'Dated official detail page directly opened.', retrieval_status: 'directly_opened_official_schedule_and_ticket_notice',
    source_level: 'A_official_event_and_access_notice',
    observed_via: 'Directly opened official notice lists the planned 15 members, four pair units, seven newly promoted members’ planned first performance, 17:30 start, ticket fee categories, 125-seat limit, application windows/eligibility buckets, waitlist range, and DMM/VR SQUARE/17LIVE delivery differences. These are advance conditions, not an as-run cast or lottery result.',
  },
  {
    id: 'AKB15-S1985', title: 'JLOD Live／AKB系官方頻道：劇場15周年大晦日公演存檔頁',
    url: 'https://www.youtube.com/watch?v=ZS3Y6BUeiO4', published_at: '2021-03-16',
    publication_date_status: 'YouTube indexed metadata displays 2021-03-16; direct video fetch failed in this research session.',
    retrieval_status: 'official_or_authorized_archive_metadata_indexed_video_page_not_directly_fetchable',
    source_level: 'A_later_event_archive_metadata_with_direct_fetch_limit',
    observed_via: 'Indexed video metadata gives event title, AKB48 performer, 2020-12-31 17:30 start and AKB48 Theater venue. The event archive video itself was not directly opened here; no individual as-run cast is claimed.',
  },
  {
    id: 'AKB15-S1986', title: '17LIVE官方：後續節目回顧列出2020大晦日AKB48劇場公演',
    url: 'https://jp.17.live/pressrelease/9487/', published_at: null,
    publication_date_status: 'The directly opened page body does not expose an exact publication date; the release concerns February 2021 programming.',
    retrieval_status: 'directly_opened_provider_retrospective',
    source_level: 'A_streaming_provider_program_history',
    observed_via: '17LIVE’s own later press release names the 2020-12-31 AKB48 theater anniversary event among previous AKB48 programs on the platform. It supports the past-program route but gives no audience count or individual fan outcome.',
  },
].map((source) => ({
  ...source, retrieved_at: '2026-11-17', content_sensitivity: 'public_group_event_ticket_and_platform_metadata',
  rights_status: 'Factual metadata and paraphrase only; no event video, photo, lyrics or full report mirrored.', claims: [],
}));
must(newSources.every((source) => !sources.some((row) => row.id === source.id)), 'H469 source IDs already exist.');

const newClaims = [
  {
    id: 'AKB15-C2078',
    claim: 'AKB48官方12月25日預告，2020年12月31日17:30在劇場舉行15周年年末公演；公告列出四組社交距離公演搭檔及15名預定出演者，並稱七位新升格成員會作首次表演。這是預定名單與內容，個別實演不由預告自動證明。',
    source_ids: ['AKB15-S1984'], event_date: '2020-12-31', known_since: '2020-12-25',
    date_precision: 'dated advance cast and event notice', verification_status: 'directly opened official announcement',
    scope: 'Keep the 15 announced members, four pair units and seven-member first-performance announcement at scheduled-only level unless a distinct as-run source confirms each person.',
  },
  {
    id: 'AKB15-C2079',
    claim: '官方公告劇場容量125席，於12月26日0:00至12月27日20:00接受五種權利／會員申請，最遲12月28日19:00公布結果；另列候補當選1–30號，若到場仍未買到票可在Lobby看螢幕但不能參加送別。票價按公告類別為一般男性¥4,200、一般女性及小學生至高中生¥3,200、未入學兒童免費（需成人同行），劇場只收日圓現金。不同申請枠不是抽選勝率，官方未公布中籤率。',
    source_ids: ['AKB15-S1984'], event_date: '2020-12-31', known_since: '2020-12-25',
    date_precision: 'official notice with exact local application and result times', verification_status: 'directly opened official ticket notice',
    scope: 'Do not convert capacity into odds, assume a player is eligible for any membership right, guarantee lobby viewing, or infer a ticket was won.',
  },
  {
    id: 'AKB15-C2080',
    claim: '官方預告三種線上路徑：DMM Live!! ON DEMAND直播並限期30日回看；VR SQUARE與17LIVE只列Live配信，17LIVE另有公演後talk。公告沒有證明配信免費、海外可用、各平台的註冊條件或特定玩家可接收。',
    source_ids: ['AKB15-S1984'], event_date: '2020-12-31', known_since: '2020-12-25',
    date_precision: 'platform terms from the dated advance notice', verification_status: 'directly opened official streaming notice',
    scope: 'Model platform and region access as conditional; do not say all three services had an archive or aftertalk.',
  },
  {
    id: 'AKB15-C2081',
    claim: 'JLOD Live的後續存檔頁索引列出AKB48劇場15周年大晦日公演，標示2020年12月31日17:30於AKB48劇場舉行；17LIVE其後亦把同名活動列為既往AKB配信節目。可確認團體層級活動曾舉行，不能由此補出完整實演名單、觀眾數、候補席結果或個人觀看結果。',
    source_ids: ['AKB15-S1985', 'AKB15-S1986'], event_date: '2020-12-31', known_since: '2021-03-16',
    date_precision: 'later archive metadata and provider retrospective for the dated event',
    verification_status: 'cross-source group-level completion evidence; archived video page was not directly fetchable and individual cast remains unknown',
    scope: 'Keep group completion distinct from announced cast; scheduled four pairs and seven first performances are not promoted to an as-run member list.',
  },
];
must(newClaims.every((claim) => !claims.some((row) => row.id === claim.id)), 'H469 claim IDs already exist.');
for (const claim of newClaims) {
  for (const id of claim.source_ids) {
    const source = newSources.find((row) => row.id === id);
    must(source, `${claim.id} must point only to H469 source rows.`);
    add(source.claims, claim.id);
  }
}
sources.push(...newSources); claims.push(...newClaims);

const plannedId = 'akb-2020-theater-15th-year-end-performance-announced';
const asRunId = 'akb-2020-theater-15th-year-end-performance-as-run-evidence';
must(!events.some((row) => row.id === plannedId || row.id === asRunId), 'H469 event IDs already exist.');
const announcedNames = ['岡田奈々', '向井地美音', '横山由依', '宮崎美穂', '峯岸みなみ', '柏木由紀', '北澤早紀', '村山彩希', '古川夏凪', '本田そら', '永野恵', '石綿星南', '蔵本美結', '本間麻衣', '吉橋柚花'];
events.push({
  id: plannedId, event_date: '2020-12-31', known_since: '2020-12-25',
  title: '15周年年末公演預告：四組搭檔、七位新升格成員與有限劇場名額',
  kind: 'year_end_theater_performance_schedule_and_access', member_ids: [], member_names_ja: announcedNames,
  member_names_scope: 'Fifteen names are the official 12/25 advance list, not a complete as-run cast. Pair units and the seven newly promoted members’ first performance are announced plans only.',
  source_ids: ['AKB15-S1984'], claim_ids: ['AKB15-C2078', 'AKB15-C2079', 'AKB15-C2080'],
  verification_status: 'directly opened official schedule, member, ticket and streaming notice; individual completion remains unverified',
  actual_attendance: 'Advance schedule only. A later group-level archive/provider retrospective confirms an event on 12/31, but does not establish which of these 15 appeared.',
  playability: 'research_only; a player might enter an eligible theater lottery, use a permitted stream, wait for a DMM archive, see only the announcement, or skip. A seat, membership right, platform access and leave window are independent conditions; no lottery probability is invented.',
  scope_note: 'Do not treat the announced 125-seat capacity, membership application categories, 15 names, four units or seven first-performance plans as actual audience, odds, full as-run roster or guaranteed member activity.',
  access: {
    announced_start: '2020-12-31 17:30 JST', announced_cast_count: 15,
    announced_pair_units: ['なぁおん（岡田奈々・向井地美音）', 'ゆいみゃお（横山由依・宮崎美穂）', 'みぃゆき（峯岸みなみ・柏木由紀）', 'さきりんご（北澤早紀・村山彩希）'],
    seven_newly_promoted_members_first_performance: 'announced; exact individual as-run confirmation not researched in this batch',
    venue_capacity: 125, application_categories: ['100発100中権利', '100発98中権利', 'AKB48 Mobile会員枠', '二本柱の会会員枠', 'AKB48グループ映像倉庫会員枠'],
    application_window: '2020-12-26 00:00 to 2020-12-27 20:00 JST', result_deadline: '2020-12-28 19:00 JST',
    cancellation_wait_numbers: '1–30; announced, does not guarantee a ticket',
    lobby_monitor_option: 'if a cancellation-wait applicant came to the theater but could not buy a ticket; no after-show sendoff',
    announced_ticket_fees_jpy: { general_male: 4200, general_female: 3200, elementary_to_high_school: 3200, preschool_child: 0, preschool_adult_companion_required: true },
    theater_payment: 'Japanese yen cash only',
    platforms: { DMM: { live: true, archive_days: 30 }, VR_SQUARE: { live: true, archive: false }, '17LIVE': { live: true, archive: false, aftertalk: true } },
    platform_prices_and_overseas_eligibility: 'unknown', lottery_odds_and_results: 'unknown',
  },
});
events.push({
  id: asRunId, event_date: '2020-12-31', known_since: '2021-03-16',
  title: '15周年年末公演：JLOD存檔索引與17LIVE後續名單確認團體舉行',
  kind: 'year_end_theater_performance_group_as_run_archive_evidence', member_ids: [], member_names_ja: ['AKB48'],
  member_names_scope: 'Group-level recording/archive record only; no complete individual as-run cast was retrieved.',
  source_ids: ['AKB15-S1985', 'AKB15-S1986'], claim_ids: ['AKB15-C2081'],
  verification_status: 'later JLOD archive metadata and 17LIVE provider retrospective support completion of the group event; individual cast and audience are unknown',
  actual_attendance: 'The later JLOD archive listing identifies the 12/31 event and venue; the provider’s later press release lists it among past AKB programs. Neither source supplies a verified audience count or complete individual as-run roster.',
  playability: 'research_only; a character can remember an in-person lottery attempt, a time-limited stream, later archive discovery, a work/family conflict, or no contact. These are fictional routes; no actual viewer or member response is inferred.',
  scope_note: 'The JLOD video page was indexed but not directly fetched in this session. The announced lineup is not copied into this as-run row.',
  access: {
    event_start_listed_by_archive: '2020-12-31 17:30 JST', venue_listed_by_archive: 'AKB48 Theater',
    group_completion_supported: true, announced_cast_count: 15, complete_individual_as_run_cast: 'unknown',
    audience_count: 'unknown', ticket_lottery_results: 'unknown', individual_player_viewing: 'unknown',
    exact_stream_viewer_count_and_17LIVE_aftertalk_outcome: 'unknown',
  },
});

matrix.rows.unshift({
  id: 'H469', subject: '2020大晦日劇場15周年公演：125席抽選、學生／家庭票價與三種直播回看條件',
  year_range: '2020-12-25 to 2021-03-16', claim_ids: newClaims.map((claim) => claim.id), claim_source: P.claims,
  research_status: 'Three sources / four claims / one official scheduled-access row and one group-level as-run archive row; zero member rows, identities, point-years or date facts. Announced 15-person cast and seven first-performance plans remain scheduled-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep 125-seat capacity separate from lottery odds, eligible membership rights and ticket results. Distinguish DMM’s announced 30-day archive from VR SQUARE/17LIVE live-only, and keep platform price/overseas access unknown. Group completion is supported by later archive/provider records; no named individual as-run cast or player viewing is claimed. Preserve ticket-free news, paid in-person application only when eligible, live/conditional archive, time conflict, later discovery and skip. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...newSources.map((source) => `${P.sources}#${source.id}`), ...newClaims.map((claim) => `${P.claims}#${claim.id}`), `${P.events}#${plannedId}`, `${P.events}#${asRunId}`],
  note: 'Unknown: actual audience and lobby-monitor use, lottery odds/results, complete as-run cast, exact individual performance by seven promoted members, stream prices/geoblocking, 17LIVE viewership and any player outcome. Do not count the seven scheduled first performances as verified individual member-year topics here.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
must(validator.includes("'H468'].includes(researchSummary.latest_research_batch)"), 'H469 cannot find latest research batch allowlist.');
validator = validator.replaceAll("'H468'].includes(researchSummary.latest_research_batch)", "'H468','H469'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll('historyMatrix.counts.rows===456', 'historyMatrix.counts.rows>=456');
validator = validator.replaceAll('historyMatrix.counts.checks===455', 'historyMatrix.counts.checks>=455');
validator = validator.replaceAll('historyMatrix.counts.gap===438', 'historyMatrix.counts.gap>=438');
const check = [
  "check('H469 separates year-end theater ticket and stream plans from later group-level as-run evidence',()=>{",
  ` const plan=groupEvents.find(x=>x.id==='${plannedId}'),live=groupEvents.find(x=>x.id==='${asRunId}'),row=historyMatrix.rows.find(x=>x.id==='H469'),report=readFileSync(resolve(root,'${P.report}'),'utf8');`,
  ` requireValue(Array.from({length:3},(_,i)=>sourceIds.has('AKB15-S'+(1984+i))).every(Boolean)&&Array.from({length:4},(_,i)=>claimIds.has('AKB15-C'+(2078+i))).every(Boolean)&&plan&&live,'H469 sources, claims, separate schedule and group as-run records exist.');`,
  ` requireValue(plan.access.venue_capacity===125&&plan.access.application_categories.length===5&&plan.access.application_window.includes('2020-12-27')&&plan.access.announced_cast_count===15&&plan.access.seven_newly_promoted_members_first_performance.includes('announced')&&plan.access.lottery_odds_and_results==='unknown','H469 preserves entry capacity, announced applicants and members without inventing odds or attendance.');`,
  ` requireValue(plan.access.platforms.DMM.archive_days===30&&plan.access.platforms.VR_SQUARE.archive===false&&plan.access.platforms['17LIVE'].aftertalk===true&&plan.access.platform_prices_and_overseas_eligibility==='unknown'&&live.access.group_completion_supported===true&&live.access.complete_individual_as_run_cast==='unknown'&&live.access.audience_count==='unknown','H469 distinguishes DMM archive from live-only routes and group completion from unknown roster/audience.');`,
  ` requireValue(row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&researchSummary.h469_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1278&&memberRosterRegister.date_evidence.length===3535&&historyMatrix.counts.rows===457&&historyMatrix.counts.checks===456&&historyMatrix.counts.gap===439&&report.includes('research-only'),'H469 is a bounded research-only access event with no new member-year or runtime claims.');`,
  '});',
].join('\n');
const marker = '\nconst result = {';
must(validator.lastIndexOf(marker) >= 0 && !validator.includes("check('H469 separates"), 'H469 validator insertion point missing or already applied.');
validator = validator.slice(0, validator.lastIndexOf(marker)) + `\n${check}\n` + validator.slice(validator.lastIndexOf(marker) + 1);

const total = { sources: sources.length, claims: claims.length, groups: events.length, members: coverage.counts.source_member_event_candidate_rows, years: coverage.member_years.length, dates: roster.date_evidence.length, matrix: matrix.counts };
const report = `# H469｜2020大晦日劇場公演：125席、候補抽選與直播／回看分流\n\n## 史實與來源層級\n\n- 12月25日官方公告預告12月31日17:30劇場公演，列出「なぁおん」「ゆいみゃお」「みぃゆき」「さきりんご」四組社交距離公演組合與15名預定出演者，亦稱七位剛升格成員有首次表演。所有人名與單位在本批維持「預定」；後續存檔只支持團體活動舉行，不足以核實完整實演名單或七人各自的實演。\n- 官方票務頁列劇場125席、五種會員／權利申請枠、12月26日0時至27日20時申請、12月28日19時前公布結果。候補1–30號是候補安排，不是中籤率；未能買票的候補到場者可在Lobby看螢幕，但不能參加送別。沒有票房結果、實際入場人數或Lobby使用紀錄。\n- 票價公告為一般男性¥4,200、一般女性及小學生至高中生¥3,200、未入學兒童免費且須成人同行；劇場付款只收日圓現金。這些是2020公告中的歷史規則，並非遊戲對任何玩家的現在建議。\n- 配信公告：DMM Live!! ON DEMAND直播，當日24時起限期30日回看；VR SQUARE與17LIVE列直播，17LIVE另有公演後talk。公告沒有說平台費用、帳號註冊門檻或海外地域資格。其後JLOD存檔索引標示12月31日17:30及AKB48劇場，17LIVE官方後續新聞亦把本場列為既往節目，故團體層級可以確認曾舉行；JLOD影片頁本次未能直接開啟，沒有個人實演、觀眾數或實際回看結果證據。\n- 成員維度不湊數：這批沒有新增成員年題材。七人的「首次表演」仍是官方預告；只有取得具名as-run證據後才會作個人題材計數。其他成員可共享團體主題，但不能從15人預告推斷全部上台。\n\n## 玩家遭遇草稿（research-only，未接入runtime）\n\n### 你有兩天時間決定，卻未必有一個完整晚上\n\n角色在12月25日讀到公告：劇場只有125席，申請窗口於翌日凌晨開放，兩天後截止；同一晚又有DMM、VR SQUARE、17LIVE三種不同回看方式。這不是「買到票就必定進場」的單一抉擇，而是角色先要符合申請枠，跟著在有限時間內選擇如何參與。\n\n- **已符合某一申請枠、能配合12月26–27日截止**：提交申請後等待12月28日結果。不同枠的資格不等於成功率；遊戲不擲造勝率。成功與否不由粉絲度或花更多錢必定改變。\n- **學生或帶小孩的家庭**：票價、年齡類別、同行成人、跨年安排與交通時間一起影響可行性；可以先看是否有合資格的申請方式，也可以不申請。角色的實際家庭結構與性別設定要自行運算，不預設誰必須付哪一價。\n- **候補順位1–30，到場仍無票**：官方公告提供Lobby螢幕觀賞選項，但不含送別。角色可以選擇不遠行、到場等候或臨時離開；若無法確定取得觀賞資格，車費與假期就成為真實成本，不能以「候補必入」寫事件。\n- **工作／照顧責任撞正17:30**：可以調班、維持工作而錯過直播，或在服務與地區資格允許時考慮DMM限期回看。VR SQUARE和17LIVE在該公告只列直播；不能把它們寫成與DMM相同的30日回看。\n- **海外玩家或沒有合資格會員枠**：若平台當時在所在地可用，可看已公布的配信；但規則未證明海外服務、免費、可跨區註冊或有通用觀看連結。未能接觸者可以只讀新聞、遲些看歷史存檔，或完全跳過。\n\n玩家可以只記得四組搭檔的公告，也可以因不能入場而記得短短的抽選窗口；錯過、只看一段、沒有資格、沒有觀看和日後再回來，都可以正常合流。不得將觀賞或消費轉成成員對玩家的私人好感。\n\n## 入庫及缺口\n\n- 新增3來源／4主張／2筆分開的行程與團體實演事件；0成員列／身份／人年／日期事實。預定的15名名單及七人首次表演宣告沒有計入任何個人成員年度題材。\n- 累計${total.sources}來源／${total.claims}主張／${total.groups}群體事件／${total.members}成員候選；${coverage.members.length}身份／${total.years}點狀人年（完整分母unknown）／${total.dates}日期證據；矩陣${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap} gap。\n- 未知：實際到場與候補、完整實演名單、七位新升格者各自是否演出、DMM以外回看、海外資格、平台費用、觀眾數、17LIVE aftertalk觀看情況、玩家結果。\n- research-only；指定驗收器只核對研究索引及凍結v0.11，不等於runtime、存檔、replay或遊戲內實玩。\n\n## 新來源\n\n${newSources.map((source) => `- ${source.id}｜${source.title}：${source.url}（${source.source_level}）`).join('\n')}\n\n## 延續來源\n\n- AKB15-S161–S163：${sources.find((source) => source.id === 'AKB15-S162').url}（周年原案、延期與回看公告）\n`;

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.coverage, coverage); put(P.roster, roster); put(P.matrix, matrix); write(P.validator, validator); write(P.report, report);
Object.assign(summary, {
  latest_research_batch: 'H469', latest_batch: 'H469', latest_research_batch_date: '2026-11-17', latest_batch_runtime_changed: false, h469_runtime_changed: false,
  h469_sources_added: 3, h469_claims_added: 4, h469_group_events_added: 2, h469_group_events_updated: 0,
  h469_member_rows_added: 0, h469_identities_added: 0, h469_point_years_added: 0, h469_point_years_updated: 0, h469_date_facts_added: 0,
  sources: total.sources, claims: total.claims, group_event_research_rows: total.groups, member_event_candidates: total.members,
  known_verified_member_year_records: total.years, member_date_evidence_facts: total.dates,
  latest_batch_sources_added: 3, latest_batch_claims_added: 4, latest_batch_group_events_added: 2, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 0, latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  latest_batch_member_event_candidates_counted: 0, latest_batch_member_years_added: 0, latest_batch_member_years_updated: 0,
  latest_batch_member_names: [], latest_batch_new_member_year_names: [], latest_batch_member_year_names_updated: [],
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 0, latest_batch_identity_records_added: 0,
  latest_batch_member_event_rows_promoted: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_identity_unresolved_name_only_candidates: 0,
  latest_batch_counts: { sources: 3, claims: 4, group_events_added: 2, group_events_updated: 0, member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 3, claims: 4, group_events_added: 2, group_events_updated: 0, member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_batch_note: 'H469 separates a 15-person/7-first-performance advance announcement, seat lottery and DMM/VR/17LIVE routes from later group-level completion evidence; no individual as-run cast is inferred.',
  latest_research_batch_note: 'H469 adds official 125-seat and fee/entry/platform terms plus later JLOD and 17LIVE group records; the seven promoted members’ actual performance and all fan outcomes remain unknown.',
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  research_validation_passed: null, research_validation_failed: null, research_validation_note: 'Pending H469; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: P.validation },
});
put(P.summary, summary);
const prepend = (path, content) => write(path, `${content}\n${read(path)}`);
prepend('PROGRESS.md', `## H469｜年末劇場公演票務與直播入口（研究已寫入，驗收待跑）\n\n- 3來源／4主張／2行程與團體as-run紀錄；0成員列、身份、人年或日期事實。公告的15人名單及7人初演仍為scheduled-only。\n- 累計${total.sources}來源／${total.claims}主張／${total.groups}群體事件／${total.members}成員候選；421身份／${total.years}點狀人年（分母unknown）／${total.dates}日期；矩陣${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap} gap。\n- 本批research-only。詳見[H469研究稿](${P.report})。\n`);
prepend('TASKS.md', `## H469｜大晦日劇場公演：候補抽選與配信平台（驗收待跑）\n\n- [x] 核實125席、五種申請枠、短期限、票價類別、候補Lobby選項與三平台回看差異。\n- [x] 以JLOD索引與17LIVE後續官方資料交叉支持團體層級活動曾舉行；不補完整個人實演名單。\n- [x] 七位新升格成員的「首次表演」只留作預定內容，未計入個人年度題材。\n- [ ] 跑指定研究驗收器，核對計數及凍結邊界，再更新交接。\n- [ ] runtime、存檔、replay及玩家實玩未驗；本批不得標示為可玩。\n`);
prepend('SOURCE_INVENTORY.md', `## H469來源｜劇場15周年大晦日公演票務、配信與後續存檔（AKB15-S1984–S1986）\n\n| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n${newSources.map((source) => `| ${source.id} | ${source.title} | ${source.url} | ${source.source_level}；公告名單不等於實演名單。 |`).join('\n')}\n\n`);
prepend('RESEARCH_REPORT.md', `# H469研究進度｜大晦日劇場公演的座位、門檻與線上回看\n\n3 sources / 4 claims / 2 scheduled and group-level as-run event rows; zero member rows, identities, point-years or date facts. ${total.sources}/${total.claims}/${total.groups}/${total.members}; 421 identities / ${total.years} point-years (denominator unknown) / ${total.dates} date facts; matrix ${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap}. Research-only; validator pending. See [H469 report](${P.report}).\n\n`);
let readme = read('README.md');
const sep = readme.indexOf('\n'); must(sep >= 0, 'README heading separator missing.');
readme = readme.slice(0, sep + 1) + `\n## Latest research checkpoint — H469 (validator pending)\n2020 New Year’s Eve theater show: 125-seat application rules and three platform routes are recorded; later sources confirm group completion, while the full as-run member list remains unknown. Research-only.\n\n` + readme.slice(sep + 1);
write('README.md', readme);
prepend('CODEX_HANDOFF.md', `## Latest checkpoint — H469 (research applied; validator pending)\n- Backup: ${backup}.\n- S1984–S1986 / C2078–C2081; two event rows (scheduled and group as-run); no member/year/date additions; announced cast and first performances remain scheduled-only.\n- Totals ${total.sources}/${total.claims}/${total.groups}/${total.members}; 421 identities / ${total.years} point-years (denominator unknown) / ${total.dates} date facts; matrix ${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap}.\n- Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`);
prepend('DEBUG_HANDOFF.md', `## Current checkpoint — H469 (research applied; validator pending)\n- Backup: ${backup}. JLOD archive metadata and a 17LIVE provider retrospective support only group-level completion; do not claim a full member roster or viewer count.\n- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`);
console.log(JSON.stringify({ batch: 'H469', backup, totals: { ...total, identities: coverage.members.length }, sourceIds: newSources.map((source) => source.id), claimIds: newClaims.map((claim) => claim.id), researchOnly: true }, null, 2));

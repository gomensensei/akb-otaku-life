import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};
const addUnique = (values, additions) => [...new Set([...(values ?? []), ...additions])];

const dir = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const ids = {
  source: 'AKB15-S532',
  mvpClaim: 'AKB15-C517',
  voteClaim: 'AKB15-C518',
  birthdayClaim: 'AKB15-C519',
  birthdayEvent: 'akb-2006-48-day-and-team-a-stage-preview',
  mvpEvent: 'akb-2006-first-100-performance-mvp-recognition',
  voteEvent: 'akb-2006-theater-popularity-vote-box-installation',
  takahashiEvent: 'akb15-member-2006-takahashi-48day-birthday',
};

const sources = [{
  id: ids.source,
  title: 'AKB48 Official Blog：４８の日',
  url: 'https://ameblo.jp/akihabara48/entry-10011091653.html',
  published_at: '2006-04-08T03:39:25+09:00',
  publication_date_status: 'Ameba search listing exposes the exact 2006-04-08 03:39:25 JST timestamp; the directly opened article body labels the same day as April 8.',
  retrieved_at: '2026-10-26',
  source_level: 'A_official_group_blog_contemporary_theater_engagement_and_member_birthday_notice',
  observed_via: 'Directly opened the AKB48 Official Blog article and cross-checked its timestamp in the indexed official blog entry. It identifies April 8 as 48の日 and Team A member 高橋みなみ’s 15th birthday; says Team A rehearsal for a new stage was nearing completion with an April 15 performance planned; records the first 100-performance MVP attendee during the 107th performance, planned recognition and gifts; and says a theater popularity-vote box was installed, with one vote per person using a supporter card associated with a purchased performance ticket, results to inform a performance-composition meeting. It gives no MVP identity, setlist result, individual vote total, ticket price, admission probability, exact card issuance procedure, or evidence of any named person attending the relevant show.',
  content_sensitivity: 'public_theater_engagement_rule_and_named_member_birthday; no private reaction inferred',
  claims: [ids.mvpClaim, ids.voteClaim, ids.birthdayClaim],
}];

const claims = [
  {
    id: ids.mvpClaim,
    claim: 'AKB48官方Blog於2006-04-08記錄，當日為劇場第107回公演，首次有一位觀眾達成MVP（累計觀看100回）條件；作者稱會在劇場掛上MVP者可自選暱稱的名牌，並預告稍後交付A或K全員簽名T恤及全員合照。文章沒有公布該觀眾身份，也未說明逐場入場／點算制度、票價、申請流程或玩家能否獲同樣資格。',
    source_ids: [ids.source],
    event_date: '2006-04-08',
    known_since: '2006-04-08',
    date_precision: 'Ameba official-blog listing gives 2006-04-08 03:39:25 JST; the post describes that date as the 107th theater performance.',
    verification_status: 'directly_accessed_official_contemporary_blog; one anonymous attendee achievement and promised benefits; no access or identity details',
    scope: 'Use the 100-performance MVP as a sourced collective fandom milestone. Keep the first attendee unnamed; do not grant the player an MVP badge unless their own recorded eligible visits reach a separately designed requirement. The source does not define that tracking system or current benefit eligibility. Do not infer member affection, guaranteed photo access, or an admission route.',
  },
  {
    id: ids.voteClaim,
    claim: 'AKB48官方Blog稱2006-04-08起劇場設置「人気投票ボックス」；投票資格連於購買公演票所得的サポーターズカード，每人限投一次，結果交由公演構成會議參考。公告沒有公布投票結果、被選成員、各人票數或因此更動了哪一場曲目；這是劇場內的投票安排，不等同後來以唱片／會員資格參與的選拔總選舉。',
    source_ids: [ids.source],
    event_date: '2006-04-08',
    known_since: '2006-04-08',
    date_precision: 'The official post is timestamped 2006-04-08 03:39:25 JST and says the box is installed from that day.',
    verification_status: 'directly_accessed_official_contemporary_notice_of_one_vote_per_person_and_advisory_setlist_input; result_unknown',
    scope: 'This can inspire a small local theater ballot mechanic, but preserve that only ticket-linked supporter cards were specified and the result merely informs a composition meeting. Do not invent vote outcomes, candidate lists, song changes, overseas access, or a fan-wide consensus. Keep it distinct from the 2009 single-selection election.',
  },
  {
    id: ids.birthdayClaim,
    claim: 'AKB48官方Blog於2006-04-08稱該日為「48の日」，並明確指出Team A成員高橋みなみ迎來15歲生日；同文稱Team A的新公演排練已近尾聲，預定4月15日演出。這是生日公開提及及團體排程消息，不是生日公演／慶祝活動的證明，也不證明高橋みなみ在該日到場、收到玩家信件或作出私人回應。',
    source_ids: [ids.source],
    event_date: '2006-04-08/2006-04-15',
    known_since: '2006-04-08',
    date_precision: 'The blog post is timestamped April 8 at 03:39:25 JST; April 15 is an announced future performance date.',
    verification_status: 'directly_accessed_official_current_member_birthday_mention_and_scheduled_team_a_stage_notice',
    scope: 'Count one public 2006 member-topic for 高橋みなみ. Retain the date-specific official Team A identification as a presence/status slice only, not proof she attended the theater post or performed that day. Keep the April 15 show as scheduled at the time of the post.',
  },
];

const groupEvents = [
  {
    id: ids.birthdayEvent,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-04-08/2006-04-15',
    known_since: '2006-04-08',
    kind: '48_day_and_team_a_stage_advance_notice',
    source_ids: [ids.source],
    claim_ids: [ids.birthdayClaim],
    verification_status: 'official_blog_confirms_48_day_and_takahashi_birthday; april_15_new_stage_is_scheduled_only_at_notice_time',
    actual_attendance: 'No audience or member attendance roster is supplied. April 15 is a future schedule in the April 8 post.',
    playability: 'research_only; no player viewing, ticket or birthday-event mechanic implemented',
    scope_note: 'Keep the birthday mention separate from a birthday celebration; the post only identifies 高橋みなみ as a Team A member and says a new performance is planned for April 15. Do not claim member-player interaction or infer that every player had access to the blog.',
  },
  {
    id: ids.mvpEvent,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-04-08',
    known_since: '2006-04-08',
    kind: 'first_theater_100_performance_mvp_recognition',
    source_ids: [ids.source],
    claim_ids: [ids.mvpClaim],
    verification_status: 'official_blog_reports_one_unnamed_100_performance_attendee_at_the_107th_show',
    actual_attendance: 'The official author says the first MVP attendee attended 100 theater performances by the 107th performance. The person is not named.',
    playability: 'research_only; no visit ledger, eligibility system, award, photograph or merchandise mechanic implemented',
    scope_note: 'Treat this as one anonymous attendee’s milestone and promised recognition, not a universal reward guarantee. No member names or private response are attached.',
  },
  {
    id: ids.voteEvent,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-04-08',
    known_since: '2006-04-08',
    kind: 'theater_popularity_vote_box_installation',
    source_ids: [ids.source],
    claim_ids: [ids.voteClaim],
    verification_status: 'official_blog_describes_ticket_linked_supporter_card_one_vote_per_person_and_advisory_use_for_show_composition',
    actual_attendance: 'The vote box was stated to be installed in the theater from April 8. No results or resulting set-list change are known from this source.',
    playability: 'research_only; no ballot, candidate list, vote result or set-list simulation implemented',
    scope_note: 'This early theater popularity ballot is not the later single-selection election. Preserve the one-vote rule, ticket-linked supporter-card wording, and advisory-only result; price, card issuance procedure and outcome unknown.',
  },
];

const memberEvents = [{
  id: ids.takahashiEvent,
  generation: 1,
  member_id: 'akb-person:b74d55ad9b06',
  member_name_ja: '高橋みなみ',
  event_date: '2006-04-08',
  announcement_date: '2006-04-08',
  known_since: '2006-04-08',
  kind: 'official_member_birthday_mention_and_team_affiliation',
  topic_group: '2006_takahashi_48day_birthday_and_team_a_stage_preparation',
  related_event_id: ids.birthdayEvent,
  source_ids: [ids.source],
  claim_ids: [ids.birthdayClaim],
  verification_status: 'official_blog_identifies_takahashi_as_team_a_member_on_her_15th_birthday; no birthday-event attendance or personal interaction inferred',
  content_sensitivity: 'public_member_metadata',
  member_year_counted: true,
  playability: 'research_only; no runtime encounter implemented',
  scope_note: 'Count one public 2006 topic for 高橋みなみ. The article names her 15th birthday and Team A status; it does not report a birthday celebration or private member-fan interaction.',
}];

const sourcePath = `${dir}/sources.json`;
const claimPath = `${dir}/claims.json`;
const eventPath = `${dir}/events.json`;
const memberEventPath = `${dir}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));
write(eventPath, upsert(read(eventPath), groupEvents));
write(memberEventPath, upsert(read(memberEventPath), memberEvents));

const stagedPath = `${chronology}/staged-members.json`;
const staged = read(stagedPath);
const takahashi = staged.find((person) => person.id === 'akb-person:b74d55ad9b06' && person.name_ja === '高橋みなみ');
if (!takahashi) throw new Error('Canonical 高橋みなみ record missing; refusing to create a duplicate identity.');
const existingSlice = takahashi.membership_intervals_verified.find((slice) => slice.activity_presence_at === '2006-04-08' && slice.source_ids?.includes(ids.source));
if (!existingSlice) {
  takahashi.source_ids = addUnique(takahashi.source_ids, [ids.source]);
  takahashi.membership_intervals_verified.push({
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2006-04-08',
    interval_type: 'date-specific official blog identifies 高橋みなみ as a Team A member and notes her birthday; does not prove theater attendance or performance',
    source_ids: [ids.source],
    verification_status: 'verified_official_public_member_status_on_one_date_only; no continuous membership interval or event attendance inferred',
  });
  takahashi.verification_status = `${takahashi.verification_status}; official AKB48 blog identifies 高橋みなみ as a Team A member on 2006-04-08; date-specific status only`;
}
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H87',
  title: '2006 48の日, Team A stage preview, first MVP milestone and theater ballot',
  year_range: '2006',
  claim_ids: [ids.mvpClaim, ids.voteClaim, ids.birthdayClaim],
  research_status: 'The April 8 official blog directly records 高橋みなみ’s 15th birthday mention and the planned April 15 Team A stage, the first anonymous 100-performance MVP at the 107th performance, and a one-person theater popularity ballot tied to the supporter card associated with a purchased ticket. Member fan reaction, MVP identity, price, ballot result, composition outcome and player eligibility remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the 100-performance MVP anonymous and its announced recognition distinct from a guaranteed player reward. Preserve the popularity-box rule as one vote per person via a ticket-linked supporter card; its result only informs a composition meeting, with no sourced winner or resulting setlist. Do not conflate this 2006 theater ballot with the 2009 single-selection election. Count one public 2006 topic for 高橋みなみ based on the official birthday/status mention; do not invent a birthday celebration, attendance, member reply or affection. The new Team A stage on April 15 is scheduled-only from the April 8 notice. Allow a future story to include blog discovery, theater attendance if independently eligible, no ticket, no vote, an existing fan, unrelated interests and later discovery. Research-only; no runtime changes.',
  evidence: [
    `${dir}/sources.json#${ids.source}`,
    `${dir}/claims.json#${ids.mvpClaim}`,
    `${dir}/claims.json#${ids.voteClaim}`,
    `${dir}/claims.json#${ids.birthdayClaim}`,
    `${dir}/member-events.json#${ids.takahashiEvent}`,
    'docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds three group-event entries, one source-backed 高橋みなみ topic and one date-specific status slice. This does not implement a theater ballot, attendance tracker, MVP reward or player-story event.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

const reportPath = 'docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md';
const report = `# H87：2006年「48の日」、劇場MVP與人気投票ボックス\n\n## 研究問題\n\nH86補到6月時，回查2006年較早的劇場互動資料，檢視「成為粉絲」是否只能由唱片發售與電視曝光帶動。2006年4月8日的官方記錄顯示，劇場本身已有累積觀看里程碑與觀眾投票安排；這些是局部劇場制度，不等於之後的單曲總選舉。\n\n## 已核實內容\n\nAKB48官方Blog於2006-04-08 03:39:25 JST發文，稱4月8日為「48の日」，並提到Team A成員高橋みなみ的15歲生日；Team A正準備新公演，原帖預告4月15日演出。這證明當日公開提及生日及所屬，不證明有生日公演、成員實際出席或玩家接觸。\n\n同一篇文章稱當日為劇場第107回公演，首次有觀眾達成觀看100回的MVP條件。作者預告會在劇場展示該觀眾自選暱稱的名牌，並稍後提供A或K全員簽名T恤及全員合照。文章沒有透露該人身份、如何逐次登記、場場票務或玩家能否取得相同權益。\n\n官方也稱劇場當日起設「人気投票ボックス」：投票權連於購買公演票所得的サポーターズカード，一人一票，結果作為公演構成會議的參考。沒有結果、票數、得票者或因投票而改動曲目的紀錄。本地劇場投票可成為玩家有限度參與的感受入口，但不應被寫成2009年唱片／會籍資格總選舉的早期同制版本。\n\n## 可延伸的玩家遭遇草稿（未接runtime）\n\n**場景 A：你在官方Blog看到「48の日」。** 你可能剛好住在東京附近，可能在上學／輪班，亦可能只是當時使用功能手機瀏覽偶像消息。你讀到Team A準備新公演，也看到高橋みなみ生日公開消息。選項可以是記下4月15日預定首演、先把時間留給功課／工作、只轉告朋友、或當作一則新聞略過。不要自動假設你知道成員、會去劇場或形成首推。\n\n**場景 B：第107回公演後傳來「100回MVP」消息。** 若玩家過去已累積足夠劇場記憶，可以把這當作「原來有人真的常來」的靈感；遠方玩家可只在多年後讀到，偶爾到場的人也可以沒有共鳴。只有在遊戲已保存玩家逐次、合資格的實際入場記錄，且另行設計當年驗收規則後，才可判斷是否形成自己的長期里程碑；不以購物金額或抽象粉絲度自動頒獎。\n\n**場景 C：售票卡上的一票要投給誰？** 若玩家當次已買票並持有公告所述サポーターズカード，可以投一票；也可不投、未買票／未進場而沒有投票資格，或稍後才知道劇場曾有這個盒子。結果只「供構成會議參考」，不保證某位成員上場或某首歌留下。玩家投票不該替全體粉絲表態，也不應改寫官方歷史。\n\n這些場景是根據公開規則創作的條件遭遇，玩家對消息的情緒與回憶均屬虛構個人經歷。成員沒有對玩家的私人對話、好感或承諾。\n\n## 遊戲邏輯與不確定項目\n\n- MVP人數與獎項只依單一官方文章；入場核算方式、是否要連續或本人觀劇、具體申請程序及後續是否全部交付，均未知。\n- 投票資格照原文寫成「買公演票所得的supporters card」；原文沒有完整說明領卡／持卡細節、場次限制、票價、卡片是否只能一票或結果實際如何採納。不可補造。\n- 4月15日只是4月8日發文時的預定新公演日期；本研究不以該貼文證明已完成首演。\n- 高橋みなみ的生日屬公開人物資料；本批只計一個年度題材／日期限定身份切片，不增加對她的私人心理解讀。\n- 劇場出席受地域、時間、票務與家庭／工作安排限制；這些條件需要各自來源與玩法驗收，不能由住東京或某種職業直接判定成功／失敗。\n\n## 來源與接入\n\n- [AKB48 Official Blog「４８の日」](https://ameblo.jp/akihabara48/entry-10011091653.html)：直讀文章；Ameba索引列2006-04-08 03:39:25 JST。所有數量、獎項與投票路徑均按官方文章措辭摘要。\n- 新增來源AKB15-S532、主張AKB15-C517–C519、三筆團體事件及高橋みなみ一筆成員topic。\n- H87在驗收矩陣列為runtime gap；沒有新增可玩事件，沒有修改engine／存檔／版本凍結。研究資料驗收不是實玩驗收。\n`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const timelinePath = resolve(root, 'docs/research/akb-2005-2008-timeline.md');
let timeline = readFileSync(timelinePath, 'utf8');
const h87Timeline = '| 2006-04-08 | 官方Blog稱該日為「48の日」，公開提及Team A成員高橋みなみ15歲生日；Team A新公演排練近尾聲、4月15日為預定日期。同篇記錄第107回劇場公演首次出現100回觀劇MVP，並預告名牌、簽名T恤與全員照；劇場亦設一人一票、使用售票所得サポーターズカード的人気投票ボックス，結果只供公演構成會議參考 | [AKB48官方Blog](https://ameblo.jp/akihabara48/entry-10011091653.html)直讀；Ameba索引提供03:39:25 JST時間。MVP身份、點算／入場細則、票價、投票結果及實際曲目影響未知；4月15日仍是預定。 | 高橋みなみ只增加一個生日／Team A公開身份題材與4月8日日期切片，不推生日活動或個別出席。MVP可作長期劇場記憶的靈感，但必須有玩家實際觀看記錄才談成就；投票需當次票券卡條件，能投、不投、未進場或後來才知道皆可。與2009總選不同，H87 research-only，見[48の日研究稿](akb-2006-48-day-mvp-and-theater-vote-h87.md) |';
if (!timeline.includes('H87 research-only')) {
  const anchor = '| 2006-04-01 |';
  const index = timeline.indexOf(anchor);
  if (index < 0) throw new Error('Could not locate 2006-04-01 timeline anchor');
  const end = timeline.indexOf('\n', index);
  timeline = `${timeline.slice(0, end + 1)}${h87Timeline}\n${timeline.slice(end + 1)}`;
  writeFileSync(timelinePath, timeline, 'utf8');
}

console.log(JSON.stringify({
  source: ids.source,
  claims: [ids.mvpClaim, ids.voteClaim, ids.birthdayClaim],
  groupEvents: groupEvents.map((row) => row.id),
  memberTopic: ids.takahashiEvent,
  matrix: matrix.counts,
  report: reportPath,
}, null, 2));

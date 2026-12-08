import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const write = (p, v) => writeFileSync(resolve(root, p), JSON.stringify(v, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((r) => [r.id, r]));
  for (const r of additions) map.set(r.id, r);
  return [...map.values()];
};
const unique = (a) => [...new Set(a)];
const base = 'data/research/2026-10-25-akb-milestones';
const chrono = 'data/research/2026-10-25-member-chronology';
const sourceIds = ['AKB15-S533','AKB15-S534','AKB15-S535','AKB15-S536'];
const claimIds = ['AKB15-C520','AKB15-C521','AKB15-C522','AKB15-C523'];
const events = {
  opening: 'akb-2006-team-a-a3-who-is-for-someone-opening',
  highfive: 'akb-2006-a3-opening-show-high-five',
  stamp: 'akb-2006-a3-opening-night-finger-stamp',
  debut: 'akb-2006-defstar-major-debut-announced-at-theater',
  selection: 'akb-2006-aitakatta-major-debut-details-and-20-selection-announced',
};
const sources = [
  { id: sourceIds[0], title: 'AKB48公式サイト：クロニクル（2006年8月20日項目）', url: 'https://www.akb48.co.jp/about/chronicle/index.php?year=2009', published_at: null, publication_date_status: 'Official chronicle search-index excerpt exposes 2006 August entries; direct linked page returned 404. Original publication/update date unknown.', retrieved_at: '2026-10-26', source_level: 'A_official_group_chronicle_index_excerpt_only', observed_via: 'Index excerpt lists Aug. 20 Team A 3rd Stage opening, 13:00 post-show high-five, 18:00 finger-stamp event, and DefSTAR debut announcement; also lists Aug. 30 title and selection details. Direct page unavailable (404), so this record preserves only the excerpt.', content_sensitivity: 'public_group_history; no individual private reaction inferred', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'AKB48公式サイト：Team A 3rd stage「誰かのために」公演記録', url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=2', published_at: null, publication_date_status: 'The product page references a 2013-01-01 release; exact page publication/update time unknown.', retrieved_at: '2026-10-26', source_level: 'A_official_stage_recording_catalog_index_excerpt_only', observed_via: 'Search-index excerpt gives stage period 2006-08-20 through 2007-01-25 and 20 recording credits. Direct open returned 503. Recording credits are not a first-night attendance list.', content_sensitivity: 'public_stage_catalog_metadata; no per-night attendance inferred', claims: [claimIds[1]] },
  { id: sourceIds[2], title: 'livedoorニュース：AKB48、デビューの詳細が明らかに', url: 'https://news.livedoor.com/article/detail/2384803/', published_at: '2006-08-30T13:50:00+09:00', publication_date_status: 'Direct article displays 2006-08-30 13:50 JST.', retrieved_at: '2026-10-26', source_level: 'B_contemporary_news_report_directly_accessed', observed_via: 'Directly read article lines 24-28: reports about 1,000 people queued for the Aug. 20 A3 opening; the DefSTAR announcement had been made Aug. 20; names 「会いたかった」, planned Oct. 25 release and all 20 selected members (11 Team A, 9 Team K). Does not establish ticket success, full audience, or private member reactions.', content_sensitivity: 'public_group_history_and_named_professional_selection', claims: [claimIds[2]] },
  { id: sourceIds[3], title: 'AKB48＠メモリスト：チームA 3rd「誰かのために」初日夜公演（モニター観戦）', url: 'https://akb48.blog.fc2.com/blog-entry-225.html', published_at: '2006-08-20T23:54:00+09:00', publication_date_status: 'Search result exposes 2006-08-20 23:54 JST; direct page returned 403.', retrieved_at: '2026-10-26', source_level: 'C_single_contemporaneous_fan_observer_report_index_excerpt_only', observed_via: 'Index excerpt attributes to one observer a monitor viewing after a friend passed a ticket/lottery item; author says audio was quiet and some parts were missed; excerpt mentions the finger-stamp activity. Direct page blocked (403). Not a general access rule or proof that every monitor viewer could participate.', content_sensitivity: 'attributed_individual_public_fan_observation', claims: [claimIds[3]] },
];
const claims = [
  { id: claimIds[0], claim: 'AKB48官方Chronicle搜尋索引列出2006-08-20為Team A 3rd Stage「誰かのために」初日；13時公演後舉行メンバー全員ハイタッチ，18時公演後舉行「指スタンプ」，並在劇場公布DefSTAR主流出道。原頁本輪直連404，首日活動細節目前限於索引摘錄；資格、票券、容量、實際參與者及完整當晚出演名單未知。', source_ids: [sourceIds[0]], event_date: '2006-08-20', known_since: null, date_precision: 'Official chronicle index gives the date and show times; original page publication/update time unknown.', verification_status: 'official_index_excerpt_only; page returned 404; contemporary Aug. 30 report independently confirms the opening and debut announcement, not the two after-show formats', scope: 'Preserve ハイタッチ and 指スタンプ as separate show-specific formats. Do not rename either as handshake or invent eligibility, participation, queue, capacity, or complete cast. Research-only until accessible rule details are found.' },
  { id: claimIds[1], claim: 'AKB48官方ディスコグラフィー搜尋索引列Team A 3rd stage「誰かのために」公演期間為2006-08-20至2007-01-25，並列出20名錄音成員。同期新聞可核初日；錄音名單不是2006-08-20某場的實際出演名單。官方商品頁本輪直連503，故期間資料目前為索引摘錄。', source_ids: [sourceIds[1], sourceIds[2]], event_date: '2006-08-20/2007-01-25', known_since: '2006-08-30', date_precision: 'Contemporary news gives the Aug. 20 opening; stage catalog index gives the period end. Catalog page update time unknown.', verification_status: 'contemporary_news_confirms_opening; official_stage_period_and_recording_credits_index_excerpt_only', scope: 'Use this as a group stage arc only. Do not turn recording credits into per-night attendance or continuous membership dates.' },
  { id: claimIds[2], claim: 'livedoorニュース於2006-08-30 13:50 JST報道，Team A 3rd Stage初日於8月20日舉行，約1,000人排隊；AKB48在8月20日公布主流出道，8月30日公布「会いたかった」為10月25日預定發行曲，並列出20名選拔成員（Team A 11人、Team K 9人）。約1,000人是媒體報道的排隊估值，不是觀眾數、售票成功數或出席總數；報道沒有提供名單外成員的感受或買家數。', source_ids: [sourceIds[2]], event_date: '2006-08-20/2006-08-30', known_since: '2006-08-30', date_precision: 'Direct article timestamp is 2006-08-30 13:50 JST; it retrospectively reports the Aug. 20 opening and announcement.', verification_status: 'directly_accessed_contemporary_news; queue count attributed to article; named selection and planned release directly reported', scope: 'Separate Aug. 20 announcement from Aug. 30 song/title/selection details. This was not a fan ballot. Count one shared topic for each directly named selected member, without inferring individual reactions, recording attendance, or how non-selected members felt. Oct. 25 is scheduled in this article.' },
  { id: claimIds[3], claim: '一篇2006-08-20 23:54 JST的觀演博客搜尋索引稱作者經朋友轉交票券／抽選券後在モニター觀戰，部分內容因音量較小而聽不清，並提到指印活動。原頁本輪403；券種規則、一般觀眾monitor權利、作者是否參與指印及其他人的接觸途徑均未核實。只是一名觀察者的個人記錄。', source_ids: [sourceIds[3]], event_date: '2006-08-20', known_since: '2006-08-20', date_precision: 'Index displays 2006-08-20 23:54 JST; direct page returned HTTP 403.', verification_status: 'single_fan_report_index_excerpt_only; blocked original and not cross-checked', scope: 'Keep as an attributed one-person research lead only; do not generalize monitor viewing, pass-along ticket or lottery rules. No member topic is counted from this inaccessible source.' },
];
const groupEvents = [
  { id: events.opening, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-08-20', known_since: '2006-08-30', kind: 'team_a_third_stage_opening', source_ids: [sourceIds[0],sourceIds[1],sourceIds[2]], claim_ids: [claimIds[0],claimIds[1],claimIds[2]], verification_status: 'contemporary news confirms opening; official chrono and stage catalog are index excerpts; approximate queue is reported, not admitted attendance', actual_attendance: 'The article reports about 1,000 people in line. Admitted audience, ticket success and complete first-night cast are unknown.', playability: 'research_only; no runtime ticket draw, venue visit, queue or audience system implemented', scope_note: 'A student may have school, a shift worker may be rostered, a nearby resident may consider travel, and a remote fan may learn later; these are fictional branches. No branch guarantees entry or presumes the player already knows AKB48.' },
  { id: events.highfive, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-08-20 13:00 show after performance', known_since: null, kind: 'team_a_stage_opening_post_show_high_five', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]], verification_status: 'official chronicle index excerpt only; full page unavailable; access and attendance unknown', actual_attendance: 'Index says a high-five with all members followed the 13:00 show. It does not identify eligible or participating viewers.', playability: 'research_only; no contact event, eligibility or member interaction implemented', scope_note: 'Preserve ハイタッチ; do not call this a handshake or one-to-one talk. Actual ticket eligibility remains unknown.' },
  { id: events.stamp, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-08-20 18:00 show after performance', known_since: null, kind: 'team_a_stage_opening_post_show_finger_stamp', source_ids: [sourceIds[0],sourceIds[3]], claim_ids: [claimIds[0],claimIds[3]], verification_status: 'official chronology index excerpt plus one blocked fan report excerpt; access rules unknown', actual_attendance: 'Index lists a finger-stamp activity after the 18:00 show. A single indexed report mentions it but does not establish general eligibility or participation.', playability: 'research_only; no stamp, ticket or fan-contact mechanic implemented', scope_note: 'Keep separate from the 13:00 high-five. Do not infer every ticket holder could participate or choose a member.' },
  { id: events.debut, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-08-20', known_since: '2006-08-30', kind: 'defstar_major_debut_announcement_at_theater', source_ids: [sourceIds[0],sourceIds[2]], claim_ids: [claimIds[0],claimIds[2]], verification_status: 'contemporary news says the decision was announced on Aug. 20; official chronology source is index-only', actual_attendance: 'Aug. 30 article reports that the debut decision was announced at the theater on Aug. 20; reactions are not generalized.', playability: 'research_only; no runtime reveal or fandom progression branch implemented', scope_note: 'Separate event date from presently verified publication date. A future story can include missed or delayed discovery; no fan is presumed to be at the theater.' },
  { id: events.selection, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-08-30', known_since: '2006-08-30', kind: 'aitakatta_major_debut_title_and_20_member_selection_details', source_ids: [sourceIds[0],sourceIds[2]], claim_ids: [claimIds[2]], verification_status: 'direct contemporaneous report names title, planned date and all 20; official chronology is an index excerpt', actual_attendance: 'Published news report, not an in-person event; names 20 selections from Team A and K.', playability: 'research_only; no CD purchase, selection reaction or release mechanic implemented', scope_note: 'The 20-member selection was not a fan vote. Count one shared public topic per directly named member; do not infer individual recording, personal reaction or the response of non-selected members.' },
];
const names = ['高橋みなみ','前田敦子','小嶋陽菜','中西里菜','大江朝美','戸島花','成田梨紗','板野友美','大島麻衣','峯岸みなみ','篠田麻里子','宮澤佐江','大島優子','秋元才加','小林香菜','梅田彩佳','小野恵令奈','野呂佳代','河西智美','松原夏海'];
const stagedPath = chrono + '/staged-members.json';
const discoveryPath = base + '/member-discoveries.json';
const staged = read(stagedPath);
const discoveries = read(discoveryPath);
const selected = names.map((name) => {
  const row = [...staged,...discoveries].find((x) => x.name_ja === name && x.cohort);
  if (!row) throw new Error('No unique existing canonical identity for ' + name);
  return row;
});
if (new Set(selected.map((x) => x.id)).size !== names.length) throw new Error('Selection names do not resolve to unique identities.');
const memberEvents = selected.map((person) => {
  const gen = Number.parseFloat(person.cohort.replace('期',''));
  const suffix = person.id.replace('akb-person:','');
  return {
    id: 'akb15-member-2006-h88-aitakatta-selection-' + suffix,
    generation: gen, cohort: person.cohort, member_id: person.id, member_name_ja: person.name_ja,
    event_date: '2006-08-30', announcement_date: '2006-08-30', known_since: '2006-08-30',
    kind: 'member_named_in_2006_major_debut_selection_report',
    topic_group: '2006_aitakatta_major_debut_selection_announcement',
    related_event_id: events.selection, source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
    verification_status: 'direct_contemporary_news_article_names_member_in_selection; date_specific_public_status_only',
    content_sensitivity: 'public_professional_selection_metadata; no private response, recording, purchase or attendance inferred',
    member_year_counted: true,
    research_target_tier: person.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; no runtime event, member response or personal connection implemented',
    date_precision: 'Livedoor article directly displays 2006-08-30 13:50 JST and names this person among the 20 selected members.',
    scope_note: 'One shared public selection topic for this named member-year. This is not evidence of first-night appearance, recording, purchase, private fan reaction or the response of unselected members.',
  };
});
write(base + '/sources.json', upsert(read(base + '/sources.json'), sources));
write(base + '/claims.json', upsert(read(base + '/claims.json'), claims));
write(base + '/events.json', upsert(read(base + '/events.json'), groupEvents));
write(base + '/member-events.json', upsert(read(base + '/member-events.json'), memberEvents));
for (const selectedPerson of selected) {
  const target = staged.find((x) => x.id === selectedPerson.id) ?? discoveries.find((x) => x.id === selectedPerson.id);
  target.source_ids = unique([...(target.source_ids ?? []), sourceIds[2]]);
  target.membership_intervals_verified ??= [];
  if (!target.membership_intervals_verified.some((s) => s.activity_presence_at === '2006-08-30' && s.source_ids?.includes(sourceIds[2]))) {
    target.membership_intervals_verified.push({
      valid_from: null, valid_to: null, activity_presence_at: '2006-08-30',
      interval_type: 'contemporary report names member in 20-person major-debut selection; one-date public status only',
      source_ids: [sourceIds[2]],
      verification_status: 'verified_contemporary_news_mention; no accession date, continuous interval, recording or performance attendance inferred',
    });
  }
}
write(stagedPath, staged);
write(discoveryPath, discoveries);
const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H88', title: '2006 A3 opening, show-specific post-show events, and 「会いたかった」 selection',
  year_range: '2006', claim_ids: claimIds,
  research_status: 'A contemporary Aug. 30 Livedoor article confirms the Aug. 20 A3 opening, reports about 1,000 queued, says the DefSTAR decision was announced Aug. 20, and lists the 20 selected members and planned 「会いたかった」 Oct. 25 release. Official chronology index excerpt lists 13:00 high-five and 18:00 finger-stamp; its page returned 404. Official stage catalog index gives period/recording credits but returned 503. A same-day fan monitor account is index-only (403) and cannot establish access rules.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Separate Aug. 20 opening/debut announcement from Aug. 30 title/selection detail. Attribute approx. 1,000 to the reported queue, not admitted attendance. Preserve ハイタッチ and 指スタンプ as distinct formats without inventing eligibility. Count one shared topic for each of 20 names directly listed in the contemporary report, including 篠田麻里子 in shared 1.5期 and 成田梨紗 on her existing canonical 1期 identity; add only an Aug. 30 status slice, not join/leave dates. First-night full cast, ticket rules, regional access and non-selected members’ reactions are unknown. Player may attend only if independently eligible, learn later, miss due to school/work, or ignore; the blocked monitor anecdote is not a group rule. Research-only, no runtime or save changes.',
  evidence: [...sourceIds.map((id) => base + '/sources.json#' + id), ...claimIds.map((id) => base + '/claims.json#' + id), 'docs/research/akb-2006-a3-opening-defstar-selection-h88.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Five group-event rows and 20 named selection-topic candidates. Selection is not a fan ballot; recording credits are not first-night attendance. Runtime, save and replay unchanged.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((x) => x.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((x) => x.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((x) => x.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);
const reportLines = [
'# H88：Team A「誰かのために」初日、劇場互動與主流出道選拔',
'',
'## 研究問題',
'',
'由H87的2006年本地劇場投票往前推進，檢查同一時期的公演互動，以及主流出道消息如何由劇場公告逐步變成歌曲和選拔名單。H88只記來源支持的事件，不把劇場初日寫成所有玩家必經的入坑點。',
'',
'## 已核實內容與來源限制',
'',
'AKB48公式サイトChronicle搜尋索引列出2006-08-20為Team A 3rd Stage「誰かのために」初日；13時公演後有メンバー全員ハイタッチ，18時公演後有「指スタンプ」，並宣布DefSTAR RECORDS主流出道。Chronicle原頁本輪直連404，故首日散場活動細節暫以官方索引摘錄保存；資格、隊列、容量、印章參與者和完整出演名單未知。',
'',
'livedoorニュース於2006-08-30 13:50 JST刊出同期報道，稱約1,000人在8月20日Team A 3rd初日排隊。這是報道中的排隊估值，不是觀眾數、成功購票數或出席總數。報道確認主流出道決定已於8月20日在劇場宣布；8月30日公布「会いたかった」為10月25日預定發行曲，直接列出20名選拔成員：Team A 11人、Team K 9人。這不是觀眾投票，報道也沒有交代名單外成員的反應。',
'',
'AKB48公式ディスコグラフィー索引列出公演期間為2006-08-20至2007-01-25及20名錄音成員；商品頁直連503。錄音credit不是8月20日某一場的出席表，不拿來補全首日cast。',
'',
'一篇2006-08-20 23:54 JST的觀演博客索引摘要，記錄一位作者經朋友轉交票券／抽選券後在モニター觀戰，並稱音量較小、部分內容聽不清。原頁本輪403，只保留為一位作者的待回查個人經驗，不推成通用候補券、monitor或指印資格規則。',
'',
'## 成員軸',
'',
'同期新聞明列20人為出道選拔：高橋みなみ、前田敦子、小嶋陽菜、中西里菜、大江朝美、戸島花、成田梨紗、板野友美、大島麻衣、峯岸みなみ、篠田麻里子、宮澤佐江、大島優子、秋元才加、小林香菜、梅田彩佳、小野恵令奈、野呂佳代、河西智美、松原夏海。每人只增加一個共同的2006選拔公布topic及2006-08-30日期限定身份切片；篠田留在共同矩陣1.5期，成田沿用既有1期canonical ID。沒有新增期別身份、正式加入日、連續在籍區間或初日演出名單。',
'',
'## 可延伸的玩家遭遇草稿（未接runtime）',
'',
'**首日兩場，要選哪一場？** 你在8月公演公告中看到Team A換上「誰かのために」。在秋葉原附近讀書的高中生，可能想趕13時場；正在超市輪班的玩家或許只有18時後有空；住在遠方的人可以先不負擔旅費，只把日期記下。抽選、排隊或行程不配合時便可能錯過。票價、各種身份的抽選率和散場活動資格尚無來源支持。',
'',
'**主流出道消息分兩次抵達。** 若玩家當晚在場，可能先聽到「要主流出道」，但尚未知道歌曲名和選拔名單；外地玩家可能在8月30日新聞後才看到「会いたかった」和20人名單；也有人被升學、工作或家務佔住，幾星期後才補消息。可以搜尋成員資料、記下新單曲、先聽Team A 2nd Stage同名歌曲，或略過。延後獲知不改寫真實發表日。',
'',
'這些是創作草稿。歌曲名與選拔名單屬史實；玩家因而入坑、感到可惜、買CD或選定推し，屬個人生成，不是粉絲共同反應。',
'',
'## 可用邏輯與缺口',
'',
'- 分開8月20日stage／主流出道宣布與8月30日歌名／選拔詳情，保留資訊逐步揭露。',
'- 約1,000是媒體估算的排隊人數，不能轉作票房、入場人次或抽選率。',
'- ハイタッチ與指スタンプ屬不同場次安排；不能改寫成握手或必得互動。',
'- 公演錄音名單、當晚演出者、選拔名單是三種名冊；初日完整cast未知。',
'- 每位具名成員只新增一個共同選拔topic；不以20個名字複製成20種不同事件。',
'- 10月25日是8月30日報道中的預定日；本批沒有驗收實際發售流程、售價或玩家購買。',
'- Chronicle／官方Stage目錄目前為索引摘錄；觀演博客直連403。缺口列入source inventory。',
'',
'## 驗收狀態',
'',
'新增4筆來源metadata、4項claims、5筆group-event、20筆具名成員選拔topic候選；重建member-year coverage後更新精確覆蓋數。全部research-only，H88仍是runtime gap。沒有修改runtime、版本線、存檔或replay；研究資料驗收不等同實玩。'
];
writeFileSync(resolve(root, 'docs/research/akb-2006-a3-opening-defstar-selection-h88.md'), reportLines.join('\n') + '\n', 'utf8');
const timelinePath = resolve(root, 'docs/research/akb-2005-2008-timeline.md');
let timeline = readFileSync(timelinePath, 'utf8');
const replacement = '| 2006-08-20／30 | Team A 3rd Stage「誰かのために」於8月20日開演；官方年表索引列13時場後ハイタッチ、18時場後指スタンプ及DefSTAR主流出道宣布（原頁404）；livedoor 8月30日同期報道稱初日約1,000人排隊，並公布「会いたかった」預定10月25日發行及20人選拔名單 | [AKB官方Chronicle索引](https://www.akb48.co.jp/about/chronicle/index.php?year=2009)（首日活動詳情為索引摘錄，原頁404）；[AKB官方Stage目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=2)（公演期間／錄音名單索引摘錄，原頁503）；[livedoor同期報道](https://news.livedoor.com/article/detail/2384803/)直讀；[單一同日觀演索引](https://akb48.blog.fc2.com/blog-entry-225.html)直連403、不當作通用規則 | 新公演與兩種散場活動分開；新聞約1,000是排隊估算，不是入場人數。20名只計選拔公告共用topic，不代替初日cast。玩家可受學校、工作、交通、預算與抽選限制而缺席、只從新聞得知或略過。首日資格與完整cast未知；H88 research-only，見[研究稿](akb-2006-a3-opening-defstar-selection-h88.md) |';
const old = timeline.match(/^\\| 2006-08-20 \\|.*$/m);
if (old) timeline = timeline.replace(/^\\| 2006-08-20 \\|.*$/m, replacement);
else throw new Error('Expected existing Aug. 20 timeline row.');
writeFileSync(timelinePath, timeline, 'utf8');
console.log(JSON.stringify({ batch:'H88',sources:sources.length,claims:claims.length,events:groupEvents.length,memberCandidates:memberEvents.length }, null, 2));

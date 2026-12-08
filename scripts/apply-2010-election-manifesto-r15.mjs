import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const source = {
  id: 'AKB15-S404',
  title: 'AKB48官方：日刊スポーツ「総選挙マニフェスト」連載與首兩位成員公告',
  url: 'https://www.akb48.co.jp/news/detailpage/5687',
  published_at: '2010-04-13',
  publication_date_status: 'Official news notice dated 2010-04-13; no time is shown.',
  retrieved_at: '2026-10-26',
  source_level: 'A_official_contemporaneous_newspaper_campaign_notice',
  observed_via: 'Opened the official notice. It says Nikkan Sports’s April 13 morning edition began a 55-day AKB48/SKE48 election-manifesto series through June 8 for 108 candidates, one member appearing each day, and links PC/mobile special pages. It identifies 前田敦子 as the first issue and announces 高橋みなみ for the next morning. The notice confirms the first issue and the scheduled next issue, not the full article text, later archive persistence, regional paper/web coverage, or individual readership.',
  content_sensitivity: 'public_campaign_and_member_publication_metadata; no article text or photograph copied',
  claims: ['AKB15-C386'],
};

const claims = [
  {
    id: 'AKB15-C386',
    claim: 'AKB48官方2010-04-13公告稱，日刊スポーツ當日朝刊開始一項選拔總選舉マニフェスト連載，公告口徑為AKB48及SKE48共108名候選人、預定連續55天至6月8日，每天刊出一位成員，供讀者參考總選資訊。公告列前田敦子為當日首篇，並預告高橋みなみ將於翌日朝刊登場；因此前田的首篇由公告確認，高橋的翌日刊出則只確認為預告，尚未在此批獨立核對報紙實物或逐篇內容。官方頁並連結PC及手機特設網站，不證明每位玩家能在各地區、裝置或網路條件下使用。',
    source_ids: ['AKB15-S404'],
    event_date: '2010-04-13/2010-06-08',
    known_since: '2010-04-13',
    date_precision: 'The official notice is dated 2010-04-13 and identifies that day’s first issue plus the next day’s planned issue; the 55-day run is an announced range, not independently verified issue-by-issue here.',
    verification_status: 'verified_official_campaign_notice_and_first_named_issue; following_day_member_appearance_is_scheduled_only',
    scope: 'The notice’s 108 is the campaign announcement’s stated candidate count. Do not treat it as a fully verified voting roster or reconcile it with later reports without further evidence. The count and the series schedule are not proof of complete publication, local newspaper delivery, individual reading, or a ballot cast.',
  },
  {
    id: 'AKB15-C387',
    claim: '日刊スポーツ官方宣傳公告於2010-04-13以108名描述該次マニフェスト連載對象；6月9日同期MANTAN開票報道則以AKB48與SKE48合計104人描述結果事件中的參選人數。兩個日期與來源的數字口徑不同；現有證據未解釋差額，不能自行推定退選、除名或名冊變動原因。',
    source_ids: ['AKB15-S404', 'AKB15-S389'],
    event_date: '2010-04-13/2010-06-09',
    known_since: '2010-06-09',
    date_precision: 'Campaign announcement 2010-04-13; later contemporaneous result report 2010-06-09.',
    verification_status: 'two_dated_sources_report_different_candidate_counts; discrepancy_preserved_unresolved',
    scope: 'This is a source-count discrepancy, not an event explaining why the numbers differ. Do not assign a cause or use either count as a complete roster denominator.',
  },
];

const chronology = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const memberId = (name) => {
  const member = chronology.members.find((row) => row.name_ja === name);
  if (!member) throw new Error(`Missing canonical member identity: ${name}`);
  return member.id;
};
const memberEvents = [
  {
    id: 'akb15-member-election-manifesto-maeda-2010-04-13',
    generation: 1,
    cohort: '1期',
    member_id: memberId('前田敦子'),
    member_name_ja: '前田敦子',
    event_date: '2010-04-13',
    announcement_date: null,
    known_since: '2010-04-13',
    kind: 'officially_named_first_daily_election_manifesto_issue',
    topic_group: 'akb_2010_election_manifesto_newspaper_series',
    related_event_id: 'akb-2010-election-manifesto-series-launch',
    related_event_ids: ['akb-2010-election-manifesto-series-launch'],
    source_ids: ['AKB15-S404'],
    claim_ids: ['AKB15-C386'],
    verification_status: 'official_notice_identifies_the_first_issue_as_published_that_morning',
    content_sensitivity: 'public_campaign_publication_metadata',
    member_year_counted: true,
    research_target_tier: 'historical_kami8_8_topics',
    playability: 'research_only; do not assume the player purchased the paper, opened the PC/mobile page, read the article, or voted',
    date_precision: 'Official notice dated 2010-04-13 says this was the first installment in that morning’s Nikkan Sports issue.',
    scope_note: 'Counts as one member-year topic for the shared 2010 newspaper manifesto series. Only the member name and first-issue placement are evidenced; article text, actual readership and player knowledge channel are not inferred.',
  },
  {
    id: 'akb15-member-election-manifesto-takahashi-2010-04-14-scheduled',
    generation: 1,
    cohort: '1期',
    member_id: memberId('高橋みなみ'),
    member_name_ja: '高橋みなみ',
    event_date: '2010-04-14',
    announcement_date: '2010-04-13',
    known_since: '2010-04-13',
    kind: 'officially_announced_next_day_election_manifesto_issue',
    topic_group: 'akb_2010_election_manifesto_newspaper_series',
    related_event_id: 'akb-2010-election-manifesto-series-launch',
    related_event_ids: ['akb-2010-election-manifesto-series-launch'],
    source_ids: ['AKB15-S404'],
    claim_ids: ['AKB15-C386'],
    verification_status: 'official_notice_announces_the_next_day_issue; actual publication not independently checked in this batch',
    content_sensitivity: 'public_campaign_publication_schedule',
    member_year_counted: false,
    research_target_tier: 'historical_kami8_8_topics',
    playability: 'research_only; this is a scheduled appearance candidate, not verified completed publication or player access',
    date_precision: 'Official notice dated 2010-04-13 announces 高橋みなみ for the next morning; no separate issue copy was inspected here.',
    scope_note: 'Do not count as completed member-year coverage until an issue-specific source confirms publication. The scheduled name is useful for a possible player reminder only if the announcement itself reached that character; no article text is reconstructed.',
  },
];

const event = {
  id: 'akb-2010-election-manifesto-series-launch',
  generation: null,
  member_ids: [memberId('前田敦子'), memberId('高橋みなみ')],
  member_names_ja: ['前田敦子', '高橋みなみ'],
  event_date: '2010-04-13/2010-06-08',
  known_since: '2010-04-13',
  kind: 'election_manifesto_newspaper_series_launch',
  source_ids: ['AKB15-S404', 'AKB15-S389'],
  claim_ids: ['AKB15-C386', 'AKB15-C387'],
  verification_status: 'official notice confirms the series launch, advertised duration, 108 campaign count, first issue and scheduled second; a June result report uses a different 104 count, discrepancy unresolved',
  actual_attendance: 'not_applicable_to_player; reading, subscribing, visiting either website, or voting is not assumed',
  playability: 'research_only; a player may notice the newspaper series, read the confirmed first item if locally available, mark the next announced name, miss mornings due to school/work/family, use a reachable linked PC/mobile page, or skip. No article text, access guarantee, subscription cost, ballot, or member response is assumed.',
  scope_note: 'One shared campaign media topic. The official 2010-04-13 notice describes 108 campaign candidates and a 55-day schedule through June 8; MANTAN’s June 9 result article says 104 people. The difference is unresolved. 前田敦子 is named as the first issue; 高橋みなみ is named for the next morning but that issue has not been independently checked here. PC/mobile links are not proof of universal access.',
};

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), [source]));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), [event]));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const row = {
  id: 'H54',
  subject: '2010總選「マニフェスト」朝刊連載、首篇前田敦子及次日預告高橋みなみ',
  year_range: '2010',
  claim_ids: claims.map((item) => item.id),
  research_status: 'Official notice dated April 13 confirms the manifesto series began that morning, names 前田敦子 for the first issue and 高橋みなみ for the announced next issue, and describes 108 campaign participants/55 days. A June 9 contemporaneous report uses a 104-person count; the discrepancy is unresolved. Only the first issue is counted as completed member presence in this batch.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留官方2010-04-13公告的108人連載口徑、4月13日首篇前田敦子、翌日高橋みなみ的預告與PC／手機特設頁連結；前田列為當日刊出，高橋只作scheduled候選、member_year_counted=false。6月9日MANTAN報道的104人需保留為另一日期與來源的數字，差額原因unknown，不推成退選或完整名冊。只有玩家確實讀到報紙或已核可用的特設頁才產生對應記憶；不假設訂閱、區域發送、網頁可用、閱讀、投票或文章內容。前田及高橋共用一個新聞連載topic，逐篇或宣傳圖片不拆成多個題材。全部research-only，runtime未接入。',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, 'data/research/2026-10-25-member-chronology/member-year-coverage.json', 'docs/research/akb-2010-election-manifesto-newspaper-series.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. One completed first issue is verified; the following-day appearance is retained as a non-counted schedule until issue-specific evidence is found.',
};
const index = matrix.rows.findIndex((item) => item.id === 'H54');
if (index >= 0) matrix.rows[index] = row;
else matrix.rows.push(row);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((item) => item.runtime_status === 'reference_study_only' || item.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

const report = `# 2010 總選「マニフェスト」朝刊連載（H54）

**狀態：來源研究與原創遭遇草稿／尚未接入玩法。** 這是一條持續數週的新聞入口；只把官方公告已確認的首篇、預告下一篇，以及不同日期的候選人數口徑分層記錄。

## 可確認的系列與成員切片

- AKB48官方於 **2010-04-13** 公告，日刊スポーツ當日朝刊開始「AKB48 総選挙マニフェスト」連載，宣稱為AKB48及SKE48的 **108名候選人**連載，預定至6月8日共55天，每天一位，並提供PC與手機特設頁連結。[官方公告](https://www.akb48.co.jp/news/detailpage/5687)
- 公告稱 **前田敦子**是首日刊出的第一篇；同日也預告 **高橋みなみ**會在翌日朝刊登場。這批資料把前田列為已刊首篇，高橋保留為已公告的次日安排，尚未找到逐篇原件獨立核實其實際刊登。
- 6月9日MANTAN開票報道另以AKB48與SKE48合共 **104人**描述候選者。[同期開票報道](https://mantan-web.jp/article/20100609dog00m200038000c.html) 「108」是4月13日連載公告口徑，「104」是6月9日結果報道口徑；現有資料沒有解釋差額，不能推測是退選、資格變化或名冊錯誤。
- 官方頁提及連載可作為投票資訊參考，並連向PC與手機網站；這不等於已核實每個地方買得到報紙、每個地區能開啟網站或玩家實際讀過。新聞肖像和文章原文不複製至研究包。

## 原創玩家遭遇（research-only）

2010年4月，早上新聞頁開始一人一天的總選「マニフェスト」。你可能已熟悉前田敦子，只是想看這次她怎樣公開介紹自己；也可能剛由同學借來的單曲第一次認識AKB，報紙上的名字反而成了你的入坑索引。明天的版面已預告高橋みなみ，但你的生活未必每天早上都留有一樣的空檔。

- **早餐桌上剛好有報紙。** 如果你確實看到當日版面，就記得自己首先讀到誰；不把新聞文案改寫成成員對你的私下喊話，也不自動產生投票意向。
- **你上早班、趕校車或要送家人出門。** 可以只記下連載開始，回到家再找當日可用頁面；若頁面或報紙拿不到，就只留下「聽過有連載」，不補寫你讀過的內容。
- **剛入坑的人先從一位熟悉名字開始。** 看完前田首篇後，可選擇記下公告預告的下一位，或者暫時只認識一人；高橋次日實際文章是否看見，須由角色路徑另行確認。
- **在日本以外生活。** 官方列了PC與手機連結，但此研究未證實海外網路、語言或報紙配送條件。角色可以嘗試已確認可開的頁面、等日後新聞摘要、只看開票，或略過這段日常連載。
- **長期飯或觀望者。** 每天一篇不必變成每日登入或消費任務。你可以只看一次、偶爾追讀，也可以覺得這種競選式呈現不合胃口。

如果玩家真的跟讀多日，之後可以回想「哪天第一次把成員的名字與公開目標連起來」；沒有保存或沒有讀到的文章，不會在回顧裡憑空出現。這些是遊戲人物的可能生活，而非粉絲普查或所有候選人實際反應。

## 成員年度覆蓋與缺口

- 前田敦子有一筆已核的2010-04-13首篇候選，計入該年一個新聞連載topic；高橋みなみ只保存2010-04-14次日預告，先不計入年度完成題材。
- 兩人的公演／選舉結果仍是不同topic；不能把同一份新聞連載的每日文章拆成多題補滿1期或歷代神8目標。
- 新增S404、C386–C387、一筆團體事件與兩筆個人候選；只前田新增一筆可計數成員topic。完整逐日發言者列表與逐篇內容仍未核實。
- H54 matrix維持runtime_status「gap」。本文未改0.12.0 runtime、存檔、抽選或名單 UI；沒有跑遊戲測試、build、browser或replay。
`;
writeFileSync(resolve(root, 'docs/research/akb-2010-election-manifesto-newspaper-series.md'), report, 'utf8');

console.log(JSON.stringify({source: 'AKB15-S404', claims: claims.map((item) => item.id), group_event: event.id, member_events: memberEvents.map((item) => ({id:item.id,counted:item.member_year_counted})), matrix: 'H54', runtime: 'unchanged'}, null, 2));

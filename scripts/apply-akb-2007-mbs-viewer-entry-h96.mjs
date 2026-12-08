import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = [
  {
    id: 'AKB15-S559',
    title: 'behappy510：2007-01-27「AKB48物語vol．2」MBS放送前記與劇場接觸自述',
    url: 'https://behappy510.hatenadiary.com/entry/20070127/1169889434',
    published_at: '2007-01-27T18:17:00+09:00',
    publication_date_status: 'The directly accessed Hatena entry displays 2007-01-27 18:17 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_personal_media_diary_directly_accessed',
    observed_via: 'The blogger writes that MBS is scheduled to air AKB48 Monogatari Vol.2 late that night, says they have never visited the theater and have attended three live events, and adds that the Osaka tour dates mentioned in the post feel difficult to manage. The entry does not specify why, does not name AKB members, and records an expected broadcast rather than proof that every scheduled viewer could receive it.',
    content_sensitivity: 'public personal fan diary; paraphrase only; one author’s experience and schedule constraints, not a regional fan profile',
    claims: ['AKB15-C548'],
  },
  {
    id: 'AKB15-S560',
    title: 'behappy510：2007-01-28「AKB48物語〜vol.2〜」翌晨觀後反應',
    url: 'https://behappy510.hatenadiary.com/entry/20070128/1169950494',
    published_at: '2007-01-28T11:14:00+09:00',
    publication_date_status: 'The directly accessed Hatena entry displays 2007-01-28 11:14 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_personal_media_diary_directly_accessed',
    observed_via: 'The next-morning entry reacts to seeing choreographer Natsu Mayumi in the program. This supports one author’s response to some program content after the previous-night MBS schedule; it is not a broadcast log, full-episode review, audience survey, or member appearance roster.',
    content_sensitivity: 'public personal fan diary; paraphrase only; reaction belongs to one author',
    claims: ['AKB15-C548'],
  },
];

const claims = [{
  id: 'AKB15-C548',
  claim: '一位2007-01-27的同期博主寫道，MBS當晚預定深夜播出《AKB48物語 Vol.2》；作者自述未去過AKB劇場、只曾看過三次現場活動。2007-01-28上午的同一作者另對節目中看到夏まゆみ作出反應，與前夜播出後曾接觸部分節目內容相符。官方媒體頁另列MBS排程為1月27日28:25–28:50並提醒可能停播或改時。這些材料支持一位觀眾的地方電視接觸路徑，不證明完整播出、完整收視、所有大阪住戶均可收看、所有觀眾有相同經驗或任何AKB成員名場面。',
  source_ids: ['AKB15-S559', 'AKB15-S560', 'AKB15-S315'],
  event_date: '2007-01-27',
  known_since: '2007-01-27',
  date_precision: 'The first personal entry is dated Jan. 27 at 18:17 JST; the next-morning response is Jan. 28 at 11:14 JST. Sony’s page lists the MBS slot as Jan. 27 28:25–28:50, a post-midnight time label; the schedule’s original publication date is unknown.',
  verification_status: 'directly accessed contemporary official media listing plus two directly accessed entries by one contemporaneous viewer; expected schedule and individual response are distinguished from a station broadcast log or complete viewing proof',
  scope: 'Use as one person’s regional-TV and non-theater route only. The author is not identified as a typical Osaka resident or fan. No AKB48 member is named; 夏まゆみ is a choreographer, not a member. Do not infer demographic profile, reception access, general popularity, full viewing, or why tour dates were difficult.',
}];

const event = {
  id: 'akb-2007-mbs-regional-tv-one-viewer-entry',
  member_ids: [], member_names_ja: [], event_date: '2007-01-27/2007-01-28', known_since: '2007-01-27',
  kind: 'single_viewer_account_of_regional_television_program_contact',
  source_ids: ['AKB15-S559', 'AKB15-S560', 'AKB15-S315'], claim_ids: ['AKB15-C548'],
  verification_status: 'Official page lists a scheduled MBS time; one contemporaneous blogger expected the broadcast and posted a specific program reaction the following morning. This is a single viewer account, not station transmission or audience data.',
  actual_attendance: 'No in-person AKB event is described. The author says they had not visited the theater and had attended three live events; the next-day post records a reaction to program content without establishing complete viewing.',
  playability: 'research_only; original anonymous regional-TV encounter design only, no runtime, save or replay change',
  scope_note: 'A player could encounter a late-night local listing, watch some or all if geography and schedule permit, miss it because of sleep/work/family TV use, or remain uninterested. Fictional variants may account for study, household control, shift work, current interest and later-life historical review, but do not lock roles to identities or presume a rerun/recording. Keep schedule awareness separate from actual viewing; no later fan status can rewrite a missed 2007 opportunity. No household reception, age, work reason or regional fan pattern is established by the single diary. No member cast or individual moment is evidenced; do not create a member follow-up task.',
};

const pack = {};
for (const name of ['sources.json', 'claims.json', 'events.json', 'member-events.json']) pack[name] = readJson(base + name);
pack['sources.json'] = upsert(pack['sources.json'], sources);
pack['claims.json'] = upsert(pack['claims.json'], claims);
pack['events.json'] = upsert(pack['events.json'], [event]);
for (const [name, rows] of Object.entries(pack)) writeJson(base + name, rows);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
const row = {
  id: 'H96',
  title: '2007 MBS regional television and one non-theater viewer entry',
  year_range: '2007',
  claim_ids: ['AKB15-C548'],
  research_status: 'Sony’s extant official artist-media page lists an MBS late-night slot for AKB48 Monogatari Vol.2, with a schedule-change caveat. One directly accessed Jan. 27 diary expected the broadcast and described the author as theater-unvisited with three prior live-event viewings; a Jan. 28 entry by the same author reacted to seeing choreographer 夏まゆみ in the program. This supports one person’s media-contact route only. It does not establish a full transmission, full viewing, local reception for other households, a typical regional fan profile or an AKB48 member appearance.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official planned slot, one viewer’s Jan. 27 expectation, and their Jan. 28 program reaction distinct. Preserve the post-midnight 28:25–28:50 notation and schedule-change caveat. Treat “no theater visit, three live events” as one author’s self-report only; do not infer age, occupation, reason, local reception or a regional fan norm. 夏まゆみ is not an AKB48 member; keep member_ids empty, create no member-event rows and do not mark member highlights missing. Fictional scenario variants may model location/access, household control of TV, study, work shift, existing interest or no interest, but must not lock to a demographic or infer actual viewing. Schedule awareness, viewing, partial contact, missing and skipping remain distinct; later history review cannot rewrite the player as a 2007 viewer. Do not force fan-score growth, spending, follow-up, or a named-member reaction. Runtime and save/replay remain unchanged.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S559',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S560',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S315',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C548',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-mbs-regional-tv-one-viewer-entry',
    'docs/research/akb-2007-mbs-regional-tv-viewer-entry-h96.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only: two directly accessed contemporary personal entries plus the existing official schedule, one group-level viewer account, zero named AKB members, zero member-event rows and zero member-year changes. Individual highlights are optional; no follow-up is created from the absence of names.',
};
const byId = new Map(matrix.rows.map((item) => [item.id, item]));
byId.set('H96', row);
matrix.rows = [...byId.values()];
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((item) => item.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((item) => item.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified === true).length,
};
writeJson(matrixPath, matrix);

const report = [
  '# H96：2007年MBS深夜播出與一位未入劇場的觀眾',
  '',
  '研究更新：2026-10-26。歷史內容限於2007年1月。**Research-only；沒有runtime或存檔改動。**',
  '',
  '## 可核對的接觸路徑',
  '',
  '[Sony Music Online Japan的AKB48媒體頁](https://www.akb48-web.com/m_media.html)列出《AKB48物語 Vol.2》的MBS時段為2007-01-27 28:25–28:50，並提醒節目可能停播或改時。原始公告日期未明，時間照原頁保留，不能把排程等同所有家庭實際收看。',
  '',
  '2007-01-27 18:17，一位博主寫MBS當晚預定播出，並自述尚未去過劇場，只看過三次現場活動；另提到大阪巡演日期對自己頗難安排，但沒有交代原因。[當晚播出前的個人日記](https://behappy510.hatenadiary.com/entry/20070127/1169889434)',
  '',
  '翌日11:14，同一作者對節目中看到夏まゆみ作出反應。[翌晨短評](https://behappy510.hatenadiary.com/entry/20070128/1169950494)這支持該作者接觸過部分節目內容，但不證明完整播出或完整收看。夏まゆみ是編舞者，並非AKB48成員；兩篇日記都沒有列出AKB成員出演名單。',
  '',
  '## 遊戲可用方向（原創分支，尚未實裝）',
  '',
  '- 接觸路徑不是「進劇場才算入坑」：玩家可以先看地方電視、偶爾到場、尚未進劇場，也可以只看過幾次就暫時沒有後續。這條分支受單一作者自述啟發，只是可能的人生樣本，不是大阪觀眾的普遍模型。',
  '',
  '### 事件卡草稿：《凌晨節目表》（原創，不是史實對白）',
  '',
  '2007年1月的節目表列著《AKB48物語 Vol.2》，時段在深夜之後。你可能看過幾次現場、可能只從同學或電視聽過AKB，也可能仍不感興趣；劇場經驗不是觸發門檻。這是歷史排程，不代表電視台確實按時播出，也不代表每個家庭收得到或有人能熬夜。',
  '',
  '- **A｜等到排定時段，若能收看且仍有播出便看一會。** 只記錄實際發生的媒體接觸；興趣可以增加、維持或完全不變。',
  '- **B｜明天有課、有工作或需要休息，現在先睡。** 略過這次機會，不扣粉絲度；未來只有遇到另一個有來源的接觸點才可再選。',
  '- **C｜家中電視由家人使用、所在地不在可收視範圍，或當晚班表衝突。** 這次不觸發收看；不假設一定能錄影、重播或借到設備。',
  '- **D｜看到節目名稱但沒有興趣。** 可直接略過；不產生懲罰，也不鎖死以後入坑。',
  '',
  '### 同一歷史機會的條件變體（玩法推演，非史實人物）',
  '',
  '| 玩家當下狀態 | 可出現的選擇 | 應留下的因果記錄 |',
  '|---|---|---|',
  '| 當地可收看，玩家本來就關注AKB | 熬夜看、確認錄影條件後隔日看，或休息 | 排程看見與實際收看分開；不能把既有興趣重複加成 |',
  '| 當地可收看，但玩家只是偶然聽過AKB | 看一段、睡覺、或無感略過 | 一次短接觸可沒有興趣變化；不自動成為粉絲 |',
  '| 家庭共用電視或照顧者安排作息 | 詢問家人、改做其他事，或因家中已有錄影設備而延後觀看（若角色確有此條件） | 家庭決策與設備是玩家生成條件，不冒充博主背景；沒有設備就不提供錄影選項 |',
  '| 夜班或輪班者 | 當晚正在工作、下班後尚可收看，或選擇補眠 | 班表改變可及性，但不固定為負面結果或粉絲類型 |',
  '| 不在這一地方電視的可接觸範圍 | 本次沒有節目遭遇；玩家可繼續原有生活 | 不推定全國播出；其他年份只透過另有來源的媒體事件重新接觸 |',
  '| 多年後才入坑／回坑者 | 不回填成2007年觀眾；可在自選回顧時讀到已保存的歷史摘要 | 後來知道歷史與當時親歷是兩種記憶來源；不假設舊節目可重播 |',
  '',
  '以上不是固定職業劇本，也不要求每名玩家都看到事件。地區與設備只決定「是否有可選機會」；班表、家庭安排、興趣和休息再影響玩家如何回應。同一個團體級機會可以不產生任何成員列；有獨立成員名場面才另以可靠來源收錄，沒有就保持空白。',
  '',
  '未來若把這種路徑接入引擎，應分開「看見排程／有收看機會／實際看過／略過／多年後回顧」等記憶來源。單次曝光不等於固定粉絲度，更不等於任何成員對玩家的私人好感；錯過的場次不能因後來入坑而補成親歷。其他年份只可由各自有來源的事件再次提供選擇。以上條件、角色與選項皆為作者原創推演，現在尚未接入遊戲。',
  '',
  '- 同一晚也可能因地區／收訊條件、夜班、家人使用電視、課業、休息安排或不感興趣而沒有觸發。不能從一位作者的劇場經驗、三次現場或巡演日期反推其年齡、職業、困難原因，也不能把任何虛構分支當其他玩家的固定生活。',
  '',
  '## 計數界線',
  '',
  '本批新增2個直接讀取的同期個人來源、1項主張及1個團體層觀看記錄。沒有具名AKB成員、沒有成員事件或年度人年變動；不從此推成員名場面，也不因缺少名單而產生待找任務。地方排程、個人觀看反應與原創玩家遭遇分層保存，均未接runtime。',
].join('\n');
writeFileSync(resolve(root, 'docs/research/akb-2007-mbs-regional-tv-viewer-entry-h96.md'), report + '\n', 'utf8');

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readFileSync(resolve(root, timelinePath), 'utf8');
const timelineRow = '| 2007-01-27/28 | 大阪MBS列出《AKB48物語 Vol.2》深夜播出排程；一位未入劇場、只看過三次現場活動的觀眾留下前夜預告與翌晨節目反應 | [Sony Music官方媒體頁](https://www.akb48-web.com/m_media.html)列MBS 28:25–28:50並保留改時註記；[同期個人日記](https://behappy510.hatenadiary.com/entry/20070127/1169889434)及[翌晨短評](https://behappy510.hatenadiary.com/entry/20070128/1169950494)屬單一作者經歷 | 支持一條地方電視／非劇場入口，不證明完整播出、普遍收視或AKB成員出席；夏まゆみ非AKB成員。H96 research-only，見[研究稿](akb-2007-mbs-regional-tv-viewer-entry-h96.md) |';
{
  const lines = timeline.split(/\r?\n/);
  const oldIndex = lines.findIndex((line) => line.includes('H96 research-only'));
  if (oldIndex >= 0) {
    lines[oldIndex] = timelineRow;
    writeFileSync(resolve(root, timelinePath), lines.join('\n'), 'utf8');
  } else {
    const index = lines.findIndex((line) => line.includes('H81研究-only'));
    if (index < 0) throw new Error('Cannot locate H81 timeline row');
    lines.splice(index + 1, 0, timelineRow);
    writeFileSync(resolve(root, timelinePath), lines.join('\n'), 'utf8');
  }
}

console.log(JSON.stringify({sources: sources.map((item) => item.id), claims: claims.map((item) => item.id), group_event: event.id, member_event_rows_added: 0, matrix: matrix.counts}, null, 2));

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const unique = (rows) => [...new Map(rows.map((row) => [JSON.stringify(row), row])).values()];

const sourceRows = [
  {
    id: 'AKB15-S379',
    title: 'AKB48 Official Chronicle：2008年10月 Team A 5th Stage及中田ちさと加入',
    url: 'https://www.akb48.co.jp/about/chronicle/index.php?year=2008',
    published_at: null,
    publication_date_status: 'Current official historical timeline; original page-publication date is not displayed.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_chronicle',
    observed_via: 'Read the official 2008 timeline. It lists the 2008-10-19 first performance of Team A 5th Stage and states that trainee 中田ちさと officially joined Team A on that date. The archive has no original publication timestamp and does not list the night’s full performers.',
    content_sensitivity: 'public_group_and_member_career_metadata; no private inference',
    claims: ['AKB15-C371', 'AKB15-C372'],
  },
  {
    id: 'AKB15-S380',
    title: '東京デートナビ：Team A 5th Stage「恋愛禁止条例」首日觀覽報告',
    url: 'https://date-navi.com/datespot/akb48_a5.html',
    published_at: null,
    publication_date_status: 'The article describes the 2008-10-19 opening and labels photographs as taken that day; exact original page-publication timestamp is not exposed.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporary_firsthand_stage_review',
    observed_via: 'Read the article’s first-day report and set-list account. Its author reports attending the 2008-10-19 opening, says eight research students made up half of the stage and four regular senbatsu members were absent for schedule reasons, names 前田敦子, 板野友美 and 大島麻衣 as leading MC in the reviewer’s opinion, and lists 「大声ダイヤモンド」 in the encore. The reviewer describes the stage as somewhat underpowered and suggests later performances could improve; these are one attendee’s observations and opinions, not an official complete cast list or audience consensus. Exact article publication timestamp is unavailable.',
    content_sensitivity: 'public_performance_observation; paraphrase only; images not copied',
    claims: ['AKB15-C371'],
  },
  {
    id: 'AKB15-S381',
    title: 'AKB48 Official Discography：Team A 5th Stage「恋愛禁止条例」錄音作品資料',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=7',
    published_at: '2013-01-01',
    publication_date_status: 'Official catalogue lists the recording collection release date as 2013-01-01.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_stage_recording_catalogue',
    observed_via: 'Read the official recording catalogue. It lists the A5 stage period from 2008-10-19 through 2010-05-27 and sixteen recorded members. The release cast is not proof of who appeared on the first night.',
    content_sensitivity: 'public_stage_and_recording_metadata; no audio or artwork copied',
    claims: ['AKB15-C371'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C371',
    claim: 'AKB48 Official Chronicle記載Team A 5th Stage「恋愛禁止条例」於2008-10-19開演；同日觀覽報告作者稱當場有8名研究生（佔半數）、4名常規選拔成員因行程缺席，並主觀評為首演舞台略欠火候、隨演出累積可逐漸改善。作者另稱前田敦子、板野友美及大島麻衣在MC帶動舞台，並將「大声ダイヤモンド」列作安可曲；該單曲三日後於2008-10-22發售。只有三位被點名成員進入個人事件候選；其餘均是單一觀覽者的場次描述與評價，不是官方完整cast或全體觀眾共識。',
    source_ids: ['AKB15-S379', 'AKB15-S380', 'AKB15-S381', 'AKB15-S359'],
    event_date: '2008-10-19',
    known_since: null,
    date_precision: 'The performance date is corroborated by the official timeline and stage archive. The eyewitness article’s exact publication timestamp is unavailable; no pre-show public knowledge date is inferred.',
    verification_status: 'verified_official_stage_period_and_contemporary_firsthand_opening_report; full first-day cast unknown',
    scope: 'The named-member notes are limited to one author’s dated observation. Do not copy images or treat an attributed review as consensus, official member evaluation, or proof of every performer. The contemporary story can support an attendee memory; non-attending player access is not assumed.',
  },
  {
    id: 'AKB15-C372',
    claim: 'AKB48 Official Chronicle記錄研究生中田ちさと於2008-10-19正式加入Team A；此日期證明當年一個有效成員人年及昇格／分隊事件，但不證明其AKB正式加入日或完整在籍區間。',
    source_ids: ['AKB15-S379'],
    event_date: '2008-10-19',
    known_since: null,
    date_precision: 'Official retrospective chronology gives the effective Team A entry date exactly; original publication/knowledge date is unknown.',
    verification_status: 'verified_official_team_assignment_effective_date; formal_group_accession_and_full_interval_unknown',
    scope: 'Keep the Team A assignment distinct from formal AKB accession. The member-year is a date-specific active-status slice and does not imply a complete roster interval.',
  },
];

const chronologyPath = `${chronology}/staged-members.json`;
const staged = read(chronologyPath);
const nakata = staged.find((row) => row.name_ja === '中田ちさと' && row.cohort === '4期');
if (!nakata) throw new Error('Expected the staged 4期 identity for 中田ちさと');
nakata.source_ids = [...new Set([...(nakata.source_ids ?? []), 'AKB15-S379'])];
nakata.membership_years_verified = [...new Set([...(nakata.membership_years_verified ?? []), 2008])].sort((a, b) => a - b);
nakata.membership_intervals_verified = unique([...(nakata.membership_intervals_verified ?? []), {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2008-10-19',
  interval_type: 'official timeline confirms research trainee formally joined Team A on this date; formal AKB accession date and continuous interval not established',
  source_ids: ['AKB15-S379'],
  verification_status: 'verified_official_date_specific_team_assignment; full membership chronology remains open research',
}]);
nakata.verification_status = 'official timeline verifies the 2008-10-19 Team A assignment; formal AKB accession date and full interval remain open research';
nakata.next_action = 'Verify the earlier research-trainee entry and complete effective interval from dated primary records; do not infer from Team A promotion.';
write(chronologyPath, staged);

const members = new Map(staged.map((row) => [row.name_ja, row]));
const stageNames = ['前田敦子', '板野友美', '大島麻衣'];
const groupEvents = [
  {
    id: 'akb-2008-team-a-5th-stage-opening', generation: null,
    member_ids: stageNames.map((name) => members.get(name).id), member_names_ja: stageNames,
    event_date: '2008-10-19', known_since: null, kind: 'team_a_fifth_stage_opening_and_contemporary_review',
    source_ids: ['AKB15-S379', 'AKB15-S380', 'AKB15-S381', 'AKB15-S359'], claim_ids: ['AKB15-C371'],
    verification_status: 'official timeline and stage catalogue confirm date/range; contemporary reviewer reports trainee-heavy opening conditions, three named members and one set-list view; full opening cast unknown',
    actual_attendance: 'A contemporary review reports the author attended; only 前田敦子, 板野友美 and 大島麻衣 are individually named in its stage-leading observation. This is not a complete cast list.',
    playability: 'research_only; a player may attend if the personal route, time, ticket and travel conditions allow, or learn the set list later; no ticket access or attendance is granted automatically',
    scope_note: 'The review describes eight research students as half of the opening stage, four regular senbatsu absences, and the author’s view that the debut performance was still rough but could improve with repetition; these remain one observer’s account, not verified full cast or consensus. The review places 「大声ダイヤモンド」 in the encore three days before the official single release. The 2013 recording catalogue’s sixteen recorded members do not establish opening-night presence. Article publication timestamp is unavailable, so do not trigger this retrospective report as contemporaneous news.',
  },
  {
    id: 'akb-2008-nakata-chisato-team-a-promotion', generation: 4,
    member_ids: [nakata.id], member_names_ja: ['中田ちさと'],
    event_date: '2008-10-19', known_since: null, kind: 'official_trainee_to_team_assignment',
    source_ids: ['AKB15-S379'], claim_ids: ['AKB15-C372'],
    verification_status: 'official chronology verifies the Team A assignment date; earlier group entry date and full interval remain unknown',
    actual_attendance: 'not applicable; dated public career transition',
    playability: 'research_only; historical status can be learned through sourced public chronology; no audience reaction or private response invented',
    scope_note: 'This one date supports a 2008 active member-year and a Team A promotion topic. It must not be rewritten as her formal AKB accession date or a continuous membership interval.',
  },
];
const eventPath = `${milestones}/events.json`;
write(eventPath, upsert(read(eventPath), groupEvents));

const memberEventRows = [
  ...stageNames.map((name) => {
    const person = members.get(name);
    const kami8 = ['前田敦子', '板野友美'].includes(name);
    return {
      id: `akb15-member-2008-team-a5-opening-${person.id.slice(-12)}`,
      generation: Number(person.cohort.match(/^\d+/)?.[0]), cohort: person.cohort,
      member_id: person.id, member_name_ja: name,
      event_date: '2008-10-19', announcement_date: null, known_since: null,
      kind: 'contemporary_firsthand_named_stage_opening_observation',
      topic_group: 'team_a_5th_stage_opening_2008-10-19',
      related_event_id: 'akb-2008-team-a-5th-stage-opening', related_event_ids: ['akb-2008-team-a-5th-stage-opening'],
      source_ids: ['AKB15-S379', 'AKB15-S380', 'AKB15-S381'], claim_ids: ['AKB15-C371'],
      verification_status: 'one opening-night report names this member in a stage observation; review context includes eight research students and four regular senbatsu absences, but its publication timestamp and full cast are unknown',
      content_sensitivity: 'public_stage_observation; attributed opinion only', member_year_counted: true,
      research_target_tier: kami8 ? 'project_historical_kami8_8_topics' : 'generation_1_to_7_5_topics',
      playability: 'research_only; individual player attendance and knowledge are not assumed',
      date_precision: 'Exact performance date 2008-10-19; article publication timestamp unavailable.',
      scope_note: 'Count one A5 opening-stage topic. The reviewer’s comments about MC leadership, the trainee-heavy stage and its room to improve are attributed impressions, not facts about private personality or general fan consensus; no first-night attendance is inferred for unnamed members.',
    };
  }),
  {
    id: `akb15-member-2008-nakata-team-a-promotion-${nakata.id.slice(-12)}`,
    generation: 4, cohort: '4期', member_id: nakata.id, member_name_ja: '中田ちさと',
    event_date: '2008-10-19', announcement_date: null, known_since: null,
    kind: 'official_trainee_promotion_to_team_a',
    topic_group: 'nakata_chisato_team_a_assignment_2008-10-19',
    related_event_id: 'akb-2008-nakata-chisato-team-a-promotion', related_event_ids: ['akb-2008-nakata-chisato-team-a-promotion'],
    source_ids: ['AKB15-S379'], claim_ids: ['AKB15-C372'],
    verification_status: 'official retrospective chronology gives exact Team A assignment effective date; original public announcement date and earlier formal accession date are unknown',
    content_sensitivity: 'public_member_career_metadata', member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; career chronology only, no audience reaction invented',
    date_precision: 'Exact effective date 2008-10-19; official page publication/knowledge date unavailable.',
    scope_note: 'This date supports one source-specific 2008 member-year and promotion topic only; it does not establish when she first entered AKB48 or a continuous interval.',
  },
];
const memberEventPath = `${milestones}/member-events.json`;
write(memberEventPath, upsert(read(memberEventPath), memberEventRows));

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
write(sourcePath, upsert(read(sourcePath), sourceRows));
write(claimPath, upsert(read(claimPath), claimRows));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const row = {
  id: 'H47', subject: '2008 Team A 5th Stage開演、觀覽者記錄與中田ちさと昇格', year_range: '2008',
  claim_ids: ['AKB15-C371', 'AKB15-C372'],
  research_status: 'official chronology and recording archive verify the stage date/period and trainee-to-Team assignment; a contemporary visit report names three stage observations, while full first-day cast and article publication timestamp remain unknown',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '以官方2008年Chronicle核Team A A5於10月19日開演及中田ちさと同日加入Team A；官方stage recording archive只作公演期間／錄音cast證據，不當作初日名單。同期觀覽報告作者稱當場有8名研究生佔半數、4名常規選拔缺席，並對舞台成熟度作個人評價；文章刊出時間與完整初日cast未知。報告另對前田敦子、板野友美、大島麻衣的MC有主觀評語，並把「大声ダイヤモンド」列為安可曲；King Records記單曲10月22日發售。三位具名成員初日觀察及中田ちさとTeam A昇格各計一個個人topic；中田只生成2008日期切片，不推正式AKB加入日／連續區間。把舞台成長轉成不同角色的觀覽／聽聞／錯過／多年後認識路徑時，不可把回顧報道刊出時間不明的資料當即時新聞；玩家觀演、交通、票務與消息渠道仍是遊戲條件。research-only，未接runtime、browser或舊檔replay。',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/claims.json', 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json', 'docs/research/akb-2008-team-a5-stage-opening.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'A later official recording cast is not the first-night lineup. The contemporary attendee’s comments about trainee share, absences, stage maturity and named members are attributed to that author; the article date is unknown and not used as a contemporaneous news trigger.',
};
matrix.rows = [...matrix.rows.filter((item) => item.id !== 'H47'), row];
matrix.counts = {
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((item) => item.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((item) => item.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((item) => item.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({ sources: sourceRows.length, claims: claimRows.length, group_events: groupEvents.length, member_event_candidates: memberEventRows.length, counted_member_event_candidates: memberEventRows.filter((row) => row.member_year_counted).length, matrix: matrix.counts }, null, 2));

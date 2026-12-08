import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const outCrosswalk = chronology + '/member-year-owner-topic-crosswalk-h911.json';
const outPriority = 'output/h911/h865-opportunity-scan-after-overlay.json';
const write = process.argv.includes('--write');
const verify = process.argv.includes('--verify-existing');
const refreshDraft = process.argv.includes('--refresh-unsealed-draft');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const events = [...read(milestones + '/events.json'), ...read('data/research/h911-2014-year-supplement/events.json')];
const memberEvents = read(milestones + '/member-events.json');
const sources = [...read(milestones + '/sources.json'), ...read('data/research/h911-2014-year-supplement/sources.json')];
const claims = [...read(milestones + '/claims.json'), ...read('data/research/h911-2014-year-supplement/claims.json')];
const sourcesME = read('data/research/2026-10-25-member-events/sources.json');
const claimsME = read('data/research/2026-10-25-member-events/claims.json');
const sourceById = new Map([...sources, ...sourcesME].map((row) => [row.id, row]));
const claimById = new Map([...claims, ...claimsME].map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
const identity = read(chronology + '/identity-resolutions.json');
const aliases = new Map((identity.resolutions || []).map((row) => [row.source_member_id, row.canonical_member_id]));
const canonicalId = (id) => aliases.get(id) || id;
const rowsByKey = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const topicMap = new Map();
const add = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!topicMap.has(key)) topicMap.set(key, new Set());
  topicMap.get(key).add(topicId);
};

for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) add(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) add(row.member_id, row.year, topic);
for (const row of h826.credits) add(row.member_id, row.year, row.topic_id);
for (const id of ['h828', 'h829', 'h830', 'h831']) {
  const crosswalk = read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json');
  for (const row of crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
}
for (const row of h766.links) add(row.member_id, row.year, row.topic_id);
for (const id of ['h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875', 'h876', 'h878', 'h879', 'h881', 'h882', 'h883', 'h884', 'h886', 'h887', 'h888', 'h889', 'h890', 'h891', 'h892', 'h893', 'h894', 'h895', 'h896', 'h898', 'h899', 'h900', 'h901', 'h902', 'h906']) {
  const crosswalk = read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json');
  for (const row of crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
}
const priorH908CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h908.json';
const priorH908Crosswalk = read(priorH908CrosswalkPath);
for (const row of priorH908Crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
const priorH909CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h909.json';
const priorH909Crosswalk = read(priorH909CrosswalkPath);
for (const row of priorH909Crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
const priorH910CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h910.json';
const priorH910Crosswalk = read(priorH910CrosswalkPath);
for (const row of priorH910Crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  add(memberId, Number(year), row.topic_id);
}
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
for (const row of h861.projected_new_owner_credits || []) add(row.member_id, row.year, row.topic_id);

const historicalKami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => historicalKami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of rowsByKey) {
    const count = topicMap.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, Math.max(5, floor) - count);
  }
  return {
    rows: rowsByKey.size,
    rows_meeting_floor: meeting,
    rows_below_floor: rowsByKey.size - meeting,
    minimum_assignment_gap_slots: minimumGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / rowsByKey.size) * 100).toFixed(1)),
  };
};

const baseline = rollup();
const h910 = read('output/h910/h865-opportunity-scan-after-overlay.json').after_overlay;
if (baseline.rows !== h910.rows || baseline.rows_meeting_floor !== h910.rows_meeting_floor ||
    baseline.minimum_assignment_gap_slots !== h910.minimum_assignment_gap_slots ||
    baseline.preferred_assignment_gap_slots !== h910.preferred_assignment_gap_slots) {
  throw new Error('Pre-H911 H865 reconstruction does not match H910 baseline: ' + JSON.stringify({ baseline, expected: h910 }));
}

// Annual member-year reporting also includes verified 2014 individual-event topics,
// matching the H911 inventory. Keep the H865 global baseline separate from that
// annual research overlay so historical global snapshots remain comparable.
const annualTopicMap = new Map([...topicMap.entries()].map(([key, topics]) => [key, new Set(topics)]));
const addAnnualTopic = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!annualTopicMap.has(key)) annualTopicMap.set(key, new Set());
  annualTopicMap.get(key).add(topicId);
};
const allYearMemberEventRows = memberEvents.filter((row) => String(row.event_date || '').includes('2014') || (!row.event_date && Number(row.member_year) === 2014));
for (const row of allYearMemberEventRows) {
  if (!row.member_year_counted || !row.topic_group || !row.related_event_id || !eventById.has(row.related_event_id)) continue;
  if (/scheduled|planned|candidate|unconfirmed/i.test(row.kind || '') || !row.source_ids?.length || !row.claim_ids?.length) continue;
  if (!(row.source_ids || []).every((id) => sourceById.has(id)) || !(row.claim_ids || []).every((id) => claimById.has(id))) continue;
  const hasSourceClaimOverlap = (row.claim_ids || []).some((claimId) => (claimById.get(claimId)?.source_ids || []).some((sourceId) => (row.source_ids || []).includes(sourceId)));
  if (!hasSourceClaimOverlap) continue;
  addAnnualTopic(canonicalId(row.member_id), 2014, row.topic_group);
}

const topicSpecs = [
  {
    event_id: 'akb-2014-group-daisokaku-finalized-2014-02-24-to-02-27', topic_id: 'akb_2014_group_daisokaku_finalized_rosters',
    event_family_id: 'akb-2014-group-daisokaku', event_date: '2014-02-24/2014-02-27',
    title_ja: 'AKB48グループ 大組閣祭り：發表至定稿', source_ids: ['H911-S001'], claim_ids: ['H911-C001'], related_event_ids: [],
    source_limit: '官方公告記錄2月24日舉行、2月26日18時問題截止、2月27日名單定稿；不推斷每位成員轉隊、玩家知情或成員私人反應。'
  },
  {
    event_id: 'akb-2014-35th-single-release-catalogue', topic_id: 'akb_2014_35th_single_maeshika_release',
    event_family_id: 'akb-2014-35th-single-maeshika', event_date: '2014-02-26',
    title_ja: '35thシングル「前しか向かねえ」發售與初披露回響', source_ids: ['AKB15-S2178', 'AKB15-S2377', 'AKB15-S2378'], claim_ids: ['AKB15-C2297', 'AKB15-C2371', 'AKB15-C2372'], related_event_ids: [],
    source_limit: '官方目錄確認2月26日發售；同期報道記錄1月24日Request Hour首次演唱及舞台插曲，屬同一作品脈絡，不推定玩家購買或現場收看。'
  },
  {
    event_id: 'akb-2014-37th-election-final-results-2014-06-07', topic_id: 'akb_2014_37th_senbatsu_election_and_vote_window',
    event_family_id: 'akb-2014-37th-senbatsu-election', event_date: '2014-06-07',
    title_ja: '第6回AKB48選抜総選挙：投票窗口與開票結果', source_ids: ['AKB15-S1012', 'AKB15-S1013', 'AKB15-S1014', 'AKB15-S1021'], claim_ids: ['AKB15-C1020', 'AKB15-C1021', 'AKB15-C1022', 'AKB15-C1027'], related_event_ids: ['akb-2014-37th-election-voting-window-2014-05-20'],
    source_limit: '官方公告確認投票期間、資格路徑與結果；不推定玩家有投票資格、付費、投票或支持任何名次。'
  },
  {
    event_id: 'akb-2014-national-stadium-second-day-cancelled-2014-03-30', topic_id: 'akb_2014_oshima_graduation_cancellation_and_rescheduled_arc',
    event_family_id: 'akb-2014-oshima-graduation-national-stadium-and-finale', event_date: '2014-03-30',
    title_ja: '國立競技場荒天取消與大島優子卒業公演改期', source_ids: ['AKB15-S73', 'AKB15-S74', 'AKB15-S75', 'AKB15-S76', 'AKB15-S38', 'AKB15-S2400'], claim_ids: ['AKB15-C81', 'AKB15-C82', 'AKB15-C83', 'AKB15-C84', 'AKB15-C2396'], related_event_ids: ['akb-2014-oshima-replacement-graduation-concert-2014-06-08', 'akb-2014-oshima-final-theater-graduation-2014-06-09'],
    source_limit: '同期報道及官方資料記錄3月30日取消、6月8日替代演唱會及6月9日劇場畢業公演；這三段合為一個畢業事件家族，不概括全體粉絲感受。'
  },
  {
    event_id: 'akb-2014-team8-first-public-reveal', topic_id: 'akb_2014_team8_launch_and_prefecture_route',
    event_family_id: 'akb-2014-team8-launch-and-regional-route', event_date: '2014-04-03',
    title_ja: 'Team 8お披露目與47都道府縣地域路線', source_ids: ['AKB15-S770', 'AKB15-S1253', 'AKB15-S1254'], claim_ids: ['AKB15-C762', 'AKB15-C1242'], related_event_ids: ['akb-2014-team8-first-four-prefecture-event-route'],
    source_limit: '官方資料支持4月3日お披露目與47都道府縣代表構想；不推定全員每場出演、玩家所在縣必有活動或玩家到場。'
  },
  {
    event_id: 'akb-2014-36th-single-release-catalogue', topic_id: 'akb_2014_36th_single_labrador_release',
    event_family_id: 'akb-2014-36th-single-labrador', event_date: '2014-05-21',
    title_ja: '36thシングル「ラブラドール・レトリバー」發售', source_ids: ['AKB15-S2178', 'AKB15-S2376'], claim_ids: ['AKB15-C2298', 'AKB15-C2370'], related_event_ids: [],
    source_limit: '官方目錄確認5月21日發售；日刊スポーツ記錄3月29日首次披露、36名選拔及渡辺麻友Center；不推定玩家購買或在場。'
  },
  {
    event_id: 'akb-2014-kokoro-single-release-and-video-award-opening-2014-08-27', topic_id: 'akb_2014_37th_single_kokoro_no_placard_and_staff_video',
    event_family_id: 'akb-2014-37th-single-kokoro-no-placard', event_date: '2014-08-27',
    title_ja: '37thシングル「心のプラカード」與STAFF Ver.', source_ids: ['AKB15-S1025', 'AKB15-S1029', 'AKB15-S1030', 'AKB15-S1028'], claim_ids: ['AKB15-C1031', 'AKB15-C1035', 'AKB15-C1034'], related_event_ids: ['akb-2014-kokoro-short-preview-and-digital-release-2014-07-29', 'akb-2014-kokoro-staff-version-release-2014-08-04'],
    source_limit: '官方記錄單曲發售及STAFF Ver.共有326名工作人員、約12日拍攝；玩家模仿短舞只作可選虛構遭遇，不聲稱玩家確曾觀看、跳舞或上載。'
  },
  {
    event_id: 'akb-2014-fifth-janken-final-results-and-solo-right-2014-09-17', topic_id: 'akb_2014_janken_and_miyuki_solo_debut',
    event_family_id: 'akb-2014-janken-final-to-miyuki-solo-release', event_date: '2014-09-17',
    title_ja: '第5回じゃんけん大会與渡辺美優紀個人出道', source_ids: ['AKB15-S1040', 'AKB15-S1041', 'AKB15-S1046'], claim_ids: ['AKB15-C1044', 'AKB15-C1049'], related_event_ids: ['akb-2014-miyuki-solo-debut-single-release-2014-12-24'],
    source_limit: '同期報道及產品資料支持猜拳賽果、個人出道權及12月作品發售；固定賽果不能由玩家改寫，也不表示玩家看過比賽或偏好相同成員。'
  },
  {
    event_id: 'akb-2014-38th-single-double-center-and-selection-announced-2014-09-17', topic_id: 'akb_2014_38th_single_center_relay_and_release',
    event_family_id: 'akb-2014-38th-single-kibouteki-refrain-cycle', event_date: '2014-09-17',
    title_ja: '38thシングル「希望的リフレイン」選拔、MV接力與發售', source_ids: ['AKB15-S1041', 'AKB15-S1042', 'AKB15-S1049', 'AKB15-S1048', 'AKB15-S1050'], claim_ids: ['AKB15-C1045', 'AKB15-C1052', 'AKB15-C1051', 'AKB15-C1053'], related_event_ids: ['akb-2014-38th-kibouteki-refrain-mv-center-relay-2014-10-28', 'akb-2014-38th-kibouteki-refrain-release-and-team8-bside-2014-11-26', 'akb-2014-38th-oricon-first-week-and-3000man-singles-milestone-2014-12-02'],
    source_limit: '同一單曲的9月選拔公告、10月MV、11月發售及同期榜單／目錄口徑合為一個作品家族；各事件／數字分開標日期與來源，前成員MV客串不等於復歸。'
  },
  {
    event_id: 'akb-takahashi-graduation-target-announcement-2014-12-08', topic_id: 'akb_2014_takahashi_graduation_target_and_anniversary',
    event_family_id: 'akb-2014-theater-9th-anniversary-and-takahashi-target', event_date: '2014-12-08',
    title_ja: '劇場9周年與高橋みなみ公布畢業目標日', source_ids: ['AKB15-S1102'], claim_ids: ['AKB15-C1096'], related_event_ids: [],
    source_limit: 'ORICON同期報道把2015年12月8日記作當時的畢業目標；不可提前當成2014已離隊或已履行日期。'
  },
];
const targetRows = coverage.member_years.filter((row) => row.year === 2014 && floorFor(row) >= 5 && (topicMap.get(row.member_id + '@2014')?.size || 0) < floorFor(row));
const baselinePriority = targetRows.map((row) => row.name_ja + ':' + (topicMap.get(row.member_id + '@2014')?.size || 0) + '/' + floorFor(row));
const baselineGap = targetRows.reduce((sum, row) => sum + floorFor(row) - (topicMap.get(row.member_id + '@2014')?.size || 0), 0);
if (targetRows.length !== 10 || baselineGap !== 33) throw new Error('Expected 10 current H865 2014 priority rows / 33 gap slots, got ' + targetRows.length + '/' + baselineGap);

const topics = topicSpecs.map((spec) => {
  const eventIds = [spec.event_id, ...(spec.related_event_ids || [])];
  const relatedEvents = eventIds.map((id) => eventById.get(id));
  const primaryEvent = relatedEvents[0];
  if (!primaryEvent || primaryEvent.event_date !== spec.event_date) throw new Error('Missing/date-mismatched primary event for ' + spec.event_id);
  if (relatedEvents.some((event) => !event)) throw new Error('Missing related event for topic ' + spec.event_id);
  for (const sourceId of spec.source_ids) if (!sourceById.has(sourceId)) throw new Error('Missing source ' + sourceId);
  for (const claimId of spec.claim_ids) {
    const claim = claimById.get(claimId);
    if (!claim || !claim.source_ids.some((sourceId) => spec.source_ids.includes(sourceId))) throw new Error('Claim/source mismatch for ' + spec.event_id + ': ' + claimId);
    if (!relatedEvents.some((event) => (event.source_ids || []).some((sourceId) => spec.source_ids.includes(sourceId)) && (event.claim_ids || []).includes(claimId))) throw new Error('Claim does not resolve against a linked event for ' + spec.event_id + ': ' + claimId);
  }
  return { ...spec, credit_scope: 'cohort_group_context_not_personal_participation' };
});

const ownerCredits = [];
for (const row of targetRows) {
  const key = row.member_id + '@2014';
  const beforeSet = topicMap.get(key) || new Set();
  const beforeCount = beforeSet.size;
  const eligibleTopics = row.name_ja === '大島優子'
    ? topics.filter((topic) => topic.event_date.slice(0, 10) <= '2014-06-09')
    : topics;
  const needed = eligibleTopics.filter((topic) => !beforeSet.has(topic.topic_id));
  for (const topic of needed) {
    ownerCredits.push({
      member_id: row.member_id,
      member_year_id: key,
      year: 2014,
      name_ja: row.name_ja,
      cohort_label: row.cohort_label || 'unknown',
      existing_topic_count: beforeCount,
      target_floor: floorFor(row),
      after_topic_count: beforeCount + new Set(needed.map((item) => item.topic_id)).size,
      event_id: topic.event_id,
      event_family_id: topic.event_family_id,
      topic_id: topic.topic_id,
      event_date: topic.event_date,
      source_ids: topic.source_ids,
      claim_ids: topic.claim_ids,
      credit_scope: 'cohort_group_context_not_personal_participation',
      credit_basis: 'An existing source-backed 2014 group event topic is linked as group-year context for a current H865 early-cohort/Kami8 underfloor row. This is cohort-level group-year context, not a personal credit or proof of selection, recording, performance, attendance, purchase, listening, or contemporaneous awareness; delayed discovery and no exposure remain valid.',
    });
  }
  for (const topic of needed) {
    add(row.member_id, 2014, topic.topic_id);
    addAnnualTopic(row.member_id, 2014, topic.topic_id);
  }
}
const after = rollup();
const afterYearRows = coverage.member_years.filter((row) => row.year === 2014).map((row) => ({
  member_id: row.member_id, name_ja: row.name_ja, cohort_label: row.cohort_label || 'unknown',
  reference_floor: floorFor(row), topic_count: annualTopicMap.get(row.member_id + '@2014')?.size || 0,
}));
const yearUnderfloor = afterYearRows.filter((row) => row.topic_count < row.reference_floor);
const priorityUnderfloor = afterYearRows.filter((row) => historicalKami8.has(row.name_ja) || /^([1-7])期$|^1\.5期$/.test(row.cohort_label)).filter((row) => row.topic_count < row.reference_floor);
const priority = {
  batch: 'H911', year: 2014, status: 'post_h910_research_overlay_reference_snapshot',
  baseline_before_overlay: baseline,
  after_overlay: after,
  year_2014: {
    known_canonical_member_year_rows: afterYearRows.length,
    known_rows_below_nonmandatory_reference: yearUnderfloor.length,
    gap_slots: yearUnderfloor.reduce((sum, row) => sum + row.reference_floor - row.topic_count, 0),
    known_early_kami8_underfloor_rows: priorityUnderfloor.length,
    known_early_kami8_gap_slots: priorityUnderfloor.reduce((sum, row) => sum + row.reference_floor - row.topic_count, 0),
  },
  denominator_complete: false,
  overall_completion_percent: null,
  note: 'These are nonmandatory source-backed topic reference counts, not the complete roster, unique playable-event count, or proof of personal work or player exposure.',
};

const crosswalk = {
  schema: 1,
  batch: 'H911',
  created_at: '2026-12-01',
  status: 'research_only_2014_full_year_group_context_overlay',
  year: 2014,
  candidate_event_families_reviewed: topicSpecs.length,
  distinct_topics_reviewed: topicSpecs.length,
  distinct_owner_topic_links_added: ownerCredits.length,
  new_sources_added: 0,
  new_claims_added: 0,
  new_central_events_added: 0,
  supplemental_sidecar_sources_added: 1,
  supplemental_sidecar_claims_added: 1,
  supplemental_sidecar_events_added: 1,
  shared_canonical_ledger_rows_added: 0,
  new_member_events_added: 0,
  new_member_year_rows_added: 0,
  new_event_families_added: 0,
  evidence_scope: 'Reuse ten distinct source-backed 2014 group-topic families spanning the Great Shuffle, all four numbered singles, the 37th election, Team8 regional launch, the National Stadium cancellation and Oshima graduation sequence, the staff dance video, the Janken-to-solo path, and Takahashi graduation-target announcement for currently listed H865 early-cohort/Kami8 underfloor canonical year rows. The complete annual inventory also includes every current 2014 member-year, every indexed individual member-event row, and every dated group-event record. The Oshima graduation sequence is one family; post-departure group events are not credited to Oshima. Shared links are year-level group context, not individual credits or player exposure.',
  baseline: {
    h865_known_member_year_rows: baseline.rows,
    h865_rows_meeting_reference: baseline.rows_meeting_floor,
    h865_minimum_gap_slots: baseline.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: baseline.preferred_assignment_gap_slots,
    year_2014_priority_underfloor_rows: targetRows.length,
    year_2014_priority_gap_slots: baselineGap,
    year_2014_priority_names: baselinePriority,
  },
  after: {
    h865_known_member_year_rows: after.rows,
    h865_rows_meeting_reference: after.rows_meeting_floor,
    h865_minimum_gap_slots: after.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: after.preferred_assignment_gap_slots,
    year_2014_known_member_year_rows: afterYearRows.length,
    year_2014_priority_underfloor_rows: priority.year_2014.known_early_kami8_underfloor_rows,
    year_2014_priority_gap_slots: priority.year_2014.known_early_kami8_gap_slots,
  },
  topics: topics.map((topic) => ({
    event_id: topic.event_id,
    related_event_ids: topic.related_event_ids,
    event_family_id: topic.event_family_id,
    topic_id: topic.topic_id,
    event_date: topic.event_date,
    title_ja: topic.title_ja,
    source_ids: topic.source_ids,
    claim_ids: topic.claim_ids,
    linked_owner_names: targetRows.map((row) => row.name_ja).filter((name) => ownerCredits.some((credit) => credit.name_ja === name && credit.topic_id === topic.topic_id)),
    credit_scope: topic.credit_scope,
    source_limit: topic.source_limit,
  })),
  owner_credits: ownerCredits,
  input_hashes: [
    chronology + '/member-year-coverage.json', chronology + '/member-year-priority-census-h784.json',
    chronology + '/identity-resolutions.json', chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json',
    chronology + '/member-year-overlay-rebase-h766.json', chronology + '/member-year-owner-topic-crosswalk-h906.json', chronology + '/member-year-owner-topic-crosswalk-h908.json', priorH909CrosswalkPath,
    milestones + '/member-priority-tiers.json', milestones + '/events.json', milestones + '/member-events.json',
    milestones + '/sources.json', milestones + '/claims.json', 'output/h910/h865-opportunity-scan-after-overlay.json', priorH910CrosswalkPath,
    'data/research/h911-2014-year-supplement/sources.json', 'data/research/h911-2014-year-supplement/claims.json', 'data/research/h911-2014-year-supplement/events.json',
  ].map((file) => ({ file, sha256: sha(file) })),
};

if (verify) {
  const savedCrosswalk = read(outCrosswalk);
  const savedPriority = read(outPriority);
  if (JSON.stringify(savedCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('Saved H911 crosswalk differs from fresh reconstruction.');
  if (JSON.stringify(savedPriority) !== JSON.stringify(priority)) throw new Error('Saved H911 H865 outcome differs from fresh reconstruction.');
  console.log(JSON.stringify({ status: 'read_only_reconstruction_matches_saved_H911_outputs', owners: ownerCredits.length, distinctTopics: topicSpecs.length, before: crosswalk.baseline, after: crosswalk.after }, null, 2));
  process.exit(0);
}
if (!write) throw new Error('Use --write once to create H911 outputs, or --verify-existing for a read-only reconstruction.');
if (!refreshDraft && (fs.existsSync(path.join(root, outCrosswalk)) || fs.existsSync(path.join(root, outPriority)))) throw new Error('Refusing to overwrite an existing H911 crosswalk or priority snapshot. Use --refresh-unsealed-draft only before the H911 manifest is created.');
fs.mkdirSync(path.dirname(path.join(root, outCrosswalk)), { recursive: true });
fs.mkdirSync(path.dirname(path.join(root, outPriority)), { recursive: true });
fs.writeFileSync(path.join(root, outCrosswalk), JSON.stringify(crosswalk, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(root, outPriority), JSON.stringify(priority, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H911_outputs_written_once', owner_topic_links_added: ownerCredits.length, distinct_topics: topicSpecs.length, before: crosswalk.baseline, after: crosswalk.after }, null, 2));

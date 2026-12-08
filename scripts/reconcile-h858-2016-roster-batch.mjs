import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const write = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const coverage = read(`${chronology}/member-year-coverage.json`);
const h784 = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const priorCrosswalks = ['h828', 'h829', 'h830', 'h831'].map((id) => read(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`));
const h857 = read(`${chronology}/member-year-owner-topic-crosswalk-h857.json`);
const priorities = read(`${milestones}/member-priority-tiers.json`);
const sources = read(`${milestones}/sources.json`);
const claims = read(`${milestones}/claims.json`);
const events = read(`${milestones}/events.json`);
const history = read('config/qa/history-interaction-matrix.json');

const redSourceId = 'AKB15-S1662';
const redClaimId = 'AKB15-C1693';
const jankenSourceId = 'AKB15-S2380';
const aliasSourceId = 'AKB15-S2381';
const jankenClaimId = 'AKB15-C2374';
const aliasClaimId = 'AKB15-C2375';
const redEventId = 'akb-2016-yume-kouhaku-final-48-selection';
const jankenEventId = 'akb-2016-janken-kobe-tournament-result';
const redTopic = 'akb_2016_yume_kouhaku_final_48_selection';
const jankenTopic = 'akb_2016_janken_kobe_top7_and_result';

const redRosters = {
  AKB48: ['入山杏奈', '大家志津香', '大和田南那', '岡田奈々', '柏木由紀', '加藤玲奈', '川本紗矢', '木崎ゆりあ', '小嶋陽菜', '小嶋真子', '島崎遥香', '峯岸みなみ', '向井地美音', '武藤十夢', '村山彩希', '横山由依', '渡辺麻友'],
  SKE48: ['大場美奈', '須田亜香里', '高柳明音', '古畑奈和', '松井珠理奈', '松村香織'],
  NMB48: ['市川美織', '太田夢莉', '木下百花', '渋谷凪咲', '上西恵', '白間美瑠', '須藤凜々花', '矢倉楓子', '薮下柊', '山本彩', '吉田朱里'],
  HKT48: ['兒玉遥', '指原莉乃', '田島芽瑠', '田中美久', '朝長美桜', '松岡菜摘', '松岡はな', '宮脇咲良', '本村碧唯', '森保まどか', '矢吹奈子'],
  NGT48: ['加藤美南', '北原里英', '中井りか'],
};
const jankenRoster = [
  { name_ja: '田名部生来', reported_affiliation: 'AKB・B', band: 'top7' },
  { name_ja: '野澤玲奈', reported_affiliation: 'AKB・4', band: 'top7' },
  { name_ja: '渋谷凪咲', reported_affiliation: 'NMB・B2', band: 'top7' },
  { name_ja: '込山榛香', reported_affiliation: 'AKB・4', band: 'top7' },
  { name_ja: '湯本亜美', reported_affiliation: 'AKB・K', band: 'top7' },
  { name_ja: '福岡聖菜', reported_affiliation: 'AKB・B', band: 'top7' },
  { name_ja: '竹内彩姫', reported_affiliation: 'SKE・K2', band: 'top7' },
  { name_ja: '高橋朱里', reported_affiliation: 'AKB・4', band: 'ranks_8_to_14' },
  { name_ja: '川本紗矢', reported_affiliation: 'AKB・4', band: 'ranks_8_to_14' },
  { name_ja: '小嶋真子', reported_affiliation: 'AKB・4', band: 'ranks_8_to_14' },
  { name_ja: '小笠原茉由', reported_affiliation: 'AKB・A', band: 'ranks_8_to_14' },
  { name_ja: '田中優香', reported_affiliation: 'HKT・K4', band: 'ranks_8_to_14' },
  { name_ja: '市川愛美', reported_affiliation: 'AKB・K', band: 'ranks_8_to_14' },
  { name_ja: '鈴木まりや', reported_affiliation: 'AKB・K', band: 'ranks_8_to_14' },
];

const sourceRows = (name, year = 2016) => coverage.member_years.filter((row) => row.name_ja === name && row.year === year);
const identityRows = (name) => coverage.members.filter((row) => row.name_ja === name);
const identitiesById = new Map(coverage.members.map((row) => [row.id, row]));
const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const topicSets = new Map();
const addTopic = (memberId, year, topicId) => {
  const key = `${memberId}@${year}`;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topicId);
};

for (const row of h784.complete_rows) for (const topicId of row.counted_topic_group_ids ?? []) addTopic(row.member_id, row.year, topicId);
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids ?? []) addTopic(row.member_id, row.year, topicId);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of [...priorCrosswalks, h857]) for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const h766CreditKeys = new Set();
for (const link of h766.links) {
  const row = memberYears.get(`${link.member_id}@${link.year}`);
  const identity = identitiesById.get(link.member_id);
  const key = `${link.member_id}@${link.year}|${link.topic_id}`;
  if (!row || row.name_ja !== link.name_ja || identity?.name_ja !== link.name_ja || !identity.id.startsWith('akb-person:')) {
    throw new Error(`H858 legacy H766 credit fails exact identity/year join: ${link.member_year_id}/${link.name_ja}`);
  }
  if (h766CreditKeys.has(key)) throw new Error(`Duplicate H766 legacy owner credit: ${key}`);
  h766CreditKeys.add(key);
  addTopic(link.member_id, link.year, link.topic_id);
}
if (h766.links.length !== 69 || h766CreditKeys.size !== 69) throw new Error(`Expected 69 unique H766 legacy credits, got ${h766CreditKeys.size}.`);

const kami8 = new Set(priorities.historical_kami8.member_names_ja);
const earlyCohort = (row) => /^([1-7])期$|^1\.5期$/.test(row.cohort_label ?? '');
const targetFor = (row) => {
  if (kami8.has(row.name_ja)) return { tier: 'historical_kami8', floor: 8, preferred: 8 };
  if (earlyCohort(row)) return { tier: 'early_1_to_7_and_1_5', floor: 5, preferred: 5 };
  return { tier: 'general_member_year', floor: 3, preferred: 5 };
};
const rollup = () => {
  let rowsMeetingFloor = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size ?? 0;
    const target = targetFor(row);
    if (count >= target.floor) rowsMeetingFloor += 1;
    minimumGap += Math.max(0, target.floor - count);
    preferredGap += Math.max(0, target.preferred - count);
  }
  return {
    rows: memberYears.size,
    rows_meeting_floor: rowsMeetingFloor,
    rows_below_floor: memberYears.size - rowsMeetingFloor,
    minimum_assignment_gap_slots: minimumGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((rowsMeetingFloor / memberYears.size) * 100).toFixed(1)),
  };
};

const before = rollup();
if (before.rows !== 1412 || before.rows_meeting_floor !== 648 || before.minimum_assignment_gap_slots !== 1475 || before.preferred_assignment_gap_slots !== 2931) {
  throw new Error(`H858 corrected baseline drift; expected 1412 / 648 / 1475 / 2931, observed ${JSON.stringify(before)}`);
}
const baseTopicSizes = new Map([...memberYears.keys()].map((key) => [key, topicSets.get(key)?.size ?? 0]));

const ownerCreditsByKey = new Map();
const withheld = { red_no_current_year: [], red_candidate_or_ambiguous: [], janken_no_current_year: [], janken_candidate_or_ambiguous: [] };
const redCrosswalk = [];
const jankenCrosswalk = [];
const redAlias = new Map([['木崎ゆりあ', { canonical_name_ja: '木﨑ゆりあ', source_id: aliasSourceId, claim_id: aliasClaimId }]]);

function addOwnerCredit({ row, sourceRosterName, topicId, sourceIds, claimIds, eventIds, scope }) {
  const key = `${row.member_id}@${row.year}|${topicId}`;
  if (ownerCreditsByKey.has(key)) return false;
  const current = topicSets.get(`${row.member_id}@${row.year}`) ?? new Set();
  if (current.has(topicId)) return false;
  const target = targetFor(row);
  ownerCreditsByKey.set(key, {
    member_year_id: `${row.member_id}@${row.year}`,
    member_id: row.member_id,
    name_ja: row.name_ja,
    source_roster_name_ja: sourceRosterName,
    year: row.year,
    cohort_label: row.cohort_label,
    tier: target.tier,
    topic_id: topicId,
    topics_before: current.size,
    topics_after: current.size + 1,
    target_floor: target.floor,
    preferred_target: target.preferred,
    minimum_gap_before: Math.max(0, target.floor - current.size),
    minimum_gap_after: Math.max(0, target.floor - current.size - 1),
    preferred_gap_before: Math.max(0, target.preferred - current.size),
    preferred_gap_after: Math.max(0, target.preferred - current.size - 1),
    source_ids: [...new Set(sourceIds)].sort(),
    claim_ids: [...new Set(claimIds)].sort(),
    related_event_ids: [...new Set(eventIds)].sort(),
    identity_join: sourceRosterName === row.name_ja
      ? 'exact Japanese source-roster name -> unique current member-year row -> exact existing canonical identity'
      : 'ORICON roster spelling variant -> roster hyperlink to same-name profile -> unique existing canonical identity and current member-year row',
    evidence_scope: scope,
    credit_added: true,
  });
  return true;
}

for (const [group, names] of Object.entries(redRosters)) {
  for (const sourceName of names) {
    const alias = redAlias.get(sourceName);
    const canonicalName = alias?.canonical_name_ja ?? sourceName;
    const years = sourceRows(canonicalName);
    const identities = identityRows(canonicalName);
    let identityStatus = 'unresolved_name_only';
    let memberId = null;
    let ownerCredit = false;
    let joinReason = 'no current 2016 member-year row; no absence inferred';
    if (years.length === 1 && identities.length === 1 && identities[0].id === years[0].member_id && identities[0].id.startsWith('akb-person:')) {
      identityStatus = alias ? 'roster_orthographic_variant_resolved_by_linked_ORICON_profile' : 'exact_existing_canonical_identity';
      memberId = identities[0].id;
      const current = topicSets.get(`${memberId}@2016`) ?? new Set();
      if (current.has(redTopic)) {
        ownerCredit = true;
        joinReason = 'existing owner credit reused; no duplicate assignment';
      } else {
        ownerCredit = addOwnerCredit({
          row: years[0], sourceRosterName: sourceName, topicId: redTopic,
          sourceIds: [redSourceId, ...(alias ? [alias.source_id] : [])],
          claimIds: [redClaimId, ...(alias ? [alias.claim_id] : [])],
          eventIds: [redEventId],
          scope: 'ORICON names this person among the 48 selected members; the credit is for the shared 2016 selection-result topic only. It does not assert personal voting, broadcast access, or stage attendance. The two age-restricted HKT48 names remain selected in the voting result and are kept distinct from the two singing substitutions.',
        });
        joinReason = ownerCredit ? 'new owner credit added' : 'same-family credit already present';
      }
    } else if (years.length === 1 && identities.length === 1 && identities[0].id === years[0].member_id && identities[0].id.startsWith('akb-candidate:')) {
      identityStatus = 'provisional_candidate_identity_withheld';
      memberId = identities[0].id;
      withheld.red_candidate_or_ambiguous.push({ source_name_ja: sourceName, member_id: memberId, reason: 'candidate identity is not canonicalized' });
      joinReason = 'candidate identity withheld from owner credit';
    } else if (!years.length) {
      if (identities.length === 1 && identities[0].id.startsWith('akb-person:')) {
        identityStatus = 'canonical_identity_without_current_2016_year_row';
        memberId = identities[0].id;
      } else if (identities.length === 1 && identities[0].id.startsWith('akb-candidate:')) {
        identityStatus = 'candidate_identity_without_current_2016_year_row';
        memberId = identities[0].id;
      }
      withheld.red_no_current_year.push({ source_name_ja: sourceName, canonical_name_ja: canonicalName, member_id: memberId });
    } else {
      identityStatus = 'ambiguous_or_identity_year_mismatch';
      withheld.red_candidate_or_ambiguous.push({ source_name_ja: sourceName, year_row_count: years.length, identity_row_count: identities.length });
    }
    redCrosswalk.push({
      source_name_ja: sourceName,
      canonical_name_ja: canonicalName,
      source_group: group,
      reported_role: 'final_voting_selection',
      reported_singing_status: ['田中美久', '矢吹奈子'].includes(sourceName) ? 'selected_but_age_restricted_from_AKB48_song; ORICON reports appearance in 天童よしみ performance' : 'not_individually_inferred_from_selection_list',
      member_id: memberId,
      member_year_id: years.length === 1 ? `${years[0].member_id}@2016` : null,
      identity_status: identityStatus,
      owner_credit: ownerCredit,
      join_reason: joinReason,
      spelling_alias_source_ids: alias ? [alias.source_id] : [],
    });
  }
}

for (const item of jankenRoster) {
  const years = sourceRows(item.name_ja);
  const identities = identityRows(item.name_ja);
  let memberId = null;
  let identityStatus = 'no_current_2016_year_row';
  let ownerCredit = false;
  let joinReason = 'no current 2016 member-year row; no absence inferred';
  if (years.length === 1 && identities.length === 1 && identities[0].id === years[0].member_id && identities[0].id.startsWith('akb-person:')) {
    memberId = identities[0].id;
    identityStatus = 'exact_existing_canonical_identity';
    ownerCredit = addOwnerCredit({
      row: years[0], sourceRosterName: item.name_ja, topicId: jankenTopic,
      sourceIds: [jankenSourceId], claimIds: [jankenClaimId], eventIds: [jankenEventId],
      scope: item.band === 'top7'
        ? 'MANTANWEB directly lists the member in the 2016 Top 7 unit-selection roster; one shared tournament/result topic, not a separate individual highlight.'
        : 'MANTANWEB directly lists the member in the 8–14 coupling-song selection band; exact rank within that band is not stated in the list and is not inferred.',
    });
    joinReason = ownerCredit ? 'new owner credit added' : 'same-family credit already present';
  } else if (!years.length) {
    const found = identities.length === 1 ? identities[0] : null;
    memberId = found?.id ?? null;
    if (found?.id.startsWith('akb-person:')) identityStatus = 'canonical_identity_without_current_2016_year_row';
    else if (found?.id.startsWith('akb-candidate:')) identityStatus = 'candidate_identity_without_current_2016_year_row';
    withheld.janken_no_current_year.push({ source_name_ja: item.name_ja, member_id: memberId });
  } else {
    identityStatus = 'candidate_or_ambiguous_identity_year_join_withheld';
    withheld.janken_candidate_or_ambiguous.push({ source_name_ja: item.name_ja, year_row_count: years.length, identity_row_count: identities.length });
  }
  jankenCrosswalk.push({
    source_name_ja: item.name_ja,
    reported_affiliation: item.reported_affiliation,
    reported_rank_band: item.band === 'top7' ? 'top7' : '8-14',
    exact_rank: null,
    member_id: memberId,
    member_year_id: years.length === 1 ? `${years[0].member_id}@2016` : null,
    identity_status: identityStatus,
    owner_credit: ownerCredit,
    join_reason: joinReason,
  });
}

const credits = [...ownerCreditsByKey.values()].sort((a, b) => a.topic_id.localeCompare(b.topic_id) || a.name_ja.localeCompare(b.name_ja, 'ja'));
for (const row of credits) addTopic(row.member_id, row.year, row.topic_id);
const after = rollup();
const crossedFloor = [];
for (const [key, row] of memberYears) {
  const beforeCount = baseTopicSizes.get(key) ?? 0;
  const afterCount = topicSets.get(key)?.size ?? 0;
  if (beforeCount < targetFor(row).floor && afterCount >= targetFor(row).floor) crossedFloor.push(`${row.name_ja}@${row.year}`);
}

if (Object.values(redRosters).flat().length !== 48 || redCrosswalk.length !== 48) throw new Error('H858 Red selection roster must contain 48 named selections.');
if (jankenRoster.length !== 14 || new Set(jankenRoster.map((row) => row.name_ja)).size !== 14) throw new Error('H858 Janken roster must contain 14 unique reported names.');
if (credits.filter((row) => row.topic_id === redTopic).length !== 12 || credits.filter((row) => row.topic_id === jankenTopic).length !== 12 || credits.length !== 24) {
  throw new Error(`H858 credit count drift: ${credits.length} total, ${credits.filter((row) => row.topic_id === redTopic).length} red, ${credits.filter((row) => row.topic_id === jankenTopic).length} janken.`);
}
if (after.rows !== 1412 || after.rows_meeting_floor !== 655 || after.minimum_assignment_gap_slots !== 1463 || after.preferred_assignment_gap_slots !== 2918 || crossedFloor.length !== 7) {
  throw new Error(`H858 rollup drift: ${JSON.stringify(after)}; crossed ${crossedFloor.length}.`);
}

const requiredSourceIds = [redSourceId, jankenSourceId, aliasSourceId];
const requiredClaimIds = [redClaimId, jankenClaimId, aliasClaimId];
for (const id of [redEventId, jankenEventId]) if (!events.some((row) => row.id === id)) throw new Error(`Missing target event ${id}`);

const redSource = sources.find((row) => row.id === redSourceId);
redSource.retrieved_at = '2026-11-27';
redSource.last_retrieval_attempt_at = '2026-11-27';
redSource.retrieval_status = 'directly_reopened_2026-11-27';
redSource.current_retrieval_status = 'directly_reopened_2026-11-27';
const redReopen = 'Directly reopened 2026-11-27: article lines 11, 18-34 list the final 48 selected across AKB48/SKE48/NMB48/HKT48/NGT48, report 460,856 ballots (not unique voters), and distinguish two age-restricted selected members from two singing substitutions. The named roster is the vote selection, not proof of individual voting, viewing, or performance attendance.';
if (!(redSource.observed_via ?? '').includes(redReopen)) redSource.observed_via = `${redSource.observed_via ?? ''} ${redReopen}`.trim();
redSource.claims = [...new Set([...(redSource.claims ?? []), aliasClaimId])];

const newSources = [
  {
    id: jankenSourceId,
    title: 'MANTANWEB同期報道：第7回AKB48じゃんけん大会の優勝者、Top7ユニットと8〜14位カップリング名單',
    url: 'https://mantan-web.jp/article/20161010dog00m200026000c.html',
    published_at: '2016-10-10T19:59:00+09:00',
    publication_date_status: 'Page displays 2016-10-10 19:59 JST; directly opened.',
    retrieved_at: '2026-11-27',
    retrieval_status: 'directly_opened_2026-11-27',
    source_level: 'B_contemporaneous_result_and_roster_report',
    supports: 'MANTANWEB reports the 2016-10-10 Kobe tournament result, winner 田名部生来, final against 湯本亜美, seven-person unit roster and the separate 8–14 coupling roster. It does not give an exact rank for each name in the latter list.',
    observed_via: 'Directly opened 2026-11-27. Lines 17-19 establish title and publication time; lines 27-37 report event/result context; lines 38-44 list the Top7 unit and 8–14 coupling band. The article is contemporaneous media reporting, not an official full attendance register.',
    claims: [jankenClaimId],
    content_sensitivity: 'public_group_result_and_member_roster_metadata',
    rights_status: 'Metadata and concise paraphrase only; no complete article text, photographs, video, audio or artwork copied.',
  },
  {
    id: aliasSourceId,
    title: 'ORICON NEWS member profile linked from the 2016 final-selection roster: 木崎ゆりあ',
    url: 'https://www.oricon.co.jp/prof/539821/',
    published_at: '2026-09-09',
    publication_date_status: 'Profile page displays an update date of 2026-09-09; no original publication date asserted.',
    retrieved_at: '2026-11-27',
    retrieval_status: 'directly_opened_via_roster_hyperlink_2026-11-27',
    source_level: 'B_linked_identity_crosswalk_profile',
    supports: 'The ORICON roster hyperlink for 木崎ゆりあ opens a same-name profile describing an SKE48 3期生 who transferred to AKB48 in 2014 and graduated in 2017. Used only to resolve the roster spelling 木崎ゆりあ to the existing canonical identity 木﨑ゆりあ; no new membership interval is created.',
    observed_via: 'Directly opened 2026-11-27 by following the 木崎ゆりあ hyperlink in AKB15-S1662. The linked profile title/name is 木崎ゆりあ and its summary supplies the crosswalk context. This profile is not used to establish the 2016 event result.',
    claims: [aliasClaimId],
    content_sensitivity: 'public_career_metadata_identity_crosswalk',
    rights_status: 'Metadata and concise paraphrase only; no profile text, images or other protected material copied.',
  },
];
for (const source of newSources) {
  const index = sources.findIndex((row) => row.id === source.id);
  if (index < 0) sources.push(source);
  else sources[index] = { ...sources[index], ...source };
}

const newClaims = [
  {
    id: jankenClaimId,
    claim: '2016-10-10の第7回AKB48グループじゃんけん大会について、MANTANWEBは田名部生来の優勝と上位7人のユニット名單を報じ、別に8〜14位のカップリング歌唱名單を列記している。後者の列記順から各人の厳密な順位は推定しない。',
    source_ids: [jankenSourceId],
    event_date: '2016-10-10',
    known_since: '2016-10-10',
    date_precision: 'same_day_contemporaneous_report; top7 and ranks 8-14 are separate roster bands; exact within-band rank not itemized',
    verification_status: 'verified_by_directly_opened_contemporaneous_MANTANWEB_report',
    claim_type: 'AKB48_2016_JANKEN_RESULT_AND_TWO_ROSTER_BANDS',
    scope: 'Shared tournament result and roster only; does not infer player attendance, viewing, a personal vote, or member response.',
    valid_from: null,
    valid_to: null,
    content_sensitivity: 'public_group_result_and_member_roster_metadata',
  },
  {
    id: aliasClaimId,
    claim: 'ORICONの2016年最終選抜記事で「木崎ゆりあ」に付されたプロフィールリンクは同名のORICONプロフィールを開き、同プロフィールはSKE48 3期生、2014年AKB48移籍、2017年卒業と記載する。H858ではこれを同一人物の表記揺れ確認にのみ使用し、既存canonical identity「木﨑ゆりあ」の人年・在籍区間は変更しない。',
    source_ids: [redSourceId, aliasSourceId],
    event_date: null,
    known_since: '2026-11-27',
    date_precision: 'linked_profile_identity_crosswalk; no event or exact accession date asserted',
    verification_status: 'verified_linked_profile_name_crosswalk_only',
    claim_type: 'SOURCE_NAME_ORTHOGRAPHIC_VARIANT_IDENTITY_CROSSWALK',
    scope: 'Identity spelling bridge only; no new person ID, event presence beyond the ORICON named selection, or continuous membership interval inferred.',
    valid_from: null,
    valid_to: null,
    content_sensitivity: 'public_career_metadata_identity_crosswalk',
  },
];
for (const claim of newClaims) {
  const index = claims.findIndex((row) => row.id === claim.id);
  if (index < 0) claims.push(claim);
  else claims[index] = { ...claims[index], ...claim };
}

const redEvent = events.find((row) => row.id === redEventId);
redEvent.source_ids = [...new Set([...(redEvent.source_ids ?? []), redSourceId])];
redEvent.claim_ids = [...new Set([...(redEvent.claim_ids ?? []), redClaimId, aliasClaimId])];
redEvent.akb48_group_roster_crosswalk_h858 = {
  source_id: redSourceId,
  claim_id: redClaimId,
  source_publication_date: '2016-12-29',
  reported_total_selection_count: 48,
  reported_group_selection_counts: { AKB48: 17, SKE48: 6, NMB48: 11, HKT48: 11, NGT48: 3 },
  roster_type: 'final_voting_selection_roster; distinct from singers ultimately eligible on the AKB48 song stage',
  selected_names_by_group: redRosters,
  identity_and_member_year_crosswalk: redCrosswalk,
  age_restricted_selections_not_counted_as_singing_substitutes: ['田中美久', '矢吹奈子'],
  reported_singing_substitutions: [
    { name_ja: '北川綾巴', group: 'SKE48', replaces: '田中美久 / 矢吹奈子 as age-restricted AKB48-song singers', canonical_identity_joined_in_this_batch: false },
    { name_ja: '惣田紗莉渚', group: 'SKE48', replaces: '田中美久 / 矢吹奈子 as age-restricted AKB48-song singers', canonical_identity_joined_in_this_batch: false },
  ],
  reported_ballots: 460856,
  ballot_count_is_unique_people: false,
  interpretation: 'The article lists 48 selected members across five groups. Two HKT48 members remain in the selected-vote roster but could not sing the AKB48 song due to the reported age restriction; the two SKE48 substitutions are kept as stage-eligibility facts, not silently added to the 48 elected names. The 48-name list is not individual vote, viewing or attendance evidence.',
};

const jankenEvent = events.find((row) => row.id === jankenEventId);
jankenEvent.source_ids = [...new Set([...(jankenEvent.source_ids ?? []), jankenSourceId])];
jankenEvent.claim_ids = [...new Set([...(jankenEvent.claim_ids ?? []), jankenClaimId])];
jankenEvent.result.rank_8_to_14_coupling_ja = jankenRoster.filter((row) => row.band === 'ranks_8_to_14').map((row) => row.name_ja);
jankenEvent.result.rank_8_to_14_list_order_is_exact_rank = false;
jankenEvent.mantan_roster_crosswalk_h858 = {
  source_id: jankenSourceId,
  claim_id: jankenClaimId,
  source_publication_date: '2016-10-10',
  reported_roster_count: 14,
  top7_and_8_to_14_are_distinct_roster_bands: true,
  roster: jankenRoster.map((item) => {
    const join = jankenCrosswalk.find((row) => row.source_name_ja === item.name_ja);
    return { ...item, exact_rank: null, ...join };
  }),
  interpretation: 'MANTANWEB identifies the Top7 unit and separately the 8–14 coupling band. It does not assign exact ranks to the latter names by their printed order. H858 counts one shared tournament/result topic family for the whole event, not separate credits for rank, unit and song.',
};

const knownSourceIds = new Set(sources.map((row) => row.id));
const knownClaimIds = new Set(claims.map((row) => row.id));
for (const id of requiredSourceIds) if (!knownSourceIds.has(id)) throw new Error(`Missing H858 source ${id}`);
for (const id of [...requiredClaimIds, redClaimId]) if (!knownClaimIds.has(id)) throw new Error(`Missing H858 claim ${id}`);

const h858Row = {
  id: 'H858',
  subject: '2016紅白選抜48人與第7回神戶猜拳大會Top7／8–14名單的共享owner-topic批次',
  year_range: '2016-10-10/2016-12-29',
  source_ids: [...new Set([redSourceId, jankenSourceId, aliasSourceId])],
  claim_ids: [redClaimId, jankenClaimId, aliasClaimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'ORICON直接列出跨五個國內團體的紅白最終48名單，並區分兩位未能演唱AKB48歌曲的年齡限制者及兩位替補；MANTANWEB同期報道具名列出猜拳Top7與8–14位歌曲名單。只以既有canonical identity及唯一2016 member-year列入帳；沒有該年列或仍為candidate者保留缺口。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: "先恢復H766的69條有效2016 owner credits，再按ORICON完整48人結果名單及MANTANWEB兩個猜拳名冊群組對接；小嶋陽菜在H778最終名次表的credit與H784 central-only最終結果topic屬同一family，只計一次。木崎ゆりあ表記透過ORICON本文連結的同名profile對回既有木﨑ゆりあ identity，不建立新ID或改在籍區間。兩份名冊共62個出演／選拔位置，渋谷凪咲同時在兩表。精確canonical人年新增24個H858 owner-topic links；14個紅白選拔family已有credit不重複計，21個紅白姓名與2個猜拳姓名無目前2016人年列，渡辺麻友candidate withheld。修正後H858 baseline為648/1,412，批次後655/1,412，7列跨floor；這仍是來源／人年規劃overlay，不是runtime可玩事件。",
  evidence: [
    redSourceId, redClaimId, jankenSourceId, jankenClaimId, aliasSourceId, aliasClaimId,
    redEventId, jankenEventId,
    `${chronology}/member-year-owner-topic-crosswalk-h857.json`,
    `${chronology}/member-year-overlay-rebase-h766.json`,
    `${chronology}/member-year-owner-topic-crosswalk-h858.json`,
    'scripts/reconcile-h858-2016-roster-batch.mjs',
    'docs/research/member-year-owner-topic-crosswalk-h858.md',
    'docs/qa/h858-2016-roster-owner-topic-static-acceptance.md',
  ],
  known_member_year_rows_reconciled: 1412,
  shared_event_families: 2,
  candidate_families_reviewed: 2,
  source_roster_names: 62,
  owner_assignments_added: credits.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: '2026-11-27 direct source reopen, 62-role roster reconciliation, exact/corroborated identity joins, and effective overlay static assertions; no runtime validation',
  validation_diff: 'docs/qa/h858-2016-roster-owner-topic-static-acceptance.md',
};
const h858Index = history.rows.findIndex((row) => row.id === 'H858');
if (h858Index < 0) {
  history.rows.push(h858Row);
  history.counts.rows += 1;
  history.counts.checks += 1;
  history.counts.reference_study_only += 1;
} else history.rows[h858Index] = h858Row;
history.date = '2026-11-27';
if (history.counts.rows !== history.rows.length) throw new Error(`History row count mismatch: matrix=${history.rows.length}, counts=${history.counts.rows}`);

const artifact = {
  schema: 'akb-member-year-owner-topic-crosswalk-h858-v1',
  id: 'H858',
  created_at: '2026-11-27',
  status: 'verified_source_linked_shared_group_topic_crosswalk_research_only',
  data_cutoff: coverage.data_cutoff,
  inputs: [
    `${chronology}/member-year-coverage.json`,
    `${chronology}/member-year-priority-census-h784.json`,
    `${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`,
    ...['h828', 'h829', 'h830', 'h831'].map((id) => `${chronology}/member-year-owner-topic-crosswalk-${id}.json`),
    `${chronology}/member-year-owner-topic-crosswalk-h857.json`,
    `${chronology}/member-year-overlay-rebase-h766.json`,
    `${chronology}/member-year-overlay-rebase-h778.json`,
    `${milestones}/events.json`, `${milestones}/sources.json`, `${milestones}/claims.json`, `${milestones}/member-priority-tiers.json`,
  ],
  source_ids: [redSourceId, jankenSourceId, aliasSourceId],
  claim_ids: [redClaimId, jankenClaimId, aliasClaimId],
  topic_aliases_checked: [
    { family_id: redTopic, aliases: [redTopic], decision: 'one final-voting-selection topic for the ORICON 48-name result; age-restricted selected singers and two singing substitutions are represented separately and not merged into the elected roster' },
    { family_id: jankenTopic, aliases: [jankenTopic], decision: 'one existing H815 tournament family shared by the Top7 and ranks 8–14 roster bands; do not split tournament result, unit selection and coupling list into separate owner topics' },
    { family_id: 'akb_2016_45th_single_election_final_results', aliases: ['akb_2016_45th_single_election_final_results', 'akb_2016_45th_sousenkyo_final_rank', 'minegishi_2016_45th_single_sousenkyo_result'], decision: 'H766 results and the H778 rank-16 identity crosswalk are reconciled against the H784 central-only final-result topic; 小嶋陽菜 and 峯岸みなみ are not double-credited for the same final-result family' },
  ],
  roster_reconciliation: {
    yume_kouhaku_final_selection: {
      event_id: redEventId,
      source_48_names: 48,
      source_group_counts: { AKB48: 17, SKE48: 6, NMB48: 11, HKT48: 11, NGT48: 3 },
      exact_or_profile_resolved_current_year_canonical_joins: redCrosswalk.filter((row) => row.member_year_id && row.identity_status !== 'provisional_candidate_identity_withheld').length,
      same_family_credits_already_present: redCrosswalk.filter((row) => row.join_reason === 'existing owner credit reused; no duplicate assignment').length,
      new_owner_credits: credits.filter((row) => row.topic_id === redTopic).length,
      names_without_current_2016_member_year: withheld.red_no_current_year.map((row) => row.source_name_ja),
      provisional_candidate_identity_withheld: withheld.red_candidate_or_ambiguous,
      alias_resolution: { source_name_ja: '木崎ゆりあ', canonical_name_ja: '木﨑ゆりあ', source_ids: [redSourceId, aliasSourceId], claim_id: aliasClaimId, new_person_id_created: false },
      reported_age_restriction_and_substitutions: {
        selected_but_not_singing_akb48_song_due_to_age: ['田中美久', '矢吹奈子'],
        reported_singing_substitutions: ['北川綾巴', '惣田紗莉渚'],
      },
      identity_crosswalk: redCrosswalk,
    },
    janken_top7_and_ranks8_to14: {
      event_id: jankenEventId,
      reported_names: 14,
      exact_current_2016_canonical_joins: jankenCrosswalk.filter((row) => row.member_year_id && row.identity_status === 'exact_existing_canonical_identity').length,
      new_owner_credits: credits.filter((row) => row.topic_id === jankenTopic).length,
      names_without_current_2016_member_year: withheld.janken_no_current_year.map((row) => row.source_name_ja),
      exact_ranks_withheld_for_8_to14_band: true,
      roster_crosswalk: jankenCrosswalk,
    },
    placement_counts: { red_selection_positions: 48, janken_reported_positions: 14, shared_name_positions_across_lists: 1, combined_roster_positions: 62, unique_source_names_across_lists: new Set([...redCrosswalk.map((row) => row.source_name_ja), ...jankenCrosswalk.map((row) => row.source_name_ja)]).size },
  },
  before_rollup: before,
  owner_credits: credits,
  crossed_floor_member_year_ids: crossedFloor,
  after_rollup: after,
  topic_budget_effect: {
    owner_links_added: credits.length,
    minimum_gap_reduction: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred_gap_reduction: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
    rows_crossing_floor: crossedFloor.length,
    event_families_used: [redTopic, jankenTopic],
    full_missing_member_years: null,
    full_unique_topic_demand: null,
  },
  data_changes: { sources_added: 2, claims_added: 2, existing_source_reopened: 1, events_enriched: 2, member_events_added: 0, identities_added: 0, canonical_member_year_rows_added: 0, legacy_h766_owner_links_reconciled: h766CreditKeys.size, owner_topic_links_added: credits.length, history_rows_added: h858Index < 0 ? 1 : 0, playable_routes_added: 0, runtime_acceptance_added: 0 },
  withheld,
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

// Reconciliation output is deterministic and idempotent; no raw coverage rows or runtime data are rewritten.
write(`${milestones}/sources.json`, sources);
write(`${milestones}/claims.json`, claims);
write(`${milestones}/events.json`, events);
write('config/qa/history-interaction-matrix.json', history);
write(`${chronology}/member-year-owner-topic-crosswalk-h858.json`, artifact);

console.log(JSON.stringify({ id: 'H858', before, after, owner_links: credits.length, red_links: credits.filter((row) => row.topic_id === redTopic).length, janken_links: credits.filter((row) => row.topic_id === jankenTopic).length, crossed_floor: crossedFloor, red_no_year: withheld.red_no_current_year.length, janken_no_year: withheld.janken_no_current_year.length, history_rows: history.counts.rows, history_checks: history.counts.checks }, null, 2));

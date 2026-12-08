import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v44';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v44';
export * from './akb-members-v44';

const MOMENT = 'akb-2014-35th-first-performance';
const SOURCE_IDS = ['AKB15-S2377'];
const PLAYABLE_NEWS_WINDOW_END = '2014-04-29'; // 95-day game window, not a historical membership end date.
const GROUP_LABEL = '「前しか向かねえ」35th單曲選拔';
const EVENT_MEMBERS = [
  { id: 'akb-person:1cf17106cc30', nameJa: '大島優子', identityStatus: 'resolved' },
  { id: 'akb-person:b74d55ad9b06', nameJa: '高橋みなみ', identityStatus: 'resolved' },
  { id: 'akb-person:dcd620ed3005', nameJa: '横山由依', identityStatus: 'resolved' },
  { id: 'akb-candidate:g3-watanabe-mayu', nameJa: '渡辺麻友', identityStatus: 'candidate' },
  { id: 'akb-person:46cd10bce615', nameJa: '川栄李奈', identityStatus: 'resolved' },
  { id: 'akb-person:d6bade0931c7', nameJa: '松井珠理奈', identityStatus: 'resolved' },
  { id: 'akb-person:d05fc2cc24fd', nameJa: '柏木由紀', identityStatus: 'resolved' },
  { id: 'akb-person:d49b6f930135', nameJa: '小嶋陽菜', identityStatus: 'resolved' },
  { id: 'akb-person:952eeb36702b', nameJa: '島崎遥香', identityStatus: 'resolved' },
  { id: 'akb-person:f3a8399edf6e', nameJa: '渡辺美優紀', identityStatus: 'resolved' },
  { id: 'akb-person:268d09987699', nameJa: '峯岸みなみ', identityStatus: 'resolved' },
  { id: 'akb-person:5c451e54a54d', nameJa: '山本彩', identityStatus: 'resolved' },
  { id: 'akb-candidate:s2377-matsui-rena', nameJa: '松井玲奈', identityStatus: 'candidate' },
  { id: 'akb-person:5c726a530349', nameJa: '指原莉乃', identityStatus: 'resolved' },
  { id: 'akb-candidate:s2377-suda-akari', nameJa: '須田亜香里', identityStatus: 'candidate' },
  { id: 'akb-person:bb28a665f56a', nameJa: '小嶋真子', identityStatus: 'resolved' },
] as const;

const byId = new Map<string, BaseMember>(BASE_MEMBERS.map(member => [
  member.id,
  { ...member, sourceIds: [...member.sourceIds], eventScopes: [...(member.eventScopes ?? []).map(scope => ({ ...scope, sourceIds: [...scope.sourceIds] }))] },
]));

const scopeFor = (identityStatus: 'resolved' | 'candidate'): EventScope => ({
  momentId: MOMENT,
  groupLabel: GROUP_LABEL,
  evidenceFrom: '2014-01-24',
  sourceIds: SOURCE_IDS,
  selectableThrough: PLAYABLE_NEWS_WINDOW_END,
  identityStatus,
});

for (const person of EVENT_MEMBERS) {
  let member = byId.get(person.id);
  if (!member && person.identityStatus === 'candidate' && (person.nameJa === '松井玲奈' || person.nameJa === '須田亜香里')) {
    // Source-scoped identity placeholders only. Deliberately no generation or continuous membership interval.
    member = {
      id: person.id,
      nameJa: person.nameJa,
      identityEvidenceFrom: '2014-01-24',
      sourceIds: [...SOURCE_IDS],
      verification: 'official_public_publication',
      eventScopes: [],
    };
  }
  if (!member || member.nameJa !== person.nameJa) throw new Error(`H833 source-roster identity mismatch: ${person.nameJa}`);
  const scope = scopeFor(person.identityStatus);
  const scopes = member.eventScopes ?? [];
  const priorScope = scopes.find(existing => existing.momentId === MOMENT);
  if (priorScope && priorScope.evidenceFrom !== scope.evidenceFrom) throw new Error(`H833 event scope date mismatch: ${person.id}`);
  byId.set(person.id, {
    ...member,
    sourceIds: [...new Set([...member.sourceIds, ...SOURCE_IDS])],
    eventScopes: priorScope ? scopes.map(existing => existing.momentId === MOMENT ? scope : existing) : [...scopes, scope],
  });
}

if (EVENT_MEMBERS.length !== 16 || new Set(EVENT_MEMBERS.map(person => person.id)).size !== 16) throw new Error('H833 expected 16 unique source-named selection identities');
if (EVENT_MEMBERS.filter(person => person.identityStatus === 'resolved').length !== 13 || EVENT_MEMBERS.filter(person => person.identityStatus === 'candidate').length !== 3) throw new Error('H833 identity-status counts must remain 13 resolved / 3 candidate');

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [MOMENT]: {
    groupLabels: [GROUP_LABEL],
    groupSize: 16,
    selectableThrough: PLAYABLE_NEWS_WINDOW_END,
    listTitle: '「前しか向かねえ」選拔16名名單',
    noticeText: '同期報道列出本作16名選拔成員，包含姊妹團成員；這只代表本次歌曲選拔，不是全體在籍名冊或全年活動紀錄。13人沿用已對應的中央身份，渡辺麻友、松井玲奈、須田亜香里仍顯示為來源姓名候選，之後可再對照，不表示人名或參與情況不明。可以自選、延期或略過。',
  },
};
export const AKB_MEMBERS: readonly BaseMember[] = [...byId.values()];
export const akbMember = (id: string) => AKB_MEMBERS.find(member => member.id === id);
export const eventScopeFor = (member: BaseMember, momentId: string) => member.eventScopes?.find(scope => scope.momentId === momentId);
export const eventRosterFor = (momentId: string) => AKB_MEMBERS.filter(member => !!eventScopeFor(member, momentId)).sort((a, b) => {
  const config = EVENT_ROSTER_CONFIGS[momentId], left = eventScopeFor(a, momentId)!, right = eventScopeFor(b, momentId)!;
  return (config?.groupLabels.indexOf(left.groupLabel) ?? 0) - (config?.groupLabels.indexOf(right.groupLabel) ?? 0) || a.nameJa.localeCompare(b.nameJa, 'ja');
});
export const eventRosterConfigFor = (momentId: string) => EVENT_ROSTER_CONFIGS[momentId];

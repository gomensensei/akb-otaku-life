import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v51';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v51';
export * from './akb-members-v51';
import { ELECTION_RADIO_MEMBER_FOCUS } from './akb-moments-v98';

const SOURCE_BY_MEMBER = [
  { id: 'akb-person:dcd620ed3005', nameJa: '横山由依', generation: 9, evidenceFrom: '2019-03-31' },
  { id: 'akb-person:3f9643b6390a', nameJa: '岡田奈々', generation: 14, evidenceFrom: '2019-03-31' },
  { id: 'akb-person:9ae91ffcbfd6', nameJa: '向井地美音', generation: 15, evidenceFrom: '2019-03-31' },
  { id: 'akb-person:09f8f238d570', nameJa: '福岡聖菜', generation: 15, evidenceFrom: '2019-03-31' },
] as const;

const GROUP_LABEL = '2019年總選不舉行消息的電台回顧';
const SELECTABLE_THROUGH = '2019-12-31'; // In-game reminder window, not a membership interval.
const byId = new Map<string, BaseMember>(BASE_MEMBERS.map(member => [
  member.id,
  { ...member, sourceIds: [...member.sourceIds], eventScopes: [...(member.eventScopes ?? []).map(scope => ({ ...scope, sourceIds: [...scope.sourceIds] }))] },
]));

for (const person of SOURCE_BY_MEMBER) {
  const member = byId.get(person.id);
  if (!member) throw new Error('H856 must reuse an existing member identity: ' + person.nameJa);
  if (member.nameJa !== person.nameJa || (member.generation !== undefined && member.generation !== person.generation)) throw new Error('H856 source-roster identity mismatch: ' + person.nameJa);
  if (member.identityStatus && member.identityStatus !== 'resolved') throw new Error('H856 roster identity must already be resolved: ' + person.id);
  if (member.eventScopes?.some(scope => scope.momentId === ELECTION_RADIO_MEMBER_FOCUS)) throw new Error('Duplicate H856 event scope: ' + person.id);
  const scope: EventScope = {
    momentId: ELECTION_RADIO_MEMBER_FOCUS,
    groupLabel: GROUP_LABEL,
    subgroupLabel: '同期報道に生出演者として記載',
    evidenceFrom: person.evidenceFrom,
    sourceIds: ['AKB15-S2379'],
    selectableThrough: SELECTABLE_THROUGH,
    identityStatus: 'resolved',
  };
  byId.set(person.id, {
    ...member,
    sourceIds: [...new Set([...member.sourceIds, 'AKB15-S2379'])],
    eventScopes: [...(member.eventScopes ?? []), scope],
  });
}

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [ELECTION_RADIO_MEMBER_FOCUS]: {
    groupLabels: [GROUP_LABEL],
    groupSize: 4,
    selectableThrough: SELECTABLE_THROUGH,
    listTitle: '電台回顧報道具名的四位生出演者',
    noticeText: '這是ニッポン放送回顧報道明確點名的四位生出演者，不是當晚全體在籍成員名冊。報道描述共同出席及談話主題，不支持替任何一人補寫個別反應、私人對話或玩家曾收聽。可自選、延後或免費略過；12月31日是遊戲提示期限，不是成員在籍日期。',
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

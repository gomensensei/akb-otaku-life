import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v50';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v50';
export * from './akb-members-v50';
import { REQUEST_HOUR_MEMBER_FOCUS } from './akb-moments-v97';

const SOURCE_BY_MEMBER = [
  { id: 'akb-person:d503ffec3a49', nameJa: '服部有菜', role: '冠軍舞台報道點名', evidenceFrom: '2019-01-19', sourceIds: ['AKB15-S1827'] },
  { id: 'akb-person:b443df9c1990', nameJa: '佐藤栞', role: '冠軍舞台報道點名', evidenceFrom: '2019-01-19', sourceIds: ['AKB15-S1827'] },
  { id: 'akb-person:2655393a3dd0', nameJa: '吉田華恋', role: '冠軍舞台報道記錄的公開反應', evidenceFrom: '2019-01-19', sourceIds: ['AKB15-S1827'] },
  { id: 'akb-person:573af5827ae6', nameJa: '中野郁海', role: '「47の素敵な街へ」Center', evidenceFrom: '2019-01-19', sourceIds: ['AKB15-S1826', 'AKB15-S1827'] },
  { id: 'akb-person:0e3a383ff464', nameJa: '小栗有以', role: '冠軍舞台後的公開致意', evidenceFrom: '2019-01-19', sourceIds: ['AKB15-S1826', 'AKB15-S1827'] },
  { id: 'akb-person:dcd620ed3005', nameJa: '横山由依', role: '總監督的公開回應', evidenceFrom: '2019-01-19', sourceIds: ['AKB15-S1826', 'AKB15-S1827'] },
  { id: 'akb-person:d6bade0931c7', nameJa: '松井珠理奈', role: '「センチメンタルトレイン」Center', evidenceFrom: '2019-01-19', sourceIds: ['AKB15-S1826', 'AKB15-S1830'] },
  { id: 'akb-person:6d9d28a38d87', nameJa: '大森美優', role: '「ロマンスかくれんぼ」演唱', evidenceFrom: '2019-01-20', sourceIds: ['AKB15-S1830'] },
] as const;

const SELECTABLE_THROUGH = '2019-12-31'; // In-game reminder window, not a membership interval.
const GROUP_LABEL = '2019 Request Hour同期報道具名舞台角色';
const byId = new Map<string, BaseMember>(BASE_MEMBERS.map(member => [
  member.id,
  { ...member, sourceIds: [...member.sourceIds], eventScopes: [...(member.eventScopes ?? []).map(scope => ({ ...scope, sourceIds: [...scope.sourceIds] }))] },
]));

for (const person of SOURCE_BY_MEMBER) {
  const member = byId.get(person.id);
  if (!member) throw new Error('H854 must reuse an existing member identity: ' + person.nameJa);
  if (member.nameJa !== person.nameJa) throw new Error('H854 source-roster identity mismatch: ' + person.nameJa);
  if (member.identityStatus && member.identityStatus !== 'resolved') throw new Error('H854 roster identity must already be resolved: ' + person.nameJa);
  if (member.eventScopes?.some(scope => scope.momentId === REQUEST_HOUR_MEMBER_FOCUS)) throw new Error('Duplicate H854 event scope: ' + person.id);
  const scope: EventScope = {
    momentId: REQUEST_HOUR_MEMBER_FOCUS,
    groupLabel: GROUP_LABEL,
    subgroupLabel: person.role,
    evidenceFrom: person.evidenceFrom,
    sourceIds: [...person.sourceIds],
    selectableThrough: SELECTABLE_THROUGH,
    identityStatus: 'resolved',
  };
  byId.set(person.id, {
    ...member,
    sourceIds: [...new Set([...member.sourceIds, ...person.sourceIds])],
    eventScopes: [...(member.eventScopes ?? []), scope],
  });
}

if (SOURCE_BY_MEMBER.length !== 8 || new Set(SOURCE_BY_MEMBER.map(person => person.id)).size !== 8) throw new Error('H854 expected eight unique source-named roles, not a complete as-run cast');

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [REQUEST_HOUR_MEMBER_FOCUS]: {
    groupLabels: [GROUP_LABEL],
    groupSize: 8,
    selectableThrough: SELECTABLE_THROUGH,
    listTitle: 'Request Hour同期報道具名舞台角色',
    noticeText: '這是三篇同期來源具名的八位舞台角色子集，不是四場完整出演名冊，也不代表玩家投票、到場或看過直播。可以按公開角色自選一位、先延期，或免費略過。延期提示只開至2019年12月31日；這是遊戲提示期限，不是成員在籍日期。',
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

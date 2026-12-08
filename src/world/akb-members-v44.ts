import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v43';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v43';
export * from './akb-members-v43';

const MOMENT = 'akb-2014-35th-first-performance';
const SOURCE_IDS = ['AKB15-S2377'];
const PLAYABLE_NEWS_WINDOW_END = '2014-04-29'; // 95-day game news window from the dated reveal; not a historical membership end date.
const FOCUS_MEMBERS = [
  { id: 'akb-person:1cf17106cc30', nameJa: '大島優子' },
  { id: 'akb-person:bb28a665f56a', nameJa: '小嶋真子' },
] as const;

const byId = new Map<string, BaseMember>(BASE_MEMBERS.map(member => [
  member.id,
  { ...member, sourceIds: [...member.sourceIds], eventScopes: [...(member.eventScopes ?? []).map(scope => ({ ...scope, sourceIds: [...scope.sourceIds] }))] },
]));

for (const focus of FOCUS_MEMBERS) {
  const member = byId.get(focus.id);
  if (!member || member.nameJa !== focus.nameJa) throw new Error(`H832 missing canonical event-focus identity: ${focus.nameJa}`);
  if (member.eventScopes?.some(scope => scope.momentId === MOMENT)) throw new Error(`Duplicate H832 event scope: ${focus.id}`);
  const scope: EventScope = {
    momentId: MOMENT,
    groupLabel: 'AKB48 35th single selection',
    evidenceFrom: '2014-01-24',
    sourceIds: SOURCE_IDS,
    selectableThrough: PLAYABLE_NEWS_WINDOW_END,
    identityStatus: 'resolved',
  };
  byId.set(focus.id, {
    ...member,
    sourceIds: [...new Set([...member.sourceIds, ...SOURCE_IDS])],
    eventScopes: [...(member.eventScopes ?? []), scope],
  });
}

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [MOMENT]: {
    groupLabels: ['AKB48 35th single selection'],
    groupSize: FOCUS_MEMBERS.length,
    selectableThrough: PLAYABLE_NEWS_WINDOW_END,
    listTitle: '本作已核對事件身份的成員焦點',
    noticeText: '同期報道列出16人選拔；目前此卡只把大島優子與小嶋真子接到可選事件範圍。可自選、延後或略過；這不是完整16人名單、全體在籍名冊或到場紀錄。',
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

import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v49';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v49';
export * from './akb-members-v49';
import { THEATER13_PROMOTION_GROUP, THEATER13_PROMOTIONS } from './akb-moments-v94';

const SOURCE_IDS = ['AKB15-S1811'];
const EVIDENCE_FROM = '2018-12-08';
const SELECTABLE_THROUGH = '2019-12-31'; // Game reminder window, not a membership interval.
const EVENT_MEMBERS = [
  { id: 'akb-person:e2becdd9c7e5', nameJa: '山根涼羽', identityStatus: 'resolved' },
  { id: 'akb-person:eb6554c68c91', nameJa: '長友彩海', identityStatus: 'resolved' },
  { id: 'akb-person:dbb11db593bd', nameJa: '矢作萌夏', identityStatus: 'resolved' },
  { id: 'akb-candidate:draft3-omori-maho', nameJa: '大盛真歩', identityStatus: 'candidate' },
  { id: 'akb-person:6151193c1520', nameJa: '多田京加', identityStatus: 'resolved' },
] as const;

const byId = new Map<string, BaseMember>(BASE_MEMBERS.map(member => [
  member.id,
  { ...member, sourceIds: [...member.sourceIds], eventScopes: [...(member.eventScopes ?? []).map(scope => ({ ...scope, sourceIds: [...scope.sourceIds] }))] },
]));
const scopeForEvent = (identityStatus: 'resolved' | 'candidate'): EventScope => ({
  momentId: THEATER13_PROMOTIONS,
  groupLabel: THEATER13_PROMOTION_GROUP,
  evidenceFrom: EVIDENCE_FROM,
  sourceIds: SOURCE_IDS,
  selectableThrough: SELECTABLE_THROUGH,
  identityStatus,
});

for (const person of EVENT_MEMBERS) {
  const member = byId.get(person.id);
  if (!member) throw new Error('H851 must reuse an existing canonical/candidate identity: ' + person.id);
  if (member.nameJa !== person.nameJa) throw new Error('H851 source-roster identity mismatch: ' + person.nameJa);
  if (member.identityStatus && member.identityStatus !== person.identityStatus) throw new Error('H851 identity status mismatch: ' + person.nameJa);
  if (member.eventScopes?.some(scope => scope.momentId === THEATER13_PROMOTIONS)) throw new Error('Duplicate H851 event scope: ' + person.id);
  byId.set(person.id, {
    ...member,
    sourceIds: [...new Set([...member.sourceIds, ...SOURCE_IDS])],
    eventScopes: [...(member.eventScopes ?? []), scopeForEvent(person.identityStatus)],
  });
}
if (EVENT_MEMBERS.length !== 5 || new Set(EVENT_MEMBERS.map(person => person.id)).size !== 5) throw new Error('H851 expected five unique promotion recipients');
if (EVENT_MEMBERS.filter(person => person.identityStatus === 'candidate').length !== 1) throw new Error('H851 must preserve the existing identity candidate');

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [THEATER13_PROMOTIONS]: {
    groupLabels: [THEATER13_PROMOTION_GROUP],
    groupSize: 5,
    selectableThrough: SELECTABLE_THROUGH,
    listTitle: '劇場13周年公演公布昇格的研究生五人',
    noticeText: '名單只列ORICON同日報道中的五位昇格者，不是109人公演出演者全名單。大盛真歩沿用既有身份候選，不在本事件升格身份。可自選、延期或略過；2019年12月31日是遊戲提示期限，不是成員在籍日期。',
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

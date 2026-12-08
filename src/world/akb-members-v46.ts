import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v45';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v45';
export * from './akb-members-v45';

const MOMENT = 'akb-2016-16th-official-photo-roster';
const SOURCE_IDS = ['AKB15-S1712', 'AKB15-S1713'];
const FIRST_PUBLIC_EVIDENCE = '2016-12-08';
const SELECTABLE_THROUGH = '2017-03-10'; // Game reminder window; not a member-active or employment interval.
const GROUP_LABEL = '16期研究生（2016年公開名單）';

const EVENT_MEMBERS = [
  { id: 'akb-person:7c1becca648c', nameJa: '浅井七海', identityStatus: 'resolved' },
  { id: 'akb-candidate:16th-inagaki-kaori', nameJa: '稲垣香織', identityStatus: 'candidate' },
  { id: 'akb-person:6dc6bcca98d2', nameJa: '梅本和泉', identityStatus: 'resolved' },
  { id: 'akb-person:965614356e16', nameJa: '黒須遥香', identityStatus: 'resolved' },
  { id: 'akb-person:6a489593b5cb', nameJa: '佐藤美波', identityStatus: 'resolved' },
  { id: 'akb-person:1146292b843d', nameJa: '庄司なぎさ', identityStatus: 'resolved' },
  { id: 'akb-person:f9eae18a12b1', nameJa: '鈴木くるみ', identityStatus: 'resolved' },
  { id: 'akb-person:01c58776b4e5', nameJa: '田口愛佳', identityStatus: 'resolved' },
  { id: 'akb-person:d1980c97bf26', nameJa: '田屋美咲', identityStatus: 'resolved' },
  { id: 'akb-person:eb6554c68c91', nameJa: '長友彩海', identityStatus: 'resolved' },
  { id: 'akb-person:9b41f35b3c3b', nameJa: '野口菜々美', identityStatus: 'resolved' },
  { id: 'akb-person:20381d54ff64', nameJa: '播磨七海', identityStatus: 'resolved' },
  { id: 'akb-person:8d9a6d99d4bc', nameJa: '本間麻衣', identityStatus: 'resolved' },
  { id: 'akb-person:06b8ecf1e5f5', nameJa: '前田彩佳', identityStatus: 'resolved' },
  { id: 'akb-person:528c2d23150a', nameJa: '道枝咲', identityStatus: 'resolved' },
  { id: 'akb-person:e401a58cee9c', nameJa: '武藤小麟', identityStatus: 'resolved' },
  { id: 'akb-person:ccd8c18420db', nameJa: '安田叶', identityStatus: 'resolved' },
  { id: 'akb-person:765c39dc4362', nameJa: '山内瑞葵', identityStatus: 'resolved' },
  { id: 'akb-person:e2becdd9c7e5', nameJa: '山根涼羽', identityStatus: 'resolved' },
] as const;

const byId = new Map<string, BaseMember>(BASE_MEMBERS.map(member => [
  member.id,
  { ...member, sourceIds: [...member.sourceIds], eventScopes: [...(member.eventScopes ?? []).map(scope => ({ ...scope, sourceIds: [...scope.sourceIds] }))] },
]));

const scopeFor = (identityStatus: 'resolved' | 'candidate'): EventScope => ({
  momentId: MOMENT,
  groupLabel: GROUP_LABEL,
  evidenceFrom: FIRST_PUBLIC_EVIDENCE,
  sourceIds: SOURCE_IDS,
  selectableThrough: SELECTABLE_THROUGH,
  identityStatus,
});

for (const person of EVENT_MEMBERS) {
  let member = byId.get(person.id);
  if (!member) {
    member = {
      id: person.id,
      nameJa: person.nameJa,
      identityEvidenceFrom: FIRST_PUBLIC_EVIDENCE,
      sourceIds: [...SOURCE_IDS],
      verification: 'official_public_publication',
      eventScopes: [],
    };
  }
  if (member.nameJa !== person.nameJa) throw new Error(`H845 source-roster identity mismatch: ${person.nameJa}`);
  if (member.eventScopes?.some(scope => scope.momentId === MOMENT)) throw new Error(`Duplicate H845 event scope: ${person.id}`);
  byId.set(person.id, {
    ...member,
    sourceIds: [...new Set([...member.sourceIds, ...SOURCE_IDS])],
    eventScopes: [...(member.eventScopes ?? []), scopeFor(person.identityStatus)],
  });
}

if (EVENT_MEMBERS.length !== 19 || new Set(EVENT_MEMBERS.map(person => person.id)).size !== 19) throw new Error('H845 expected 19 unique source-named identities');
if (EVENT_MEMBERS.filter(person => person.identityStatus === 'resolved').length !== 18 || EVENT_MEMBERS.filter(person => person.identityStatus === 'candidate').length !== 1) throw new Error('H845 identity counts must remain 18 resolved / 1 candidate');

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [MOMENT]: {
    groupLabels: [GROUP_LABEL],
    groupSize: 19,
    selectableThrough: SELECTABLE_THROUGH,
    listTitle: '16期研究生19人名單',
    noticeText: '官方照片公告列出16期研究生19人。18個姓名按既有中央身份索引對應；稲垣香織保留為來源姓名候選，不併入另一個canonical identity。這是按2016年公開事件提供的名單，不推定正式加入日期、完整在籍期間或其他年份活動。可以自選、延期或略過。',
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

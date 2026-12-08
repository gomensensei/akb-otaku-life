import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v48';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v48';
export * from './akb-members-v48';

const byId = new Map<string, BaseMember>(BASE_MEMBERS.map(member => [
  member.id,
  { ...member, sourceIds: [...member.sourceIds], eventScopes: [...(member.eventScopes ?? []).map(scope => ({ ...scope, sourceIds: [...scope.sourceIds] }))] },
]));

const H850_MOMENT = 'akb-kashiwagi-idol-shugyo-first-day-as-run-2018-05-04';
const H850_SOURCE_IDS = ['AKB15-S1803', 'AKB15-S1802'];
const H850_FIRST_PUBLIC_EVIDENCE = '2018-05-04';
const H850_SELECTABLE_THROUGH = '2018-12-31'; // Game reminder window; not a membership interval.
const H850_GROUP_LABEL = '「アイドル修業中♡」初日 as-run出演者';
const H850_EVENT_MEMBERS = [
  { id: 'akb-candidate:16th-inagaki-kaori', nameJa: '稲垣香織', identityStatus: 'candidate' },
  { id: 'akb-person:460de4943423', nameJa: '大竹ひとみ', identityStatus: 'resolved' },
  { id: 'akb-person:56812f1fb4f4', nameJa: '勝又彩央里', identityStatus: 'resolved' },
  { id: 'akb-person:965614356e16', nameJa: '黒須遥香', identityStatus: 'resolved' },
  { id: 'akb-person:56cae2d3441f', nameJa: '小林蘭', identityStatus: 'resolved' },
  { id: 'akb-person:6f1dc6ea2edf', nameJa: '佐藤詩識', identityStatus: 'resolved' },
  { id: 'akb-person:1146292b843d', nameJa: '庄司なぎさ', identityStatus: 'resolved' },
  { id: 'akb-person:f9eae18a12b1', nameJa: '鈴木くるみ', identityStatus: 'resolved' },
  { id: 'akb-person:01c58776b4e5', nameJa: '田口愛佳', identityStatus: 'resolved' },
  { id: 'akb-person:6151193c1520', nameJa: '多田京加', identityStatus: 'resolved' },
  { id: 'akb-person:d1980c97bf26', nameJa: '田屋美咲', identityStatus: 'resolved' },
  { id: 'akb-person:cba459b213ea', nameJa: '本田そら', identityStatus: 'resolved' },
  { id: 'akb-person:06b8ecf1e5f5', nameJa: '前田彩佳', identityStatus: 'resolved' },
  { id: 'akb-person:528c2d23150a', nameJa: '道枝咲', identityStatus: 'resolved' },
  { id: 'akb-person:ccd8c18420db', nameJa: '安田叶', identityStatus: 'resolved' },
  { id: 'akb-person:dbb11db593bd', nameJa: '矢作萌夏', identityStatus: 'resolved' },
] as const;
const scopeForH850 = (identityStatus: 'resolved' | 'candidate'): EventScope => ({
  momentId: H850_MOMENT, groupLabel: H850_GROUP_LABEL, evidenceFrom: H850_FIRST_PUBLIC_EVIDENCE,
  sourceIds: H850_SOURCE_IDS, selectableThrough: H850_SELECTABLE_THROUGH, identityStatus,
});

for (const person of H850_EVENT_MEMBERS) {
  let member = byId.get(person.id);
  if (!member) throw new Error('H850 must reuse an existing canonical/candidate identity: '+person.id);
  if (member.nameJa !== person.nameJa) throw new Error('H850 source-roster identity mismatch: '+person.nameJa);
  if (member.identityStatus && member.identityStatus !== person.identityStatus) throw new Error('H850 identity status mismatch: '+person.nameJa);
  if (member.eventScopes?.some(scope => scope.momentId === H850_MOMENT)) throw new Error('Duplicate H850 event scope: '+person.id);
  byId.set(person.id, { ...member, sourceIds: [...new Set([...member.sourceIds, ...H850_SOURCE_IDS])], eventScopes: [...(member.eventScopes ?? []), scopeForH850(person.identityStatus)] });
}
if (H850_EVENT_MEMBERS.length !== 16 || new Set(H850_EVENT_MEMBERS.map(person => person.id)).size !== 16) throw new Error('H850 expected 16 unique as-run performers');
if (H850_EVENT_MEMBERS.filter(person => person.identityStatus === 'resolved').length !== 15 || H850_EVENT_MEMBERS.filter(person => person.identityStatus === 'candidate').length !== 1) throw new Error('H850 identity counts must remain 15 resolved / 1 candidate');

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [H850_MOMENT]: {
    groupLabels: [H850_GROUP_LABEL], groupSize: 16, selectableThrough: H850_SELECTABLE_THROUGH,
    listTitle: '「アイドル修業中♡」初日出演者16名',
    noticeText: 'ORICON同日報道列出初日實際出演的16名成員；其中代演姓名寫作「佐藤詩織」，官方4月29日預告／更正則寫作「佐藤詩識」。此名單按官方原文顯示並保留來源異文，不把異文算成第二人。稲垣香織依現有身份索引保留為來源候選，未合併或升格身份；名單不是2018完整在籍表。可以自選、延期或略過。',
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

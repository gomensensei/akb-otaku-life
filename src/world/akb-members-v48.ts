import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v47';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v47';
export * from './akb-members-v47';

const MOMENT = 'akb-2018-center-exam-kimi-wa-boku-no-kaze-release';
const SOURCE_IDS = ['AKB15-S932', 'AKB15-S930'];
const FIRST_PUBLIC_EVIDENCE = '2018-05-30';
const SELECTABLE_THROUGH = '2018-12-31'; // Game reminder window; not a member-active or employment interval.
const GROUP_LABEL = '「君は僕の風」AKB48本隊歌唱成員';

const EVENT_MEMBERS = [
  { id: 'akb-person:9ae91ffcbfd6', nameJa: '向井地美音' },
  { id: 'akb-person:970d4c9e44b3', nameJa: '岩立沙穂' },
  { id: 'akb-person:d05fc2cc24fd', nameJa: '柏木由紀' },
  { id: 'akb-person:09f8f238d570', nameJa: '福岡聖菜' },
  { id: 'akb-person:dcd620ed3005', nameJa: '横山由依' },
  { id: 'akb-person:19e990671058', nameJa: '佐々木優佳里' },
  { id: 'akb-person:3ce58544a023', nameJa: '川本紗矢' },
  { id: 'akb-person:bf65e0a53ba3', nameJa: '小田えりな' },
  { id: 'akb-person:f8804114dac9', nameJa: '入山杏奈' },
] as const;

const byId = new Map<string, BaseMember>(BASE_MEMBERS.map(member => [
  member.id,
  { ...member, sourceIds: [...member.sourceIds], eventScopes: [...(member.eventScopes ?? []).map(scope => ({ ...scope, sourceIds: [...scope.sourceIds] }))] },
]));

const scopeFor = (): EventScope => ({
  momentId: MOMENT,
  groupLabel: GROUP_LABEL,
  evidenceFrom: FIRST_PUBLIC_EVIDENCE,
  sourceIds: SOURCE_IDS,
  selectableThrough: SELECTABLE_THROUGH,
  identityStatus: 'resolved',
});

for (const person of EVENT_MEMBERS) {
  let member = byId.get(person.id);
  if (!member) member = { id: person.id, nameJa: person.nameJa, identityEvidenceFrom: FIRST_PUBLIC_EVIDENCE, sourceIds: [...SOURCE_IDS], verification: 'official_public_publication', eventScopes: [] };
  if (member.nameJa !== person.nameJa) throw new Error(`H847 source-roster identity mismatch: ${person.nameJa}`);
  if (member.eventScopes?.some(scope => scope.momentId === MOMENT)) throw new Error(`Duplicate H847 event scope: ${person.id}`);
  byId.set(person.id, { ...member, sourceIds: [...new Set([...member.sourceIds, ...SOURCE_IDS])], eventScopes: [...(member.eventScopes ?? []), scopeFor()] });
}

if (EVENT_MEMBERS.length !== 9 || new Set(EVENT_MEMBERS.map(person => person.id)).size !== 9) throw new Error('H847 expected nine unique AKB48 members among the source-named 16-person song selection');

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [MOMENT]: {
    groupLabels: [GROUP_LABEL],
    groupSize: 9,
    selectableThrough: SELECTABLE_THROUGH,
    listTitle: '「君は僕の風」AKB48本隊九名名單',
    noticeText: '官方歌曲完整名單共16人，橫跨AKB48及姊妹團。本選擇畫面只列當時在AKB48本隊、且已有canonical身份的九名成員，不代表16人全是本隊成員，也不是2018年完整在籍名冊。可以自選、延期或略過。',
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

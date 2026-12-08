import { AKB_MEMBERS as BASE_MEMBERS, EVENT_ROSTER_CONFIGS as BASE_EVENT_ROSTER_CONFIGS } from './akb-members-v46';
import type { AkbMemberRecord as BaseMember, EventRosterConfig, EventScope } from './akb-members-v46';
export * from './akb-members-v46';

const MOMENT = 'akb-2017-team8-third-anniversary-theater-report';
const SOURCE_IDS = ['AKB15-S843'];
const FIRST_PUBLIC_EVIDENCE = '2017-05-02';
const SELECTABLE_THROUGH = '2017-12-31'; // Game reminder window; not a member-active or employment interval.
const GROUP_LABEL = 'Team 8三周年劇場初出演';

const EVENT_MEMBERS = [
  { id: 'akb-person:35ec191ce10d', nameJa: '野田陽菜乃' },
  { id: 'akb-person:fd11e17a48d7', nameJa: '平野ひかる' },
  { id: 'akb-person:0cc2a1d4a839', nameJa: '髙橋彩香' },
  { id: 'akb-person:3c3793507d25', nameJa: '寺田美咲' },
  { id: 'akb-person:e3dc0d510e28', nameJa: '山田杏華' },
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
  if (member.nameJa !== person.nameJa) throw new Error(`H846 source-roster identity mismatch: ${person.nameJa}`);
  if (member.eventScopes?.some(scope => scope.momentId === MOMENT)) throw new Error(`Duplicate H846 event scope: ${person.id}`);
  byId.set(person.id, { ...member, sourceIds: [...new Set([...member.sourceIds, ...SOURCE_IDS])], eventScopes: [...(member.eventScopes ?? []), scopeFor()] });
}

if (EVENT_MEMBERS.length !== 5 || new Set(EVENT_MEMBERS.map(person => person.id)).size !== 5) throw new Error('H846 expected five unique source-named theater debut members');

export const EVENT_ROSTER_CONFIGS: Readonly<Record<string, EventRosterConfig>> = {
  ...BASE_EVENT_ROSTER_CONFIGS,
  [MOMENT]: {
    groupLabels: [GROUP_LABEL],
    groupSize: 5,
    selectableThrough: SELECTABLE_THROUGH,
    listTitle: 'Team 8三周年劇場初出演五人名單',
    noticeText: 'AKB48 Team 8官方回顧具名列出五位首次登上AKB48劇場舞台的成員，並記錄共同演出「7時12分の初恋」。這是事件限定名單，不代表當時全體在籍名冊，也不推定正式加入日期或連續在籍期間。可以自選、延期或略過。',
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

// H664 adds an event-scoped public-work identity link; it does not set a membership interval.
import {AKB_MEMBERS as BASE_MEMBERS} from './akb-members-v22';
import type {EventScope} from './akb-members-v22';
export * from './akb-members-v22';

const MOMENT_ID='akb-2010-shinoda-mariko-photobook-release';
const SOURCE_ID='AKB15-S2312';
const SELECTABLE_THROUGH='2010-10-05'; // 95-day in-game focus window; not a historical sale or eligibility deadline.
const MEMBER_ID='akb-person:fa184c895afe';
const scope:EventScope={momentId:MOMENT_ID,groupLabel:'篠田麻里子個人写真集《麻里子》',evidenceFrom:'2010-07-02',sourceIds:[SOURCE_ID],selectableThrough:SELECTABLE_THROUGH,identityStatus:'resolved'};

export const AKB_MEMBERS=BASE_MEMBERS.map(member=>member.id===MEMBER_ID
  ?{...member,sourceIds:[...new Set([...member.sourceIds,SOURCE_ID])],eventScopes:[...(member.eventScopes??[]),scope]}
  :member);

export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
export const eventScopeFor=(member:typeof AKB_MEMBERS[number],momentId:string)=>member.eventScopes?.find(item=>item.momentId===momentId);

import {draw} from './random';
import {JOBS,type Career} from './jobs-v08';

export const WORKPLACE_RULES={reviewMonths:6,policyMonths:12,lateHours:6,earlyBusyLeave:2} as const;
export type Workplace={
  job:Career;startedAt:string;reviewedAt:string;
  schedule:'fixed'|'rotating'|'flexible'|'seasonal';
  notice:'early'|'short';negotiation:'open'|'limited';
  advance:boolean;next:'advance'|'original'|null;
  lastRequest:'none'|'accepted'|'declined'|'withdrawn';
};
// Independent offer stream: previews and accepting the same offer yield identical conditions.
// All weights are fictional design assumptions, not labour-market statistics or legal rights.
export function workplaceOffer(seed:string,date:string,id:Career):Workplace {
  const rng={seed:`${seed}:workplace:${date}:${id}`,counters:{}};
  const base=JOBS[id].schedule,r=draw(rng,'schedule');
  const schedule=base==='seasonal'?base:base==='flexible'?(r<0.65?'flexible':'fixed'):
    base==='rotating'?(r<0.65?'rotating':'fixed'):(r<0.75?'fixed':'rotating');
  return {job:id,startedAt:date,reviewedAt:date,schedule,
    notice:draw(rng,'notice')<0.5?'early':'short',negotiation:draw(rng,'negotiation')<0.5?'open':'limited',
    advance:false,next:null,lastRequest:'none'};
}
export function reviewWorkplace(w:Workplace,seed:string,date:string):boolean {
  // Policy can change while retaining a job; an accepted agreement is not silently revoked.
  const previous=w.negotiation;
  w.negotiation=draw({seed:`${seed}:workplace-policy:${w.job}:${w.startedAt}:${date}`,counters:{}},'capacity')<0.5?'open':'limited';
  w.reviewedAt=date;return previous!==w.negotiation;
}
export const SCHEDULE_LABEL={fixed:'固定班',rotating:'輪班',flexible:'彈性工作時段',seasonal:'季節性工作'} as const;
export function workplaceLabel(w:Workplace):string {
  return `${SCHEDULE_LABEL[w.schedule]} · ${w.advance||w.notice==='early'?'預早確認班表':'較短通知排班'} · ${w.negotiation==='open'?'目前可協商排班':'目前較難調整排班'}`;
}

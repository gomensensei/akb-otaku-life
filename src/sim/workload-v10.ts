import {draw,type RandomState} from './random';
import {JOBS,type Career} from './jobs-v10';

// Original game assumptions: not measured overtime, occupational risk, pay or legal rights.
export const WORKLOAD_RULES={chance:0.08,months:2,cooldownMonths:6,minimumTenureMonths:3,hours:18,sharedHours:4,energy:4,sharedEnergy:1,supportChance:0.5} as const;
export type WorkPeak={job:Career;from:string;until:string;kind:'delivery'|'deadline';support:'available'|'limited';shared:boolean;nextShared:boolean;reviewed:boolean;response:'none'|'accepted'|'declined'|'kept'|'reduced'|'stopped_learning'};
export type Workload={active:WorkPeak|null;lastEndedAt:string|null;episodes:number};
export function startWorkPeak(rng:RandomState,job:Career,date:string,until:string):WorkPeak {
  const sector=JOBS[job].sector;
  return {job,from:date,until,kind:['office','digital','creative'].includes(sector)?'deadline':'delivery',
    support:draw(rng,'workload.support')<WORKLOAD_RULES.supportChance?'available':'limited',shared:false,nextShared:false,reviewed:false,response:'none'};
}
export function workloadHours(peak:WorkPeak|null|undefined,job:Career|null):number {
  return peak&&peak.job===job?(peak.shared?WORKLOAD_RULES.sharedHours:WORKLOAD_RULES.hours):0;
}
export function workloadEnergy(peak:WorkPeak|null|undefined,job:Career|null):number {
  return peak&&peak.job===job?(peak.shared?WORKLOAD_RULES.sharedEnergy:WORKLOAD_RULES.energy):0;
}
export function workloadLabel(peak:WorkPeak):string {return peak.kind==='deadline'?'項目期限較密集':'交付與服務較繁忙';}

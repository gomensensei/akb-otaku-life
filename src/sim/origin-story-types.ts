import type { VitalChange } from './annual-stories';

export type OriginReply = {label:string; hint:string; line:string; change:VitalChange};
type Pair<T> = readonly [T,T];
export type OriginStory = {
  id:string; title:string; setup:string; choices:Pair<OriginReply>;
  bridge:Pair<string>;
  later:Pair<{scene:string; choices:Pair<OriginReply>}>;
  closing:Pair<Pair<string>>;
  reunion:Pair<Pair<string>>;
};

export type OriginThread = 'family'|'access'|'era';
export type OriginIndex = 0|1;
export type OriginProgress = {
  id:string; first:OriginIndex; firstDate:string;
  bridged?:string; second?:OriginIndex; secondDate?:string; closed?:string; reunion?:string; fanPage?:string;
};
export type OriginHistory = Partial<Record<OriginThread,OriginProgress>>;

import type {State} from './engine';
import type {VitalChange} from './annual-stories';

export type FanPathText=string|((s:State)=>string);
export type FanPathChoice={label:string;line:FanPathText;effect:VitalChange;after:FanPathText;blocked?:(s:State)=>string|undefined};
export type FanPath={
  id:string;title:string;eligible:(s:State,age:number)=>boolean;setup:(s:State)=>string;
  join:string;enter:FanPathText;wait:FanPathText;later:FanPathText;choices:readonly [FanPathChoice,FanPathChoice];
  exit:FanPathText;returnLine:FanPathText;years:number;delay?:number;
  followEligible?:(s:State)=>boolean;onJoin?:(s:State)=>void;onChoice?:(s:State,index:0|1)=>void;
  onAfter?:(s:State,index:0|1)=>void;waiting?:FanPathText;
  rejoinBlocked?:(s:State)=>string|undefined;onExit?:(s:State)=>void;onReturn?:(s:State)=>void;
};
export type FanPathRecord={
  phase:'deferred'|'active'|'paused'|'decided'|'closed'|'declined';
  date:string;witness?:string;homeAtEntry?:string;homeKey?:string;entered?:string;choice?:0|1;memory:string;
};
export type FanPathHistory={last:string;records:Record<string,FanPathRecord>};

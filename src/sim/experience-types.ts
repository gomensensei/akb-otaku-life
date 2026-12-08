import type { State } from './engine';
import type { VitalChange } from './annual-stories';

export type Approach = 'ask' | 'show' | 'entrust' | 'adapt' | 'keep' | 'pause';
export type ExperiencePerson = { id:string; name:string };
export type ExperienceOption = {
  label:string; text:string; echo:string; habit:string; approach:Approach;
  change:VitalChange; hours?:number; cost?:number; pay?:number; heat?:number; bond?:number; befriend?:boolean;
};
export type ExperienceOffer = {
  id:string; title:string; text:string; transferable?:boolean; actor:ExperiencePerson; place:string; item:string;
  options:[ExperienceOption,ExperienceOption];
};
export type ExperienceDomain = 'craft'|'neighbourhood'|'exchange'|'neighbours';
export type ExperienceMemory = {
  id:string; date:string; actor:ExperiencePerson; place:string; item:string;
  label:string; habit:string; approach:Approach; text:string; echo:string; recalled?:boolean;
  domain:ExperienceDomain; carriedFrom?:string; home?:string;
};
export type ExperienceRecord = {
  memories:ExperienceMemory[];
  deferred:Record<string,string>;
  onShelf?:string[];
  last:string;
};

export function experiencePerson(s:State):ExperiencePerson {
  const friend=s.friends.filter(f=>f.available).sort((a,b)=>b.closeness-a.closeness || a.id.localeCompare(b.id))[0];
  if(friend)return {id:friend.id,name:friend.name.replace(/（虛構）/gu,'')};
  const partner=s.annual?.fanHousehold?.partner;
  return partner && !partner.apart ? {id:'partner',name:partner.name} : {id:'family',name:'家人'};
}

export const experienceHome=(s:State)=>[s.residence.country,s.residence.prefecture,s.residence.admin1,s.residence.admin2,s.residence.locality,...(s.residence.postalTown?[s.residence.postalMunicipality,s.residence.postalTown]:[])].map(x=>x??'').join('|');

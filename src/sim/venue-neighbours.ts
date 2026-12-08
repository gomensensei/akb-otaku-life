import type {State} from './engine';
import {COUNTRIES, PREFECTURES} from './geography';
import {weighted, type RandomState} from './random';
import {audienceWeights,prefectureWeights} from './regional-birth';
import {hasRegions} from './journal-editions';

// Japanese in-person audiences, by residence. The owner estimates at least 85% domestic.
// No published AKB48-wide attendee census. Use one explicit design value for every covered venue.
export const domesticVenuePercent=88;
const overseas=Object.fromEntries(Object.entries(audienceWeights).filter(([id])=>id!=='JP'));
export function drawVenueResident(rng:RandomState) {
  const domestic=weighted(rng,'venue.attendee',{domestic:domesticVenuePercent,overseas:100-domesticVenuePercent})==='domestic';
  if(!domestic){
    const country=weighted(rng,'venue.overseas',overseas);
    return {country,area:COUNTRIES[country]};
  }
  const prefecture=weighted(rng,'venue.prefecture',prefectureWeights);
  return {country:'JP',area:PREFECTURES.find(p=>p.id===prefecture)!.name};
}

const domesticConcerts=new Set([
  'dome-2012','budokan-20','akb-2012-new-team-waiting-stage-first-performances-plan',
  'akb-2016-takahashi-graduation-theater-plan','akb-2025-anniversary-regional-tour',
  'akb-2025-murayama-graduation-concert','akb-2013-five-dome-tour','akb-2024-kashiwagi-graduation-concert-plan',
  'akb-2024-17th-miyagi-tour-plan','akb-2024-kashiwagi-theater-graduation-plan','akb-2024-theater-renovation-plan'
]);
export const hasJapaneseAudience=(p:{id:string;kind:string})=>p.kind==='theater' || domesticConcerts.has(p.id);
export type VenueMemory={id:string;date:string;area:string;residence:string;playerResidence:string;line:string};
export function meetAtVenue(s:State,id:string,date:string):string {
  if(!hasRegions(s.version) || !s.annual)return '';
  const entries=s.annual.venueMemories??=[];
  if(entries.some(e=>e.id===id && e.date===date))return '';
  const fan=drawVenueResident({seed:JSON.stringify([s.config.seed,id,date]),counters:{}});
  const same=fan.country==='JP'?s.residence.prefecture===PREFECTURES.find(p=>p.name===fan.area)?.id:fan.country===s.residence.country;
  const line=same?'散場時，你跟旁邊的人說起回程，才發現兩個人都住在'+fan.area+'。你們把各自記住的那一幕再講了一遍。':
    '散場時，旁邊的人說自己住在'+fan.area+'。'+(s.residence.country==='JP'?'聽對方講完來時的路，你才說起自己今天怎樣過來。':'你也說起這次從外地過來，哪一段路最怕趕不上。');
  entries.push({id,date,area:fan.area,residence:fan.country,playerResidence:s.residence.country,line});
  return ' '+line;
}

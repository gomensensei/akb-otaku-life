import type {State} from './engine';
import {hash} from './random';
import {hasGeneration} from './journal-editions';

const japanese=[['森','青木','藤井','松岡','井上','川口','中野','岸本','岡田','村上'],['千尋','直人','美緒','春香','悠','和也','紗季','陽菜','修平','真帆','律','光']];
const chinese=[['梁','陳','余','葉','林','鄭','周','張','何','程'],['映晴','家朗','梓欣','亦文','思齊','家明','曉彤','嘉敏','子謙','卓言','樂怡','安琪']];
const global=[['米卡','安娜','諾亞','阿里','艾琳','莉亞','妮娜','亞倫','米拉','艾拉'],['里德','柯林斯','摩根','陳','林','李','米勒','羅斯','貝爾','科爾']];

const korean=[['金','朴','李','崔','鄭','尹','韓','徐'],['多恩','志勳','瑞妍','允書','敏俊','秀彬','承佑','智友']];
const french=[['露西','艾瑪','茱莉','諾埃','路易','馬克','安妮','雨果'],['莫羅','羅朗','杜邦','貝爾納','馬丁','佩雷','羅謝','勒魯']];
// Fictional names draw on the local pool; the game does not assign ethnicity.
export function fictionalName(s:State,id:string):string{
  const country=s.residence.country;
  const pool=country==='JP'?japanese:country==='KR'?korean:country==='FR'?french:['CN','HK','TW'].includes(country)?chinese:global;
  const index=hash(s.config.seed+'|'+country+'|'+id)%(pool[0].length*pool[1].length);
  const first=pool[0][Math.floor(index/pool[1].length)],last=pool[1][index%pool[1].length];
  return pool===global || pool===french?first+'・'+last:first+last;
}

export function serviceYears(s:State):number{
  if(!s.job || !s.workplace)return 0;
  const from=s.workplace.startedAt;
  return Math.max(0,Number(s.date.slice(0,4))-Number(from.slice(0,4))-Number(s.date.slice(5)<from.slice(5)));
}
const tightYear=(y:number)=>y>=1993 && y<=2004 || y>=2009 && y<=2011;
export function careerMarket(s:State):{offers:number;note?:string}{
  if(!hasGeneration(s.version) || s.residence.country!=='JP' || !tightYear(Number(s.date.slice(0,4))))return {offers:3};
  return s.last.career?{offers:2,note:'這一輪收人的單位較少；以前做過的事仍能帶去下一份工。'}:{offers:2,note:'你來問第一份工，佈告板上好幾個位置只剩圖釘。這一輪可比較的職缺較少。'};
}
export function wageFactor(s:State):number{
  if(!hasGeneration(s.version) || !s.workplace || !s.job)return 1;
  const years=serviceYears(s);
  const starting=s.annual?.entryMarket==='tight' && years<3?0.95:1;
  return starting*(years>=8?1.1:years>=3?1.05:1);
}
export function feeling(value:number):string{
  if(value<25)return '連喜歡的事也提不起勁';
  if(value<45)return '心裏有事，想有人陪一會';
  if(value<65)return '心情平穩，有餘力過今天';
  if(value<82)return '想把今天的一件好事告訴人';
  return '想起最近的日子，忍不住笑';
}

import {AKB_MOMENTS as V77} from './akb-moments-v77';
import type {AkbMoment} from './akb-moments-v12';
export * from './akb-moments-v77';
const MAEDA_ANNOUNCEMENT='akb-2012-maeda-graduation-announcement-and-election-decline';
const MAEDA_DOME_RECAP='akb-2012-tokyo-dome-opening-recap';
export const MAEDA_ELECTION_DECLINE='akb-2012-maeda-election-decline-video-report';
const correctedMarchAndDome=V77.map((moment):AkbMoment=>{
 if(moment.id===MAEDA_ANNOUNCEMENT)return {...moment,title:'さいたまスーパーアリーナ最終日：前田敦子が卒業を発表',text:'ORICON於2012年3月25日報道，前田敦子在さいたまスーパーアリーナ三日演出的最終日、全部演目結束後宣布從AKB48卒業；當時具體離隊日期尚未決定。這是公開公告，不證明你在場；總選舉不參選的公開表態另在4月4日。',sources:['AKB15-S2321']};
 if(moment.id===MAEDA_DOME_RECAP)return {...moment,text:'初日翌日的AKB48官方回顧與日刊スポーツ報道記錄，8月24日東京ドーム演出以「PARTYが始まるよ」開場，並以劇場到巨蛋的1830米回顧長路。官方回顧於8月25日刊出，這是事後閱讀入口；不代表你親自到場或每位觀眾都抱有相同感受。',sources:['AKB15-S646','AKB15-S647']};
 return moment;
});
export const MAEDA_DOME_CHRONOLOGY_MOMENTS:AkbMoment[]=[{id:MAEDA_ELECTION_DECLINE,kind:'election',available:'2012-04-04',date:'2012-04-04',publiclyKnownFrom:'2012-04-04',title:'前田敦子公開宣布不參加第4回選拔總選舉',text:'CinemaToday於4月4日報道，前田敦子透過本人Google+及AKB48官方YouTube公開表示不參加6月舉行的第4回選拔總選舉；報道並稱具體畢業日程仍在協議。3月25日的畢業公告與今天的選舉決定是兩個日期。讀到這篇報道只是一段可選的媒體接觸，不證明你當年看過官方影片或知道她的私人動機。',sources:['AKB15-S2322'],mode:'news',exposureChance:0.2,memberIds:['akb-person:6df6b6046973']}];
export const AKB_MOMENTS:AkbMoment[]=[...correctedMarchAndDome,...MAEDA_DOME_CHRONOLOGY_MOMENTS];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);

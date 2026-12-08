// H678: source-bounded Makuhari national handshake announcement and player-only preparation choices.
// v18 remains frozen for growth-0.28 saves and replays.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v18';

const MOMENT_ID='akb-2016-makuhari-national-handshake-event';
const SOURCE_ID='AKB15-S2316';

export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,
  {id:SOURCE_ID,title:'AKB48官方：2016-11-26幕張メッセ全國握手會關東地區公告',url:'https://www.akb48.co.jp/news/detailpage/8959671'},
];

const moments:AkbMoment[]=[...PREVIOUS_MOMENTS,
  {id:MOMENT_ID,kind:'report',available:'2016-11-16',date:'2016-11-26',title:'幕張メッセ：三張單曲共用的一天',text:'AKB48官方在2016年11月16日公布：11月26日預定於幕張メッセ國際展示場9–11館舉辦關東地區全國握手會，可使用《君はメロディー》《翼はいらない》《LOVE TRIP / しあわせを分けなさい》初回限定盤附帶的活動券。公告列出10:30開場、12:30舞台企劃、14:30第一輪握手、17:30入場截止、18:30第二輪，並預定於21:00結束。另預告《ネ申テレビ》會場限定企劃：市川愛美、達家真姫宝、谷口めぐ、福岡聖菜（15期生）對上岩立沙穂、大島涼花、村山彩希、茂木忍（13期生）的挑戰直播；這是預定名單，公告提醒可能變動。會場亦預定限量販售附活動券的45th初回限定盤。這是一則活動公告：計劃中的流程不等於已證實每一環節照常完成；玩家選項只記錄虛構準備，不代表你已有券、成功買到、獲批假期或實際到場。',sources:[SOURCE_ID],mode:'news',exposureChance:0.2,publiclyKnownFrom:'2016-11-16',closes:'2016-11-26'},
];

export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(x=>x.id===id);

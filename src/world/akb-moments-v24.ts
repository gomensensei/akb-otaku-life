// H683: turn the first national-tour announcement, roster uncertainty,
// schedule changes and contemporary Tokyo coverage into one dated fan arc.
// Planned FC terms and show rosters never become player application results.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v23';

const tourMoments:AkbMoment[]=[
  {
    id:'akb-2006-first-national-tour-advance-announcement',kind:'concert',available:'2006-12-31',date:'2007-03-10',publiclyKnownFrom:'2006-12（Official Blog年末文章；原頁未展示具體發文日，遊戲只在2006年末呈現）',closes:'2007-01-15',
    title:'東京、愛知、福岡、大阪：AKB48首個春季全國巡演預告',
    text:'AKB48 Official Blog在2006年年末宣布翌春首次全國巡演，列出東京厚生年金会館（3月10、11日）、愛知厚生年金会館（3月17日）、福岡国際会議場（3月18日）及NHK大阪ホール（3月31日、4月1日）六個預定日期與入場／開演時間。公告說「柱の会」先行登記截止翌年1月15日23:59，每次最多4張，可申請多場；開場／開演時間仍標示為預定。原頁只留下「翌日正午開始」而沒有可核對的確切發文日，因此本作不推算實際開放日，不代玩家提交申請或推票價、中籤率、會員資格。',
    sources:['AKB15-S639'],mode:'news',dates:['2007-03-10','2007-03-11','2007-03-17','2007-03-18','2007-03-31','2007-04-01'],
  },
  {
    id:'akb-2007-first-tour-roster-pool',kind:'report',available:'2007-01-19',date:'2007-03-10',publiclyKnownFrom:'2007-01-19',closes:'2007-04-01',
    title:'26名候選、20個預定出演名額：每站名單仍待拍攝班表',
    text:'AKB48 Official Blog於1月19日列出Team A、Team K共26名候選，表示巡演預定從中選出20人；每場由誰出演，須待拍攝工作日程確定後再公布。這是候選池與選人程序，不是26人全程出演，也不是最終20人名單。你可以繼續留意自己可能前往的城市、把原先計劃改成暫存，或只記下「每站名單未定」。',
    sources:['AKB15-S640'],mode:'news',
  },
  {
    id:'akb-2007-first-tour-aichi-fukuoka-schedule-change',kind:'report',available:'2007-02-19',date:'2007-03-17',publiclyKnownFrom:'2007-02-19',closes:'2007-04-01',
    title:'拍攝工作改動愛知、福岡的預定出演安排',
    text:'AKB48 Official Blog於2月19日更新愛知、福岡預定出演安排：大島優子與秋元才加因電影拍攝工作而改由Team B的柏木、井上出演；原公告只寫「井上」，此處不補全名。公告另稱梅田彩佳當時因腳部受傷療養，預定在福岡公演部分出演；不延伸醫療細節、原因或最後出場結果。這是活動前的工作日程更新，仍非最終出演證明。你可以重新查看自己的城市與時間安排、保留彈性或只讀公告。',
    sources:['AKB15-S641'],mode:'news',
  },
  {
    id:'akb-2007-first-tour-tokyo-opening-contemporary-report',kind:'report',available:'2007-03-12',date:'2007-03-10',publiclyKnownFrom:'2007-03-12',closes:'2007-04-01',
    title:'東京首站已開演：同期報道把劇場日常帶到四城市巡演',
    text:'livedoor於3月12日刊出的現場報道回顧已於3月10日開始的東京公演，並稱3月11日另有兩場；文章把巡演概述為四城市七場，報道東京每場約2,000名觀眾、Team A與Team K合計33人、演出29曲及終演後握手。報道亦稱3月11日午場首次公開播放預定4月18日發售的「軽蔑していた愛情」音樂錄影帶，並說由16名選拔成員演出。以上均只按該篇同期報道歸屬，不是官方容量、全巡演逐場名單或所有觀眾的共同反應。官方年末公告列的是六個預定演出日期；「日期數」與同期報道的「場數」分開保留。',
    sources:['AKB15-S642','AKB15-S639'],mode:'news',
  },
];

const tourIds=new Set(tourMoments.map(moment=>moment.id));
const moments=[...PREVIOUS_MOMENTS.filter(moment=>!tourIds.has(moment.id)),...tourMoments];
export const AKB_MOMENT_SOURCES=PREVIOUS_SOURCES;
export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

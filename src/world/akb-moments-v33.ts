// H692: add sourced media-preview and later DVD-report encounters for AKB48 ネ申テレビ.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v32';

const additions:AkbMoment[]=[
  {
    id:'akb-2008-nemousu-first-episode-preview-report',kind:'report',date:'2008-06-30',available:'2008-07-01',
    publiclyKnownFrom:'シネマトゥデイ2008年6月30日10:24 JST預告報道；遊戲按日粒度翌日呈現。',
    availabilityNote:'報道刊於2008年6月30日；因日級模擬不估讀者同日接觸時刻，7月1日才出現。文章說節目預定7月13日週日晚間25:00起播；25:00即翌日7月14日01:00。這是預告時段，不是玩家的收視證明或逐集播出紀錄。',
    title:'週日晚間25點：『AKB48 ネ申テレビ』第一回預告',
    text:'シネマトゥデイ在6月30日的節目預告報道提到，《AKB48 ネ申テレビ》計劃於7月13日起逢週日晚間25:00在CSファミリー劇場播出。文章把第一回描述為五位成員參與企劃、另有三位成員觀看監察的內容；這是新聞預告摘要，不是完整出演名單或節目逐字稿。你可以先讀報、核對家中收視途徑與夜間班表，或讓這則消息經過。',
    sources:['AKB15-S373'],mode:'news',exposureChance:0.2,
  },
  {
    id:'akb-2009-nemousu-dvd-release-12-episode-report',kind:'report',date:'2009-03-13',available:'2009-03-14',
    publiclyKnownFrom:'RBB TODAY於2009年3月13日19:58 JST刊出DVD發售報道；遊戲翌日顯示。',
    availabilityNote:'RBB TODAY於3月13日19:58 JST報道DVD當日發售；遊戲日級翌日呈現為3月14日。文章稱DVD收錄已播出的全12話，但沒有確證7月13日預定時段的逐集實播記錄，也不確立各地購買、借閱或播放途徑。',
    title:'錯過深夜時段後：『ネ申テレビ』全12話DVD報道',
    text:'RBB TODAY於2009年3月13日報道，《AKB48 ネ申テレビ》DVD當日發售，收錄節目已播出的全12話。這替較晚才認識節目的玩家提供一條「從報道得知作品」的回看線索；是否買到、借到、播放成功或看完整套，仍然未知。即使去年因上學、輪班、家庭作息或家中收視條件而沒追，現在也可以只讀這則消息或略過。',
    sources:['AKB15-S375'],mode:'news',exposureChance:0.16,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S373',title:'シネマトゥデイ：ネ申テレビ首集預覽與成員訪問',url:'https://www.cinematoday.jp/news/N0013891'},
  {id:'AKB15-S375',title:'RBB TODAY：ネ申テレビDVD発売與全12回収錄',url:'https://s.rbbtoday.com/article/2009/03/13/58591.html?pickup_list_click6=true'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

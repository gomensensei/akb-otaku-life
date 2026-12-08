import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES} from './akb-moments-v68';
import type {AkbMoment} from './akb-moments-v12';

export const TEAM_B_WAITING_ANNOUNCEMENT='akb-2012-team-b-waiting-system-announcement-2012-10-07';
export const TEAM_B_WAITING_LINEUP='akb-2012-team-b-waiting-starting-lineup-2012-10-21';
export const TEAM_B_WAITING_OPENING_DAY='akb-2012-team-b-waiting-opening-date-2012-11-03';
export const TEAM_B_WAITING_NAMING='akb-2012-team-b-umeda-name-retrospective-2012-11-19';
export const TEAM_B_WAITING_MOMENTS=[TEAM_B_WAITING_ANNOUNCEMENT,TEAM_B_WAITING_LINEUP,TEAM_B_WAITING_OPENING_DAY,TEAM_B_WAITING_NAMING] as const;
export const TEAM_B_WAITING_MEMBER_IDS=[
  'akb-person:bfe56f54db15','akb-person:250f9d11106e','akb-person:3db308e56291','akb-person:b6a51f4e8000',
  'akb-person:bb56fd47f677','akb-person:929437455f6b','akb-person:d05fc2cc24fd','akb-person:f1ddb5551ebd',
  'akb-person:5ac014f3a16b','akb-person:d49b6f930135','akb-person:952eeb36702b','akb-person:d02d64016495',
  'akb-person:e61474d7bdcf','akb-person:268d09987699','akb-person:cf99e21c2a6c','akb-person:f3a8399edf6e',
] as const;
const LABEL='2012年新Team B「ウェイティング公演」初日預定名單';
const roster={groupLabels:[LABEL],groupSize:16,selectableThrough:'2012-11-19'};
const additions:AkbMoment[]=[
  {
    id:TEAM_B_WAITING_ANNOUNCEMENT,kind:'report',date:'2012-10-07',available:'2012-10-07',
    publiclyKnownFrom:'AKB48官方公告列出新Team體制開始日期及ウェイティング公演安排。',
    title:'新Team制度要開始了：先用既有歌曲拼出各隊的等待公演',
    text:'AKB48官方於2012年10月7日宣布新隊伍體制將於11月1日開始；各隊在新的原創公演推出前，先由隊員討論、挑選AKB48集團既有歌曲編成「ウェイティング」公演。官方說每場由16人出演，並預計每場更換成員。這是當時的制度與計畫，不等於你已看過舞台，也不是未列入初日名單者的長期判決。',
    sources:['AKB15-S2319'],mode:'news',exposureChance:0.12,
  },
  {
    id:TEAM_B_WAITING_LINEUP,kind:'report',date:'2012-11-03',available:'2012-10-21',
    publiclyKnownFrom:'AKB48官方於2012年10月21日公布三隊分日初日排期；Team B場預定11月3日18:30及16名starting lineup。',
    title:'Team B初日定在11月3日：名單有16人，你會先留意誰？',
    text:'官方排期把新Team K、A、B的初日安排在11月1、2、3日，每晚18:30；Team B名單列16名starting member。名單是初日預定出演，不是整隊完整在籍名冊、最終到場證明，也不能說其他成員被永久排除。後續公告又說研究生繼續研究生公演，不會代役正規隊伍公演。你可以先查這晚與自己的上課、輪班、家庭及交通是否相容，逐名瀏覽當時公告中的16人，選一位想多了解，延後決定或略過。',
    sources:['AKB15-S668'],mode:'news',exposureChance:0.14,memberIds:[...TEAM_B_WAITING_MEMBER_IDS],memberRoster:roster,
  },
  {
    id:TEAM_B_WAITING_OPENING_DAY,kind:'report',date:'2012-11-03',available:'2012-11-03',
    publiclyKnownFrom:'今日は10月21日付の公式日程にTeam Bウェイティング公演の初日として記された日。今回確認できた資料だけでは、当日の実施・出演を別途確認できない。',
    title:'公告所列的Team B初日：那天你忙着什么？',
    text:'官方日程把Team B的ウェイティング公演初日排在今天18:30。這個日期到來，只能證明公告原先這樣安排；目前引用的資料沒有為本次互動補出完演報告、最終出演或玩家的入場經歷。你可以重看那份16人名單、把當天的上課／輪班／家庭安排留作虛構玩家記憶，或先繼續自己的生活。',
    sources:['AKB15-S668'],mode:'news',exposureChance:0.09,
  },
  {
    id:TEAM_B_WAITING_NAMING,kind:'report',date:'2012-11-19',available:'2012-11-19',
    publiclyKnownFrom:'AKB48官方於2012年11月19日刊出新Team呼稱。',
    title:'後來的官方稱呼：這支隊伍被叫作「梅田チームB」',
    text:'官方在11月19日說，新體制下稱「梅田チームB」，前一代則稱「柏木チームB」。這條後來的稱呼消息讓新粉可以從此處認識隊伍，也讓早前看過初日名單的玩家把兩則公告放在同一條個人時間線；名稱記憶不代表你知道初日實況、到過劇場或任何成員曾對你作私人回應。',
    sources:['AKB15-S2320'],mode:'news',exposureChance:0.11,
  },
];
const sourceAdditions=[
  {id:'AKB15-S668',title:'AKB48官方：新Team K/A/B「ウェイティング公演」初日日期及名單',url:'https://www.akb48.co.jp/news/detailpage/8557'},
  {id:'AKB15-S2319',title:'AKB48官方：新チーム体制発足與ウェイティング公演制度',url:'https://www.akb48.co.jp/news/detailpage/8387'},
  {id:'AKB15-S2320',title:'AKB48官方：新チーム呼称に関して',url:'https://www.akb48.co.jp/news/detail.php?id=8861'},
];
const known=new Set(PREVIOUS_SOURCES.map(row=>row.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(row=>!known.has(row.id))];
const ids=new Set(additions.map(row=>row.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(row=>!ids.has(row.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(row=>row.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(row=>row.id===id);

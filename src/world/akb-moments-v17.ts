// H676: add the source-bounded 43rd single singer credit to the existing release encounter.
// v16 remains frozen for growth-0.26 saves and replays.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v16';
import {H674_43RD_CREDIT_MEMBER_IDS} from './akb-members-v24';

const MOMENT_ID='akb-2016-43rd-kimi-wa-melody-release';
const SOURCE_ID='AKB15-S1120';
const SELECTABLE_THROUGH='2016-06-12'; // 95-day game recall window from release, not a historical deadline.
const GROUP_LABEL='43rd「君はメロディー」Type A主打歌credit';

export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,
  {id:SOURCE_ID,title:'KING RECORDS官方：43rd《君はメロディー》Type A主打歌credit',url:'https://www.kingrecords.co.jp/cs/g/gKIZM-413/'},
];

const moments:AkbMoment[]=PREVIOUS_MOMENTS.map(moment=>moment.id!==MOMENT_ID?moment:{
  ...moment,
  title:'43rd「君はメロディー」發售：21位歌聲與十周年記憶',
  text:'AKB48官方目錄列明43rd單曲《君はメロディー》於2016年3月9日發售；KING RECORDS的Type A商品頁列出主打歌的21位歌唱者，其中包括已畢業成員。這是一次作品credit，不是2016年完整或現役成員名冊，也不表示你當日必定看見消息、買過CD或到過現場。你可以免費認識歌名與credit、先聽歌再慢慢認人、按熟悉程度抽看少數名字、查看完整名單，或讓這則消息掠過。',
  sources:[...new Set([...moment.sources,SOURCE_ID])],
  memberIds:[...H674_43RD_CREDIT_MEMBER_IDS],
  memberRoster:{groupLabels:[GROUP_LABEL],groupSize:21,selectableThrough:SELECTABLE_THROUGH},
});

export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(x=>x.id===id);

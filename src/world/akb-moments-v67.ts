import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES} from './akb-moments-v66';
import type {AkbMoment} from './akb-moments-v12';

export const BINGO_SHIBUYA_NOTICE='akb-bingo-single-tower-shibuya-lottery-event-2007-07-20';
export const BINGO_SHIBUYA_RESULT_WINDOW='akb-2007-bingo-shibuya-winner-number-check-window-2007-07-19';
export const BINGO_SHIBUYA_EVENT_DAY='akb-2007-bingo-shibuya-separate-entry-draw-2007-07-20';
export const BINGO_SHIBUYA_MOMENTS=[BINGO_SHIBUYA_NOTICE,BINGO_SHIBUYA_RESULT_WINDOW,BINGO_SHIBUYA_EVENT_DAY] as const;
export const BINGO_SHIBUYA_SCHEDULED_MEMBER_IDS=[
  'akb-person:6df6b6046973','akb-person:b74d55ad9b06','akb-person:fa184c895afe','akb-person:58aae5951bd8',
  'akb-person:268d09987699','akb-person:34c54e5ca901','akb-person:69638ebca3fb','akb-person:b264a34e48ed',
  'akb-person:6e30a19da54e','akb-person:d97b20b602bd','akb-person:893bd299b707','akb-person:1cf17106cc30',
  'akb-candidate:2ki-masuda-yuka','akb-person:3aff7e2c8c8d',
] as const;

const sourceAdditions=[{id:'AKB15-S42',title:'AKB48 Official Blog：Tower Records渋谷「BINGO!」抽選会・握手会案内',url:'https://ameblo.jp/akihabara48/entry-10039920992.html'}];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];

const roster={groupLabels:['2007年7月15日官方公告中的預定活動成員'],groupSize:14,selectableThrough:'2007-07-20'};
const plannedMemberIds=[...BINGO_SHIBUYA_SCHEDULED_MEMBER_IDS];
const additions:AkbMoment[]=[
  {
    id:BINGO_SHIBUYA_NOTICE,kind:'handshake',date:'2007-07-20',available:'2007-07-15',
    publiclyKnownFrom:'AKB48 Official Blogの検索表示には2007-07-15 07:38:08 JSTとある。本文は7月18日発売の「BINGO!」購入者向け企画と7月20日の予定を告知する。購入額、当選数、確率、当日開催・出席記録は本文にない。',
    title:'《BINGO!》發售：渋谷店兩日限定抽選公告',
    text:'AKB48 Official Blog於2007年7月15日公告：Tower Records渋谷店限定的特別BINGO大會與握手會，預定7月20日19時在B1F STAGE ONE舉行。資格來自7月17日商品到貨後至18日閉店23時前，在該店購買指定《BINGO!》CD；每張CD給一張編號抽選券，預約不算。14名公告成員是預定參加名單，並非完場紀錄。購買價格、抽選券總量、名額與中選率沒有刊出。你可以只讀條件、比較預算和上課／輪班／家庭安排，或略過；遊戲不替你買碟或抽中。',
    sources:['AKB15-S42'],mode:'news',exposureChance:0.12,memberIds:plannedMemberIds,memberRoster:roster,
  },
  {
    id:BINGO_SHIBUYA_RESULT_WINDOW,kind:'report',date:'2007-07-19',available:'2007-07-19',
    publiclyKnownFrom:'7月19日12時公布中選編號是7月15日原公告中的預定時刻；本卡是日程提醒代理，不是已取回的中選結果。',
    title:'中選編號預定中午公布：要不要再查一次？',
    text:'原公告說7月19日12時會在AKB48官方網站或Tower Records渋谷店1樓入口公布中選編號。這張卡只呈現原公告的時間與查詢地點，沒有中選名單、抽選結果或玩家持券資料；編號抽選券也不是入場券。可以花一小段時間重讀規則、把注意力留給其他消息，或不追這次抽選。',
    sources:['AKB15-S42'],mode:'news',exposureChance:0.10,
  },
  {
    id:BINGO_SHIBUYA_EVENT_DAY,kind:'handshake',date:'2007-07-20',available:'2007-07-20',
    publiclyKnownFrom:'7月15日公告列出的7月20日預定換票、另抽入場號與19時開場；沒有找到事後執行或個人出席報告。',
    title:'活動日程到了：17:30換票，入場號另抽',
    text:'公告預定7月20日17:30起，持中選編號券者到Tower Records渋谷店1樓特設櫃檯換入場券；入場號會另外抽，不按換票先後排序，預定19時開始。每人握手一次，即使持有多張入場券也不增加次數。公告提醒勿提早排隊或通宵，並保留活動變更或取消可能。這仍是公告中的預定安排；沒有玩家中選、換票、到場或活動確實舉行的紀錄。',
    sources:['AKB15-S42'],mode:'news',exposureChance:0.09,
  },
];
const additionIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!additionIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

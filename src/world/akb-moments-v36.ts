// H695: turn the six-stop RIVER handshake route into a regional media timeline.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v35';

const additions:AkbMoment[]=[
  {
    id:'akb-2009-river-national-tour-route-announced',kind:'report',date:'2009-11-02',available:'2009-11-03',
    publiclyKnownFrom:'AKB48官方新聞於2009年11月2日公布《RIVER》全國握手會六站預定日程；遊戲按翌日日級曝光。',
    availabilityNote:'這是主辦方預告：広島11月7日、札幌11月22日、仙台11月29日、名古屋12月6日、大阪12月12日、福岡12月13日。公告稱初回製造分附參加券，場地與成員安排或變更／取消；不證明活動最終舉行、玩家持券或能到場。',
    title:'《RIVER》全國握手會：六站路線公布',
    text:'AKB48官方公布《RIVER》全國握手會預定六站：広島、札幌、仙台、名古屋、大阪、福岡，日期由11月7日排到12月13日。公告表示參加券附在初回製造分唱片，交通與住宿由參加者自付，排隊編號隨機派發，亦禁止前一晚或清晨排隊。這只是當時規則與預定路線；你可以整理日期、存一站作查閱線索，或不把應援變成出行責任。',
    sources:['AKB15-S1360'],mode:'news',exposureChance:0.2,
  },
  {
    id:'akb-2009-river-sapporo-time-update',kind:'report',date:'2009-11-15',available:'2009-11-16',
    publiclyKnownFrom:'AKB48官方新聞於2009年11月15日更新札幌站預定時段及名單；遊戲按翌日日級曝光。',
    availabilityNote:'公告列11月22日札幌場整理券預定10:00開始派發、活動13:30開始、握手會預定16:00結束，並列預定成員；公告容許因突發身體不適等原因更改。不是最終出演或玩家入場紀錄。',
    title:'札幌站時間更新：先對照自己的星期日',
    text:'官方把札幌站的預定時段補齊：11月22日10:00派發整理券、13:30開始活動、握手會預定16:00結束，也列出當時預定參加成員。名單可以因突發狀況改動，這則公告不證明最後出演或玩家到場。你可以留意時段和自己的課堂、輪班或家庭日程是否撞期；知道一場活動存在，並不等於必須前往。',
    sources:['AKB15-S1361'],mode:'news',exposureChance:0.18,
  },
  {
    id:'akb-2009-river-four-stops-time-update',kind:'report',date:'2009-11-24',available:'2009-11-25',
    publiclyKnownFrom:'AKB48官方新聞於2009年11月24日公布仙台、名古屋、大阪與福岡站的預定時間；遊戲按翌日日級曝光。',
    availabilityNote:'公告列仙台11月29日12:30–14:45、名古屋12月6日13:00–17:00、大阪12月12日13:00–16:45、福岡12月13日12:30–15:00；各地整理券均預定10:00派發。所有均為公告時程，不證明實際流程或玩家到場。',
    title:'巡迴後半程排定：四個地方、四種日程',
    text:'官方更新其餘四站的時間：仙台預定12:30開始，名古屋13:00，大阪13:00，福岡12:30；各地握手會預定結束時間不同，整理券預定10:00派發。路線跨過幾個週末，卻未必與每個人的住處、工時和家庭安排重合。時段仍是主辦方預告；記下、比較或略過，都是完整的玩家選擇。',
    sources:['AKB15-S1363'],mode:'news',exposureChance:0.2,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
export const AKB_MOMENT_SOURCES=PREVIOUS_SOURCES;
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

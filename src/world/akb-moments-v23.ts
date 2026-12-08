// H682: turn the officially announced first four Team 8 regional stops into
// dated, source-bounded planning encounters. Planned schedules are not proof
// of a final cast, performance or player attendance.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v22';

const team8RouteMoments:AkbMoment[]=[
  {
    id:'akb-2014-team8-prefecture-route-launch',kind:'report',available:'2014-05-01',date:'2014-05-10',publiclyKnownFrom:'2014-05-01',closes:'2014-06-01',
    title:'Team 8「会いに行く」首輪四縣行程：哪個週末能配合生活？',
    text:'Team 8官方5月1日公布首輪「会いに行く」地方活動，列出熊本県（5月10–11日）、徳島県（17–18日）、静岡県（24–25日）及長野県（5月31日至6月1日）四個週末；初步公告已列各站場地、開放時段與免費入場。熊本站的預定出演時間為5月10日14:00–14:30及5月11日15:00–15:30；其餘三站的Team 8出演時段及參加名單在後續公告補上。演出與人員安排都可能變動，現場交通仍會花時間和金錢。這是活動前公布的預定路線，不是四站均已完成的紀錄。',
    sources:['AKB15-S771'],mode:'news',
  },
  {
    id:'akb-2014-team8-tokushima-event-update',kind:'report',available:'2014-05-12',date:'2014-05-17',publiclyKnownFrom:'2014-05-12',closes:'2014-05-18',
    title:'徳島「あすたむらんど徳島」追加時段：週末安排再確認',
    text:'Team 8官方5月12日補上徳島「あすたむらんど徳島」5月17–18日的預定出演時段，並列免費入場：17日主舞台有10:30–11:00、13:15–13:45、15:30–16:00及16:10–16:15四段；18日主舞台為11:30–12:00及14:30–15:00，另有13:00–13:30副舞台時段。公告提醒時間可能變更、預定成員可能缺席；這是活動前行程，不是完成紀錄。交通、家庭安排與工作班表仍由玩家自行考量。',
    sources:['AKB15-S772'],mode:'news',
  },
  {
    id:'akb-2014-team8-shizuoka-event-update',kind:'report',available:'2014-05-19',date:'2014-05-24',publiclyKnownFrom:'2014-05-19',closes:'2014-05-25',
    title:'静岡・エコパスタジアム：兩日活動時段正式補上',
    text:'Team 8官方5月19日公布静岡県袋井市エコパスタジアム5月24–25日活動的預定時段，場內活動為免費入場。兩日均列11:00–11:30、11:45–12:00、14:00–14:30及14:45–15:00四段演出；公告提醒時段與出演安排可能變動，亦有成員只預定在25日出演。這份名單和時間表是當時的計劃，不證明最終實演或玩家到場。',
    sources:['AKB15-S773'],mode:'news',
  },
  {
    id:'akb-2014-team8-nagano-event-update',kind:'report',available:'2014-05-29',date:'2014-05-31',publiclyKnownFrom:'2014-05-29',closes:'2014-06-01',
    title:'長野「信州夢街道フェスタ」：臨近週末才更新出演安排',
    text:'Team 8官方5月29日公布長野県松本市やまびこドーム5月31日至6月1日「信州夢街道フェスタ」的預定出演時段，免費入場：5月31日15:20–16:00，6月1日13:20–14:00。公告同時記錄一項預定出演名單變更，但沒有在這裡確認原因或活動後的最終出演情況。玩家可以再核對交通、班表、課堂或家庭安排；若行程太趕，讀公告或略過也成立。',
    sources:['AKB15-S774'],mode:'news',
  },
];

const routeIds=new Set(team8RouteMoments.map(moment=>moment.id));
const moments=[...PREVIOUS_MOMENTS.filter(moment=>!routeIds.has(moment.id)),...team8RouteMoments];
export const AKB_MOMENT_SOURCES=PREVIOUS_SOURCES;
export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

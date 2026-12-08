import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v58';
import {OKINAWA_ANNIVERSARY_MOMENT,OKINAWA_SCHEDULED_MEMBER_IDS} from './akb-members-v31';

export const OKINAWA_ANNIVERSARY_NOTICE=OKINAWA_ANNIVERSARY_MOMENT;
export const OKINAWA_TICKET_NOTICE='akb-2016-team8-okinawa-additional-seat-notice';
export const OKINAWA_SCHEDULE_UPDATE='akb-2016-team8-okinawa-access-and-time-update';
export const OKINAWA_DAY1_REPORT='akb-2016-team8-okinawa-day1-retrospective';
export const OKINAWA_DAY2_REPORT='akb-2016-team8-okinawa-day2-retrospective';
export const TEAM8_OKINAWA_MOMENTS=[OKINAWA_ANNIVERSARY_NOTICE,OKINAWA_TICKET_NOTICE,OKINAWA_SCHEDULE_UPDATE,OKINAWA_DAY1_REPORT,OKINAWA_DAY2_REPORT] as const;

const additions:AkbMoment[]=[
  {
    id:OKINAWA_ANNIVERSARY_NOTICE,kind:'anniversary',date:'2016-04-02',available:'2016-02-03',
    publiclyKnownFrom:'Team 8官方於2016-02-02發布周年活動公告；遊戲以翌日作模擬新聞接觸日。',
    availabilityNote:'公告預定4月2、3日在中城城跡舉行兩周年活動，演唱會規劃47人參加；前場祭典按西日本／東日本分日，且公告明言成員可能缺席。它是預定名單，不是兩日全員到場紀錄。',
    title:'Team 8沖繩兩周年：47個地方代表，兩個活動日',
    text:'Team 8官方在2016年2月2日公布「2年目最後の夜」及「ハイサイ！3年目！」，排定4月2、3日在中城城跡野外特設舞台舉行。演唱會計劃列全47名成員；開場前祭典則分成4月2日西日本組23人、4月3日東日本組25人，沖繩代表宮里莉羅列在兩日名單。這是預告安排，官方同時提醒成員可能缺席；你可以先記住一個自己熟悉的地方代表，也可以只把兩個日期放進記憶。',
    sources:['AKB15-S827'],mode:'news',exposureChance:0.24,memberIds:[...OKINAWA_SCHEDULED_MEMBER_IDS],
  },
  {
    id:OKINAWA_TICKET_NOTICE,kind:'announcement',date:'2016-04-02',available:'2016-03-01',
    publiclyKnownFrom:'Team 8官方於2016-02-29發布少量追加指定席案內；遊戲以翌日作模擬新聞接觸日。',
    availabilityNote:'公告列出追加指定席申請期與4,800円票價，寫明超額時抽選而非先到先得；申請數、名額、中選率及個人結果均未公布。此卡只處理消息與生活預算／日程思考，不模擬申請、付款或中選。',
    title:'追加座位不是先到先得：先看申請窗口和自己的日程',
    text:'官方於2月29日公布少量追加指定席：每席4,800円，申請期為3月1日10:00至3月5日10:00，超出名額時抽選，並非誰先按下申請就先得到。公告沒有列出名額總數、申請人數或中選率。這一刻可以只是把票價與日子放在一起看；能否調動課業、輪班、工作、照顧安排或遠途交通，仍是玩家自己的生活條件，這張卡不替你送出申請。',
    sources:['AKB15-S828'],mode:'news',exposureChance:0.22,
  },
  {
    id:OKINAWA_SCHEDULE_UPDATE,kind:'announcement',date:'2016-04-02',available:'2016-03-26',
    publiclyKnownFrom:'Team 8官方於2016-03-25發布交通及時間更新；遊戲以翌日作模擬新聞接觸日。',
    availabilityNote:'官方把兩日開場改為12:00、祭典改為13:00–15:00、演唱會17:00，並說明中城城跡觀光停車場當日不可用、附近沒有停車場，建議公共交通或JTB直達接駁。個人路線、班次、費用和是否出行未知。',
    title:'出發資訊有更新：中城城跡時程與交通提醒',
    text:'3月25日的官方更新把兩日開場改為12:00，祭典改到13:00–15:00，演唱會17:00開演。中城城跡原有觀光停車場活動日不可使用，附近沒有停車場；公告建議公共交通或JTB直達接駁。它更新的是活動安排，不會替你決定是否請假、同行或出發。若你只讀到標題，也已經留下一個「原定時程後來改過」的時間線。',
    sources:['AKB15-S829','AKB15-S827'],mode:'news',exposureChance:0.22,
  },
  {
    id:OKINAWA_DAY1_REPORT,kind:'report',date:'2016-04-02',available:'2016-04-15',
    publiclyKnownFrom:'Team 8官方於2016-04-14發布4月2日首日回顧；遊戲以翌日作模擬新聞接觸日。',
    availabilityNote:'官方首日回顧列出横山結衣、佐藤栞、谷優里當日不參加，並記錄藤村菜月、山本亜依、岩﨑萌花宣布畢業。這些是公開活動與公告；本文沒有確定三人正式離隊日期或完整逐曲名單。',
    title:'首日回顧：地方祭典之外，三個畢業消息突然出現',
    text:'官方4月14日回顧4月2日首日活動，列明横山結衣、佐藤栞、谷優里當日不參加；演出尾段則記錄藤村菜月、山本亜依、岩﨑萌花三人宣布畢業。山本亜依的劇場畢業公演在該報道中仍是「預定」，三人的正式離隊日期沒有在這篇回顧確立。報道另寫到沖繩エイサー、地方演出和長久玲奈的吉他片段。周年活動與告別消息同在一篇官方回顧裡，讀到哪一段、何時才讀到，都由你的生活節奏決定。',
    sources:['AKB15-S830'],mode:'news',exposureChance:0.23,
  },
  {
    id:OKINAWA_DAY2_REPORT,kind:'report',date:'2016-04-03',available:'2016-04-15',
    publiclyKnownFrom:'Team 8官方於2016-04-14發布4月3日第二日回顧；遊戲以翌日作模擬新聞接觸日。',
    availabilityNote:'官方第二日回顧列岩﨑萌花當日不參加，記錄藤村菜月作為Team 8成員最後致意，以及「夢へのルート」首次演出、Center為山田菜々美。約2,400人及兩日合計「延べ4,800人」只保留為報道口徑。',
    title:'第二日回顧：「夢へのルート」首演，藤村菜月作最後致意',
    text:'4月14日的第二日回顧記錄岩﨑萌花當日不參加，藤村菜月在演唱會上作為Team 8成員最後致意；新曲「夢へのルート」首次披露，由山田菜々美擔任Center。報道列出的當日約2,400人、兩日合計「延べ4,800人」是官方文字中的統計口徑，不等同售票數或去重觀眾數。若你曾讀過兩周年預告或首日回顧，這裡只會接上你個人的讀報先後；它不會變成赴沖繩或看過演出的證明。',
    sources:['AKB15-S831'],mode:'news',exposureChance:0.23,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENT_SOURCES=PREVIOUS_SOURCES;
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

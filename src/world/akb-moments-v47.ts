import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v46';

const REGIONAL_TOUR_OFFER='akb-2006-akb48-regional-fan-support-tour-offer';
const REGIONAL_TOUR_REPORT='akb-2006-akb48-regional-fan-support-tour-attendee-report';
const additions:AkbMoment[]=[
  {
    id:REGIONAL_TOUR_OFFER,kind:'report',date:'2006-12-05',available:'2006-12-07',
    publiclyKnownFrom:'Travel Vision於2006-12-05刊出公告報道；BARKS頁面顯示2006-12-06。12月7日為本作模擬的個人讀報日期。',
    availabilityNote:'兩篇同期商品報道的250人用語不同：Travel Vision稱每場募集250人，BARKS稱先着250人；沒有證據可判定最終受理方式、行程完成、個人資格或海外申請。BARKS標價只屬廣告所列方案。',
    title:'「AKB48に会いに行ける応援ツアー」：由出發地決定旅程形狀',
    text:'Travel Vision與BARKS分別報道日本旅行的AKB48應援旅行商品：大阪出發的巴士方案要跨夜，名古屋有日歸巴士，另有大阪、福岡與札幌出發的一晚兩日航空方案；兩場活動預定在12月26及27日。BARKS列名古屋19,800円、大阪航空49,800円起。兩篇文章對每場250名的招募措辭不完全相同。這是當時廣告與新聞中的行程資訊，並不表示你符合資格、買得起、成功預約或曾出發；海外參加與其他出發地亦未確立。',
    sources:['AKB15-S556','AKB15-S557'],mode:'news',exposureChance:0.3,
  },
  {
    id:REGIONAL_TOUR_REPORT,kind:'report',date:'2006-12-26',available:'2006-12-27',
    publiclyKnownFrom:'一位參加者的Hatena日記條目標示2006-12-26；該作者以第一人稱記錄自己的出發與活動日。資料庫保存的直接查閱日期仍為2026-10-26；本輪無法重開此頁，故不更新來源檢索日。',
    availabilityNote:'單一參加者個人記錄，來源庫先前直讀；作者的下班後路線、休息方式、延誤、天氣與個人支出都不代表典型粉絲。條目沒有可靠完整出演名單。',
    title:'一位放工後出發的參加者：路程也成為這場Live的一部分',
    text:'一位參加者在當日網誌回憶，自己前一晚下班後轉搭普通列車到名古屋，深夜才到、短暫休息後清晨集合；作者還記下交通延誤、豪雨及自己估算的花費。這只是該作者的旅程與觀察，不能套成一般套餐成本、官方觀眾數、每位參加者的流程或出演成員名單。你可以讀這段個人記錄，對照自己當年的上課、班次、照顧安排與住處，或只存下「有些追現場的成本在路上」這個回看線索；讀後記不等於你曾到場。',
    sources:['AKB15-S558'],mode:'news',exposureChance:0.22,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S556',title:'Travel Vision：「AKB48に会いに行ける応援ツアー」発売報道',url:'https://www.travelvision.jp/news/detail/news-26904'},
  {id:'AKB15-S557',title:'BARKS：「2006年最後の思い出はAKB48と一緒に･･･」',url:'https://barks.jp/news/591452/'},
  {id:'AKB15-S558',title:'うみのひの日記：2006-12-26応援ツアー參加者記錄',url:'https://uminohi.hatenadiary.org/entry/20061226/p1'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

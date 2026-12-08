// Independently authored metadata/paraphrases. Public facts do not imply personal attendance.
export type AkbMoment={id:string;kind:'release'|'election'|'report'|'anniversary'|'concert'|'handshake'|'request_hour';available:string;date:string;title:string;text:string;sources:string[];mode:'news'|'plan';dates?:string[];opens?:string;closes?:string;quote?:string};
export const AKB_MOMENT_SOURCES=[
  {id:'AKB13-S01',title:'KING：10年桜',url:'https://www.kingrecords.co.jp/cs/g/gKIZM-25/'},
  {id:'AKB13-S02',title:'AKB48：Everyday、カチューシャ劇場盤',url:'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=24&po=5'},
  {id:'AKB13-S03',title:'2011劇場盤大握手會公告',url:'https://www.akb48.co.jp/news/detailpage/4950'},
  {id:'AKB13-S04',title:'livedoor：2011-06-09總選舉發言報道',url:'https://news.livedoor.com/article/detail/5622205/'},
  {id:'AKB13-S05',title:'Oricon：2010年唱片銷量報道',url:'https://www.oricon.co.jp/news/78203/full/'},
  {id:'AKB13-S06',title:'AKB48：2012東京ドーム日期公告',url:'https://www.akb48.co.jp/news/detailpage/6746'},
  {id:'AKB13-S07',title:'AKB48：2011總選舉官方回顧',url:'https://www.akb48.co.jp/news/detailpage/6279'},
  {id:'AKB13-S08',title:'AKB48：10周年記念公演DVD資料',url:'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=320'},
  {id:'AKB13-S09',title:'官方blog：2024劇場19周年配信公告',url:'https://ameblo.jp/akihabara48/entry-12877567566.html'},
  {id:'AKB13-S10',title:'AKB48：Request Hour 2011投票公告',url:'https://www.akb48.co.jp/news/detailpage/5286'},
  {id:'AKB13-S11',title:'AKB48：2025日本武道館六公演與售票日期',url:'https://cdn.akb48.co.jp/news/detailpage/391588588'},
] as const;
export const AKB_MOMENTS:readonly AkbMoment[]=[
  {id:'10nen-release',kind:'release',available:'2009-03-04',date:'2009-03-04',title:'《10年桜》發售',text:'新單曲《10年桜》已發售。這可能只是你路過時記住的一個歌名，也可能成為開始留意AKB48的契機。',sources:['AKB13-S01'],mode:'news'},
  {id:'10nen-sales',kind:'report',available:'2010-07-16',date:'2010-07-16',title:'從《10年桜》開始的十萬銷量',text:'Oricon報道，從《10年桜》起已有六張單曲連續銷量超過十萬。當年聽過的歌，如今可能有了另一層感覺。此報道沒有給出首次跨門檻日期。',sources:['AKB13-S05'],mode:'news'},
  {id:'request-hour-2011',kind:'request_hour',available:'2010-10-26',date:'2011-01-20',title:'Request Hour：如果只能留下一首歌',text:'官方公布2011年1月20至23日於SHIBUYA-AX舉辦Request Hour，投票在2010年10月26日至11月30日受理，另有指定CD／會員資格。可以先想想自己的歌單，不會因閱讀公告就自動獲得投票權。',sources:['AKB13-S10'],mode:'news'},
  {id:'everyday-plan',kind:'handshake',available:'2011-04-07',date:'2011-07-02',title:'21st劇場盤大握手會公告',text:'官方公布7月2、3、10日於東京Big Sight的安排。劇場盤購買抽選申請、買到指定券與入場資格要分開；普通CD不能直接當成指定握手券。',sources:['AKB13-S03'],mode:'news'},
  {id:'everyday-release',kind:'release',available:'2011-05-25',date:'2011-05-25',title:'《Everyday、カチューシャ》發售',text:'《Everyday、カチューシャ》劇場盤發售。夏天的歌曲、朋友的話題，和需要安排的工作假期，可能在同一段人生裡相遇。',sources:['AKB13-S02'],mode:'news'},
  {id:'election-2011',kind:'election',available:'2011-06-09',date:'2011-06-09',title:'第三屆總選舉的公開發言',text:'同期新聞記錄了前田敦子在總選舉的公開致辭。你可以感動、想了解整個團體，也可以沒有相同感受。這是面向公眾的發言。',quote:'譯意：即使討厭我，也不要討厭AKB。',sources:['AKB13-S04'],mode:'news'},
  {id:'election-overseas',kind:'report',available:'2011-06-12',date:'2011-06-09',title:'總選舉，也連到了海外',text:'官方回顧記錄，日本及台灣、香港、韓國有同時中繼。這說明海外也有接觸渠道；不代表你本人當日已入場、看過或買到票。',sources:['AKB13-S07'],mode:'news'},
  {id:'dome-2012',kind:'concert',available:'2012-05-24',date:'2012-08-24',title:'初次東京ドーム：1830米以外的人生',text:'官方公布首次東京ドーム演唱會定於8月24、25、26日。大舞台是團體的重要節點；對你而言，還要想旅費、工作、可去的日期與落選後的安排。',sources:['AKB13-S06'],mode:'plan',dates:['2012-08-24','2012-08-25','2012-08-26']},
  {id:'anniversary-10-review',kind:'anniversary',available:'2016-11-30',date:'2015-12-08',title:'十周年公演的影像發售，回望那十年',text:'官方十周年記念公演DVD資料回顧2015年12月8日的特別公演。現在才看到回顧，也是一種相遇；不能因此說自己當年就在劇場。',sources:['AKB13-S08'],mode:'news'},
  {id:'kokokara-19',kind:'anniversary',available:'2024-12-08',date:'2024-12-08',title:'19周年，從「ここからだ」再開始',text:'官方公告12月8日劇場重新開幕、新公演「ここからだ」開幕，公演後另有19周年官方YouTube配信計劃。現在接觸這段消息，也可以成為重新留意團體的起點。',sources:['AKB13-S09'],mode:'news'},
  {id:'budokan-20',kind:'anniversary',available:'2025-08-13',date:'2025-12-04',title:'二十周年，武道館的六場約定',text:'官方公布12月4至7日於日本武道館的六場企劃，包括Request Hour、巡演終場及20周年紀念演唱會。先看自己能留給這個年度重點多少時間；本作以公告的一般販售期規劃，不自動假定持有FC資格。',sources:['AKB13-S11'],mode:'plan',opens:'2025-09-26',closes:'2025-10-07',dates:['2025-12-04','2025-12-05','2025-12-06','2025-12-06','2025-12-07','2025-12-07']},
];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(x=>x.id===id);

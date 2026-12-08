// H687: a bounded women-only theatre event path; the notice's exact post date remains unknown.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment as BaseMoment} from './akb-moments-v27';
import {H687_WOMEN_ONLY_MEMBER_IDS} from './akb-members-v27';

export type AkbMoment=BaseMoment&{playerOnly?:boolean;availabilityNote?:string};
const NOTICE='akb-women-only-theater-notice-2007';
const RESULT='akb-women-only-theater-application-result-2007-05-28';
const PERFORMANCE='akb-women-only-theater-performance-2007-06-03';
const AFTERMATH='akb-women-only-theater-after-report-2007-06-04';
const MEDIA_REPORT='akb-women-only-barks-report-2007-undated';
const moments:AkbMoment[]=[
  {
    id:NOTICE,kind:'report',available:'2007-05-27',date:'2007-06-03',
    publiclyKnownFrom:'官方公告列在2007年5月存檔，正文沒有精確刊登日；5月27日只作遊戲內「截止前最後接觸窗口」，不是公告發文日或普遍玩家可知日。',
    availabilityNote:'遊戲以已核實的報名截止日作最後一次抽樣曝光窗口；公告原始刊登日期、玩家接觸日及渠道均未知。',
    closes:'2007-05-27',
    title:'劇場首次女性限定公演：報名今晚截止',
    text:'AKB48 Official Blog的一則5月存檔公告安排6月3日13:00在AKB48劇場舉行首次女性限定公演，報名以電郵提交，5月27日24:00截止，預定5月28日通知當選者。公告安排Team K「脳内パラダイス」，並特別說明中西里菜只以Chocolove身分出演；全文沒有精確刊登日期，也沒有列票價、名額、抽選率或完整Team K名單。遊戲把這份尚未確定發文日的公告作一次截止日前遭遇，屬玩家故事安排，不是史實日期。你可以先核對當時的女性限定條件、東京交通、課堂／輪班和家庭安排；若條件適用且仍趕得及，可以選擇模擬寄出申請，也可只讀、延期或略過。',
    sources:['AKB15-S2131','AKB15-S2132','AKB15-S2133'],memberIds:['akb-person:34c54e5ca901'],mode:'news',
  },
  {
    id:RESULT,kind:'report',available:'2007-05-28',date:'2007-05-28',
    publiclyKnownFrom:'只對已選擇模擬申請的玩家顯示；官方公告稱當選者預定於5月28日獲通知。個人遊戲抽樣不是歷史申請者紀錄。',
    availabilityNote:'只屬玩家個人結果步驟，並非團體歷史事件或公開名單。',
    playerOnly:true,closes:'2007-06-02',
    title:'你的模擬申請結果已到通知日',
    text:'官方公告預定在今天通知當選者；本作的抽樣結果只決定虛構玩家是否有一封模擬當選通知，不代表當年真實抽選率、個人申請紀錄或實際入場。若收到模擬當選，你仍須衡量東京交通、工作／課堂、家庭照顧、體力與遊戲生活費；沒有中選也不會失去之後閱讀報道或了解咖啡廳螢幕替代方案的機會。',
    sources:['AKB15-S2131','AKB15-S2132','AKB15-S2133'],mode:'news',
  },
  {
    id:PERFORMANCE,kind:'concert',available:'2007-06-03',date:'2007-06-03',
    publiclyKnownFrom:'官方事前公告列明6月3日13:00；公告頁沒有可確認的刊登日。此卡是在遊戲事件日呈現預定流程，不推定玩家已讀公告或實際到場。',
    availabilityNote:'遊戲在預定活動日呈現官方公告中的時段；該頁實際發布時刻不明，且玩家是否接觸公告屬虛構遭遇。',
    closes:'2007-06-03',
    title:'6月3日13:00：女性限定公演的入場與候補分岔',
    text:'官方當日安排寫明：電郵當選者須在12:20前購票；其他女性可領取取消候補整理券，如遇取消則自12:30起按號碼順序售票；持候補券但未能購票者可在咖啡區看螢幕，12:00至16:00的八樓入場限女性。公告沒有票價、名額、取消機率或身份審核細節。你是否符合當時規則由玩家自行判斷；不適用或不確定時，可以留在外圍讀資料或完全略過。',
    sources:['AKB15-S2132','AKB15-S2133'],mode:'news',
  },
  {
    id:AFTERMATH,kind:'report',available:'2007-06-04',date:'2007-06-03',
    publiclyKnownFrom:'AKB48 Official Blog文章標示2007-06-04 15:14 JST，回顧前一天的公演；BARKS另有已舉行後的報道，但刊登日期未顯示。',
    title:'演出翌日：黃色mix、初次觀劇者與線上Chocolove House',
    text:'6月4日官方回顧確認前一天的女性限定公演已舉行，記下粉絲執行委員事先派發螢光棒與mix指引、安可出現女性應援聲線；官方文章轉述問卷中不少人是初次觀劇或觀看未滿十場，但沒有問卷分母，不能推成所有女性粉絲的樣貌。文章也說本月女性限定公演預定由Team B舉行，未列日期；現行官方Chronicle回顧此後成為每月定期公演。官方後記另寫出Chocolove House於當日正午在Second Life開放，註冊與使用免費，但需要下載程式及足夠圖像效能。你可以讀官方後記、核對自己的設備／網路再嘗試虛擬場景，或只把這則歷史留在時間線。',
    sources:['AKB15-S25','AKB15-S01'],mode:'news',
  },
  {
    id:MEDIA_REPORT,kind:'report',available:'2007-06-05',date:'2007-06-03',
    publiclyKnownFrom:'BARKS文章未顯示精確刊登時間；正文稱6月3日演出已舉行，並把6月6日發售寫成將來。2007-06-05只是遊戲內最後一個發行前媒體遭遇窗口，不是報道刊登日或玩家實際讀到日期。',
    availabilityNote:'遊戲把刊登日未知的BARKS演出報道放入發行前最後一個模擬曝光日；來源只支持演出後且6月6日發售前的閱讀可能，不支持此精確日期。',
    title:'BARKS寫下第二次安可：兩首歌與約數觀眾',
    text:'BARKS的報道列出秋元才加、中西里菜、宮澤佐江在第二次安可演出「明日は明日の君が生まれる」和「チョコレート」，其後有與秋元康的訪談。文章的「300人もの女性ファン」只是媒體約數，沒有計數方法或稽核；它不是可換算成粉絲人口、你本人到場或全場共同反應的資料。文章亦載有當時公開訪問內容；本作只保留可查證的事件脈絡，不把成員發言改寫成對玩家的對白。',
    sources:['AKB15-S2134','AKB15-S25'],memberIds:H687_WOMEN_ONLY_MEMBER_IDS,mode:'news',
  },
];

const sourceLinks=[
  {id:'AKB15-S01',title:'AKB48官方Chronicle：歷代團體活動年表',url:'https://www.akb48.co.jp/about/chronicle/'},
  {id:'AKB15-S25',title:'AKB48 Official Blog：昨日の女性限定公演を終えて',url:'https://ameblo.jp/akihabara48/entry-10035649869.html'},
  {id:'AKB15-S2131',title:'AKB48 Official Blog：6月3日の女性限定公演について（申請案內）',url:'https://ameblo.jp/akihabara48/entry-10034474783.html'},
  {id:'AKB15-S2132',title:'AKB48 Official Blog：6月3日13:00よりの女性限定公演について',url:'https://ameblo.jp/akihabara48/entry-10034985991.html'},
  {id:'AKB15-S2133',title:'AKB48 Official Blog：6月3日の女性限定公演について（當日入場與候補）',url:'https://ameblo.jp/akihabara48/entry-10034948910.html'},
  {id:'AKB15-S2134',title:'BARKS：AKB48からユニット“Chocolove from AKB48”誕生',url:'https://barks.jp/news/596545/'},
];
const sourceIds=new Set(sourceLinks.map(source=>source.id));
const sources=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sourceLinks];
const momentIds=new Set(moments.map(moment=>moment.id));
const combined:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!momentIds.has(moment.id)),...moments];
export const AKB_MOMENT_SOURCES=sources;
export const AKB_MOMENTS:readonly AkbMoment[]=combined.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

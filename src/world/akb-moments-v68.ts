import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES} from './akb-moments-v67';
import type {AkbMoment} from './akb-moments-v12';

export const AKBINGO_OHORI_START='akb-2008-akbingo-ohori-arc-start-2008-10-01';
export const AKBINGO_REGIONAL_NOTE='akb-2008-akbingo-regional-listing-note-2008-10-07';
export const AKBINGO_OHORI_OCT08='akb-2008-akbingo-ohori-followup-2008-10-08';
export const AKBINGO_OHORI_OCT15='akb-2008-akbingo-ohori-followup-2008-10-15';
export const AKBINGO_RETROSPECTIVE_2019='akb-2019-akbingo-eleven-year-retrospective-2019-10-01';
export const AKBINGO_OHORI_MEMBER='akb-person:96578de08477';
export const AKBINGO_2008_MOMENTS=[AKBINGO_OHORI_START,AKBINGO_REGIONAL_NOTE,AKBINGO_OHORI_OCT08,AKBINGO_OHORI_OCT15,AKBINGO_RETROSPECTIVE_2019] as const;

const sourceAdditions=[
  {id:'AKB15-S367',title:'日本テレビ《AKBINGO!》2008年10月1日官方節目檔案',url:'https://www.ntv.co.jp/AKBINGO/oa/2008/10/01/'},
  {id:'AKB15-S368',title:'日本テレビ《AKBINGO!》2008年10月官方節目索引',url:'https://www.ntv.co.jp/AKBINGO/oa/index_84.html'},
  {id:'AKB15-S369',title:'J-CAST News：AKBINGO!及前身節目沿革回顧',url:'https://www.j-cast.com/2019/10/01369034.html?=p2'},
  {id:'AKB15-S1528',title:'Mamire Scenes on TV：2008-10-07節目表地域記述（搜尋索引摘錄）',url:'https://route207.net/blog_tv/archives/548'},
];
const knownSourceIds=new Set(PREVIOUS_SOURCES.map(row=>row.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(row=>!knownSourceIds.has(row.id))];

const roster={groupLabels:['NTV官方節目檔案中列名的大堀めしべ企劃'],groupSize:1,selectableThrough:'2008-10-15'};
const additions:AkbMoment[]=[
  {
    id:AKBINGO_OHORI_START,kind:'report',date:'2008-10-01',available:'2008-10-01',
    publiclyKnownFrom:'NTV官方檔案列出2008-10-01的節目，但頁面沒有原始上架時間。以節目日期作模擬日粒度遭遇，不宣稱當天玩家已看到網頁。',
    title:'節目檔案裡的新標題與一條個人企劃線',
    text:'日本テレビ的2008年10月1日節目檔案列出《AKBINGO!》、AKepedia，以及「最高齢アイドル 大堀めしべ25歳 ソロ・デビューへの道」企劃。這份節目表能證明節目題目被列出，不能補出完整玩法、結果、逐位出演者或你家是否收到電視訊號。你可以先讀檔案、暫時追蹤大堀恵的這項公開工作，或照自己的生活略過。',
    sources:['AKB15-S367'],mode:'news',exposureChance:0.13,memberIds:[AKBINGO_OHORI_MEMBER],memberRoster:roster,
  },
  {
    id:AKBINGO_REGIONAL_NOTE,kind:'report',date:'2008-10-08',available:'2008-10-07',
    publiclyKnownFrom:'一則標示2008-10-07的同期個人Blog搜尋索引摘錄；本輪直接開啟原頁遇cache miss，連結中的CTV節目表亦未取回。只可重述索引顯示的單一作者觀察。',
    title:'一位觀眾在找節目表：不同地方看到的資訊未必一樣',
    text:'一則同期個人Blog的搜尋索引摘錄說，作者查看關西節目表時未找到翌日《AKBINGO!》項目，並稱連結的CTV表似乎列出中京地區10月7日開始。原頁與CTV節目表本輪都無法直接取回；這不是完整台網清單，也不能證明關西全區收不到。可以把來源限制和所在地的疑問一併保存、只讀NTV官方節目表，或不追這則未能重開的個人記述。',
    sources:['AKB15-S1528','AKB15-S368'],mode:'news',exposureChance:0.09,
  },
  {
    id:AKBINGO_OHORI_OCT08,kind:'report',date:'2008-10-08',available:'2008-10-08',
    publiclyKnownFrom:'NTV官方索引列出當日節目及兩個題目；原始網頁上架時間、當地台網及家庭收視情況未載。',
    title:'下一集節目表：同一條大堀めしべ企劃仍在列表中',
    text:'NTV官方索引將《AKBINGO!》列為2008年10月8日播出，項目包括「目指せ!100発100チュー」和前一週已出現的大堀めしべソロ・デビュー企劃。這是同一公開企劃的下一個節目條目，不應拆成另一項大堀個人工作，也沒有透露整段企劃結果。讀檔案不等於看過節目；可先對照本地節目表、保存文字或略過。',
    sources:['AKB15-S368'],mode:'news',exposureChance:0.11,
  },
  {
    id:AKBINGO_OHORI_OCT15,kind:'report',date:'2008-10-15',available:'2008-10-15',
    publiclyKnownFrom:'NTV官方索引列出2008-10-15節目及同一大堀めしべ企劃；沒有附企劃結果或玩家收視記錄。',
    title:'再一週的節目條目：跟進、斷在中途，或不追也可以',
    text:'NTV官方索引還列出2008年10月15日的《AKBINGO!》內容，繼續出現大堀めしべ的solo debut企劃。三個日期屬同一個節目工作主題，不是三份獨立成員年工作。你可以讀到這一條才開始留意、保存它與先前條目的關係，或保持不追；本作不自行填寫未載於節目表的結局。',
    sources:['AKB15-S368'],mode:'news',exposureChance:0.10,
  },
  {
    id:AKBINGO_RETROSPECTIVE_2019,kind:'report',date:'2019-09-25',available:'2019-10-01',
    publiclyKnownFrom:'J-CAST於2019-10-01 20:32 JST刊出11年節目回顧；本文提到最終回已於一週前播出。',
    title:'十一年後再看節目沿革：回憶只屬於讀到這篇回顧的你',
    text:'2019年J-CAST回顧稱《AKBINGO!》在2008年10月以關東地方節目起步，其後播出範圍擴大；並把此前的《AKB1じ59ふん！》《AKB0じ59ふん！》放在節目前史中。報道亦整理節目完結前的網上惜別反應，這是媒體記述，不代表所有粉絲想法。各台開始日期與實際家戶收視仍沒有完整清單。若你2008年曾留意節目表，現在可把當年的個人消息記憶和這篇後來回顧並置；沒有舊記憶也可從這裡首次認識。',
    sources:['AKB15-S369'],mode:'news',exposureChance:0.14,
  },
];
const ids=new Set(additions.map(row=>row.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(row=>!ids.has(row.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(row=>row.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(row=>row.id===id);

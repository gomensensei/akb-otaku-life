// H686: a three-beat Chocolove arc, from official announcement through a single eyewitness account to reported free streaming.
// Public plans, retrospective chronology, one attendee's experience, and player access remain distinct.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v26';
import {H686_CHOCOLOVE_MEMBER_IDS} from './akb-members-v26';

const moments:AkbMoment[]=[
  {
    id:'chocolove-unit-announcement-2007',kind:'report',available:'2007-03-24',date:'2007-03-24',
    publiclyKnownFrom:'AKB48 Official Blog的日期標示為2007-03-24；來源沒有在此主張精確公開時刻。',closes:'2007-06-05',
    title:'AKB之外的新支線：Chocolove from AKB48公布始動',
    text:'AKB48 Official Blog公布中西里菜、秋元才加、宮澤佐江以Chocolove from AKB48開始組合活動，歌曲「明日は明日の君が生まれる」將作為動畫《スカルマン》的片尾曲，並預告6月6日推出出道單曲；大阪NHKホール的3月31日及4月1日演唱會預定先行お披露目。公告另說這首歌當時不會在一般劇場公演聽到。以上是公開計劃，不代表兩天均按計劃演出、你有入場資格或已聽過歌曲。你可以先把新名字記下，等正式發行再決定要不要追，也可以繼續只留意AKB本隊。',
    sources:['AKB15-S2125'],memberIds:H686_CHOCOLOVE_MEMBER_IDS,mode:'news',
  },
  {
    id:'akb-2007-osaka-tour-finale-chocolove-report',kind:'report',available:'2007-04-02',date:'2007-04-01',
    publiclyKnownFrom:'AKB48＠メモリスト的同期觀演報告標示2007-04-01 23:58 JST；遊戲按日呈現，翌日才開放讀報。',closes:'2007-07-05',
    title:'巡演最終日之後：一篇大阪現場報告記下新單位演出',
    text:'一篇4月1日大阪NHKホール觀演報告把當日寫作春季全國巡演最終場，也記下本隊演出約18:35結束後，管理者介紹Chocolove from AKB48，接著中西里菜、秋元才加、宮澤佐江演唱「明日は明日の君が生まれる」；作者記下該段約18:44結束。3月24日官方公告原先預告3月31日及4月1日兩場會先行お披露目；這篇報告只支持作者所述的4月1日，不交代3月31日實際流程、全場觀眾共識、一般票務規則或玩家本人到場。你可以讀這份觀演記錄，或只記下官方公告已提過的單位名字。',
    sources:['AKB15-S2125','AKB15-S2126'],memberIds:H686_CHOCOLOVE_MEMBER_IDS,mode:'news',
  },
  {
    id:'akb-chocolove-debut-song-online-stream-2007-06-06',kind:'release',available:'2007-06-06',date:'2007-06-06',
    publiclyKnownFrom:'RBB TODAY同期報道標示2007-06-06；官方3月公告曾預告當日發行。',closes:'2007-07-05',
    title:'出道單曲發行日：免費網上播放有地區與設備前提',
    text:'3月公告預告的「明日は明日の君が生まれる」於6月6日作為Chocolove from AKB48出道單曲推出。RBB TODAY同日報道Yahoo!動画開始免費全曲播放，並提到Windows Media Player及不同網路頻寬選項，活動期限列至7月5日。這篇報道不證明每個國家、家庭網路或電腦都能使用，也不證明任何玩家播放成功。可先核對所在地、家中設備與日程；無法播放、不購買或暫時略過都不會減少已累積的興趣。',
    sources:['AKB15-S2125','AKB15-S26'],memberIds:H686_CHOCOLOVE_MEMBER_IDS,mode:'news',
  },
];

const sourceLinks=[
  {id:'AKB15-S01',title:'AKB48官方Chronicle：歷代團體活動年表',url:'https://www.akb48.co.jp/about/chronicle/'},
  {id:'AKB15-S26',title:'RBB TODAY：Chocolove from AKB48出道曲免費網上播放報道',url:'https://www.rbbtoday.com/article/2007/06/06/42463.html'},
  {id:'AKB15-S2125',title:'AKB48 Official Blog：新ユニット「Chocolove from AKB48」始動！',url:'https://ameblo.jp/akihabara48/entry-10028831491.html'},
  {id:'AKB15-S2126',title:'AKB48＠メモリスト：春の全国ツアー ファイナル（4/1、NHK大阪ホール）',url:'https://akb48.blog.fc2.com/blog-entry-480.html'},
];
const sourceIds=new Set(sourceLinks.map(source=>source.id));
const sources=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sourceLinks];
const momentIds=new Set(moments.map(moment=>moment.id));
const combined=[...PREVIOUS_MOMENTS.filter(moment=>!momentIds.has(moment.id)),...moments];
export const AKB_MOMENT_SOURCES=sources;
export const AKB_MOMENTS:readonly AkbMoment[]=combined.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

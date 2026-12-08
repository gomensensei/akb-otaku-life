import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES} from './akb-moments-v65';
import type {AkbMoment} from './akb-moments-v12';

export const DAREKA_NOTICE='akb-2013-dareka-akb-theater-planned-cast-and-shirt-route-2013-03-11';
export const DAREKA_THEATER_REPORT='akb-2013-dareka-four-theater-special-performances-2013-03-11';
export const DAREKA_MOMENTS=[DAREKA_NOTICE,DAREKA_THEATER_REPORT] as const;
export const DAREKA_SCHEDULED_MEMBER_IDS=[
  'akb-person:b0b745f1970f','akb-person:614627867980','akb-candidate:g10-nakamata-shiori','akb-person:303f0b226dd4',
  'akb-person:ba0207174e40','akb-person:f000fa7cb0c4','akb-person:d5fd5a394a81','akb-person:b112fb4e7fb7',
  'akb-person:250f9d11106e','akb-person:3db308e56291','akb-person:9381db0a943b','akb-person:d01d31879b5c',
  'akb-person:970d4c9e44b3','akb-person:53067f8d49e6','akb-person:d29365cdf6af','akb-person:6d9d28a38d87',
  'akb-person:2e690b83e5ee','akb-person:3f9643b6390a','akb-person:ee538c20d01d','akb-person:bb28a665f56a',
  'akb-person:19e990671058','akb-person:cc58c08322ee','akb-person:37dd5b1c5442','akb-person:b377f8a35f72',
  'akb-person:5136d6e240a9','akb-person:16f70260c59d','akb-candidate:13ki-murayama-yuiri',
] as const;

const sourceAdditions=[
  {id:'AKB15-S987',title:'AKB48官方「誰かのために」プロジェクト：2013年3月11日四劇場特別公演回顧',url:'https://www.akb48.co.jp/darekanotameni/report.php'},
  {id:'AKB15-S988',title:'AKB48 Official Blog：2013年3月11日AKB48劇場預定出演名單與捐款T恤公告',url:'https://ameblo.jp/akihabara48/entry-11488129120.html'},
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];

const additions:AkbMoment[]=[
  {
    id:DAREKA_NOTICE,kind:'report',date:'2013-03-11',available:'2013-03-11',
    publiclyKnownFrom:'AKB48 Official Blogの記事本文は当日公演の案内と記すが、元の公開時刻は表示されていない。ゲーム上は日単位の出来事日を接触可能日の代理として使う。',
    title:'「誰かのために」特別公演：28人の予定表と千円Tシャツ',
    text:'2013年3月11日、AKB48 Official BlogはAKB48劇場の東日本大震災復興支援特別公演について、28名の予定出演者を発表した。八階ロビーでは、チケットを引き換えた人向けに「誰かのためにTシャツ2013」を1,000円で販売し、公告は収益全額を日本赤十字社を通じて寄付すると説明。一般販売は翌3月12日12時からドン・キホーテ5階のAKB48 SHOPで予定されていた。予定名簿は終演後の出演確認ではなく、在庫や個人の購入・寄付もわからない。月曜日の授業、勤務、家庭の予定と、必要なら1,000円をどう扱うかを自分の生活に合わせて考えられる。',
    sources:['AKB15-S988'],mode:'news',exposureChance:0.17,memberIds:[...DAREKA_SCHEDULED_MEMBER_IDS],
    memberRoster:{groupLabels:['2013-03-11官方公告中的預定出演者'],groupSize:27,selectableThrough:'2013-03-12'},
  },
  {
    id:DAREKA_THEATER_REPORT,kind:'report',date:'2013-03-11',available:'2013-03-11',
    publiclyKnownFrom:'AKB48公式プロジェクト報告は2013年3月11日の開催内容を記録するが、現行アーカイブに元の公開時刻は表示されていない。ゲーム上の2013-03-11は日単位の出来事日代理であり、公開時刻の史実認定ではない。',
    title:'秋葉原・栄・難波・博多、同じ夜の四劇場',
    text:'AKB48公式プロジェクト報告は、秋葉原・栄・難波・博多の四劇場がそれぞれ特別公演を行い、18時30分開演、入場無料、会場ごとに異なるセットリストだったと記録する。公式案内はDMM LIVE!! ON DEMANDの無料配信を2013年4月10日22時59分までとしていたが、所在地、端末、通信環境ごとの利用可否までは確認できない。公演を見たことや現地に行ったことにせず、四つの劇場の違いを読む、配信条件を調べる、内容を後で振り返る、または今回は扱わない、のどれでもよい。',
    sources:['AKB15-S987'],mode:'news',exposureChance:0.14,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);

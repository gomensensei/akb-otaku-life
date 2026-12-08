import type { State } from '../sim/engine';

export type GiftKind='food'|'drink'|'tableware'|'paper'|'textile'|'keepsake';
export type RegionalGift=Readonly<{id:string; name:string; parcel:string; kind:GiftKind; cost:number; source:string|null}>;

// Sources identify local products. Package sizes and costs are fictional game values.
const sources={
  miyagi: 'https://www.city.osaki.miyagi.jp/kanko/dentonowaza/6015.html',
  crafts: 'https://www.meti.go.jp/shingikai/sankoshin/shomu_ryutsu/pdf/007_04_00.pdf#page=2',
  hokkaido: 'https://www.japan.travel/en/ca/cuisine/hokkaido/',
  aomori: 'https://sdgs.pref.aomori.lg.jp/case/2306/',
  ibaraki: 'https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/natto_ibaraki.html',
  kanto: 'https://www.japan.travel/en/ca/cuisine/kanto/',
  chubu: 'https://www.japan.travel/en/ca/cuisine/chubu/',
  kansai: 'https://www.japan.travel/en/ca/cuisine/kansai/',
  chugoku: 'https://www.japan.travel/en/ca/cuisine/chugoku/',
  shikoku: 'https://www.japan.travel/en/ca/cuisine/shikoku/',
  fukui: 'https://www.pref.fukui.lg.jp/doc/suisan/ryutsu/echizengani_1.html',
  yamanashi: 'https://www.city.kofu.lg.jp/k003/p008073.html',
  oita: 'https://www.maff.go.jp/j/pr/aff/1610/spe1_01.html',
  miyazaki: 'https://www.pref.miyazaki.lg.jp/contents/org/honbu/hisho/komiya/guide_0612.html',
  okinawa: 'https://www.japan.travel/en/ca/cuisine/',
  hongKong: 'https://www.discoverhongkong.com/eng/place-to-go/travel.guide-hang-heung-cake-shop.html',
  taiwan: 'https://eng.taiwan.net.tw/m1.aspx?sNo=0029014',
  china: 'https://english.www.gov.cn/news/topnews/202211/30/content_WS63868ef8c6d0a757729e3d47.html',
  korea: 'https://english.visitkorea.or.kr/svc/contents/infoBscView.do?vcontsId=140738',
  indonesia: 'https://ich.unesco.org/doc/src/24771-EN.pdf#page=8',
  thailand: 'https://thailand.go.th/public/index.php/useful-information-detail/thai-silk-and-fashion',
  malaysia: 'https://www.heritage.gov.my/en/vi-songket.html',
  vietnam: 'https://vietnam.travel/things-to-do/12-traditional-vietnamese-souvenirs/',
  philippines: 'https://www.ipophil.gov.ph/geographical-indications/registered-geographical-indications/',
  singapore: 'https://biblioasia.nlb.gov.sg/all-sections/video-kaya/',
  usa: 'https://blogs.loc.gov/inside_adams/2011/08/as-american-as-peanut-butter-and-jelly/',
  france: 'https://www.culture.gouv.fr/Media/Thematiques/Patrimoine-culturel-immateriel/Files/Fiches-inventaire-du-PCI/Les-savoir-faire-artisanaux-et-la-culture-de-la-baguette-de-pain#page=1',
  poland: 'https://www.poland.travel/en/wp-content/uploads/sites/17/2023/09/POT_ENG_kuchnia.pdf#page=18',
  brazil: 'https://www.visitbrasil.com/en/from-farm-to-cup-7-coffee-routes-to-explore-across-brazil',
  britain: 'https://www.visitscotland.com/things-to-do/food-drink/traditional-food',
  germany: 'https://www.germany.travel/en/experience-enjoy/german-bread-and-baked-goods.html',
  canada: 'https://agriculture.canada.ca/en/sector/horticulture/reports/statistical-overview-canadian-maple-industry-2025',
  australia: 'https://www.awm.gov.au/articles/encyclopedia/anzac/biscuit/recipe',
  india: 'https://www.teaboard.gov.in/pdf/Tea_Board_Annual_Report_2024_25_pdf287.pdf#page=121',
  mexico: 'https://revistadelconsumidor.profeco.gob.mx/media/revistas/sumario/sumario_guia_de_consumo_2025_11_9cUmNdt5.pdf#page=1',
} as const;

function item(id:string, name:string, quantity:string, kind:GiftKind, cost:number, reference:keyof typeof sources):RegionalGift {
  return {id,name,parcel:quantity+name,kind,cost,source:sources[reference]};
}

const localItems:Readonly<Record<string,RegionalGift>>={
  'JP-01': item('jp-01-gift','北海道昆布','一包','food',0.6,'hokkaido'),
  'JP-02': item('jp-02-gift','青森蘋果汁','一樽','drink',0.5,'aomori'),
  'JP-03': item('jp-03-gift','南部鐵壺','一個','tableware',4.5,'crafts'),
  'JP-04': item('jp-04-gift','鳴子木芥子人偶','一個','keepsake',1.2,'miyagi'),
  'JP-05': item('jp-05-gift','大館曲木便當盒','一個','tableware',2.8,'crafts'),
  'JP-06': item('jp-06-gift','天童將棋棋子','一副','keepsake',2.5,'crafts'),
  'JP-07': item('jp-07-gift','會津漆碗','一隻','tableware',1.8,'crafts'),
  'JP-08': item('jp-08-gift','水戶納豆','一盒','food',0.35,'ibaraki'),
  'JP-09': item('jp-09-gift','益子燒茶杯','一隻','tableware',1.3,'crafts'),
  'JP-10': item('jp-10-gift','桐生織布','一幅','textile',2,'crafts'),
  'JP-11': item('jp-11-gift','埼玉綠茶','一包','drink',0.7,'kanto'),
  'JP-12': item('jp-12-gift','房州團扇','一把','keepsake',1.1,'crafts'),
  'JP-13': item('jp-13-gift','江戶切子玻璃杯','一隻','tableware',3.6,'crafts'),
  'JP-14': item('jp-14-gift','箱根寄木細工盒','一個','keepsake',2.4,'crafts'),
  'JP-15': item('jp-15-gift','新潟米','一袋','food',0.8,'chubu'),
  'JP-16': item('jp-16-gift','越中和紙','一疊','paper',0.7,'crafts'),
  'JP-17': item('jp-17-gift','九谷燒小碟','一隻','tableware',1.8,'crafts'),
  'JP-18': item('jp-18-gift','越前和紙','一疊','paper',0.7,'crafts'),
  'JP-19': item('jp-19-gift','山梨餺飥麵','一包','food',0.6,'chubu'),
  'JP-20': item('jp-20-gift','信州蕎麥麵','一束','food',0.7,'chubu'),
  'JP-21': item('jp-21-gift','美濃燒飯碗','一隻','tableware',1.3,'crafts'),
  'JP-22': item('jp-22-gift','靜岡綠茶','一包','drink',0.8,'chubu'),
  'JP-23': item('jp-23-gift','八丁味噌','一盒','food',0.6,'chubu'),
  'JP-24': item('jp-24-gift','伊賀組紐','一條','keepsake',1.2,'crafts'),
  'JP-25': item('jp-25-gift','信樂燒花器','一個','keepsake',2.3,'crafts'),
  'JP-26': item('jp-26-gift','宇治茶','一罐','drink',1,'kansai'),
  'JP-27': item('jp-27-gift','大阪浪華錫杯','一隻','tableware',2.5,'crafts'),
  'JP-28': item('jp-28-gift','播州算盤','一個','keepsake',2.1,'crafts'),
  'JP-29': item('jp-29-gift','大和茶','一包','drink',0.7,'kansai'),
  'JP-30': item('jp-30-gift','紀州漆碗','一隻','tableware',1.9,'crafts'),
  'JP-31': item('jp-31-gift','因州和紙','一疊','paper',0.6,'crafts'),
  'JP-32': item('jp-32-gift','出雲蕎麥麵','一束','food',0.7,'chugoku'),
  'JP-33': item('jp-33-gift','吉備糰子','一盒','food',0.55,'chugoku'),
  'JP-34': item('jp-34-gift','熊野毛筆','一支','keepsake',1.6,'crafts'),
  'JP-35': item('jp-35-gift','萩燒茶碗','一隻','tableware',1.8,'crafts'),
  'JP-36': item('jp-36-gift','阿波和紙','一疊','paper',0.6,'crafts'),
  'JP-37': item('jp-37-gift','讚岐烏冬','一包','food',0.6,'shikoku'),
  'JP-38': item('jp-38-gift','今治毛巾','一條','textile',0.9,'shikoku'),
  'JP-39': item('jp-39-gift','土佐和紙','一疊','paper',0.7,'crafts'),
  'JP-40': item('jp-40-gift','博多織布','一幅','textile',2,'crafts'),
  'JP-41': item('jp-41-gift','有田燒小碟','一隻','tableware',1.8,'crafts'),
  'JP-42': item('jp-42-gift','波佐見燒飯碗','一隻','tableware',1.4,'crafts'),
  'JP-43': item('jp-43-gift','小代燒茶杯','一隻','tableware',1.5,'crafts'),
  'JP-44': item('jp-44-gift','大分冬菇乾','一包','food',0.7,'oita'),
  'JP-45': item('jp-45-gift','宮崎蘿蔔乾絲','一包','food',0.35,'miyazaki'),
  'JP-46': item('jp-46-gift','薩摩燒茶杯','一隻','tableware',1.9,'crafts'),
  'JP-47': item('jp-47-gift','沖繩炸糖糕','一袋','food',0.5,'okinawa'),
  'HK': item('hk-gift','元朗老婆餅','一盒','food',0.5,'hongKong'),
  'TW': item('tw-gift','鳳梨酥','一盒','food',0.6,'taiwan'),
  'CN': item('cn-gift','綠茶','一罐','drink',0.8,'china'),
  'KR': item('kr-gift','韓式海苔','一包','food',0.4,'korea'),
  'ID': item('id-gift','印尼蠟染布','一幅','textile',1.8,'indonesia'),
  'TH': item('th-gift','泰絲','一幅','textile',2,'thailand'),
  'MY': item('my-gift','宋吉錦織物','一幅','textile',2.8,'malaysia'),
  'VN': item('vn-gift','越南咖啡粉','一包','drink',0.65,'vietnam'),
  'PH': item('ph-gift','阿克蘭菠蘿纖維織布','一幅','textile',2.8,'philippines'),
  'SG': item('sg-gift','咖椰醬','一樽','food',0.5,'singapore'),
  'US': item('us-gift','花生醬','一樽','food',0.4,'usa'),
  'FR': item('fr-gift','長法包','一條','food',0.3,'france'),
  'PL': item('pl-gift','托倫薑餅','一盒','food',0.65,'poland'),
  'BR': item('br-gift','巴西咖啡豆','一包','drink',0.7,'brazil'),
  'GB': item('gb-gift','蘇格蘭牛油酥餅','一盒','food',0.65,'britain'),
  'DE': item('de-gift','黑麥小麥麵包','一個','food',0.4,'germany'),
  'CA': item('ca-gift','楓糖漿','一樽','food',0.8,'canada'),
  'AU': item('au-gift','Anzac 燕麥餅','一盒','food',0.55,'australia'),
  'IN': item('in-gift','阿薩姆茶葉','一罐','drink',0.65,'india'),
  'MX': item('mx-gift','玉米薄餅','一疊','food',0.35,'mexico'),
};
const kofuPears=item('jp-19-pear','山梨甲府的梨','一盒','food',0.9,'yamanashi');
const echizenCrab=item('jp-18-crab','越前蟹','一隻','food',4.8,'fukui');
const plainGift:RegionalGift={id:'neighbourhood-card',name:'明信片',parcel:'一張明信片',kind:'paper',cost:0.15,source:null};

export function regionalGift(s:Pick<State,'residence'|'date'>):RegionalGift {
  const place=s.residence;
  const code=place.country==='JP'?place.prefecture:place.country;
  const day=s.date.slice(5,10);
  // 中道 harvest spans late July to early September across three varieties.
  if(code==='JP-19' && day>='07-21' && day<='09-10')return kofuPears;
  // The usual hard-shell male fishery crosses the end of the calendar year.
  if(code==='JP-18' && (day>='11-06' || day<='03-20'))return echizenCrab;
  return code && Object.hasOwn(localItems,code)?localItems[code]!:plainGift;
}


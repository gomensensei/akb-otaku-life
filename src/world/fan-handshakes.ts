/** A date here is the event as announced. The player's trip and shop stock are simulated. */
export type FanHandshake = {
  id: string; single: string; edition: string; known: string; sale: string; date: string;
  place: string; prefecture: number; source: string;
  postponed?: { notice: string; newDate: string; source: string };
};

const sources = {
  heavy: 'https://www.akb48.co.jp/news/detailpage/5377',
  crawl: 'https://ameblo.jp/akihabara48/entry-11585647348.html',
  loveTrip: 'https://www.akb48.co.jp/news/detailpage/8959671',
  sustainable: 'https://www.akb48.co.jp/news/detailpage/37327815',
  koi: 'https://www.universal-music.co.jp/akb48/news/2024-07-17/',
};

export const FAN_HANDSHAKES: readonly FanHandshake[] = [
  { id: 'fuchu-2010', single: 'ヘビーローテーション', edition: '通常盤 Type-A／B 初回製造分', known: '2010-09-10', sale: '2010-08-18', date: '2010-10-11', place: '東京競馬場', prefecture: 13, source: sources.heavy },
  { id: 'hiroshima-2010', single: 'ヘビーローテーション', edition: '通常盤 Type-A／B 初回製造分', known: '2010-09-10', sale: '2010-08-18', date: '2010-10-03', place: '広島グリーンアリーナ', prefecture: 34, source: sources.heavy },
  { id: 'yokohama-2013', single: 'さよならクロール', edition: '初回限定盤', known: '2013-08-03', sale: '2013-05-22', date: '2013-10-26', place: '横浜スタジアム', prefecture: 14, source: sources.crawl, postponed: {notice:'2013-10-23',newDate:'2013-12-15',source:'https://www.akb48.co.jp/news/detailpage/13059'} },
  { id: 'yokohama-dec-2013', single: 'さよならクロール', edition: '初回限定盤', known: '2013-10-23', sale: '2013-05-22', date: '2013-12-15', place: '横浜スタジアム', prefecture: 14, source: 'https://www.akb48.co.jp/news/detailpage/13059' },
  { id: 'makuhari-2016', single: 'LOVE TRIP / しあわせを分けなさい', edition: '初回限定盤', known: '2016-11-16', sale: '2016-08-31', date: '2016-11-26', place: '幕張メッセ', prefecture: 12, source: sources.loveTrip },
  { id: 'makuhari-2019', single: 'サステナブル', edition: '初回限定盤', known: '2019-09-13', sale: '2019-09-18', date: '2019-11-17', place: '幕張メッセ', prefecture: 12, source: sources.sustainable },
  { id: 'namba-2024', single: '恋　詰んじゃった', edition: '初回限定盤 Type-A～C（シリアルナンバー券）', known: '2024-07-17', sale: '2024-07-17', date: '2024-08-12', place: '大阪・なんばHatch', prefecture: 27, source: sources.koi },
  { id: 'sapporo-2024', single: '恋　詰んじゃった', edition: '初回限定盤 Type-A～C（シリアルナンバー券）', known: '2024-07-17', sale: '2024-07-17', date: '2024-10-20', place: '札幌・サッポロファクトリーホール', prefecture: 1, source: sources.koi },
];

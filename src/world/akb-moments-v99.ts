import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v98';
export * from './akb-moments-v98';

const tokyoDome: typeof previous[number] = {
  id: 'akb-2014-team8-tokyo-dome-report',
  kind: 'report',
  mode: 'news',
  date: '2014-08-18',
  available: '2014-08-22',
  publiclyKnownFrom: '2014-08-22',
  title: '從地方劇場走到東京ドーム',
  text: '演出結束後，你看到 Team 8 的官方回顧。首日有十六位成員演出《10年桜》，團隊也以四十七人演出《47の素敵な街へ》。就算當晚要上班、離東京很遠，也可以現在讀回顧。你想把這次認識 Team 8 的經過留下來嗎？',
  sources: ['AKB15-S2382'],
};

export const AKB_MOMENTS = [...previous, tokyoDome].sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const AKB_MOMENT_SOURCES = [...previousSources, {
  id: 'AKB15-S2382',
  title: 'AKB48 Team 8 官方東京ドーム演出回顧',
  url: 'https://www.akb48team8.jp/report/list/20140822-01.php',
}];
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);

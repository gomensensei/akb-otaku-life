import { age, type State } from '../sim/engine';
import { formatLifeMoney, lifeVitals } from '../sim/annual-life';
import { escapeText, playerText } from './player-copy';

const labels = {
  health:'健康', happiness:'幸福', knowledge:'知識', relationships:'人際關係',
  condition:'狀態', income:'月入', savings:'儲蓄',
};
type Metric = keyof typeof labels;
const format = (s:State, metric:Metric, value:number) =>
  metric === 'income' || metric === 'savings' ? formatLifeMoney(s,value) : String(Math.round(value));

export function renderGrowthHistory(s:State): string {
  if (!s.annual) return '';
  return `<details class="panel growth-history" id="growth-history" ${s.ended?'open':''}>
    <summary>走過的歲月 · 成長曲線</summary>
    <div class="growth-filters"><label>看哪一項<select id="growth-metric">${Object.entries(labels).map(([key,label])=>
      '<option value="'+key+'">'+label+'</option>').join('')}</select></label><label>翻到哪一年<select id="growth-year"></select></label></div>
    <div id="growth-plot"></div></details>`;
}

export function bindGrowthHistory(s:State): void {
  const metricInput=document.querySelector<HTMLSelectElement>('#growth-metric');
  const yearInput=document.querySelector<HTMLSelectElement>('#growth-year');
  const plot=document.querySelector<HTMLElement>('#growth-plot');
  if (!s.annual || !metricInput || !yearInput || !plot) return;
  const year=Number(s.date.slice(0,4));
  const points=[...s.annual.history.filter(sample=>sample.year<year),
    {year,age:age(s),...lifeVitals(s),income:s.income,savings:s.savings}];
  for (const point of points) yearInput.add(new Option(point.year+' 年',String(point.year)));
  yearInput.value=String(year);
  const update=()=>{
    const metric=metricInput.value as Metric;
    const index=points.findIndex(p=>p.year===Number(yearInput.value));
    const here=points[index], previous=points[index-1];
    const limit=metric==='income'||metric==='savings'?Math.max(1,...points.map(p=>p[metric])):100;
    const x=(i:number)=>6+188*i/Math.max(1,points.length-1);
    const y=(value:number)=>54-46*value/limit;
    const delta=previous?here[metric]-previous[metric]:0;
    const compare=previous?(Math.abs(delta)<.001?'與上年持平':
      '比上年'+(delta>0?'增加 ':'減少 ')+format(s,metric,Math.abs(delta))):'開始記錄';
    const entries=s.log.filter(l=>Number(l.date.slice(0,4))===here.year&&l.kind!=='world'&&!l.text.includes(' → ')).slice(-3);
    plot.innerHTML=`<p><strong>${here.age} 歲 · ${labels[metric]} ${format(s,metric,here[metric])}</strong><br><small>${compare}</small></p>
      <svg viewBox="0 0 200 60" role="img" aria-label="${labels[metric]}由 ${points[0].year} 年至 ${year} 年的變化">
        <path d="M6 54H194 M6 31H194" fill="none" stroke="#e6dce0" stroke-width=".7"/>
        <polyline points="${points.map((p,i)=>x(i)+','+y(p[metric])).join(' ')}" fill="none" stroke="#9d3a69" stroke-width="2"/>
        <circle cx="${x(index)}" cy="${y(here[metric])}" r="3.2" fill="#722148"/></svg>
      <div class="growth-years"><small>${points[0].year}</small><small>${year}</small></div>
      ${entries.map(l=>'<p class="growth-memory">'+escapeText(playerText(l.text,s))+'</p>').join('')}`;
  };
  metricInput.addEventListener('change',update);
  yearInput.addEventListener('change',update);
  update();
}

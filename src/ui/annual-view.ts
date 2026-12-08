import {feeling,serviceYears} from '../sim/generation-life';
import { hasGeneration, hasFanPaths } from '../sim/journal-editions';
import { formatLifeMoney, lifeVitals } from '../sim/annual-life';
import { fanDesk, fanHeat } from '../sim/fan-life';
import { DOMAINS, age, type LogEntry, type State } from '../sim/engine';
import { displayRecordedPlaces } from './place-label';
import { escapeText, playerText } from './player-copy';
import { SCENES, type SceneId } from './scenes';

export { playerText, presentChoiceCost } from './player-copy';

const tones = {
  positive: ['＋', '好事'], negative: ['−', '不順'], mixed: ['±', '有得有失'], neutral: ['', ''],
} as const;
const kinds = {life: '生活', choice: '你的選擇', world: '當時的消息', health: '健康'} as const;

function meterRow(id: string, label: string, value: number): string {
  const score = Math.round(value);
  return `<div class="status-row vital-${id}"><label for="status-${id}">${label}</label>
    <meter id="status-${id}" min="0" max="100" value="${score}">${score}/100</meter><span>${score}</span></div>`;
}

export function renderAnnualStatus(state: State): string {
  const vitals = lifeVitals(state);
  const heat = fanHeat(state);
  const money = (units: number) => escapeText(formatLifeMoney(state, units));
  const strongest=Object.entries(state.skills).sort((a,b)=>b[1]-a[1])[0];
  const education={childhood:'幼年',school:'在校學習',secondary:'中學階段',college:'大專在學',work_path:state.last.college?'曾讀大專，已進入職場':'職場學習'}[state.education];
  const shortfall = state.livingCost - state.income;
  return `<section class="panel status-panel annual-status" aria-labelledby="status-heading">
    <h2 id="status-heading">生活狀態</h2>
    ${hasGeneration(state.version) && state.job?'<p>現職年資 '+serviceYears(state)+' 年</p>':''}
    ${hasGeneration(state.version)?'<p>'+education+(strongest && strongest[1]>0?' · 較熟悉'+DOMAINS[strongest[0] as keyof typeof DOMAINS]:'')+' · 目前可聯絡的朋友 '+state.friends.filter(f=>f.available).length+' 人</p>':''}
    <div class="vital-list">
      ${meterRow('condition', '狀態', vitals.condition)}${meterRow('health', '健康', vitals.health)}
      ${meterRow('happiness', hasGeneration(state.version)?'幸福 · '+feeling(vitals.happiness):'幸福', vitals.happiness)}${meterRow('knowledge', '知識', vitals.knowledge)}
      ${meterRow('relationships', '人際關係', vitals.relationships)}
      ${heat != null ? meterRow('heat', '粉絲熱度', heat) : ''}
    </div>
    <dl class="wallet">
      <div class="wallet-balance"><dt>${age(state) < 18 ? '零用儲蓄' : '儲蓄'}</dt><dd>${money(state.savings)}</dd></div>
      <div class="wallet-income"><dt>每月收入</dt><dd>${money(state.income)}</dd></div>
      <div><dt>每月生活費</dt><dd>${money(state.livingCost)}</dd></div>
      <div><dt>本月空檔</dt><dd>${state.freeHours} 小時 · ${state.leave} 日假</dd></div>
      ${state.debt ? `<div class="shortfall"><dt>欠款</dt><dd>${money(state.debt)}</dd></div>` : ''}
    </dl>
    <details class="wallet-notes"><summary>我的預算怎樣算？</summary>
      ${hasFanPaths(state.version)?`<p>把一個月生活費當作一格。儲蓄足夠生活一個月、三個月或半年，會遇到不同的取捨。收入能否負擔八成、全部或一倍半開支，還有沒有欠款，也會影響邀約。</p>`:''}
      ${state.fanLife?.shiftEarnings ? '<p>為儲旅費而加班，累計已賺 '+money(state.fanLife.shiftEarnings)+'，收工時已存入儲蓄。</p>' : ''}
      <p>遊戲按居住地顯示金額。1 生活單位相當於 ${money(1)}，收入、唱片和交通費都按同一尺度計算。</p>
      <p>${state.income || state.livingCost ? (shortfall > 0 ? '按目前收支，每月要動用 ' + money(shortfall) + ' 儲蓄支付日常開支。' : '扣除生活費後，每月餘下 ' + money(-shortfall) + '，可留作儲蓄或其他安排。') : '目前未有固定收支，零用儲蓄可以留待日後使用。'}</p>
    </details></section>`;
}

export function renderPocketBalance(state: State): string {
  return `<a class="pocket-balance" href="#status-heading"><span>儲蓄 <b>${escapeText(formatLifeMoney(state, state.savings))}</b></span>
    <span>月入 <b>${escapeText(formatLifeMoney(state, state.income))}</b></span><span aria-hidden="true">↗</span></a>`;
}

function chronological(entries: readonly LogEntry[]): LogEntry[] {
  return [...entries].reverse().sort((a, b) => b.date.localeCompare(a.date));
}

function logArticle(entry: LogEntry, state?: State): string {
  const [symbol, label] = tones[entry.valence];
  const copy = (text: string) => escapeText(playerText(displayRecordedPlaces(text), state));
  const fullText = playerText(displayRecordedPlaces(entry.text), state);
  let passage = '<p class="event-text">' + escapeText(fullText) + '</p>';
  if (fullText.length > 190) {
    const naturalBreak = fullText.slice(60, 155).search(/[。！？]/u);
    const split = naturalBreak < 0 ? 135 : 61 + naturalBreak;
    passage = '<p class="event-text">' + escapeText(fullText.slice(0, split)) + (naturalBreak < 0 ? '…' : '') + '</p>'
      + '<details><summary>繼續讀</summary><p>' + escapeText(fullText.slice(split)) + '</p></details>';
  }
  return `<article class="entry ${entry.kind} ${entry.valence}"><time datetime="${escapeText(entry.date)}">${escapeText(entry.date.slice(5).replace('-', '/'))}</time>
    <div><span class="log-kind">${kinds[entry.kind]}${label ? `<b class="valence">${symbol} ${label}</b>` : ''}</span>
    ${passage}
    ${entry.causes.length ? `<details><summary>當時的情況</summary><ul>${entry.causes.map(cause => '<li>' + copy(cause) + '</li>').join('')}</ul></details>` : ''}</div></article>`;
}

/** Entries are supplied newest first so the year header follows the reader down the diary. */
export function renderLog(entries: readonly LogEntry[], state?: State, afterFirst = ''): string {
  let lastYear = '';
  return entries.map((entry, index) => {
    const year = entry.date.slice(0, 4);
    const heading = year === lastYear ? '' : `<h3 class="journal-year">${escapeText(year)} 年</h3>`;
    lastYear = year;
    return heading + logArticle(entry, state) + (index === 0 ? afterFirst : '');
  }).join('');
}

const recentCount = 10;
const personalEntries = (state: State) => chronological(state.log.filter(entry => entry.kind !== 'world'));

export function renderEarlierJournal(state: State): string {
  return renderLog(personalEntries(state).slice(recentCount), state);
}

export function renderLifeJournal(state: State, controlsHtml = ''): string {
  const personal = personalEntries(state);
  const news = chronological(state.log.filter(entry => entry.kind === 'world')).slice(0, 3);
  return `<section class="panel timeline annual-journal" id="life-log" aria-labelledby="journal-heading">
    <div class="section-label"><h2 id="journal-heading">人生紀錄</h2><span>${personal.length} 段經歷</span></div>
    ${personal.length ? renderLog(personal.slice(0, recentCount), state, controlsHtml) : '<p>這段人生剛剛開始。</p>' + controlsHtml}
    ${personal.length > recentCount ? `<details id="earlier-log"><summary>翻看較早的 ${personal.length - recentCount} 段經歷</summary><div></div></details>` : ''}
    ${news.length ? `<details class="journal-news"><summary>最近的 AKB48 消息</summary>${renderLog(news, state)}</details>` : ''}
  </section>`;
}

export function renderFanDesk(state: State): string {
  const desk = fanDesk(state);
  if (!desk) return '';
  const text = (value: string) => escapeText(playerText(value, state));
  return `<section id="fan-desk" class="panel fan-desk" aria-labelledby="fan-heading">
    <div class="section-label"><h2 id="fan-heading">我的推し活</h2>${desk.heat == null ? '' : `<span>粉絲熱度 <strong>${Math.round(desk.heat)}</strong></span>`}</div>
    ${desk.summary ? '<p class="fan-summary">' + text(desk.summary) + '</p>' : ''}
    ${desk.prompt ? '<p class="fan-prompt">' + text(desk.prompt) + '</p>' : ''}
    ${hasFanPaths(state.version) && desk.heat!=null?'<details><summary>甚麼會改變我的推し活？</summary><p>留意的成員、持有的唱片和適用於這一場的參加券，都會改變往後的邀約。熱度越過 20、48、70 或 90 時，儲蓄、身邊的人和當時的心情會決定這一頁怎樣寫。</p></details>':''}
    <div class="fan-actions">${desk.actions.map(action =>
      `<button type="button" class="fan-action" data-fan-action="${escapeText(action.id)}"${action.blocked ? ' disabled' : ''}>
        <strong>${text(action.label)}</strong><small>${text(action.detail)}</small>
        ${action.blocked ? '<em>' + text(action.blocked) + '</em>' : ''}</button>`).join('')}</div>
  </section>`;
}

export function renderSceneStrip(_state: State, scene: SceneId, preview = false): string {
  return `<figure class="panel scene-strip"><canvas id="life-scene" width="480" height="240" role="img" aria-label="${SCENES[scene]}"></canvas>
    <figcaption><span>${preview ? '場景預覽 · ' : ''}${SCENES[scene]}</span><button id="open-yearbook" type="button">翻閱 AKB 手帳</button></figcaption></figure>`;
}

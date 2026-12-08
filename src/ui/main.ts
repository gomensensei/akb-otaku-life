import {isRegionalFanActivity} from '../sim/regional-experiences';
import { experienceInvitations } from '../sim/lived-experiences';
import { hasEveryday } from '../sim/journal-editions';
import { giftContacts } from '../sim/everyday-gifts';
import { regionalGift } from '../world/regional-gifts';
import { healthNotes } from '../sim/everyday-health';
import { fanPaths, fanPathDecision } from '../sim/fan-paths';
import './style.css';
import { choiceAftermath } from './choice-aftermath';
import { age, command, create, DOMAINS, JOBS, SECTORS, STUDENT_WORK_RULES, ENGINE_VERSION, JOURNAL_127_VERSION, JOURNAL_126_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION, PREVIOUS_THIRD_ENGINE_VERSION, PREVIOUS_FOURTH_ENGINE_VERSION, PREVIOUS_FIFTH_ENGINE_VERSION, PREVIOUS_SIXTH_ENGINE_VERSION, PREVIOUS_SEVENTH_ENGINE_VERSION, PREVIOUS_NINTH_ENGINE_VERSION, PREVIOUS_TENTH_ENGINE_VERSION, PREVIOUS_ELEVENTH_ENGINE_VERSION, PREVIOUS_TWELFTH_ENGINE_VERSION, PREVIOUS_THIRTEENTH_ENGINE_VERSION, PREVIOUS_FOURTEENTH_ENGINE_VERSION, WORKLOAD_VERSION, WORKPLACE_VERSION, STUDENT_VERSION, FAMILY_CHANGE_VERSION, PREVIOUS_VERSION, CONTEXT_VERSION, LEGACY_VERSION, household, replay, choiceReason, type Session, type Command, type Sector, type Domain } from '../sim/engine';
import { placeName } from './place-label';
import {randomBirth} from './random-birth';
import { chapterForSession, restartLife } from './life-chapters';
import { activeLifeSlot, savedLife, saveLife, replaceLife, resumeLife, type LifeSlot } from './life-slots';
import { lifeClosingLines } from './life-closing';
import { decisionHistory } from './decision-history';
import {familyCultureLabel,familyCultureChanges} from './family-culture';
import {workplaceLabel,workplaceOffer} from '../sim/workplace';
import {akbDetails} from './akb-life';
import {openAkbYearbook} from './akb-yearbook';
import { renderAnnualStatus, renderPocketBalance, renderEarlierJournal, renderFanDesk, renderLifeJournal, renderLog, renderSceneStrip, playerText, presentChoiceCost } from './annual-view';
import { formatLifeMoney } from '../sim/annual-life';
import { fanDesk, fanInvitationDue } from '../sim/fan-life';
import { beginPlayerJournal, monthsToNewYear } from '../sim/player-journal';
import { bindGrowthHistory, renderGrowthHistory } from './growth-history';
import {fandomLabel} from '../sim/akb-life';
import {akbMoment} from '../world/akb-moments-v108';
import {workloadDetails} from './workload';
import {workplaceDetails} from './workplace';
import {studentWorkSummary,studentWorkDetails} from './student-work';
import {resourceContext} from './resource-context';
import { decode, encode } from '../sim/save';

import { CUTOFF } from '../world/history';
import { SIMULATION_END } from '../world/akb-moments-v108';

import { SCENES, currentScene, paintScene, sceneDescription, type SceneId } from './scenes';

const root=document.querySelector<HTMLDivElement>('#app')!;
let session:Session|null=null, timer:ReturnType<typeof setInterval>|null=null, notice='',showSetup=false;
let scenePick:SceneId|'auto'='auto',birthCard=false,decisionOpen=true;
let speed=1, fanOpen=false;
let holdUntil=0;
const stepMs = 1100;
const clockPreference = 'otaku-life.clock.v1';
function clockSettings(): {playing: boolean; speed: number} {
  try {
    const stored = JSON.parse(localStorage.getItem(clockPreference) ?? '{}');
    return {playing: stored.playing !== false, speed: [1,2,4,8].includes(stored.speed) ? stored.speed : 1};
  } catch { return {playing:true,speed:1}; }
}
function rememberClock(): void {
  try { localStorage.setItem(clockPreference,JSON.stringify({playing:!!timer,speed})); } catch { /* Browser storage is optional. */ }
}

const stopForReading = () => { stop(); render(); };
const familyLabel={limited:'較緊絀',steady:'尚算穩定',comfortable:'較充裕'};
const arrangementLabel={standard:'原有工時',reduced:'減時／減薪',leave:'短暫停工／沒有工資'};
const esc=(value:unknown)=>playerText(String(value), session?.state).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

const stop=()=>{if(timer)clearInterval(timer);timer=null;};
let lifeSlot: LifeSlot = 'life';
try {lifeSlot = activeLifeSlot();const raw=savedLife(lifeSlot);if(raw){
  const stored=decode(raw);
  session=beginPlayerJournal(stored);
  if(session!==stored)replaceLife(session,lifeSlot);
}}catch(e){notice=`未能讀取存檔：${(e as Error).message}。原始存檔仍保留；可用備份或匯入其他存檔。`;}
function save():void {if(!session)return;try{saveLife(session, lifeSlot);}catch{notice='瀏覽器未能儲存（權限或空間不足）。本頁仍可繼續；請匯出存檔，避免重新整理後遺失。';}}
const aftermath = new WeakMap<Session, string>();
function aftermathPanel(): string {
  const message = session && aftermath.get(session);
  return message ? '<p class="choice-aftermath" role="status">' + esc(message) + '</p>' : '';
}
function act(input: Command): void {
  if (!session) return;
  try {
    const before = session.state;
    session = command(session, input);
    if (input.type==='advance' && session.state.annual) {
      if (before.annual?.year !== session.state.annual.year) holdUntil = Date.now() + 3000/speed;
      if (fanInvitationDue(session.state,before.date)) fanOpen=true;
    }
    if (input.type === 'choose') {
      aftermath.set(session, choiceAftermath(before, session.state, input.id));
      const selected = before.pending?.choices.find(c => c.id === input.id);
      if (session.state.annual && (input.id === 'akb-buy' || input.id === 'akb-echo' || selected?.effect.joinFan || selected?.effect.akb?.type === 'member_focus')) {
        fanOpen = true;
      }
    }
    if (input.type === 'choose' || input.type === 'fanAction') holdUntil = Date.now() + 5500;
    notice = '';
    save();
    render();
    if (!timer && !fanOpen) {
      const selector = session.state.pending ? 'button.choice:not(:disabled)' : '#next';
      document.querySelector<HTMLButtonElement>(selector)?.focus({preventScroll: true});
    }
  } catch (error) {
    stop();
    notice = (error as Error).message;
    render();
  }
}
function shell(body:string):string {return `<div class="page"><header class="topbar"><a class="brand" href="/" aria-label="AKB48 オタクの一生"><b class="brand-mark">48</b><span class="brand-copy"><strong>Tool48</strong><small>AKB48 オタクの一生</small></span></a>${session&&!showSetup?`<div class="clock"><strong>${age(session.state)}<small>歲</small></strong><span>${session.state.date}<br>${fanOpen?'正在整理推し活':session.state.pending?'等你選擇':timer?'時間正在前進':'時間已暫停'}</span></div><nav class="time-controls" aria-label="人生時間控制">${!session.state.ended?`<button id="auto" aria-pressed="${!!timer}">${timer?'❚❚ 暫停':'▶ 繼續計時'}</button><details class="clock-speed"><summary>${speed}× 速度</summary><div class="speed-controls" role="group" aria-label="時間速度">${[1,2,4,8].map(n=>`<button data-speed="${n}" aria-pressed="${speed===n}">${n}×</button>`).join('')}</div></details><button class="primary" id="next" ${session.state.pending?'disabled':''}>下一年 →</button><button id="month" ${session.state.pending?'disabled':''}>過一個月</button>`:''}<button id="open-life" aria-controls="life-details">家人與生活</button><button id="open-save" aria-controls="save-details">⋯ 存檔</button></nav>`:`<span class="badge">人生手記 · v${ENGINE_VERSION.replace('growth-','')}</span>`}</header>${notice?`<p class="notice" role="status">${esc(notice)}</p>`:''}${body}<footer><details><summary>關於這段人生與資料來源</summary><p>有史實支持的虛構人生 · 非 AKB48 官方遊戲。生活數值、出生年代及地域權重由遊戲設定。部分健康經歷參考人口研究，出現在哪一頁亦視乎主角的年齡、選擇和行程。${!session || [ENGINE_VERSION,JOURNAL_127_VERSION,JOURNAL_126_VERSION].includes(session.state.version) ? "日曆延伸至 " + SIMULATION_END + "，年末活動依已公布的日程推演。" : "這一生使用的歷史日曆截至 " + CUTOFF + "。"}</p><p>地域：<a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>，現行名稱作參考；當年行政歸屬與完整地方名單仍待核實。</p></details><span>Tool48 · 每一次選擇，慢慢成為你的一生。</span></footer></div>`;}
function setup():string {
 return `<main class="setup"><h1>AKB48<br><span>オタクの一生</span></h1><p class="intro">你會在同學的閒談中認識 AKB48，還是在多年後的一場公演找到自己的推？</p><form id="birth-form"><div class="birth-actions"><button class="primary birth-button" type="submit">開始人生 · 隨機出生 →</button></div><p class="random-note">出生時才揭曉你在哪一年、哪個地方長大。</p><label class="check"><input name="healthStories" type="checkbox">加入較沉重的健康經歷（住院、長期患病或告別）。一般小病和日常視覺差異仍會出現。</label>${session?'<button type="button" id="return-game">返回目前人生</button>':''}</form><p class="hint">出生年份為 1960 至 2012 年。按公開受眾資料估算，約六成機會在日本出生。日本町域採用現行地名。</p>${!session?`<details><summary>讀取已有的人生</summary><div class="save-actions"><label class="file-button">匯入存檔<input id="recover-import" type="file" accept="application/json,.json"></label><button id="recover-backup">讀取上一次人生備份</button><button id="download-original">下載瀏覽器原始存檔</button>${otherSlotButton()}</div></details>`:''}</main>`;
}
function restartLabel(): string {
  return session && chapterForSession(session) ? '從這個片段重新選擇' : '從同一個出生起點重新選擇';
}
function otherSlotButton(): string {
  const other = lifeSlot === 'life' ? 'chapter' : 'life';
  try {
    return savedLife(other) ? `<button type="button" id="resume-other-life">${other === 'life' ? '返回原來的人生' : '繼續上次的人生片段'}</button>` : '';
  } catch { return ''; }
}
function installLife(next: Session, target: LifeSlot): void {
  next = beginPlayerJournal(next);
  fanOpen = false;
  stop();
  replaceLife(next, target);
  lifeSlot = target;
  session = next;
}
function importedSlot(game: Session): LifeSlot {
  return chapterForSession(game) ? 'chapter' : 'life';
}
function savePanel():string {return `<details id="save-details"><summary>存檔與重玩</summary><div class="save-actions"><button id="export">匯出存檔</button><label class="file-button">匯入存檔<input id="import" type="file" accept="application/json,.json"></label><button id="backup">讀取上一次人生備份</button><button id="replay">驗證完整重播</button><button id="restart">${restartLabel()}</button>${otherSlotButton()}<button id="new-life">另開一個人生</button></div><p class="hint">每次操作自動儲存在本瀏覽器。另開人生前保留備份；重要人生請另外匯出。</p></details>`;}
function openNewLifeSetup():void {stop();showSetup=true;render();window.scrollTo(0,0);document.querySelector<HTMLButtonElement>('.birth-button')?.focus({preventScroll:true});}
function restartSameLife(): void {
  stop();
  try {
    const next = restartLife(session!);
    installLife(next, lifeSlot);
    birthCard = !chapterForSession(next);
    decisionOpen = true;
    if(!birthCard)startAuto();
    notice = birthCard ? '已回到同一個出生起點。' : '已回到這段人生的第一個抉擇。';
    render();
    document.querySelector<HTMLButtonElement>(birthCard ? '#begin-life' : 'button.choice:not(:disabled)')?.focus({preventScroll:true});
  } catch (error) {
    notice = (error as Error).message;
    render();
  }
}
function decision():string {
  const s=session!.state,p=s.pending;if(!p)return '';const context=resourceContext(s);
  const history = decisionHistory(p, s.date);
  const historyDetails = history ? `<details class="event-sources">
    <summary>事件日期</summary>
    <dl class="compact-dl">${history.dates.map(([label, date]) => `<dt>${esc(label)}</dt><dd>${esc(date)}</dd>`).join('')}</dl>
    ${history.summary ? `<p class="hint">${esc(history.summary)}</p>` : ''}

  </details>` : '';
  const schedule=p.akb?.pool?.schedule??[];
  const sessionChoices=p.choices.filter(c=>c.id.startsWith('apply-session-set:'));
  const useSessionPicker=schedule.length>4&&schedule.length<=8&&sessionChoices.length>0;
  const maxSelectable=sessionChoices.reduce((max,c)=>Math.max(max,c.id.slice('apply-session-set:'.length).split('-').length),0);
  const choiceRows=useSessionPicker?p.choices.filter(c=>!c.id.startsWith('apply-session-set:')):p.choices;
  const sessionPicker=useSessionPicker?`<fieldset class="session-picker"><legend>挑選要申請的場次</legend><p>目前班表與生活容量最多容許 ${maxSelectable} 場。每場抽選率及獨立性均是遊戲假設；同日午場、夜場可分開選。</p><div class="session-picker-options">${schedule.map((session,index)=>`<label class="session-pick" for="session-pick-${index+1}"><input id="session-pick-${index+1}" type="checkbox" data-session-pick value="${esc(session)}"><span><strong>${esc(p.akb!.pool!.sessionLabels?.[session]??session)}</strong></span></label>`).join('')}</div><p id="session-picker-status" class="session-picker-status" role="status" aria-live="polite">尚未選擇場次。</p><button type="button" class="primary" id="session-picker-submit" disabled>先選擇場次</button></fieldset>`:'';
  return `<section class="panel inline-decision" id="decision-dialog" aria-labelledby="decision-title" aria-describedby="decision-story"><div class="dialog-meta"><span>此刻的抉擇</span><span>${age(s)} 歲 · ${s.date.slice(0,4)} 年</span><button id="defer-decision" aria-label="收起抉擇，先看看生活">先看看生活 ↓</button>${s.annual && fanDesk(s)?'<button type="button" id="decision-fan">推し活</button>':''}</div><section class="decision"><h2 id="decision-title">${esc(p.title)}</h2><p id="decision-story">${esc(p.text)}</p>${p.rule==='career'?`<div class="career-filters"><label>工作方向<select id="career-focus"><option value="any" ${s.careerFocus==='any'?'selected':''}>按目前狀況提供機會</option>${Object.entries(SECTORS).map(([id,name])=>`<option value="${id}" ${s.careerFocus===id?'selected':''}>${name}</option>`).join('')}</select></label>${s.version!==LEGACY_VERSION?`<label>進修方向<select id="learning-focus">${Object.entries(DOMAINS).map(([id,name])=>`<option value="${id}" ${s.learningFocus===id?'selected':''}>${name}</option>`).join('')}</select></label>`:''}</div><p class="hint">最多三個符合年代、能力與體力的工作機會；轉換方向不會重抽同一組機會。</p>`:''}${sessionPicker}<div class="choices">${choiceRows.map((c,i)=>{const reason=choiceReason(s,c),sub=c.effect.career?`月入基準 ${formatLifeMoney(s,JOBS[c.effect.career].income)} · 工時負擔 ${JOBS[c.effect.career].hours}${s.version===ENGINE_VERSION||s.version===JOURNAL_127_VERSION||s.version===JOURNAL_126_VERSION||s.version===PREVIOUS_ENGINE_VERSION||s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION||s.version===PREVIOUS_THIRD_ENGINE_VERSION||s.version===PREVIOUS_FOURTH_ENGINE_VERSION||s.version===PREVIOUS_FIFTH_ENGINE_VERSION||s.version===PREVIOUS_SIXTH_ENGINE_VERSION||s.version===PREVIOUS_SEVENTH_ENGINE_VERSION||s.version===PREVIOUS_NINTH_ENGINE_VERSION||s.version===PREVIOUS_TENTH_ENGINE_VERSION||s.version===PREVIOUS_ELEVENTH_ENGINE_VERSION||s.version===PREVIOUS_TWELFTH_ENGINE_VERSION||s.version===PREVIOUS_THIRTEENTH_ENGINE_VERSION||s.version===PREVIOUS_FOURTEENTH_ENGINE_VERSION?' · '+workplaceLabel(workplaceOffer(s.config.seed,s.date,c.effect.career)):''}`:c.effect.peak==='request'?`${s.workload?.active?.support==='available'?'目前可分攤 · 下月生效':'目前難配合 · 今次未獲同意'} · 商量 1 小時`:c.id==='peak-reduced'?'月入約75% · 減時安排':c.effect.roster==='request'?`${s.workplace?.negotiation==='open'?'目前可配合 · 下月生效':'目前難配合 · 今次未獲同意'} · 商量 1 小時`:c.effect.roster==='original'?'下月返回原排班 · 收入不變':c.effect.studentWork===true?`有參與才月入 ${formatLifeMoney(s,STUDENT_WORK_RULES.income)} · 每月 ${STUDENT_WORK_RULES.hours} 小時`:c.effect.studentWork===false?'停止往後安排 · 本月收支保留':c.effect.training?`材料 ${formatLifeMoney(s,6)} · 每個參與月 ${formatLifeMoney(s,2)}／4 小時`:presentChoiceCost(s,c);return `<button class="choice" data-choice="${esc(c.id)}" ${reason?'disabled':''}><span class="choice-number" aria-hidden="true">${i+1}</span><span class="choice-copy"><strong>${esc(c.label)}</strong><small>${esc(sub)}</small>${reason?`<em>${esc(reason)}</em>`:''}</span></button>`;}).join('')}</div>${historyDetails}${context.length?`<details class="resource-context" ><summary>目前資源限制${(p.rule==='workload_review'&&context.length>1)||p.akb?' · '+context.map(n=>esc(n.title)).join(' · '):''}</summary>${context.map(n=>`<p><strong>${esc(n.title)}</strong><br>${esc(n.text)}</p>`).join('')}</details>`:''}<details class="choice-explanations"><summary>查看各選項的花費與影響</summary><dl>${choiceRows.map(c=>`<dt>${esc(c.label)}</dt><dd>${esc(c.description)}</dd>`).join('')}</dl>${useSessionPicker?'<p>上方場次選擇會依現有容量產生有效組合；不會把不支援的場次送入抽選。</p>':''}</details><details><summary>為甚麼遇見這個選擇？</summary><ul>${p.causes.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></details></section></section>`;
}
function birthReceipt():string {
  const s=session!.state;
  return `<dialog id="birth-dialog" aria-labelledby="birth-title"><div class="dialog-meta"><span>出生登記</span><span>${s.origin.birthDate}</span></div><section class="birth-receipt"><div class="eyebrow">你的人生，從這裡開始</div><h2 id="birth-title">${esc(placeName(s.origin.birthplace))}</h2><dl><dt>出生年份</dt><dd>${s.config.birthYear} 年</dd><dt>家庭資源</dt><dd>${familyLabel[s.origin.family.resources]}</dd><dt>照顧結構</dt><dd>${{shared:'共同照顧',single_guardian:'主要照顧者一人',extended:'大家庭協作'}[s.origin.family.structure]}</dd><dt>日常支援</dt><dd>${s.health.supportNeeds?'成長需要較多支援':'一般支援需要'}</dd>${s.familyCulture?.presentAtBirth?'<dt>家人的興趣</dt><dd>有人關注 AKB48；你的喜好仍待形成</dd>':''}</dl><p>你還沒有固定興趣、強項或工作。這個起點，會在日子裡慢慢展開。</p><button class="primary" id="begin-life">開始這一生 →</button></section></dialog>`;
}
function everydayNotebook(s:Session['state']):string{
  if(!s.annual || !hasEveryday(s.version))return '';
  const contacts=giftContacts(s),memories=s.annual.gifts?.records??[],notes=healthNotes(s);
  if(!contacts.length && !memories.length && !notes.length)return '';
  const gift=regionalGift(s);
  const buttons=contacts.map(p=>`<button type="button" data-visit-gift="${esc(p.id)}" ${s.pending?'disabled':''}>想起${esc(p.name)}</button>`).join('');
  const memory=memories.at(-1);
  return `<details class="panel" id="everyday-notebook"><summary>人情往來與生活習慣</summary>
    ${contacts.length?`<p>附近有${esc(gift.parcel)}。想帶給誰，或留個下午見面？</p>${buttons}${s.pending?'<p class="hint">回應眼前的選擇後便可相約。</p>':''}`:''}
    ${memory?`<p>${esc(memory.reply??memory.line)}</p>`:''}
    ${notes.map(n=>'<p>'+esc(n)+'</p>').join('')}</details>`;
}
function encountersPanel(s:Session['state']):string {
  const offers=experienceInvitations(s),rows=s.annual?.experiences?.memories??[];
  if(!offers.length && !rows.length)return '';
  const buttons=offers.map(o=>`<button type="button" data-experience="${esc(o.id)}" ${s.pending?'disabled':''}>${esc(o.title)} · ${esc(o.place)}</button>`).join('');
  const recent=rows.slice(-3).reverse().map(r=>`<p><strong>${esc(r.date.slice(0,4))} · ${esc(r.actor.name)}</strong>　${esc(r.label)}<br>${esc(r.recalled?r.echo:r.text)}</p>`).join('');
  return `<details class="panel" id="experience-notes"><summary>際遇與舊事</summary>${buttons}${s.pending && offers.length?'<p class="hint">回應眼前的選擇後，就可以赴約。</p>':''}${recent}</details>`;
}
function renderFanPathNotes(s:Session['state']):string {
  if(s.version!==ENGINE_VERSION || !s.annual)return '';
  const records=s.annual.fanPaths?.records;
  const items=fanPaths(s.version).flatMap(path=>{
    const record=records?.[path.id];
    if(record?.phase==='declined')return [];
    const invitation=fanPathDecision(s,path.id);
    if(!record && !invitation)return [];
    const action=invitation ? `<button type="button" data-fan-path="${path.id}" ${s.pending?'disabled':''}>${record?'翻開這一頁':'聽聽這件事'}</button>`:'';
    return [`<li><strong>${esc(path.title)}</strong>${record?.memory?`<p>${esc(record.memory)}</p>`:''}${action}</li>`];
  });
  if(!items.length)return '';
  return `<details class="panel" id="fan-path-notes"><summary>最近牽掛的事</summary>${s.pending?'<p class="hint">回應眼前的選擇後，可以再翻開其他邀約。</p>':''}<ul>${items.join('')}</ul></details>`;
}
function endingReview(game:Session):string {
  const s=game.state;
  const lived=age(s),h=household(s),choiceCount=s.log.filter(l=>l.kind==='choice').length;
  const lead=(stats:Session['state']['interests'])=>{
    const top=Object.entries(stats).filter(([,value])=>value>0).sort((a,b)=>b[1]-a[1])[0];
    return top?`${DOMAINS[top[0] as Domain]} · ${top[1]}`:'仍在慢慢形成';
  };
  const lifeStage=lived<6?'幼年':lived<12?'學童':lived<18?'青少年':s.job?JOBS[s.job].name:s.education==='college'?'進修中':s.education==='work_path'?'探索工作方向':'人生轉折中';
  const work=s.job?JOBS[s.job].name:s.education==='college'?'進修中':s.education==='school'||s.education==='secondary'?'仍在求學':'尚未記錄固定工作';
  const firstChoice=s.log.find(l=>l.kind==='choice');
  const firstSourcedWorld=s.log.find(l=>l.kind==='world'&&l.sourceIds.length>0);
  const lastChoice=[...s.log].reverse().find(l=>l.kind==='choice');
  const excerpts:Session['state']['log']=[];
  for(const item of [firstChoice,firstSourcedWorld,lastChoice])if(item&&!excerpts.includes(item))excerpts.push(item);
  const firstMemory=s.akb?.memories[0],firstMoment=firstMemory?akbMoment(firstMemory.id):undefined;
  const firstYear=s.annual?.history[0];
  const journalReview=firstYear?`<div><dt>${firstYear.year} 年至今的儲蓄</dt><dd>${formatLifeMoney(s,firstYear.savings)} → ${formatLifeMoney(s,s.savings)}</dd></div>
    <div><dt>最後寫下的生活片刻</dt><dd>${esc(s.annual!.feeling)}</dd></div>`:'';
  const from=s.origin.birthplace,here=s.residence,moved=from.country!==here.country||from.prefecture!==here.prefecture||from.admin1!==here.admin1||from.admin2!==here.admin2||from.locality!==here.locality;
  const akbSummary=s.fan.aware?`${fandomLabel(s)} · ${s.fan.memories} 段追星記憶${firstMoment&&firstMemory?` · 最早記錄：${firstMoment.title}（${firstMemory.observed}）`:''}`:'截至資料日期，存檔未記錄到 AKB 接觸';
  return `<section class="panel life-review" aria-labelledby="life-review-title"><div class="section-label"><h2 id="life-review-title">回看這段人生</h2><span>${s.annual?.fanHousehold?.farewellDate?'家人收起手帳的一天':'截至'} ${esc(s.date)}</span></div><p class="review-intro">${esc(lifeClosingLines(game).join(''))}</p><dl class="review-grid">${journalReview}<div><dt>人生階段</dt><dd>${lived} 歲 · ${lifeStage}</dd></div><div><dt>從出生地到現在</dt><dd>${esc(placeName(from))}${moved?' → '+esc(placeName(here)):''}</dd></div><div><dt>家庭與工作</dt><dd>出生家境${familyLabel[s.origin.family.resources]} · 目前家庭${familyLabel[h.resources]} · ${work}</dd></div><div><dt>逐漸形成的興趣</dt><dd>${lead(s.interests)}</dd></div><div><dt>練出的強項</dt><dd>${lead(s.skills)}</dd></div><div><dt>AKB48與這段人生</dt><dd>${esc(akbSummary)}${s.akb?.visits.length?` · 模擬到場紀錄 ${s.akb.visits.length} 次`:''}</dd></div><div><dt>留下的日常紀錄</dt><dd>${s.log.length} 段生活／事件 · ${choiceCount} 次抉擇</dd></div></dl><div class="review-highlights"><h3>這份存檔留下的片段</h3>${excerpts.length?renderLog(excerpts,s):'<p class="hint">這段人生沒有可回放的日誌片段；略過與安靜度日同樣是有效的人生。</p>'}</div><div class="review-actions"><button id="ending-restart">${restartLabel()}</button><button class="primary" id="ending-new-life">另開一個人生</button><p class="hint">上一次的進度可以從存檔選單讀取。</p></div></section>`;
}
function game():string {
  const s=session!.state,a=age(s),p=s.pending,h=household(s),scene=scenePick==='auto'?currentScene(s):scenePick;
  const stage=a<6?'幼年':a<12?'學童':a<18?'青少年':s.education==='college'?'進修中':s.job?JOBS[s.job].name:'探索生活方向';
  const desk = s.annual && !s.ended ? fanDesk(s) : null;
  const fanMeetings=desk && fanOpen?experienceInvitations(s).filter(o=>isRegionalFanActivity(o.id)):[];
  const meetingButtons=fanMeetings.map(o=>`<button type="button" data-experience="${esc(o.id)}" ${p?'disabled':''}>${esc(o.title)}</button>`).join('');
  const fanControls = desk ? (fanOpen
    ? `<button id="close-fan-desk" type="button">收起推し活，返回人生紀錄 ↑</button>${renderFanDesk(s)}${meetingButtons}`
    : `<button type="button" class="fan-shortcut" id="open-fan-desk">我的推し活 → <small>${esc(desk.prompt)}</small></button>`) : '';
  const pendingControls = p ? (decisionOpen && !fanOpen ? decision()
    : `<button class="primary decision-shortcut" id="reopen-decision">${esc(p.title)} · 選擇 →</button>`) : '';
  const journalControls = `<div class="journal-controls ${p ? 'has-choice' : ''}">${decisionOpen&&!fanOpen ? pendingControls+(!p?fanControls:'') : fanControls+pendingControls}</div>`;
  const interests=Object.entries(s.interests).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  return `<main class="life-layout"><aside class="person-column" id="person"><section class="panel identity-panel"><div class="panel-ribbon"><span>人生紀錄 · ${esc(s.residence.country)}</span><span>${s.config.birthYear}</span></div><div class="identity-body"><div class="eyebrow">${stage}</div><h1>${a} 歲的你</h1><dl class="compact-dl"><dt>出生</dt><dd>${s.origin.birthDate}</dd><dt>出生地</dt><dd>${esc(placeName(s.origin.birthplace))}</dd><dt>現居</dt><dd>${esc(placeName(s.residence))}</dd><dt>出生家境</dt><dd>${familyLabel[s.origin.family.resources]}</dd><dt>工作</dt><dd>${s.job?JOBS[s.job].name+(s.annual?.careerTitle?' · '+s.annual.careerTitle:''):s.education==='college'?`在學${s.studentWork?.planned?'・已安排兼職':''}`:'尚未就業'}</dd></dl><span class="hint">地名以現行資料作參考</span></div></section>${renderAnnualStatus(s)}${savePanel()}</aside>
  <div class="story-column"><div class="journal-heading">${renderPocketBalance(s)}</div>${aftermathPanel()}${renderLifeJournal(s,journalControls)}${s.ended?endingReview(session!):''}${encountersPanel(s)}${everydayNotebook(s)}${renderFanPathNotes(s)}${renderSceneStrip(s,scene,scenePick!=='auto')}</div>
  <aside class="life-column"><details class="panel" id="life-details" open><summary>家人與生活</summary><dl><dt>目前家庭資源</dt><dd>${familyLabel[h.resources]}${h.change?' · 正在變動期間':''}</dd><dt>家庭照應</dt><dd>${h.careLoad} 小時／月</dd><dt>分擔家用</dt><dd>${formatLifeMoney(s,h.contribution)}／月，已計生活費</dd>${s.familyCulture?`<dt>家人的興趣</dt><dd>${familyCultureLabel(s.familyCulture)}<details><summary>一起留下的片刻</summary><p>共同接觸 ${s.familyCulture.sharedMoments} 次；童年印象 ${s.familyCulture.childhoodImpressions} 次。家人的喜好與你的選擇分開。</p>${familyCultureChanges(s.familyCulture)?`<p>${familyCultureChanges(s.familyCulture)}</p>`:''}</details></dd>`:''}${studentWorkSummary(s)?`<dt>在學兼職</dt><dd>${esc(studentWorkSummary(s)!)}<details id="student-work-details"><summary>看看兼職收支與安排</summary>${studentWorkDetails(s).map(t=>`<p>${esc(t)}</p>`).join('')}</details></dd>`:''}<dt>工作安排</dt><dd>${s.job?arrangementLabel[s.employment?.arrangement??'standard']:'尚未就業'}</dd>${workplaceDetails(s).length?`<dt>這個職場</dt><dd><details id="workplace-details"><summary>看看班表與協商條件</summary>${workplaceDetails(s).map(t=>`<p>${esc(t)}</p>`).join('')}</details></dd>`:''}${s.workload&&s.job?`<dt>短期工作負擔</dt><dd><details id="workload-details"><summary>${s.workload.active?'看看這段工作高峰':'看看短期工作紀錄'}</summary>${workloadDetails(s).map(t=>`<p>${esc(t)}</p>`).join('')}</details></dd>`:''}${s.akb?`<dt>AKB48與這段人生</dt><dd><details id="akb-life-details"><summary>${esc(fandomLabel(s))}</summary>${akbDetails(s).map(t=>`<p>${esc(t)}</p>`).join('')}</details></dd>`:''}<dt>班表空檔</dt><dd>${s.leave} 日／月</dd><dt>健康支援</dt><dd>${s.health.supportNeeds?(s.health.supportPlan?'已有支援安排':'需要重新安排'):'一般'}${s.health.temporaryUntil?' · 近期減少安排':''}</dd><dt>持續進修</dt><dd>${s.learning?`${DOMAINS[s.learning.domain]} ${s.learning.completed}/6 · ${{active:'可繼續',money:'預算不足暫停',time:'時間不足暫停',energy:'需要休息暫停'}[s.learning.status]}`:'目前沒有課程'}</dd></dl>${s.version===WORKLOAD_VERSION?'<p class="hint">舊版人生按 0.9 規則繼續；另開人生才使用新版規則。</p>':s.version===WORKPLACE_VERSION?'<p class="hint">舊版人生按 0.8 規則繼續；另開人生才使用新版規則。</p>':s.version===STUDENT_VERSION?'<p class="hint">舊版人生按 0.7 規則繼續；另開人生才使用新版規則。</p>':s.version===FAMILY_CHANGE_VERSION?'<p class="hint">舊版人生按 0.6 規則繼續；另開人生才使用新版規則。</p>':s.version===LEGACY_VERSION?'<p class="hint">舊版人生按 0.3 規則繼續；另開人生才使用新版規則。</p>':s.version===PREVIOUS_VERSION?'<p class="hint">舊版人生按 0.5 規則繼續；另開人生才使用新版規則。</p>':s.version===CONTEXT_VERSION?'<p class="hint">舊版人生按 0.4 規則繼續；另開人生才使用新版規則。</p>':''}</details><section class="panel"><h2>興趣與身邊的人</h2><p>${interests.length?interests.slice(0,3).map(([d])=>DOMAINS[d as Domain]).join(' · '):'興趣仍待成長中接觸'}</p><p class="hint">${s.friends.map(f=>`${esc(f.name)} · ${f.available?'有空檔':'忙著自己的生活'}`).join('<br>')||'持續的友情，也會在往後的日子慢慢建立。'}</p><details><summary>查看練習經驗</summary><dl class="compact-dl">${Object.entries(s.skills).map(([d,v])=>`<dt>${DOMAINS[d as Domain]}</dt><dd>${v}</dd>`).join('')}</dl></details></section>${s.annual?renderGrowthHistory(s):`<section class="panel year-map"><div class="section-label"><h2>走過的歲月</h2><span>一格 = 一歲</span></div><div class="year-cells" aria-label="已走過 ${a} 年">${Array.from({length:Math.max(24,a+1)},(_,i)=>`<span class="${i<a?'lived':i===a?'current':''}" title="${i}歲" aria-hidden="true"></span>`).join('')}</div></section>`}<details class="panel"><summary>場景與資料</summary><label>看看其他場景<select id="scene-select"><option value="auto">跟隨目前生活</option>${Object.entries(SCENES).map(([id,name])=>`<option value="${id}" ${scenePick===id?'selected':''}>${name}</option>`).join('')}</select></label><p class="hint">${sceneDescription(s,scene,scenePick!=='auto')}</p><p class="hint">所有協商結果、金額及機率都是遊戲假設。真實活動資格、完整歷史與醫療／經濟校準尚未完成。</p><details><summary>人生種子與版本</summary><p class="hint">${esc(s.config.seed)}<br>${s.version}</p></details></details></aside></main>${birthCard?birthReceipt():''}`;
}
function render():void {
  const focused=document.activeElement?.getAttribute('id');
  root.innerHTML=shell(!session||showSetup?setup():game());
  document.querySelector('#resume-other-life')?.addEventListener('click', () => {
    stop();
    try {
      const other = lifeSlot === 'life' ? 'chapter' : 'life';
      const restored = resumeLife(other);
      session = beginPlayerJournal(restored);
      if(session!==restored)replaceLife(session,other);
      fanOpen=false;
      lifeSlot = other;
      birthCard = false;
      decisionOpen = true;
      scenePick = 'auto';
      showSetup = false;
      notice = '已接續上次離開時的進度。';
    } catch (error) { notice = (error as Error).message; }
    render();
  });
  document.querySelector('#recover-import')?.addEventListener('change',async e=>{const file=(e.target as HTMLInputElement).files?.[0];if(!file)return;try{if(file.size>8_000_000)throw new Error('存檔過大');const restored=decode(await file.text());installLife(restored,importedSlot(restored));birthCard=false;decisionOpen=true;notice='已從檔案恢復人生。';render();}catch(error){notice=`恢復失敗：${(error as Error).message}。原始檔仍保留。`;render();}});
  document.querySelector('#recover-backup')?.addEventListener('click',()=>{try{const raw=savedLife(lifeSlot,true);if(!raw)throw new Error('未有上一份備份');const restored=decode(raw);installLife(restored,lifeSlot);birthCard=false;decisionOpen=true;notice='已從備份恢復人生。';render();}catch(error){notice=`恢復失敗：${(error as Error).message}。原始檔仍保留。`;render();}});
  document.querySelector('#download-original')?.addEventListener('click',()=>{const raw=savedLife(lifeSlot);if(!raw){notice='本瀏覽器未有存檔。';render();return;}const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='otaku-life-original-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  if(!session||showSetup){
    document.querySelector('#birth-form')!.addEventListener('submit',e=>{e.preventDefault();stop();const data=new FormData(e.target as HTMLFormElement);
      try{const next=create(randomBirth(crypto.randomUUID(),data.has('healthStories')));installLife(next,'life');showSetup=false;birthCard=true;decisionOpen=true;scenePick='auto';notice='';render();}
      catch(error){notice=(error as Error).message;render();}});
    document.querySelector('#return-game')?.addEventListener('click',()=>{showSetup=false;render();const target=session!.state.ended?'#ending-restart':session!.state.pending?'button.choice:not(:disabled)':'#next';document.querySelector<HTMLElement>(target)?.focus({preventScroll:true});});
    return;
  }
  const activeDialog=birthCard?document.querySelector<HTMLDialogElement>('#birth-dialog'):null;
  activeDialog?.showModal();
  bindGrowthHistory(session.state);
  enhanceMemberRosterSearch();
  enhanceSessionPicker();
  const earlier = document.querySelector<HTMLDetailsElement>('#earlier-log');
  earlier?.addEventListener('toggle', () => {
    const body = earlier.querySelector('div')!;
    if (earlier.open && !body.childElementCount) {
      body.innerHTML = renderEarlierJournal(session!.state);
    }
  });

  document.querySelector('#open-yearbook')?.addEventListener('click', () => {
    if (timer) { stop(); render(); }
    const state = session!.state;
    openAkbYearbook(state);
  });

  document.querySelector('#birth-dialog')?.addEventListener('cancel',()=>{birthCard=false;startAuto();render();});
  document.querySelector('#begin-life')?.addEventListener('click',()=>{birthCard=false;startAuto();render();window.scrollTo(0,0);});
  document.querySelector('#defer-decision')?.addEventListener('click',()=>{decisionOpen=false;render();document.querySelector<HTMLButtonElement>('#reopen-decision')?.focus({preventScroll:true});});
  document.querySelector('#reopen-decision')?.addEventListener('click',()=>{fanOpen=false;decisionOpen=true;render(); document.querySelector<HTMLElement>('#decision-title')?.scrollIntoView({block:'nearest'});});
  document.querySelector('#open-fan-desk, #decision-fan')?.addEventListener('click',()=>{fanOpen=true;render();document.querySelector<HTMLElement>('#fan-desk')?.scrollIntoView({block:'nearest'});});
  document.querySelector('#close-fan-desk')?.addEventListener('click',()=>{fanOpen=false;holdUntil=Date.now()+3000;render();});
  document.querySelectorAll<HTMLButtonElement>('[data-fan-action]').forEach(button=>button.addEventListener('click',()=>act({type:'fanAction', id:button.dataset.fanAction!})));
  for(const [button,panel]of [['#open-life','#life-details'],['#open-save','#save-details']])document.querySelector(button)?.addEventListener('click',()=>{if (timer) stopForReading();const target=document.querySelector<HTMLDetailsElement>(panel)!;target.open=true;target.scrollIntoView({block:'start',behavior:'smooth'});target.querySelector('summary')?.focus();});
  document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach(b=>b.addEventListener('click',()=>{const running=!!timer;stop();speed=Number(b.dataset.speed);if(running)startAuto();rememberClock();render();}));
  document.querySelectorAll<HTMLButtonElement>('[data-experience]').forEach(b=>b.addEventListener('click',()=>{
    decisionOpen=true;fanOpen=false;act({type:'visitExperience',id:b.dataset.experience!});
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-visit-gift]').forEach(b=>b.addEventListener('click',()=>{
    decisionOpen=true;fanOpen=false;act({type:'visitGift',person:b.dataset.visitGift!});
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-fan-path]').forEach(b=>b.addEventListener('click',()=>{
    decisionOpen=true;fanOpen=false;act({type:'visitFanPath',id:b.dataset.fanPath!});
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(b=>b.addEventListener('click',()=>{decisionOpen=true;act({type:'choose',id:b.dataset.choice!});}));
  const vignette = document.querySelector<HTMLCanvasElement>('#decision-scene');
  if (vignette) paintScene(vignette, session.state, currentScene(session.state));
  const canvas=document.querySelector<HTMLCanvasElement>('#life-scene');if(canvas)paintScene(canvas,session.state,scenePick==='auto'?currentScene(session.state):scenePick);
  document.querySelector('#scene-select')!.addEventListener('change',e=>{scenePick=(e.target as HTMLSelectElement).value as SceneId|'auto';render();});
  document.querySelector('#career-focus')?.addEventListener('change',e=>{stop();act({type:'careerFocus',sector:(e.target as HTMLSelectElement).value as Sector|'any'});});
  document.querySelector('#learning-focus')?.addEventListener('change',e=>{stop();act({type:'learningFocus',domain:(e.target as HTMLSelectElement).value as Domain});});
  document.querySelector('#next')?.addEventListener('click',()=>{fanOpen=false;decisionOpen=true;act({type:'advance',months:monthsToNewYear(session!.state.date)});});
  document.querySelector('#month')?.addEventListener('click',()=>{fanOpen=false;decisionOpen=true;act({type:'advance',months:1});});
  document.querySelector('#auto')?.addEventListener('click',()=>{
    if(timer){stop();rememberClock();render();return;}
    startAuto();rememberClock();render();
  });
  document.querySelector('#new-life')!.addEventListener('click',openNewLifeSetup);
  document.querySelector('#ending-new-life')?.addEventListener('click',openNewLifeSetup);
  document.querySelector('#restart')!.addEventListener('click',restartSameLife);
  document.querySelector('#ending-restart')?.addEventListener('click',restartSameLife);
  document.querySelector('#replay')!.addEventListener('click',()=>{stop();try{const rebuilt=replay(session!.initial,session!.commands,session!.state.version);if(encode(rebuilt)!==encode(session!))throw new Error('重播不一致');notice=`已驗證 ${session!.commands.length} 次操作：狀態、隨機計數器及時間線完全一致。`;render();}catch(e){notice=(e as Error).message;render();}});
  document.querySelector('#export')!.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([encode(session!)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`otaku-life-${session!.state.date}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  document.querySelector('#import')!.addEventListener('change',async e=>{stop();const file=(e.target as HTMLInputElement).files?.[0];if(!file)return;
    try{if(file.size>8_000_000)throw new Error('存檔過大');const next=decode(await file.text());installLife(next,importedSlot(next));birthCard=false;decisionOpen=true;notice='存檔已通過重播校驗並載入。';render();}catch(error){notice=`匯入失敗：${(error as Error).message}。目前人生沒有改動。`;render();}});
  document.querySelector('#backup')!.addEventListener('click',()=>{stop();try{const raw=savedLife(lifeSlot,true);if(!raw)throw new Error('未有上一份備份');const restored=decode(raw);installLife(restored,lifeSlot);birthCard=false;decisionOpen=true;notice='已讀取上一份備份。';render();}catch(e){notice=(e as Error).message;render();}});
  if(focused){const target=document.getElementById(focused);if(!activeDialog||activeDialog.contains(target))target?.focus({preventScroll:true});}
}
function enhanceSessionPicker():void {
  const pending=session?.state.pending,schedule=pending?.akb?.pool?.schedule;
  if(!pending||!schedule||schedule.length<=4||schedule.length>8)return;
  const sessionChoices=pending.choices.filter(c=>c.id.startsWith('apply-session-set:'));
  const maxSelectable=sessionChoices.reduce((max,c)=>Math.max(max,c.id.slice('apply-session-set:'.length).split('-').length),0);
  const button=document.querySelector<HTMLButtonElement>('#session-picker-submit');
  const status=document.querySelector<HTMLElement>('#session-picker-status');
  const inputs=[...document.querySelectorAll<HTMLInputElement>('[data-session-pick]')];
  if(!button||!status||!sessionChoices.length)return;
  const update=()=>{
    const selected=schedule.filter(value=>inputs.some(input=>input.value===value&&input.checked));
    inputs.forEach(input=>{input.disabled=!input.checked&&selected.length>=maxSelectable;});
    const id=`apply-session-set:${selected.map(value=>schedule.indexOf(value)+1).join('-')}`;
    const choice=sessionChoices.find(item=>item.id===id);
    button.disabled=!choice;
    if(choice){
      button.dataset.choice=id;
      const chance=choice.label.match(/至少一中 (.+)$/)?.[1];
      button.textContent=`申請所選 ${selected.length} 場${chance?` · 至少一中 ${chance}`:''}`;
      status.textContent=`已選：${selected.map(value=>pending.akb!.pool!.sessionLabels?.[value]??value).join('；')}。可行容量最多 ${Math.max(...sessionChoices.map(item=>item.id.slice('apply-session-set:'.length).split('-').length))} 場。`;
    }else{
      delete button.dataset.choice;
      button.textContent=selected.length?'這個組合超出目前容量':'先選擇場次';
      status.textContent=selected.length?'選取場次超出目前生活容量，請減少場數。':'尚未選擇場次。';
    }
  };
  inputs.forEach(input=>input.addEventListener('change',update));
  button.addEventListener('click',()=>{const id=button.dataset.choice;if(!id)return;act({type:'choose',id});});
  update();
}
function enhanceMemberRosterSearch():void {
  const pending=session?.state.pending;
  if(pending?.rule!=='akb_member_roster')return;
  const list=document.querySelector<HTMLElement>('.decision .choices');
  if(!list||list.querySelector('#member-roster-search'))return;
  const names=new Map<string,string>();
  for(const choice of pending.choices){
    const action=choice.effect.akb;
    if(action?.type==='member_focus')names.set(choice.id,`${choice.label} ${action.memberId}`.toLocaleLowerCase('ja'));
  }
  if(names.size<12)return;
  list.id='member-roster-choice-list';
  const input=document.createElement('input');
  input.id='member-roster-search';input.type='search';input.autocomplete='off';input.placeholder='輸入日文姓名或隊伍名稱';input.setAttribute('aria-controls',list.id);
  const label=document.createElement('label');label.htmlFor=input.id;label.textContent='在名單中搜尋';label.append(input);
  const status=document.createElement('p');status.className='member-roster-count';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const search=document.createElement('div');search.className='member-roster-search';search.append(label,status);list.before(search);
  const rows=[...list.querySelectorAll<HTMLButtonElement>('[data-choice]')].filter(button=>names.has(button.dataset.choice??''));
  for(const row of rows)row.dataset.memberSearch=names.get(row.dataset.choice!)!;
  const update=()=>{
    const query=input.value.trim().toLocaleLowerCase('ja');let visible=0;
    for(const row of rows){const matches=!query||row.dataset.memberSearch!.includes(query);row.hidden=!matches;if(matches)visible++;}
    status.textContent=query?`符合 ${visible}／${rows.length} 位成員；延期與略過選項仍可使用。`:`共 ${rows.length} 位成員；延期與略過選項仍可使用。`;
  };
  input.addEventListener('input',update);update();
}
function startAuto():void {
  stop();
  timer=setInterval(()=>{
    if(!session||session.state.ended){stop();render();return;}
    if(birthCard||showSetup||fanOpen||document.hidden||session.state.pending||Date.now()<holdUntil)return;
    if(document.querySelector('dialog[open], .clock-speed[open], #growth-history[open], #life-log details[open], #save-details[open], .wallet-notes[open]'))return;
    decisionOpen=true;
    act({type:'advance',months:1});
  },stepMs/speed);
}
const restoredClock=clockSettings();
speed=restoredClock.speed;
if(session&&!session.state.ended && restoredClock.playing)startAuto();
render();

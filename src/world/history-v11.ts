import claims from '../../data/research/2026-10-23/claims.json';
import sources from '../../data/research/2026-10-23/sources.json';
export const WORLD_VERSION = 'research-2026-10-23-r01';
export const CUTOFF = '2026-10-23';
export const AKB_START = '2005-12-08';
export type WorldFact = {id:string; date:string; available:string; text:string; sourceIds:string[]; type:'historical_fact'|'public_statement'};
// Conservative knowledge dates only. Other verified claims remain archive-only where timing is unresolved.
const dates: Record<string,string> = {C001:'2020-11-15', C002:'2024-03-18', C014:'2011-07-20', C018:'2020-10-11'};
export const WORLD_FACTS: readonly WorldFact[] = claims.filter(c=>c.verification_status==='verified_official' && c.id in dates).map<WorldFact>(c=>({
  id:c.id, date:c.event_date!, available:dates[c.id],
  text:c.id==='C014'?'官方公告 HTV 預定於 2011-08-12 播映《マジすか学園》（只是播出計劃）。':
    c.id==='C018'?'2020 年指定延期活動的線上お話し會及配信公告已見 10/11 修訂；參加有指定券及登記條件，不能視為人人可參加。':c.paraphrase_zh,
  sourceIds:c.source_ids, type:c.claim_type==='PUBLIC_STATEMENT'?'public_statement':'historical_fact'
})).sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export function factsBetween(from:string,to:string): WorldFact[] {return WORLD_FACTS.filter(f=>f.available>from && f.available<=to);}
export function sourceLink(id:string): {url:string;title:string} | undefined {return sources.find(s=>s.source_id===id);}

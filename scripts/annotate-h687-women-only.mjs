import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=(...parts)=>path.join(root,...parts);
const stamp='2026-11-22';
const sourcesPath=p('data/research/2026-10-25-akb-milestones/sources.json');
const eventsPath=p('data/research/2026-10-25-akb-milestones/events.json');
const sources=JSON.parse(fs.readFileSync(sourcesPath,'utf8'));
const events=JSON.parse(fs.readFileSync(eventsPath,'utf8'));
const ids=['AKB15-S01','AKB15-S25','AKB15-S2131','AKB15-S2132','AKB15-S2133','AKB15-S2134'];
for(const id of ids){
  const source=sources.find(row=>row.id===id);
  if(!source)throw new Error(`Missing existing source ${id}; do not create a duplicate in this annotation pass.`);
  source.retrieved_at=stamp;
  source.last_rechecked_at=stamp;
  source.last_recheck_note=id==='AKB15-S01'
    ?'Directly reopened the current official retrospective Chronicle. It lists the June 3 first women-only performance and says monthly women-only shows were decided from this point; keep this retrospective separate from what a 2007 player knew.'
    :id==='AKB15-S25'
      ?'Directly reopened the dated 2007-06-04 official post-event blog. It confirms the prior-day performance, organizer-prepared penlight/mix guidance, an attributed survey summary with unknown denominator, Chocolove after-show notes, and a Second Life Chocolove House access path.'
      :id==='AKB15-S2131'
        ?'Directly reopened the official application notice. It gives the June 3 13:00 date, email method, May 27 24:00 deadline, May 28 result date and Team K / 中西里菜 wording; the page body does not display an exact publication date.'
        :id==='AKB15-S2132'
          ?'Directly reopened the official notice. It says reservations exceeded theater capacity, offers a cafe-space monitor and describes media recording as planned; no applicant count, odds, outlet or completed broadcast is given.'
          :id==='AKB15-S2133'
            ?'Directly reopened the official day-of access notice. It gives the 12:20 ticket deadline, cancellation-wait number and 12:30 order, cafe-monitor fallback and women-only eighth-floor hours; no ticket price, seat count or cancellation probability is given.'
            :'Directly reopened the BARKS event report. It names the three Chocolove performers and two songs at the second encore; the article page has no exact date and its「300人もの」is an un-audited media estimate.';
  source.retrieval_status=`Directly reopened 2026-11-22; ${source.last_recheck_note}`;
}
const event=events.find(row=>row.id==='akb-women-only-theater-performance-2007-06-03');
if(!event)throw new Error('Expected existing June 3 event row not found; do not add a parallel event.');
event.playability='runtime_code_wired_unverified; the application result, travel choice, selected-ticket attendance, cancellation-wait attempt, cafe monitor and later virtual-world access are optional fictional player routes. The draw and abstract game costs are not official historical odds or prices.';
event.narrative_design_candidate??=event.narrative??{};
event.narrative_design_candidate.implementation_status='runtime_code_wired_unverified';
event.narrative_design_candidate.runtime_slice='H687';
event.narrative_design_candidate.source_backed_trigger='The official source gives an application deadline, result date, scheduled performance and next-day recap. The original posting date and individual access remain unknown; the runtime uses a clearly labelled last-chance exposure window as game fiction.';
event.narrative_design_candidate.game_assumptions={selection_chance:'4% existing theatre parameter; GAME_ASSUMPTION, not historical odds',ticket_cost:'3 game life units; abstract game cost, not a sourced 2007 price',travel_time:'existing residence-based game resource model, not a historical fare or approved leave'};
event.narrative_design_candidate.consequence_boundaries=[
  'Do not interpret the 4% sample rate as an official draw probability; applications exceeded capacity but no denominator or odds are reported.',
  'Do not infer detailed gender/identity screening rules or assign an eligibility attribute to the player.',
  'Only three Chocolove performers are named for the second encore; no complete Team K stage roster is inferred.',
  'An attempt to join the cancellation queue is not a ticket or attendance result; cafe-monitor viewing is a separate fictional route.',
  'The official recording announcement is a plan only; no broadcast or preserved video is established.',
  'The Second Life route records a player check or attempt, never a successful login, full performance viewing, or member chat.'
];
fs.writeFileSync(sourcesPath,`${JSON.stringify(sources,null,2)}\n`,'utf8');
fs.writeFileSync(eventsPath,`${JSON.stringify(events,null,2)}\n`,'utf8');
console.log(JSON.stringify({rechecked_sources:ids.length,event_rows_added:0,source_rows_added:0,claim_rows_added:0,event_status:event.playability},null,2));

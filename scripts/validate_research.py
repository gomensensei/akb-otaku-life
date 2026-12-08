"""Validate the actual research packet; this is not a simulation/game test suite."""
import csv
import hashlib
import json
import re
from datetime import date
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'data/research/2026-10-23'
def load(name): return json.loads((OUT/name).read_text(encoding='utf-8'))
results=[]
def check(name, fn):
 try:
  fn();results.append({'check':name,'status':'PASS'})
 except Exception as e:
  results.append({'check':name,'status':'FAIL','reason':str(e) or type(e).__name__})
def require(value, reason):
 if not value: raise AssertionError(reason)
sources=load('sources.json'); claims=load('claims.json'); episodes=load('media-samples.json')
stories=load('story-designs.json'); points=load('starting-point-examples.json'); geo=load('geo-presets.research.json')
src={s['source_id']:s for s in sources}

def identities():
 for name,rows,key in [('sources',sources,'source_id'),('claims',claims,'id'),('episodes',episodes,'id'),('stories',stories,'id'),('points',points,'id')]:
  require(len({r[key] for r in rows})==len(rows),name+' duplicate IDs')
 for r in claims+episodes:
  require(bool(r['source_ids']) and all(s in src for s in r['source_ids']),'missing source reference')
check('unique_ids_and_source_references',identities)

def provenance():
 for c in claims:
  if c['verification_status']=='verified_official':
   require(all(src[s]['retrieval_status']=='body_reviewed' for s in c['source_ids']),'unread original promoted to verified')
   require(all(src[s]['source_type'] in ('official_primary','broadcaster_primary','organizer_primary') for s in c['source_ids']),'nonofficial verification label')
  if c['verification_status']=='corroborated': require(len(c['source_ids'])>=2,'one-source corroboration')
  if c['verification_status']=='testimony': require(all(src[s]['source_type']=='fan_testimony' for s in c['source_ids']),'testimony provenance')
check('no_index_or_single_source_promotion',provenance)

def blocked():
 queue=load('research_queue.json');qids={x.get('source_id') for x in queue}
 for s in sources:
  if '503' in s['retrieval_status'] or 'timeout' in s['retrieval_status']:
   require(s['source_id'] in qids,'unavailable source omitted from queue: '+s['source_id'])
 for q in queue: require(q['status']!='verified_absent','outage marked absent')
check('unavailable_sources_remain_unknown',blocked)

def dates():
 for c in claims:
  if c.get('event_date'): require(date.fromisoformat(c['event_date'])<=date(2026,10,23),'claim beyond research cutoff')
  if c.get('announced_at'): date.fromisoformat(c['announced_at'])
 w={c['id']:c for c in claims}
 require(w['C005']['announced_at']=='2024-08-21' and w['C005']['event_date']=='2024-08-27','announcement/effective date conflation')
 require(w['C005']['valid_from_timestamp']!=w['C006']['valid_from_timestamp'],'service/posting times conflated')
check('date_precision_and_service_boundaries',dates)

def cohort():
 c=next(x for x in claims if x['id']=='C002')
 require(len(c['member_names'])==5 and '花田藍衣' in c['member_names'],'original cohort changed')
 c=next(x for x in claims if x['id']=='C004')
 require(c['departure_type']=='contract_terminated' and c['verification_status']=='unverified','type or review status changed')
check('cohort_and_departure_research_contract',cohort)

def media():
 require(len(episodes)==15,'unexpected sample count')
 require(all(e['episode_no'] is None and e['actual_datetime_jst'] is None for e in episodes),'invented episode number or midnight conversion')
 require(all(not e['exposure_ready'] and e['regional_availability_status']=='not_researched' for e in episodes),'archive automatically playable')
check('media_samples_not_complete_exposure_records',media)

def geography():
 require(sum(geo['weights'].values())==geo['total_weight_units']==1000000,'geo weights do not sum')
 require(all(type(v) is int and v>=0 for v in geo['weights'].values()),'invalid integer weight')
 require(geo['evidence_level']=='game_assumption' and geo['not_for_mode']=='WORLD_PERSON','assumption labelled as population statistic')
 require(geo['runtime_ready'] is False and geo['child_weights'] is None,'unresolved grouped country runnable')
 require(sum(geo['exploratory_group_weights'].values())==1000000,'exploratory total')
check('geo_research_weights_and_unresolved_groups',geography)

def nonlinear():
 require({x['id'] for x in stories}=={f'F{i:02}' for i in range(1,18)},'seed audit coverage')
 for s in stories:
  require(len(set(s['possible_directions']))>=3,'fewer than three distinct possibilities')
  require(all(s[k] for k in ('no_trigger_case','cross_theme_case','reversal_or_recovery')),'missing nonlinear boundary')
  require(not s['trajectory_assignment'] and not s['exhaustive_story_catalog'],'fixed biography route')
  require(s['implementation_status']=='not_implemented' and s['test_status']=='not_run','design called implementation')
check('seeds_are_counterexample_tests_not_routes',nonlinear)

def starts():
 require(len(points)==40,'starting-point example count')
 require(len(load('starting-point-dimensions.json')['axes'])==7,'axis count')
 for p in points:
  require(p['selected_life_script'] is None and p['assigned_ending'] is None and not p['forces_fandom'],'starting point locks fate')
  require(p['story_origin']=='composite_fiction' and p['person_exists_in_real_world'] is False,'invented origin presented as person')
  require(p['birth_region'] not in geo['group_ids'] and p['residence_region'] not in geo['group_ids'],'sampling group used as nationality')
  if p['age_years_at_start']==0: require(p['occupation'] is None and p['interest'] is None,'adult attributes assigned to infant')
  if p['start_year']<2005: require(p['possible_encounter'] is None,'AKB exposure before cutoff')
 require(any(p['birth_region']!=p['residence_region'] for p in points),'migration dimension collapsed')
check('multidimensional_origins_and_age_consistency',starts)

def coverage():
 rows=list(csv.DictReader((OUT/'coverage_manifest.csv').open(encoding='utf-8-sig')))
 require(len(rows)==264 and len({(r['year'],r['category']) for r in rows})==264,'year/module grid')
 require({int(r['year']) for r in rows}==set(range(2005,2027)),'year missing')
 require(all(r['expected_count']=='unknown' for r in rows),'invented denominator')
 require(all(int(r['verified_official_count'])<=int(r['collected_count']) for r in rows),'verification exceeds collection')
check('coverage_denominators_and_counts',coverage)

def inputs():
 r=load('spec-current-reviewed.json')
 for f in r['files']:
  if f['path']=='TASKS.md': continue  # This session appends progress/checklist notes after the reviewed revision.
  require(hashlib.sha256((ROOT/f['path']).read_bytes()).hexdigest()==f['sha256'],'owner input changed after review: '+f['path'])
check('owner_input_revision_preserved',inputs)

def links():
 for file in ['RESEARCH_REPORT.md','STARTING_POINTS.md','STORY_COUNTEREXAMPLES.md','docs/adr/0001-research-to-simulation.md']:
  p=ROOT/file
  for target in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
   if not target.startswith(('http:','https:','#')): require((p.parent/target.split('#')[0]).exists(),'broken link '+file+' '+target)
check('research_document_links',links)

result={'scope':'research artifacts only; not game/Monte Carlo/save-replay tests','checks':results,
 'passed':sum(x['status']=='PASS' for x in results),'failed':sum(x['status']=='FAIL' for x in results)}
(OUT/'validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result,ensure_ascii=False))
raise SystemExit(bool(result['failed']))

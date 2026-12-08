"""Collect actual reports. Does not run tests or promote source claims."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(path):return json.loads((ROOT/path).read_text(encoding='utf-8-sig'))
unit=read('output/unit-results.json');audit=read('output/simulation-audit.json');geo=read('data/geography/manifest.json');assets=read('output/scene-asset-report.json')
jobs=re.findall(r'^  ([a-z]+):job\(', (ROOT/'src/sim/jobs.ts').read_text(encoding='utf-8'),re.M)
def browser(path):
    data=(ROOT/path).read_text(encoding='utf-8-sig');match=re.search(r'### Result\s*\n([^\n]+)',data)
    if not match:raise ValueError('No successful result: '+path)
    return json.loads(match.group(1))
smoke=browser('output/browser-smoke.log');life=browser('output/browser-lifecycle.log');scenes=browser('output/browser-scenes.log');recovery=browser('output/browser-geography-recovery.log')
def luminance(color):
    vals=[int(color[i:i+2],16)/255 for i in (1,3,5)]
    vals=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in vals]
    return sum(c*w for c,w in zip(vals,[.2126,.7152,.0722]))
def contrast(f,b):
    a,c=sorted([luminance(f),luminance(b)])
    return round((c+.05)/(a+.05),2)
summary={'batch':'R02','version':'0.3.0','scope':'Current local playable prototype; full historical collection and life simulation remain incomplete',
 'engine':{'tests_total':unit['numTotalTests'],'tests_passed':unit['numPassedTests'],'tests_failed':unit['numFailedTests'],'country_samples_per_preset':100000,'presets_tested':2,'smoke_seed_count':audit['seeds'],'simulated_lives':audit['count'],'unique_choice_trajectories':audit['uniqueChoiceTrajectories'],'reached_rules':audit['reachedRules'],'unreached_rules':audit['unreachedRules']},
 'jobs':{'catalog_count':len(jobs),'seen_in_smoke':len(audit['jobs']),'not_seen_in_smoke':sorted(set(jobs)-set(audit['jobs']))},
 'geography':{'country_region_count':len(geo['counts']),'japan_prefectures':47,**geo['totals'],'historical_administration_verified':False,'population_mode_enabled':False},
 'research':{'frozen_r01_sources':26,'frozen_r01_claims':22,'verified_official_claims':7,'unverified_claims':11,'testimonies':4,'archive_episode_samples':15,'runtime_world_records':4,'new_geographic_source_groups':2,'scene_reference_pages':4,'full_history_denominator':'unknown'},
 'browser':{'smoke_checks':len(smoke['results']),'smoke_passed':all(r['status']=='PASS' for r in smoke['results']),'lifecycle_commands':life['commands'],'lifecycle_cutoff':life['date'],'javascript_page_errors':life['errors'],'scene_variants':scenes['count'],'scene_preview_preserves_simulation':scenes['noSimulationMutation'],'recovery_checks':len(recovery['results']),'recovery_passed':all(r['status']=='PASS' for r in recovery['results'])},
 'assets':{'native_pngs':assets['asset_count'],'size':[480,240],'all_fully_opaque':all(r['fully_opaque']for r in assets['reports']),'total_png_bytes':sum(r['bytes']for r in assets['reports'])},
 'contrast_on_white':{'body':contrast('#26384a','#ffffff'),'positive':contrast('#187448','#ffffff'),'negative':contrast('#b42335','#ffffff'),'primary_white_text':contrast('#ffffff','#bd326e')},
 'not_tested':['physical phones, cutouts and touch','screen reader hardware/software','Safari/Firefox','full historical ticketing and member coverage','medical/economic calibration','all F01-F17 playable scenarios','all job branches and combinations']}
(ROOT/'output/r02-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(summary,ensure_ascii=False))

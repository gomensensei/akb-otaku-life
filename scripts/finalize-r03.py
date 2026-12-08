"""Collect R03 evidence; never runs tests or promotes historical claims."""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8-sig'))

unit = read('output/r03-tests.json')
audit = read('output/r03-simulation-audit.json')
paths = read('output/r03/language-paths.json')
browser = read('output/r03/browser-result.json')
research = read('data/research/2026-10-23/validation.json')
legacy = read('tests/fixtures/v03-dependencies.json')
save = read('output/r03/browser-life-save.json')
assert unit['numFailedTests'] == 0 and unit['numTotalTests'] == unit['numPassedTests']
assert all(r['status'] == 'PASS' for r in browser['results']) and not browser['errors']
assert browser['commands'] == len(save['commands']) and save['engine'] == 'growth-0.4.0'
assert save['checkpoint']['ended'] and save['checkpoint']['date'] == '2026-10-23'
assert research['failed'] == 0
for path, digest in legacy['sha256'].items():
    assert hashlib.sha256((ROOT / path).read_bytes()).hexdigest() == digest, path
owner = read('data/research/2026-10-23/spec-current-reviewed.json')
for row in owner['files']:
    if row['path'] != 'TASKS.md':
        assert hashlib.sha256((ROOT / row['path']).read_bytes()).hexdigest() == row['sha256'], row['path']
jobs = re.findall(r'^  ([a-z]+):job\(', (ROOT / 'src/sim/jobs.ts').read_text(encoding='utf-8'), re.M)
all_seen = set(audit['jobs']) | {r['target'] for r in paths['results']}
assert 'built in' in (ROOT / 'output/r03/build.log').read_text(encoding='utf-8-sig')
for file in ['PROGRESS.md', 'PLAY.md', 'GROWTH_MODEL.md', 'QA_REPORT.md', 'SOURCE_INVENTORY.md', 'docs/adr/0004-life-context-and-versioned-replay.md']:
    p = ROOT / file
    for target in re.findall(r'\]\(([^)]+)\)', p.read_text(encoding='utf-8')):
        if not target.startswith(('http:', 'https:', '#')):
            assert (p.parent / target.split('#')[0]).exists(), (file, target)
summary = {
    'batch': 'R03', 'date': '2026-10-24', 'engine': 'growth-0.4.0',
    'scope': 'Local playable causal-model increment; not a complete life game, historical calibration or public release',
    'tests': {'total': unit['numTotalTests'], 'passed': unit['numPassedTests'], 'failed': unit['numFailedTests'], 'baseline_passed': 61},
    'simulation': {k: audit[k] for k in ['seeds', 'count', 'uniqueChoiceTrajectories', 'reachedRules', 'unreachedRules']},
    'jobs': {'catalog': len(jobs), 'seen_general_smoke': len(audit['jobs']), 'seen_including_targeted_player_policies': len(all_seen), 'not_seen': sorted(set(jobs) - all_seen), 'targeted_paths': paths['results']},
    'browser': browser,
    'compatibility': {'supported_engines': ['growth-0.3.0', 'growth-0.4.0'], 'save_schema': 1, 'migration': False, 'frozen_dependency_hashes': len(legacy['sha256']), 'real_v03_export_fixture': True},
    'research': {'existing_checks_passed': research['passed'], 'new_mechanism_pages': 2, 'new_akb_timeline_claims': 0, 'world_cutoff': '2026-10-23', 'calibrated_worldwide_historical_economy_or_health': False},
    'preservation': {'owner_spec_bodies_except_agent_task_progress': True, 'original_study_assets_and_code_separate': True, 'r02_evidence_retained': True},
    'not_tested': ['physical phone touch/cutouts', 'Safari/Firefox', 'screen readers', 'all F01-F17 playable counterexamples', 'course pause/resume in real UI (causal fixtures passed)', 'all country/year/job/health combinations', 'permanent family-income changes and refusal of work accommodations', 'full historical data and real event eligibility'],
}
(ROOT / 'output/r03-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'tests': summary['tests'], 'browser_checks': len(browser['results']), 'commands': browser['commands'], 'general_jobs': len(audit['jobs']), 'with_targeted_jobs': len(all_seen), 'source_checks': research['passed'], 'report': 'output/r03-summary.json'}, ensure_ascii=False))

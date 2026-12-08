"""Summarize existing R04 evidence, without running tests or promoting source claims."""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8-sig'))

unit = read('output/r04-tests.json')
baseline = read('output/r04-baseline.json')
log = (ROOT / 'output/r04/browser.log').read_text(encoding='utf-8-sig')
assert '\0' not in log, 'Interrupted browser log is not valid evidence'
match = re.search(r'### Result\s*\n([^\n]+)', log)
assert match, 'No completed browser result'
browser = json.loads(match[1])
assert not browser['errors'] and all(r['status'] == 'PASS' for r in browser['results'])
assert unit['numTotalTests'] == unit['numPassedTests'] and unit['numFailedTests'] == 0
assert baseline['numFailedTests'] == 0
assert 'built in' in (ROOT / 'output/r04/build.log').read_text(encoding='utf-8-sig')
for path, digest in read('tests/fixtures/v03-dependencies.json')['sha256'].items():
    assert hashlib.sha256((ROOT / path).read_bytes()).hexdigest() == digest, path
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path'] != 'TASKS.md':
        assert hashlib.sha256((ROOT / row['path']).read_bytes()).hexdigest() == row['sha256'], row['path']
for file in ['PROGRESS.md', 'PLAY.md', 'SOURCE_INVENTORY.md', 'docs/adr/0005-random-birth-and-life-layout.md']:
    p = ROOT / file
    for target in re.findall(r'\]\(([^)]+)\)', p.read_text(encoding='utf-8')):
        if not target.startswith(('https:', 'http:', '#')):
            assert (p.parent / target.split('#')[0]).exists(), (file, target)
summary = {
    'batch': 'R04', 'date': '2026-10-24', 'ui_version': '0.4.1', 'engine_version': 'growth-0.4.0',
    'scope': 'Random birth and story-centered UI layout; no engine migration or historical calibration',
    'tests': {'baseline_passed': baseline['numPassedTests'], 'passed': unit['numPassedTests'], 'total': unit['numTotalTests'], 'failed': unit['numFailedTests']},
    'random_birth': {'manual_fields': [], 'seed_source': 'crypto.randomUUID', 'draw_version': 'random-birth-1', 'birth_years': [1960, 2012], 'years_tested': 53, 'test_seeds': 1000, 'preset_draw': 'two existing presets, selected randomly before geography', 'population_weighting': False, 'saved_config_replay': True},
    'layout': ['top age/date/time toolbar', 'left identity/status/finances', 'center scene/current focus/life log', 'right family/interests/year map', 'native birth and decision dialogs', 'compact numbered choices with expandable full descriptions'],
    'browser': browser,
    'build_typecheck_passed': True,
    'compatibility': {'engine_schema_changed': False, 'v03_ui_import_and_replay': True, 'v04_ui_import_and_replay': True, 'frozen_dependencies_verified': 49},
    'research': {'layout_reference': 'data/research/2026-10-24/layout-reference.json', 'new_akb_historical_claims': 0, 'original_code_or_media_imported': False},
    'not_tested': ['physical phone touch/safe areas', 'Safari/Firefox', 'screen readers', 'all F01-F17 executable counterexamples', 'all course recovery branches in the new UI', 'full 377-command R03 UI rerun', 'all 12 native scene PNGs rerun'],
}
(ROOT / 'output/r04/browser-result.json').write_text(json.dumps(browser, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(ROOT / 'output/r04-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'tests': summary['tests'], 'browser_checks': len(browser['results']), 'page_errors': browser['errors'], 'report': 'output/r04-summary.json'}, ensure_ascii=False))

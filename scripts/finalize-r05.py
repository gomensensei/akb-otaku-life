"""Verify R05 evidence and summarize bounded, command-driven recovery checks."""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KINDS = ['money', 'time', 'energy', 'reduced-budget']

def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf-8-sig'))

unit = read('output/r05-tests.json')
baseline = read('output/r05-baseline.json')
assert unit['numFailedTests'] == 0 and unit['numTotalTests'] == unit['numPassedTests']
assert baseline['numFailedTests'] == 0
for path, digest in read('output/r05/baseline-hashes.json').items():
    assert hashlib.sha256((ROOT / path).read_bytes()).hexdigest() == digest, path
for path, digest in read('tests/fixtures/v03-dependencies.json')['sha256'].items():
    assert hashlib.sha256((ROOT / path).read_bytes()).hexdigest() == digest, path
for row in read('data/research/2026-10-23/spec-current-reviewed.json')['files']:
    if row['path'] != 'TASKS.md':
        assert hashlib.sha256((ROOT / row['path']).read_bytes()).hexdigest() == row['sha256'], row['path']
browser = []
for kind in KINDS:
    log = (ROOT / f'output/r05/browser-{kind}.log').read_text(encoding='utf-8-sig')
    assert '\0' not in log
    match = re.search(r'### Result\s*\n([^\n]+)', log)
    assert match, kind
    result = json.loads(match[1])
    assert not result['errors'] and all(r['status'] == 'PASS' for r in result['results'])
    plan = read(f'output/r05/routes/{kind}-route.json')
    final = read(f'output/r05/{kind}-final-browser.json')
    assert final['initial'] == plan['initial'] and final['commands'] == plan['commands']
    assert final['checksum'] == plan['finalChecksum'] and len(final['commands']) == result['uiCommands']
    for mark in plan['checkpoints']:
        assert any(o['name'] == mark['name'] and o['commands'] == mark['index'] for o in result['observed'])
    if kind != 'reduced-budget':
        paused = read(f'output/r05/{kind}-paused-browser.json')
        mark = next(m for m in plan['checkpoints'] if m['name'] == 'course-paused')
        assert paused['checksum'] == mark['checksum']
        assert paused['commands'] == plan['commands'][:mark['index']]
    (ROOT / f'output/r05/browser-{kind}-result.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    browser.append(result)
paused = read('output/r05/money-paused-browser.json')
cancel = read('output/r05/money-cancel-browser.json')
assert cancel['commands'][:len(paused['commands'])] == paused['commands']
assert cancel['commands'][-1] == {'type': 'choose', 'id': 'cancel-learning'}
assert cancel['checkpoint']['learning'] is None
assert cancel['checkpoint']['skills'] == paused['checkpoint']['skills']
assert 'built in' in (ROOT / 'output/r05/build.log').read_text(encoding='utf-8-sig')
summary = {
    'batch': 'R05', 'date': '2026-10-24', 'ui_version': '0.4.2', 'engine_version': 'growth-0.4.0',
    'scope': 'Resource pause/recovery and reduced-income UI counterexamples, using legal commands from random birth; selected QA routes, not population samples',
    'tests': {'baseline_passed': baseline['numPassedTests'], 'passed': unit['numPassedTests'], 'total': unit['numTotalTests'], 'failed': unit['numFailedTests']},
    'browser_checks': sum(len(r['results']) for r in browser),
    'ui_commands_from_birth': sum(r['uiCommands'] for r in browser),
    'voluntary_exit_extra_commands': len(cancel['commands'])-len(paused['commands']),
    'browser': browser,
    'runtime_change': 'Paused learning summary corrected; decision dialog conditionally explains pause and current monthly shortfall',
    'preservation': {'engine_and_save_and_world_unchanged_sha256': True, 'legacy_dependency_hashes_verified': 49, 'owner_documents_except_task_progress_unchanged': True, 'new_manual_birth_controls': False, 'new_historical_claims': 0},
    'not_tested': ['physical phones/safe areas', 'Safari/Firefox', 'screen readers', 'full F01-F17 executable matrix', 'every country/year/job/health combination', 'all native scene PNGs rerun', 'new full historical/economic calibration'],
}
(ROOT / 'output/r05-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(json.dumps({k:summary[k] for k in ['tests', 'browser_checks', 'ui_commands_from_birth', 'voluntary_exit_extra_commands']}, ensure_ascii=False))

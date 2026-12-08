import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h941');
const REPORT_PATH = path.join(OUTPUT_DIR, 'h877-choice-timeline-h941.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const loaded = new Map();

function read(file) {
  if (!loaded.has(file)) loaded.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8'));
  return loaded.get(file);
}

function evidence(file, pattern) {
  const lines = read(file).split(/\r?\n/);
  const index = lines.findIndex((line) => pattern.test(line));
  return index < 0 ? null : { file, line: index + 1, excerpt: lines[index].trim().slice(0, 260) };
}

function absenceEvidence(file, startPattern, forbiddenPattern, label) {
  const source = read(file);
  const start = source.search(startPattern);
  if (start < 0) return null;
  const tail = source.slice(start);
  const nextExport = tail.slice(1).search(/\nexport\s/);
  const body = nextExport < 0 ? tail : tail.slice(0, nextExport + 1);
  return forbiddenPattern.test(body) ? null : { file, line: null, excerpt: `Absence check passed within applyAkbAction: ${label}` };
}

function assertion(id, statement, rows) {
  return { id, statement, passed: rows.every(Boolean), evidence: rows.filter(Boolean) };
}

const lifeFiles = ['src/sim/akb-life-v120.ts', 'src/sim/akb-life.ts'];
const engineFiles = ['src/sim/engine-v120.ts', 'src/sim/engine.ts'];
const checks = [
  assertion('calendar_choice_is_note', 'Frozen .120 and active .124 expose the same H877 calendar comparison action: one hour, zero money, response=note, and no application, personal data, modeled invitation result or travel charge.', lifeFiles.map((file) => evidence(file, /o\('akb-early-rehearsal-calendar'.*response:'note'\},0,1\)/))),
  assertion('free_read_and_skip_remain', 'Both versions keep the generic free note, read/listen and ignore options alongside the H877 calendar action; these are event-reading choices, not attendance or application.', lifeFiles.flatMap((file) => [
    evidence(file, /o\('akb-note'.*response:'note'\}\)/),
    evidence(file, /o\('akb-listen'.*response:'listen'\}/),
    evidence(file, /o\('akb-ignore','這次先不深入'.*response:'ignore'\}/),
  ])),
  assertion('no_in_game_defer_command', 'No H877-specific defer/later response or event reminder command exists; the only H877-specific action ID is calendar comparison, whose response payload is note.', [
    evidence('src/sim/akb-life.ts', /o\('akb-early-rehearsal-calendar'.*response:'note'\},0,1\)/),
    absenceEvidence('src/sim/akb-life.ts', /export function applyAkbAction\(/, /EARLY_THEATER_REHEARSAL|early-rehearsal-(defer|later|remind)/, 'no H877-specific apply response / defer handler'),
    !/early-rehearsal-(defer|later|remind)/.test(read('src/sim/akb-life.ts')) ? { file: 'src/sim/akb-life.ts', line: null, excerpt: 'No H877-specific defer/later/remind action literal found in the active life source.' } : null,
  ]),
  assertion('generic_note_records_memory_and_interest', 'For a non-ignore react response, both versions mark fan awareness/encounter, store event-keyed memory and add quickNoteInterest=2 for response=note; this is the generic rule, not an H877-specific postpone state.', [
    ...lifeFiles.map((file) => evidence(file, /quickNoteInterest:2/)),
    ...lifeFiles.map((file) => evidence(file, /if\(e\.response!=='ignore'\)\{/)),
    ...lifeFiles.map((file) => evidence(file, /a\.memories\.push\(\{id:e\.id,observed:s\.date,response:e\.response,echoed:false\}\)/)),
  ]),
  assertion('ignore_does_not_create_memory', 'Both versions store awareness and FanMemory only inside the non-ignore branch; generic ignore is a real choice that closes without creating the prior-invitation memory needed by the later callback.', lifeFiles.flatMap((file) => [
    evidence(file, /if\(e\.response!=='ignore'\)\{/),
    evidence(file, /a\.memories\.push\(\{id:e\.id,observed:s\.date,response:e\.response,echoed:false\}\)/),
  ])),
  assertion('postponement_echo_is_conditional', 'The November 28 narrative callback appears only when an earlier invitation memory exists with response other than ignore; it describes reading order, not application or attendance.', lifeFiles.map((file) => evidence(file, /m\.id===EARLY_THEATER_REHEARSAL_POSTPONEMENT&&s\.akb!\.memories\.some\(memory=>memory\.id===EARLY_THEATER_REHEARSAL_INVITATION&&memory\.response!=='ignore'\)/))),
  assertion('choice_resolves_pending_not_reschedules', 'In frozen and active engine routes, the selected action handler return becomes pending state. Ordinary H877 react actions have no event-specific handler and return null; no new calendar date is scheduled by choosing the note.', [
    ...engineFiles.map((file) => evidence(file, /const followup=applyAkbAction\(s,c\)/)),
    ...engineFiles.map((file) => evidence(file, /s\.pending=followup/)),
    ...engineFiles.map((file) => evidence(file, /choose\(s,input\.id\)/)),
    absenceEvidence('src/sim/akb-life.ts', /export function applyAkbAction\(/, /EARLY_THEATER_REHEARSAL|early-rehearsal-(defer|later|remind)/, 'react handler has no special H877 scheduling state'),
  ]),
  assertion('dialog_close_is_presentation_only', 'The H939 UI source trace shows cancel/defer-decision only changes decisionOpen; it does not issue a game command, clear pending, or schedule an in-game reminder.', [
    evidence('src/ui/main.ts', /addEventListener\('cancel',\(\)=>\{decisionOpen=false;\}\)/),
    evidence('src/ui/main.ts', /addEventListener\('click',\(\)=>\{decisionOpen=false;render\(\)/),
    evidence('src/ui/main.ts', /addEventListener\('click',\(\)=>\{decisionOpen=true;render\(\)/),
  ]),
  assertion('moment_dates_keep_world_history_distinct', 'The official-history cards keep the November 15 invitation with November 25 closing date separate from the November 28 schedule-change notice; the postponement can be encountered independently if eligible.', [
    evidence('src/world/akb-moments-v103.ts', /available: '2005-11-15'/),
    evidence('src/world/akb-moments-v103.ts', /closes: '2005-11-25'/),
    evidence('src/world/akb-moments-v103.ts', /available: '2005-11-28'/),
    evidence('src/sim/akb-life.ts', /const m=AKB_MOMENTS\.find\(x=>x\.available<=s\.date&&x\.available>=s\.origin\.birthDate&&daysSince\(x\.available,s\.date\)<=AKB_RULES\.newsWindowDays&&!a\.seen\.includes\(x\.id\)&&momentReachable\(s,x\)\)/),
  ]),
];

const inputFiles = [...lifeFiles, ...engineFiles, 'src/ui/main.ts', 'src/world/akb-moments-v103.ts'];
const report = {
  batch: 'H941',
  date: '2026-12-01',
  scope: 'Static source trace of H877 player choices, generic memory/interest effects, postponement callback and distinction between an in-game action and UI-only dialog collapse.',
  result: checks.every((check) => check.passed) ? 'PASS_STATIC_CHOICE_TIMELINE' : 'FAIL_STATIC_CHOICE_TIMELINE',
  checks,
  derived_inferences: [
    {
      claim: 'H877 does not currently offer an in-world “decide later” queue entry. The one-hour calendar comparison immediately records a generic note; generic ignore immediately closes the encounter without creating FanMemory; closing the modal merely hides the same pending choice.',
      basis: ['shared H877 calendar choice payload', 'generic applyAkbAction memory behavior', 'engine sets pending to action follow-up', 'H939 UI close/reopen source trace'],
      caveat: 'Source reading only. No UI interaction or simulation state was executed.'
    },
    {
      claim: 'The November 28 card can still appear after the invitation was missed or ignored, but its personal callback is suppressed unless a non-ignore invitation memory exists.',
      basis: ['moment selection is independent of prior invitation memory', 'callback explicitly requires invitation FanMemory with response != ignore'],
      caveat: 'Encounter remains subject to H940 eligibility, one-shot exposure and queue conditions; no specific seed was run.'
    },
    {
      claim: 'Choosing the H877 calendar note can add two generic fan-interest points, even though the copy frames it as a personal schedule note; this parameter effect is not a modeled reminder or attendance affordance.',
      basis: ['AKB_RULES.quickNoteInterest=2', 'generic react handler maps note to quickNoteInterest'],
      caveat: 'This is the code’s generic simulation rule, not a claim about historical fan behavior or member sentiment.'
    }
  ],
  not_verified: [
    'No seed or player path was executed; no event reach rate or post-choice state transition was measured.',
    'No browser, DOM, gameplay, compiler, module resolution, Vitest, build, save/load or replay was run.',
    'The work does not establish that a real-world player could apply, win an invitation, travel or attend.'
  ],
  inputs: inputFiles.map((file) => {
    const data = fs.readFileSync(path.join(ROOT, file));
    return { path: file, bytes: data.length, sha256: sha256(data) };
  })
};

if (RUN) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n');
  const failed = checks.filter((check) => !check.passed);
  process.stdout.write(`${report.result}: ${checks.length - failed.length}/${checks.length} static assertions; ${path.relative(ROOT, REPORT_PATH)}\n`);
  if (failed.length) {
    for (const item of failed) process.stderr.write(`FAIL ${item.id}: ${item.statement}\n`);
    process.exitCode = 1;
  }
} else {
  process.stdout.write('Use --run to write the H941 static source trace report.\n');
}

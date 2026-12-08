import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h939');
const REPORT_PATH = path.join(OUTPUT_DIR, 'h877-ui-source-route-h939.json');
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

function assertion(id, statement, rows) {
  return { id, statement, passed: rows.every(Boolean), evidence: rows.filter(Boolean) };
}

const ui = 'src/ui/main.ts';
const news = 'src/sim/akb-life.ts';
const checks = [
  assertion('entry', 'The HTML mount point loads the UI module that imports the active simulation engine.', [
    evidence('index.html', /<div id="app">/),
    evidence('index.html', /src="\/src\/ui\/main\.ts"/),
    evidence(ui, /from ['"]\.\.\/sim\/engine['"]/),
  ]),
  assertion('akb_pending_metadata', 'The active AKB news constructor labels the pending event as akb_news and passes the moment ID as UI metadata.', [
    evidence(news, /return pending\(s,'akb_news',m\.title/),
    evidence(news, /\{moment:m\.id\}\);/),
  ]),
  assertion('decision_rendered_from_pending', 'The game view includes the decision dialog whenever a pending event exists; the separate dialogOpen state controls whether it is displayed modally.', [
    evidence(ui, /birthCard\?birthReceipt\(\):p\?decision\(\)/),
    evidence(ui, /const activeDialog=document\.querySelector<HTMLDialogElement>\(birthCard\?'#birth-dialog':decisionOpen\?'#decision-dialog':'#none'\)/),
    evidence(ui, /activeDialog\?\.showModal\(\)/),
  ]),
  assertion('event_context_visible', 'The decision dialog renders the pending title/text and, when AKB moment metadata exists, exposes linked source details.', [
    evidence(ui, /id="decision-dialog".*esc\(p\.title\).*esc\(p\.text\)/),
    evidence(ui, /p\.akb\?\.moment\?`<details class="event-sources">/),
    evidence(ui, /<summary>目前資源限制/),
  ]),
  assertion('choice_markup', 'Pending choices are mapped to labelled buttons carrying the escaped choice ID; the button is disabled only when choiceReason returns a reason, with cost/time and full description available in the explanation details.', [
    evidence(ui, /choiceRows\.map\(\(c,i\)=>\{/),
    evidence(ui, /<button class="choice" data-choice="\$\{esc\(c\.id\)\}" \$\{reason\?'disabled':''\}>/),
    evidence(ui, /花費 \$\{c\.cost\} 生活單位/),
    evidence(ui, /<summary>查看各選項的花費與影響<\/summary>/),
  ]),
  assertion('choice_click_dispatch', 'A click on a data-choice button sends its ID to the engine as a choose command, then the common action wrapper saves and re-renders.', [
    evidence(ui, /querySelectorAll<HTMLButtonElement>\('\[data-choice\]'\)/),
    evidence(ui, /act\(\{type:'choose',id:b\.dataset\.choice!\}\)/),
    evidence(ui, /session=command\(session,input\);notice='';save\(\);render\(\)/),
  ]),
  assertion('close_and_reopen_without_advancing', 'The close/cancel and reopen controls change only dialog visibility; time-advance controls remain disabled while a pending choice exists.', [
    evidence(ui, /document\.querySelector\('#decision-dialog'\)\?\.addEventListener\('cancel',\(\)=>\{decisionOpen=false;\}\)/),
    evidence(ui, /document\.querySelector\('#defer-decision'\)\?\.addEventListener\('click',\(\)=>\{decisionOpen=false;render\(\)/),
    evidence(ui, /document\.querySelector\('#reopen-decision'\)\?\.addEventListener\('click',\(\)=>\{decisionOpen=true;render\(\);\}\)/),
    evidence(ui, /<button class="primary" id="next" \$\{session\.state\.pending\?'disabled':''\}/),
    evidence(ui, /<button id="month" \$\{session\.state\.pending\?'disabled':''\}/),
  ]),
  assertion('dialog_focus_behavior', 'After a choice is handled, focus is directed to the next available pending choice or the next-time control; reopening also restores an actionable target.', [
    evidence(ui, /button\.choice:not\(:disabled\).*'#next'/),
    evidence(ui, /target\?\.focus\(\{preventScroll:true\}\)/),
    evidence(ui, /document\.querySelector\('#return-game'\)/),
  ]),
];

const inputFiles = ['index.html', ui, news];
const report = {
  batch: 'H939',
  date: '2026-12-01',
  scope: 'Read-only static trace of active H877 akb_news pending choices from HTML entrypoint through modal rendering, choice click dispatch, defer/reopen controls and blocked time advance.',
  result: checks.every((row) => row.passed) ? 'PASS_STATIC_UI_TRACE' : 'FAIL_STATIC_UI_TRACE',
  checks,
  findings: [
    'The pending decision markup remains in the game DOM while the native dialog is closed; reopening changes dialogOpen state and restores the modal.',
    'The close-decision control is a presentation-only defer: it does not submit a simulation command and does not advance months. Next/month controls stay disabled while pending remains.',
    'The option button uses the pending choice ID; the event AKB moment ID is displayed as linked source context through pending metadata.',
  ],
  not_verified: [
    'No browser, DOM, accessibility, responsive-layout or gameplay interaction was executed.',
    'No proof that the 2005 invitation is reached for a particular birth seed or that this source can compile with the current imported graph.',
    'Static markup does not establish persistence, command replay, save/load, runtime reachability or assistive-technology behavior.',
  ],
  inputs: inputFiles.map((file) => {
    const data = Buffer.from(read(file), 'utf8');
    return { path: file, bytes: data.length, sha256: sha256(data) };
  }),
};

if (!RUN) {
  process.stdout.write(`H939 plan: ${checks.length} static UI source assertions; run with --run to write ${path.relative(ROOT, REPORT_PATH)}.\n`);
} else {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
  process.stdout.write(`H939 ${report.result}: ${checks.filter((row) => row.passed).length}/${checks.length} static assertions; ${path.relative(ROOT, REPORT_PATH)}\n`);
  if (report.result !== 'PASS_STATIC_UI_TRACE') process.exitCode = 1;
}

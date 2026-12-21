import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from '@playwright/test';
import sharp from 'sharp';
import {
  checkedClauseId,
  policyAnswers,
  policyClauses,
  policyQuestions,
  policySource,
} from '../../src/content/demos/policy-answer';
import { approvalWorkflowAssistant } from '../../src/content/solutions/approval-workflow-assistant';
import { inboundCallRouting } from '../../src/content/solutions/inbound-call-routing';
import type { RouteScenario } from '../../src/types/solution';

/**
 * Product-screen visuals, drawn from the site's own example data so the words
 * in an image always match the scripted examples. Each frame is 800 × 500 CSS
 * pixels, captured at 2× and written as WebP at four widths.
 *
 *   npm run visuals
 *
 * Names, numbers and documents inside frames that are not taken from a record
 * are fictional and generic (e.g. "Example Stationery Co.").
 */

const OUT = resolve('public/images/visuals');
const WIDTHS = [640, 960, 1280, 1600];

const fontData = (file: string) =>
  readFileSync(resolve('node_modules/@fontsource-variable', file)).toString('base64');

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const paths = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flag: '<path d="M6 21V4M6 4h11l-2.2 4L17 12H6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/>',
  arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>',
  doc: '<path d="M7 3h7l5 5v12a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M9.5 13h6M9.5 17h6"/>',
  phone:
    '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 005.5 5.5l1.5-2 4 1.5v3a2 2 0 01-2 2A16.5 16.5 0 014.5 5.5a2 2 0 012-2z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4V5z"/>',
  chart: '<path d="M4 19h16M7 15l4-4 3 3 5-6"/>',
  queue: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  spark:
    '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  people:
    '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.6c2.3.1 3.9 1.5 4.7 4.4"/>',
} as const;

type IconName = keyof typeof paths;

const icon = (name: IconName, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

const statusIcon = { pass: 'check', flag: 'flag', info: 'info' } as const;

const css = `
@font-face { font-family: Archivo; src: url(data:font/woff2;base64,${fontData('archivo/files/archivo-latin-wdth-normal.woff2')}) format('woff2'); font-weight: 100 900; font-stretch: 62% 125%; }
@font-face { font-family: Atkinson; src: url(data:font/woff2;base64,${fontData('atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 800; }
:root { --steel:#286149; --steel-700:#215842; --steel-50:#d6e7dc; --steel-100:#c4d8ca; --ink:#1d342f; --muted:#42554c; --line:#a6b7ac; --soft:#bccac0; --paper:#e5e9df; --red:#922030; --red-50:#f4ded5; --red-100:#f4ded5; --red-line:#c08a80; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 800px; height: 500px; overflow: hidden; }
body { font-family: Atkinson, sans-serif; color: var(--ink); background: #c0cec4; -webkit-font-smoothing: antialiased; }
.stage { position: absolute; inset: 0; padding: 22px 26px; }
.win { position: relative; height: 100%; background: #f4f7ef; border: 1px solid var(--line); border-radius: 16px; box-shadow: 0 1px 2px rgba(42,55,43,.06), 0 26px 50px -30px rgba(42,55,43,.42); display: flex; flex-direction: column; overflow: hidden; }
.bar { height: 50px; flex: none; display: flex; align-items: center; gap: 11px; padding: 0 18px; border-bottom: 1px solid var(--soft); }
.glyph { width: 28px; height: 28px; border-radius: 8px; background: var(--steel); color: #f4f7ef; display: grid; place-items: center; }
.app { font: 680 17px/1 Archivo; font-stretch: 110%; color: var(--steel); letter-spacing: -.01em; }
.crumb { font: 400 14.5px/1 Atkinson; color: var(--muted); }
.tag { margin-left: auto; font: 650 12.5px/1 Atkinson; color: var(--muted); border: 1px solid var(--line); border-radius: 999px; padding: 6px 11px; letter-spacing: .01em; }
.main { flex: 1; min-height: 0; padding: 18px 20px 20px; display: grid; gap: 16px; }
.two { grid-template-columns: 1fr 1fr; }
.label { font: 700 12.5px/1.2 Archivo; font-stretch: 108%; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
.card { border: 1px solid var(--line); border-radius: 12px; padding: 16px; background: #f4f7ef; display: flex; flex-direction: column; gap: 10px; min-height: 0; }
.pill { display: inline-flex; align-items: center; gap: 7px; border-radius: 999px; padding: 7px 13px; font: 650 15px/1.15 Atkinson; }
.pill.auto { background: var(--steel); color: #f4f7ef; }
.pill.person { background: var(--red-50); color: var(--red); box-shadow: inset 0 0 0 1.5px var(--red-line); }
.pill.ok { background: var(--steel-50); color: var(--steel); }
.pill.flag { background: var(--red-50); color: var(--red); }
.pill.info { background: #e5e9df; color: var(--muted); }
.st { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; flex: none; }
.st.pass { background: var(--steel-50); color: var(--steel); }
.st.flag { background: var(--red-50); color: var(--red); }
.st.info { background: #e5e9df; color: var(--muted); }
.title { font: 680 22px/1.18 Archivo; font-stretch: 106%; color: var(--steel); letter-spacing: -.015em; }
.muted { color: var(--muted); }
`;

function frame(app: string, crumb: string, glyph: IconName, body: string, extraCss = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}${extraCss}</style></head><body>
<div class="stage"><div class="win">
  <div class="bar"><span class="glyph">${icon(glyph, 16)}</span><span class="app">${esc(app)}</span><span class="crumb">${esc(crumb)}</span><span class="tag">Example</span></div>
  ${body}
</div></div></body></html>`;
}

/* ───── Solutions ───── */

function policyAnswer() {
  const question = policyQuestions.find((item) => item.id === 'unopened')!;
  const answer = policyAnswers.unopened;
  const clauses = policyClauses
    .map((clause) => {
      const hit = clause.id === checkedClauseId;
      return `<li class="${hit ? 'hit' : ''}"><span class="ref">${esc(clause.ref)}</span><span><b>${esc(clause.title)}.</b> ${hit ? `<mark>${esc(clause.text)}</mark>` : esc(clause.text)}</span></li>`;
    })
    .join('');
  return frame(
    'Policy answers',
    '· Returns questions',
    'chat',
    `<div class="main two">
      <div class="left">
        <p class="q">${esc(question.text)}</p>
        <div class="card ans">
          <span class="label">Answer</span>
          <p class="title">${esc(answer.answer)}</p>
          <p class="muted reason">${esc(answer.reason)}</p>
          <span class="pill flag src">${icon('doc', 16)}${esc(answer.source)}</span>
        </div>
      </div>
      <div class="card doc">
        <p class="doc-head">${icon('doc', 18)}<b>${esc(policySource.title)}</b><span class="muted">(${esc(policySource.note)})</span></p>
        <ol>${clauses}</ol>
      </div>
    </div>`,
    `.left { display: flex; flex-direction: column; gap: 14px; }
     .q { align-self: flex-start; background: var(--steel); color: #f4f7ef; font: 600 18px/1.35 Atkinson; padding: 14px 16px; border-radius: 16px 16px 16px 4px; max-width: 92%; }
     .ans { gap: 9px; }
     .reason { font-size: 15.5px; line-height: 1.4; }
     .src { align-self: flex-start; }
     .doc { background: var(--paper); }
     .doc-head { display: flex; align-items: center; gap: 8px; font-size: 16px; color: var(--steel); }
     .doc-head b { font-family: Archivo; font-stretch: 108%; }
     .doc ol { list-style: none; display: grid; gap: 8px; }
     .doc li { display: grid; grid-template-columns: 34px 1fr; gap: 4px; font-size: 15.5px; line-height: 1.4; padding: 11px 12px; border-radius: 10px; color: var(--muted); }
     .doc li b { color: var(--steel); }
     .doc li.hit { background: #f4f7ef; color: var(--ink); box-shadow: inset 4px 0 0 var(--red), 0 8px 20px -14px rgba(42,55,43,.5); }
     .ref { font-weight: 700; color: var(--muted); }
     mark { background: var(--red-100); color: var(--ink); border-radius: 3px; padding: 0 2px; }`,
  );
}

function callRouting() {
  const demo = inboundCallRouting.demo;
  if (demo?.kind !== 'route') throw new Error('inbound-call-routing has no route example');
  const rows = demo.scenarios
    .map((scenario: RouteScenario) => {
      const reason = scenario.checks[0];
      const person = scenario.result.outcome === 'person';
      return `<div class="row">
        <div class="caller"><span class="st ${person ? 'flag' : 'pass'}">${icon('phone', 15)}</span><div><b>${esc(scenario.label)}</b><span class="muted">${esc(reason?.value ?? '')}</span></div></div>
        <span class="arrow">${icon('arrow', 22)}</span>
        <div class="dest"><span class="pill ${person ? 'person' : 'auto'}">${icon(person ? 'person' : 'check', 16)}${esc(scenario.result.destination)}</span><small class="muted">${person ? 'A person takes over' : 'Routed automatically'}</small></div>
      </div>`;
    })
    .join('');
  return frame(
    'Call routing',
    '· Calls this morning',
    'phone',
    `<div class="main"><div class="head"><span class="label">Caller</span><span class="label">Where the call went</span></div>${rows}</div>`,
    `.main { grid-template-rows: auto repeat(3, 1fr); gap: 10px; }
     .head { display: grid; grid-template-columns: 1fr 40px 1fr; padding: 0 14px; }
     .head .label:last-child { grid-column: 3; }
     .row { display: grid; grid-template-columns: 1fr 40px 1fr; align-items: center; border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; }
     .caller { display: flex; align-items: center; gap: 12px; }
     .caller div { display: grid; gap: 3px; }
     .caller b { font: 680 18px/1.2 Archivo; font-stretch: 106%; color: var(--steel); }
     .caller span.muted { font-size: 14.5px; }
     .arrow { color: var(--muted); display: grid; place-items: center; }
     .dest { display: grid; gap: 5px; justify-items: start; }
     .dest small { font-size: 13.5px; }`,
  );
}

function approvalRouting() {
  const demo = approvalWorkflowAssistant.demo;
  if (demo?.kind !== 'route') throw new Error('approval-workflow-assistant has no route example');
  const scenario = demo.scenarios.find((item) => item.id === 'over-limit')!;
  const steps = scenario.result.destination
    .split(/,\s*then\s*/i)
    .map((step) => step.charAt(0).toUpperCase() + step.slice(1));
  const checks = scenario.checks
    .map(
      (check) =>
        `<li><span class="st ${check.status}">${icon(statusIcon[check.status], 14)}</span><span class="lbl">${esc(check.label)}</span><span class="val">${esc(check.value)}</span></li>`,
    )
    .join('');
  return frame(
    'Approval routing',
    `· ${scenario.label}`,
    'queue',
    `<div class="main two">
      <div class="card">
        <span class="label">The request</span>
        <p class="body">${esc(scenario.input.body)}</p>
        <ul class="checks">${checks}</ul>
      </div>
      <div class="card route">
        <span class="label">Where it goes</span>
        <ol class="steps">${steps.map((step, index) => `<li><span class="num">${index + 1}</span>${esc(step)}</li>`).join('<li class="join" aria-hidden="true"></li>')}</ol>
        <p class="muted detail">${esc(scenario.result.detail)}</p>
        <span class="pill info">${icon('info', 15)}Routed for approval, not approved</span>
      </div>
    </div>`,
    `.body { font: 600 17px/1.4 Atkinson; color: var(--ink); }
     .checks { list-style: none; display: grid; gap: 9px; margin-top: 4px; }
     .checks li { display: grid; grid-template-columns: 26px 1fr; column-gap: 10px; align-items: center; }
     .lbl { font: 700 13px/1.2 Archivo; font-stretch: 106%; letter-spacing: .03em; text-transform: uppercase; color: var(--muted); }
     .val { grid-column: 2; font-size: 15.5px; line-height: 1.3; }
     .steps { list-style: none; display: grid; gap: 0; }
     .steps li:not(.join) { display: flex; align-items: center; gap: 12px; font: 680 20px/1.2 Archivo; font-stretch: 106%; color: var(--steel); border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; }
     .steps .join { height: 16px; margin-left: 27px; border-left: 2px dashed var(--line); }
     .num { width: 28px; height: 28px; border-radius: 50%; background: var(--steel); color: #f4f7ef; display: grid; place-items: center; font: 700 15px/1 Atkinson; }
     .detail { font-size: 15px; line-height: 1.4; }
     .route .pill { align-self: flex-start; }`,
  );
}

function documentIntake() {
  const fields = [
    { name: 'Supplier', value: 'Example Stationery Co.', ok: true },
    { name: 'Invoice date', value: '12 Nov 2026', ok: true },
    { name: 'Purchase order', value: 'PO-20418', ok: false },
  ];
  return frame(
    'Document intake',
    '· Invoice received by email',
    'doc',
    `<div class="main two">
      <div class="paper">
        <p class="inv">INVOICE</p>
        <p class="box ok">Example Stationery Co.</p>
        <div class="meta"><span>Invoice date</span><span class="box ok">12 Nov 2026</span></div>
        <div class="meta"><span>Purchase order</span><span class="box bad">PO-20418</span></div>
        <div class="lines"><i></i><i></i><i></i><i class="short"></i></div>
      </div>
      <div class="card">
        <span class="label">Extracted fields</span>
        ${fields
          .map(
            (field) =>
              `<div class="field ${field.ok ? '' : 'review'}"><span class="st ${field.ok ? 'pass' : 'flag'}">${icon(field.ok ? 'check' : 'flag', 14)}</span><div><span class="name">${field.name}</span><b>${field.value}</b>${field.ok ? '<small class="muted">Confirmed</small>' : '<small>No open order with this number</small>'}</div></div>`,
          )
          .join('')}
        <span class="pill person">${icon('person', 15)}Sent to a person to review</span>
      </div>
    </div>`,
    `.paper { position: relative; border: 1px solid var(--line); border-radius: 10px; background: #f4f7ef; padding: 20px 22px; box-shadow: 0 16px 30px -24px rgba(42,55,43,.5); display: flex; flex-direction: column; gap: 12px; }
     .inv { font: 800 26px/1 Archivo; font-stretch: 116%; letter-spacing: .04em; color: var(--steel); }
     .meta { display: flex; justify-content: space-between; align-items: center; font-size: 15px; color: var(--muted); }
     .box { font: 600 16px/1.2 Atkinson; color: var(--ink); padding: 5px 8px; border-radius: 6px; align-self: flex-start; }
     .box.ok { box-shadow: inset 0 0 0 2px var(--steel-700); }
     .box.bad { box-shadow: inset 0 0 0 2px var(--red); background: var(--red-50); }
     .lines { display: grid; gap: 10px; margin-top: 8px; }
     .lines i { display: block; height: 10px; border-radius: 5px; background: var(--soft); }
     .lines i.short { width: 55%; justify-self: end; background: var(--steel-100); height: 14px; }
     .field { display: grid; grid-template-columns: 26px 1fr; gap: 10px; align-items: start; padding: 8px 10px; border-radius: 10px; }
     .field div { display: grid; gap: 2px; }
     .field .name { font: 700 12.5px/1.2 Archivo; font-stretch: 106%; letter-spacing: .04em; text-transform: uppercase; color: var(--muted); }
     .field b { font-size: 17px; color: var(--steel); }
     .field small { font-size: 14px; }
     .field.review { background: var(--red-50); }
     .field.review small { color: var(--red); font-weight: 650; }
     .card .pill { align-self: flex-start; margin-top: auto; }`,
  );
}

function candidateCriteria() {
  const criteria = [
    {
      name: 'Two years leading a support team',
      quote: '“I have led a team of six advisers since 2023.”',
    },
    {
      name: 'Experience with a ticketing system',
      quote: '“Managed our help-desk queues and weekly reports.”',
    },
    { name: 'Clear written communication', quote: '“Wrote and kept up the team’s help articles.”' },
    { name: 'Available for weekend rotas', quote: null },
  ];
  return frame(
    'Shortlisting support',
    '· Application 14 of 62 · Support team lead',
    'people',
    `<div class="main">
      ${criteria
        .map(
          (item) =>
            `<div class="crit ${item.quote ? '' : 'gap'}"><span class="st ${item.quote ? 'pass' : 'flag'}">${icon(item.quote ? 'check' : 'flag', 14)}</span><b>${item.name}</b><span class="pill ${item.quote ? 'ok' : 'flag'}">${item.quote ? 'Met' : 'Gap'}</span><p>${item.quote ?? 'Not mentioned in the application. The recruiter decides.'}</p></div>`,
        )
        .join('')}
      <p class="foot">${icon('person', 15)}A recruiter makes every shortlisting decision.</p>
    </div>`,
    `.main { grid-template-rows: repeat(4, 1fr) auto; gap: 9px; }
     .crit { display: grid; grid-template-columns: 26px 1fr auto; column-gap: 12px; row-gap: 3px; align-items: center; border: 1px solid var(--line); border-radius: 12px; padding: 9px 14px; }
     .crit b { font: 680 17px/1.2 Archivo; font-stretch: 106%; color: var(--steel); }
     .crit p { grid-column: 2 / 4; font-size: 15px; font-style: italic; color: var(--muted); }
     .crit.gap { background: var(--red-50); border-color: var(--red-line); }
     .crit.gap p { font-style: normal; color: var(--red); font-weight: 600; }
     .crit .pill { padding: 5px 11px; font-size: 13.5px; }
     .foot { display: flex; align-items: center; gap: 8px; font-size: 14.5px; color: var(--muted); }`,
  );
}

function demandForecast() {
  const history = [420, 446, 431, 472, 518, 503, 482, 531, 559, 544, 588, 607];
  const forecast = [622, 641, 603, 659, 688, 671];
  const spread = [28, 38, 48, 58, 68, 78];
  const w = 700;
  const h = 250;
  const total = history.length + forecast.length;
  const x = (i: number) => 30 + (i * (w - 50)) / (total - 1);
  const y = (v: number) => h - 20 - ((v - 380) / (800 - 380)) * (h - 40);
  const line = (values: number[], offset: number) =>
    values
      .map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i + offset).toFixed(1)} ${y(v).toFixed(1)}`)
      .join(' ');
  const last = history.length - 1;
  const band =
    `M${x(last).toFixed(1)} ${y(history[last]!).toFixed(1)} ` +
    forecast
      .map((v, i) => `L${x(i + history.length).toFixed(1)} ${y(v + spread[i]!).toFixed(1)}`)
      .join(' ') +
    ' ' +
    [...forecast]
      .map((v, i) => ({ v, i }))
      .reverse()
      .map(({ v, i }) => `L${x(i + history.length).toFixed(1)} ${y(v - spread[i]!).toFixed(1)}`)
      .join(' ') +
    ' Z';
  const forecastLine = `M${x(last).toFixed(1)} ${y(history[last]!).toFixed(1)} ${line(forecast, history.length).replace(/^M/, 'L')}`;
  const grid = [450, 600, 750]
    .map(
      (v) =>
        `<line x1="30" x2="${w - 20}" y1="${y(v)}" y2="${y(v)}" stroke="#bccac0" stroke-width="1"/><text x="0" y="${y(v) + 5}" font-size="13" fill="#42554c">${v}</text>`,
    )
    .join('');
  return frame(
    'Demand forecast',
    '· Weekly orders · Site A',
    'chart',
    `<div class="main">
      <div class="legend"><span><i class="k-actual"></i>Orders recorded</span><span><i class="k-fore"></i>Forecast</span><span><i class="k-band"></i>Likely range</span></div>
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none">
        ${grid}
        <path d="${band}" fill="#286149" fill-opacity="0.12"/>
        <line x1="${x(last)}" x2="${x(last)}" y1="10" y2="${h - 20}" stroke="#626c61" stroke-dasharray="4 4"/>
        <text x="${x(last) + 8}" y="22" font-size="13" fill="#42554c">Today</text>
        <path d="${line(history, 0)}" fill="none" stroke="#286149" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="${forecastLine}" fill="none" stroke="#286149" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>
        <circle cx="${x(last)}" cy="${y(history[last]!)}" r="5.5" fill="#f4f7ef" stroke="#922030" stroke-width="3"/>
      </svg>
      <div class="axis muted"><span>Last 12 weeks</span><span>Next 6 weeks</span></div>
    </div>`,
    `.main { grid-template-rows: auto 1fr auto; gap: 8px; }
     .legend { display: flex; gap: 22px; font-size: 15px; color: var(--muted); }
     .legend span { display: inline-flex; align-items: center; gap: 8px; }
     .legend i { display: inline-block; width: 26px; height: 0; border-top: 3.5px solid var(--steel); }
     .legend .k-fore { border-top-style: dashed; }
     .legend .k-band { height: 14px; border: 0; border-radius: 3px; background: rgba(42,55,43,.14); }
     .axis { display: flex; justify-content: space-between; font-size: 14px; padding: 0 20px 0 30px; }`,
  );
}

// Only solution screens belong here. Stock photographs are immutable.

const frames: Record<`solution-${string}`, () => string> = {
  'solution-policy-answer': policyAnswer,
  'solution-call-routing': callRouting,
  'solution-approval-routing': approvalRouting,
  'solution-document-intake': documentIntake,
  'solution-candidate-criteria': candidateCriteria,
  'solution-demand-forecast': demandForecast,
};

test.beforeAll(() => mkdirSync(OUT, { recursive: true }));

for (const [id, build] of Object.entries(frames)) {
  test(id, async ({ page }) => {
    await page.setContent(build(), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => {
      const offenders: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>('.win *')) {
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow === 'visible') {
          if (el.closest('svg')) continue;
          offenders.push(`${el.tagName.toLowerCase()}.${el.className}`);
        }
      }
      const win = document.querySelector('.win') as HTMLElement;
      if (win.scrollHeight > win.clientHeight + 1) offenders.push('window content is too tall');
      return offenders;
    });
    if (overflow.length) throw new Error(`${id} overflows: ${overflow.join(', ')}`);
    const png = await page.screenshot({ type: 'png' });
    for (const width of WIDTHS) {
      await sharp(png)
        .resize({ width })
        .webp({ quality: 82, effort: 6, smartSubsample: true })
        .toFile(resolve(OUT, `${id}-${width}.webp`));
    }
  });
}

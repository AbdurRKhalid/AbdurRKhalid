#!/usr/bin/env node
// Generates the Windows Vista (Aero) themed SVG panels used by README.md.
// Run locally with `node scripts/generate-vista.mjs` (Node 18+, no dependencies).
// In GitHub Actions, GITHUB_TOKEN is used to query the contribution calendar via GraphQL;
// without it, the public contributions page is parsed instead.

import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USER = 'AbdurRKhalid';
const NAME = 'Abdur Rehman Khalid';
const TAGLINE = 'Full-Stack Developer passionate about building scalable cloud solutions';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'vista');
const UA = 'vista-readme-generator';
const FONT = `'Segoe UI', 'Segoe UI Web (West European)', Tahoma, 'Helvetica Neue', Arial, sans-serif`;
const W = 840;
const HEADING = '#1e3287';

const SKILLS = [
  {
    group: 'Programming Languages',
    items: [
      ['Java', 'java/java-original-wordmark'],
      ['JavaScript', 'javascript/javascript-original'],
      ['TypeScript', 'typescript/typescript-original'],
      ['C', 'c/c-original'],
      ['Python', 'python/python-original-wordmark'],
    ],
  },
  {
    group: 'Frameworks',
    items: [
      ['Angular', 'angularjs/angularjs-plain'],
      ['Spring Boot', 'spring/spring-original-wordmark'],
      ['Node.js', 'nodejs/nodejs-original'],
      ['React', 'react/react-original-wordmark'],
    ],
  },
  {
    group: 'Databases',
    items: [
      ['MySQL', 'mysql/mysql-original-wordmark'],
      ['PostgreSQL', 'postgresql/postgresql-original-wordmark'],
      ['MongoDB', 'mongodb/mongodb-original-wordmark'],
    ],
  },
];

const ABOUT = [
  ['briefcase', 'Currently working at', ['Allex.ai']],
  ['book', 'Currently learning', ['Software Architecture', 'and System Design']],
  ['bubble', 'Likes to talk about', ['TypeScript, React, Kubernetes,', 'Node.js and Databases']],
  ['envelope', 'Ask me anything', ['abdur.r.khalid@gmail.com']],
  ['people', 'Connect with me', ['linkedin.com/in/abdur-r-khalid']],
  ['globe', 'Find my code', [`github.com/${USER}`]],
];

const BUTTONS = [
  ['email', 'envelope', 'Email'],
  ['linkedin', 'people', 'LinkedIn'],
  ['allex', 'briefcase', 'Allex.ai'],
  ['github', 'globe', 'GitHub'],
];

// ---------------------------------------------------------------- helpers

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (iso) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
};
const TODAY = new Date().toISOString().slice(0, 10);

const svg = (w, h, body, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="${esc(FONT)}">\n<title>${esc(label)}</title>\n${body}\n</svg>\n`;

async function fetchDataUri(url, fallbackType) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  const type = (res.headers.get('content-type') || fallbackType).split(';')[0];
  const buf = Buffer.from(await res.arrayBuffer());
  return `data:${type};base64,${buf.toString('base64')}`;
}

// ---------------------------------------------------------------- shared defs

const DEFS = `
<defs>
  <linearGradient id="aeroGlass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a6bfd9"/><stop offset=".06" stop-color="#86a4c4"/>
    <stop offset=".5" stop-color="#5f80a3"/><stop offset="1" stop-color="#44627f"/>
  </linearGradient>
  <linearGradient id="aeroSheen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity=".2"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="capBtn" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#eef4fa"/><stop offset=".45" stop-color="#c9d8e8"/>
    <stop offset=".5" stop-color="#a7bdd4"/><stop offset="1" stop-color="#cadbeb"/>
  </linearGradient>
  <linearGradient id="closeBtn" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f3bcae"/><stop offset=".45" stop-color="#d9705a"/>
    <stop offset=".5" stop-color="#c23a1f"/><stop offset="1" stop-color="#e2805a"/>
  </linearGradient>
  <radialGradient id="closeGlow" cx=".5" cy="1" r=".6">
    <stop offset="0" stop-color="#ffb27a" stop-opacity=".9"/><stop offset="1" stop-color="#ff6a3d" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="cmdBar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5f8bb0"/><stop offset=".5" stop-color="#36628a"/>
    <stop offset=".52" stop-color="#22496d"/><stop offset="1" stop-color="#2f6390"/>
  </linearGradient>
  <linearGradient id="paneLight" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe6f2"/>
  </linearGradient>
  <linearGradient id="colHeader" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f6f8fb"/><stop offset="1" stop-color="#e9eef4"/>
  </linearGradient>
  <linearGradient id="navPane" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f0f5fb"/>
  </linearGradient>
  <linearGradient id="selection" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f1f8fe"/><stop offset="1" stop-color="#c9e1fb"/>
  </linearGradient>
  <linearGradient id="hover" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fafdff"/><stop offset="1" stop-color="#e5f1fd"/>
  </linearGradient>
  <linearGradient id="groupLine" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#9fb7d3"/><stop offset="1" stop-color="#9fb7d3" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="navOrb" cx=".5" cy=".3" r=".7">
    <stop offset="0" stop-color="#b9e1ff"/><stop offset=".45" stop-color="#3d8be0"/><stop offset="1" stop-color="#0d3f88"/>
  </radialGradient>
  <radialGradient id="navOrbOff" cx=".5" cy=".3" r=".7">
    <stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#bcc6d0"/><stop offset="1" stop-color="#7d8b99"/>
  </radialGradient>
  <linearGradient id="fBack" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e8c56f"/><stop offset="1" stop-color="#c79a3d"/>
  </linearGradient>
  <linearGradient id="fFront" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fdeeb9"/><stop offset=".5" stop-color="#f7d983"/><stop offset="1" stop-color="#e9bd52"/>
  </linearGradient>
  <linearGradient id="gBrown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf9558"/><stop offset="1" stop-color="#84501f"/></linearGradient>
  <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#c9971b"/></linearGradient>
  <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78b8f5"/><stop offset="1" stop-color="#1c5aa8"/></linearGradient>
  <linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9be466"/><stop offset="1" stop-color="#3a961b"/></linearGradient>
  <linearGradient id="gSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7cc"/><stop offset="1" stop-color="#e2a574"/></linearGradient>
  <linearGradient id="gPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe5ef"/></linearGradient>
  <linearGradient id="gBubble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c6ddf5"/></linearGradient>
  <linearGradient id="gOrange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#e0661b"/></linearGradient>
  <radialGradient id="gGlobe" cx=".38" cy=".3" r=".8">
    <stop offset="0" stop-color="#bdeeff"/><stop offset=".5" stop-color="#3a9ad8"/><stop offset="1" stop-color="#0d4a86"/>
  </radialGradient>
  <filter id="titleGlow" x="-10%" y="-80%" width="120%" height="260%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="2" result="d"/>
    <feGaussianBlur in="d" stdDeviation="3" result="b"/>
    <feFlood flood-color="#fff" flood-opacity=".85"/>
    <feComposite in2="b" operator="in" result="g"/>
    <feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="winShadow" x="-5%" y="-5%" width="110%" height="115%"><feGaussianBlur stdDeviation="3.5"/></filter>
  <filter id="textShadow" x="-5%" y="-30%" width="110%" height="160%">
    <feDropShadow dx="0" dy="1" stdDeviation=".6" flood-color="#000" flood-opacity=".7"/>
  </filter>
</defs>`;

// ---------------------------------------------------------------- icons

const ICON32 = {
  briefcase: `
    <path d="M11 8V5.5A2.5 2.5 0 0 1 13.5 3h5A2.5 2.5 0 0 1 21 5.5V8" fill="none" stroke="#5c3a17" stroke-width="2"/>
    <rect x="2" y="8" width="28" height="20" rx="3" fill="url(#gBrown)" stroke="#5c3a17"/>
    <rect x="3" y="9" width="26" height="7" rx="2" fill="#fff" opacity=".25"/>
    <path d="M2.5 17h27" stroke="#5c3a17" stroke-opacity=".5"/>
    <rect x="13" y="14.5" width="6" height="5" rx="1" fill="url(#gGold)" stroke="#7a5a12" stroke-width=".8"/>`,
  book: `
    <path d="M4 5h17a3 3 0 0 1 3 3v21H7a3 3 0 0 1-3-3z" fill="url(#gBlue)" stroke="#123f78"/>
    <path d="M7 25.5h17V29H7a1.75 1.75 0 0 1 0-3.5z" fill="#fff" stroke="#8aa2bd" stroke-width=".8"/>
    <rect x="5" y="6" width="18" height="6" rx="2" fill="#fff" opacity=".25"/>
    <path d="M24 13c0-5 3-8 7-8 0 5-3 8-7 8z" fill="url(#gGreen)" stroke="#2f7a14" stroke-width=".8"/>
    <path d="M24 13c1-2.5 3-4.5 5.5-6" fill="none" stroke="#2f7a14" stroke-width=".8"/>`,
  bubble: `
    <path d="M5 4h22a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H15l-6.5 6v-6H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill="url(#gBubble)" stroke="#4a7fb8"/>
    <circle cx="10.5" cy="13.5" r="1.9" fill="#3d75b5"/><circle cx="16" cy="13.5" r="1.9" fill="#3d75b5"/><circle cx="21.5" cy="13.5" r="1.9" fill="#3d75b5"/>`,
  envelope: `
    <rect x="2" y="7" width="28" height="19" rx="2" fill="url(#gPaper)" stroke="#6b87a5"/>
    <path d="M3 25l10-8.5M29 25l-10-8.5" stroke="#a3b6ca"/>
    <path d="M2.8 8l13.2 10.5L29.2 8" fill="none" stroke="#6b87a5" stroke-width="1.2"/>
    <rect x="22" y="10" width="5" height="5" fill="#d9534f" opacity=".85"/>`,
  people: `
    <circle cx="21" cy="9" r="5" fill="url(#gSkin)" stroke="#a5704a" stroke-width=".8"/>
    <path d="M13 27a8 8.5 0 0 1 16 0z" fill="url(#gBlue)" stroke="#123f78" stroke-width=".8"/>
    <circle cx="12" cy="12.5" r="5.5" fill="url(#gSkin)" stroke="#a5704a" stroke-width=".8"/>
    <path d="M2.5 30a9.5 9 0 0 1 19 0z" fill="url(#gGreen)" stroke="#2f7a14" stroke-width=".8"/>`,
  globe: `
    <circle cx="16" cy="16" r="13.5" fill="url(#gGlobe)" stroke="#174f80"/>
    <path d="M9 8c3 1 5 0 6 2s-2 4 0 6 4 1 4 4-3 3-3 6c-3-1-4-4-4-6s-3-2-4-4 0-5 1-8zM20 6c2 0 5 2 6 5-2 0-3-1-4 0s1 3-1 3-2-2-2-4 0-3 1-4z" fill="#5fc248" opacity=".9"/>
    <ellipse cx="16" cy="16" rx="6" ry="13.5" fill="none" stroke="#fff" stroke-opacity=".35"/>
    <path d="M2.5 16h27" stroke="#fff" stroke-opacity=".35"/>
    <ellipse cx="13" cy="9" rx="8" ry="5" fill="#fff" opacity=".35"/>`,
  chart: `
    <rect x="3" y="3" width="26" height="26" rx="2" fill="url(#gPaper)" stroke="#6b87a5"/>
    <rect x="7" y="16" width="5" height="10" fill="url(#gBlue)"/><rect x="13.5" y="9" width="5" height="17" fill="url(#gGreen)"/>
    <rect x="20" y="13" width="5" height="13" fill="url(#gOrange)"/>`,
  flame: `
    <path d="M16 2c1 6 9 9 9 17a9 9 0 0 1-18 0c0-5 3-7 4-11 1 3 2 4 3 5 1-4 2-7 2-11z" fill="url(#gOrange)" stroke="#a8430d"/>
    <path d="M16 15c0 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8z" fill="#ffe9a1"/>`,
  trophy: `
    <path d="M9 4h14v8a7 7 0 0 1-14 0z" fill="url(#gGold)" stroke="#8a6410"/>
    <path d="M9 7H4c0 5 2 7 5.5 7.5M23 7h5c0 5-2 7-5.5 7.5" fill="none" stroke="#8a6410" stroke-width="1.6"/>
    <path d="M14 19h4v4h-4z" fill="#d6a827"/><rect x="9" y="23" width="14" height="5" rx="1" fill="url(#gBrown)" stroke="#5c3a17"/>
    <rect x="10.5" y="5" width="4" height="9" rx="2" fill="#fff" opacity=".45"/>`,
  calendar: `
    <rect x="3" y="5" width="26" height="24" rx="2" fill="url(#gPaper)" stroke="#6b87a5"/>
    <path d="M3 7a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v5H3z" fill="#d9534f"/>
    <path d="M9 3v5M23 3v5" stroke="#555" stroke-width="2" stroke-linecap="round"/>
    <text x="16" y="25.5" text-anchor="middle" font-size="11" font-weight="700" fill="#1e395b">31</text>`,
};

const icon32 = (name, x, y, size = 32) =>
  `<g transform="translate(${x} ${y}) scale(${size / 32})">${ICON32[name]}</g>`;

const folder = (x, y, size = 48) => `
  <g transform="translate(${x} ${y}) scale(${size / 48})">
    <path d="M4 9.5A1.5 1.5 0 0 1 5.5 8h12l4 4h20.5A1.5 1.5 0 0 1 43.5 13.5V40H4z" fill="url(#fBack)" stroke="#a37a26"/>
    <rect x="8" y="12" width="31" height="22" fill="#fff" stroke="#c9c9c9"/>
    <path d="M11 17h24M11 21h24M11 25h18" stroke="#d6dde6"/>
    <path d="M2.5 19.5A1.5 1.5 0 0 1 4 18h40.5a1.5 1.5 0 0 1 1.5 1.7L43.8 41.6A1.5 1.5 0 0 1 42.3 43H5.4A1.5 1.5 0 0 1 3.9 41.6z" fill="url(#fFront)" stroke="#b08529"/>
    <path d="M4.5 19.5h39.5" stroke="#fff" stroke-opacity=".85"/>
  </g>`;

// ---------------------------------------------------------------- window chrome

function captionButtons(R, T) {
  const cw = 43, bw = 26, h = 18;
  const cx = R - cw, mx = cx - bw, nx = mx - bw;
  return `
  <rect x="${nx}" y="${T}" width="${bw * 2}" height="${h}" rx="3.5" fill="url(#capBtn)" stroke="#1f3042" stroke-opacity=".8"/>
  <rect x="${nx + 1}" y="${T + 1}" width="${bw * 2 - 2}" height="${h - 2}" rx="2.5" fill="none" stroke="#fff" stroke-opacity=".6"/>
  <path d="M${mx} ${T + 1}v${h - 2}" stroke="#2c4259" stroke-opacity=".6"/>
  <rect x="${nx + 8}" y="${T + 10}" width="10" height="3" fill="#fff" stroke="#1d2c3b" stroke-width=".9"/>
  <rect x="${mx + 8}" y="${T + 4.5}" width="10" height="8.5" fill="none" stroke="#1d2c3b" stroke-width="3.4"/>
  <rect x="${mx + 8}" y="${T + 4.5}" width="10" height="8.5" fill="none" stroke="#fff" stroke-width="1.6"/>
  <rect x="${cx}" y="${T}" width="${cw}" height="${h}" rx="3.5" fill="url(#closeBtn)" stroke="#4b1a10"/>
  <ellipse cx="${cx + cw / 2}" cy="${T + h}" rx="${cw / 2 - 3}" ry="7" fill="url(#closeGlow)"/>
  <rect x="${cx + 1}" y="${T + 1}" width="${cw - 2}" height="${h - 2}" rx="2.5" fill="none" stroke="#fff" stroke-opacity=".45"/>
  <path d="M${cx + 17} ${T + 5}l9 8.5M${cx + 26} ${T + 5}l-9 8.5" stroke="#3a0d05" stroke-width="3.8" stroke-linecap="round"/>
  <path d="M${cx + 17} ${T + 5}l9 8.5M${cx + 26} ${T + 5}l-9 8.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
}

function windowFrame({ id, x, y, w, h, title = '', icon = '' }) {
  const streaks = [
    [0.08, 60, 0.1], [0.22, 24, 0.14], [0.31, 90, 0.07], [0.55, 40, 0.12], [0.63, 16, 0.16], [0.78, 110, 0.06], [0.93, 30, 0.12],
  ]
    .map(([o, bw, op]) => {
      const sx = x + o * w;
      const k = h * 0.45;
      return `<path d="M${sx} ${y}h${bw}l-${k} ${h}h-${bw}z" fill="#fff" opacity="${op}"/>`;
    })
    .join('');
  return `
  <g opacity=".55" transform="translate(0 2)" filter="url(#winShadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#0b1520"/></g>
  <clipPath id="clip-${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></clipPath>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#aeroGlass)"/>
  <g clip-path="url(#clip-${id})">${streaks}<rect x="${x}" y="${y}" width="${w}" height="30" fill="url(#aeroSheen)"/></g>
  <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="7.5" fill="none" stroke="#0e1a26" stroke-opacity=".9"/>
  <rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="6.5" fill="none" stroke="#fff" stroke-opacity=".45"/>
  ${icon}
  ${title ? `<text x="${x + (icon ? 32 : 12)}" y="${y + 20}" font-size="13" fill="#000" filter="url(#titleGlow)">${esc(title)}</text>` : ''}
  ${captionButtons(x + w - 7, y + 1)}`;
}

const clientRect = (x, y, w, h) => `
  <rect x="${x - 0.5}" y="${y - 0.5}" width="${w + 1}" height="${h + 1}" fill="none" stroke="#2c4259" stroke-opacity=".8"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;

// ---------------------------------------------------------------- 1. Welcome Center header

function welcomeCenter(avatar) {
  const H = 404;
  const wx = 36, wy = 28, ww = W - 72, wh = 350;
  const cx = wx + 8, cy = wy + 30, cw = ww - 16, ch = wh - 38;

  const aurora = `
  <defs>
    <linearGradient id="wall" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#0b4a2c"/><stop offset=".35" stop-color="#0f7b62"/>
      <stop offset=".68" stop-color="#1560a3"/><stop offset="1" stop-color="#0a2457"/>
    </linearGradient>
    <filter id="blur40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
    <filter id="blur8" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="blur1"><feGaussianBlur stdDeviation="1"/></filter>
    <clipPath id="wallClip"><rect width="${W}" height="${H}" rx="10"/></clipPath>
  </defs>
  <g clip-path="url(#wallClip)">
    <rect width="${W}" height="${H}" fill="url(#wall)"/>
    <ellipse cx="160" cy="350" rx="280" ry="90" fill="#86e85c" opacity=".55" filter="url(#blur40)"/>
    <ellipse cx="520" cy="70" rx="320" ry="70" fill="#53d4ff" opacity=".4" filter="url(#blur40)"/>
    <ellipse cx="780" cy="320" rx="220" ry="120" fill="#1a3a9e" opacity=".7" filter="url(#blur40)"/>
    <g filter="url(#blur8)" fill="none">
      <path d="M-40 330C200 190 430 400 880 150" stroke="#d9ffd0" stroke-width="34" opacity=".28">
        <animate attributeName="opacity" values=".18;.38;.18" dur="9s" repeatCount="indefinite"/>
      </path>
      <path d="M-40 390C260 280 540 440 880 230" stroke="#bff3ff" stroke-width="22" opacity=".22">
        <animate attributeName="opacity" values=".3;.12;.3" dur="11s" repeatCount="indefinite"/>
      </path>
      <path d="M-40 60C240 140 520 0 880 90" stroke="#9fe7ff" stroke-width="18" opacity=".2"/>
    </g>
    <g filter="url(#blur1)" fill="none" stroke="#fff">
      <path d="M-40 335C200 195 430 405 880 155" stroke-width="1.6" opacity=".55"/>
      <path d="M-40 380C260 270 540 430 880 222" stroke-width="1.2" opacity=".4"/>
      <path d="M-40 70C240 150 520 10 880 100" stroke-width="1" opacity=".35"/>
    </g>
  </g>`;

  const orbIcon = `
    <circle cx="${wx + 18}" cy="${wy + 15}" r="8" fill="url(#navOrb)" stroke="#0b2f63"/>
    <ellipse cx="${wx + 18}" cy="${wy + 11.5}" rx="5" ry="3" fill="#fff" opacity=".6"/>`;

  const avatarBlock = avatar
    ? `<clipPath id="avClip"><rect x="${cx + 25}" y="${cy + 21}" width="76" height="76" rx="4"/></clipPath>
       <image href="${avatar}" x="${cx + 25}" y="${cy + 21}" width="76" height="76" clip-path="url(#avClip)" preserveAspectRatio="xMidYMid slice"/>`
    : `${icon32('people', cx + 31, cy + 27, 64)}`;

  const tiles = ABOUT.map(([ic, title, lines], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const tx = cx + 16 + col * 246, ty = cy + 156 + row * 62;
    const hl = i === 0
      ? `<rect x="${tx - 6}" y="${ty - 6}" width="236" height="56" rx="3" fill="url(#hover)" stroke="#b8d6fb"/>`
      : '';
    const text = lines
      .map((l, j) => `<text x="${tx + 44}" y="${ty + 30 + j * 14}" font-size="11.5" fill="#5a5a5a">${esc(l)}</text>`)
      .join('');
    return `${hl}${icon32(ic, tx, ty + 2)}
      <text x="${tx + 44}" y="${ty + 14}" font-size="12.5" fill="#1e1e1e">${esc(title)}</text>${text}`;
  }).join('');

  const body = `${DEFS}${aurora}
  ${windowFrame({ id: 'wc', x: wx, y: wy, w: ww, h: wh, title: 'Welcome Center', icon: orbIcon })}
  ${clientRect(cx, cy, cw, ch)}
  <defs>
    <linearGradient id="wcTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e2ecf7"/></linearGradient>
    <linearGradient id="wcWave" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9cc6ef" stop-opacity="0"/><stop offset="1" stop-color="#7fb2e6" stop-opacity=".55"/></linearGradient>
  </defs>
  <rect x="${cx}" y="${cy}" width="${cw}" height="118" fill="url(#wcTop)"/>
  <path d="M${cx + 300} ${cy + 118}C${cx + 480} ${cy + 70} ${cx + 600} ${cy + 130} ${cx + cw} ${cy + 20}V${cy + 118}z" fill="url(#wcWave)"/>
  <path d="M${cx + 360} ${cy + 118}C${cx + 520} ${cy + 90} ${cx + 640} ${cy + 125} ${cx + cw} ${cy + 55}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.5"/>
  <path d="M${cx} ${cy + 118.5}h${cw}" stroke="#c4d4e4"/>
  <rect x="${cx + 19}" y="${cy + 15}" width="88" height="88" rx="7" fill="url(#gPaper)" stroke="#8ea8c3"/>
  <rect x="${cx + 20}" y="${cy + 16}" width="86" height="40" rx="6" fill="#fff" opacity=".6"/>
  ${avatarBlock}
  <rect x="${cx + 24.5}" y="${cy + 20.5}" width="77" height="77" rx="4.5" fill="none" stroke="#6f8aa6" stroke-opacity=".6"/>
  <text x="${cx + 126}" y="${cy + 46}" font-size="25" font-weight="300" fill="#1e395b">${esc(NAME)}</text>
  <text x="${cx + 127}" y="${cy + 71}" font-size="13" fill="#333">${esc(TAGLINE)}</text>
  <text x="${cx + 127}" y="${cy + 94}" font-size="11.5" fill="#5a6b7d">Full-Stack · Cloud · System Design   |   @${esc(USER)}</text>

  <text x="${cx + 16}" y="${cy + 140}" font-size="13" fill="${HEADING}">Get to know me (${ABOUT.length})</text>
  <rect x="${cx + 150}" y="${cy + 135.5}" width="${cw - 166}" height="1" fill="url(#groupLine)"/>
  ${tiles}

  <rect x="${cx}" y="${cy + ch - 32}" width="${cw}" height="32" fill="url(#paneLight)"/>
  <path d="M${cx} ${cy + ch - 31.5}h${cw}" stroke="#c4d4e4"/>
  <rect x="${cx + 14.5}" y="${cy + ch - 22.5}" width="13" height="13" rx="2" fill="url(#gPaper)" stroke="#8e8f8f"/>
  <path d="M${cx + 17.5} ${cy + ch - 16}l2.6 3 4.5-6" fill="none" stroke="#1d3a5c" stroke-width="1.8"/>
  <text x="${cx + 34}" y="${cy + ch - 12}" font-size="12" fill="#1e1e1e">Run at startup</text>
  <text x="${cx + cw - 14}" y="${cy + ch - 12}" font-size="11.5" fill="#5a6b7d" text-anchor="end">Thanks for stopping by my GitHub profile</text>`;

  return svg(W, H, body, `${NAME} — ${TAGLINE}`);
}

// ---------------------------------------------------------------- 2. Explorer (skills)

function explorer(iconUris) {
  const x = 6, y = 6, w = W - 12;
  const cx = x + 8, cw = w - 16;
  const cy = y + 66;
  const navW = 168;
  const groupH = 128;
  const bodyTop = cy + 30;
  const listTop = bodyTop + 24;
  const bodyH = 24 + 12 + SKILLS.length * groupH;
  const detailsH = 62;
  const ch = 30 + bodyH + detailsH;
  const h = 66 + ch + 8;
  const total = SKILLS.reduce((n, g) => n + g.items.length, 0);

  // address bar
  const addr = `
  <circle cx="${x + 26}" cy="${y + 46}" r="12" fill="url(#navOrb)" stroke="#0b2f63"/>
  <ellipse cx="${x + 26}" cy="${y + 40.5}" rx="7.5" ry="4.5" fill="#fff" opacity=".55"/>
  <path d="M${x + 31} ${y + 46}h-9m4-5-5 5 5 5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="${x + 54}" cy="${y + 46}" r="12" fill="url(#navOrbOff)" stroke="#5f6d7b"/>
  <ellipse cx="${x + 54}" cy="${y + 40.5}" rx="7.5" ry="4.5" fill="#fff" opacity=".55"/>
  <path d="M${x + 49} ${y + 46}h9m-4-5 5 5-5 5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M${x + 70} ${y + 44}l3 3 3-3" fill="none" stroke="#e8f0f8" stroke-width="1.2"/>
  <rect x="${x + 84.5}" y="${y + 34.5}" width="${w - 300}" height="23" rx="2" fill="#fff" stroke="#3a536d"/>
  ${folder(x + 89, y + 37, 17)}
  <text x="${x + 112}" y="${y + 50.5}" font-size="12" fill="#1e1e1e">
    <tspan fill="#555">▸</tspan> ${esc(NAME)} <tspan fill="#555">▸</tspan> Skills <tspan fill="#555">▸</tspan>
  </text>
  <path d="M${x + w - 238} ${y + 35}v22" stroke="#c9d5e1"/>
  <path d="M${x + w - 232} ${y + 44}l3 3 3-3" fill="none" stroke="#444" stroke-width="1.2"/>
  <path d="M${x + w - 220} ${y + 46}a5 5 0 1 1 1.5 3.6" fill="none" stroke="#2c9a2c" stroke-width="1.8"/>
  <path d="M${x + w - 220} ${y + 41.5}v4.5h4.5" fill="none" stroke="#2c9a2c" stroke-width="1.8"/>
  <rect x="${x + w - 205.5}" y="${y + 34.5}" width="196" height="23" rx="2" fill="#fff" stroke="#3a536d"/>
  <text x="${x + w - 198}" y="${y + 50.5}" font-size="12" font-style="italic" fill="#8a8a8a">Search</text>
  <circle cx="${x + w - 28}" cy="${y + 44.5}" r="4.5" fill="none" stroke="#2a62a8" stroke-width="1.8"/>
  <path d="M${x + w - 24.5} ${y + 48}l4 4" stroke="#2a62a8" stroke-width="2.2" stroke-linecap="round"/>`;

  // command bar
  const cmd = `
  <rect x="${cx}" y="${cy}" width="${cw}" height="30" fill="url(#cmdBar)"/>
  <path d="M${cx} ${cy + 0.5}h${cw}" stroke="#9cbbd6" stroke-opacity=".8"/>
  <g font-size="12" fill="#fff" filter="url(#textShadow)">
    <text x="${cx + 14}" y="${cy + 19.5}">Organize ▾</text>
    <text x="${cx + 98}" y="${cy + 19.5}">Views ▾</text>
    <text x="${cx + 168}" y="${cy + 19.5}">Share</text>
    <text x="${cx + 222}" y="${cy + 19.5}">Burn</text>
  </g>
  <path d="M${cx + 86} ${cy + 7}v16M${cx + 156} ${cy + 7}v16M${cx + 210} ${cy + 7}v16" stroke="#0f2a44" stroke-opacity=".6"/>
  <path d="M${cx + 87} ${cy + 7}v16M${cx + 157} ${cy + 7}v16M${cx + 211} ${cy + 7}v16" stroke="#fff" stroke-opacity=".2"/>
  <circle cx="${cx + cw - 18}" cy="${cy + 15}" r="7" fill="url(#navOrb)" stroke="#0b2f63"/>
  <text x="${cx + cw - 18}" y="${cy + 19}" font-size="10" font-weight="700" fill="#fff" text-anchor="middle">?</text>`;

  // nav pane
  const navItems = [['Welcome Center', false], ['Skills', true], ['Contributions', false]];
  const nav = `
  <rect x="${cx}" y="${bodyTop}" width="${navW}" height="${bodyH}" fill="url(#navPane)"/>
  <path d="M${cx + navW + 0.5} ${bodyTop}v${bodyH}" stroke="#c5d5e6"/>
  <text x="${cx + 12}" y="${bodyTop + 24}" font-size="12" fill="${HEADING}">Favorite Links</text>
  ${navItems.map(([label, sel], i) => {
    const iy = bodyTop + 36 + i * 26;
    return `${sel ? `<rect x="${cx + 6.5}" y="${iy - 2.5}" width="${navW - 13}" height="23" rx="2" fill="url(#selection)" stroke="#84acdd"/>` : ''}
      ${folder(cx + 12, iy, 18)}
      <text x="${cx + 36}" y="${iy + 13.5}" font-size="12" fill="#1e1e1e">${esc(label)}</text>`;
  }).join('')}
  <path d="M${cx} ${bodyTop + bodyH - 30.5}h${navW}" stroke="#c5d5e6"/>
  <rect x="${cx}" y="${bodyTop + bodyH - 30}" width="${navW}" height="30" fill="url(#paneLight)"/>
  <text x="${cx + 12}" y="${bodyTop + bodyH - 10}" font-size="12" fill="${HEADING}">Folders</text>
  <path d="M${cx + navW - 22} ${bodyTop + bodyH - 13}l4-4 4 4" fill="none" stroke="#555" stroke-width="1.3"/>`;

  // content
  const lx = cx + navW + 1, lw = cw - navW - 1;
  const cols = [['Name', 0], ['Category', 200], ['Tags', 330], ['Rating', 460]];
  const header = `
  <rect x="${lx}" y="${bodyTop}" width="${lw}" height="24" fill="url(#colHeader)"/>
  <path d="M${lx} ${bodyTop + 23.5}h${lw}" stroke="#d5dfea"/>
  ${cols.map(([c, o]) => `<text x="${lx + 14 + o}" y="${bodyTop + 16}" font-size="12" fill="#4c607a">${c}</text>
    <path d="M${lx + 6 + o + (o ? 0 : 190)} ${bodyTop + 3}v18" stroke="#dfe6ee"/>`).join('')}`;

  let groups = '';
  SKILLS.forEach((g, gi) => {
    const gy = listTop + 12 + gi * groupH;
    const label = `${g.group} (${g.items.length})`;
    const lineX = lx + 22 + label.length * 7.2;
    groups += `
    <path d="M${lx + 10} ${gy + 7}l4 4 4-4" fill="none" stroke="#3d5a80" stroke-width="1.3"/>
    <text x="${lx + 24}" y="${gy + 14}" font-size="13" fill="${HEADING}">${esc(label)}</text>
    <rect x="${lineX}" y="${gy + 9.5}" width="${lx + lw - 14 - lineX}" height="1" fill="url(#groupLine)"/>`;
    g.items.forEach(([name, key], i) => {
      const tx = lx + 18 + i * 104, ty = gy + 24;
      const sel = gi === 0 && i === 0;
      groups += `
      ${sel ? `<rect x="${tx + 0.5}" y="${ty + 0.5}" width="95" height="91" rx="3" fill="url(#selection)" stroke="#84acdd"/>
               <rect x="${tx + 1.5}" y="${ty + 1.5}" width="93" height="89" rx="2" fill="none" stroke="#fff" stroke-opacity=".7"/>` : ''}
      <image href="${iconUris[key]}" x="${tx + 24}" y="${ty + 10}" width="48" height="48"/>
      <text x="${tx + 48}" y="${ty + 78}" font-size="12" fill="#1e1e1e" text-anchor="middle">${esc(name)}</text>`;
    });
  });

  // details pane
  const dy = bodyTop + bodyH;
  const details = `
  <rect x="${cx}" y="${dy}" width="${cw}" height="${detailsH}" fill="url(#paneLight)"/>
  <path d="M${cx} ${dy + 0.5}h${cw}" stroke="#a9bdd2"/>
  ${folder(cx + 16, dy + 7, 48)}
  <text x="${cx + 78}" y="${dy + 27}" font-size="15" fill="#1e1e1e">Skills</text>
  <text x="${cx + 78}" y="${dy + 46}" font-size="12" fill="#5a6b7d">${total} items</text>
  <text x="${cx + 250}" y="${dy + 27}" font-size="12" fill="#5a6b7d">Tags: <tspan fill="#1e1e1e">Full-Stack; Cloud; Databases</tspan></text>
  <text x="${cx + 250}" y="${dy + 46}" font-size="12" fill="#5a6b7d">Date modified: <tspan fill="#1e1e1e">${fmtDate(TODAY)}</tspan></text>
  <text x="${cx + 520}" y="${dy + 27}" font-size="12" fill="#5a6b7d">Rating: <tspan fill="#f0a30a" font-size="13">★★★★★</tspan></text>`;

  const body = `${DEFS}
  ${windowFrame({ id: 'ex', x, y, w, h })}
  ${addr}
  ${clientRect(cx, cy, cw, ch)}
  ${cmd}${nav}
  <rect x="${lx}" y="${bodyTop}" width="${lw}" height="${bodyH}" fill="#fff"/>
  ${header}${groups}${details}`;

  return svg(W, h + 12, body, `Skills: ${SKILLS.map((g) => `${g.group} — ${g.items.map((i) => i[0]).join(', ')}`).join('; ')}`);
}

// ---------------------------------------------------------------- 3. Contributions

async function getContributions() {
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    try {
      const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
        weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': UA },
        body: JSON.stringify({ query, variables: { login: USER } }),
      });
      const json = await res.json();
      if (json.errors || !json.data?.user) throw new Error(JSON.stringify(json.errors || json));
      const L = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
      return json.data.user.contributionsCollection.contributionCalendar.weeks.flatMap((w) =>
        w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: L[d.contributionLevel] ?? 0 })),
      );
    } catch (e) {
      console.warn('GraphQL failed, falling back to HTML:', e.message);
    }
  }
  const res = await fetch(`https://github.com/users/${USER}/contributions`, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`contributions page -> HTTP ${res.status}`);
  const html = await res.text();
  const cells = new Map();
  for (const m of html.matchAll(/<td\b[^>]*?data-date="([\d-]+)"[^>]*>/g)) {
    const id = /\bid="([^"]+)"/.exec(m[0])?.[1];
    const level = Number(/data-level="(\d)"/.exec(m[0])?.[1] ?? 0);
    if (id) cells.set(id, { date: m[1], level, count: 0 });
  }
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const c = cells.get(m[1]);
    const n = c && /^(\d[\d,]*) contribution/.exec(m[2].trim());
    if (n) c.count = Number(n[1].replace(/,/g, ''));
  }
  if (!cells.size) throw new Error('No contribution cells found');
  return [...cells.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function stats(days) {
  const total = days.reduce((s, d) => s + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--; // today may not have contributions yet
  let current = 0;
  while (i >= 0 && days[i].count > 0) { current++; i--; }
  const best = days.reduce((b, d) => (d.count > b.count ? d : b), { count: 0, date: null });
  return { total, active, longest, current, best };
}

function contributions(days) {
  const s = stats(days);
  const x = 6, y = 6, w = W - 12;
  const cx = x + 8, cy = y + 30, cw = w - 16;
  const step = 14, cell = 11;
  const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const weeks = Math.ceil((days.length + firstDow) / 7);
  const gridW = weeks * step;
  const gx = cx + Math.round((cw - gridW - 30) / 2) + 30;
  const gy = cy + 112;

  const levels = [
    ['#eef3f8', '#f7fafd', '#d3dfeb'],
    ['#a9d0f5', '#d6ebfd', '#7fb0e0'],
    ['#5aa6ea', '#a5d2fb', '#3b84cc'],
    ['#2a7bd0', '#7cbcf5', '#1a5ea8'],
    ['#0f4f9a', '#4c8fd6', '#0a3870'],
  ];
  const lvlDefs = levels.map(([base, top], i) => `
    <linearGradient id="lv${i}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset=".45" stop-color="${top}"/>
      <stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${base}"/>
    </linearGradient>`).join('');

  let cellsSvg = '';
  const monthCols = [];
  days.forEach((d, i) => {
    const idx = i + firstDow;
    const col = Math.floor(idx / 7), row = idx % 7;
    const lv = Math.min(4, Math.max(0, d.level));
    cellsSvg += `<rect x="${gx + col * step}" y="${gy + row * step}" width="${cell}" height="${cell}" rx="2" fill="url(#lv${lv})" stroke="${levels[lv][2]}" stroke-width=".6"><title>${d.count} contribution${d.count === 1 ? '' : 's'} on ${fmtDate(d.date)}</title></rect>`;
    // Label a month at the column holding its first Sunday, like GitHub does.
    const m = new Date(`${d.date}T00:00:00Z`).getUTCMonth();
    if (row === 0 && monthCols.at(-1)?.m !== m) monthCols.push({ col, m });
  });
  const months = monthCols
    .filter((mc, i) => !monthCols[i + 1] || monthCols[i + 1].col - mc.col >= 3)
    .map(({ col, m }) => `<text x="${gx + col * step}" y="${gy - 8}" font-size="11" fill="#5a6b7d">${MONTHS[m]}</text>`)
    .join('');
  const dayLabels = [['Mon', 1], ['Wed', 3], ['Fri', 5]]
    .map(([l, r]) => `<text x="${gx - 8}" y="${gy + r * step + 9.5}" font-size="10.5" fill="#5a6b7d" text-anchor="end">${l}</text>`)
    .join('');
  const legendX = gx + gridW - 5 * step - 34;
  const legendY = gy + 7 * step + 10;
  const legend = `<text x="${legendX - 6}" y="${legendY + 9.5}" font-size="11" fill="#5a6b7d" text-anchor="end">Less</text>
    ${levels.map((l, i) => `<rect x="${legendX + i * step}" y="${legendY}" width="${cell}" height="${cell}" rx="2" fill="url(#lv${i})" stroke="${l[2]}" stroke-width=".6"/>`).join('')}
    <text x="${legendX + 5 * step + 3}" y="${legendY + 9.5}" font-size="11" fill="#5a6b7d">More</text>`;
  const panel = `<rect x="${gx - 44.5}" y="${gy - 30.5}" width="${gridW + 58}" height="${7 * step + 58}" rx="3" fill="#fbfdff" stroke="#c4d4e4"/>`;

  // stat tiles
  const ty = gy + 7 * step + 46;
  const tiles = [
    ['chart', fmt(s.total), 'Total contributions'],
    ['flame', `${s.current} day${s.current === 1 ? '' : 's'}`, 'Current streak'],
    ['trophy', `${s.longest} day${s.longest === 1 ? '' : 's'}`, 'Longest streak'],
    ['calendar', s.best.date ? `${s.best.count}` : '—', s.best.date ? `Busiest day · ${fmtDate(s.best.date)}` : 'Busiest day'],
  ];
  const tw = (cw - 40 - 3 * 12) / 4;
  const tileSvg = tiles.map(([ic, val, label], i) => {
    const tx = cx + 20 + i * (tw + 12);
    return `<rect x="${tx + 0.5}" y="${ty + 0.5}" width="${tw}" height="62" rx="4" fill="url(#paneLight)" stroke="#b5c7db"/>
      <rect x="${tx + 1.5}" y="${ty + 1.5}" width="${tw - 2}" height="28" rx="3" fill="#fff" opacity=".7"/>
      ${icon32(ic, tx + 12, ty + 15)}
      <text x="${tx + 54}" y="${ty + 30}" font-size="20" font-weight="300" fill="#1e395b">${esc(val)}</text>
      <text x="${tx + 54}" y="${ty + 48}" font-size="11" fill="#5a6b7d">${esc(label)}</text>`;
  }).join('');

  // Vista progress bar
  const py = ty + 84;
  const pw = cw - 40, px = cx + 20;
  const pct = days.length ? s.active / days.length : 0;
  const fillW = Math.max(4, Math.round((pw - 2) * pct));
  const progress = `
  <defs>
    <linearGradient id="pbTrack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e3e3"/><stop offset="1" stop-color="#fafafa"/></linearGradient>
    <linearGradient id="pbFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d9ffcc"/><stop offset=".45" stop-color="#63dc4b"/>
      <stop offset=".5" stop-color="#16b30b"/><stop offset="1" stop-color="#5fd84a"/>
    </linearGradient>
    <linearGradient id="pbShine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="pbClip"><rect x="${px + 1}" y="${py + 21}" width="${fillW}" height="14"/></clipPath>
  </defs>
  <text x="${px}" y="${py + 12}" font-size="12" fill="#1e1e1e">Active days in the last year</text>
  <text x="${px + pw}" y="${py + 12}" font-size="12" fill="#5a6b7d" text-anchor="end">${s.active} active of ${days.length} days (${Math.round(pct * 100)}%)</text>
  <rect x="${px + 0.5}" y="${py + 20.5}" width="${pw - 1}" height="15" rx="2.5" fill="url(#pbTrack)" stroke="#a8a8a8"/>
  <rect x="${px + 1}" y="${py + 21}" width="${fillW}" height="14" rx="2" fill="url(#pbFill)"/>
  <g clip-path="url(#pbClip)">
    <rect x="${px - 120}" y="${py + 21}" width="120" height="14" fill="url(#pbShine)">
      <animate attributeName="x" from="${px - 120}" to="${px + fillW}" dur="2.6s" repeatCount="indefinite"/>
    </rect>
  </g>`;

  const statusY = py + 52;
  const ch = statusY + 26 - cy;
  const h = ch + 38;
  const status = `
  <rect x="${cx}" y="${statusY}" width="${cw}" height="26" fill="url(#paneLight)"/>
  <path d="M${cx} ${statusY + 0.5}h${cw}" stroke="#a9bdd2"/>
  <text x="${cx + 12}" y="${statusY + 17}" font-size="11.5" fill="#3d4f63">Last updated ${fmtDate(TODAY)}  ·  refreshed daily by GitHub Actions</text>
  <text x="${cx + cw - 12}" y="${statusY + 17}" font-size="11.5" fill="#3d4f63" text-anchor="end">github.com/${USER}</text>`;

  const chartIcon = icon32('chart', x + 10, y + 6, 17);
  const body = `${DEFS}<defs>${lvlDefs}</defs>
  ${windowFrame({ id: 'ct', x, y, w, h, title: 'Contribution Monitor', icon: chartIcon })}
  ${clientRect(cx, cy, cw, ch)}
  <rect x="${cx}" y="${cy}" width="${cw}" height="70" fill="url(#paneLight)" opacity=".55"/>
  ${icon32('chart', cx + 20, cy + 18, 36)}
  <text x="${cx + 68}" y="${cy + 33}" font-size="16" fill="${HEADING}">GitHub contribution activity</text>
  <text x="${cx + 68}" y="${cy + 53}" font-size="12" fill="#5a6b7d">${fmt(s.total)} contributions in the last year</text>
  <path d="M${cx} ${cy + 70.5}h${cw}" stroke="#d5dfea"/>
  ${panel}${months}${dayLabels}${cellsSvg}${legend}
  ${tileSvg}${progress}${status}`;

  return svg(W, h + 12, body, `${fmt(s.total)} contributions in the last year; current streak ${s.current} days; longest streak ${s.longest} days`);
}

// ---------------------------------------------------------------- 4. Taskbar

function taskbar() {
  const H = 46;
  const tasks = [['Welcome Center', false], ['Skills', false], ['Contribution Monitor', true]];
  const taskSvg = tasks.map(([label, active], i) => {
    const bx = 150 + i * 168;
    return `<rect x="${bx + 0.5}" y="7.5" width="160" height="32" rx="3" fill="${active ? 'url(#tbActive)' : 'url(#tbBtn)'}" stroke="#000" stroke-opacity=".7"/>
      <rect x="${bx + 1.5}" y="8.5" width="158" height="30" rx="2" fill="none" stroke="#fff" stroke-opacity="${active ? 0.45 : 0.22}"/>
      ${i === 1 ? folder(bx + 9, 15, 17) : icon32(i === 0 ? 'globe' : 'chart', bx + 9, 15, 17)}
      <text x="${bx + 33}" y="28" font-size="12" fill="#fff" filter="url(#textShadow)">${esc(label)}</text>`;
  }).join('');
  const body = `${DEFS}
  <defs>
    <linearGradient id="tb" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a5868"/><stop offset=".48" stop-color="#1f2832"/>
      <stop offset=".5" stop-color="#0b0f14"/><stop offset="1" stop-color="#151c24"/>
    </linearGradient>
    <linearGradient id="tbBtn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/>
    </linearGradient>
    <linearGradient id="tbActive" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9ccfff" stop-opacity=".55"/><stop offset=".5" stop-color="#3f7fc4" stop-opacity=".45"/><stop offset="1" stop-color="#6fb6ff" stop-opacity=".6"/>
    </linearGradient>
    <radialGradient id="orb" cx=".5" cy=".75" r=".75">
      <stop offset="0" stop-color="#7fe0ff"/><stop offset=".35" stop-color="#1f7fd0"/><stop offset=".8" stop-color="#0a2a58"/><stop offset="1" stop-color="#05142c"/>
    </radialGradient>
    <linearGradient id="orbHi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" rx="6" fill="url(#tb)"/>
  <path d="M6 .5h${W - 12}" stroke="#fff" stroke-opacity=".4"/>
  <circle cx="30" cy="23" r="19.5" fill="url(#orb)" stroke="#000" stroke-opacity=".8"/>
  <circle cx="30" cy="23" r="18" fill="none" stroke="#9fd8ff" stroke-opacity=".5"/>
  <ellipse cx="30" cy="14" rx="13" ry="8" fill="url(#orbHi)"/>
  <text x="30" y="28" font-size="13" font-weight="700" fill="#fff" text-anchor="middle" filter="url(#textShadow)">&lt;/&gt;</text>
  ${folder(62, 13, 20)}
  ${icon32('globe', 88, 13, 20)}
  ${icon32('envelope', 114, 13, 20)}
  <path d="M141 9v28" stroke="#000" stroke-opacity=".6"/><path d="M142 9v28" stroke="#fff" stroke-opacity=".15"/>
  ${taskSvg}
  <rect x="${W - 176.5}" y="6.5" width="170" height="34" rx="3" fill="#000" fill-opacity=".25" stroke="#fff" stroke-opacity=".12"/>
  <g fill="none" stroke="#dfe9f3" stroke-width="1.3">
    <rect x="${W - 166}" y="17" width="9" height="7" rx="1"/><rect x="${W - 160}" y="21" width="9" height="7" rx="1"/>
    <path d="M${W - 140} 20h3l4-4v14l-4-4h-3z" fill="#dfe9f3"/><path d="M${W - 129} 19.5a5 5 0 0 1 0 7"/>
  </g>
  <text x="${W - 16}" y="20" font-size="10.5" fill="#c9d6e3" text-anchor="end">Last updated</text>
  <text x="${W - 16}" y="35" font-size="12" fill="#fff" text-anchor="end">${fmtDate(TODAY)}</text>`;
  return svg(W, H, body, `Taskbar — last updated ${fmtDate(TODAY)}`);
}

// ---------------------------------------------------------------- 5. Link buttons

function button(icon, label) {
  const w = 150, h = 34;
  const body = `${DEFS}
  <defs>
    <linearGradient id="btn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#eaf6fd"/><stop offset=".5" stop-color="#d9f0fc"/>
      <stop offset=".51" stop-color="#bee6fd"/><stop offset="1" stop-color="#a7d9f5"/>
    </linearGradient>
  </defs>
  <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="3.5" fill="url(#btn)" stroke="#3c7fb1"/>
  <rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="2.5" fill="none" stroke="#fff" stroke-opacity=".85"/>
  ${icon32(icon, 14, 7, 20)}
  <text x="${(w + 30) / 2}" y="22" font-size="13" fill="#1e1e1e" text-anchor="middle">${esc(label)}</text>`;
  return svg(w, h, body, label);
}

// ---------------------------------------------------------------- main

async function main() {
  await mkdir(OUT, { recursive: true });

  let avatar = null;
  try {
    avatar = await fetchDataUri(`https://github.com/${USER}.png?size=160`, 'image/png');
  } catch (e) {
    console.warn('Avatar fetch failed:', e.message);
  }

  const iconUris = {};
  await Promise.all(
    SKILLS.flatMap((g) => g.items).map(async ([, key]) => {
      iconUris[key] = await fetchDataUri(`https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${key}.svg`, 'image/svg+xml');
    }),
  );

  const days = await getContributions();

  const files = {
    'welcome-center.svg': welcomeCenter(avatar),
    'skills-explorer.svg': explorer(iconUris),
    'contributions.svg': contributions(days),
    'taskbar.svg': taskbar(),
  };
  for (const [id, icon, label] of BUTTONS) files[`btn-${id}.svg`] = button(icon, label);

  for (const [name, content] of Object.entries(files)) {
    await writeFile(path.join(OUT, name), content.replace(/\n\s*\n/g, '\n'));
    console.log(`wrote assets/vista/${name} (${(content.length / 1024).toFixed(1)} KB)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

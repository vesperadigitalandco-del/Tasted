"use strict";
/* Prepado demo site. Data: Prepado career library (72), NIRF 2025 colleges, 72 case-study simulations. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");

/* ---------- icons ---------- */
const P = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0110 4h4a1.5 1.5 0 011.5 1.5V7M3 12.5h18"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 016 4.8"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5zM4 20.5A2.5 2.5 0 016.5 18H20v3H6.5"/>',
  college: '<path d="M3 9l9-5 9 5-9 5-9-5z"/><path d="M6 10.7V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.3M21 9v6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3"/>',
  mega: '<path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM15 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12"/>',
  tool: '<path d="M14.5 6.5a4 4 0 00-5.4 5.2L3.5 17.3a1.7 1.7 0 002.4 2.4l5.6-5.6a4 4 0 005.2-5.4l-2.4 2.4-2.3-.5-.5-2.3z"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 13.8L7 21l5-3 5 3-1.5-7.2"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  vol: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM16.5 9.5l5 5M21.5 9.5l-5 5"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01"/>',
  scale: '<path d="M12 4v16M7 20h10M4 8h16M6.5 8L4 14a3 3 0 005 0L6.5 8zM17.5 8L15 14a3 3 0 005 0l-2.5-6z"/>',
  atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/>',
  bank: '<path d="M3 9.5L12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  build: '<path d="M4 21V8l6-4v17M10 21h10V11l-6-3M7 10v.01M7 14v.01M7 18v.01M14 13v.01M17 13v.01M14 17v.01M17 17v.01"/>',
  cart: '<path d="M3 4h2.5l2.2 11h10.8L21 7H6.3"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  cloud: '<path d="M7 18.5h10a4.5 4.5 0 00.7-9A6 6 0 006.2 8.7 5 5 0 007 18.5z"/>',
  code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/>',
  dna: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12M8.5 7h7M8.5 17h7"/>',
  flask: '<path d="M9.5 3h5M10 3v6L4.5 18.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3M7 15h10"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>',
  mount: '<path d="M3 20l6.5-11 4 6.5 2.5-4L21 20z"/>',
  pill: '<rect x="2.6" y="8.2" width="18.8" height="7.6" rx="3.8" transform="rotate(-45 12 12)"/><path d="M9.2 9.2l5.6 5.6"/>',
  plane: '<path d="M10.5 13.5L3 11l1.5-1.5 8 .8L17 5.8a2 2 0 013 3l-4.5 4.5.8 8L14.8 23l-2.5-7.5L8.5 19l.3 2.2-1.3 1.3-1.7-3.6-3.6-1.7 1.3-1.3 2.2.3z"/>',
  pulse: '<path d="M3 12h4l2.5-6 4.5 12 2.5-6H21"/>',
  robot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 17h5"/>',
  rocket: '<path d="M12 15l-3-3c1.5-5 5-8.5 11-9-.5 6-4 9.5-8 12zM9 12l-4 1 2-4h4M12 15l-1 4 4-2v-4M6.5 17.5L4 20"/>',
  scope: '<path d="M7 13l7-7 3 3-7 7zM12.5 7.5l-3-3M6 20h12M9 16.5L7 20M15 16l2 4"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z"/>',
  wave: '<path d="M2 12c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5-1"/><path d="M2 17c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2.5 5-1"/>',
  pen: '<path d="M4 20l4.5-1 10.8-10.8a2.1 2.1 0 00-3-3L5.5 16 4 20z"/>',
  phone: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 006 6L15 13l5 2v3a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  box: '<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5L12 12l9-4.5M12 12v9"/>',
  menu: '<path d="M4 8h16M4 16h16"/>'
};
const ic = (k, sw = 1.7) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[k] || P.spark}</svg>`;
const icf = k => `<svg viewBox="0 0 24 24" fill="currentColor">${P[k]}</svg>`;

/* ---------- data ---------- */
const cache = {};
const load = n => cache[n] || (cache[n] = fetch(`/data/${n}.json`).then(r => { if (!r.ok) throw new Error(n); return r.json(); }));
const lpa = v => "₹" + (Math.round(v * 10) / 10) + " LPA";
const clLpa = v => (Math.round(v / 10000) / 10).toFixed(1).replace(/\.0$/, "");
const short = n => n.replace(/\s*\(.*\)$/, "");
const COLORS = ["#2C8D93", "#15666D", "#5FA9AA", "#E2B54E", "#D9726B", "#3E9B6E", "#6C7FD8"];
const FIELD_LABEL = { Engineering: "Engineering", Management: "Management", Medical: "Medical", Dental: "Dental", Law: "Law", Pharmacy: "Pharmacy", Architecture: "Architecture & Planning", Agriculture: "Agriculture", University: "Universities", College: "Colleges", Research: "Research" };

function traits(c) {
  const t = (c.n + " " + c.sk + " " + c.ln).toLowerCase();
  const has = re => re.test(t) ? 1 : 0;
  const tr = {
    num: Math.min(1, has(/financ|account|actuar|data|econom|tax|audit|bank|invest|equity|portfolio|risk|statist|quant|analyst|cma|valuation|model/) * .8 + has(/math|calcul|number|excel/) * .3),
    people: Math.min(1, has(/teach|nurse|doctor|human|psycholog|counsel|lawyer|public relations|social work|journal|manag|sales|marketing|civil serv|hotel|event|client|patient|negotiat|communication/) * .8 + has(/team|people|relationship|stakeholder/) * .2),
    creative: Math.min(1, has(/design|art|music|film|animat|writer|writing|photograph|fashion|architect|game|content|copy|interior|creativ|storytell/) * .9 + .05),
    tech: Math.min(1, has(/engineer|software|data|cyber|robot|tech|quantum|aero|nuclear|biomed|seo|digital|fintech|python|coding|program|cad/) * .9 + .05),
    field: Math.min(1, has(/wildlife|zoolog|ecolog|ocean|volcan|geolog|pilot|astronaut|civil serv|journal|photograph|environment|meteor|archaeolog|field|event|hotel|nurse|doctor/) * .85 + .05),
    struct: Math.min(1, has(/audit|account|tax|company secretary|complian|law|legal|pharma|bank|civil serv|actuar|regulat|accuracy|detail|protocol/) * .85 + .1)
  };
  tr.big = Math.min(1, (tr.creative + (1 - tr.struct) + has(/strateg|policy|research|leader|entrepreneur|planning/)) / 2.4);
  return tr;
}
let CAREERS = null, SIMS = null;
async function careers() {
  if (CAREERS) return CAREERS;
  const [c, s] = await Promise.all([load("careers"), load("sims")]);
  const bySim = Object.fromEntries(s.map(x => [x.s, x]));
  CAREERS = c.map(x => ({ ...x, t: traits(x), sim: bySim[x.s] }));
  SIMS = s;
  return CAREERS;
}
const ICON_FALLBACK = { Commerce: "chart", Science: "atom", Arts: "pen" };
const cIcon = c => P[c.ic] && c.ic !== "spark" ? c.ic : ICON_FALLBACK[c.st] || "spark";
const dots = (n, of = 5) => `<span class="dots">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
const DIFF_TXT = ["", "Easy", "Moderate", "Moderate to high", "High", "Very high"];
const routeSteps = r => r.split(/→|->/).map(s => s.trim()).filter(Boolean);
/* ---------- colourful job icons (v3) ---------- */
Object.assign(P, {
  steth: '<path d="M6 3v5a4 4 0 008 0V3M6 3H4.5M14 3h1.5M10 12v3a5 5 0 0010 0v-2"/><circle cx="20" cy="11" r="2"/>',
  gavel: '<path d="M13.5 4.5l6 6M11 7l6 6M15.8 6.2l-4.6 4.6M9.5 12.5L3.5 18.5a1.4 1.4 0 002 2l6-6M13 21h8"/>',
  palette: '<path d="M12 3a9 9 0 100 18c1.4 0 2-1 2-2 0-1.3-1.2-1.7-1.2-3 0-1 .8-2 2.2-2H18a3 3 0 003-3c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/>',
  camera: '<path d="M4 8h3l1.8-2.5h6.4L17 8h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13.5" r="3.6"/>',
  clap: '<path d="M3 10h18v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 10l1-4.5 16-3 1 4.5M8 5l2.5 4M13.5 4l2.5 4"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  news: '<path d="M4 5h13v14a2 2 0 002 2H6a2 2 0 01-2-2zM17 9h3v10a2 2 0 01-2 2M7.5 9h6M7.5 13h6M7.5 17h4"/>',
  brain: '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 1V5a2 2 0 00-3-1zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 1"/>',
  landmark: '<path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M3 11h18L12 4z"/>',
  grad: '<path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c1.5 1.5 3.5 2.3 5.5 2.3s4-.8 5.5-2.3v-5M21.5 9v5"/>',
  heartH: '<path d="M12 20s-7-4.4-7-9.5A3.8 3.8 0 0112 8a3.8 3.8 0 017 2.5C19 15.6 12 20 12 20z"/>',
  scroll: '<path d="M7 4h11a2 2 0 012 2v1h-4M7 4a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7M7 4a2 2 0 012 2v12M12 10h4M12 14h4"/>',
  lang: '<path d="M4 5h8M8 3v2M5.5 5c.5 3 2.5 5.5 5.5 7M10.5 5c-.5 3-3 6-6.5 7.5M13 21l4-10 4 10M14.5 17.5h5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M8.5 21h7"/>',
  party: '<path d="M4 20l4.5-12 7.5 7.5zM13 4l.5 2M18 6l-1.5 1.5M20 11l-2 .5M15 3.5c1 1.5 1 3-.5 4.5M20.5 8.5c-1.5-.5-3 0-4 1.5"/>',
  bell: '<path d="M4 18h16M5.5 18a6.5 6.5 0 0113 0M12 8V6M10 6h4M3 21h18"/>',
  game: '<path d="M7 8h10a4 4 0 014 4v2.5a3 3 0 01-5.3 2L14 14.5h-4l-1.7 2a3 3 0 01-5.3-2V12a4 4 0 014-4z"/><path d="M8 10.5v3M6.5 12h3M15.5 11.5h.01M17.5 13h.01"/>',
  city: '<path d="M3 21h18M5 21V10l4-2v13M9 21V5l6-2v18M15 21V9l4 2v10M11.5 8h1M11.5 12h1M11.5 16h1"/>',
  cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  heart: '<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15.2 12 20 12 20z"/>',
  ruler: '<path d="M4 20L20 4M7 17l2 2M10 14l1.5 1.5M13 11l2 2M16 8l1.5 1.5M3 21l3-9 9-9 6 6-9 9z"/>',
  shirt: '<path d="M8.5 3L4 5.5 2.5 10l3 1V21h13V11l3-1L20 5.5 15.5 3a3.5 3.5 0 01-7 0z"/>',
  sofa: '<path d="M5 11V8a2 2 0 012-2h10a2 2 0 012 2v3M3 13a2 2 0 014 0v1h10v-1a2 2 0 014 0v5H3zM5 18v2M19 18v2"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 9v11"/>',
  paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="15" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12.5 12c-3 0-5.5 3.5-5.5 5.5 0 1.5 1.3 2.5 3 2.5h5c1.7 0 3-1 3-2.5 0-2-2.5-5.5-5.5-5.5z"/>',
  tree: '<path d="M12 21v-5M12 3l-6 8h3l-3.5 5h13L14 11h3z"/>',
  planet: '<circle cx="12" cy="12" r="5.5"/><path d="M4.5 15.5C2 18 2.5 19.5 5 19c2.5-.5 6.5-2.5 10-5.5S20.5 7.5 20 5.5 17 5 14.5 7"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  sun: '<circle cx="9" cy="8" r="3"/><path d="M9 2.5v1.2M3.5 8H2.3M5 4l.8.8M13 4l-.8.8M7.5 20h9.5a3.5 3.5 0 00.5-7 5 5 0 00-9.6 1A3 3 0 007.5 20z"/>',
  volcano: '<path d="M3 21l5-10h8l5 10zM9.5 11l1-3h3l1 3M11 5l-.5-2M13 5l1-2M15 6l2-1.5"/>',
  fish: '<path d="M3 12c3-5 9-6 13-3l4-3v12l-4-3c-4 3-10 2-13-3z"/><path d="M8 11.5h.01"/>',
  micro: '<path d="M9 4l4 1-3 9-4-1zM7 18h12M9.5 13.5A5.5 5.5 0 0015 21M14 9a6 6 0 013 6"/>',
  db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  coins: '<ellipse cx="9" cy="7" rx="6" ry="2.6"/><path d="M3 7v4c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6V7M3 11v4c0 1.4 2.7 2.6 6 2.6M15 11.5c3.3 0 6 1.2 6 2.6s-2.7 2.6-6 2.6-6-1.2-6-2.6M9 14.1V18c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6v-3.9"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3"/>',
  hand: '<path d="M2.5 12.5L7 8l4 1.5 2.5-1.5 3 .5 5 4.5M7 8l-4.5 5 5 5 2-1 2 1.5 2-.5 1.5 1 2-1 3.5-4M11 9.5L8.5 13a1.5 1.5 0 002.5 1.5l2-2.5"/>',
  pie: '<path d="M12 3v9h9a9 9 0 10-9-9z"/><path d="M15 3.5a9 9 0 015.5 5.5H15z"/>',
  candle: '<path d="M6 3v3M6 15v6M18 3v5M18 17v4M12 6v2M12 15v4"/><rect x="4" y="6" width="4" height="9" rx="1"/><rect x="10" y="8" width="4" height="7" rx="1"/><rect x="16" y="8" width="4" height="9" rx="1"/>',
  bag: '<path d="M5 8h14l-1 13H6zM9 8V6.5a3 3 0 016 0V8"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 12.5l2.2 2.2 4.8-4.8"/>',
  sigma: '<path d="M18 6V4H6l6 8-6 8h12v-2"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  jet: '<path d="M21 3L10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>',
  stamp: '<path d="M9.5 3.5h5l-1 7h-3zM5 14a2 2 0 012-2h10a2 2 0 012 2v3H5zM4 21h16"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  thumb: '<path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 012 2v4h5.5a2 2 0 012 2.3l-1.3 7a2 2 0 01-2 1.7H7"/>'
});
/* palettes: [from, to, tint] */
const PAL = {
  money: ["#0FA57A", "#34D399", "#E7F8F1"], law: ["#4F46E5", "#818CF8", "#EEEEFE"], biz: ["#F59E0B", "#FBBF24", "#FEF5E2"],
  sci: ["#0284C7", "#38BDF8", "#E6F4FC"], health: ["#E11D48", "#FB7185", "#FDEBEF"], earth: ["#16A34A", "#86C93A", "#EBF7E8"],
  space: ["#7C3AED", "#A78BFA", "#F2ECFE"], tech: ["#0891B2", "#22D3EE", "#E3F7FB"], design: ["#DB2777", "#F472B6", "#FCEAF4"],
  media: ["#EA580C", "#FB923C", "#FEF0E6"], people: ["#C026D3", "#E879F9", "#FAEBFC"], gov: ["#1E40AF", "#3B82F6", "#E8EEFC"]
};
const JOB = {
  "ca-chartered-accountant": ["calc", "money"], "cs-company-secretary": ["stamp", "law"], "investment-banking": ["coins", "money"],
  "financial-analyst": ["trend", "money"], "marketing": ["mega", "biz"], "business-management": ["brief", "biz"], "economics": ["pie", "money"],
  "taxation-expert": ["receipt", "money"], "manda-advisory-mergers-and-acquisitions": ["hand", "biz"], "certified-management-accountant-cma": ["sigma", "money"],
  "portfolio-manager": ["pie", "money"], "equity-research": ["candle", "money"], "e-commerce-manager": ["cart", "biz"], "corporate-lawyer": ["gavel", "law"],
  "digital-commerce-specialist": ["bag", "biz"], "auditor": ["clip", "money"], "risk-manager-frm": ["shield", "money"], "actuary": ["sigma", "money"],
  "market-researcher": ["search", "biz"], "asset-management": ["coins", "money"], "banking-corporate-commercial": ["bank", "money"], "fintech-specialist": ["card", "tech"],
  "policy-analyst": ["landmark", "gov"], "scientific-research": ["micro", "sci"], "data-science": ["db", "tech"], "biotech-biotechnology": ["dna", "earth"],
  "architecture": ["ruler", "design"], "aviation-commercial-pilot": ["plane", "sci"], "pharmacy": ["pill", "health"], "zoologist-and-wildlife-biologist": ["paw", "earth"],
  "astronaut": ["rocket", "space"], "robotics-engineer": ["robot", "tech"], "biomedical-engineer": ["pulse", "health"], "nuclear-engineer": ["atom", "space"],
  "geneticist": ["dna", "health"], "ecologist": ["tree", "earth"], "astronomer": ["planet", "space"], "biochemist": ["flask", "sci"],
  "environmental-scientist": ["leaf", "earth"], "aerospace-engineer": ["jet", "space"], "quantum-computing-researcher": ["chip", "space"], "meteorologist": ["sun", "sci"],
  "volcanologist": ["volcano", "earth"], "cyber-security-expert": ["lock", "tech"], "oceanographer": ["fish", "sci"], "graphic-designer": ["palette", "design"],
  "ui-ux-designer": ["layout", "design"], "fashion-designer": ["shirt", "design"], "interior-designer": ["sofa", "design"], "animator-vfx-artist": ["sparkle", "people"],
  "filmmaker-director": ["clap", "media"], "journalist": ["news", "media"], "content-writer-copywriter": ["pen", "media"], "psychologist": ["brain", "people"],
  "civil-services-ias-ips-ifs": ["landmark", "gov"], "litigation-lawyer": ["gavel", "law"], "teacher-professor": ["grad", "gov"], "social-worker": ["heartH", "people"],
  "historian-archaeologist": ["scroll", "people"], "translator-linguist": ["lang", "people"], "public-relations-specialist": ["mic", "media"], "event-manager": ["party", "people"],
  "hotel-management-hospitality": ["bell", "biz"], "musician-music-producer": ["music", "people"], "photographer": ["camera", "media"], "game-designer": ["game", "space"],
  "urban-planner": ["city", "gov"], "doctor-mbbs-physician": ["steth", "health"], "registered-nurse": ["cross", "health"], "performance-marketing-specialist": ["trend", "biz"],
  "social-media-manager": ["thumb", "design"], "seo-specialist-search-engine-optimisation": ["search", "tech"]
};
const jobOf = c => JOB[c.s] || [cIcon(c), { Commerce: "money", Science: "sci", Arts: "design" }[c.st] || "biz"];
const palOf = c => PAL[jobOf(c)[1]];
const pStyle = k => { const p = PAL[k] || PAL.biz; return `--j1:${p[0]};--j2:${p[1]};--jt:${p[2]}`; };
const jStyle = c => pStyle(jobOf(c)[1]);
const jChip = (c, cls = "") => `<span class="jchip ${cls}" style="${jStyle(c)}">${ic(jobOf(c)[0], 1.9)}</span>`;
const JTAG = { money: "Finance", law: "Law", biz: "Business", sci: "Science", health: "Health", earth: "Nature", space: "Frontier tech", tech: "Tech", design: "Design", media: "Media", people: "People & arts", gov: "Public life" };
const jTile = (c, i = 0) => `<a class="jtile" href="#/career/${c.s}" style="${jStyle(c)};--d:${(i % 12) * 30}ms">
  <span class="jbig">${ic(jobOf(c)[0], 1.2)}</span>
  ${jChip(c)}
  <h4>${esc(short(c.n))}</h4>
  <span class="jtag">${JTAG[jobOf(c)[1]]}</span>
  <div class="jfoot"><b>${lpa(c.sal)}</b><span>~${c.yr} yrs</span></div></a>`;

/* ---------- ui helpers ---------- */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }
function reveal() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .05, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach(el => io.observe(el));
}
const careerCard = c => `<a class="ccard" href="#/career/${c.s}">
  <div class="top"><span class="ic">${ic(cIcon(c))}</span><span class="pill w">${esc(c.st)}</span></div>
  <div><h4>${esc(short(c.n))}</h4><p>${esc(c.ln || c.sk)}</p></div>
  <div class="meta"><div>Starting pay<b>${lpa(c.sal)}</b></div><div>Years<b>~${c.yr}</b></div><div>Difficulty${dots(c.dl)}</div></div></a>`;
const getUser = () => { try { return JSON.parse(localStorage.getItem("prepado.user") || "null"); } catch (e) { return null; } };
const getProfile = () => { try { return JSON.parse(localStorage.getItem("prepado.assess") || "null"); } catch (e) { return null; } };

/* ---------- home ---------- */
async function home() {
  const cs = await careers();
  const pick = n => cs.find(c => c.n === n) || cs[0];
  const law = pick("Corporate Lawyer"), jour = pick("Journalist");
  const prof = getProfile();
  const pf = getUser();
  app.innerHTML = `
  <section class="hero2"><div class="wrap">
    <div class="hstage">
      <img class="photo" src="/assets/student-hero.jpg" alt="A student smiling outside college">
      <div class="fade"></div>
      <div class="inner">
        <form class="tile join" id="joinForm" autocomplete="off" novalidate>
          <span class="eyebrow"><i></i>${pf ? "Welcome back, " + esc(pf.name) : "Join Prepado · it’s free"}</span>
          <h1>Try the career <span>before you choose it.</span></h1>
          <p class="sub">From 12<sup>th</sup> pass to your first job, in one place.</p>
          <div class="fld"><label for="jn">Your first name</label><input id="jn" name="name" placeholder="e.g. Riya" value="${pf ? esc(pf.name) : ""}" maxlength="40"></div>
          <div class="fld"><label>Where are you right now?</label><div class="chips" data-k="stage">${["In 12th", "12th pass", "In college"].map(x => `<button type="button" class="${pf && pf.stage === x ? "on" : ""}" data-v="${x}">${x}</button>`).join("")}</div></div>
          <div class="fld"><label>Your stream</label><div class="chips" data-k="stream">${["Science", "Commerce", "Arts"].map(x => `<button type="button" class="${pf && pf.stream === x ? "on" : ""}" data-v="${x}">${x}</button>`).join("")}</div></div>
          <label class="consent"><input type="checkbox" id="jc" ${pf ? "checked" : ""}>My parent or guardian knows I’m signing up.</label>
          <button class="btn pri go2" type="submit">${pf ? "Continue to my Prepado Assessment" : "Create my Prepado profile"} ${ic("arrow")}</button>
          <a class="guest" href="#/careers">Just looking? Explore as a guest</a>
        </form>
        <div class="float">
          <div class="gchip" style="left:8%;top:9%"><span class="gi">${ic("target")}</span><div><b>Prepado Assessment</b><small>Top match: Marketing</small></div><span class="pct">92%</span></div>
          <div class="gchip" style="right:4%;top:44%;animation-delay:-2s"><span class="gi" style="background:var(--navy)">${ic("brief")}</span><div><b>Marketing simulation</b><small>Day 4 of 15 · client call Friday</small></div></div>
          <div class="gchip" style="left:16%;bottom:7%;animation-delay:-4s"><span class="gi" style="background:var(--cyan)">${ic("shield")}</span><div><b>PrepCV verified</b><small>Shared with 3 companies</small></div></div>
        </div>
      </div>
    </div>
    <div class="feat">
      <a class="ft a" href="#/assessment"><span class="dots2"></span><span class="arrow">${ic("arrow")}</span><span class="badge">${ic("target")}</span><h3>Prepado Assessment</h3><p>Find how you think and decide, and the roles that suit you.</p></a>
      <a class="ft b" href="#/simulations"><span class="dots2"></span><span class="arrow">${ic("arrow")}</span><span class="badge">${ic("brief")}</span><h3>Job simulations</h3><p>3-week team simulations and 72 one-day cases from real events.</p></a>
      <a class="ft c" href="#/colleges"><span class="arrow">${ic("arrow")}</span><span class="badge">${ic("college")}</span><h3>College info</h3><p>NIRF 2025 ranks, placements and salaries for 519 colleges.</p></a>
      <a class="ft d" href="#/careers"><span class="arrow">${ic("arrow")}</span><span class="fchips">${["doctor-mbbs-physician", "graphic-designer", "data-science", "ca-chartered-accountant", "astronaut"].map(k => cs.find(c => c.s === k)).filter(Boolean).map(c => jChip(c, "sm")).join("")}</span><h3>72 careers</h3><p>Pay, years to qualify and a real day in the life. Compare any three.</p></a>
    </div>
    <div class="bento" style="margin-top:16px">
      <div class="tile stat"><div class="n">72</div><div class="l">Careers, each with pay, years and a day in the life</div></div>
      <div class="tile stat"><div class="n">519</div><div class="l">Colleges with NIRF 2025 ranks and placements</div></div>
      <div class="tile stat"><div class="n">72</div><div class="l">Case-study simulations based on real events</div></div>
      <div class="tile stat"><div class="n">3<small>weeks</small></div><div class="l">Job simulation that ends in a verified PrepCV</div></div>
    </div>
    <div class="mq" aria-label="Some of the 72 careers">${[cs.slice(0, 36), cs.slice(36)].map((row, r) => `<div class="mqrow${r ? " rev" : ""}"><div class="mqtrack">${[...row, ...row].map(c => `<a class="mqi" href="#/career/${c.s}" style="${jStyle(c)}">${jChip(c, "xs")}${esc(short(c.n))}</a>`).join("")}</div></div>`).join("")}</div>
  </div></section>

  <section class="sec" id="funnel"><div class="wrap">
    <div class="sec-head reveal"><div><div class="k">The Prepado path</div><h2>From confused <span>to clear.</span></h2></div><p>So many options, a lot of confusion. Prepado walks you through five steps, each with one question answered.</p></div>
    <div class="funnel-wrap reveal">
      <div class="tile mint funnel" id="fn">
        ${["Discover", "Explore", "Experience", "Prove", "Get matched"].map((s, i) => `<div class="band${i === 0 ? " on" : ""}" data-i="${i}">${s}</div>`).join("")}
        <div class="dot"><i></i>A student who knows where they’re going.</div>
      </div>
      <div class="tile stages" id="stages">
        ${STAGES.map((s, i) => `<a class="stage${i === 0 ? " on" : ""}" data-i="${i}" href="${s.href}"><span class="ic">${ic(s.ic)}</span><div><h4>${s.name}<span>${s.q}</span></h4><p>${s.d}</p></div><span class="arr">${ic("arrow")}</span></a>`).join("")}
      </div>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head reveal"><div><div class="k">${ic("play").replace("<svg", '<svg width="15" height="15"')}Prepado in 2 minutes</div><h2>From the classroom <span>to the workplace.</span></h2></div><p>The classroom teaches the theory. The workplace asks: can you do the job? Here is how Prepado builds the bridge.</p></div>
    <div class="story reveal">
      <div class="vwrap" id="storyBox"><video id="storyv" src="/assets/prepado-story.mp4" poster="/assets/prepado-story.jpg" muted loop playsinline preload="metadata"></video><span class="snd" id="storySnd">${ic("mute")}Tap for sound</span></div>
      <div class="tile mint" style="display:flex;flex-direction:column;justify-content:center">
        <div class="tag">${ic("layers")}What students get</div>
        <h3 style="font-size:26px">Everything from 12th pass to your first job.</h3>
        <ul class="list" style="margin-top:14px">${["Prepado Assessment and top 3 roles", "72 careers and 519 colleges to compare", "3-week job simulation with real tasks", "Verified PrepCV and internships"].map(x => `<li class="row">${ic("check", 2.2).replace("<svg", '<svg width="16" height="16" style="color:var(--teal);flex:none"')}${x}</li>`).join("")}</ul>
        <a class="btn pri" style="margin-top:20px;align-self:flex-start" href="#/assessment">Start free ${ic("arrow")}</a>
      </div>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head reveal"><div><div class="k"><b>1</b>Discover</div><h2>Start with <span>what suits you.</span></h2></div><p>The Prepado Assessment maps how you think and decide, then shows the roles that suit you. It is not a pass or fail test.</p></div>
    <div class="bento reveal">
      <a class="tile deep s7 hov" href="#/assessment" style="min-height:360px">
        <span class="go" style="background:rgba(255,255,255,.12);color:#fff">${ic("arrow")}</span>
        <div class="tag">${ic("target")}Prepado Assessment</div>
        <h3 style="font-size:30px;max-width:380px">Discover how you think and decide.</h3>
        <p style="max-width:420px">Nine quick questions on sliders. About 15 minutes with the full version. You get a thinking-style report and your top three roles.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:26px;max-width:520px">
          <div class="ui"><div class="t">How you solve problems</div><div class="slider"><i style="left:38%"></i></div><div class="slider-l"><span>Step by step</span><span>Big picture</span></div></div>
          <div class="ui"><div class="t">How you make decisions</div><div class="slider"><i style="left:72%"></i></div><div class="slider-l"><span>Go with instinct</span><span>Weigh the facts</span></div></div>
        </div>
      </a>
      <div class="tile s5">
        <div class="tag">${ic("spark")}Roles that suit you</div>
        <h3>Your top three, with a match score.</h3>
        <div style="margin-top:18px" id="homeRoles">
          ${(prof ? prof.top.map(s => cs.find(c => c.s === s.s) && { c: cs.find(c => c.s === s.s), m: s.m }).filter(Boolean) : [{ c: pick("Marketing"), m: 91 }, { c: pick("Market Researcher"), m: 86 }, { c: pick("Public Relations Specialist"), m: 82 }]).map(x => `
          <a class="ui row" href="#/career/${x.c.s}" style="gap:12px">${jChip(x.c,"sm")}<div style="flex:1"><b style="font-size:14px">${esc(short(x.c.n))}</b><div class="bar" style="margin-top:6px"><b style="width:${x.m}%"></b></div></div><span class="match">${x.m}%</span></a>`).join("")}
        </div>
        <p class="muted" style="font-size:13px;margin-top:12px">${prof ? "From your Prepado Assessment." : "Example result. Take the assessment to see yours."}</p>
      </div>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head reveal"><div><div class="k"><b>2</b>Explore</div><h2>See <span>where it leads.</span></h2></div><p>Multiple careers to explore, with real salaries, how long it takes, and the colleges that lead there.</p></div>
    <div class="bento reveal">
      <a class="tile s8 hov" href="#/careers" style="min-height:330px">
        <span class="go">${ic("arrow")}</span>
        <div class="tag">${ic("compass")}Career library</div>
        <h3>72 careers across Science, Commerce and Arts.</h3>
        <p>Starting pay, years to qualify, difficulty and a day in the life.</p>
        <div class="jmini">
          ${["data-science", "ca-chartered-accountant", "ui-ux-designer", "doctor-mbbs-physician", "corporate-lawyer", "aviation-commercial-pilot", "photographer", "psychologist"].map(k => cs.find(c => c.s === k)).filter(Boolean).map(c => `<div class="jm" style="${jStyle(c)}">${jChip(c, "sm")}<b>${esc(short(c.n))}</b><small>${lpa(c.sal)}</small></div>`).join("")}
        </div>
      </a>
      <a class="tile s4 hov mint" href="#/colleges">
        <span class="go">${ic("arrow")}</span>
        <div class="tag">${ic("college")}College info</div>
        <h3>Colleges that lead there.</h3>
        <p>NIRF 2025 ranks, placement rates and median fresher salary for 519 colleges.</p>
        <div class="ui" style="margin-top:18px" id="homeCols"><div class="t">Top engineering · NIRF 2025</div><div class="muted" style="font-size:13px">Loading…</div></div>
      </a>
      <a class="tile s5 hov" href="#/compare?a=${law.s}&b=${jour.s}">
        <span class="go">${ic("arrow")}</span>
        <div class="tag">${ic("layers")}Compare</div>
        <h3>Put careers side by side.</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px">
          ${[law, jour].map(c => `<div class="ui"><b style="font-size:14px">${esc(short(c.n))}</b><div class="kv">Pay</div><div class="bar dk"><b style="width:${Math.min(100, c.sal / 18 * 100)}%"></b></div><div class="kv">Years to study</div><div class="bar"><b style="width:${Math.min(100, c.yr / 8 * 100)}%"></b></div><div class="kv">Difficulty</div><div class="bar"><b style="width:${c.dl * 20}%"></b></div></div>`).join("")}
        </div>
        <p class="muted" style="font-size:12px;margin-top:10px">Example comparison</p>
      </a>
      <a class="tile s7 hov" href="#/courses" style="display:grid;grid-template-columns:1.1fr 1fr;gap:18px;align-items:center">
        <span class="go">${ic("arrow")}</span>
        <div>
          <div class="tag">${ic("users")}Mentors and master plans</div>
          <h3>Multiple mentors. Honest chats.</h3>
          <p>Talk to people already in the job, then get a year-by-year master plan from 12th to your first role.</p>
          <div class="avatars" style="margin-top:18px">${["CA", "UX", "DR", "IB", "HR"].map((a, i) => `<span style="background:${COLORS[i]}">${a}</span>`).join("")}<span style="background:#fff;color:var(--deep);box-shadow:0 0 0 1px var(--line) inset">+40</span></div>
        </div>
        <img src="/assets/mascot.png" alt="" style="width:100%;max-width:220px;justify-self:center;filter:drop-shadow(0 16px 20px rgba(21,102,109,.25))">
      </a>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head reveal"><div><div class="k"><b>3</b>Experience</div><h2>Do <span>the real job.</span></h2></div><p>The classroom teaches the theory. The workplace asks: can you do the job? Prepado builds the bridge.</p></div>
    <div class="bento reveal">
      <a class="tile s7 hov mint" href="#/simulations" style="padding-bottom:0">
        <span class="go">${ic("arrow")}</span>
        <div class="tag">${ic("brief")}3-week job simulation</div>
        <h3>Work as a junior on a real team.</h3>
        <p>Real tasks, real tools, team meetings, a live client call and a deadline.</p>
        <div class="win" style="margin-top:22px;border-radius:14px 14px 0 0">
          <div class="winbar"><i></i><i></i>Your simulation: Marketing</div>
          <div class="bd">${SIM_ROWS.map((r, j) => `<div class="checkrow"><span class="jchip sm" style="${pStyle(SIM_PAL[j % 5])}">${ic(r[0], 1.9)}</span><div><b>${r[1]}</b><small>${r[2]}</small></div><span class="ok">${ic("check", 3)}</span></div>`).join("")}</div>
        </div>
      </a>
      <a class="tile s5 hov" href="#/simulations#cases">
        <span class="go">${ic("arrow")}</span>
        <div class="tag">${ic("file")}Case-study simulations</div>
        <h3>72 one-day cases from real events.</h3>
        <p>Spend one working day as a junior in any career. Read the files, catch the trap, write the memo, get a score out of 100.</p>
        <div class="casebar" style="margin-top:16px">Solve a real business case</div>
        <div>${["actuary", "litigation-lawyer", "data-science"].map(s => SIMS.find(x => x.s === s)).filter(Boolean).map(x => { const c = cs.find(k => k.s === x.s); return `<div class="ui crow" style="${jStyle(c)}">${jChip(c, "sm")}<div><b>${esc(x.t)}</b><small>${esc(x.role)}</small></div></div>`; }).join("")}</div>
      </a>
      <div class="tile s4">
        <div class="tag">${ic("cal")}Saturday masterclass</div>
        <h3>Learn from an industry professional.</h3>
        <p>Every Saturday, a live class with someone who does the job.</p>
        <div class="ui" style="margin-top:16px;text-align:center;padding:22px"><div class="pill dark" style="margin-bottom:12px">Saturday · 11:00 AM</div><div style="color:var(--deep);display:flex;justify-content:center">${ic("users", 1.4).replace("<svg", '<svg width="46" height="46"')}</div></div>
      </div>
      <div class="tile s4">
        <div class="tag">${ic("chart")}Your learning gaps</div>
        <h3>See exactly what to work on.</h3>
        <div style="margin-top:14px">${[["Presenting", 46], ["Excel and data", 62], ["Client writing", 74], ["Teamwork", 88]].map((g, i) => `<div class="kv between"><span>${g[0]}</span><span>${g[1]}%</span></div><div class="bar cbar" style="${pStyle(["health", "biz", "space", "money"][i])}"><b style="width:${g[1]}%"></b></div>`).join("")}</div>
      </div>
      <a class="tile s4 hov deep" href="#/courses">
        <span class="go" style="background:rgba(255,255,255,.12);color:#fff">${ic("arrow")}</span>
        <div class="tag">${ic("book")}Courses and master plans</div>
        <h3>Short courses that close the gap.</h3>
        <p>Pick a career and get your plan from 12th to first job, with the courses to take on the way.</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:18px">${["Excel for business", "Presenting", "Case thinking", "Interview prep"].map(t => `<span class="pill" style="background:rgba(255,255,255,.12);color:#fff">${t}</span>`).join("")}</div>
      </a>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head reveal"><div><div class="k"><b>4</b>Prove</div><h2>Prove <span>what you can do.</span></h2></div><p>Multiple parameters, one verified record. Your PrepCV shows what you have done, not just what you studied.</p></div>
    <div class="bento reveal">
      <div class="tile s4">
        <div class="tag">${ic("target")}Prepado Assessment</div>
        <h3>Multiple parameters.</h3>
        <div class="ui row" style="margin-top:16px;gap:14px"><b style="font-size:26px;color:var(--teal);letter-spacing:-.03em">IQ</b><span style="font-size:13px;color:var(--ink2)">How you think and solve problems</span></div>
        <div class="ui row" style="gap:14px"><b style="font-size:26px;color:var(--teal);letter-spacing:-.03em">EQ</b><span style="font-size:13px;color:var(--ink2)">How you work with people</span></div>
      </div>
      <div class="tile s4">
        <div class="between"><div class="tag" style="margin:0">${ic("chart")}Performance report</div><span class="ok" style="width:24px;height:24px">${ic("check", 3)}</span></div>
        <div class="chart" style="margin-top:20px">${[38, 52, 46, 70, 64, 88].map(h => `<i style="height:${h}%"></i>`).join("")}</div>
        <span class="ver">${ic("shield", 2).replace("<svg", '<svg width="13" height="13"')}Verified by Prepado</span>
      </div>
      <a class="tile s4 hov mint" href="#/prepcv">
        <span class="go">${ic("arrow")}</span>
        <div class="row" style="gap:8px;color:#3E5F66;font-weight:700;font-size:19px;letter-spacing:-.02em"><img src="/assets/logo-mark.png" alt="" style="width:26px">PrepCV</div>
        <div class="kv" style="margin-top:14px">What I studied</div><div class="bar"><b style="width:55%;background:var(--mint)"></b></div>
        <div class="kv" style="margin-top:14px;color:var(--teal);font-weight:600">What I have done</div>
        ${["Real job simulation", "A product launch plan", "Live client call", "Verified skill scores"].map(x => `<div class="row" style="font-size:13px;margin-top:7px"><span class="ok" style="width:16px;height:16px">${ic("check", 3)}</span>${x}</div>`).join("")}
      </a>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head reveal"><div><div class="k"><b>5</b>Get matched</div><h2>Meet <span>the right companies.</span></h2></div><p>Your PrepCV goes to your placement team and to employers looking for exactly what you have shown you can do.</p></div>
    <div class="bento reveal">
      <a class="tile s7 hov" href="#/internships">
        <span class="go">${ic("arrow")}</span>
        <div class="tag">${ic("users")}Students with a PrepCV → companies hiring</div>
        <div style="display:grid;grid-template-columns:1fr 60px 1fr;align-items:center;margin-top:18px" class="match-grid">
          <div>${[["mega", "Runs campaigns"], ["box", "Plans shipments"], ["users", "Leads people"]].map(x => `<div class="ui row" style="gap:10px;padding:12px">${ic(x[0]).replace("<svg", '<svg width="18" height="18" style="color:var(--deep)"')}<b style="font-size:13px">${x[1]}</b></div>`).join("")}</div>
          <svg viewBox="0 0 60 194" style="width:100%;height:194px" fill="none" stroke="#2C8D93" stroke-width="1.6"><path d="M0 29 C30 29 30 165 60 165"/><path d="M0 97 C30 97 30 29 60 29"/><path d="M0 165 C30 165 30 97 60 97"/></svg>
          <div>${[["HR team", "Needs people skills"], ["Marketing team", "Needs campaign skills"], ["Supply chain team", "Needs planning skills"]].map(x => `<div class="ui" style="padding:12px;background:var(--wash2)"><b style="font-size:13px;display:block">${x[0]}</b><small class="muted" style="font-size:11.5px">${x[1]}</small></div>`).join("")}</div>
        </div>
        <p style="margin-top:14px;font-size:14px">Placements get easier, <span class="hl">for everyone.</span></p>
      </a>
      <a class="tile s5 hov" href="#/internships" style="padding:0;display:flex;flex-direction:column">
        <div style="position:relative;height:210px;background:url(/assets/student-intern.jpg) center 30%/cover"><span class="pill" style="position:absolute;left:16px;bottom:14px;background:rgba(255,255,255,.85);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)">${ic("brief", 2).replace("<svg", '<svg width="13" height="13"')}Internships open now</span></div>
        <div style="padding:22px 24px 24px">
          <h3>Apply with your PrepCV in one tap.</h3>
          <div style="margin-top:12px">${[["Product Intern", "Open now"], ["Marketing Intern", "Open now"], ["Data Analyst Intern", "Opens Jan"]].map(x => `<div class="between" style="padding:10px 0;border-top:1px solid var(--line)"><b style="font-size:14px">${x[0]}</b><span class="pill ${x[1] === "Open now" ? "dark" : "w"}">${x[1] === "Open now" ? "Apply" : x[1]}</span></div>`).join("")}</div>
        </div>
      </a>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head reveal"><div><div class="k">For partners</div><h2>Better for your students. <span>Better for you.</span></h2></div></div>
    <div class="bento reveal">
      <div class="tile s6"><div class="tag">${ic("college")}For colleges</div><h3>Job-ready students, progress you can measure.</h3>
        <ul class="list" style="margin-top:12px">${["Job-ready students", "Progress you can measure", "Stronger placement readiness", "Industry-backed learning"].map(x => `<li class="row">${ic("check", 2.2).replace("<svg", '<svg width="16" height="16" style="color:var(--teal)"')}${x}</li>`).join("")}</ul></div>
      <div class="tile s6"><div class="tag">${ic("award")}For coaching classes</div><h3>Reach students who fit your courses.</h3>
        <ul class="list" style="margin-top:12px">${["Run scholarship tests", "Share free demo lectures", "Get listed for your courses", "Meet students who fit"].map(x => `<li class="row">${ic("check", 2.2).replace("<svg", '<svg width="16" height="16" style="color:var(--teal)"')}${x}</li>`).join("")}</ul></div>
    </div>
    <div class="tile deep cta-band reveal">
      <div><h2>Know where you’re going.</h2><p style="margin:14px 0 26px;font-size:18px;max-width:460px">Start with the Prepado Assessment. It is free and takes about 15 minutes.</p>
        <div class="row" style="flex-wrap:wrap;gap:12px"><a class="btn" style="background:#fff;color:var(--deep)" href="#/assessment">Take the Prepado Assessment ${ic("arrow")}</a><a class="btn" style="color:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.3) inset" href="#/simulations">Try a simulation</a></div></div>
      <img src="/assets/mascot.png" alt="">
    </div>
  </div></section>`;
  // profile form (TastED-style register-first)
  const form = $("#joinForm"), sel = { stage: pf && pf.stage, stream: pf && pf.stream };
  $$(".chips", form).forEach(g => $$("button", g).forEach(b => b.addEventListener("click", () => { sel[g.dataset.k] = b.dataset.v; $$("button", g).forEach(x => x.classList.toggle("on", x === b)); })));
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#jn").value.trim();
    if (!name) { $("#jn").focus(); return toast("Add your first name to continue"); }
    if (!sel.stage) return toast("Pick where you are right now");
    if (!sel.stream) return toast("Pick your stream");
    if (!$("#jc").checked) return toast("Tick the box to confirm a parent or guardian knows");
    localStorage.setItem("prepado.user", JSON.stringify({ name, stage: sel.stage, stream: sel.stream }));
    toast("Welcome to Prepado, " + name + "!");
    setTimeout(() => { location.hash = "#/assessment"; }, 500);
  });
  // story video: plays muted when on screen, tap for sound
  const sv = $("#storyv"), box = $("#storyBox"), snd = $("#storySnd");
  const svo = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) sv.play().catch(() => {}); else sv.pause(); }), { threshold: .25 });
  svo.observe(sv);
  box.addEventListener("click", () => { sv.muted = !sv.muted; if (!sv.muted) { sv.currentTime = 0; sv.play().catch(() => {}); } snd.innerHTML = sv.muted ? ic("mute") + "Tap for sound" : ic("vol") + "Sound on · tap to mute"; });
  // funnel interactivity
  let fi = 0, timer;
  const setStage = i => { fi = i; $$("#fn .band").forEach((b, j) => b.classList.toggle("on", j === i)); $$("#stages .stage").forEach((b, j) => b.classList.toggle("on", j === i)); };
  $$("#fn .band").forEach(b => b.addEventListener("click", () => { clearInterval(timer); setStage(+b.dataset.i); }));
  $$("#stages .stage").forEach(b => b.addEventListener("mouseenter", () => { clearInterval(timer); setStage(+b.dataset.i); }));
  timer = setInterval(() => { if (!document.body.contains($("#fn"))) return clearInterval(timer); setStage((fi + 1) % 5); }, 2600);
  reveal();
  load("colleges").then(d => {
    const top = d.colleges.map(c => ({ c, f: c.f.find(f => f.k === "Engineering") })).filter(x => x.f).sort((a, b) => a.f.r - b.f.r).slice(0, 4);
    const el = $("#homeCols"); if (!el) return;
    el.innerHTML = `<div class="t">Top engineering · NIRF 2025</div>` + top.map(x => `<div class="between" style="padding:7px 0;border-top:1px solid var(--line);font-size:13px"><span><b style="color:var(--deep);margin-right:8px">#${x.f.r}</b>${esc(x.c.n.replace("Indian Institute of Technology", "IIT"))}</span><span class="muted">${x.f.h && x.f.h[2] ? "₹" + clLpa(x.f.h[2]) + " L" : ""}</span></div>`).join("");
  }).catch(() => {});
}
const STAGES = [
  { name: "Discover", q: "What suits me?", d: "Prepado Assessment: how you think and decide.", ic: "target", href: "#/assessment" },
  { name: "Explore", q: "Where could it lead?", d: "Career library, compare, and colleges that lead there.", ic: "compass", href: "#/careers" },
  { name: "Experience", q: "What is the job really like?", d: "Job and case-study simulations, masterclasses, courses.", ic: "brief", href: "#/simulations" },
  { name: "Prove", q: "Can I show my skills?", d: "Performance report and a verified PrepCV.", ic: "award", href: "#/prepcv" },
  { name: "Get matched", q: "Who wants to hire me?", d: "Internships and companies that need your skills.", ic: "users", href: "#/internships" }
];
const SIM_ROWS = [["file", "Real task", "Plan a product launch"], ["tool", "Real tools", "Build it in the tools teams use"], ["users", "Team meeting", "Present your idea"], ["video", "Client call", "Answer live questions"], ["clock", "Deadline", "Submit by Friday"]];

/* ---------- assessment ---------- */
const QS = [
  { k: "big", t: "How you solve problems", l: "Step by step", r: "Big picture" },
  { k: "an", t: "How you make decisions", l: "Go with instinct", r: "Weigh the facts" },
  { k: "num", t: "What you enjoy working with", l: "Ideas and words", r: "Numbers and data" },
  { k: "people", t: "Where you get your energy", l: "Working alone", r: "Working with people" },
  { k: "field", t: "Your ideal working day", l: "At a desk", r: "Out in the field" },
  { k: "creative", t: "What excites you more", l: "Making things run right", r: "Making something new" },
  { k: "tech", t: "How you feel about technology", l: "I use it", r: "I want to build it" },
  { k: "stream", t: "Which stream are you in?", opts: [["Science", "PCM or PCB"], ["Commerce", "With or without maths"], ["Arts", "Humanities"], ["Not sure", "Show me everything"]] },
  { k: "value", t: "What matters most in a career?", opts: [["High pay", "Money and growth"], ["Stability", "A steady, secure path"], ["Helping people", "Work that matters to others"], ["Freedom to create", "Make your own things"]] }
];
let AS = { i: 0, a: {} };
async function assessment(params) {
  const cs = await careers();
  const prof = getProfile();
  const u = getUser();
  if (params.get("retake")) { AS = { i: 0, a: {} }; }
  if (u && u.stream && !AS.a.stream) AS.a.stream = u.stream;
  else if (prof && !AS.started) return assessResult(prof, cs);
  AS.started = true;
  const draw = () => {
    const q = QS[AS.i], v = AS.a[q.k];
    app.innerHTML = `<div class="page"><div class="wrap as-wrap">
      <div class="crumbs" style="margin-bottom:18px"><a href="#/">Home</a>·<span>Prepado Assessment</span></div>
      <div class="tile as-card">
        <div class="between" style="margin-bottom:18px"><span class="eyebrow"><i></i>Prepado Assessment</span><span class="muted" style="font-size:13px">${AS.i + 1} of ${QS.length}</span></div>
        <div class="as-prog">${QS.map((_, j) => `<i class="${j <= AS.i ? "on" : ""}"></i>`).join("")}</div>
        <div class="as-q">${q.t}</div>
        <p class="muted">${q.opts ? "Pick one." : "Drag to where you sit. There are no wrong answers."}</p>
        ${q.opts ? `<div class="opts">${q.opts.map(o => `<button class="opt${v === o[0] ? " on" : ""}" data-v="${esc(o[0])}">${esc(o[0])}<small>${esc(o[1])}</small></button>`).join("")}</div>`
        : `<input class="range" type="range" min="0" max="100" value="${v == null ? 50 : v}" id="rng"><div class="slider-l" style="font-size:14px;font-weight:600;color:var(--ink2)"><span>${q.l}</span><span>${q.r}</span></div>`}
        <div class="as-nav"><button class="btn sec" id="back" ${AS.i === 0 ? "disabled style='opacity:.4'" : ""}>Back</button><button class="btn pri" id="next">${AS.i === QS.length - 1 ? "See my results" : "Next"} ${ic("arrow")}</button></div>
      </div>
      <p class="muted" style="text-align:center;font-size:13px;margin-top:16px">This is the short demo of the Prepado Assessment. The full version adds IQ and EQ sections.</p>
    </div></div>`;
    const rng = $("#rng");
    if (rng) { const paint = () => rng.style.background = `linear-gradient(90deg,var(--teal) ${rng.value}%,var(--wash) ${rng.value}%)`; paint(); rng.addEventListener("input", () => { AS.a[q.k] = +rng.value; paint(); }); }
    $$(".opt").forEach(b => b.addEventListener("click", () => { AS.a[q.k] = b.dataset.v; $$(".opt").forEach(x => x.classList.toggle("on", x === b)); }));
    $("#back").addEventListener("click", () => { if (AS.i > 0) { AS.i--; draw(); } });
    $("#next").addEventListener("click", () => {
      if (rng && AS.a[q.k] == null) AS.a[q.k] = +rng.value;
      if (q.opts && !AS.a[q.k]) return toast("Pick one to continue");
      if (AS.i < QS.length - 1) { AS.i++; draw(); window.scrollTo(0, 0); }
      else { const p = score(AS.a, cs); localStorage.setItem("prepado.assess", JSON.stringify(p)); AS = { i: 0, a: {} }; assessResult(p, cs); window.scrollTo(0, 0); }
    });
  };
  draw();
}
function score(a, cs) {
  const n = k => (a[k] == null ? 50 : a[k]) / 100;
  const res = cs.map(c => {
    const t = c.t;
    let s = 0;
    s += 1.2 * (1 - Math.abs(n("num") - t.num));
    s += 1.1 * (1 - Math.abs(n("people") - t.people));
    s += 1.1 * (1 - Math.abs(n("creative") - t.creative));
    s += 1.0 * (1 - Math.abs(n("tech") - t.tech));
    s += 0.7 * (1 - Math.abs(n("field") - t.field));
    s += 0.6 * (1 - Math.abs(n("big") - t.big));
    s += 0.6 * (1 - Math.abs(n("an") - (t.num + t.struct) / 2));
    if (a.stream && a.stream !== "Not sure") s += a.stream === c.st ? 1.3 : 0;
    if (a.value === "High pay") s += Math.min(1, c.sal / 18) * .8;
    if (a.value === "Stability") s += t.struct * .8;
    if (a.value === "Helping people") s += t.people * .8;
    if (a.value === "Freedom to create") s += t.creative * .8;
    return { s: c.s, raw: s };
  }).sort((x, y) => y.raw - x.raw);
  const max = res[0].raw, min = res[res.length - 1].raw;
  const top = res.slice(0, 3).map((x, i) => ({ s: x.s, m: Math.round(97 - i * 3 - (max - x.raw) / (max - min || 1) * 20) }));
  const style = [
    ["Big-picture thinking", Math.round(n("big") * 100)], ["Fact-based decisions", Math.round(n("an") * 100)], ["Comfort with numbers", Math.round(n("num") * 100)],
    ["People energy", Math.round(n("people") * 100)], ["Creative drive", Math.round(n("creative") * 100)], ["Tech building", Math.round(n("tech") * 100)]
  ];
  return { top, style, stream: a.stream, value: a.value, at: Date.now() };
}
function assessResult(p, cs) {
  const tops = p.top.map(t => ({ c: cs.find(c => c.s === t.s), m: t.m })).filter(x => x.c);
  const strong = [...p.style].sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0].toLowerCase());
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>Prepado Assessment</span></div>
      <h1>Your <span>Prepado Assessment</span> report.</h1><p class="lead">Your strongest signals are ${esc(strong[0])} and ${esc(strong[1])}. Here are the roles that suit you, and what to do next.</p></div>
    <div class="res-top">${tops.map((x, i) => `<div class="tile ${i === 0 ? "deep" : ""}" style="padding:24px">
      <div class="between"><span class="pill ${i === 0 ? "" : "w"}" ${i === 0 ? 'style="background:rgba(255,255,255,.15);color:#fff"' : ""}>#${i + 1} match</span><b style="font-size:28px;letter-spacing:-.03em">${x.m}%</b></div>
      <h3 style="margin:18px 0 6px">${esc(short(x.c.n))}</h3><p style="font-size:14px">${esc(x.c.ln)}</p>
      <div class="row" style="gap:8px;margin-top:18px;flex-wrap:wrap"><a class="btn sm ${i === 0 ? "" : "pri"}" ${i === 0 ? 'style="background:#fff;color:var(--deep)"' : ""} href="#/career/${x.c.s}">View career</a><a class="btn sm ${i === 0 ? "" : "sec"}" ${i === 0 ? 'style="color:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.3) inset"' : ""} href="/sim.html?c=${x.c.s}">Try the job</a></div></div>`).join("")}</div>
    <div class="bento" style="margin-top:16px">
      <div class="tile s7"><div class="tag">${ic("target")}How you think and decide</div>
        ${p.style.map(s => `<div class="cmp-row"><div class="between"><span>${s[0]}</span><b>${s[1]}</b></div><div class="bar dk"><b style="width:${s[1]}%"></b></div></div>`).join("")}</div>
      <div class="tile s5 mint"><div class="tag">${ic("map")}Your next steps</div>
        <div class="timeline" style="margin-top:12px">
          <div class="tl pp"><b>Compare your top three</b><small>Pay, years and difficulty side by side</small></div>
          <div class="tl"><b>See colleges that lead there</b><small>NIRF 2025 ranks and placements</small></div>
          <div class="tl"><b>Try a one-day case simulation</b><small>Score out of 100</small></div>
          <div class="tl"><b>Join a 3-week job simulation</b><small>Ends in a verified PrepCV</small></div>
        </div>
        <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:12px"><a class="btn pri sm" href="#/compare?a=${tops[0].c.s}&b=${tops[1].c.s}&c=${tops[2].c.s}">Compare these three</a><a class="btn sec sm" href="#/assessment?retake=1">Retake</a></div></div>
    </div></div></div>`;
}

/* ---------- careers ---------- */
const SIM_PAL = ["biz", "tech", "people", "media", "health"];
let CF = { q: "", st: "All", sort: "pay", cat: "" };
const CAT_IC = { money: "coins", law: "gavel", biz: "brief", sci: "micro", health: "steth", earth: "leaf", space: "rocket", tech: "code", design: "palette", media: "camera", people: "heartH", gov: "landmark" };
async function careersPage() {
  const cs = await careers();
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>Career library</span></div><h1>Explore <span>72 careers.</span></h1><p class="lead">Starting pay, years to qualify, difficulty and a real day in the life. Every career has its own job simulation.</p></div>
    <div class="toolbar"><label class="search">${ic("search")}<input id="q" placeholder="Search careers, skills…" value="${esc(CF.q)}"></label>
      <div class="seg" id="st">${["All", "Science", "Commerce", "Arts"].map(s => `<button class="${CF.st === s ? "on" : ""}" data-v="${s}">${s}</button>`).join("")}</div>
      <div class="seg" id="so">${[["pay", "Highest pay"], ["fast", "Quickest"], ["az", "A to Z"]].map(s => `<button class="${CF.sort === s[0] ? "on" : ""}" data-v="${s[0]}">${s[1]}</button>`).join("")}</div></div>
    <div class="jcats" id="cat">${Object.keys(JTAG).map(k => `<button class="${CF.cat === k ? "on" : ""}" data-v="${k}" style="${pStyle(k)}"><span class="jchip xs">${ic(CAT_IC[k], 2)}</span>${JTAG[k]}<i>${cs.filter(c => jobOf(c)[1] === k).length}</i></button>`).join("")}</div>
    <div class="count" id="cnt"></div><div class="jgrid" id="grid"></div></div></div>`;
  const draw = () => {
    const q = CF.q.toLowerCase();
    let l = cs.filter(c => (CF.st === "All" || c.st === CF.st) && (!CF.cat || jobOf(c)[1] === CF.cat) && (!q || (c.n + " " + c.sk + " " + c.ln).toLowerCase().includes(q)));
    l = l.sort(CF.sort === "pay" ? (a, b) => b.sal - a.sal : CF.sort === "fast" ? (a, b) => a.yr - b.yr : (a, b) => a.n.localeCompare(b.n));
    $("#cnt").textContent = `${l.length} career${l.length === 1 ? "" : "s"}`;
    $("#grid").innerHTML = l.map(jTile).join("") || `<p class="muted">No careers match that. Try another word.</p>`;
  };
  $("#q").addEventListener("input", e => { CF.q = e.target.value; draw(); });
  $$("#st button").forEach(b => b.addEventListener("click", () => { CF.st = b.dataset.v; $$("#st button").forEach(x => x.classList.toggle("on", x === b)); draw(); }));
  $$("#cat button").forEach(b => b.addEventListener("click", () => { CF.cat = CF.cat === b.dataset.v ? "" : b.dataset.v; $$("#cat button").forEach(x => x.classList.toggle("on", x.dataset.v === CF.cat)); draw(); }));
  $$("#so button").forEach(b => b.addEventListener("click", () => { CF.sort = b.dataset.v; $$("#so button").forEach(x => x.classList.toggle("on", x === b)); draw(); }));
  draw();
}
async function careerPage(slug) {
  const cs = await careers();
  const c = cs.find(x => x.s === slug);
  if (!c) return notFound();
  const steps = routeSteps(c.rt);
  const similar = cs.filter(x => x.st === c.st && x.s !== c.s).sort((a, b) => Math.abs(a.sal - c.sal) - Math.abs(b.sal - c.sal)).slice(0, 6);
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="crumbs" style="margin-bottom:18px"><a href="#/">Home</a>·<a href="#/careers">Careers</a>·<span>${esc(short(c.n))}</span></div>
    <div class="dhero">
      <div class="tile" style="padding:36px"><div class="row" style="gap:12px">${jChip(c,"lg")}<span class="pill w">${esc(c.st)}</span></div>
        <h1 style="font-size:clamp(34px,4.6vw,52px);margin:20px 0 10px">${esc(c.n)}</h1><p class="lead">${esc(c.ln || c.sk)}</p>
        <div class="row" style="gap:10px;margin-top:24px;flex-wrap:wrap"><a class="btn pri" href="/sim.html?c=${c.s}">Try the job for a day ${ic("arrow")}</a><a class="btn sec" href="#/compare?a=${c.s}${similar[0] ? "&b=" + similar[0].s : ""}">Compare</a></div></div>
      <a class="tile deep hov" href="/sim.html?c=${c.s}" style="padding:30px;${jStyle(c)};background:linear-gradient(135deg,var(--j1),var(--j2))">
        <span class="go" style="background:rgba(255,255,255,.12);color:#fff">${ic("arrow")}</span>
        <div class="tag">${ic("brief")}Case-study simulation</div>
        ${c.sim ? `<h3 style="font-size:24px">${esc(c.sim.t)}</h3><p style="margin-top:8px;font-size:14px">${esc(c.sim.role)} · ${esc(c.sim.city)}</p><p style="margin-top:14px;font-size:13px">${esc(c.sim.ins)}</p>
        <div class="row" style="gap:8px;margin-top:18px;flex-wrap:wrap"><span class="pill" style="background:rgba(255,255,255,.14);color:#fff">${c.sim.h} steps</span><span class="pill" style="background:rgba(255,255,255,.14);color:#fff">Score out of 100</span></div>` : ""}
      </a>
    </div>
    <div class="kpis">
      <div class="tile kpi"><div class="k">Starting pay</div><div class="v">₹${c.sal}<small> LPA</small></div><div class="m">Early-career benchmark, 0 to 3 years</div></div>
      <div class="tile kpi"><div class="k">Years after 12th</div><div class="v">~${c.yr}<small> yrs</small></div><div class="m">To your first proper role</div></div>
      <div class="tile kpi"><div class="k">Difficulty</div><div class="v" style="font-size:22px;margin-top:10px">${DIFF_TXT[c.dl]}</div><div class="m">${dots(c.dl)}</div></div>
      <div class="tile kpi"><div class="k">Demand</div><div class="m" style="font-size:14px;color:var(--ink);margin-top:10px">${esc(c.dm)}</div></div>
    </div>
    <div class="bento">
      <div class="tile s7"><div class="tag">${ic("map")}Master plan: 12th to first job</div>
        <div class="timeline" style="margin-top:14px">
          <div class="tl pp"><b>Prepado Assessment</b><small>Check this path suits how you think</small></div>
          ${steps.map(s => `<div class="tl"><b>${esc(s)}</b></div>`).join("")}
          <div class="tl pp"><b>3-week Prepado job simulation</b><small>Real tasks, then a verified PrepCV</small></div>
          <div class="tl pp"><b>Apply for internships with your PrepCV</b><small>Matched to your skill scores</small></div>
        </div></div>
      <div class="tile s5"><div class="tag">${ic("clock")}A day in the life</div>
        ${(c.day || []).map(d => `<div class="day"><b>${esc(d[0])}</b><span>${esc(d[1])}</span></div>`).join("") || `<p>Coming soon.</p>`}
        <p class="muted" style="font-size:12px;margin-top:10px">Illustrative day, written for students.</p></div>
      <div class="tile s12"><div class="tag">${ic("tool")}Skills you will use</div><div class="row" style="flex-wrap:wrap;gap:8px;margin-top:6px">${c.sk.replace(/\.$/, "").split(/,\s*|\sand\s/).filter(Boolean).map(s => `<span class="pill w" style="font-size:13px;padding:7px 12px">${esc(s.trim())}</span>`).join("")}</div></div>
      <div class="tile s12" id="ccols"><div class="tag">${ic("college")}Colleges that lead there</div><p class="muted">Loading NIRF 2025 data…</p></div>
    </div>
    <h3 style="margin:40px 0 16px">Similar careers</h3><div class="jgrid">${similar.map(jTile).join("")}</div>
  </div></div>`;
  load("colleges").then(d => {
    const el = $("#ccols"); if (!el) return;
    const fld = c.fld === "Research" ? "University" : c.fld === "University" && c.st !== "Science" ? "College" : c.fld;
    let all = d.colleges.map(x => ({ x, f: x.f.find(f => f.k === fld) })).filter(o => o.f).sort((a, b) => a.f.r - b.f.r);
    const paid = all.filter(o => o.f.h && o.f.h[2]);
    const top = (paid.length >= 6 ? paid : all).slice(0, 6);
    el.innerHTML = `<div class="between"><div class="tag" style="margin:0">${ic("college")}Colleges that lead there · ${esc(FIELD_LABEL[fld] || fld)}</div><a class="btn ghost" href="#/colleges?f=${fld}">All colleges ${ic("arrow")}</a></div>
      <div class="grid" style="margin-top:16px">${top.map(o => colCard(o.x, o.f)).join("")}</div>`;
  }).catch(() => {});
}

/* ---------- compare ---------- */
async function comparePage(params) {
  const cs = await careers();
  const def = ["corporate-lawyer", "journalist", "data-science"];
  let sel = ["a", "b", "c"].map((k, i) => params.get(k) || (params.get("a") ? "" : def[i])).filter(Boolean);
  while (sel.length < 2) sel.push(def.find(d => !sel.includes(d)));
  const opts = s => `<option value="">Add a career…</option>` + ["Science", "Commerce", "Arts"].map(st => `<optgroup label="${st}">${cs.filter(c => c.st === st).map(c => `<option value="${c.s}" ${c.s === s ? "selected" : ""}>${esc(short(c.n))}</option>`).join("")}</optgroup>`).join("");
  const draw = () => {
    const list = sel.map(s => cs.find(c => c.s === s)).filter(Boolean);
    const maxSal = Math.max(...list.map(c => c.sal)), minYr = Math.min(...list.map(c => c.yr)), minDl = Math.min(...list.map(c => c.dl));
    const uniq = k => new Set(list.map(c => c[k])).size > 1;
    $("#cmp").innerHTML = [0, 1, 2].map(i => {
      const c = list[i];
      return `<div class="tile cmp-card"><select class="sel" data-i="${i}">${opts(c ? c.s : "")}</select>
        ${c ? `<div style="margin-top:20px"><div class="row" style="gap:10px">${jChip(c,"sm")}<span class="pill w">${esc(c.st)}</span></div><h3 style="margin-top:14px">${esc(short(c.n))}</h3><p style="font-size:14px;color:var(--ink2)">${esc(c.ln)}</p>
        <div class="cmp-row"><div class="between"><span>Starting pay ${c.sal === maxSal && uniq("sal") ? '<span class="win-badge">Highest</span>' : ""}</span><b>${lpa(c.sal)}</b></div><div class="bar dk"><b style="width:${Math.min(100, c.sal / 30 * 100)}%"></b></div></div>
        <div class="cmp-row"><div class="between"><span>Years to study ${c.yr === minYr && uniq("yr") ? '<span class="win-badge">Quickest</span>' : ""}</span><b>~${c.yr} yrs</b></div><div class="bar"><b style="width:${Math.min(100, c.yr / 10 * 100)}%"></b></div></div>
        <div class="cmp-row"><div class="between"><span>Difficulty ${c.dl === minDl && uniq("dl") ? '<span class="win-badge">Easiest</span>' : ""}</span><b>${DIFF_TXT[c.dl]}</b></div><div class="bar"><b style="width:${c.dl * 20}%;background:var(--gold)"></b></div></div>
        <div class="cmp-row"><div class="kv">Route</div><p style="font-size:13.5px;color:var(--ink2)">${esc(c.rt)}</p></div>
        <div class="cmp-row"><div class="kv">Demand</div><p style="font-size:13.5px;color:var(--ink2)">${esc(c.dm)}</p></div>
        <div class="row" style="gap:8px;margin-top:20px;flex-wrap:wrap"><a class="btn sm pri" href="#/career/${c.s}">Details</a><a class="btn sm sec" href="/sim.html?c=${c.s}">Try the job</a></div></div>`
        : `<div style="padding:60px 0;text-align:center" class="muted">${ic("layers").replace("<svg", '<svg width="34" height="34"')}<p style="margin-top:10px">Pick a third career to compare</p></div>`}</div>`;
    }).join("");
    $$("#cmp select").forEach(s => s.addEventListener("change", () => { const i = +s.dataset.i; if (s.value) sel[i] = s.value; else sel.splice(i, 1); sel = sel.filter(Boolean); history.replaceState(null, "", "#/compare?" + sel.map((v, j) => "abc"[j] + "=" + v).join("&")); draw(); }));
  };
  app.innerHTML = `<div class="page"><div class="wrap"><div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>Compare</span></div><h1>Compare <span>careers.</span></h1><p class="lead">Pick up to three careers and see pay, years to study and difficulty side by side.</p></div><div class="cmp-grid" id="cmp"></div></div></div>`;
  draw();
}

/* ---------- colleges ---------- */
const colStars = n => `<span class="stars">${"★".repeat(n || 0)}<span style="color:var(--wash)">${"★".repeat(5 - (n || 0))}</span></span>`;
const colCard = (c, f) => `<a class="col" href="#/college/${c.id}"><span class="rk">NIRF #${f.r} · ${esc(FIELD_LABEL[f.k] || f.k)}</span><h4>${esc(c.n)}</h4><div class="loc">${esc(c.c)}, ${esc(c.st)}</div>${colStars(f.stars)}
  <div class="meta"><div>Fresher salary<b>${f.h && f.h[2] ? "₹" + clLpa(f.h[2]) + " LPA" : "–"}</b></div><div>Placed<b>${f.h && f.h[3] != null && f.h[2] ? f.h[3] + "%" : "–"}</b></div></div></a>`;
let COLF = { q: "", k: "Engineering", n: 36 };
async function collegesPage(params) {
  if (params.get("f")) COLF.k = params.get("f");
  app.innerHTML = `<div class="page"><div class="wrap"><div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>College info</span></div><h1>Colleges <span>that lead there.</span></h1><p class="lead">NIRF 2025 ranks for 519 Indian colleges, with placement rates and median fresher salary as each college reported them.</p></div><p class="muted">Loading colleges…</p></div></div>`;
  const d = await load("colleges");
  const cats = ["Engineering", "Management", "Medical", "Law", "Pharmacy", "Architecture", "Dental", "Agriculture", "University", "College", "Research"];
  app.innerHTML = `<div class="page"><div class="wrap"><div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>College info</span></div><h1>Colleges <span>that lead there.</span></h1><p class="lead">NIRF 2025 ranks for 519 Indian colleges, with placement rates and median fresher salary as each college reported them.</p></div>
    <div class="toolbar"><label class="search">${ic("search")}<input id="q" placeholder="Search by college or city…" value="${esc(COLF.q)}"></label></div>
    <div class="toolbar"><div class="seg" id="ks">${cats.map(k => `<button class="${COLF.k === k ? "on" : ""}" data-v="${k}">${esc(FIELD_LABEL[k])}</button>`).join("")}</div></div>
    <div class="count" id="cnt"></div><div class="grid" id="grid"></div><div style="text-align:center;margin-top:24px"><button class="btn sec" id="more">Show more</button></div>
    <p class="muted" style="font-size:12.5px;margin-top:30px">Source: NIRF India Rankings 2025, Ministry of Education. Fees are not part of NIRF data.</p></div></div>`;
  const draw = () => {
    const q = COLF.q.toLowerCase();
    const l = d.colleges.map(c => ({ c, f: c.f.find(f => f.k === COLF.k) })).filter(o => o.f && (!q || (o.c.n + " " + o.c.c + " " + o.c.st).toLowerCase().includes(q))).sort((a, b) => a.f.r - b.f.r);
    $("#cnt").textContent = `${l.length} colleges ranked in ${FIELD_LABEL[COLF.k]}`;
    $("#grid").innerHTML = l.slice(0, COLF.n).map(o => colCard(o.c, o.f)).join("") || `<p class="muted">No colleges match that.</p>`;
    $("#more").style.display = l.length > COLF.n ? "" : "none";
  };
  $("#q").addEventListener("input", e => { COLF.q = e.target.value; COLF.n = 36; draw(); });
  $$("#ks button").forEach(b => b.addEventListener("click", () => { COLF.k = b.dataset.v; COLF.n = 36; $$("#ks button").forEach(x => x.classList.toggle("on", x === b)); draw(); }));
  $("#more").addEventListener("click", () => { COLF.n += 36; draw(); });
  draw();
}
async function collegePage(id) {
  const [d, cs] = await Promise.all([load("colleges"), careers()]);
  const c = d.colleges.find(x => x.id === id);
  if (!c) return notFound();
  const best = [...c.f].sort((a, b) => a.r - b.r)[0];
  const hf = c.f.find(f => f.h && f.h[2]);
  const h = hf ? hf.h : null;
  const fields = c.f.map(f => f.k);
  const cars = cs.filter(x => fields.includes(x.fld)).slice(0, 6);
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="crumbs" style="margin-bottom:18px"><a href="#/">Home</a>·<a href="#/colleges">Colleges</a>·<span>${esc(c.n)}</span></div>
    <div class="tile" style="padding:36px;margin-bottom:16px"><div class="row" style="gap:8px;flex-wrap:wrap">${c.f.map(f => `<span class="pill">${esc(FIELD_LABEL[f.k] || f.k)} #${f.r}</span>`).join("")}</div>
      <h1 style="font-size:clamp(30px,4.4vw,48px);margin:18px 0 8px">${esc(c.n)}</h1><p class="lead">${esc(c.c)}, ${esc(c.st)} · ${colStars(best.stars)}</p></div>
    <div class="kpis">
      <div class="tile kpi"><div class="k">Best NIRF rank</div><div class="v">#${best.r}</div><div class="m">${esc(FIELD_LABEL[best.k] || best.k)}, score ${best.s}</div></div>
      <div class="tile kpi"><div class="k">Fresher salary</div><div class="v">${h ? "₹" + clLpa(h[2]) + "<small> LPA</small>" : "–"}</div><div class="m">${h ? "Median, " + esc(h[0]) + ", " + esc(h[1]) : "Not reported"}</div></div>
      <div class="tile kpi"><div class="k">Placed</div><div class="v">${h && h[3] != null ? h[3] + "%" : "–"}</div><div class="m">${h ? "of " + esc(h[0]) + " graduates" : ""}</div></div>
      <div class="tile kpi"><div class="k">Students</div><div class="v">${hf && hf.ts ? hf.ts.toLocaleString("en-IN") : "–"}</div><div class="m">Total enrolled, as reported</div></div>
    </div>
    ${c.f.filter(f => f.p && f.p.length).map(f => `<div class="tile" style="margin-bottom:16px"><div class="tag">${ic("college")}${esc(FIELD_LABEL[f.k] || f.k)} · NIRF #${f.r}</div>
      <div class="tblwrap"><table class="tbl"><thead><tr><th>Course</th><th>Graduated</th><th>Placed</th><th>Higher studies</th><th style="text-align:right">Median salary</th></tr></thead><tbody>
      ${f.p.map(p => `<tr><td><b>${esc(p[0])}</b><div class="muted" style="font-size:12px">${esc(p[1])} batch</div></td><td>${p[2] ?? "–"}</td><td>${p[3] ?? "–"}${p[2] && p[3] != null ? ` <span class="muted">(${Math.round(100 * p[3] / p[2])}%)</span>` : ""}</td><td>${p[5] ?? "–"}</td><td class="r">${p[4] ? "₹" + clLpa(p[4]) + " LPA" : "–"}</td></tr>`).join("")}
      </tbody></table></div>${f.pdf ? `<p class="muted" style="font-size:12px;margin-top:10px">Source: the college's NIRF 2025 data file.</p>` : ""}</div>`).join("")}
    ${cars.length ? `<h3 style="margin:36px 0 16px">Careers this college can lead to</h3><div class="jgrid">${cars.map(jTile).join("")}</div>` : ""}
  </div></div>`;
}

/* ---------- simulations ---------- */
const TRACKS = [
  { k: "marketing", pal: "biz", n: "Marketing", ic: "mega", d: "Plan and launch a product campaign", open: true },
  { k: "hr", pal: "people", n: "Human Resources", ic: "users", d: "Hire for a growing team", open: true },
  { k: "pr", pal: "media", n: "Public Relations", ic: "globe", d: "Handle a brand story under pressure", open: true },
  { k: "social", pal: "design", n: "Social Media", ic: "video", d: "Grow a brand page in three weeks", open: true },
  { k: "ecom", pal: "tech", n: "E-commerce", ic: "cart", d: "Run a marketplace store launch", open: false },
  { k: "supply", pal: "earth", n: "Supply Chain", ic: "box", d: "Plan shipments for a festive sale", open: false }
];
async function simsPage() {
  await careers();
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>Simulations</span></div><h1>Do <span>the real job.</span></h1><p class="lead">Two ways in: a 3-week Prepado job simulation on a real team, or a one-day case study for any of 72 careers.</p></div>
    <div class="bento">
      <div class="tile s7 mint" style="padding-bottom:0"><div class="tag">${ic("brief")}3-week job simulation</div><h3>Pick a team. Work like a junior.</h3><p>Real task, real tools, team meetings, a client call and a Friday deadline. Ends in a performance report and your PrepCV.</p>
        <div class="win" style="margin-top:22px;border-radius:14px 14px 0 0"><div class="winbar"><i></i><i></i>Your simulation: Marketing</div><div class="bd">${SIM_ROWS.map((r, j) => `<div class="checkrow"><span class="jchip sm" style="${pStyle(SIM_PAL[j % 5])}">${ic(r[0], 1.9)}</span><div><b>${r[1]}</b><small>${r[2]}</small></div><span class="ok">${ic("check", 3)}</span></div>`).join("")}</div></div></div>
      <div class="tile s5"><div class="tag">${ic("layers")}Tracks</div><h3>Open now and on the way.</h3>
        <div style="margin-top:14px">${TRACKS.map(t => `<a class="checkrow" href="#/sim3/${t.k}" style="grid-template-columns:40px 1fr auto"><span class="jchip sm" style="${pStyle(t.pal)}">${ic(t.ic, 1.9)}</span><div><b>${t.n}</b><small>${t.d}</small></div><span class="pill ${t.open ? "dark" : "w"}">${t.open ? "Open now" : "Opens Jan"}</span></a>`).join("")}</div></div>
    </div>
    <div class="sec-head" id="cases" style="margin-top:64px"><div><div class="k">${ic("file").replace("<svg", '<svg width="16" height="16"')}One-day case studies</div><h2 style="font-size:clamp(28px,3.6vw,40px)">72 cases, based on <span class="hl">real events.</span></h2></div>
      <label class="search" style="max-width:360px">${ic("search")}<input id="q" placeholder="Search cases or careers…"></label></div>
    <div class="sgrid" id="grid"></div></div></div>`;
  const byS = Object.fromEntries(CAREERS.map(c => [c.s, c]));
  const draw = q => {
    q = (q || "").toLowerCase();
    $("#grid").innerHTML = SIMS.filter(s => !q || (s.t + s.role + (byS[s.s] ? byS[s.s].n : "")).toLowerCase().includes(q)).map(s => {
      const c = byS[s.s];
      return `<a class="scase" href="/sim.html?c=${s.s}" style="${c ? jStyle(c) : pStyle("biz")}"><div class="band"><span class="bi">${ic(c ? jobOf(c)[0] : "file", 1.9)}</span><span class="bn">${c ? esc(short(c.n)) : "Case"}</span><span class="bl">Case</span><span class="bg">${ic(c ? jobOf(c)[0] : "file", 1.2)}</span></div><div class="bd"><h4>${esc(s.t)}</h4><p>${esc(s.role)} · ${esc(s.org)}</p><div class="meta"><span>${ic("layers")}${s.h} steps</span><span>${ic("target")}Score /100</span><span>${ic("clock")}1 day</span></div></div></a>`;
    }).join("");
  };
  $("#q").addEventListener("input", e => draw(e.target.value));
  draw();
  if (location.hash.includes("#cases")) setTimeout(() => $("#cases").scrollIntoView({ behavior: "smooth" }), 50);
}
const WEEKS = [
  ["Week 1", "Understand the brand", [["file", "Read the brief", "Product, audience and budget"], ["users", "Kick-off meeting", "Meet your manager and team"], ["search", "Competitor scan", "Five rivals, one page"]]],
  ["Week 2", "Build the plan", [["tool", "Campaign plan", "In the tools teams use"], ["chart", "Budget sheet", "Split ₹5 lakh across channels"], ["users", "Team meeting", "Present your idea"]]],
  ["Week 3", "Launch and defend it", [["video", "Client call", "Answer live questions"], ["mega", "Launch post", "Write and schedule it"], ["clock", "Deadline", "Submit by Friday"]]]
];
async function sim3Page(k) {
  const t = TRACKS.find(x => x.k === k) || TRACKS[0];
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="crumbs" style="margin-bottom:18px"><a href="#/">Home</a>·<a href="#/simulations">Simulations</a>·<span>${t.n}</span></div>
    <div class="win" style="border-radius:24px">
      <div class="winbar" style="border-radius:0;padding:14px 20px;font-size:14px"><i></i><i></i><i></i><span style="margin-left:8px">Your simulation: ${t.n}</span><span style="margin-left:auto;opacity:.8">Day 4 of 15</span></div>
      <div style="display:grid;grid-template-columns:240px 1fr;min-height:560px" class="simws">
        <aside style="border-right:1px solid var(--line);padding:20px;background:var(--wash2)">
          ${["Overview", "Tasks", "Team chat", "Files", "Meetings", "Report"].map((x, i) => `<div class="row" style="padding:10px 12px;border-radius:12px;font-size:14px;font-weight:600;${i === 1 ? "background:#fff;box-shadow:var(--sh)" : "color:var(--ink2)"}">${ic(["layers", "check", "users", "file", "video", "chart"][i]).replace("<svg", '<svg width="17" height="17"')}${x}</div>`).join("")}
          <div class="ui" style="margin-top:20px"><div class="t">Your progress</div><div class="bar"><b style="width:27%"></b></div><div class="kv">4 of 15 days</div></div>
        </aside>
        <div style="padding:26px">
          <div class="between" style="flex-wrap:wrap;gap:12px"><div><h3 style="font-size:26px">${t.d}</h3><p class="muted" style="margin-top:4px">Junior ${t.n} Associate · Prepado simulation</p></div><button class="btn pri sm" data-demo>Submit today’s work</button></div>
          <div class="bento" style="margin-top:22px">
            ${WEEKS.map((w, i) => `<div class="tile s4" style="padding:20px;box-shadow:none;${i === 0 ? "background:var(--wash2)" : ""}"><div class="between"><b>${w[0]}</b><span class="pill ${i === 0 ? "dark" : "w"}">${i === 0 ? "Now" : "Up next"}</span></div><p style="font-size:13px;margin-top:4px">${w[1]}</p>
              ${w[2].map((r, j) => `<div class="checkrow"><span class="i">${ic(r[0])}</span><div><b>${r[1]}</b><small>${r[2]}</small></div>${i === 0 && j < 2 ? `<span class="ok">${ic("check", 3)}</span>` : `<span></span>`}</div>`).join("")}</div>`).join("")}
            <div class="tile s6" style="padding:20px;box-shadow:none"><div class="tag">${ic("users")}Team chat</div>
              ${[["Manager", "Can you share the competitor scan before the 4 pm meeting?"], ["You", "Sharing now. Two rivals are discounting heavily this month."], ["Design lead", "Nice. I’ll use that for the launch creative."]].map((m, i) => `<div style="margin-top:10px;display:flex;${m[0] === "You" ? "justify-content:flex-end" : ""}"><div style="max-width:82%;background:${m[0] === "You" ? "var(--deep)" : "var(--wash2)"};color:${m[0] === "You" ? "#fff" : "var(--ink)"};border-radius:14px;padding:9px 12px;font-size:13px"><b style="display:block;font-size:11px;opacity:.7">${m[0]}</b>${m[1]}</div></div>`).join("")}</div>
            <div class="tile s6" style="padding:20px;box-shadow:none"><div class="tag">${ic("video")}Up next: client call</div><h4>Friday, 3:00 PM</h4><p style="font-size:13px;margin-top:4px">The client will ask why you chose these channels. Prepare three numbers.</p>
              <div class="kv" style="margin-top:14px">Skills this task builds</div>${[["Presenting", 46], ["Client writing", 74]].map(g => `<div class="kv between"><span>${g[0]}</span><span>${g[1]}%</span></div><div class="bar dk"><b style="width:${g[1]}%"></b></div>`).join("")}
              <button class="btn sec sm" style="margin-top:16px" data-demo>Join practice call</button></div>
          </div>
        </div>
      </div>
    </div>
    <p class="muted" style="text-align:center;font-size:13px;margin-top:16px">Demo workspace. The live simulation opens when you join a track.</p>
  </div></div>`;
}

/* ---------- courses / master plans ---------- */
const COURSES = [
  ["Excel for business", "Sheets, formulas and a budget model", "6 lessons", "chart"], ["Presenting with confidence", "Structure, slides and live Q&A", "5 lessons", "mega"],
  ["Client writing", "Emails and notes that get a yes", "4 lessons", "pen"], ["Case-study thinking", "Break a problem into parts", "6 lessons", "target"],
  ["Teamwork in real teams", "Meetings, feedback, deadlines", "4 lessons", "users"], ["Interview prep", "Answer with proof from your PrepCV", "5 lessons", "brief"]
];
async function coursesPage(params) {
  const cs = await careers();
  const prof = getProfile();
  let cur = params.get("c") || (prof && prof.top[0].s) || "ca-chartered-accountant";
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>Courses and master plans</span></div><h1>Your <span>master plan.</span></h1><p class="lead">Pick a career. See every step from 12th to your first job, with the Prepado steps that get you ready on the way.</p></div>
    <div class="bento">
      <div class="tile s7"><select class="sel" id="pick">${["Science", "Commerce", "Arts"].map(st => `<optgroup label="${st}">${cs.filter(c => c.st === st).map(c => `<option value="${c.s}" ${c.s === cur ? "selected" : ""}>${esc(short(c.n))}</option>`).join("")}</optgroup>`).join("")}</select><div id="plan" style="margin-top:22px"></div></div>
      <div class="tile s5 mint"><div class="tag">${ic("users")}Mentors</div><h3>Multiple mentors. Honest chats.</h3><p>Book a 20-minute chat with someone already doing the job.</p>
        <div style="margin-top:16px">${[["CA", "Chartered Accountant", "6 yrs · audit firm"], ["UX", "Product Designer", "4 yrs · fintech app"], ["DR", "Resident Doctor", "3 yrs · city hospital"]].map((m, i) => `<div class="ui row" style="gap:12px"><span class="avatars"><span style="background:${COLORS[i]};margin:0">${m[0]}</span></span><div style="flex:1"><b style="font-size:14px">${m[1]}</b><div class="muted" style="font-size:12px">${m[2]}</div></div><button class="btn sm sec" data-demo>Book</button></div>`).join("")}</div>
        <p class="muted" style="font-size:12px;margin-top:10px">Sample mentors for the demo.</p></div>
    </div>
    <div class="sec-head" style="margin-top:64px"><div><div class="k">${ic("book").replace("<svg", '<svg width="16" height="16"')}Courses</div><h2 style="font-size:clamp(28px,3.6vw,40px)">Short courses that <span class="hl">close the gap.</span></h2></div><p>Built around the learning gaps your simulations show. Every Saturday there is a live masterclass too.</p></div>
    <div class="grid">${COURSES.map(c => `<div class="ccard"><div class="top"><span class="ic">${ic(c[3])}</span><span class="pill w">${c[2]}</span></div><div><h4>${c[0]}</h4><p>${c[1]}</p></div><div class="between" style="border-top:1px solid var(--line);padding-top:12px"><span class="muted" style="font-size:13px">Free demo lecture</span><button class="btn sm sec" data-demo>Start</button></div></div>`).join("")}</div>
  </div></div>`;
  const drawPlan = () => {
    const c = cs.find(x => x.s === cur);
    const steps = routeSteps(c.rt);
    $("#plan").innerHTML = `<div class="between" style="flex-wrap:wrap;gap:10px"><div><h3>${esc(short(c.n))}</h3><p class="muted" style="font-size:14px">~${c.yr} years · starting pay ${lpa(c.sal)}</p></div><a class="btn ghost" href="#/career/${c.s}">Career details ${ic("arrow")}</a></div>
      <div class="timeline" style="margin-top:18px">
        <div class="tl pp"><b>Now · Prepado Assessment</b><small>Confirm this path suits how you think</small></div>
        <div class="tl pp"><b>This month · One-day case study</b><small>${c.sim ? esc(c.sim.t) : "Try the job for a day"}</small></div>
        ${steps.map(s => `<div class="tl"><b>${esc(s)}</b></div>`).join("")}
        <div class="tl pp"><b>During your degree · 3-week job simulation</b><small>Real tasks, then your PrepCV</small></div>
        <div class="tl pp"><b>Final year · Internships with your PrepCV</b><small>Matched to your skill scores</small></div>
      </div>`;
  };
  $("#pick").addEventListener("change", e => { cur = e.target.value; history.replaceState(null, "", "#/courses?c=" + cur); drawPlan(); });
  drawPlan();
}

/* ---------- PrepCV ---------- */
async function prepcvPage() {
  const cs = await careers();
  const prof = getProfile();
  const top = prof ? cs.find(c => c.s === prof.top[0].s) : cs.find(c => c.s === "marketing");
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>PrepCV</span></div><h1>Prove <span>what you can do.</span></h1><p class="lead">Your PrepCV shows what you have done, verified by Prepado. It goes to your placement team and to employers.</p></div>
    <div class="bento">
      <div class="tile s8" style="padding:0">
        <div style="padding:30px;border-bottom:1px solid var(--line);display:flex;gap:18px;align-items:center;flex-wrap:wrap">
          <div style="width:64px;height:64px;border-radius:20px;background:var(--wash);display:flex;align-items:center;justify-content:center"><img src="/assets/logo-mark.png" alt="" style="width:40px"></div>
          <div style="flex:1;min-width:200px"><div class="row" style="gap:8px"><b style="font-size:22px;letter-spacing:-.02em">${esc((getUser() || {}).name || "Your name")}</b><span class="ver" style="margin:0">${ic("shield", 2).replace("<svg", '<svg width="13" height="13"')}Verified by Prepado</span></div><p class="muted" style="font-size:14px">${esc((getUser() || {}).stage || "12th pass")} · Aiming for ${esc(short(top.n))}</p></div>
          <button class="btn pri sm" data-demo="PrepCV PDF is ready in the full app">Download PDF</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0" class="cvgrid">
          <div style="padding:26px 30px;border-right:1px solid var(--line)"><div class="kv" style="margin-top:0">What I studied</div><p style="font-size:14px">Class 12 · ${esc((getUser() || {}).stream || (prof && prof.stream && prof.stream !== "Not sure" ? prof.stream : "Commerce"))}</p>
            <div class="kv" style="margin-top:20px;color:var(--teal);font-weight:600">What I have done</div>
            ${["Real job simulation · Marketing, 3 weeks", "A product launch plan", "Live client call", "Case study · " + (top.sim ? top.sim.t : "one-day case"), "Verified skill scores"].map(x => `<div class="row" style="font-size:14px;margin-top:10px;align-items:flex-start"><span class="ok" style="width:18px;height:18px;flex:none;margin-top:2px">${ic("check", 3)}</span>${esc(x)}</div>`).join("")}</div>
          <div style="padding:26px 30px"><div class="kv" style="margin-top:0">Skill scores</div>
            ${[["Problem solving", 88], ["Communication", 92], ["Presenting", 74], ["Excel and data", 81], ["Teamwork", 95]].map(s => `<div class="cmp-row" style="margin-top:12px"><div class="between"><span>${s[0]}</span><b>${s[1]}</b></div><div class="bar dk"><b style="width:${s[1]}%"></b></div></div>`).join("")}</div>
        </div>
      </div>
      <div class="tile s4 deep"><div class="tag">${ic("chart")}Performance report</div><h3>Top performer</h3><p>Week-by-week scores from your simulation.</p><div class="chart" style="margin-top:20px;height:140px">${[38, 52, 46, 70, 64, 88].map(h => `<i style="height:${h}%;background:${h > 80 ? "#fff" : "rgba(255,255,255,.35)"}"></i>`).join("")}</div></div>
      <div class="tile s4"><div class="tag">${ic("target")}Prepado Assessment</div>${prof ? `<h3>${esc(short(top.n))} · ${prof.top[0].m}%</h3><p>Your top match is on your PrepCV.</p><a class="btn ghost" style="margin-top:12px" href="#/assessment">See report ${ic("arrow")}</a>` : `<h3>Add your assessment</h3><p>Take it once and it shows here.</p><a class="btn pri sm" style="margin-top:14px" href="#/assessment">Take it now</a>`}</div>
      <div class="tile s4"><div class="tag">${ic("users")}Shared with</div><h3>Your placement team and employers</h3><button class="btn sec sm" style="margin-top:14px" data-demo="Shared with your placement team (demo)">Share PrepCV</button></div>
      <div class="tile s4 mint"><div class="tag">${ic("brief")}Next</div><h3>Apply for internships</h3><a class="btn pri sm" style="margin-top:14px" href="#/internships">See matches</a></div>
    </div>
    <p class="muted" style="text-align:center;font-size:13px;margin-top:16px">Sample PrepCV for the demo.</p></div></div>`;
}

/* ---------- internships ---------- */
const JOBS = [
  ["Performance Marketing Intern", "Marketing", "D2C skincare brand", "Mumbai · Hybrid", "₹12,000/month", "3 months", 94],
  ["HR Operations Intern", "HR", "Logistics company", "Pune · On-site", "₹10,000/month", "2 months", 89],
  ["Social Media Intern", "Marketing", "Café chain", "Remote", "₹8,000/month", "3 months", 87],
  ["Supply Chain Analyst Intern", "Supply chain", "Electronics retailer", "Thane · On-site", "₹15,000/month", "6 months", 84],
  ["Finance and Accounts Intern", "Finance", "CA firm", "Mumbai · On-site", "₹9,000/month", "6 months", 82],
  ["UI/UX Design Intern", "Design", "Edtech startup", "Remote", "₹15,000/month", "3 months", 80],
  ["Data Analyst Intern", "Tech", "Fintech app", "Bengaluru · Hybrid", "₹20,000/month", "4 months", 78],
  ["Public Relations Intern", "Marketing", "PR agency", "Mumbai · Hybrid", "₹10,000/month", "3 months", 76],
  ["Talent Acquisition Intern", "HR", "IT services firm", "Remote", "₹12,000/month", "3 months", 74]
];
async function internshipsPage() {
  let f = "All";
  const applied = new Set(JSON.parse(localStorage.getItem("prepado.applied") || "[]"));
  app.innerHTML = `<div class="page"><div class="wrap">
    <div class="page-head"><div class="crumbs"><a href="#/">Home</a>·<span>Internships</span></div><h1>Meet <span>the right companies.</span></h1><p class="lead">Internships matched to your PrepCV and simulation scores. Apply in one tap.</p></div>
    <div class="toolbar"><div class="seg" id="ff">${["All", "Marketing", "HR", "Finance", "Supply chain", "Design", "Tech"].map(x => `<button class="${x === f ? "on" : ""}" data-v="${x}">${x}</button>`).join("")}</div></div>
    <div class="grid" id="grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))"></div>
    <p class="muted" style="text-align:center;font-size:13px;margin-top:20px">Sample listings for the demo.</p></div></div>`;
  const draw = () => {
    $("#grid").innerHTML = JOBS.filter(j => f === "All" || j[1] === f).map((j, i) => `<div class="ccard"><div class="top"><span class="ic">${ic({ Marketing: "mega", HR: "users", Finance: "calc", "Supply chain": "box", Design: "pen", Tech: "code" }[j[1]])}</span><span class="pill">${j[6]}% match</span></div>
      <div><h4>${j[0]}</h4><p>${j[2]} · ${j[3]}</p></div>
      <div class="meta"><div>Stipend<b>${j[4]}</b></div><div>Duration<b>${j[5]}</b></div></div>
      <button class="btn sm ${applied.has(j[0]) ? "sec" : "pri"}" data-apply="${esc(j[0])}">${applied.has(j[0]) ? "Applied ✓" : "Apply with PrepCV"}</button></div>`).join("");
    $$("[data-apply]").forEach(b => b.addEventListener("click", () => { applied.add(b.dataset.apply); localStorage.setItem("prepado.applied", JSON.stringify([...applied])); toast("Applied with your PrepCV (demo)"); draw(); }));
  };
  $$("#ff button").forEach(b => b.addEventListener("click", () => { f = b.dataset.v; $$("#ff button").forEach(x => x.classList.toggle("on", x === b)); draw(); }));
  draw();
}

function notFound() { app.innerHTML = `<div class="page"><div class="wrap" style="text-align:center;padding-top:60px"><img src="/assets/mascot.png" alt="" style="width:180px;margin:0 auto 20px"><h1 style="font-size:40px">This page wandered off.</h1><p class="lead" style="margin:12px auto 24px">Let’s get you back on the path.</p><a class="btn pri" href="#/">Go home</a></div></div>`; }

/* ---------- router ---------- */
const ROUTES = [
  [/^\/?$/, home], [/^\/assessment$/, assessment], [/^\/careers$/, careersPage], [/^\/career\/([\w-]+)$/, careerPage], [/^\/compare$/, comparePage],
  [/^\/colleges$/, collegesPage], [/^\/college\/([\w-]+)$/, collegePage], [/^\/simulations$/, simsPage], [/^\/sim3\/([\w-]+)$/, sim3Page],
  [/^\/courses$/, coursesPage], [/^\/prepcv$/, prepcvPage], [/^\/internships$/, internshipsPage]
];
async function route() {
  let h = location.hash.slice(1) || "/";
  h = h.replace(/#cases$/, "");
  const [path, qs] = h.split("?");
  const params = new URLSearchParams(qs || "");
  $("#sheet").classList.remove("open");
  $$("#mainnav a").forEach(a => a.classList.toggle("on", path.startsWith(a.getAttribute("href").slice(1)) || (path.startsWith("/career/") && a.getAttribute("href") === "#/careers") || (path.startsWith("/college/") && a.getAttribute("href") === "#/colleges")));
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) {
      try { await (m[1] ? fn(m[1], params) : fn(params)); } catch (e) { console.error(e); app.innerHTML = `<div class="page"><div class="wrap"><p class="muted">Something didn’t load. Refresh to try again.</p></div></div>`; }
      if (!location.hash.includes("#cases")) window.scrollTo(0, 0);
      $$("[data-demo]").forEach(b => b.addEventListener("click", () => toast(b.dataset.demo || "This opens in the full Prepado app")));
      return;
    }
  }
  notFound();
}
window.addEventListener("hashchange", route);
window.addEventListener("scroll", () => $("#nav").classList.toggle("scrolled", scrollY > 8), { passive: true });
$("#sheet").innerHTML = $("#mainnav").innerHTML + '<a href="#/prepcv">My PrepCV</a>';
$("#menuBtn").addEventListener("click", () => $("#sheet").classList.toggle("open"));

/* ---------- corner video: always playing, no buttons; tap = half screen with sound ---------- */
(function pip() {
  const box = $("#pip"), v = $("#pipv"), modal = $("#vmodal"), big = $("#bigv");
  let gone = false;
  try { gone = sessionStorage.getItem("prepado.pipClosed") === "1"; } catch (e) {}
  if (gone) { v.pause(); v.removeAttribute("autoplay"); box.style.display = "none"; }
  else setTimeout(() => box.classList.add("show"), 600);
  const keep = vid => { if (vid === v && gone) return; const p = vid.play(); if (p && p.catch) p.catch(() => {}); };
  $("#pipx").addEventListener("click", e => {
    e.stopPropagation(); gone = true; v.pause();
    try { sessionStorage.setItem("prepado.pipClosed", "1"); } catch (er) {}
    box.classList.remove("show"); setTimeout(() => { box.style.display = "none"; }, 600);
  });
  $("#pipx").addEventListener("keydown", e => e.stopPropagation());
  keep(v);
  ["touchstart", "scroll", "click"].forEach(ev => document.addEventListener(ev, () => { if (v.paused && !modal.classList.contains("open")) keep(v); }, { passive: true }));
  v.addEventListener("pause", () => { if (!modal.classList.contains("open")) setTimeout(() => keep(v), 300); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !modal.classList.contains("open")) keep(v); });
  const open = (src, wide) => {
    big.src = src; big.className = wide ? "wide" : ""; big.muted = false; big.currentTime = 0;
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); keep(big);
    const sv = $("#storyv"); if (sv) { sv.dataset.was = sv.paused ? "" : "1"; sv.pause(); }
  };
  const close = () => { big.pause(); big.removeAttribute("src"); big.load(); modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); keep(v); const sv = $("#storyv"); if (sv && sv.dataset.was) keep(sv); };
  box.addEventListener("click", () => open("/assets/prepado-corner.mp4"));
  box.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open("/assets/prepado-corner.mp4"); } });
  modal.addEventListener("click", e => { if (e.target !== big) close(); });
  big.addEventListener("click", e => { e.stopPropagation(); if (big.paused) keep(big); else big.pause(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) close(); });
})();

careers().then(route).catch(route);

// Turns data/sheet.json (the Google Sheet) and tools/authored.mjs into us-data.js.
import {loadPlaces, isCapital, writeJS} from './lib.mjs';
import * as A from './authored.mjs';
const {rows, states, byState, cities} = loadPlaces(), warn = [];
const S = v => String(v == null ? '' : v).trim(), sentence = t => S(t).match(/^.+?[.!?](?=\s+[A-Z"']|$)/)?.[0] || S(t);
const same = (tab, list) => list.forEach((r, i) => { if (r[0] !== cities[i].short || r[1] !== cities[i].state) throw new Error(`${tab} row ${i + 2}: ${r[0]}, ${r[1]} should be ${cities[i].short}, ${cities[i].state}`); });
const THE = new Set(['District of Columbia', 'U.S. Virgin Islands', 'Northern Mariana Islands']);
// A black flag followed by the state's letters: phones without state flags show a plain flag; flags20.js swaps in the picture.
const flag = code => '\u{1F3F4}' + [...('us' + code.toLowerCase())].map(c => String.fromCodePoint(0xE0000 + c.charCodeAt(0))).join('') + '\u{E007F}';

// ---- cities, places and facts ----
const places = {}, cityPron = {};
rows('City Locations').forEach(r => { const k = r[1] + '|' + r[0]; (places[k] = places[k] || []).push({name: S(r[3]), type: S(r[4]), desc: S(r[5]), short: S(r[5])}); if (S(r[10])) cityPron[k] = S(r[10]); });
const facts = rows('Fact Details'), detail = {};
same('Fact Details', facts);
const CITIES = cities.map((c, i) => {
  const st = byState[c.state], f = facts[i], own = A.FACT_AS[c.name], k = c.short + '|' + c.state;
  let text = S(f[2]), more = S(f[3]);
  if (own && own[0] === text){ text = own[1]; more = own[2] || more; }
  else if (!/[.!?]$/.test(text)) { warn.push(`${c.name}: short fact label "${text}", used the detail instead`); text = sentence(more); }
  detail[text] = more;
  if ((places[k] || []).length !== 3) warn.push(`${c.name}: ${(places[k] || []).length} places`);
  return {name: c.name, short: c.short, country: c.state, code: st.code, the: THE.has(c.state) ? 'the ' : '', flag: flag(st.code), pron: cityPron[k] || A.SAY[c.name] || '',
    countryPron: st.pron || A.SAY_STATE[c.state] || '', pop: st.pop, capital: isCapital(c, st), facts: [...new Set([text, ...st.facts])], places: places[k] || []};
});

// ---- treasures ----
const EMOJI = [[/bus$/, '🚌'], [/spacecraft|rocket$/, '🚀'], [/moon rock|space rock/, '🌑'], [/locomotive|train|rail car/, '🚂'], [/cable car/, '🚋'], [/fire engine/, '🚒'], [/submarine|boat|canoe/, '🚢'], [/aircraft|airplane/, '✈️'], [/motorcycle/, '🏍️'],
  [/race car/, '🏎️'], [/toy car|car$|vehicle|amphibious/, '🚗'], [/wagons|carriage/, '🐴'], [/balloon/, '🎈'], [/painting/, '🖼️'], [/fossil|skeleton/, '🦴'], [/statue|sculpture|monument|carving|stone pillars|figure/, '🗿'], [/costume|clothing|regalia/, '🧥'],
  [/pottery|basket|weaving/, '🏺'], [/instrument|music|microphone/, '🎵'], [/sport/, '🏆'], [/coin/, '🪙'], [/gem|mineral|jewel/, '💎'], [/treasure|shipwreck/, '💰'], [/document|manuscript|printing/, '📜'], [/flag/, '🚩'], [/clock/, '🕰️'], [/furniture|chandelier/, '🪑'],
  [/fort$/, '🏰'], [/church/, '⛪'], [/windmill/, '🌬️'], [/mountain/, '⛰️'], [/quarry|stone|rock/, '🪨'], [/building|house|cabin|landmark/, '🏛️'], [/tool|machine|loom|invention|telescope/, '⚙️'], [/toy|puzzle/, '🧩'], [/carousel/, '🎠'], [/bell/, '🔔'], [/lens/, '💡'], [/sign/, '🪧'],
  [/sword|weapon|cannon/, '⚔️'], [/tent/, '⛺'], [/glass/, '🍶'], [/eagle/, '🦅'], [/movie/, '🎬'], [/anatomy/, '🫀'], [/gas pump/, '⛽']];
const kind = t => /mountain/.test(t) ? 'N' : /fort$|church|building|house|cabin|landmark|windmill|monument|stone pillars|quarry|sign/.test(t) ? 'S' : 'A';
const person = /^(?:[A-Z][\w.']*\.? ){0,4}[A-Z][\w.]*(?:'s|s') /;
function thingName(raw){
  if (A.NAME_AS[raw]) return A.NAME_AS[raw];
  if (A.NO_THE.test(raw)) return raw.replace(/^An? /, m => m.toLowerCase());
  if (/^The /.test(raw)) return 'the ' + raw.slice(4);
  return raw[0] === '"' || person.test(raw) ? raw : 'the ' + (/^(Original|Slice|Piece|Pair|Skeleton|Printing|Scale|Treasure|Town clock|Dinosaur|Triceratops|Allosaurus|Mastodon|Saber|Two|Jail|Moon|Latte|Steam|Cannon|Coal|Buckskin)\b/.test(raw) ? raw[0].toLowerCase() + raw.slice(1) : raw);
}
function keptName(raw, c){
  if (A.KEPT_AS[raw]) return A.KEPT_AS[raw];
  let t = raw.replace(/\s*\([^)]*\)\s*/g, ' ').trim(); if (t.endsWith(', ' + c.short)) t = t.slice(0, -c.short.length - 2);
  if (/^The /.test(t)) return 'the ' + t.slice(4);
  return A.KEPT_NO_THE.test(t) || /National (Historical Park|Monument)$/.test(t) ? t : 'the ' + t;
}
const treasure = rows('Stolen Treasures'); same('Stolen Treasures', treasure);
const TREASURES = treasure.map((r, i) => {
  const c = cities[i], type = S(r[3]), low = type.toLowerCase(), name = thingName(S(r[2])), e = EMOJI.find(x => x[0].test(low)), diff = {Easy: 1, Medium: 2, Hard: 3}[S(r[7])];
  if (!diff) warn.push(`${c.name}: difficulty "${r[7]}"`);
  if (!S(r[2]) || !S(r[5])) warn.push(`${c.name}: treasure name or description is empty`);
  return {city: c.name, country: c.state, name, ...(A.PLURAL.test(name) ? {plural: true} : {}), type, emoji: e ? e[1] : '🏺', kind: kind(low), kept: keptName(S(r[4]), c), diff: diff || 2, desc: S(r[5]), fact: S(r[6])};
});

// ---- tours ----
const named = new Set(cities.map(c => c.name)), twin = {}; cities.forEach(c => { twin[c.short] = (twin[c.short] || 0) + 1; });
const caps = CITIES.filter(c => c.capital).map(c => c.name);
const LEVEL = {rookie: 72, detective: 56, chief: 40};
function poolOf(t){
  const p = t.pool; let list;
  if (Array.isArray(p)) { p.forEach(n => { if (!named.has(n)) throw new Error(`Tour ${t.id}: no city called ${n}`); }); list = new Set(p); }
  else if (p === 'all') list = named;
  else if (p === 'capitals') list = new Set(caps);
  else if (p === 'twins') list = new Set(cities.filter(c => twin[c.short] > 1).map(c => c.name));
  else if (p === 'detective') list = new Set([...A.TOURS[0].pool, ...caps, ...cities.filter(c => byState[c.state].largest === c.short).map(c => c.name)]);
  else list = new Set(cities.filter(c => byState[c.state].region === p.region || (p.states || []).includes(c.state)).map(c => c.name));
  const out = cities.filter(c => list.has(c.name)).map(c => c.name);
  if (out.length < 8) throw new Error(`Tour ${t.id} has only ${out.length} cities`);
  return out;
}
const TOURS = [], TOUR_INFO = {};
A.TOURS.forEach(t => {
  const list = poolOf(t), inTour = new Set(list);
  TOURS.push({id: t.id, group: t.group, name: t.name, icon: t.icon, blurb: t.blurb, cities: list, countries: states.filter(s => cities.some(c => c.state === s.name && inTour.has(c.name))).map(s => s.name), level: t.level, hours: LEVEL[t.level], warrants: 1});
  const info = {}; ['why', 'places', 'fun', 'story', 'players', 'when'].forEach(k => { if (t[k]) info[k] = t[k]; }); TOUR_INFO[t.id] = info;
});

// ---- government cards ----
const lead = Object.fromEntries(rows('Leaders').map(r => [r[0], r])), GOVT = {};
const MON = {Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12'};
const pronOf = t => { t = S(t).replace(/\(.*?\)/g, '').trim(); return /^check$/i.test(t) ? '' : t; };
rows('Government').forEach(g => {
  const n = g[0], l = lead[n] || [], st = byState[n]; if (!st) throw new Error('Government: unknown place ' + n);
  const m = S(l[1]).match(/^(.*?)\s*\((?:mayor-elect )?(.+?) (?:takes office|sworn in) (\w{3})\w* (\d+), (\d{4})\)$/), prons = S(l[2]).split(' / ').map(pronOf);
  if (/\(/.test(S(l[1])) && !m) warn.push(`${n}: could not read the leader "${l[1]}"`);
  GOVT[n] = {type: st.type === 'State' ? 'state' : n === 'District of Columbia' ? 'district' : /Puerto|Northern/.test(n) ? 'commonwealth' : 'territory', title: S(g[2]) || 'Governor',
    leader: [m ? m[1] : S(l[1]), prons[0] || ''], ...(m ? {next: [m[2], prons[1] || '', `${m[5]}-${MON[m[3]]}-${m[4].padStart(2, '0')}`]} : {}),
    leg: S(g[3]), chambers: S(g[8] || g[9]) || S(g[4]), building: S(g[5]), seats: S(g[6]), unique: S(g[7])};
});

const airports = cities.map(c => {
  const miles = c.airport.match(/about (\d+) miles/), extra = (c.airport.match(/\(([^)]*)\)/) || [])[1] || '';
  return {c: c.name, i: c.icao, a: c.iata, n: c.airport.replace(/\s*\([^)]*\)/g, ''), ...(miles ? {mi: +miles[1]} : {}), ...(/no airline|limited|ferry|no airport/.test(extra) ? {x: extra[0].toUpperCase() + extra.slice(1).replace(/;? ?about \d+ miles away/, '') + '.'} : {})};
});
// ---- bonus stops: places outside the cities. Rows that repeat a city location or sit inside a game city have a note, and are left out ----
const artOf = {}, STOPS = {};
Object.entries(A.STOP_ART).forEach(([art, names]) => names.forEach(n => { artOf[n] = art; }));
rows('State Destinations').forEach(r => {
  if (/^(same place|inside a game city)/i.test(S(r[8]))) return;
  if (!byState[r[0]]) throw new Error('State Destinations: unknown place ' + r[0]);
  const name = S(r[2]), near = S(r[4]);
  if (!artOf[name]) warn.push(`${name}: no drawing in STOP_ART, used the mountains`);
  (STOPS[r[0]] = STOPS[r[0]] || []).push({name, near: name.includes(near) ? '' : near, desc: S(r[5]), art: artOf[name] || 'mountains'});
});
const US = {
  cities: CITIES, treasures: TREASURES, factDetails: detail, tours: TOURS, tourInfo: TOUR_INFO, govt: GOVT, airports, stops: STOPS,
  coords: Object.fromEntries(cities.map(c => [c.name, [c.lat, c.lon > 0 ? c.lon - 360 : c.lon]])),
  states: Object.fromEntries(states.map(s => [s.name, {code: s.code, type: s.type, region: s.region, capital: s.capital, largest: s.largest, nick: s.nickname, bird: s.bird, flower: s.flower, joined: s.joined, zone: s.zone, industry: s.industry, landmarks: s.landmarks}])),
  flagFacts: states.map(s => [s.code, s.name, s.flagFact]),
  regions: [...rows('Regions').map(r => ({name: r[0], icon: r[1], badge: r[2], about: r[3]})), {name: 'Territories', icon: '🏝️', badge: 'Territories Explorer', about: 'Five faraway places that belong to the United States.'}],
  buddy: Object.fromEntries(rows('Buddy Facts').map(r => [r[0], S(r[1])]))
};
['country', 'nick', 'bird', 'flower', 'capital'].forEach(k => Object.entries(US.states).forEach(([n, s]) => { if (k !== 'country' && !s[k]) warn.push(`${n}: no ${k}`); }));
writeJS('us-data.js', 'US Gumshoes game data: cities, treasures, facts, tours, states, leaders and airports.', `window.US = ${JSON.stringify(US)};`);
console.log(`${CITIES.length} cities, ${states.length} states and territories, ${TREASURES.length} treasures, ${TOURS.length} tours, ${Object.values(STOPS).flat().length} bonus stops`);
TOURS.forEach(t => console.log(`  ${t.id}: ${t.cities.length} cities`));
if (warn.length) console.log('Worth a look:\n- ' + warn.join('\n- '));
if (process.argv.includes('--names')) TREASURES.forEach(t => console.log(`${t.emoji}${t.kind} ${t.name} | from ${t.kept}${t.plural ? ' | plural' : ''}`));

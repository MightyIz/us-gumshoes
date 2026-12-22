// Shared helpers for the build scripts.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import {fileURLToPath} from 'node:url';
export const TOOLS = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(TOOLS);
const NM = path.join(TOOLS, 'node_modules');
export const readJSON = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
export const readPkg = f => JSON.parse(fs.readFileSync(path.join(NM, f), 'utf8'));
// The ready-made browser bundles are loaded so the scripts work whichever files npm unpacks.
export function loadD3(){
  const box = vm.createContext({});
  for (const f of ['d3-array/dist/d3-array.min.js', 'd3-geo/dist/d3-geo.min.js', 'topojson-client/dist/topojson-client.min.js'])
    vm.runInContext(fs.readFileSync(path.join(NM, f), 'utf8'), box);
  return {d3: box.d3, topojson: box.topojson};
}
export function writeJS(name, about, body){
  fs.writeFileSync(path.join(ROOT, name), `/* ${about}\n   MADE BY tools/ - do not edit by hand. See tools/README.md. */\n${body}\n`);
  console.log(name, Math.round(fs.statSync(path.join(ROOT, name)).size / 1024) + ' KB');
}
// Cities from the sheet. Names used by more than one state get the state code added ("Portland, ME"),
// because the game finds a city by its name.
export function loadPlaces(){
  const sheet = readJSON('data/sheet.json'), rows = t => sheet[t].slice(1).filter(r => r[0] !== '');
  const states = rows('States').map(r => ({
    name: r[0], code: r[1], type: r[2], capital: r[3], largest: r[4], region: r[5] === 'Territory' ? 'Territories' : r[5],
    pop: parseInt(String(r[6]).replace(/,/g, ''), 10), industry: r[7], nickname: r[8], joined: r[9],
    facts: r.slice(10, 15).filter(Boolean), landmarks: r.slice(18, 21).filter(Boolean),
    flagFact: r[22], bird: r[23], flower: r[24], zone: r[25], pron: r[26] || ''
  }));
  const raw = rows('Cities'), count = {};
  raw.forEach(r => { count[r[1]] = (count[r[1]] || 0) + 1; });
  const byState = Object.fromEntries(states.map(s => [s.name, s]));
  const cities = raw.map(r => {
    if (!byState[r[0]]) throw new Error('Unknown state: ' + r[0]);
    return {name: count[r[1]] > 1 ? `${r[1]}, ${byState[r[0]].code}` : r[1], short: r[1], state: r[0], lat: +r[2], lon: +r[3],
      icao: r[4], iata: r[5], airport: r[6], miles: r[7]};
  });
  return {sheet, rows, states, byState, cities};
}
// "Washington, D.C." and "Washington" are the same capital; Saipan's government sits in Garapan's island.
export const isCapital = (city, state) => state.capital.replace(/,.*$/, '').split(' (')[0].toLowerCase() === city.short.toLowerCase();

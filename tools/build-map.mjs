// Draws the US map (us-map.js): 48 states in the middle, Alaska, Hawaii and the territories in boxes.
import {readJSON, readPkg, loadD3, loadPlaces, isCapital, writeJS} from './lib.mjs';
const {d3, topojson} = loadD3(), {states, byState, cities} = loadPlaces(), water = readJSON('data/water.json');
const W = 2000, H = 1040, FILL = ['#9fd3a8', '#f4a98a', '#f6d58e', '#a9c4f5', '#d9b8ef'];

const us = readPkg('us-atlas/states-10m.json'), world = readPkg('world-atlas/countries-50m.json');
const geoms = us.objects.states.geometries.map(g => ({...g, name: g.properties.name.replace('Commonwealth of the ', '').replace('United States Virgin Islands', 'U.S. Virgin Islands')})).filter(g => byState[g.name]);
if (geoms.length !== states.length) throw new Error('Map shapes missing: ' + states.filter(s => !geoms.some(g => g.name === s.name)).map(s => s.name));
const feat = Object.fromEntries(geoms.map(g => [g.name, topojson.feature(us, g)]));

// ---- boxes: [x0, y0, x1, y1]; no box means the main map ----
const BOX = {
  'Alaska': [30, 40, 500, 400], 'Hawaii': [30, 430, 430, 690],
  'Northern Mariana Islands': [30, 720, 190, 1010], 'Guam': [210, 720, 390, 1010], 'American Samoa': [410, 790, 700, 1010],
  'Puerto Rico': [1700, 735, 1980, 855], 'U.S. Virgin Islands': [1700, 868, 1980, 1030]
};
const main = states.filter(s => !BOX[s.name]).map(s => s.name);
const mainFC = {type: 'FeatureCollection', features: main.map(n => feat[n])};
const PROJ = {main: d3.geoAlbers().fitExtent([[560, 70], [1850, 880]], mainFC)};
const crop = (f, test) => ({...f, geometry: {type: 'MultiPolygon', coordinates: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).filter(p => test(...p[0][0]))}});
// Only the islands with people and cities, so they are big enough to see
const NARROW = {
  'Hawaii': (x, y) => x > -161 && y < 23,
  'Northern Mariana Islands': (x, y) => y < 15.4,
  'American Samoa': (x, y) => x < -170.3 && y < -14,
  'Puerto Rico': x => x > -67.5
};
for (const n in BOX){
  if (NARROW[n]) feat[n] = crop(feat[n], NARROW[n]);
  const [x0, y0, x1, y1] = BOX[n], p = n === 'Alaska' ? d3.geoConicEqualArea().rotate([154, 0]).center([0, 63]).parallels([55, 65]) : d3.geoMercator().rotate([-d3.geoCentroid(feat[n])[0], 0]);
  PROJ[n] = p.fitExtent([[x0 + 16, y0 + 34], [x1 - 16, y1 - 14]], feat[n]);
}
const projFor = n => PROJ[BOX[n] ? n : 'main'];
const path = (proj, digits = 1) => d3.geoPath(proj).digits(digits);

// ---- colors: neighbors never share one ----
const nb = topojson.neighbors(geoms), touch = {}, color = {};
geoms.forEach((g, i) => { touch[g.name] = nb[i].map(j => geoms[j].name).sort(); });
[...geoms].sort((a, b) => touch[b.name].length - touch[a.name].length).forEach(g => {
  const used = new Set(touch[g.name].map(n => color[n])), order = FILL.map((_, i) => FILL[(i + g.name.length) % FILL.length]);
  color[g.name] = order.find(c => !used.has(c));
});
const NEAR = {'Alaska': ['Washington'], 'Hawaii': ['California', 'Alaska'], 'Guam': ['Northern Mariana Islands'], 'Northern Mariana Islands': ['Guam'],
  'American Samoa': ['Hawaii'], 'Puerto Rico': ['U.S. Virgin Islands', 'Florida'], 'U.S. Virgin Islands': ['Puerto Rico']};

// ---- layers ----
const P = PROJ.main.clipExtent([[-5, -5], [W + 5, H + 5]]), lands = ['Canada', 'Mexico', 'Cuba', 'Bahamas', 'Greenland'].map(n => world.objects.countries.geometries.find(g => g.properties.name === n)).filter(Boolean).map(g => topojson.feature(world, g));
const lines = (list, close) => list.map(l => { const d = path(P)({type: 'LineString', coordinates: l}); return d ? d + (close ? 'Z' : '') : ''; }).join('');
const id = n => n.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const slug = n => `<path class="country" id="c-${id(n)}" data-name="${n}" fill="${color[n]}" d="${path(projFor(n))(feat[n])}"></path>`;
const mesh = path(P)(topojson.mesh(us, {type: 'GeometryCollection', geometries: geoms.filter(g => !BOX[g.name])}, (a, b) => a !== b));
const lake = lines(water.lakes.filter(l => l.length > 3), true);

// ---- where the cities are ----
const AP = {};
cities.forEach(c => { const [x, y] = projFor(c.state)([c.lon, c.lat]); AP[c.name] = {x: +x.toFixed(1), y: +y.toFixed(1)}; });
const pts = cities.map(c => ({c, ...AP[c.name]}));

// ---- labels: each one shows up at the first zoom where it has room (sizes are for a 360 px wide phone) ----
const LV = [1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160], layer = Object.fromEntries(LV.map(z => [z, []]));
const T = (cls, x, y, txt, more = 'dy=".35em"') => `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${more}>${txt}</text>`;
const placed = [], PX = z => .18 * z;
// a label's box in screen pixels, measured from its map point
const mid = (t, w = 7.6) => [-t.length * w / 2, -8, t.length * w / 2, 8];
const right = t => [-6, -7, 12 + t.length * 5.9, 7], left = t => [-12 - t.length * 5.9, -7, 6, 7];
const free = (x, y, r, z) => placed.every(q => { const k = PX(z), dx = (q.x - x) * k, dy = (q.y - y) * k; return dx + q.r[0] > r[2] || dx + q.r[2] < r[0] || dy + q.r[1] > r[3] || dy + q.r[3] < r[1]; });
function put(list){ // list: {x, y, min, tries: [[box, html], ...]}
  let todo = list;
  for (const z of LV) todo = todo.filter(o => {
    if (z < o.min) return true;
    const hit = o.tries.find(t => free(o.x, o.y, t[0], z)) || (z === 160 ? o.tries[0] : null);
    if (!hit) return true;
    placed.push({x: o.x, y: o.y, r: hit[0]}); layer[z].push(hit[1]); return false;
  });
}
function spot(n){ // the roomiest point of a state, away from its cities
  const f = feat[n], pr = projFor(n), polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = polys.map(p => p[0].map(q => pr(q)).filter(Boolean)), big = rings.sort((a, b) => Math.abs(d3area(b)) - Math.abs(d3area(a)))[0];
  const xs = big.map(p => p[0]), ys = big.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const mine = pts.filter(p => p.c.state === n), inside = (x, y) => { let r = false; for (let i = 0, j = big.length - 1; i < big.length; j = i++) if ((big[i][1] > y) !== (big[j][1] > y) && x < (big[j][0] - big[i][0]) * (y - big[i][1]) / (big[j][1] - big[i][1]) + big[i][0]) r = !r; return r; };
  let best = [(x0 + x1) / 2, (y0 + y1) / 2], bs = -1, N = 24;
  for (let i = 1; i < N; i++) for (let j = 1; j < N; j++){
    const x = x0 + (x1 - x0) * i / N, y = y0 + (y1 - y0) * j / N; if (!inside(x, y)) continue;
    const edge = Math.min(...big.map((p, i) => seg(p, big[(i + 1) % big.length], x, y))), town = Math.min(1e9, ...mine.map(p => Math.hypot((p.x - x) / 2.5, p.y - y)));
    const s = Math.min(edge, town * .8); if (s > bs){ bs = s; best = [x, y]; }
  }
  return {x: best[0], y: best[1], w: x1 - x0};
}
function seg(a, b, x, y){ // distance to a border line, with sideways room counted less because names are wide
  const ax = (a[0] - x) / 2.2, ay = a[1] - y, bx = (b[0] - x) / 2.2, by = b[1] - y, dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(ax + k * dx, ay + k * dy);
}
function d3area(r){ let a = 0; for (let i = 0; i < r.length; i++){ const j = (i + 1) % r.length; a += r[i][0] * r[j][1] - r[j][0] * r[i][1]; } return a / 2; }
put(states.map(s => {
  const b = BOX[s.name], dcName = s.name === 'District of Columbia', p = b ? {x: (b[0] + b[2]) / 2, y: b[1] + 18, w: b[2] - b[0]} : spot(s.name), t = dcName ? 'Washington, DC' : s.name;
  return {x: p.x, y: p.y, min: dcName ? 24 : Math.max(1.5, t.length * 38 / p.w), tries: [[mid(t), T('n', p.x, p.y, t)]]};
}));
const at = (cls, min, lon, lat, t) => { const [x, y] = P([lon, lat]); return {x, y, min, tries: [[mid(t, 6.5), T(cls, x, y, t)]]}; };
put([[1, -72.5, 32.6, 'Atlantic Ocean'], [1.5, -91, 26.9, 'Gulf of Mexico']].map(a => at('w o', ...a)));
put([{x: 545, y: 740, min: 1, tries: [[mid('Pacific Ocean'), T('w o', 545, 740, 'Pacific Ocean')]]}]);
put([[1, -98, 51.6, 'Canada'], [1, -103, 26.3, 'Mexico']].map(a => at('n', ...a)));
const town = min => p => {
  const cap = isCapital(p.c, byState[p.c.state]), k = cap ? 'cap' : 'city', t = p.c.short;
  const side = l => T('cg ' + k, p.x, p.y, cap ? '★' : '●') + T(`cy ${k} ${l ? 'pl' : 'pr'}`, p.x, p.y, t, `dx="${l ? '-' : ''}.75em" dy=".35em"`);
  return {x: p.x, y: p.y, min, tries: [[right(t), side(false)], [left(t), side(true)]]};
};
put(pts.filter(p => isCapital(p.c, byState[p.c.state])).map(town(3)));
put([[2, -88, 47.7, 'Lake Superior'], [4, -87, 43.6, 'Lake Michigan'], [4, -82.3, 44.9, 'Lake Huron'], [4, -81.2, 42.2, 'Lake Erie'], [4, -77.8, 43.6, 'Lake Ontario'], [6, -112.5, 41.2, 'Great Salt Lake']].map(a => at('w s', ...a)));
put(pts.filter(p => !isCapital(p.c, byState[p.c.state])).map(town(4)));
put([[6, -90.9, 34.2, 'Mississippi River'], [6, -100.4, 45.3, 'Missouri River'], [6, -86.4, 38, 'Ohio River'], [6, -119.6, 45.9, 'Columbia River'], [6, -109.9, 38, 'Colorado River'], [6, -103.2, 29.2, 'Rio Grande']].map(a => at('r', ...a)));

const box = n => { const [a, b, c, d] = BOX[n]; return `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" rx="14" fill="#2d5c8a" stroke="#cfe6ff" stroke-width="2.5" stroke-dasharray="9 6"/>`; };
const dc = AP['Washington'];
const svg = `<svg id="gm-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
<defs><radialGradient id="gg-ocean" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#2d5c8a"/><stop offset="1" stop-color="#1c3a5c"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#gg-ocean)"/>
<path class="gm-land" fill="#8b93a5" d="${lands.map(f => path(P)(f) || '').join('')}"/>
<g class="gm-boxes">${Object.keys(BOX).map(box).join('')}</g>
<g id="countries" stroke="none">
${states.filter(s => s.name !== 'District of Columbia').map(s => slug(s.name)).join('\n')}
</g>
<path id="borders" fill="none" stroke="#2a2944" stroke-width="1.2" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="${mesh}"/>
<path class="gm-lakes" fill="#2d5c8a" stroke="none" d="${lake}"/>
<path class="gm-rivers" fill="none" stroke="#5a9bd4" stroke-width="1" stroke-linecap="round" vector-effect="non-scaling-stroke" d="${lines(water.rivers.filter(l => l.every(q => q[1] < 50)), false)}"/>
<g id="small-countries" fill="${color['District of Columbia'] || FILL[2]}" stroke="#2a2944" stroke-width="1.5"><path class="country" id="c-district-of-columbia" data-name="District of Columbia" vector-effect="non-scaling-stroke" d="${path(P, 2)(feat['District of Columbia'])}"></path></g>
<g class="gm-labels">
${LV.map(z => `<g class="gm-lv" data-z="${z}">${layer[z].join('')}</g>`).join('\n')}
</g>
<g class="gm-dots"><circle class="small-country" id="dot-district-of-columbia" data-name="District of Columbia" cx="${dc.x}" cy="${dc.y}" r="5"></circle></g>
</svg>`;

// Airport screen: names go left of the pin near the right edge of the map
cities.forEach(c => { const p = AP[c.name], end = p.x > 1500 || (p.x > 330 && p.x < 520); Object.assign(p, {dx: end ? -30 : 30, dy: 18, a: end ? 'end' : 'start'}); });
writeJS('us-map.js', 'US Gumshoes map: state shapes, labels, city positions and which states touch.',
  `window.US_MAP = ${JSON.stringify({svg, airport: AP, touch, near: NEAR})};\ndocument.getElementById('gm-tpl').innerHTML = US_MAP.svg;`);

/* ============================================================
 * @file     coords20.js
 * @added    v1.211  (comments added 2026-12-21, no code changes)
 * @purpose  City coordinates (from the US Gumshoes - State Glossary sheet, Cities tab) and geography helpers: great-circle distance in miles, flat-map compass bearing, 8-point compass words.
 * @depends  nothing
 * @hooks    none
 * @exposes  window.GG_GEO = {coords, dist(a,b) miles, bearing(a,b), point(bearing, words)}
 * @gotcha   a and b can be city names (keys of the coords table) or [lat, lon] pairs.
 * @gotcha   bearing() is computed for a FLAT world map (north up, east right) so it matches what kids see on the map - not a true great-circle bearing.
 * @gotcha   Used by learn20.js (compass clues) and packets20.js (compass worksheet).
 * ============================================================ */
/* v1.211: city coordinates (from Country Glossary v1.007 > City Coordinates tab) + geography helpers */
(function(){
  var C = US.coords; // from the Cities tab, see us-data.js. Guam and the Northern Marianas use longitudes below -180 so they count as west.
  /* constants: Earth radius (miles) and degrees->radians */
  var R = 3959, D2R = Math.PI / 180;
  /* ll: accept a city name or a [lat, lon] pair */
  function ll(c){ return typeof c === "string" ? C[c] : c; }
  // distance in miles (great circle)
  function dist(a, b){ a = ll(a); b = ll(b); if (!a || !b) return null;
    var dLat = (b[0] - a[0]) * D2R, dLon = (b[1] - a[1]) * D2R, la = a[0] * D2R, lb = b[0] * D2R;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(la) * Math.cos(lb) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h))); }
  // compass direction as seen on a flat world map (north is up, east is right), so it matches the map the kids use
  function bearing(a, b){ a = ll(a); b = ll(b); if (!a || !b) return null;
    var k = Math.cos((a[0] + b[0]) / 2 * D2R); // a step east is shorter the farther you are from the equator
    return (Math.atan2((b[1] - a[1]) * k, b[0] - a[0]) / D2R + 360) % 360; }
  var P8 = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"], W8 = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
  /* point: bearing -> one of 8 compass points (N..NW, or full words if words=true) */
  function point(brg, words){ var i = Math.round(brg / 45) % 8; return (words ? W8 : P8)[i]; }
  window.GG_GEO = { coords: C, dist: dist, bearing: bearing, point: point,
    names: function(){ return Object.keys(C); },
    // "heading southeast" style text from one city to another
    heading: function(a, b){ var g = bearing(a, b); return g == null ? "" : "heading " + point(g, true); } };
})();

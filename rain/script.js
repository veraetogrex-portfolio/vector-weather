// VECTOR Weather — zero dependencies.
// <section class="vw" data-assets="assets/"></section> becomes a light desktop weather app for San Francisco on Wed, Dec 9 (Pacific time).
// Today: current conditions over a photo of the bay, the hours of the day, a mini radar and wind, humidity, rain and sun.
// Picking an hour turns the main card into that hour's forecast and moves the rain band on the mini map to where it will be.
// Radar: the same band on a large map of the bay; the hour on its timeline is the hour picked on Today.
// Week: seven days with their temperature ranges, the rain chance of the picked day by hour, its summary and UV index.
// Cities: four saved cities at the peak rain hour of the picked day; View today's forecast goes back to Today at Now.
// One data set: every temperature, chance and position of the band on the screens is taken from the lists below.
;(() => {
  'use strict';

  const svg = (d, o = {}) => `<svg width="${o.s || 18}" height="${o.s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${o.w || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const P = {
    today: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6.4-6.4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    week: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2"/>',
    cities: '<path d="M3 21h18M5 21V9l5-3v15M10 21V4l9 4v13M13 10h3M13 13h3M13 16h3M7 12h1M7 15h1"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    drop: '<path d="M12 3.5s-6 6.6-6 10.6a6 6 0 0 0 12 0c0-4-6-10.6-6-10.6z"/>',
    wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7"/>',
    hum: '<path d="M12 3.5s-6 6.6-6 10.6a6 6 0 0 0 12 0c0-4-6-10.6-6-10.6z"/><path d="M9.5 15.5a2.5 2.5 0 0 0 2.5 2"/>',
    sunset: '<path d="M4 18h16M7 14a5 5 0 0 1 10 0M12 3v4M4.9 8.9l1.4 1.4M19.1 8.9l-1.4 1.4M9 21h6"/>',
    alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    therm: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    play: '<path d="M8 5.5v13l10-6.5z"/>',
    uv: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  };
  // weather pictograms in colour: the sun warm yellow, clouds grey-blue, rain drops in the accent
  const SUN = (cx, cy, r) => `<g class="vw-sunp"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#F4B63F"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return `<path d="M${(cx + c * (r + 4)).toFixed(1)} ${(cy + s * (r + 4)).toFixed(1)}L${(cx + c * (r + 8.5)).toFixed(1)} ${(cy + s * (r + 8.5)).toFixed(1)}" stroke="#F4B63F" stroke-width="3" stroke-linecap="round"/>`; }).join('')}</g>`;
  const CLOUD = (fill, dx = 0, dy = 0) => `<path transform="translate(${dx} ${dy})" d="M14 38h22a8 8 0 0 0 .8-15.96A11 11 0 0 0 15.5 20.5 8.75 8.75 0 0 0 14 38z" fill="${fill}"/>`;
  const ICONS = {
    sun: () => SUN(24, 24, 9),
    partly: () => `${SUN(18, 17, 7.5)}${CLOUD('#D3DEE7', 2, 3)}`,
    cloud: () => `${CLOUD('#B7C6D2', -4, -4)}${CLOUD('#D7E1E9', 2, 2)}`,
    rain: () => `${CLOUD('#9DB0C0', 0, -5)}${[[16, 38], [24, 40], [32, 38]].map(([x, y]) => `<path d="M${x} ${y}l-2.6 6" stroke="#2868A9" stroke-width="3.2" stroke-linecap="round"/>`).join('')}`,
    moon: () => `<path d="M30 9a14 14 0 1 0 9 22.5A11.5 11.5 0 0 1 30 9z" fill="#B9C7D3"/>`,
  };
  const pict = (k, s = 40) => `<svg class="vw-pict" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">${ICONS[k]()}</svg>`;
  const NAV = [['today', 'Today'], ['radar', 'Radar'], ['week', 'Week'], ['cities', 'Cities']];

  // San Francisco, Wed, Dec 9, hour by hour (Pacific time): °C, chance of rain %, wind km/h, humidity %, rain mm/h
  const NOW = 14;
  const SF = {
    temp: [11, 11, 10, 10, 10, 10, 10, 11, 12, 13, 14, 15, 15, 16, 16, 16, 15, 14, 13, 13, 12, 12, 11, 11],
    rain: [5, 5, 5, 5, 5, 5, 5, 5, 10, 10, 10, 5, 5, 10, 10, 15, 40, 80, 65, 45, 30, 20, 15, 10],
    wind: [10, 9, 9, 8, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 24, 28, 26, 22, 19, 16, 14, 12],
    hum: [84, 85, 86, 86, 87, 87, 86, 84, 80, 76, 72, 70, 68, 67, 68, 70, 78, 88, 90, 86, 84, 83, 83, 84],
    mm: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .4, 4.6, 2.1, .7, .2, 0, 0, 0],
  };
  // the week: the other days of San Francisco are drawn from their low, high, peak rain hour and chance, UV and total rain
  const DAYS = [
    { d: 'Wed', date: 'Dec 9', lo: 10, hi: 16, ph: 17, p: 80, uv: 2, sf: SF, note: 'Rain in the afternoon' },
    { d: 'Thu', date: 'Dec 10', lo: 9, hi: 15, ph: 11, p: 40, uv: 2, mm: 1.8, note: 'Morning showers' },
    { d: 'Fri', date: 'Dec 11', lo: 8, hi: 14, ph: 7, p: 10, uv: 3, mm: 0, note: 'Partly cloudy' },
    { d: 'Sat', date: 'Dec 12', lo: 8, hi: 15, ph: 4, p: 5, uv: 3, mm: 0, note: 'Sunny' },
    { d: 'Sun', date: 'Dec 13', lo: 9, hi: 17, ph: 13, p: 5, uv: 3, mm: 0, note: 'Sunny and mild' },
    { d: 'Mon', date: 'Dec 14', lo: 10, hi: 16, ph: 20, p: 20, uv: 2, mm: .4, note: 'Clouds in the evening' },
    { d: 'Tue', date: 'Dec 15', lo: 9, hi: 14, ph: 9, p: 60, uv: 1, mm: 3.6, note: 'Rain from the morning' },
  ];
  const hourly = (day) => {
    if (day.sf) return day.sf;
    const temp = [], rain = [];
    for (let h = 0; h < 24; h++) {
      const warm = Math.max(0, Math.cos((h - 14) / 12 * Math.PI)) ** 1.4;   // the warmest hour is 14:00
      temp.push(Math.round(day.lo + (day.hi - day.lo) * warm));
      rain.push(h === day.ph ? day.p : Math.max(0, Math.min(day.p - 5, Math.round(day.p * Math.exp(-(((h - day.ph) / 2.4) ** 2)) / 5) * 5)));
    }
    return { temp, rain };
  };
  const SFDAY = DAYS[0];
  const peakOf = (day) => { const r = hourly(day).rain; return r.indexOf(Math.max(...r)); };
  const rainMM = (day) => (day.sf ? +day.sf.mm.reduce((a, b) => a + b, 0).toFixed(1) : day.mm);

  // saved cities: their hour is San Francisco's with an offset in °C and a share of its chance of rain
  const CITIES = [
    { id: 'sf', name: 'San Francisco', note: 'Current location', pic: 'sf.jpg', lon: -122.419, lat: 37.775, dt: 0, k: 1, add: 0 },
    { id: 'oak', name: 'Oakland', note: 'East Bay', pic: 'oakland.jpg', lon: -122.271, lat: 37.804, dt: 2, k: .25, add: 0 },
    { id: 'brk', name: 'Berkeley', note: 'East Bay', pic: 'berkeley.jpg', lon: -122.273, lat: 37.872, dt: 1, k: .375, add: 0 },
    { id: 'dc', name: 'Daly City', note: 'Peninsula', pic: 'dalycity.jpg', lon: -122.470, lat: 37.688, dt: -1, k: 1, add: 5 },
  ];
  const at = (c, day, h) => { const x = hourly(day); return { t: x.temp[h] + c.dt, p: Math.min(95, Math.round(x.rain[h] * c.k + c.add)) }; };

  const cond = (h, p) => (p >= 50 ? 'Rain' : p >= 20 ? 'Cloudy' : h >= 17 || h < 7 ? 'Clear' : 'Partly cloudy');
  const icon = (h, p) => ({ Rain: 'rain', Cloudy: 'cloud', Clear: 'moon', 'Partly cloudy': 'partly' })[cond(h, p)];
  const dayIcon = (day) => (day.p >= 50 ? 'rain' : day.p >= 20 ? 'cloud' : day.p <= 5 ? 'sun' : 'partly');
  const hh = (h) => `${String(h).padStart(2, '0')}:00`;
  const intensity = (mm) => (mm >= 4 ? 'Heavy' : mm >= 1 ? 'Moderate' : mm > 0 ? 'Light' : 'None');
  let F = false;   // °F on
  const deg = (c) => `${F ? Math.round(c * 9 / 5 + 32) : c}°`;
  const kmh = (v) => (F ? `${Math.round(v * .621)} mph` : `${v} km/h`);

  // ---------- the bay: a light map in its own units (1360 × 1000 for -122.72…-122.12, 37.60…37.95) ----------
  const LON0 = -122.72, LON1 = -122.12, LAT0 = 37.60, LAT1 = 37.95, MW = 1360, MH = 1000;
  const pj = (lon, lat) => [(lon - LON0) / (LON1 - LON0) * MW, (LAT1 - lat) / (LAT1 - LAT0) * MH];
  // a smooth closed or open line through points (Catmull-Rom as cubic Béziers)
  const curve = (p, close) => {
    const n = p.length, g = (i) => p[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
      d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d + (close ? 'Z' : '');
  };
  const geo = (pts, close = true, smooth = true) => { const p = pts.map(([lo, la]) => pj(lo, la)); return smooth ? curve(p, close) : p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + (close ? 'Z' : ''); };
  const EDGE = (pts) => pts.map(([lo, la]) => pj(lo, la));
  // land: the San Francisco peninsula, the East Bay and Marin, closed along the frame; islands of the bay
  const PENINSULA = [[-122.497, 37.60], [-122.505, 37.63], [-122.497, 37.66], [-122.502, 37.69], [-122.507, 37.72], [-122.511, 37.75], [-122.512, 37.77], [-122.511, 37.779], [-122.505, 37.786], [-122.492, 37.789], [-122.483, 37.792], [-122.478, 37.808], [-122.466, 37.805], [-122.447, 37.806], [-122.432, 37.807], [-122.418, 37.810], [-122.405, 37.808], [-122.397, 37.801], [-122.390, 37.792], [-122.386, 37.782], [-122.387, 37.770], [-122.383, 37.757], [-122.374, 37.745], [-122.357, 37.733], [-122.369, 37.722], [-122.382, 37.712], [-122.388, 37.700], [-122.392, 37.688], [-122.384, 37.672], [-122.378, 37.655], [-122.370, 37.640], [-122.357, 37.627], [-122.366, 37.612], [-122.37, 37.60]];
  const EASTBAY = [[-122.16, 37.60], [-122.175, 37.64], [-122.198, 37.685], [-122.218, 37.703], [-122.248, 37.718], [-122.275, 37.745], [-122.302, 37.763], [-122.330, 37.775], [-122.336, 37.785], [-122.322, 37.795], [-122.330, 37.806], [-122.331, 37.816], [-122.315, 37.826], [-122.300, 37.836], [-122.305, 37.851], [-122.318, 37.866], [-122.310, 37.882], [-122.318, 37.896], [-122.336, 37.906], [-122.362, 37.909], [-122.387, 37.905], [-122.402, 37.920], [-122.420, 37.935], [-122.432, 37.95]];
  const MARIN = [[-122.474, 37.95], [-122.462, 37.925], [-122.452, 37.895], [-122.436, 37.877], [-122.452, 37.869], [-122.470, 37.874], [-122.484, 37.868], [-122.479, 37.856], [-122.474, 37.842], [-122.478, 37.829], [-122.492, 37.825], [-122.512, 37.823], [-122.530, 37.816], [-122.552, 37.830], [-122.580, 37.858], [-122.603, 37.873], [-122.642, 37.889], [-122.680, 37.898], [-122.72, 37.903]];
  const land = (() => {
    const pen = [...EDGE(PENINSULA)], eb = [...EDGE(EASTBAY)], mr = [...EDGE(MARIN)];
    const frame = (p, extra) => curve(p, false) + extra.map(([x, y]) => `L${x} ${y}`).join('') + 'Z';
    return [
      frame(pen, [[pj(-122.37, 37.60)[0], MH + 40], [pj(-122.497, 37.60)[0], MH + 40]]),
      frame(eb, [[MW + 40, -40], [MW + 40, MH + 40], [pj(-122.16, 37.60)[0], MH + 40]]),
      frame(mr, [[-40, mr[mr.length - 1][1]], [-40, -40], [mr[0][0], -40]]),
      geo([[-122.446, 37.864], [-122.432, 37.873], [-122.418, 37.866], [-122.420, 37.852], [-122.437, 37.851]]),
      geo([[-122.374, 37.831], [-122.364, 37.831], [-122.358, 37.820], [-122.364, 37.810], [-122.373, 37.812]]),
      geo([[-122.426, 37.828], [-122.421, 37.829], [-122.420, 37.825], [-122.425, 37.824]]),
    ].join('');
  })();
  const PARKS = [geo([[-122.511, 37.766], [-122.454, 37.766], [-122.454, 37.772], [-122.511, 37.772]], true, false), geo([[-122.483, 37.792], [-122.447, 37.792], [-122.447, 37.802], [-122.476, 37.806]], true, false), geo([[-122.240, 37.825], [-122.205, 37.79], [-122.17, 37.80], [-122.19, 37.85], [-122.23, 37.87]])].join('');
  const ROADS = [
    [[-122.478, 37.808], [-122.478, 37.832]],
    [[-122.478, 37.808], [-122.447, 37.800], [-122.425, 37.792], [-122.421, 37.773], [-122.405, 37.752], [-122.396, 37.722], [-122.400, 37.700], [-122.399, 37.662], [-122.386, 37.625], [-122.378, 37.60]],
    [[-122.400, 37.776], [-122.421, 37.735], [-122.452, 37.712], [-122.470, 37.690], [-122.476, 37.660], [-122.459, 37.622], [-122.443, 37.60]],
    [[-122.392, 37.787], [-122.372, 37.815], [-122.322, 37.823], [-122.300, 37.832], [-122.299, 37.852], [-122.301, 37.873], [-122.311, 37.900], [-122.329, 37.922], [-122.340, 37.95]],
    [[-122.300, 37.826], [-122.278, 37.800], [-122.248, 37.774], [-122.218, 37.740], [-122.180, 37.690], [-122.150, 37.640], [-122.132, 37.60]],
    [[-122.300, 37.832], [-122.252, 37.815], [-122.201, 37.792], [-122.160, 37.760], [-122.12, 37.733]],
    [[-122.475, 37.800], [-122.475, 37.760], [-122.474, 37.722], [-122.488, 37.682], [-122.490, 37.622], [-122.494, 37.60]],
    [[-122.478, 37.832], [-122.492, 37.862], [-122.509, 37.882], [-122.518, 37.912], [-122.522, 37.95]],
  ].map(r => geo(r, false)).join('');
  const STREETS = [[[-122.505, 37.760], [-122.40, 37.760]], [[-122.505, 37.745], [-122.39, 37.745]], [[-122.505, 37.730], [-122.40, 37.730]], [[-122.46, 37.790], [-122.395, 37.790]], [[-122.44, 37.805], [-122.44, 37.70]], [[-122.46, 37.780], [-122.46, 37.70]], [[-122.49, 37.78], [-122.49, 37.70]], [[-122.29, 37.85], [-122.20, 37.80]], [[-122.27, 37.86], [-122.25, 37.78]], [[-122.29, 37.80], [-122.18, 37.75]], [[-122.29, 37.88], [-122.24, 37.88]]].map(r => geo(r, false, false)).join('');
  const PLACES = [['San Francisco', -122.445, 37.757, 'city'], ['Daly City', -122.468, 37.682, 'town'], ['Oakland', -122.248, 37.808, 'city'], ['Berkeley', -122.262, 37.874, 'town'], ['Alameda', -122.26, 37.762, 'town'], ['Sausalito', -122.505, 37.862, 'town'], ['Richmond', -122.355, 37.932, 'town'], ['South San Francisco', -122.43, 37.652, 'town'], ['Pacific Ocean', -122.64, 37.735, 'sea'], ['San Francisco Bay', -122.300, 37.700, 'sea'], ['Golden Gate', -122.505, 37.812, 'sea']];
  // the rain band: three nested shapes along one tilted front, drawn where it stands at 17:00; its offset east for each hour
  const BX = 690, TILT = -.4;
  const BANDX = { 14: -420, 15: -290, 16: -140, 17: 0, 18: 90, 19: 185, 20: 280, 21: 370, 22: 460, 23: 550 };
  const bandShape = (l, r, amp, y0, y1, seed) => {
    const edge = (o) => { const p = []; for (let y = y0; y <= y1; y += 40) p.push([BX + TILT * (y - 500) + o + amp * (Math.sin((y - 500) / 97 + seed) * .6 + Math.sin((y - 500) / 41 + seed * 2) * .4), y]); return p; };
    return curve([...edge(r), ...edge(l).reverse()], true);
  };
  const BAND = `<path class="vw-b1" d="${bandShape(-215, 170, 22, -80, 1080, 0)}"/><path class="vw-b2" d="${bandShape(-115, 80, 16, -20, 1040, 1.3)}"/><path class="vw-b3" d="${bandShape(-70, 60, 10, 140, 560, 2.1)}"/><path class="vw-b3" d="${bandShape(-60, 55, 10, 600, 960, .7)}"/>`;
  const bandX = (h) => BANDX[h] ?? (h < 14 ? -420 : 550);

  // one map: k screen px per map unit, centred on (cx, cy); labels, roads and pins keep their screen size at any k
  const map = (key, w, h, cx, cy, k, o = {}) => {
    const vw = w / k, vh = h / k, x0 = cx - vw / 2, y0 = cy - vh / 2, u = 1 / k;
    const xy = (lon, lat) => { const [x, y] = pj(lon, lat); return [(x - x0) * k, (y - y0) * k]; };
    const labels = PLACES.filter(([n]) => !(o.skip || []).includes(n)).map(([n, lo, la, t]) => { const [x, y] = pj(lo, la); return `<text class="vw-ml vw-ml-${t}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${((t === 'city' ? 13 : t === 'sea' ? 11.5 : 11) * u).toFixed(2)}" stroke-width="${(4 * u).toFixed(2)}">${n}</text>`; }).join('');
    const pins = (o.pins || []).map(p => { const [x, y] = xy(p.lon, p.lat); return `<div class="vw-pin${p.cls ? ' ' + p.cls : ''}${(p.side ? p.side === 'l' : x > w - 130) ? ' is-left' : ''}" data-pin="${p.id}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"><i></i>${p.html || ''}</div>`; }).join('');
    return `<div class="vw-map" data-map="${key}" style="width:${w}px;height:${h}px">
      <svg viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" width="${w}" height="${h}" aria-hidden="true">
        <defs><pattern id="vw-st-${key}" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(9)"><path d="M0 0H30M0 0V30" stroke="#F8FAFB" stroke-width="${(1 * u).toFixed(2)}"/></pattern><clipPath id="vw-cl-${key}"><path d="${land}"/></clipPath></defs>
        <rect class="vw-water" x="${x0 - 50}" y="${y0 - 50}" width="${vw + 100}" height="${vh + 100}"/>
        <path class="vw-land" d="${land}" stroke-width="${(1 * u).toFixed(2)}"/>
        <rect x="${x0 - 50}" y="${y0 - 50}" width="${vw + 100}" height="${vh + 100}" fill="url(#vw-st-${key})" clip-path="url(#vw-cl-${key})"/>
        <path class="vw-park" d="${PARKS}"/>
        <path class="vw-street" d="${STREETS}" stroke-width="${(1.6 * u).toFixed(2)}"/>
        <path class="vw-road-c" d="${ROADS}" stroke-width="${(4.2 * u).toFixed(2)}"/><path class="vw-road" d="${ROADS}" stroke-width="${(2.6 * u).toFixed(2)}"/>
        <g class="vw-band${o.band === false ? ' is-off' : ''}" data-band style="transform: translate(${bandX(o.hour ?? 17)}px, 0px);">${BAND}</g>
        <g class="vw-labels">${labels}</g>
      </svg>${pins}</div>`;
  };

  // ---------- markup ----------
  let A = 'assets/';
  const img = (cls, src, alt = '') => `<img class="${cls}" src="${src}" alt="${alt}" draggable="false">`;
  const head = (h, p, extra = '') => `<div class="vw-ch"><div><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div>${extra}</div>`;
  const side = () => `<aside class="vw-side">
    <div class="vw-brand"><span class="vw-logo">${svg(P.today, { s: 18, w: 2 })}</span><b>VECTOR</b><span>Weather</span></div>
    <nav class="vw-nav" aria-label="Sections">${NAV.map(([id, name]) => `<button class="vw-nav-b" data-go="${id}" aria-current="${id === 'today' ? 'page' : 'false'}">${svg(P[id], { s: 19 })}<span>${name}</span></button>`).join('')}</nav>
    <p class="vw-sh">Saved places</p>
    <ul class="vw-saved">${CITIES.map(c => { const x = at(c, SFDAY, NOW); return `<li>${img('vw-sav-pic', A + c.pic)}<span><b>${c.name}</b><i>${cond(NOW, x.p)}</i></span><em>${deg(x.t)}</em></li>`; }).join('')}</ul>
    <div class="vw-alert">${svg(P.alert, { s: 17 })}<div><b>Rain advisory</b><p>Bay Area · 16:00–20:00</p><p>Heaviest at 17:00</p></div></div>
    <div class="vw-side-foot">${svg(P.gear, { s: 16 })}<span>Settings</span><em>Updated 14:00</em></div>
  </aside>`;
  const top = () => `<header class="vw-top">
    <button class="vw-loc" data-go="cities">${svg(P.pin, { s: 17 })}<b>San Francisco, CA</b>${svg(P.chev, { s: 15 })}</button>
    <span class="vw-date">Wed, Dec 9 · Pacific time</span>
    <label class="vw-search">${svg(P.search, { s: 16 })}<input type="search" placeholder="Search city or ZIP" aria-label="Search city or ZIP" data-q></label>
    <div class="vw-units" role="group" aria-label="Units"><button data-unit="c" aria-pressed="${!F}">°C</button><button data-unit="f" aria-pressed="${F}">°F</button></div>
    <button class="vw-icon-b" aria-label="Notifications">${svg(P.bell, { s: 18 })}<i></i></button>
    <div class="vw-user">${img('vw-av', A + 'mina.jpg', 'Mina Ortiz')}<span><b>Mina Ortiz</b><i>Bay Area</i></span></div>
  </header>`;

  // Today: the main card is the hour picked on the strip; Now is 14:00
  const TODAY_H = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
  const MINI = { w: 548, h: 236, cx: 690, cy: 470, k: .42 };
  const sfPin = (h, big) => ({ id: 'sf', lon: CITIES[0].lon, lat: CITIES[0].lat, cls: big ? 'is-big' : '', html: `<span class="vw-pinchip"><b>San Francisco</b><em data-o="pinval">${deg(SF.temp[h])} · ${SF.rain[h]}%</em></span>` });
  const nowCard = (h) => `<div class="vw-now" data-now>
      ${img('vw-photo', A + 'bay.jpg')}<div class="vw-shade"></div>
      <div class="vw-now-in">
        <p class="vw-kick"><span class="vw-mode" data-o="mode">${h === NOW ? 'Now · 14:00' : `Forecast · ${hh(h)}`}</span><span>San Francisco</span></p>
        <div class="vw-nowrow"><div class="vw-swap" data-o="icon">${pict(icon(h, SF.rain[h]), 76)}</div><p class="vw-big" data-o="temp">${deg(SF.temp[h])}</p></div>
        <p class="vw-cond" data-o="cond">${cond(h, SF.rain[h])}</p>
        <p class="vw-meta"><span>Feels like <b data-o="feels">${deg(SF.temp[h] - (SF.wind[h] > 20 ? 2 : 1))}</b></span><span>H ${deg(16)} · L ${deg(10)}</span></p>
        <div class="vw-nowfoot"><p class="vw-chance">${svg(P.drop, { s: 16 })}<span>Rain chance</span><b data-o="rain">${SF.rain[h]}%</b></p><button class="vw-go" data-go="radar">Open radar${svg(P.arrow, { s: 15, w: 2 })}</button></div>
      </div>
    </div>`;
  const today = () => `<section class="vw-view is-on" data-v="today">
    ${nowCard(NOW)}
    <div class="vw-card vw-mini">${head('Rain radar', '<span data-o="minisub">Forecast precipitation · Now</span>', `<p class="vw-leg">${['Light', 'Moderate', 'Heavy'].map((n, i) => `<span><i class="vw-lg${i + 1}"></i>${n}</span>`).join('')}</p>`)}${map('mini', MINI.w, MINI.h, MINI.cx, MINI.cy, MINI.k, { hour: NOW, pins: [sfPin(NOW, true)], skip: ['San Francisco', 'Richmond', 'South San Francisco', 'Golden Gate', 'Daly City'] })}</div>
    <div class="vw-card vw-hours">${head('Today, hour by hour', 'Pick an hour to see its forecast', `<p class="vw-hlegend">${svg(P.drop, { s: 14 })}chance of rain</p>`)}
      <ol class="vw-hl">${TODAY_H.map(h => `<li><button class="vw-h${h === NOW ? ' is-sel' : ''}" data-hour="${h}" aria-pressed="${h === NOW}"><span class="vw-ht">${h === NOW ? 'Now' : hh(h)}</span>${pict(icon(h, SF.rain[h]), 34)}<b>${deg(SF.temp[h])}</b><em class="${SF.rain[h] >= 50 ? 'is-wet' : ''}">${SF.rain[h]}%</em></button></li>`).join('')}</ol></div>
    <div class="vw-card vw-small" data-small="wind"><p class="vw-sl">${svg(P.wind, { s: 16 })}Wind</p><p class="vw-sv" data-o="wind">${kmh(SF.wind[NOW])}</p><p class="vw-ss">From the west · gusts <b data-o="gust">${kmh(SF.wind[NOW] + 12)}</b></p><svg class="vw-compass" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><text x="40" y="15">N</text><text x="68" y="44">E</text><text x="40" y="74">S</text><text x="12" y="44">W</text><path d="M22 40H56" class="vw-needle"/><path d="M54 34 64 40 54 46z" class="vw-needle-h"/></svg></div>
    <div class="vw-card vw-small" data-small="hum"><p class="vw-sl">${svg(P.hum, { s: 16 })}Humidity</p><p class="vw-sv" data-o="hum">${SF.hum[NOW]}%</p><p class="vw-ss">Dew point <b data-o="dew">${deg(Math.round(SF.temp[NOW] - (100 - SF.hum[NOW]) / 5))}</b></p><span class="vw-meter"><i data-o="humbar" style="width: ${SF.hum[NOW]}%;"></i></span></div>
    <div class="vw-card vw-small" data-small="mm"><p class="vw-sl">${svg(P.drop, { s: 16 })}Rain, next hours</p><p class="vw-sv">${rainMM(SFDAY)} mm</p><p class="vw-ss">Heaviest at 17:00 · ${SF.mm[17]} mm/h</p><p class="vw-mmbars">${[15, 16, 17, 18, 19, 20].map(h => `<span><i style="height:${Math.max(4, SF.mm[h] / 4.6 * 100).toFixed(0)}%" class="${h === 17 ? 'is-peak' : ''}"></i><em>${h}</em></span>`).join('')}</p></div>
    <div class="vw-card vw-small" data-small="sun"><p class="vw-sl">${svg(P.sunset, { s: 16 })}Sunset</p><p class="vw-sv">16:52</p><p class="vw-ss">Sunrise 07:14 · 9 h 38 min of light</p><svg class="vw-arc" viewBox="0 0 200 74" aria-hidden="true"><path d="M10 60A90 52 0 0 1 190 60" class="vw-arc-b"/><path d="M10 60A90 52 0 0 1 152.9 18" class="vw-arc-f"/><circle cx="152.9" cy="18" r="6"/><text x="10" y="73" text-anchor="start">Sunrise</text><text x="190" y="73" text-anchor="end">Sunset</text></svg></div>
  </section>`;

  // Radar: the large map, the timeline of the picked hour, the hour's forecast, legend and layers
  const RAD = { w: 792, h: 626, cx: 690, cy: 505, k: .6 };
  const LAYERS = [['rain', 'Forecast precipitation', 'drop'], ['temp', 'Temperature', 'therm'], ['wind', 'Wind', 'wind']];
  const hourPanel = (h) => `<p class="vw-hp-k">${svg(P.pin, { s: 15 })}San Francisco · <b data-o="rh">${h === NOW ? 'Now' : hh(h)}</b></p>
      <div class="vw-hp-row">${pict(icon(h, SF.rain[h]), 56)}<p class="vw-hp-t">${deg(SF.temp[h])}</p><div><b>${cond(h, SF.rain[h])}</b><p>Feels like ${deg(SF.temp[h] - (SF.wind[h] > 20 ? 2 : 1))}</p></div></div>
      <dl class="vw-dl"><div><dt>Rain chance</dt><dd><b>${SF.rain[h]}%</b></dd></div><div><dt>Intensity</dt><dd>${intensity(SF.mm[h])}${SF.mm[h] ? ` · ${SF.mm[h]} mm/h` : ''}</dd></div><div><dt>Wind</dt><dd>${kmh(SF.wind[h])} W</dd></div></dl>`;
  const radar = (st) => {
    const h = st.hour, tempPins = CITIES.slice(1).map(c => ({ id: c.id, lon: c.lon, lat: c.lat, cls: 'is-small', html: `<span class="vw-pinchip is-quiet"><b>${c.name}</b><em>${deg(at(c, SFDAY, h).t)}</em></span>` }));
    return `<section class="vw-view" data-v="radar">
    <div class="vw-card vw-radar">
      ${head('Radar · San Francisco Bay Area', `${st.layer === 'rain' ? 'Forecast precipitation' : st.layer === 'temp' ? 'Temperature' : 'Wind'} · model run 14:00`, `<div class="vw-layers">${LAYERS.map(([id, n, ic]) => `<button class="vw-layer${st.layer === id ? ' is-on' : ''}" data-layer="${id}" aria-pressed="${st.layer === id}">${svg(P[ic], { s: 15 })}${n}</button>`).join('')}</div>`)}
      <div class="vw-radar-map vw-layer-${st.layer}">${map('radar', RAD.w, RAD.h, RAD.cx, RAD.cy, RAD.k, { hour: h, band: st.layer === 'rain', skip: ['San Francisco'], pins: [sfPin(h, true), ...(st.layer === 'rain' ? [] : tempPins)] })}${st.layer === 'wind' ? `<div class="vw-windf">${Array.from({ length: 24 }, (_, i) => `<i style="left:${60 + (i % 6) * 130}px;top:${70 + (i / 6 | 0) * 120}px"></i>`).join('')}</div>` : ''}</div>
      <div class="vw-tl">
        <button class="vw-play" aria-label="Play forecast" data-play>${svg(P.play, { s: 16, w: 2 })}</button>
        <div class="vw-tl-track"><span class="vw-tl-line"></span>${[NOW, 16, 17, 18, 19].map(x => `<button class="vw-tl-b${x === h ? ' is-sel' : ''}" data-hour="${x}" aria-pressed="${x === h}"><i></i><b>${x === NOW ? 'Now' : hh(x)}</b><em>${SF.rain[x]}%</em></button>`).join('')}</div>
        <p class="vw-tl-note">Forecast for Wed, Dec 9</p>
      </div>
    </div>
    <div class="vw-col">
      <div class="vw-card vw-hp" data-hp>${hourPanel(h)}</div>
      <div class="vw-card vw-legend">${head('Precipitation intensity', 'mm per hour')}<div class="vw-legbar"><span class="vw-lgrad"></span><ul><li><b>Heavy</b><em>over 4</em></li><li><b>Moderate</b><em>1–4</em></li><li><b>Light</b><em>under 1</em></li></ul></div></div>
      <div class="vw-card vw-next">${head('Next hours in San Francisco', '')}<ul>${[15, 16, 17, 18, 19].map(x => `<li class="${x === h ? 'is-sel' : ''}" data-nh="${x}"><span>${hh(x)}</span>${pict(icon(x, SF.rain[x]), 24)}<b>${deg(SF.temp[x])}</b><span class="vw-nbar"><i style="width:${SF.rain[x]}%"></i></span><em>${SF.rain[x]}%</em></li>`).join('')}</ul></div>
    </div>
  </section>`;
  };

  // Week: seven days, the picked day's rain chance by hour, its summary and UV
  const WMIN = Math.min(...DAYS.map(d => d.lo)), WMAX = Math.max(...DAYS.map(d => d.hi));
  const week = (st) => {
    const day = DAYS[st.day], x = hourly(day), ph = peakOf(day), wet = x.rain.map((p, h) => (p >= 40 ? h : -1)).filter(h => h >= 0);
    const CH = 250, bars = x.rain.map((p, h) => `<span data-tip="${hh(h)} · ${p}%" class="vw-wb${h === ph ? ' is-peak' : h === ph + 1 && p >= 20 ? ' is-next' : ''}" style="--p:${p}"><i></i>${h === ph || (h === ph + 1 && p >= 20) ? `<em>${hh(h)} · ${p}%</em>` : ''}</span>`).join('');
    return `<section class="vw-view" data-v="week">
    <div class="vw-card vw-days">${head('7-day forecast', 'San Francisco · tap a day')}
      <ol>${DAYS.map((d, i) => `<li><button class="vw-day${i === st.day ? ' is-sel' : ''}" data-day="${i}" aria-pressed="${i === st.day}"><span class="vw-dn"><b>${i === 0 ? 'Today' : d.d}</b><i>${d.d}, ${d.date}</i></span>${pict(dayIcon(d), 36)}<span class="vw-dnote">${d.note}</span><span class="vw-dp${d.p >= 50 ? ' is-wet' : ''}">${svg(P.drop, { s: 13 })}${d.p}%</span><span class="vw-lo">${deg(d.lo)}</span><span class="vw-range"><i style="left:${((d.lo - WMIN) / (WMAX - WMIN) * 100).toFixed(1)}%;right:${((WMAX - d.hi) / (WMAX - WMIN) * 100).toFixed(1)}%"></i></span><span class="vw-hi">${deg(d.hi)}</span></button></li>`).join('')}</ol></div>
    <div class="vw-card vw-chart">${head(`Chance of rain by hour · ${day.d}, ${day.date}`, 'San Francisco, Pacific time', `<p class="vw-leg"><span><i class="vw-lg3"></i>Peak hour</span><span><i class="vw-lg2"></i>Next hour</span></p>`)}
      <div class="vw-wchart"><div class="vw-wgrid">${[100, 75, 50, 25, 0].map(v => `<span><em>${v}%</em></span>`).join('')}</div><div class="vw-wbars" style="height:${CH}px">${bars}</div><p class="vw-wx">${[0, 3, 6, 9, 12, 15, 18, 21].map(h => `<span style="left:${(h + .5) / 24 * 100}%">${hh(h)}</span>`).join('')}</p></div></div>
    <div class="vw-card vw-sum">${head(`${day.d}, ${day.date}`, wet.length ? `Rain from ${hh(wet[0])} to ${hh(wet[wet.length - 1] + 1)}` : 'No rain expected')}
      <div class="vw-peak">${pict(dayIcon(day), 46)}<div><p>Peak rain chance</p><b data-o="peak">${hh(ph)} · ${x.rain[ph]}%</b></div></div>
      <dl class="vw-dl"><div><dt>High / low</dt><dd>${deg(day.hi)} / ${deg(day.lo)}</dd></div><div><dt>Total rain</dt><dd>${rainMM(day)} mm</dd></div><div><dt>Wind</dt><dd>up to ${kmh(day.sf ? Math.max(...SF.wind) : 18)}</dd></div></dl>
      <button class="vw-go is-wide" data-go="cities">Compare cities at ${hh(ph)}${svg(P.arrow, { s: 15, w: 2 })}</button></div>
    <div class="vw-card vw-uv">${head('UV index', `${day.d}, ${day.date}`)}<p class="vw-uvv"><b>${day.uv}</b><span>${day.uv <= 2 ? 'Low' : 'Moderate'}</span></p><span class="vw-uvbar"><i style="left:${(day.uv / 11 * 100).toFixed(1)}%"></i></span><p class="vw-uvs"><span>0</span><span>3</span><span>6</span><span>8</span><span>11</span></p><p class="vw-ss">Highest around 12:00 · no protection needed</p></div>
  </section>`;
  };

  // Cities: four saved cities at the peak hour of the picked day, side by side, and where they are on the bay
  const CMAP = { w: 352, h: 330, cx: 790, cy: 470, k: .42 };
  const cities = (st) => {
    const day = DAYS[st.day], h = peakOf(day);
    const pins = CITIES.map(c => { const x = at(c, day, h); return { id: c.id, lon: c.lon, lat: c.lat, side: c.id === 'sf' ? 'l' : '', cls: c.id === 'sf' ? 'is-home' : '', html: `<span class="vw-pinchip${x.p >= 50 ? ' is-wet' : ''}"><b>${c.name}</b><em>${deg(x.t)} · ${x.p}%</em></span>` }; });
    const rank = CITIES.map(c => ({ c, ...at(c, day, h) })).sort((a, b) => b.p - a.p);
    return `<section class="vw-view" data-v="cities">
    <div class="vw-chead"><div><h2>Saved places</h2><p class="vw-when">${svg(P.week, { s: 15 })}<b data-o="when">${day.d}, ${day.date} · ${hh(h)}</b><span>peak rain hour in San Francisco</span></p></div>
      <label class="vw-search is-in">${svg(P.search, { s: 16 })}<input type="search" placeholder="Find a saved city" aria-label="Find a saved city" data-cq></label>
      <button class="vw-add">${svg(P.plus, { s: 15, w: 2 })}Add city</button></div>
    <div class="vw-cgrid">${CITIES.map(c => { const x = at(c, day, h); return `<article class="vw-card vw-city${c.id === 'sf' ? ' is-home' : ''}" data-city="${c.id}">
        ${img('vw-cpic', A + c.pic)}<p class="vw-ctag">${c.id === 'sf' ? `${svg(P.pin, { s: 13 })}` : ''}${c.note}</p>
        <div class="vw-cb"><div class="vw-cn"><h3>${c.name}</h3><p>${hh(h)} · ${cond(h, x.p)}</p></div>
          <div class="vw-cv">${pict(icon(h, x.p), 44)}<b>${deg(x.t)}</b></div>
          <p class="vw-crain${x.p >= 50 ? ' is-wet' : ''}">${svg(P.drop, { s: 14 })}<span>Rain chance</span><span class="vw-nbar"><i style="width:${x.p}%"></i></span><b>${x.p}%</b></p>
          <p class="vw-cstrip">${[h - 2, h - 1, h, h + 1, h + 2].filter(v => v >= 0 && v < 24).map(v => { const y = at(c, day, v); return `<span class="${v === h ? 'is-on' : ''}"><em>${String(v).padStart(2, '0')}</em><b>${deg(y.t)}</b><i>${y.p}%</i></span>`; }).join('')}</p>
          ${c.id === 'sf' ? `<button class="vw-go" data-today>View today's forecast${svg(P.arrow, { s: 15, w: 2 })}</button>` : `<p class="vw-cfoot">${Math.abs(x.t - at(CITIES[0], day, h).t)}° ${x.t >= at(CITIES[0], day, h).t ? 'warmer' : 'cooler'} than San Francisco</p>`}
        </div></article>`; }).join('')}</div>
    <div class="vw-col">
      <div class="vw-card vw-cmap">${head(`Bay Area at ${hh(h)}`, 'Forecast precipitation')}${map('cities', CMAP.w, CMAP.h, CMAP.cx, CMAP.cy, CMAP.k, { hour: h, pins, skip: ['San Francisco', 'Daly City', 'Oakland', 'Berkeley', 'Golden Gate', 'South San Francisco', 'Pacific Ocean'] })}</div>
      <div class="vw-card vw-rank">${head(`Rain chance at ${hh(h)}`, '')}<ul>${rank.map(r => `<li class="${r.c.id === 'sf' ? 'is-home' : ''}"><span>${r.c.name}</span><span class="vw-nbar"><i style="width:${r.p}%"></i></span><b>${r.p}%</b></li>`).join('')}</ul></div>
    </div>
  </section>`;
  };

  const mount = (root) => {
    A = root.dataset.assets || 'assets/';
    const st = { view: 'today', hour: NOW, day: 0, layer: 'rain' };
    const build = () => {
      root.innerHTML = `<div class="vw-shell">${side()}<main class="vw-main">${top()}<div class="vw-views">${today()}<section class="vw-view" data-v="radar"></section><section class="vw-view" data-v="week"></section><section class="vw-view" data-v="cities"></section></div></main></div>`;
    };
    build();
    const $ = (s) => root.querySelector(s);
    const view = (v) => root.querySelector(`.vw-view[data-v="${v}"]`);
    let timers = [];
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const bump = (el, cls = 'is-swap') => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); later(() => { el.classList.remove(cls); if (!el.classList.length) el.removeAttribute('class'); }, 420); };

    // an hour: the strip, the main card, wind and humidity, the band and the pin of the mini map answer together
    const hourToday = (h, anim = true) => {
      const v = view('today'), o = (k) => v.querySelector(`[data-o="${k}"]`), wet = SF.rain[h];
      v.querySelectorAll('[data-hour]').forEach(b => { const on = +b.dataset.hour === h; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on); });
      o('mode').textContent = h === NOW ? 'Now · 14:00' : `Forecast · ${hh(h)}`;
      v.querySelector('[data-now]').classList.toggle('is-fc', h !== NOW);
      const sw = o('icon'), next = pict(icon(h, wet), 76);
      if (anim && sw.innerHTML !== next) { sw.insertAdjacentHTML('beforeend', next); sw.firstElementChild.classList.add('is-leave'); sw.lastElementChild.classList.add('is-come'); later(() => { while (sw.children.length > 1) sw.firstElementChild.remove(); sw.firstElementChild.classList.remove('is-come'); }, 420); } else sw.innerHTML = next;
      const set = (k, t) => { const e = o(k); if (e.textContent !== t) { e.textContent = t; if (anim) bump(e); } };
      set('temp', deg(SF.temp[h])); set('cond', cond(h, wet)); set('feels', deg(SF.temp[h] - (SF.wind[h] > 20 ? 2 : 1))); set('rain', `${wet}%`);
      set('wind', kmh(SF.wind[h])); set('gust', kmh(SF.wind[h] + 12)); set('hum', `${SF.hum[h]}%`); set('dew', deg(Math.round(SF.temp[h] - (100 - SF.hum[h]) / 5)));
      o('humbar').style.width = `${SF.hum[h]}%`;
      set('pinval', `${deg(SF.temp[h])} · ${wet}%`); set('minisub', `Forecast precipitation · ${h === NOW ? 'Now' : hh(h)}`);
      v.querySelector('[data-pin="sf"]').classList.toggle('is-wet', wet >= 50);
      v.querySelector('[data-band]').style.transform = `translate(${bandX(h)}px, 0px)`;
    };
    // the radar hour: the band moves, the pin stays and its label, the panel and the timeline read the new hour
    const hourRadar = (h, anim = true) => {
      const v = view('radar'); if (!v.firstElementChild) return;
      v.querySelectorAll('.vw-tl-b').forEach(b => { const on = +b.dataset.hour === h; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on); });
      v.querySelectorAll('[data-nh]').forEach(e => e.classList.toggle('is-sel', +e.dataset.nh === h));
      v.querySelector('[data-band]').style.transform = `translate(${bandX(h)}px, 0px)`;
      const pv = v.querySelector('[data-o="pinval"]'); pv.textContent = `${deg(SF.temp[h])} · ${SF.rain[h]}%`; if (anim) bump(pv);
      v.querySelector('[data-pin="sf"]').classList.toggle('is-wet', SF.rain[h] >= 50);
      v.querySelectorAll('.vw-pin.is-small em').forEach((e, i) => { e.textContent = deg(at(CITIES[i + 1], SFDAY, h).t); });
      const hp = v.querySelector('[data-hp]'); hp.innerHTML = hourPanel(h); if (anim) bump(hp);
    };
    const hour = (h, anim = true) => { st.hour = h; hourToday(h, anim && st.view === 'today'); hourRadar(h, anim && st.view === 'radar'); };

    // a new section: the old one fades out in 0.09 s, the new one is built from the state and its cards rise in turn
    const fill = (v) => {
      if (v === 'today') return view('today');
      const tmp = document.createElement('div'); tmp.innerHTML = { radar, week, cities }[v](st);
      const next = tmp.firstElementChild; view(v).replaceWith(next);
      [...next.children].forEach((c, k) => c.style.setProperty('--k', k));
      next.querySelectorAll('.vw-cgrid > *, .vw-col > *').forEach((c, k) => c.style.setProperty('--k', k + 1));
      next.querySelectorAll('.vw-wb').forEach((c, k) => c.style.setProperty('--b', k));
      next.querySelectorAll('.vw-days li').forEach((c, k) => c.style.setProperty('--r', k));
      return next;
    };
    const go = (v, enter = true) => {
      const prev = root.querySelector('.vw-view.is-on'), next = fill(v);
      st.view = v; root.dataset.view = v;
      root.querySelectorAll('.vw-view').forEach(e => e.classList.toggle('is-on', e === next));
      if (enter && prev && prev !== next) {
        prev.classList.add('is-out'); prev.inert = true; later(() => { prev.classList.remove('is-out'); prev.inert = false; }, 160);   // the fading view takes no clicks
        next.classList.remove('is-enter'); void next.offsetWidth; next.classList.add('is-enter'); later(() => next.classList.remove('is-enter'), 1300);   // it leaves its animation layer once settled
      }
      root.querySelectorAll('.vw-nav-b').forEach(b => b.setAttribute('aria-current', b.dataset.go === v ? 'page' : 'false'));
    };
    const day = (i) => { st.day = i; go('week', false); };
    const layer = (l) => { st.layer = l; go('radar', false); };
    // View today's forecast: back to Today at Now
    const home = (enter = true) => { hour(NOW, false); go('today', enter); };
    const reset = () => {
      timers.forEach(clearTimeout); timers = []; hover(null);
      root.querySelectorAll('.is-out, .is-enter, .is-swap').forEach(e => e.classList.remove('is-out', 'is-enter', 'is-swap'));
      root.querySelectorAll('.vw-view').forEach(e => { e.inert = false; });
      st.day = 0; st.layer = 'rain';
      const sw = view('today').querySelector('[data-o="icon"]'); while (sw.children.length > 1) sw.firstElementChild.remove(); sw.firstElementChild && sw.firstElementChild.classList.remove('is-come', 'is-leave');
      home(false);
    };
    const units = (f) => { if (F === f) return; F = f; const v = st.view, h = st.hour; build(); hour(h, false); go(v, false); };

    root.addEventListener('click', e => {
      const t = e.target;
      const u = t.closest('[data-unit]'); if (u) return units(u.dataset.unit === 'f');
      if (t.closest('[data-today]')) return home();
      const hb = t.closest('[data-hour]'); if (hb) return hour(+hb.dataset.hour);
      const db = t.closest('[data-day]'); if (db) return day(+db.dataset.day);
      const lb = t.closest('[data-layer]'); if (lb) return layer(lb.dataset.layer);
      if (t.closest('[data-play]')) { const seq = [16, 17, 18, 19]; seq.forEach((h, i) => later(() => hour(h), i * 700)); return; }
      const g = t.closest('[data-go]'); if (g) go(g.dataset.go);
    });
    // pointing: a bar of the week names its hour, a city card steps forward
    let hov = null;
    const hover = (el) => { if (el === hov) return; if (hov) hov.classList.remove('is-hover'); hov = el; if (el) el.classList.add('is-hover'); };
    root.addEventListener('pointermove', e => hover(e.target.closest('.vw-wb, [data-city]')));
    root.addEventListener('pointerleave', () => hover(null));
    // a saved city is found as it is typed
    root.addEventListener('input', e => {
      if (!e.target.matches('[data-cq]')) return;
      const q = e.target.value.trim().toLowerCase();
      root.querySelectorAll('[data-city]').forEach(c => { c.hidden = !!q && !CITIES.find(x => x.id === c.dataset.city).name.toLowerCase().includes(q); });
    });
    root.vw = { reset, hour, go, day, layer, home, st };
    return root.vw;
  };

  document.querySelectorAll('.vw').forEach(mount);
})();

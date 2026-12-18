// 카드 'The Field Journal' 의 세계 지도 모양 (사장님 지시 2026-12-18 "지도는 세계 지도로") — assets/maps/world.json { name, w, h, d }
// 사용법 (원산지 지도 도구와 같은 자료 · Natural Earth 110m 땅):
//   mkdir t && cd t && npm i topojson-client@3.1.0 && curl -sO https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz && tar xzf world-atlas-2.0.2.tgz
//   NODE_PATH=./node_modules node <저장소>/tools/make_world_map.js ./package <저장소>/assets/maps
// 땅 한 색 · 나라 경계 없음 · 남극은 뺌 · 도법 = Natural Earth I (대륙이 덜 늘어나 보임 · 지구본 느낌) · 가장 긴 변 = 200
// 아주 작은 섬은 빼고, 점은 0.7 보다 가까우면 줄임 (작은 크기에서 깔끔하게)
const fs = require('fs'); const path = require('path'); const topo = require('topojson-client');
const [dir, out] = process.argv.slice(2);
const land = JSON.parse(fs.readFileSync(path.join(dir, 'land-110m.json'), 'utf8'));
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
// 날짜변경선(경도 ±180)에 걸친 땅(러시아 동쪽 끝 · 피지 등)은 경도를 이어 붙임 — 안 그러면 지도를 가로지르는 줄이 생김
const unwrap = (ring) => {
  let off = 0; let prev = null;
  const r = ring.map(([lon, lat]) => { if (prev != null && Math.abs(lon + off - prev) > 180) off += prev > lon + off ? 360 : -360; prev = lon + off; return [lon + off, lat]; });
  const mean = r.reduce((s, c) => s + c[0], 0) / r.length;
  const k = mean > 180 ? -360 : mean < -180 ? 360 : 0;
  return k ? r.map(([x, y]) => [x + k, y]) : r;
};
const polys = topo.feature(land, land.objects.land).features.flatMap((f) => polysOf(f.geometry))
  .filter((p) => Math.max(...p[0].map((c) => c[1])) > -60)                  // 남극 빼기
  .map((p) => p.map(unwrap));

const rad = Math.PI / 180;
const ne1 = ([lon, lat]) => {                                                 // Natural Earth I (Šavrič 2011)
  const p = lat * rad; const p2 = p * p; const p4 = p2 * p2;
  const x = lon * rad * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
  const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
  return [x, y];
};
let b = [1e9, 1e9, -1e9, -1e9];
for (const p of polys) for (const c of p[0]) { const [x, y] = ne1(c); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
const sc = 200 / Math.max(b[2] - b[0], b[3] - b[1]);
const W = Math.round((b[2] - b[0]) * sc * 10) / 10, H = Math.round((b[3] - b[1]) * sc * 10) / 10;
const P = (c) => { const [x, y] = ne1(c); return [(x - b[0]) * sc, (b[3] - y) * sc]; };
const area = (ring) => Math.abs(ring.reduce((s, [x1, y1], i) => { const [x2, y2] = ring[(i + 1) % ring.length]; return s + x1 * y2 - x2 * y1; }, 0) / 2);
let d = ''; let kept = 0, dropped = 0;
for (const poly of polys) {
  if (area(poly[0].map(P)) < 0.6) { dropped++; continue; }
  kept++;
  for (const ring of poly) {
    let last = null; const pts = [];
    for (const c of ring) { const [x, y] = P(c); const q = [Math.round(x * 10) / 10, Math.round(y * 10) / 10]; if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) >= 0.7) { pts.push(q); last = q; } }
    if (pts.length >= 3) d += 'M' + pts.map((q) => q.join(' ')).join('L') + 'Z';
  }
}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'world.json'), JSON.stringify({ name: 'world', w: W, h: H, d }));
console.log('world w', W, 'h', H, 'polys kept', kept, 'dropped', dropped, 'bytes', d.length);

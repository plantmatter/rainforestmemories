// 카드 'The Field Journal' 의 세계 지도 모양 (사장님 지시 2026-12-18 "지도는 세계 지도로") — assets/maps/world.json { name, w, h, d }
// 사용법 (원산지 지도 도구와 같은 자료 · Natural Earth 110m 땅):
//   mkdir t && cd t && npm i topojson-client@3.1.0 && curl -sO https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz && tar xzf world-atlas-2.0.2.tgz
//   NODE_PATH=./node_modules node <저장소>/tools/make_world_map.js ./package <저장소>/assets/maps
// 땅 한 색 · 나라 경계 없음 · 남극은 뺌 · 가장 긴 변 = 200
// 도법 = 밀러 원통 (흔히 보는 네모난 평면 지도 · 경선 · 위선이 곧음 · 메르카토르보다 극지방이 덜 커짐)
//   처음엔 Natural Earth I (둥근 가장자리) → 사장님 지시 2026-12-18 "지도 흔히 쓰는 평면 지도로. 왜곡 보기 싫어"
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
// 이어 붙인 뒤 경도 180 을 넘는 부분은 잘라 반대쪽 끝(-180)으로 옮김 — 보통 세계 지도처럼 러시아 동쪽 끝이 왼쪽 끝 알래스카 옆에
const clipLon = (ring, limit, keepBelow) => {                                  // 반평면 자르기 (Sutherland–Hodgman)
  const inside = ([lon]) => (keepBelow ? lon <= limit : lon >= limit);
  const cross = (a, c) => { const t = (limit - a[0]) / (c[0] - a[0]); return [limit, a[1] + t * (c[1] - a[1])]; };
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const cur = ring[i], prev = ring[(i + ring.length - 1) % ring.length];
    if (inside(cur)) { if (!inside(prev)) out.push(cross(prev, cur)); out.push(cur); } else if (inside(prev)) out.push(cross(prev, cur));
  }
  return out.length >= 3 ? out : null;
};
const splitAt180 = (poly) => {
  const xs = poly[0].map((c) => c[0]);
  const edge = Math.max(...xs) > 180 ? 180 : Math.min(...xs) < -180 ? -180 : 0;
  if (!edge) return [poly];
  const shift = edge > 0 ? -360 : 360;
  const inner = poly.map((r) => clipLon(r, edge, edge > 0)).filter(Boolean);
  const outer = poly.map((r) => clipLon(r, edge, edge < 0)).filter(Boolean).map((r) => r.map(([x, y]) => [x + shift, y]));
  return [inner, outer].filter((p) => p.length);
};
const polys = topo.feature(land, land.objects.land).features.flatMap((f) => polysOf(f.geometry))
  .filter((p) => Math.max(...p[0].map((c) => c[1])) > -60)                  // 남극 빼기
  .map((p) => p.map(unwrap)).flatMap(splitAt180);

const rad = Math.PI / 180;
const proj = ([lon, lat]) => [lon * rad, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * rad))];   // 밀러 원통
let b = [1e9, 1e9, -1e9, -1e9];
for (const p of polys) for (const c of p[0]) { const [x, y] = proj(c); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
const sc = 200 / Math.max(b[2] - b[0], b[3] - b[1]);
const W = Math.round((b[2] - b[0]) * sc * 10) / 10, H = Math.round((b[3] - b[1]) * sc * 10) / 10;
const P = (c) => { const [x, y] = proj(c); return [(x - b[0]) * sc, (b[3] - y) * sc]; };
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

import React from 'react';
import {
  AbsoluteFill, Easing, Img, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';

type Point = {x: number; y: number; label: string};

export type MapStoryProps = {
  mapSize: {width: number; height: number};
  route: [number, number][];
  start: Point;
  end: Point;
  stops: Point[];
  outro: string;
  credit: string;
};

export const mapStoryDefaults: MapStoryProps = {
  mapSize: {width: 3840, height: 2160},
  route: [[2119,1698],[2118,1700],[2116,1699],[2118,1697],[2119,1695],[2119,1693],[2117,1690],[2118,1688],[2118,1686],[2119,1685],[2121,1681],[2122,1676],[2122,1673],[2121,1673],[2116,1672],[2111,1666],[2105,1658],[2101,1655],[2099,1653],[2097,1648],[2092,1643],[2080,1634],[2080,1627],[2078,1623],[2072,1618],[2072,1610],[2069,1603],[2065,1599],[2061,1598],[2057,1589],[2057,1580],[2056,1573],[2051,1567],[2048,1561],[2046,1554],[2043,1549],[2034,1544],[2026,1535],[2024,1530],[2023,1524],[2020,1518],[2020,1510],[2015,1505],[2009,1501],[2003,1493],[2003,1488],[2002,1486],[1999,1484],[1993,1483],[1990,1480],[1987,1474],[1983,1467],[1982,1460],[1983,1456],[1985,1452],[1988,1448],[1989,1445],[1985,1436],[1981,1433],[1977,1433],[1973,1430],[1970,1429],[1968,1427],[1963,1425],[1961,1423],[1960,1420],[1958,1417],[1956,1415],[1953,1413],[1950,1412],[1948,1409],[1944,1401],[1929,1390],[1924,1383],[1923,1380],[1921,1377],[1919,1375],[1917,1373],[1917,1370],[1916,1366],[1918,1359],[1923,1352],[1928,1347],[1933,1342],[1936,1338],[1937,1333],[1937,1327],[1937,1322],[1938,1316],[1938,1309],[1939,1306],[1945,1294],[1945,1286],[1943,1279],[1943,1275],[1944,1270],[1944,1265],[1942,1259],[1938,1255],[1935,1250],[1931,1247],[1924,1244],[1916,1242],[1911,1232],[1908,1226],[1904,1221],[1899,1212],[1896,1206],[1891,1197],[1886,1190],[1882,1186],[1881,1178],[1882,1170],[1877,1164],[1871,1157],[1872,1151],[1871,1145],[1873,1141],[1873,1133],[1870,1124],[1867,1117],[1868,1111],[1866,1106],[1860,1102],[1858,1098],[1861,1095],[1862,1090],[1862,1085],[1867,1079],[1869,1074],[1870,1067],[1867,1066],[1858,1058],[1854,1054],[1850,1053],[1847,1045],[1844,1041],[1844,1038],[1846,1032],[1845,1029],[1844,1026],[1844,1023],[1845,1016],[1843,1008],[1848,1002],[1849,996],[1848,983],[1850,977],[1849,972],[1849,968],[1850,962],[1850,959],[1849,953],[1848,947],[1847,942],[1845,935],[1845,927],[1844,917],[1846,909],[1847,899],[1848,888],[1856,875],[1861,867],[1871,856],[1878,850],[1880,847],[1880,838],[1878,832],[1874,827],[1875,815],[1871,807],[1867,790],[1868,769],[1866,759],[1865,745],[1868,734],[1870,719],[1866,700],[1857,687],[1855,680],[1853,664],[1853,651],[1854,636],[1853,626],[1849,617],[1847,609],[1843,604],[1840,599],[1837,595],[1827,583],[1820,577],[1812,569],[1807,560],[1804,549],[1803,540],[1799,526],[1795,516],[1791,508],[1783,502],[1777,498],[1775,490],[1772,486],[1771,480],[1765,471],[1763,465],[1763,462],[1759,460],[1754,460],[1753,461],[1752,464],[1749,467],[1739,469],[1735,469],[1735,468],[1733,468],[1730,467],[1726,464],[1723,463],[1721,464],[1720,466],[1718,466]],
  start: {"x":2119,"y":1698,"label":"출발 · 사천읍 평화리"},
  end: {"x":1718,"y":466,"label":"도착 · 송파 올림픽로49길"},
  stops: [{"x":1983,"y":1467,"label":"경유 · 함양"},{"x":1858,"y":1058,"label":"경유 · 대전"}],
  outro: "총 334km · 차로 약 4시간 9분",
  credit: '© OpenStreetMap contributors · OpenMapTiles · OpenFreeMap',
};

const FONT = '"Pretendard", "Malgun Gothic", sans-serif';
const NAVY = '#0E1A2B';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Pin: React.FC<{x: number; y: number; label: string; color: string; at: number}> = ({x, y, label, color, at}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  if (frame < at || y > height) return null;
  const drop = spring({frame: frame - at, fps, config: {damping: 12}});
  const bubble = spring({frame: frame - at - 8, fps, config: {damping: 14}});
  // 말풍선이 화면 옆으로 잘리지 않도록 보정
  const shift = Math.max(200 - x, 0) + Math.min(width - 200 - x, 0);
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <div style={{position: 'absolute', translate: `-28px ${-68 - (1 - drop) * 80}px`, opacity: Math.min(1, drop * 3)}}>
        <div style={{width: 56, height: 56, borderRadius: '50%', background: color, border: '6px solid #fff', boxSizing: 'border-box', boxShadow: '0 6px 16px rgba(14,26,43,.35)'}} />
        <div style={{width: 0, height: 0, margin: '-4px auto 0', borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: `16px solid ${color}`}} />
      </div>
      <div style={{position: 'absolute', left: shift, bottom: 84, translate: '-50% 0', scale: bubble, opacity: bubble, transformOrigin: '50% 100%'}}>
        <div style={{background: '#fff', color: NAVY, fontSize: 30, fontWeight: 700, padding: '14px 24px', borderRadius: 16, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(14,26,43,.25)'}}>{label}</div>
        <div style={{width: 0, height: 0, margin: '0 auto', translate: `${-shift}px 0`, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '12px solid #fff'}} />
      </div>
    </div>
  );
};

export const MapStory: React.FC<MapStoryProps> = ({mapSize, route, start, end, stops, outro, credit}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const k = width / mapSize.width;
  const pts = route.map(([x, y]) => [x * k, y * k]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');
  const length = getLength(d);

  const progress = interpolate(frame, [180, 390], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const marker = getPointAtLength(d, progress * length) ?? {x: pts[pts.length - 1][0], y: pts[pts.length - 1][1]};

  // 카메라: 전체 → 출발 줌인 → 마커 추적 → 경로 전체
  const intro = interpolate(frame, [0, 90], [1.08, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const zoomIn = interpolate(frame, [90, 180], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const zoomOut = interpolate(frame, [390, 435], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const overview = {x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, s: 1.15};
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  let s = mix(intro, 1.7, zoomIn);
  let cx = mix(width / 2, marker.x, zoomIn);
  let cy = mix(height / 2, marker.y, zoomIn);
  s = mix(s, overview.s, zoomOut);
  cx = mix(cx, overview.x, zoomOut);
  cy = mix(cy, overview.y, zoomOut);
  // 지도 바깥 여백이 보이지 않게 제한
  const tx = Math.min(0, Math.max(width - width * s, width / 2 - cx * s));
  const ty = Math.min(0, Math.max(height - height * s, height / 2 - cy * s));
  const toScreen = (p: Point) => ({x: p.x * k * s + tx, y: p.y * k * s + ty, label: p.label});

  const title = interpolate(frame, [6, 20, 135, 150], [0, 1, 1, 0], clamp);
  const card = spring({frame: frame - 471, fps, config: {damping: 14}});
  const dash = evolvePath(progress, d);

  return (
    <AbsoluteFill style={{backgroundColor: '#DDE9D8', fontFamily: FONT, overflow: 'hidden'}}>
      <div style={{position: 'absolute', width, height, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0'}}>
        <Img src={staticFile('map_korea.png')} style={{width: '100%', height: '100%'}} />
        <AbsoluteFill style={{backgroundColor: 'rgba(14,26,43,.18)'}} />
        {progress > 0 ? (
          <svg viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0}}>
            <path d={d} fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" {...dash} />
            <path d={d} fill="none" stroke="#3D6BF5" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" {...dash} />
            <circle cx={marker.x} cy={marker.y} r={16} fill="#FFD43B" stroke={NAVY} strokeWidth={5} />
          </svg>
        ) : null}
      </div>

      {stops.map((p, i) => <Pin key={p.label} {...toScreen(p)} color="#3D6BF5" at={405 + i * 18} />)}
      <Pin {...toScreen(start)} color="#E5484D" at={96} />
      <Pin {...toScreen(end)} color="#12A594" at={441} />

      <div style={{position: 'absolute', left: 60, top: 60, opacity: title, background: NAVY, color: '#fff', fontSize: 44, fontWeight: 800, padding: '18px 34px', borderRadius: 999}}>
        {start.label.replace('출발 · ', '')} → {end.label.replace('도착 · ', '')}
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, display: 'flex', paddingLeft: 60, opacity: card, translate: `0 ${(1 - card) * 60}px`}}>
        <div style={{background: NAVY, color: '#fff', fontSize: 58, fontWeight: 800, padding: '26px 56px', borderRadius: 28, boxShadow: '0 12px 36px rgba(14,26,43,.4)'}}>{outro}</div>
      </div>

      <div style={{position: 'absolute', right: 20, bottom: 14, fontSize: 20, color: NAVY, background: 'rgba(255,255,255,.85)', padding: '4px 10px', borderRadius: 6}}>{credit}</div>
    </AbsoluteFill>
  );
};

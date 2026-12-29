import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useDelayRender} from 'remotion';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import route from './skyRoute.json';

maplibregl.setWorkerUrl(URL.createObjectURL(new Blob(
  [`import "https://unpkg.com/maplibre-gl@${maplibregl.getVersion()}/dist/maplibre-gl-worker.mjs";`],
  {type: 'text/javascript'})));

type LL = [number, number];
const R = route as LL[];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);

const dist = R.reduce<number[]>((a, p, i) => {
  if (i === 0) return [0];
  return [...a, a[i - 1] + Math.hypot((p[0] - R[i - 1][0]) * 0.8, p[1] - R[i - 1][1])];
}, []);
const total = dist[dist.length - 1];
const along = (t: number): LL => {
  const d = Math.min(1, Math.max(0, t)) * total;
  const i = Math.max(1, dist.findIndex((v) => v >= d));
  const k = (d - dist[i - 1]) / (dist[i] - dist[i - 1] || 1);
  return [R[i - 1][0] + (R[i][0] - R[i - 1][0]) * k, R[i - 1][1] + (R[i][1] - R[i - 1][1]) * k];
};
// 넓은 구간 평균으로 카메라 흔들림 제거
const smooth = (t: number): LL => {
  const s = Array.from({length: 21}, (_, i) => along(t + (i - 10) * 0.006));
  return [s.reduce((a, p) => a + p[0], 0) / 21, s.reduce((a, p) => a + p[1], 0) / 21];
};
const near = (t: LL) => R.reduce((a, b) =>
  Math.hypot(b[0] - t[0], b[1] - t[1]) < Math.hypot(a[0] - t[0], a[1] - t[1]) ? b : a);

const start = R[0];
const end = R[R.length - 1];
const PINS = [
  {ll: start, label: '출발 · 사천읍 평화리', color: '#FF4D4F', show: [[105, 235], [500, 540]]},
  {ll: near([127.73, 35.55]), label: '경유 · 함양', color: '#3D8BFF', show: [[232, 300], [508, 540]]},
  {ll: near([127.45, 36.35]), label: '경유 · 대전', color: '#3D8BFF', show: [[292, 370], [516, 540]]},
  {ll: end, label: '도착 · 송파 올림픽로49길', color: '#14C8A8', show: [[408, 540]]},
];

const progressAt = (f: number) => interpolate(f, [180, 420], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
const mid: LL = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2];

const camera = (f: number) => {
  const p = smooth(progressAt(f));
  const dive = interpolate(f, [20, 150], [0, 1], {...clamp, easing: io});
  const out = interpolate(f, [468, 525], [0, 1], {...clamp, easing: io});
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  let center: LL = [mix(mid[0], p[0], dive), mix(mid[1], p[1], dive)];
  center = [mix(center[0], mid[0], out), mix(center[1], mid[1] - 0.12, out)];
  // 급강하 → 출발지 선회 → 상승 비행 → 도착지 선회 → 전체 조망
  const zoom = interpolate(f, [0, 20, 150, 180, 230, 300, 370, 420, 468, 525],
    [6.2, 6.4, 11.6, 11.6, 9.9, 9.3, 9.9, 11.8, 12.1, 7.5], {...clamp, easing: io});
  const pitch = interpolate(f, [0, 20, 150, 420, 468, 525], [0, 5, 68, 68, 62, 32], {...clamp, easing: io});
  const bearing = interpolate(f, [0, 150, 205, 265, 325, 385, 420, 470, 540],
    [-110, 45, -15, 28, -38, 12, -10, 170, 360], {...clamp, easing: Easing.inOut(Easing.sin)});
  const roll = 0;
  return {center, zoom, pitch, bearing, roll};
};

const line = (coords: LL[]) => ({type: 'Feature' as const, properties: {}, geometry: {type: 'LineString' as const, coordinates: coords}});
const traveled = (t: number): LL[] => {
  const d = t * total;
  const c = R.filter((_, i) => dist[i] <= d);
  return [...c, along(t), ...(c.length ? [] : [along(t)])];
};

export const MapSky: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLDivElement>(null);
  const {delayRender, continueRender} = useDelayRender();
  const [map, setMap] = useState<maplibregl.Map | null>(null);
  const [xy, setXy] = useState<{pins: {x: number; y: number}[]; head: {x: number; y: number}} | null>(null);
  const [loading] = useState(() => delayRender('load', {timeoutInMilliseconds: 120000}));

  useEffect(() => {
    const el = ref.current!;
    el.style.width = '1920px';
    el.style.height = '1080px';
    const m = new maplibregl.Map({
      container: el, interactive: false, attributionControl: false, fadeDuration: 0, maxPitch: 75,
      canvasContextAttributes: {preserveDrawingBuffer: true, antialias: true}, maxCanvasSize: [8192, 8192],
      ...camera(0),
      style: {
        version: 8,
        sources: {
          sat: {type: 'raster', tileSize: 256, maxzoom: 14, tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg']},
          dem: {type: 'raster-dem', tileSize: 256, maxzoom: 11, encoding: 'terrarium', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png']},
          route: {type: 'geojson', data: line([start, start])},
        },
        layers: [
          {id: 'sat', type: 'raster', source: 'sat', paint: {'raster-saturation': 0.15, 'raster-contrast': 0.15}},
          {id: 'glow', type: 'line', source: 'route', layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': '#00E5FF', 'line-width': 34, 'line-blur': 22, 'line-opacity': 0.85}},
          {id: 'core', type: 'line', source: 'route', layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': '#F4FFFF', 'line-width': 8}},
        ],
        terrain: {source: 'dem', exaggeration: 1.8},
        sky: {'sky-color': '#0B1E4A', 'horizon-color': '#FF9A5C', 'fog-color': '#C9D7F0', 'sky-horizon-blend': 0.7, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.7},
      },
    });
    m.on('load', () => {
      m.resize();
      setMap(m);
      continueRender(loading);
    });
  }, [continueRender, loading]);

  useEffect(() => {
    if (!map) return;
    const h = delayRender(`frame ${frame}`, {timeoutInMilliseconds: 120000});
    const t = progressAt(frame);
    (map.getSource('route') as maplibregl.GeoJSONSource).setData(line(traveled(t)));
    map.jumpTo(camera(frame));
    const done = () => {
      if (!map.areTilesLoaded()) {
        setTimeout(done, 100);
        return;
      }
      map.once('render', () => {
        setXy({pins: PINS.map((p) => map.project(p.ll)), head: map.project(along(t))});
        requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
      });
      map.triggerRepaint();
    };
    map.once('idle', done);
    map.triggerRepaint();
  }, [map, frame, delayRender, continueRender]);

  const title = interpolate(frame, [8, 28, 75, 100], [0, 1, 1, 0], clamp);
  const bars = interpolate(frame, [0, 25, 468, 510], [180, 80, 80, 0], {...clamp, easing: io});
  const card = interpolate(frame, [490, 512], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  const flash = interpolate(frame, [146, 152, 170], [0, 0.55, 0], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: '#050B1C', fontFamily: '"Pretendard", "Malgun Gothic", sans-serif', overflow: 'hidden'}}>
      <div ref={ref} style={{width: 1920, height: 1080}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(3,8,24,.65) 100%)'}} />
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      {xy && frame >= 180 && frame < 425 ? (
        <div style={{position: 'absolute', left: xy.head.x - 20, top: xy.head.y - 20, width: 40, height: 40, borderRadius: '50%', background: '#FFD43B', border: '6px solid #fff', boxSizing: 'border-box', boxShadow: '0 0 50px 22px rgba(255,212,59,.75)'}} />
      ) : null}
      {xy ? PINS.map((p, i) => {
        const win = p.show.find(([a, b]) => frame >= a && frame < b);
        const {x, y} = xy.pins[i];
        if (!win || x < 60 || x > 1860 || y < 160 || y > 1060) return null;
        const pop = interpolate(frame, [win[0], win[0] + 14], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
        const shift = Math.max(230 - x, 0) + Math.min(1690 - x, 0);
        return (
          <div key={p.label} style={{position: 'absolute', left: x, top: y}}>
            <div style={{position: 'absolute', left: -16, top: -16, width: 32, height: 32, borderRadius: '50%', background: p.color, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: `0 0 30px 10px ${p.color}`}} />
            <div style={{position: 'absolute', left: -2, bottom: 14, width: 4, height: 60 * pop, background: '#fff'}} />
            <div style={{position: 'absolute', left: shift, bottom: 74, translate: '-50% 0', scale: pop, opacity: Math.min(1, pop), whiteSpace: 'nowrap', background: 'rgba(8,16,36,.9)', border: `3px solid ${p.color}`, color: '#fff', fontSize: 34, fontWeight: 800, padding: '12px 24px', borderRadius: 14}}>{p.label}</div>
          </div>
        );
      }) : null}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: bars, background: '#000'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: bars, background: '#000'}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: title}}>
        <div style={{fontSize: 150, fontWeight: 900, color: '#fff', letterSpacing: interpolate(frame, [8, 100], [-4, 14]), textShadow: '0 8px 40px rgba(0,0,0,.8)'}}>사천 → 송파</div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 60, bottom: 70, opacity: Math.min(1, card), scale: card, transformOrigin: '0 100%', background: 'rgba(8,16,36,.92)', color: '#fff', fontSize: 58, fontWeight: 800, padding: '26px 48px', borderRadius: 24, border: '3px solid #00E5FF'}}>총 334km · 차로 약 4시간 9분</div>
      <div style={{position: 'absolute', right: 16, bottom: 10, fontSize: 18, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '4px 10px', borderRadius: 6, textAlign: 'right'}}>
        Sentinel-2 cloudless – https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017)<br />
        Terrain Tiles (Mapzen, AWS) · Route © OpenStreetMap contributors · OSRM
      </div>
    </AbsoluteFill>
  );
};

import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  AbsoluteFill, Easing, interpolate, spring, staticFile,
  useCurrentFrame, useDelayRender, useVideoConfig,
} from 'remotion';
import {loadFont} from '@remotion/google-fonts/NotoSansKR';
import {getLength, getPointAtLength} from '@remotion/paths';
import {createCity, pxToWorld, type City} from './city3d';

const {fontFamily} = loadFont('normal', {weights: ['500', '700', '900'], ignoreTooManyRequestsWarning: true});

type Spot = {x: number; y: number; visible: boolean};
type Place = {x: number; y: number; tag: string; name: string};

export type MapStoryV2Props = {
  mapImage: string;
  mapSize: {width: number; height: number};
  route: [number, number][]; // 지도 원본 px
  start: Place;
  stops: Place[];
  end: Place;
  distance: string;
  duration: string;
  credit: string;
};

export const mapStoryV2Defaults: MapStoryV2Props = {
  mapImage: 'map.png',
  mapSize: {width: 3840, height: 2160},
  route: [[3014,1681],[2993,1617],[2966,1543],[2940,1468],[2877,1297],[2828,1163],[2785,1029],[2683,1061],[2542,1106],[2422,1139],[2340,1133],[2273,1103],[2206,1061],[2148,1029],[2072,999],[1983,984],[1856,987],[1796,1014],[1684,1069],[1580,1125],[1468,1181],[1386,1215],[1349,1170],[1289,1073],[1225,976],[1185,880],[1140,738],[1100,611],[1066,522],[1029,432],[996,350]],
  start: {x: 3014, y: 1681, tag: '출발', name: '강남역'},
  stops: [
    {x: 2785, y: 1029, tag: '경유', name: '신논현역'},
    {x: 1684, y: 1069, tag: '경유', name: '고속터미널 부근'},
  ],
  end: {x: 996, y: 350, tag: '도착', name: '한강공원'},
  distance: '총 4.2km',
  duration: '도보 52분',
  credit: '건물: 국토교통부 GIS건물통합정보 · © OpenStreetMap contributors · OpenMapTiles · OpenFreeMap',
};

const INK = '#0E1A2B';
const BLUE = '#3D6BF5';
const RED = '#F0524B';
const GREEN = '#0FA47F';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const DRAW: [number, number] = [165, 400];

const drawAt = (frame: number) => interpolate(frame, DRAW, [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});

const Pin: React.FC<{x: number; y: number; place: Place; color: string; at: number; side?: boolean}> = ({x, y, place, color, at, side}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at) return null;
  const drop = spring({frame: frame - at, fps, config: {damping: 12}});
  const pop = spring({frame: frame - at - 7, fps, config: {damping: 13}});
  const ring = interpolate(frame - at, [6, 32], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <div style={{position: 'absolute', left: -60, top: -60, width: 120, height: 120, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${color}`, scale: ring, opacity: 1 - ring}} />
      <svg width={64} height={82} viewBox="0 0 64 82" style={{position: 'absolute', left: -32, top: -80, translate: `0 ${(drop - 1) * 90}px`, opacity: Math.min(1, drop * 3), filter: 'drop-shadow(0 6px 8px rgba(14,26,43,.35))'}}>
        <path d="M32 79C24 63 5 50 5 31a27 27 0 0 1 54 0c0 19-19 32-27 48Z" fill={color} stroke="#fff" strokeWidth={5} />
        <circle cx={32} cy={31} r={10} fill="#fff" />
      </svg>
      <div
        style={{
          position: 'absolute',
          ...(side ? {left: 52, top: -50, translate: '0 -50%', transformOrigin: '0 50%'} : {left: 0, bottom: 98, translate: '-50% 0', transformOrigin: '50% 100%'}),
          scale: pop,
          background: '#fff', color: INK, borderRadius: 20, padding: '14px 26px 16px',
          whiteSpace: 'nowrap', boxShadow: '0 10px 28px rgba(14,26,43,.28)',
        }}
      >
        <div style={{fontSize: 24, fontWeight: 700, color, lineHeight: 1.3}}>{place.tag}</div>
        <div style={{fontSize: 36, fontWeight: 900, lineHeight: 1.25}}>{place.name}</div>
        <div style={{position: 'absolute', width: 20, height: 20, background: '#fff', rotate: '45deg', ...(side ? {left: -8, top: 'calc(50% - 10px)'} : {bottom: -8, left: 'calc(50% - 10px)'})}} />
      </div>
    </div>
  );
};

export const MapStoryV2: React.FC<MapStoryV2Props> = ({mapImage, mapSize, route, start, stops, end, distance, duration, credit}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [city, setCity] = useState<City | null>(null);
  const [screen, setScreen] = useState<{pins: Spot[]; head: Spot} | null>(null);
  const [loading] = useState(() => delayRender('3D 도시 불러오기', {timeoutInMilliseconds: 120000}));

  const {d, length, path, stopFrames} = useMemo(() => {
    const last = route[route.length - 1];
    // 꺾이는 곳을 둥글게 잇는 경로 (지도 원본 px)
    let svg = `M ${route[0][0]} ${route[0][1]}`;
    for (let i = 1; i < route.length - 1; i++) {
      svg += ` Q ${route[i][0]} ${route[i][1]} ${(route[i][0] + route[i + 1][0]) / 2} ${(route[i][1] + route[i + 1][1]) / 2}`;
    }
    svg += ` L ${last[0]} ${last[1]}`;
    const len = getLength(svg);
    const samples = Array.from({length: 401}, (_, i) => getPointAtLength(svg, (i / 400) * len * 0.9999) ?? {x: last[0], y: last[1]});
    // 마커가 경유지에 가장 가까워지는 프레임
    const near = stops.map((s) => {
      let best = {f: DRAW[0], dist: Infinity};
      for (let f = DRAW[0]; f <= DRAW[1]; f++) {
        const q = samples[Math.round(drawAt(f) * 400)];
        const dist = Math.hypot(q.x - s.x, q.y - s.y);
        if (dist < best.dist) best = {f, dist};
      }
      return best.f;
    });
    return {d: svg, length: len, stopFrames: near, path: samples.map((q) => pxToWorld(q.x, q.y, mapSize))};
  }, [route, stops, mapSize]);

  useEffect(() => {
    let alive = true;
    let made: City | null = null;
    createCity({
      canvas: canvas.current!, width, height, path,
      mapUrl: staticFile(mapImage), groundUrl: staticFile('city3d/ground.jpg'), buildingsUrl: staticFile('city3d/buildings.bin'),
    }).then((c) => {
      made = c;
      if (!alive) return c.dispose();
      setCity(c);
      continueRender(loading);
    }).catch((e) => cancelRender(e));
    return () => {
      alive = false;
      made?.dispose();
    };
  }, [cancelRender, continueRender, height, loading, mapImage, path, width]);

  const progress = drawAt(frame);

  useLayoutEffect(() => {
    if (!city) return;
    const point = (t: number) => {
      const q = getPointAtLength(d, Math.min(1, Math.max(0, t)) * length * 0.9999) ?? {x: end.x, y: end.y};
      return pxToWorld(q.x, q.y, mapSize);
    };
    // 카메라: 구름 위 → 출발지 급강하 → 마커 추적 → 전체 조망
    const focus = point(0).multiplyScalar(0);
    for (let i = -6; i <= 6; i++) focus.addScaledVector(point(progress + i * 0.012), 1 / 13);
    const dive = interpolate(frame, [60, 160], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    const out = interpolate(frame, [408, 470], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const drift = interpolate(frame, [0, 160], [0, 1], clamp);
    const deg = Math.PI / 180;
    const followHeading = interpolate(progress, [0, 0.2, 0.45, 0.7, 1], [-14, -34, -48, -30, -12], {...clamp, easing: Easing.inOut(Easing.sin)});
    focus.lerp(pxToWorld(1920, 900, mapSize), 1 - dive).lerp(pxToWorld(1960, 1130, mapSize), out);
    city.render({
      pose: {
        target: focus,
        dist: mix(mix(5600 - drift * 500, 1250 + 250 * Math.sin(progress * Math.PI), dive), 4150, out),
        pitch: mix(mix(24, 42, dive), 60, out) * deg,
        heading: mix(mix(-38 + drift * 10, followHeading, dive), 0, out) * deg,
      },
      progress,
      time: frame / fps,
      clear: 1,
    });
    setScreen({pins: [start, ...stops, end].map((p) => city.project(pxToWorld(p.x, p.y, mapSize))), head: city.project(point(progress))});
  }, [city, d, end, fps, frame, length, mapSize, progress, start, stops]);

  const pin = (i: number, place: Place) => ({x: screen?.pins[i].x ?? 0, y: screen?.pins[i].y ?? 0, place});
  const seen = (i: number) => {
    const p = screen?.pins[i];
    return p !== undefined && p.visible && p.x > 90 && p.x < width - 90 && p.y > 130 && p.y < height + 20;
  };

  const title = interpolate(frame, [4, 20, 78, 92], [0, 1, 1, 0], clamp);
  const outro = spring({frame: frame - 458, fps, config: {damping: 15}});
  const pulse = 1 + 0.12 * Math.sin(frame / 5);

  return (
    <AbsoluteFill style={{backgroundColor: '#F2EFE9', fontFamily: `${fontFamily}, sans-serif`, overflow: 'hidden'}}>
      <canvas ref={canvas} width={width} height={height} style={{position: 'absolute', width, height}} />

      {screen && progress > 0 && progress < 1 ? (
        <div style={{position: 'absolute', left: screen.head.x, top: screen.head.y}}>
          <div style={{position: 'absolute', left: -42, top: -42, width: 84, height: 84, borderRadius: '50%', background: '#FFD43B', opacity: 0.35, scale: pulse}} />
          <div style={{position: 'absolute', left: -23, top: -23, width: 46, height: 46, boxSizing: 'border-box', borderRadius: '50%', background: '#FFD43B', border: `7px solid ${INK}`}} />
        </div>
      ) : null}
      {seen(0) ? <Pin {...pin(0, start)} color={RED} at={118} /> : null}
      {stops.map((p, i) => (seen(i + 1) ? <Pin key={p.name} {...pin(i + 1, p)} color={BLUE} at={stopFrames[i]} /> : null))}
      {seen(stops.length + 1) ? <Pin {...pin(stops.length + 1, end)} color={GREEN} at={DRAW[1]} side /> : null}

      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: title}}>
        <div style={{background: INK, color: '#fff', borderRadius: 36, padding: '36px 72px 42px', textAlign: 'center', translate: `0 ${(1 - title) * 24}px`, boxShadow: '0 20px 60px rgba(14,26,43,.4)'}}>
          <div style={{fontSize: 36, fontWeight: 700, color: '#FFD43B'}}>걸어서 가는 길</div>
          <div style={{fontSize: 92, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{start.name} → {end.name}</div>
        </div>
      </AbsoluteFill>

      <div style={{position: 'absolute', left: 60, bottom: 60, opacity: Math.min(1, outro), translate: `0 ${(1 - outro) * 80}px`, background: INK, color: '#fff', borderRadius: 32, padding: '26px 52px 32px', boxShadow: '0 16px 48px rgba(14,26,43,.4)'}}>
        <div style={{fontSize: 30, fontWeight: 700, color: '#FFD43B'}}>{start.name} → {end.name}</div>
        <div style={{fontSize: 76, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{distance} · {duration}</div>
      </div>

      <div style={{position: 'absolute', right: 20, bottom: 14, fontSize: 20, fontWeight: 500, color: INK, background: 'rgba(255,255,255,.88)', padding: '4px 12px', borderRadius: 8}}>{credit}</div>
    </AbsoluteFill>
  );
};

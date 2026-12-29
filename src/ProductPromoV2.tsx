import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {
  AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, spring,
  useCurrentFrame, useDelayRender, useVideoConfig,
} from 'remotion';
import {loadFont as loadSerif} from '@remotion/google-fonts/Hahmlet';
import {loadFont as loadSans} from '@remotion/google-fonts/IBMPlexSansKR';
import {createJar, type Jar} from './creamJar';

const serif = loadSerif('normal', {weights: ['500', '600'], ignoreTooManyRequestsWarning: true});
const sans = loadSans('normal', {weights: ['500', '600', '700'], ignoreTooManyRequestsWarning: true});

export type ProductPromoV2Props = {
  name: string;
  points: string[]; // 최대 3개
  listPrice: number;
  discount: number;
  salePrice: number;
  cta: string;
  showAdBadge: boolean;
};

export const productPromoV2Defaults: ProductPromoV2Props = {
  name: '데일리 수분 크림',
  points: ['24시간 보습', '민감성 테스트 완료', '식물 유래 성분'],
  listPrice: 29000,
  discount: 30,
  salePrice: 20300,
  cta: '지금 주문하기',
  showAdBadge: true,
};

const INK = '#0F3A40';
const PEACH = '#FFC9A3';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = {...clamp, easing: Easing.inOut(Easing.cubic)};
const out = {...clamp, easing: Easing.out(Easing.cubic)};
const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

// 장면 시작 프레임 (30fps)
const T = {points: 90, price: 240, cta: 360};
const POINT_GAP = 42;

// 아래에서 올라오는 글줄 (가려진 틀 안에서 등장)
const Rise: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  return (
    <div style={{overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em', ...style}}>
      <div style={{translate: `0 ${interpolate(f, [at, at + 20], [115, 0], out)}%`}}>{children}</div>
    </div>
  );
};

const Exit: React.FC<{length: number; children: React.ReactNode}> = ({length, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: interpolate(f, [length - 10, length], [1, 0], clamp)}}>{children}</AbsoluteFill>;
};

const Hook: React.FC<{name: string}> = ({name}) => {
  const words = name.split(' ');
  const lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : [name];
  return (
    <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 150}}>
      {lines.map((l, i) => (
        <Rise key={l} at={4 + i * 7}>
          <div style={{fontFamily: serif.fontFamily, fontWeight: 600, fontSize: 184, lineHeight: 1.22, letterSpacing: '-0.04em', color: INK, whiteSpace: 'nowrap'}}>{l}</div>
        </Rise>
      ))}
    </AbsoluteFill>
  );
};

const Points: React.FC<{points: string[]}> = ({points}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 1010}}>
      {points.slice(0, 3).map((p, i) => {
        const at = 8 + i * POINT_GAP;
        const draw = interpolate(f, [at + 8, at + 24], [1, 0], out);
        return (
          <div key={p} style={{display: 'flex', alignItems: 'center', gap: 36, height: 168}}>
            <svg width={68} height={68} viewBox="0 0 68 68" style={{flexShrink: 0, opacity: interpolate(f, [at, at + 6], [0, 1], clamp)}}>
              <circle cx={34} cy={34} r={31} fill="none" stroke={INK} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={draw} transform="rotate(-90 34 34)" />
              <path d="M20 35l10 10 19-21" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={interpolate(f, [at + 16, at + 28], [1.02, 0], out)} />
            </svg>
            <Rise at={at + 2}>
              <div style={{fontSize: 84, fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.035em', color: INK, whiteSpace: 'nowrap'}}>{p}</div>
            </Rise>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Price: React.FC<{listPrice: number; discount: number; salePrice: number}> = ({listPrice, discount, salePrice}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pct = Math.round(interpolate(f, [8, 34], [0, discount], out));
  // 정가에서 판매가로 내려가는 숫자
  const now = Math.round(interpolate(f, [38, 66], [listPrice, salePrice], out) / 100) * 100;
  const shown = f >= 66 ? salePrice : now;
  const land = spring({frame: f - 64, fps, config: {damping: 11, stiffness: 160}});
  return (
    <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 760, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 44, opacity: interpolate(f, [6, 14], [0, 1], clamp)}}>
        <div style={{fontSize: 120, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.2}}>{pct}% 할인</div>
        <div style={{position: 'relative', fontSize: 68, fontWeight: 500, color: '#B9D6D8', whiteSpace: 'nowrap'}}>
          {won(listPrice)}
          <div style={{position: 'absolute', left: -6, right: -6, top: '54%', height: 6, borderRadius: 3, background: PEACH, transformOrigin: '0 50%', scale: `${interpolate(f, [30, 42], [0, 1], out)} 1`}} />
        </div>
      </div>
      <div style={{fontSize: 268, fontWeight: 700, letterSpacing: '-0.055em', lineHeight: 1.16, color: PEACH, whiteSpace: 'nowrap', transformOrigin: '0 60%', opacity: interpolate(f, [34, 40], [0, 1], clamp), scale: f < 64 ? 0.94 : 0.94 + 0.06 * land}}>
        {shown.toLocaleString('ko-KR')}<span style={{fontSize: 132, letterSpacing: 0, marginLeft: 14}}>원</span>
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{name: string; salePrice: number; cta: string}> = ({name, salePrice, cta}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f - 14, fps, config: {damping: 13}});
  const beat = f > 34 ? Math.sin(((f - 34) / 24) * Math.PI * 2) : 0;
  return (
    <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 150}}>
      <Rise at={4}>
        <div style={{fontFamily: serif.fontFamily, fontWeight: 600, fontSize: 116, lineHeight: 1.3, letterSpacing: '-0.04em', color: INK, whiteSpace: 'nowrap'}}>{name}</div>
      </Rise>
      <Rise at={9}>
        <div style={{fontSize: 76, fontWeight: 700, lineHeight: 1.35, letterSpacing: '-0.03em', color: INK}}>{won(salePrice)}</div>
      </Rise>
      <div style={{alignSelf: 'flex-start', marginTop: 56, display: 'flex', alignItems: 'center', gap: 28, background: INK, color: '#fff', fontSize: 64, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1, padding: '40px 64px 42px 72px', borderRadius: 999, whiteSpace: 'nowrap', opacity: Math.min(1, pop * 2), scale: (0.8 + 0.2 * pop) * (1 + 0.022 * beat)}}>
        {cta}
        <svg width={56} height={44} viewBox="0 0 56 44" style={{translate: `${5 + 5 * beat}px 0`}}>
          <path d="M3 22h48M33 4l18 18-18 18" fill="none" stroke={PEACH} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const ProductPromoV2: React.FC<ProductPromoV2Props> = ({name, points, listPrice, discount, salePrice, cta, showAdBadge}) => {
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [jar, setJar] = useState<Jar | null>(null);
  const [loading] = useState(() => delayRender('제품 모형 준비'));

  const expected = Math.round((listPrice * (1 - discount / 100)) / 10) * 10;
  useEffect(() => {
    if (expected !== salePrice) console.warn(`판매가 확인 필요: 계산값 ${expected}원, 입력값 ${salePrice}원`);
  }, [expected, salePrice]);

  useEffect(() => {
    let made: Jar | null = null;
    let alive = true;
    Promise.all([serif.waitUntilDone(), sans.waitUntilDone()])
      .then(() => document.fonts.load(`600 100px ${serif.fontFamily}`, name))
      .then(() => {
        if (!alive) return;
        made = createJar(canvas.current!, width, height, name, serif.fontFamily);
        setJar(made);
        continueRender(loading);
      })
      .catch((e) => cancelRender(e));
    return () => {
      alive = false;
      made?.dispose();
    };
  }, [cancelRender, continueRender, height, loading, name, width]);

  const night = interpolate(frame, [T.price - 12, T.price + 14, T.cta - 12, T.cta + 14], [0, 1, 1, 0], io);

  useLayoutEffect(() => {
    if (!jar) return;
    const t = [0, T.points - 12, T.points + 16, T.price - 12, T.price + 18, T.cta - 12, T.cta + 18, durationInFrames];
    const key = (v: number[]) => interpolate(frame, t, v, io);
    const hits = [11, ...points.slice(0, 3).map((_, i) => T.points + 10 + i * POINT_GAP), T.price + 64, T.cta + 16];
    jar.render({
      drop: interpolate(frame, [0, 11], [1.5, 0], {...clamp, easing: Easing.in(Easing.quad)}) + (frame > 11 ? -0.07 * Math.sin((frame - 11) / 4.2) * Math.exp(-(frame - 11) / 14) : 0),
      lid: interpolate(frame, [T.points + 2, T.points + 40, T.price - 6, T.price + 22], [0, 1, 1, 0], io),
      spin: interpolate(frame, [0, 60], [-0.7, 0], out) + Math.sin(frame / 46) * 0.06,
      shiftX: key([430, 430, -430, -430, -560, -560, 450, 450]),
      shiftY: key([40, 40, 170, 170, 40, 40, 40, 40]),
      zoom: key([1.08, 1.16, 0.9, 0.95, 0.86, 0.92, 1.08, 1.14]),
      pitch: key([0.2, 0.2, 0.5, 0.46, 0.2, 0.2, 0.2, 0.22]),
      night,
      ripples: hits.map((h) => (frame - h) / fps),
    });
  }, [durationInFrames, fps, frame, jar, night, points]);

  const top = interpolateColors(night, [0, 1], ['#F1F7F5', '#0A3238']);
  const bottom = interpolateColors(night, [0, 1], ['#B5D9DA', '#14565D']);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${top} 0%, ${top} 32%, ${bottom} 100%)`, fontFamily: sans.fontFamily}}>
      <canvas ref={canvas} width={width} height={height} style={{position: 'absolute', width, height}} />
      <Sequence name="제품명" durationInFrames={T.points}><Exit length={T.points}><Hook name={name} /></Exit></Sequence>
      <Sequence name="핵심 포인트" from={T.points} durationInFrames={T.price - T.points}><Exit length={T.price - T.points}><Points points={points} /></Exit></Sequence>
      <Sequence name="할인 가격" from={T.price} durationInFrames={T.cta - T.price}><Exit length={T.cta - T.price}><Price listPrice={listPrice} discount={discount} salePrice={salePrice} /></Exit></Sequence>
      <Sequence name="주문 버튼" from={T.cta}><Cta name={name} salePrice={salePrice} cta={cta} /></Sequence>
      {showAdBadge ? (
        <div style={{position: 'absolute', right: 48, top: 44, fontSize: 26, fontWeight: 600, lineHeight: 1, padding: '10px 16px 11px', borderRadius: 8, color: interpolateColors(night, [0, 1], [INK, '#FFFFFF']), border: `2px solid ${interpolateColors(night, [0, 1], [INK, '#FFFFFF'])}`}}>광고</div>
      ) : null}
    </AbsoluteFill>
  );
};

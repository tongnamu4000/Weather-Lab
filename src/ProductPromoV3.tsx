import React, {useEffect} from 'react';
import {
  AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import {ProductDiscountCallout} from './product-discount-callout.element';
import {LikesCounter} from './likes-counter.element';
import {ModelsLockup} from './models-lockup.element';
import {OrbitLock} from './orbit-lock.element';
import {PolaroidPictures} from './polaroid-pictures.element';
import {REEL, ReelsFeed} from './reels-feed.element';
import {SiteCard} from './site-card.element';
import {SpeedLines} from './speed-lines.element';
import {loadFont as loadSerif} from '@remotion/google-fonts/Hahmlet';
import {loadFont as loadLatin} from '@remotion/google-fonts/LibreCaslonText';
import {loadFont as loadSans} from '@remotion/google-fonts/IBMPlexSansKR';

const {fontFamily: serif} = loadSerif('normal', {weights: ['500', '600'], ignoreTooManyRequestsWarning: true});
const {fontFamily: latin} = loadLatin('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: sans} = loadSans('normal', {weights: ['500', '600', '700'], ignoreTooManyRequestsWarning: true});

type IconName = 'moisture' | 'gentle' | 'plant' | 'drop' | 'tone';

export type ProductPromoV3Props = {
  brand: string;
  name: string;
  image: string;
  points: {text: string; photo: string; icon: IconName}[]; // 최대 3개
  likes: {total: number; names: string[]; note: string}; // 실제 좋아요 수를 넣으면 note도 출처·기준일로 교체
  models: {title: string; photos: string[]}; // 유명인을 넣을 때는 실제 사용 사실과 본인 허락 필요
  reels: {title: string[]; account: string};
  site: {title: string; url: string; note: string; button: string; buttonDone: string}; // 실제 주소를 넣으면 note는 빈칸으로
  metrics: {label: string; icon: IconName; before: number; after: number}[]; // 100점 기준
  metricsNote: string; // 실제 측정값으로 바꾸면 시험 기관·기간·인원으로 교체
  listPrice: number;
  discount: number;
  salePrice: number;
  cta: string;
  showAdBadge: boolean;
};

export const productPromoV3Defaults: ProductPromoV3Props = {
  brand: 'brighten',
  name: '데일리 수분 크림',
  image: 'brighten.PNG',
  points: [
    {text: '24시간 보습', photo: 'brighten_person1_woman_20s.png', icon: 'moisture'},
    {text: '민감성 테스트 완료', photo: 'brighten_person2_woman_40s50s.png', icon: 'gentle'},
    {text: '식물 유래 성분', photo: 'brighten_person3_man_30s.png', icon: 'plant'},
  ],
  likes: {total: 12345, names: Array.from({length: 17}, (_, i) => `예시 고객 ${String(i + 1).padStart(2, '0')}`), note: '예시 수치 · 실제 좋아요 수 아님'},
  models: {title: 'brighten 모델과 함께해요', photos: ['brighten_person1_woman_20s.png', 'brighten_person2_woman_40s50s.png', 'brighten_person3_man_30s.png']},
  reels: {title: ['영상으로', '먼저 만나요'], account: 'brighten'},
  site: {title: 'brighten 공식 사이트', url: 'brighten.example', note: '(예시 주소)', button: '방문하기', buttonDone: '방문 중'},
  metrics: [
    {label: '보습력', icon: 'drop', before: 40, after: 80},
    {label: '톤업', icon: 'tone', before: 50, after: 70},
  ],
  metricsNote: '예시 수치 · 실제 측정 결과 아님',
  listPrice: 29000,
  discount: 30,
  salePrice: 20300,
  cta: '지금 주문하기',
  showAdBadge: true,
};

const INK = '#33271A';
const IVORY = '#F1E8DB';
const GOLD = '#C39A4E';
const BRONZE = '#96560A';
const BEFORE = '#A89B8B';
const LIGHT_GOLD = '#F0CB86';
const RED = '#B93A22';
const NIGHT = '#241A12';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = {...clamp, easing: Easing.out(Easing.cubic)};
const io = {...clamp, easing: Easing.inOut(Easing.cubic)};
const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

// 장면 시작 프레임 (30fps)
const T = {points: 84, likes: 180, chart: 254, price: 334, models: 414, reels: 504, site: 594, cta: 684};
const OPEN = 18;
const POINT_GAP = 20;

// 병 모양을 본뜬, 네 모서리를 깎은 틀
const facet = (cx: number, cy: number, hw: number, hh: number, cut: number) =>
  [[-hw + cut, -hh], [hw - cut, -hh], [hw, -hh + cut], [hw, hh - cut], [hw - cut, hh], [-hw + cut, hh], [-hw, hh - cut], [-hw, -hh + cut]]
    .map(([x, y]) => `${(cx + x).toFixed(1)}px ${(cy + y).toFixed(1)}px`).join(', ');

// 다음 장면이 병 모양 틀로 열리며 나타남
const Facet: React.FC<{cx: number; cy: number; children: React.ReactNode}> = ({cx, cy, children}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, OPEN], [0.02, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return <AbsoluteFill style={f < OPEN ? {clipPath: `polygon(${facet(cx, cy, 2300 * t, 2700 * t, 620 * t)})`} : undefined}>{children}</AbsoluteFill>;
};

const Rise: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useCurrentFrame();
  return (
    <div style={{overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em'}}>
      <div style={{translate: `0 ${interpolate(f, [at, at + 20], [115, 0], out)}%`}}>{children}</div>
    </div>
  );
};

// 제품 사진 + 병 뒤에서 뻗는 속도선. 병 윤곽(573×900 기준)으로 오린 같은 사진을 선 위에 겹침
const BOTTLE = 'M194 316H384L421 377V737L377 800H199L155 737V377ZM215 240H362V318H215ZM203 171a87.5 87.5 0 1 0 175 0a87.5 87.5 0 1 0-175 0Z';
const BOTTLE_MASK = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 573 900" preserveAspectRatio="none"><path d="${BOTTLE}" fill="#000"/></svg>`)}")`;

const ProductShot: React.FC<{image: string; left: number; top: number; width: number; height: number; zoom: number; lines: {at: number; length: number; color: string}}> = ({image, left, top, width, height, zoom, lines}) => {
  const fill = {position: 'absolute', left: 0, top: 0, width, height} as const;
  const k = width / 573;
  return (
    <div style={{position: 'absolute', left, top, width, height, scale: zoom, transformOrigin: '50% 54%'}}>
      <Img src={staticFile(image)} style={fill} />
      <SpeedLines {...lines} width={width} height={height} cx={288 * k} cy={450 * k} rx={150 * k} ry={350 * k} />
      <Img src={staticFile(image)} style={{...fill, maskImage: BOTTLE_MASK, WebkitMaskImage: BOTTLE_MASK, maskSize: '100% 100%', WebkitMaskSize: '100% 100%'}} />
    </div>
  );
};

// 제품 사진을 화면 전체로 자연스럽게 확장
const Stage: React.FC<{image: string; from: number; to: number; length: number; lines?: {at: number; length: number}}> = ({image, from, to, length, lines = {at: 0, length: 0}}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, length], [from, to], clamp);
  const shine = interpolate(f, [14, 62], [-60, 160], io);
  const mask = 'linear-gradient(90deg, transparent 0, rgba(0,0,0,.35) 90px, #000 250px)';
  return (
    <AbsoluteFill style={{backgroundColor: IVORY, overflow: 'hidden'}}>
      <div style={{position: 'absolute', right: 0, top: 0, width: 800, height: 1080, overflow: 'hidden', maskImage: mask, WebkitMaskImage: mask}}>
        <ProductShot image={image} left={0} top={-88} width={800} height={1257} zoom={zoom} lines={{...lines, color: GOLD}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${shine - 16}%, rgba(255,250,235,.42) ${shine}%, transparent ${shine + 16}%)`}} />
      </div>
    </AbsoluteFill>
  );
};

// 금색 구슬이 돌다 부딪히면 브랜드 이름과 제품명이 등장
const Hook: React.FC<{brand: string; name: string; image: string}> = ({brand, name, image}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage image={image} from={1} to={1.05} length={T.points + OPEN} lines={{at: 26, length: 56}} />
      <OrbitLock cx={570} cy={540} outer={400} impactAt={26} coreColor={BRONZE} moonColor={GOLD} flashColor={GOLD}>
        <div style={{textAlign: 'center', color: INK, whiteSpace: 'nowrap'}}>
          <div style={{fontFamily: latin, fontWeight: 400, fontSize: 232, lineHeight: 1.1, letterSpacing: '0.005em'}}>{brand}</div>
          <div style={{width: 760, height: 5, margin: '42px auto 24px', background: GOLD, scale: `${interpolate(f, [34, 54], [0, 1], out)} 1`}} />
          <div style={{fontFamily: serif, fontWeight: 600, fontSize: 104, lineHeight: 1.25, letterSpacing: '-0.03em'}}>{name}</div>
        </div>
      </OrbitLock>
    </AbsoluteFill>
  );
};

// 선이 그려지며 나타나는 화장품 아이콘 (96×96)
const ICONS: Record<IconName, {line: string[]; fill: string}> = {
  // 물방울 속 시계: 24시간 보습
  moisture: {
    fill: 'M48 8C36 26 20 40 20 59a28 28 0 0 0 56 0C76 40 60 26 48 8Z',
    line: ['M48 8C36 26 20 40 20 59a28 28 0 0 0 56 0C76 40 60 26 48 8Z', 'M48 44v16l11 7'],
  },
  // 방패와 체크: 민감성 테스트 완료
  gentle: {
    fill: 'M48 8l32 11v25c0 21-13 35-32 44C29 79 16 65 16 44V19Z',
    line: ['M48 8l32 11v25c0 21-13 35-32 44C29 79 16 65 16 44V19Z', 'M33 47l11 11 20-22'],
  },
  // 새싹: 식물 유래 성분
  plant: {
    fill: 'M48 56C48 32 62 18 86 16c0 25-14 40-38 40ZM48 68C46 48 34 37 11 36c1 21 14 33 37 32Z',
    line: ['M48 90V56', 'M48 56C48 32 62 18 86 16c0 25-14 40-38 40Z', 'M48 68C46 48 34 37 11 36c1 21 14 33 37 32Z', 'M48 56l18-20'],
  },
  // 물방울: 보습력
  drop: {
    fill: 'M48 8C36 26 20 40 20 59a28 28 0 0 0 56 0C76 40 60 26 48 8Z',
    line: ['M48 8C36 26 20 40 20 59a28 28 0 0 0 56 0C76 40 60 26 48 8Z', 'M32 60c1 9 7 15 15 16'],
  },
  // 빛나는 반사: 톤업
  tone: {
    fill: 'M40 22c4 20 11 27 31 31-20 4-27 11-31 31-4-20-11-27-31-31 20-4 27-11 31-31Z',
    line: ['M40 22c4 20 11 27 31 31-20 4-27 11-31 31-4-20-11-27-31-31 20-4 27-11 31-31Z', 'M74 9c2 9 5 12 14 14-9 2-12 5-14 14-2-9-5-12-14-14 9-2 12-5 14-14Z'],
  },
};

const Icon: React.FC<{name: IconName; at: number; size: number}> = ({name, at, size}) => {
  const f = useCurrentFrame();
  const {line, fill} = ICONS[name];
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" style={{flexShrink: 0, opacity: interpolate(f, [at, at + 3], [0, 1], clamp)}}>
      <path d={fill} fill={LIGHT_GOLD} opacity={interpolate(f, [at + 12, at + 24], [0, 0.55], clamp)} />
      {line.map((d, i) => (
        <path key={d} d={d} fill="none" stroke={BRONZE} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={interpolate(f, [at + i * 5, at + 16 + i * 5], [1.01, 0], out)} />
      ))}
    </svg>
  );
};

// 인물 사진 3장이 폴라로이드로 놓이며 핵심 포인트를 하나씩 소개
const Points: React.FC<{points: ProductPromoV3Props['points']}> = ({points}) => {
  const enterAt = points.map((_, i) => 6 + i * POINT_GAP);
  return (
    <AbsoluteFill style={{backgroundColor: IVORY}}>
      <PolaroidPictures
        enterAt={enterAt}
        photos={points.map((p, i) => ({src: staticFile(p.photo), caption: p.text, icon: <Icon name={p.icon} at={enterAt[i] + 12} size={76} />}))}
      />
    </AbsoluteFill>
  );
};

const BAR = 640; // 100점 길이 (px)

// 사용 전후 비교 막대 (100점 기준, 0에서 시작)
const Chart: React.FC<Pick<ProductPromoV3Props, 'image' | 'metrics' | 'metricsNote'>> = ({image, metrics, metricsNote}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage image={image} from={1.05} to={1.09} length={T.price - T.chart + OPEN} />
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 150, color: INK}}>
        <Rise at={6}>
          <div style={{fontFamily: serif, fontWeight: 600, fontSize: 84, lineHeight: 1.3, letterSpacing: '-0.04em', whiteSpace: 'nowrap'}}>사용 전후 비교</div>
        </Rise>
        {metrics.map((m, i) => {
          const at = 8 + i * 8;
          return (
            <div key={m.label} style={{marginTop: i ? 40 : 34}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 14}}>
                <Icon name={m.icon} at={at} size={72} />
                <Rise at={at}><div style={{fontSize: 58, fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.03em'}}>{m.label}</div></Rise>
              </div>
              {([['사용 전', m.before, BEFORE], ['사용 후', m.after, BRONZE]] as const).map(([label, value, color], j) => {
                const grow = interpolate(f, [at + 5 + j * 6, at + 26 + j * 6], [0, 1], out);
                return (
                  <div key={label} style={{display: 'flex', alignItems: 'center', height: 62}}>
                    <div style={{width: 140, fontSize: 38, fontWeight: j ? 700 : 500, letterSpacing: '-0.02em', whiteSpace: 'nowrap', opacity: interpolate(f, [at + 4, at + 10], [0, 1], clamp)}}>{label}</div>
                    <div style={{width: (value / 100) * BAR * grow, height: 38, background: color, borderRadius: '0 4px 4px 0'}} />
                    <div style={{marginLeft: 18, fontSize: j ? 54 : 42, fontWeight: j ? 700 : 500, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', opacity: Math.min(1, grow * 4)}}>{Math.round(value * grow)}점</div>
                  </div>
                );
              })}
            </div>
          );
        })}
        <div style={{marginTop: 38, fontSize: 36, fontWeight: 600, letterSpacing: '-0.02em', whiteSpace: 'nowrap', opacity: interpolate(f, [8, 14], [0, 1], clamp)}}>{metricsNote} (100점 기준)</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Price: React.FC<Pick<ProductPromoV3Props, 'image' | 'listPrice' | 'discount' | 'salePrice'>> = ({image, listPrice, discount, salePrice}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pct = Math.round(interpolate(f, [8, 28], [0, discount], out));
  const now = Math.round(interpolate(f, [28, 48], [listPrice, salePrice], out) / 100) * 100;
  const land = spring({frame: f - 46, fps, config: {damping: 11, stiffness: 160}});
  const w = 500, h = 880;
  return (
    <AbsoluteFill style={{backgroundColor: NIGHT}}>
      <div style={{position: 'absolute', left: 110, top: 100, width: w, height: h, clipPath: `polygon(${facet(w / 2, h / 2, w / 2, h / 2, 96)})`}}>
        <ProductShot image={image} left={-50} top={-44} width={600} height={942} zoom={interpolate(f, [0, 110], [1.02, 1.09], clamp)} lines={{at: 44, length: 44, color: RED}} />
      </div>
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 740, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 56, marginBottom: 6}}>
          <div style={{transformOrigin: '50% 100%', scale: spring({frame: f - 6, fps, config: {damping: 11, stiffness: 170}})}}>
            <ProductDiscountCallout width={600} height={210} color={RED} fontSize={132} wiggleAt={[26, 54]}>{pct}% 할인</ProductDiscountCallout>
          </div>
          <div style={{position: 'relative', fontSize: 76, fontWeight: 500, opacity: interpolate(f, [8, 16], [0, 1], clamp), color: '#D8C8B4', whiteSpace: 'nowrap'}}>
            {won(listPrice)}
            <div style={{position: 'absolute', left: -6, right: -6, top: '54%', height: 6, background: LIGHT_GOLD, transformOrigin: '0 50%', scale: `${interpolate(f, [22, 32], [0, 1], out)} 1`}} />
          </div>
        </div>
        <div style={{fontSize: 276, fontWeight: 700, letterSpacing: '-0.055em', lineHeight: 1.16, color: LIGHT_GOLD, whiteSpace: 'nowrap', transformOrigin: '0 60%', opacity: interpolate(f, [26, 32], [0, 1], clamp), scale: f < 46 ? 0.94 : 0.94 + 0.06 * land}}>
          {(f >= 48 ? salePrice : now).toLocaleString('ko-KR')}<span style={{fontSize: 134, letterSpacing: 0, marginLeft: 14}}>원</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Cta: React.FC<Pick<ProductPromoV3Props, 'name' | 'image' | 'salePrice' | 'cta'>> = ({name, image, salePrice, cta}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f - 14, fps, config: {damping: 13}});
  const beat = f > 40 ? Math.sin(((f - 40) / 24) * Math.PI * 2) : 0;
  return (
    <AbsoluteFill>
      <Stage image={image} from={1.05} to={1} length={66} lines={{at: 12, length: 44}} />
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 150}}>
        <Rise at={8}>
          <div style={{fontFamily: serif, fontWeight: 600, fontSize: 122, lineHeight: 1.3, letterSpacing: '-0.04em', color: INK, whiteSpace: 'nowrap'}}>{name}</div>
        </Rise>
        <Rise at={13}>
          <div style={{fontSize: 80, fontWeight: 700, lineHeight: 1.35, letterSpacing: '-0.03em', color: INK}}>{won(salePrice)}</div>
        </Rise>
        <div style={{alignSelf: 'flex-start', marginTop: 56, opacity: Math.min(1, pop * 2), scale: (0.8 + 0.2 * pop) * (1 + 0.022 * beat), display: 'flex', alignItems: 'center', gap: 28, background: INK, color: '#fff', fontSize: 66, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1, padding: '42px 70px 44px 78px', whiteSpace: 'nowrap', clipPath: 'polygon(34px 0, calc(100% - 34px) 0, 100% 34px, 100% calc(100% - 34px), calc(100% - 34px) 100%, 34px 100%, 0 calc(100% - 34px), 0 34px)'}}>
          {cta}
          <svg width={56} height={44} viewBox="0 0 56 44" style={{translate: `${5 + 5 * beat}px 0`}}>
            <path d="M3 22h48M33 4l18 18-18 18" fill="none" stroke={LIGHT_GOLD} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 휴대폰 속에서 세로 홍보 영상 3편이 넘어가는 장면
const Reels: React.FC<Pick<ProductPromoV3Props, 'reels' | 'name' | 'image' | 'points' | 'listPrice' | 'discount' | 'salePrice'>> = ({reels, name, image, points, listPrice, discount, salePrice}) => {
  const f = useCurrentFrame();
  const model = points[0];
  const h = 1060, w = (h * 573) / 900;
  const top: React.CSSProperties = {position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.25, whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{backgroundColor: RED}}>
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 150}}>
        {reels.title.map((l, i) => (
          <Rise key={l} at={8 + i * 6}>
            <div style={{fontFamily: serif, fontWeight: 600, fontSize: 168, lineHeight: 1.24, letterSpacing: '-0.04em', color: '#fff', whiteSpace: 'nowrap'}}>{l}</div>
          </Rise>
        ))}
      </AbsoluteFill>
      <ReelsFeed
        left={1190}
        account={reels.account}
        caption={name}
        avatar={staticFile(image)}
        accent={RED}
        swipeAt={[28, 60]}
        likeAt={42}
        reels={[
          <ProductShot key="a" image={image} left={(REEL.width - w) / 2} top={-40} width={w} height={h} zoom={interpolate(f, [0, 40], [1, 1.06], clamp)} lines={{at: 8, length: 40, color: GOLD}} />,
          <React.Fragment key="b">
            <Img src={staticFile(model.photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '47% 50%', scale: interpolate(f, [26, 72], [1.1, 1.02], clamp)}} />
          </React.Fragment>,
          <AbsoluteFill key="c" style={{backgroundColor: NIGHT, color: '#fff'}}>
            <ProductShot image={image} left={0} top={318} width={REEL.width} height={741} zoom={1} lines={{at: 64, length: 44, color: RED}} />
            <div style={{...top, fontSize: 62}}>{discount}% 할인 <span style={{fontSize: 38, fontWeight: 500, color: '#D8C8B4', textDecoration: 'line-through'}}>{won(listPrice)}</span></div>
            <div style={{...top, top: 168, fontSize: 104, color: LIGHT_GOLD}}>{won(salePrice)}</div>
          </AbsoluteFill>,
        ]}
      />
    </AbsoluteFill>
  );
};

export const ProductPromoV3: React.FC<ProductPromoV3Props> = ({brand, name, image, points, likes, models, reels, site, metrics, metricsNote, listPrice, discount, salePrice, cta, showAdBadge}) => {
  const frame = useCurrentFrame();
  const expected = Math.round((listPrice * (1 - discount / 100)) / 10) * 10;
  useEffect(() => {
    if (expected !== salePrice) console.warn(`판매가 확인 필요: 계산값 ${expected}원, 입력값 ${salePrice}원`);
  }, [expected, salePrice]);
  const badge = (frame >= T.price + 11 && frame < T.models + 8) || (frame >= T.reels + 8 && frame < T.cta + 11) ? '#FFFFFF' : INK;
  return (
    <AbsoluteFill style={{backgroundColor: IVORY, fontFamily: `${sans}, sans-serif`}}>
      <Sequence name="제품명" durationInFrames={T.points + OPEN}><Hook brand={brand} name={name} image={image} /></Sequence>
      <Sequence name="핵심 포인트" from={T.points} durationInFrames={T.likes - T.points + OPEN}><Facet cx={360} cy={540}><Points points={points} /></Facet></Sequence>
      <Sequence name="좋아요" from={T.likes} durationInFrames={T.chart - T.likes + OPEN}><Facet cx={1400} cy={540}><AbsoluteFill style={{backgroundColor: IVORY}}><LikesCounter {...likes} label="좋아요" accent={RED} ink={INK} /></AbsoluteFill></Facet></Sequence>
      <Sequence name="보습력·톤업 차트" from={T.chart} durationInFrames={T.price - T.chart + OPEN}><Facet cx={1520} cy={540}><Chart image={image} metrics={metrics} metricsNote={metricsNote} /></Facet></Sequence>
      <Sequence name="할인 가격" from={T.price} durationInFrames={T.models - T.price + OPEN}><Facet cx={360} cy={540}><Price image={image} listPrice={listPrice} discount={discount} salePrice={salePrice} /></Facet></Sequence>
      <Sequence name="모델" from={T.models} durationInFrames={T.reels - T.models + OPEN}><Facet cx={960} cy={540}><ModelsLockup title={models.title} photos={models.photos.map((p) => staticFile(p))} accent={RED} ink={INK} background={LIGHT_GOLD} /></Facet></Sequence>
      <Sequence name="릴스 화면" from={T.reels} durationInFrames={T.site - T.reels + OPEN}><Facet cx={1300} cy={540}><Reels reels={reels} name={name} image={image} points={points} listPrice={listPrice} discount={discount} salePrice={salePrice} /></Facet></Sequence>
      <Sequence name="공식 사이트" from={T.site} durationInFrames={T.cta - T.site + OPEN}><Facet cx={960} cy={540}><SiteCard {...site} bio={name} image={staticFile(image)} accent={RED} ink={INK} link={BRONZE} background={NIGHT} /></Facet></Sequence>
      <Sequence name="주문 버튼" from={T.cta}><Facet cx={1490} cy={560}><Cta name={name} image={image} salePrice={salePrice} cta={cta} /></Facet></Sequence>
      {showAdBadge ? <div style={{position: 'absolute', right: 40, top: 38, fontSize: 26, fontWeight: 600, lineHeight: 1, padding: '10px 16px 11px', color: badge, background: badge === INK ? 'rgba(241,232,219,.88)' : undefined, border: `2px solid ${badge}`}}>광고</div> : null}
    </AbsoluteFill>
  );
};

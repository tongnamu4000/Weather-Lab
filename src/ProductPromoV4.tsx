// French Ade 미니파우치 & 스크런치 20초 광고 (에디토리얼)
import {BasicCaptions} from './basic-captions.element';
import type {Caption} from '@remotion/captions';
import {Audio} from '@remotion/media';
import {loadFont as loadSans} from '@remotion/google-fonts/GothicA1';
import {loadFont as loadBrand} from '@remotion/google-fonts/InstrumentSerif';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {wipe} from '@remotion/transitions/wipe';
import React, {useEffect} from 'react';
import {AbsoluteFill, Easing, Freeze, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {LikesCounter} from './likes-counter.element';
import promoCaptions from './promoV4Captions.json';
import {OrbitLock} from './orbit-lock.element';
import {ProductDiscountCallout} from './product-discount-callout.element';
import {REEL, ReelsFeed} from './reels-feed.element';
import {SiteCard} from './site-card.element';
import {SpeedLines} from './speed-lines.element';

const {fontFamily: sans} = loadSans('normal', {weights: ['300', '500', '800', '900'], ignoreTooManyRequestsWarning: true});
const {fontFamily: serif} = loadBrand('normal', {weights: ['400'], subsets: ['latin']});

// 제품에서 가져온 색: 검정, 은색, 하늘색 + 강조 노랑
const INK = '#101114';
const SILVER = '#E3E6E9';
const SKY = '#9CCBF3';
const YELLOW = '#FFE03D';
const HEART = '#D8343C';

export type ProductPromoV4Props = {
  brand: string;
  products: [string, string];
  points: {craft: string[]; material: string[]; durability: string[]; finish: string[]};
  listPrice: number;
  discount: number;
  salePrice: number;
  cta: string;
  likes: {total: number; names: string[]; note: string};
  unit: string; // 가격 기준
  celebs: {title: string[]; note: string; photo: string}; // 공개용은 사용 사실과 허락 확인 후 사용
  reelsTitle: string[];
  site: {title: string; url: string; note: string; button: string; buttonDone: string};
  showAdBadge: boolean;
};

export const productPromoV4Defaults: ProductPromoV4Props = {
  brand: 'French Ade',
  products: ['미니파우치', '스크런치'],
  points: {
    craft: ['명장이 수제로', '만든 제품'],
    material: ['고급스럽고', '세련된 소재'],
    durability: ['실사용 내구성', '테스트 완료'],
    finish: ['디테일한', '마감처리'],
  },
  listPrice: 29000,
  discount: 30,
  salePrice: 20300,
  cta: '지금 주문하기',
  likes: {total: 12345, names: Array.from({length: 17}, (_, i) => `예시 고객 ${String(i + 1).padStart(2, '0')}`), note: '예시 수치 · 실제 좋아요 수 아님'},
  unit: '제품 1개 가격',
  celebs: {title: ['셀럽과', '함께'], note: '테스트용 화면 · 실제 사용·추천 아님', photo: 'karina.png'},
  reelsTitle: ['영상으로', '먼저 만나요'],
  site: {title: 'French Ade 공식 사이트', url: 'frenchade.example', note: '(예시 주소)', button: '방문하기', buttonDone: '방문 중'},
  showAdBadge: true,
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = {...clamp, easing: Easing.out(Easing.cubic)};
const slow = {...clamp, easing: Easing.inOut(Easing.cubic)}; // 제품 이동: 천천히 출발하고 천천히 멈춤
const file = (n: string) => staticFile(`french-ade/${n}`);
const won = (n: number) => n.toLocaleString('ko-KR');

// 장면 길이(프레임). 합계에서 전환 9번을 빼면 600
const WIPE = 10;
const LEN = {hook: 84, pouch: 62, scrunchie: 62, stack: 88, price: 80, likes: 58, celebs: 58, reels: 66, site: 58, cta: 74};
const STACK_SPEED = 0.8; // 사진이 쌓이는 구간만 80% 속도

// 안쪽 요소를 더 빠르게 재생
const Speed: React.FC<{rate: number; children: React.ReactNode}> = ({rate, children}) => <Freeze frame={useCurrentFrame() * rate}>{children}</Freeze>;

// 제목: spring으로 등장
const Title: React.FC<{at?: number; size: number; color?: string; weight?: number; family?: string; children: React.ReactNode}> = ({at = 0, size, color = INK, weight = 900, family, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - at, fps, config: {damping: 13, stiffness: 150}});
  return (
    <div style={{fontFamily: family, fontSize: size, fontWeight: weight, color, lineHeight: 1.16, letterSpacing: '-0.05em', whiteSpace: 'nowrap', transformOrigin: '0 100%', opacity: Math.min(1, p * 2), translate: `0 ${(1 - p) * size * 0.6}px`, scale: 0.86 + 0.14 * p}}>{children}</div>
  );
};

const Hook: React.FC<Pick<ProductPromoV4Props, 'brand' | 'products'>> = ({brand, products}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 32], [1060, 0], slow);
  return (
    <AbsoluteFill style={{backgroundColor: SKY}}>
      <div style={{position: 'absolute', left: 920, top: 0, width: 1000, height: 1080, overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, #000 160px)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 160px)'}}>
        <SpeedLines color="#FFFFFF" width={1000} height={1080} cx={510} cy={540} rx={400} ry={430} at={28} length={56} opacity={0.95} />
      </div>
      <Img src={file('cut-pouch1.png')} style={{position: 'absolute', left: 1000, top: 110, width: 850, height: 860, objectFit: 'contain', translate: `${x}px 0`, rotate: `${interpolate(f, [0, 32], [14, 0], slow)}deg`}} />
      <OrbitLock cx={490} cy={540} outer={350} impactAt={26} coreColor={INK} moonColor="#FFFFFF" flashColor="#FFFFFF">
        <div style={{textAlign: 'center', whiteSpace: 'nowrap', color: INK}}>
          <div style={{fontFamily: serif, fontSize: 218, lineHeight: 1.05, letterSpacing: '-0.03em'}}>{brand}</div>
          <div style={{fontSize: 76, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1.3, marginTop: 26}}>{products.join(' & ')}</div>
        </div>
      </OrbitLock>
    </AbsoluteFill>
  );
};

// 잡지 왼쪽 면 전체 사진 + 오른쪽 면 제목
const PouchPage: React.FC<{title: string; lines: string[]}> = ({title, lines}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: SILVER}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1080, overflow: 'hidden', translate: `${interpolate(f, [0, 30], [-1000, 0], slow)}px 0`}}>
        <Img src={file('pouchsize1.jpg')} style={{width: 1080, height: 1080, scale: interpolate(f, [0, 62], [1.1, 1.02], clamp), transformOrigin: '30% 70%'}} />
      </div>
      <div style={{position: 'absolute', left: 1080, top: 96}}>
        <Title at={8} size={164}>{title}</Title>
      </div>
      <div style={{position: 'absolute', left: 1084, top: 340}}>
        {lines.map((l, i) => <Title key={l} at={16 + i * 4} size={88} weight={500}>{l}</Title>)}
      </div>
      <div style={{position: 'absolute', left: 1080, bottom: 0, width: 840, height: 440, overflow: 'hidden', translate: `0 ${interpolate(f, [6, 36], [460, 0], slow)}px`}}>
        <Img src={file('pouch3.jpg')} style={{position: 'absolute', left: 0, top: -210, width: 840, height: 840}} />
      </div>
    </AbsoluteFill>
  );
};

// 아래쪽에 정사각 사진 4장이 끝까지 이어지는 면
const ScrunchiePage: React.FC<{title: string; lines: string[]}> = ({title, lines}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: SKY}}>
      <div style={{position: 'absolute', left: 90, top: 150}}>
        <Title at={6} size={250}>{title}</Title>
      </div>
      <div style={{position: 'absolute', left: 1180, top: 176}}>
        {lines.map((l, i) => <Title key={l} at={14 + i * 4} size={110} weight={500}>{l}</Title>)}
      </div>
      {['pskrunb.jpg', 'skrun3.jpg', 'pskrun36.jpg', 'skrun1.jpg'].map((n, i) => (
        <div key={n} style={{position: 'absolute', left: i * 480, top: 560, width: 480, height: 520, overflow: 'hidden', translate: `0 ${interpolate(f, [i * 4, 28 + i * 4], [540, 0], slow)}px`}}>
          <Img src={file(n)} style={{width: '100%', height: '100%', objectFit: 'cover', scale: 1.06}} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

const CARDS = [
  {n: 'pouch.jpg', r: -7, x: -36, y: 18},
  {n: 'skrun2.jpg', r: 5, x: 30, y: -16},
  {n: 'pskrun1.jpg', r: -3, x: -14, y: 10},
  {n: 'pouchsize.jpg', r: 7, x: 34, y: 20},
  {n: 'pskrun34.jpg', r: -5, x: -24, y: -10},
  {n: 'pouch2.jpg', r: 2, x: 6, y: 4},
];

const StackPage: React.FC<{groups: string[][]}> = ({groups}) => {
  const f = useCurrentFrame() * STACK_SPEED;
  const size = 780;
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <div style={{position: 'absolute', left: 110, top: 0, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 70}}>
        {groups.map((lines, g) => (
          <div key={lines[0]}>
            {lines.map((l, i) => <Title key={l} at={6 + g * 24 + i * 4} size={g ? 124 : 124} color={g ? SKY : '#FFFFFF'}>{l}</Title>)}
          </div>
        ))}
      </div>
      {CARDS.map((c, i) => {
        const at = 2 + i * 8;
        const p = interpolate(f, [at, at + 16], [0, 1], slow);
        return (
          <div key={c.n} style={{position: 'absolute', left: 1010 + c.x, top: 150 + c.y, width: size, height: size, boxSizing: 'border-box', border: '18px solid #fff', boxShadow: '0 18px 40px rgba(0,0,0,.35)', translate: `0 ${(1 - p) * -1080}px`, rotate: `${c.r + (1 - p) * 16}deg`}}>
            <Img src={file(c.n)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const PricePage: React.FC<Pick<ProductPromoV4Props, 'listPrice' | 'discount' | 'salePrice' | 'unit'>> = ({listPrice, discount, salePrice, unit}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pct = Math.round(interpolate(f, [8, 26], [0, discount], out));
  const now = Math.round(interpolate(f, [22, 42], [listPrice, salePrice], out) / 100) * 100;
  return (
    <AbsoluteFill style={{backgroundColor: SILVER, color: INK}}>
      <div style={{position: 'absolute', left: 120, top: 130, transformOrigin: '50% 100%', scale: spring({frame: f - 6, fps, config: {damping: 11, stiffness: 170}})}}>
        <ProductDiscountCallout width={620} height={214} color={INK} textColor={YELLOW} fontSize={134} wiggleAt={[26, 50]}>{pct}% 할인</ProductDiscountCallout>
      </div>
      <div style={{position: 'absolute', left: 820, top: 190, fontSize: 84, fontWeight: 300, letterSpacing: '-0.04em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: interpolate(f, [8, 14], [0, 1], clamp)}}>
        {won(listPrice)}원
        <div style={{position: 'absolute', left: -8, right: -8, top: '46%', height: 6, background: INK, transformOrigin: '0 50%', scale: `${interpolate(f, [20, 30], [0, 1], out)} 1`}} />
      </div>
      <div style={{position: 'absolute', left: 96, top: 500, display: 'flex', alignItems: 'baseline', fontWeight: 300, fontSize: 400, letterSpacing: '-0.065em', lineHeight: 1, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', opacity: interpolate(f, [18, 24], [0, 1], clamp)}}>
        {won(f >= 42 ? salePrice : now)}
        <span style={{fontSize: 150, fontWeight: 500, letterSpacing: 0, marginLeft: 34}}>원</span>
      </div>
      <div style={{position: 'absolute', left: 120, top: 920, fontSize: 68, fontWeight: 500, letterSpacing: '-0.04em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: interpolate(f, [18, 24], [0, 1], clamp)}}>{unit}</div>
      <Img src={file('cut-skrun3.png')} style={{position: 'absolute', left: 1370, top: 60, width: 500, height: 480, objectFit: 'contain', translate: `${interpolate(f, [0, 32], [700, 0], slow)}px 0`, rotate: `${interpolate(f, [0, 32], [60, 0], slow)}deg`}} />
    </AbsoluteFill>
  );
};

// 사진 한 장을 세로 띠 4개로 나눠 위아래에서 맞물리게 등장. 사진 자체는 바꾸지 않음
const STRIPS = 4;
const PHOTO = {w: 912, h: 1080, zoom: 2, x: -28, y: -8}; // 원본 521×544의 흰 테두리를 잘라낸 위치

const CelebPage: React.FC<{celebs: ProductPromoV4Props['celebs']}> = ({celebs}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const w = PHOTO.w / STRIPS;
  const heart = spring({frame: f - 30, fps, config: {damping: 10, stiffness: 170}});
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      {Array.from({length: STRIPS}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: i * w, top: 0, width: w + (i < STRIPS - 1 ? 1 : 0), height: PHOTO.h, overflow: 'hidden', translate: `0 ${interpolate(f, [i * 2, 22 + i * 2], [i % 2 ? 1080 : -1080, 0], slow)}px`}}>
          <Img src={staticFile(celebs.photo)} style={{position: 'absolute', left: PHOTO.x - i * w, top: PHOTO.y, width: 521 * PHOTO.zoom, height: 544 * PHOTO.zoom, maxWidth: 'none'}} />
        </div>
      ))}
      <div style={{position: 'absolute', left: 990, top: 90}}>
        {celebs.title.map((l, i) => <Title key={l} at={8 + i * 4} size={170} color="#fff">{l}</Title>)}
      </div>
      <Img src={file('cut-pskrunb.png')} style={{position: 'absolute', left: 1310, top: 400, width: 520, height: 520, objectFit: 'contain', translate: `${interpolate(f, [4, 34], [700, 0], slow)}px 0`, rotate: `${interpolate(f, [4, 34], [150, 0], slow)}deg`}} />
      <svg viewBox="0 0 24 24" style={{position: 'absolute', left: 1090, top: 590, width: 150, height: 150, scale: heart, rotate: '-10deg'}}>
        <path fill={HEART} d="M12 21S2.5 15.2 2.5 8.6A5.1 5.1 0 0 1 12 6a5.1 5.1 0 0 1 9.5 2.6C21.5 15.2 12 21 12 21Z" />
      </svg>
      <div style={{position: 'absolute', left: 994, top: 972, fontSize: 40, fontWeight: 500, letterSpacing: '-0.02em', color: '#fff', whiteSpace: 'nowrap', opacity: interpolate(f, [4, 10], [0, 1], clamp)}}>{celebs.note}</div>
    </AbsoluteFill>
  );
};

const ReelsPage: React.FC<Pick<ProductPromoV4Props, 'reelsTitle' | 'brand' | 'products' | 'discount' | 'salePrice' | 'unit'>> = ({reelsTitle, brand, products, discount, salePrice, unit}) => {
  const f = useCurrentFrame();
  const photo = (n: string, a: number, pos: string) => <Img src={file(n)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, scale: interpolate(f, [a, a + 34], [1.12, 1.02], clamp)}} />;
  return (
    <AbsoluteFill style={{backgroundColor: SILVER}}>
      <div style={{position: 'absolute', left: 110, top: 0, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {reelsTitle.map((l, i) => <Title key={l} at={6 + i * 4} size={190}>{l}</Title>)}
      </div>
      <ReelsFeed
        left={1240}
        account={brand}
        caption={products.join(' & ')}
        avatar={file('pskrunb.jpg')}
        accent={HEART}
        swipeAt={[20, 44]}
        likeAt={30}
        reels={[
          <React.Fragment key="a">{photo('pouchsize1.jpg', 0, '26% 50%')}</React.Fragment>,
          <React.Fragment key="b">{photo('skrun3.jpg', 20, '62% 50%')}</React.Fragment>,
          <AbsoluteFill key="c" style={{backgroundColor: SKY, color: INK, textAlign: 'center', whiteSpace: 'nowrap'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 92, fontSize: 82, fontWeight: 900, letterSpacing: '-0.05em'}}>{discount}% 할인</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 200, fontSize: 118, fontWeight: 300, letterSpacing: '-0.06em'}}>{won(salePrice)}<span style={{fontSize: 56, fontWeight: 500}}>원</span></div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 344, fontSize: 38, fontWeight: 500, letterSpacing: '-0.03em'}}>{unit}</div>
            <Img src={file('cut-pouch1.png')} style={{position: 'absolute', left: 20, top: 380, width: REEL.width - 40, height: 440, objectFit: 'contain'}} />
          </AbsoluteFill>,
        ]}
      />
    </AbsoluteFill>
  );
};

const CtaPage: React.FC<Pick<ProductPromoV4Props, 'brand' | 'salePrice' | 'cta' | 'unit'>> = ({brand, salePrice, cta, unit}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f - 12, fps, config: {damping: 13}});
  const beat = f > 30 ? Math.sin(((f - 30) / 24) * Math.PI * 2) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: SKY, color: INK}}>
      <div style={{position: 'absolute', left: 110, top: 120}}>
        <Title at={4} size={190} family={serif} weight={400}>{brand}</Title>
      </div>
      <div style={{position: 'absolute', left: 104, top: 370, fontSize: 210, fontWeight: 300, letterSpacing: '-0.065em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: interpolate(f, [8, 14], [0, 1], clamp)}}>
        {won(salePrice)}<span style={{fontSize: 90, fontWeight: 500, letterSpacing: 0, marginLeft: 18}}>원</span>
      </div>
      <div style={{position: 'absolute', left: 116, top: 600, fontSize: 48, fontWeight: 500, letterSpacing: '-0.04em', lineHeight: 1.1, whiteSpace: 'nowrap', opacity: interpolate(f, [8, 14], [0, 1], clamp)}}>{unit}</div>
      <div style={{position: 'absolute', left: 110, top: 690, padding: '52px 76px 54px', backgroundColor: INK, borderRadius: 999, color: YELLOW, fontSize: 124, fontWeight: 900, letterSpacing: '-0.05em', lineHeight: 1, whiteSpace: 'nowrap', opacity: Math.min(1, pop * 2), scale: (0.8 + 0.2 * pop) * (1 + 0.02 * beat)}}>{cta}</div>
      <Img src={file('cut-pouch1.png')} style={{position: 'absolute', left: 1130, top: 60, width: 640, height: 620, objectFit: 'contain', translate: `${interpolate(f, [0, 32], [860, 0], slow)}px 0`}} />
      <Img src={file('cut-pskrunb.png')} style={{position: 'absolute', left: 1050, top: 660, width: 400, height: 400, objectFit: 'contain', translate: `0 ${interpolate(f, [4, 36], [480, 0], slow)}px`, rotate: `${interpolate(f, [4, 36], [-90, 0], slow)}deg`}} />
      <Img src={file('cut-skrun1.png')} style={{position: 'absolute', left: 1470, top: 640, width: 400, height: 400, objectFit: 'contain', translate: `0 ${interpolate(f, [8, 40], [480, 0], slow)}px`, rotate: `${interpolate(f, [8, 40], [90, 0], slow)}deg`}} />
    </AbsoluteFill>
  );
};

// 하단 자막: 문구와 시간은 promoV4Captions.json에서 수정
const CAPTIONS: Caption[] = promoCaptions;
const CAPTION_X: Record<number, number> = {5: 1392, 6: 456, 9: 557}; // 좋아요·셀럽·주문 장면은 화면 글자와 제품을 피해 배치

const Captions: React.FC = () => {
  const {fps} = useVideoConfig();
  const ms = (useCurrentFrame() / fps) * 1000 + 1; // 1ms: 프레임 시간 반올림 보정
  const i = CAPTIONS.findIndex((c) => ms >= c.startMs && ms < c.endMs);
  if (i < 0) return null;
  return (
    <div style={{position: 'absolute', left: CAPTION_X[i] ?? 960, bottom: 40, translate: '-50% 0', padding: '17px 34px 18px', borderRadius: 999, backgroundColor: INK, color: '#fff', fontSize: 50, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, whiteSpace: 'nowrap'}}>{CAPTIONS[i].text}</div>
  );
};

export const ProductPromoV4: React.FC<ProductPromoV4Props> = (p) => {
  const expected = Math.round((p.listPrice * (1 - p.discount / 100)) / 10) * 10;
  useEffect(() => {
    if (expected !== p.salePrice) console.warn(`판매가 확인 필요: 계산값 ${expected}원, 입력값 ${p.salePrice}원`);
  }, [expected, p.salePrice]);
  const scenes: [string, number, React.ReactNode][] = [
    ['첫 화면', LEN.hook, <Hook brand={p.brand} products={p.products} />],
    ['미니파우치', LEN.pouch, <PouchPage title={p.products[0]} lines={p.points.craft} />],
    ['스크런치', LEN.scrunchie, <ScrunchiePage title={p.products[1]} lines={p.points.material} />],
    ['사진 쌓기 (80% 속도)', LEN.stack, <StackPage groups={[p.points.durability, p.points.finish]} />],
    ['할인 가격', LEN.price, <PricePage listPrice={p.listPrice} discount={p.discount} salePrice={p.salePrice} unit={p.unit} />],
    ['좋아요', LEN.likes, <AbsoluteFill style={{backgroundColor: SKY}}><LikesCounter {...p.likes} label="좋아요" accent={HEART} ink={INK} tones={[INK, '#8E979F', '#4E86B8']} settleAt={32} /></AbsoluteFill>],
    ['셀럽 (테스트용)', LEN.celebs, <CelebPage celebs={p.celebs} />],
    ['릴스 화면', LEN.reels, <ReelsPage reelsTitle={p.reelsTitle} brand={p.brand} products={p.products} discount={p.discount} salePrice={p.salePrice} unit={p.unit} />],
    ['공식 사이트', LEN.site, <Speed rate={1.55}><SiteCard {...p.site} bio={p.products.join(' & ')} image={file('pouch1.jpg')} accent={HEART} ink={INK} link="#2B6CA3" background={INK} /></Speed>],
    ['주문 버튼', LEN.cta, <CtaPage brand={p.brand} salePrice={p.salePrice} cta={p.cta} unit={p.unit} />],
  ];
  return (
    <AbsoluteFill style={{backgroundColor: SILVER, fontFamily: `'${sans}', sans-serif`}}>
      <TransitionSeries>
        {scenes.flatMap(([name, length, node], i) => [
          ...(i ? [<TransitionSeries.Transition key={`${name}-wipe`} presentation={wipe({direction: 'from-left'})} timing={linearTiming({durationInFrames: WIPE, easing: Easing.inOut(Easing.cubic)})} />] : []),
          <TransitionSeries.Sequence key={name} name={name} durationInFrames={length}>{node}</TransitionSeries.Sequence>,
        ])}
      </TransitionSeries>
      <Audio name="내 목소리 내레이션" src={file('my-voice-summary.mp3')} />
      <BasicCaptions
        captions={[
          {
            text: '28',
            startMs: 600,
            endMs: 1040,
            timestampMs: 820,
            confidence: null,
          },
          {
            text: ' Rels',
            startMs: 1040,
            endMs: 1300,
            timestampMs: 1170,
            confidence: null,
          },
          {
            text: ' of',
            startMs: 1300,
            endMs: 1460,
            timestampMs: 1380,
            confidence: null,
          },
          {
            text: ' Yamita.',
            startMs: 1460,
            endMs: 2000,
            timestampMs: 1730,
            confidence: null,
          },
          {
            text: ' Suje',
            startMs: 2680,
            endMs: 3080,
            timestampMs: 2880,
            confidence: null,
          },
          {
            text: ' Bini',
            startMs: 3080,
            endMs: 3420,
            timestampMs: 3250,
            confidence: null,
          },
          {
            text: ' Pao',
            startMs: 3420,
            endMs: 3680,
            timestampMs: 3550,
            confidence: null,
          },
          {
            text: ' Chua,',
            startMs: 3680,
            endMs: 4160,
            timestampMs: 3920,
            confidence: null,
          },
          {
            text: ' Celion',
            startMs: 4460,
            endMs: 4820,
            timestampMs: 4640,
            confidence: null,
          },
          {
            text: ' Dense',
            startMs: 4820,
            endMs: 5240,
            timestampMs: 5030,
            confidence: null,
          },
          {
            text: ' Crunch.',
            startMs: 5240,
            endMs: 5680,
            timestampMs: 5460,
            confidence: null,
          },
          {
            text: ' The',
            startMs: 6140,
            endMs: 6900,
            timestampMs: 6520,
            confidence: null,
          },
        ]}
        durationInFrames={600}
      />
      <Captions />
      {p.showAdBadge ? <div style={{position: 'absolute', right: 36, top: 32, padding: '9px 15px 8px', backgroundColor: '#fff', color: INK, fontSize: 26, fontWeight: 800, lineHeight: 1}}>광고</div> : null}
    </AbsoluteFill>
  );
};

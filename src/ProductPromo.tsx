import {loadFont as loadSerif} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont} from '@remotion/google-fonts/NotoSansKR';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {wipe} from '@remotion/transitions/wipe';
import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const {fontFamily} = loadFont('normal', {
	weights: ['500', '700', '900'],
	ignoreTooManyRequestsWarning: true,
});
const {fontFamily: serif} = loadSerif('normal', {weights: ['700'], subsets: ['latin']});

const BG = '#F2F1EE';
// second tone so that the wipe edge is visible
const BG_ALT = '#E3DED5';
const INK = '#111111';
const RED = '#C9302C';

export type ProductPromoProps = {
	name: string;
	image: string;
	points: string[];
	listPrice: number;
	discount: number;
	salePrice: number;
	cta: string;
};

export const productPromoDefaults: ProductPromoProps = {
	name: 'FrenchAde 미니파우치',
	image: '제품.png',
	points: ['고급소재 사용', '세련된 컬러', '기분좋은 촉감'],
	listPrice: 290000,
	discount: 90,
	salePrice: 29000,
	cta: '지금 주문하기',
};

// slow start, slow stop
const ease = (frame: number, from: number, to: number, start = 0, end = 60) =>
	interpolate(frame, [start, end], [from, to], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.cubic),
	});

const useSpring = (delay = 0, damping = 200, duration = 24) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping}, durationInFrames: duration});
};

// same side margins on every scene, numbers aligned to one left edge
const FRAME: React.CSSProperties = {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '0 160px'};

// won amount with a smaller unit
const Amount: React.FC<{value: number; size: number; strike?: boolean}> = ({value, size, strike}) => (
	<span style={{position: 'relative', display: 'inline-block', fontSize: size, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
		{value.toLocaleString('ko-KR')}
		<span style={{fontSize: Math.max(32, size * 0.45), marginLeft: size * 0.06}}>원</span>
		{strike ? <span style={{position: 'absolute', left: 0, right: 0, top: '52%', height: Math.max(3, size * 0.07), background: 'currentColor'}} /> : null}
	</span>
);

// square product photo, `zoom` crops toward `origin`
const Photo: React.FC<{image: string; size: number; zoom?: number; origin?: string}> = ({image, size, zoom = 1, origin = 'center'}) => (
	<div style={{width: size, height: size, overflow: 'hidden', borderRadius: 28, boxShadow: '0 30px 70px rgba(0,0,0,.22)', flexShrink: 0}}>
		<Img src={staticFile(image)} style={{width: '100%', height: '100%', objectFit: 'cover', scale: zoom, transformOrigin: origin}} />
	</div>
);

// title enters with spring()
const Brand: React.FC<{text: string; size: number; delay?: number}> = ({text, size, delay = 0}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = spring({frame: frame - delay, fps, config: {damping: 10, stiffness: 100}});
	return (
		<div style={{fontWeight: 700, fontSize: size, lineHeight: 1.2, whiteSpace: 'nowrap', opacity: Math.min(1, pop * 2), translate: `0 ${(1 - pop) * size}px`, scale: interpolate(pop, [0, 1], [0.8, 1])}}>
			<span style={{fontFamily: serif}}>{text}</span>
		</div>
	);
};

const Hero: React.FC<ProductPromoProps> = ({name, image}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={FRAME}>
			<div style={{translate: `${ease(frame, -1200, 0)}px 0`}}>
				<Photo image={image} size={760} />
			</div>
			<div style={{width: 720}}>
				<Brand text={name} size={68} delay={20} />
			</div>
		</AbsoluteFill>
	);
};

const STACK_SPEED = 0.8;

const Point: React.FC<{text: string; delay: number}> = ({text, delay}) => {
	const p = useSpring(delay, 200, 24 / STACK_SPEED);
	return (
		<div style={{display: 'flex', alignItems: 'center', gap: 32, borderBottom: '2px solid #CFCDC8', paddingBottom: 36, opacity: p, translate: `${(1 - p) * 40}px 0`}}>
			<div style={{width: 64, height: 64, borderRadius: 32, background: INK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900}}>✓</div>
			<div style={{fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap'}}>{text}</div>
		</div>
	);
};

const Points: React.FC<ProductPromoProps> = ({points, name, image}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={FRAME}>
			<Photo image={image} size={760} zoom={ease(frame, 1, 1.55, 0, 150)} origin="50% 80%" />
			<div style={{display: 'flex', flexDirection: 'column', gap: 56, width: 680}}>
				<div style={{fontFamily: serif, fontSize: 52, fontWeight: 700, whiteSpace: 'nowrap'}}>{name}</div>
				{points.map((t, i) => (
					<Point key={t} text={t} delay={(i * 42) / STACK_SPEED} />
				))}
			</div>
		</AbsoluteFill>
	);
};

const Price: React.FC<ProductPromoProps> = ({discount, listPrice, salePrice, name, image}) => {
	const frame = useCurrentFrame();
	const d = Math.round(interpolate(frame, [0, 27], [0, discount], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}));
	const sale = useSpring(30, 12);
	return (
		<AbsoluteFill style={FRAME}>
			<Photo image={image} size={760} />
			<div style={{width: 680}}>
				<div style={{fontFamily: serif, fontSize: 40, fontWeight: 700}}>{name}</div>
				<div style={{height: 2, background: '#CFCDC8', margin: '48px 0 64px'}} />
				<div style={{fontSize: 72, fontWeight: 700, color: RED, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{d}% OFF</div>
				<div style={{color: '#77746E', fontWeight: 500, marginTop: 56}}>
					<Amount value={listPrice} size={48} strike />
				</div>
				<div style={{fontWeight: 900, lineHeight: 1.1, marginTop: 16, opacity: Math.min(1, sale), translate: `0 ${(1 - sale) * 24}px`}}>
					<Amount value={salePrice} size={170} />
				</div>
			</div>
		</AbsoluteFill>
	);
};

const Cta: React.FC<ProductPromoProps> = ({name, image, listPrice, salePrice, discount, cta}) => {
	const frame = useCurrentFrame();
	const enter = useSpring(0, 14);
	const pulse = 1 + 0.04 * Math.sin(((frame % 24) / 24) * Math.PI * 2);
	return (
		<AbsoluteFill style={FRAME}>
			<Photo image={image} size={760} />
			<div style={{width: 680}}>
				<Brand text={name} size={60} delay={12} />
				<div style={{height: 2, background: '#CFCDC8', margin: '48px 0 56px'}} />
				<div style={{fontWeight: 500, display: 'flex', gap: 24, alignItems: 'baseline'}}>
					<span style={{color: RED, fontSize: 48, fontWeight: 700}}>{discount}%</span>
					<span style={{color: '#77746E'}}>
						<Amount value={listPrice} size={40} strike />
					</span>
				</div>
				<div style={{fontWeight: 900, lineHeight: 1.2, marginTop: 8}}>
					<Amount value={salePrice} size={130} />
				</div>
				<div style={{marginTop: 80, display: 'inline-block', background: INK, color: '#FFD43B', fontWeight: 900, fontSize: 60, padding: '32px 80px', borderRadius: 999, scale: enter * pulse}}>
					{cta} →
				</div>
			</div>
			<Sequence from={TRANSITION} layout="none" name="주문 음성">
				<Audio src={staticFile('order-now.wav')} />
			</Sequence>
		</AbsoluteFill>
	);
};

const TRANSITION = 18; // 0.6s

// each scene needs its own background so that the wipe covers the previous one
const Scene: React.FC<{children: React.ReactNode; tone?: string}> = ({children, tone = BG}) => (
	<AbsoluteFill style={{backgroundColor: tone}}>{children}</AbsoluteFill>
);

// wipe unfolding from left to right
const wipeTransition = () => (
	<TransitionSeries.Transition
		presentation={wipe({direction: 'from-left'})}
		timing={linearTiming({durationInFrames: TRANSITION, easing: Easing.inOut(Easing.cubic)})}
	/>
);

// total: 108 + 168 + 138 + 90 - 3 * 18 = 450 frames, scenes start at 0, 90, 240, 360
export const ProductPromo: React.FC<ProductPromoProps> = (p) => (
	<AbsoluteFill style={{backgroundColor: BG, color: INK, fontFamily}}>
		<TransitionSeries>
			<TransitionSeries.Sequence durationInFrames={90 + TRANSITION} name="후킹">
				<Scene><Hero {...p} /></Scene>
			</TransitionSeries.Sequence>
			{wipeTransition()}
			<TransitionSeries.Sequence durationInFrames={150 + TRANSITION} name="핵심 포인트">
				<Scene tone={BG_ALT}><Points {...p} /></Scene>
			</TransitionSeries.Sequence>
			{wipeTransition()}
			<TransitionSeries.Sequence durationInFrames={120 + TRANSITION} name="할인">
				<Scene><Price {...p} /></Scene>
			</TransitionSeries.Sequence>
			{wipeTransition()}
			<TransitionSeries.Sequence durationInFrames={90} name="주문 버튼">
				<Scene tone={BG_ALT}><Cta {...p} /></Scene>
			</TransitionSeries.Sequence>
		</TransitionSeries>
		<div style={{position: 'absolute', top: 48, right: 64, fontSize: 28, fontWeight: 700, border: `2px solid ${INK}`, borderRadius: 8, padding: '4px 16px'}}>광고</div>
	</AbsoluteFill>
);

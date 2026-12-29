import {loadFont} from '@remotion/google-fonts/NotoSansKR';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import React from 'react';
import {
	AbsoluteFill,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
	Interactive,
} from 'remotion';

const {fontFamily} = loadFont('normal', {
	weights: ['700', '800', '900'],
	ignoreTooManyRequestsWarning: true,
});

const SLIDE = 90; // 3s
const TRANS = 18; // 0.6s

const CREAM = '#F6F1E7';
const INK = '#0E1A2B';
const BLUE = '#3D6BF5';

export type Slide =
	| {type: 'cover'; title: string; subtitle: string}
	| {type: 'body'; eyebrow: string; title: string; bullets: string[]}
	| {type: 'cta'; title: string; cta: string};

export type CardNewsProps = {slides: Slide[]};

export const cardNewsDefaults: CardNewsProps = {
	slides: [
		{type: 'cover', title: '하루 20분 공부법', subtitle: '꾸준함이 이기는 작은 습관'},
		{type: 'body', eyebrow: '습관 1', title: '시간보다 장소를 정하세요', bullets: ['같은 카페 · 같은 자리', '책상에는 책만 올려두기']},
		{type: 'body', eyebrow: '습관 2', title: '20분은 짧아도 매일', bullets: ['타이머 20분 맞추기', '끝나면 체크 표시']},
		{type: 'body', eyebrow: '습관 3', title: '어제 배운 것을 한 줄로', bullets: ['배운 것 한 줄 요약', '다음 날 첫 3분 복습']},
		{type: 'body', eyebrow: '한 달 뒤', title: '20분이 쌓이면 10시간', bullets: ['20분 × 30일 = 600분', '작게 시작해 끝까지']},
		{type: 'cta', title: '오늘부터 20분 시작하기', cta: '저장 · 공유'},
	],
};

const useRise = (delay: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - delay, fps, config: {damping: 200}, durationInFrames: 18});
	return {opacity: p, translate: `0 ${(1 - p) * 24}px`};
};

const Rise: React.FC<{delay: number; style?: React.CSSProperties; children: React.ReactNode}> = ({delay, style, children}) => {
	const rise = useRise(delay);
	return <div style={{...style, ...rise}}>{children}</div>;
};

const Card: React.FC<{slide: Slide; index: number; total: number}> = ({slide: s, index, total}) => {
	const frame = useCurrentFrame();
	const fill = interpolate(frame, [0, SLIDE - TRANS], [0, 1], {extrapolateRight: 'clamp'});
	const pulse = interpolate(frame % 30, [0, 15, 29], [1, 1.06, 1]);
	const dark = s.type === 'cta';
	return (
		<AbsoluteFill style={{backgroundColor: dark ? BLUE : CREAM, color: dark ? '#fff' : INK, padding: 72, wordBreak: 'keep-all'}}>
			<div style={{display: 'flex', gap: 10}}>
				{Array.from({length: total}, (_, i) => (
					<div key={i} style={{flex: 1, height: 10, borderRadius: 5, background: dark ? 'rgba(255,255,255,0.3)' : '#DDD5C4'}}>
						<div style={{height: '100%', borderRadius: 5, background: dark ? '#fff' : BLUE, width: `${(i < index ? 1 : i === index ? fill : 0) * 100}%`}} />
					</div>
				))}
			</div>

			{s.type === 'cover' ? (
				<div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
					<Rise delay={0} style={{width: 120, height: 16, background: BLUE, marginBottom: 48}}>{null}</Rise>
					<Rise delay={4} style={{fontSize: 132, fontWeight: 900, lineHeight: 1.2, maxWidth: 800}}>{s.title}</Rise>
					<Rise delay={14} style={{fontSize: 44, fontWeight: 700, marginTop: 40, color: '#4B5568'}}>{s.subtitle}</Rise>
				</div>
			) : s.type === 'body' ? (
				<div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
					<Rise delay={4} style={{fontSize: 36, fontWeight: 800, color: BLUE}}>{s.eyebrow}</Rise>
					<Rise delay={8} style={{fontSize: 92, fontWeight: 900, lineHeight: 1.2, marginTop: 20, maxWidth: 860}}>{s.title}</Rise>
					<div style={{marginTop: 72, display: 'flex', flexDirection: 'column', gap: 28}}>
						{s.bullets.map((b, i) => (
							<Rise key={b} delay={18 + i * 8} style={{display: 'flex', alignItems: 'center', gap: 28, background: '#fff', borderRadius: 24, padding: '30px 36px', fontSize: 44, fontWeight: 700}}>
								<div style={{width: 52, height: 52, borderRadius: 26, background: BLUE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30}}>✓</div>
								{b}
							</Rise>
						))}
					</div>
				</div>
			) : (
				<div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
					<Rise delay={4} style={{fontSize: 92, fontWeight: 900, lineHeight: 1.25, maxWidth: 760}}>{s.title}</Rise>
					<Rise delay={14} style={{marginTop: 72}}>
						<div style={{background: '#fff', color: BLUE, borderRadius: 999, padding: '36px 88px', fontSize: 60, fontWeight: 900, scale: pulse}}>{s.cta}</div>
					</Rise>
				</div>
			)}

			<div style={{alignSelf: 'flex-end', fontSize: 30, fontWeight: 800}}>
				{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
			</div>
		</AbsoluteFill>
	);
};

// total frames = 6 * 90 - 5 * 18 = 450
export const CardNews: React.FC<CardNewsProps> = ({slides}) => (
	<>
		<AbsoluteFill style={{fontFamily, backgroundColor: CREAM}}>
			<TransitionSeries>
				{slides.map((s, i) => (
					<React.Fragment key={s.title}>
						{i > 0 && (
							<TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: TRANS})} />
						)}
						<TransitionSeries.Sequence durationInFrames={SLIDE}>
							<Card slide={s} index={i} total={slides.length} />
						</TransitionSeries.Sequence>
					</React.Fragment>
				))}
			</TransitionSeries>
		</AbsoluteFill>
		<Interactive.Div
			name="Text"
			style={{
				position: 'absolute',
				translate: '421.1px 869.1px',
				fontFamily: 'sans-serif',
				fontSize: 81,
				color: 'white'
			}}
			durationInFrames={450}
		>Text</Interactive.Div>
	</>
);

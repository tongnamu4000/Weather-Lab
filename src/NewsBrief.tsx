import {Video} from '@remotion/media';
import {loadFont} from '@remotion/google-fonts/NotoSansKR';
import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Sequence,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
	Interactive,
	staticFile,
} from 'remotion';

const {fontFamily} = loadFont('normal', {
	weights: ['500', '700', '900'],
	ignoreTooManyRequestsWarning: true,
});

const RED = '#E0423A';
const SUB = '#B8C8E6';

export type NewsBriefProps = {
	dateLabel: string;
	headline: string;
	subline: string;
	stats: {value: number; prefix: string; unit: string; label: string}[];
	points: string[];
	source: string;
};

export const newsBriefDefaults: NewsBriefProps = {
	dateLabel: '2026.12.28',
	headline: 'AI 반도체 수출 역대 최대',
	subline: '12월 1~20일 87억 달러 · 전년 대비 +21%',
	stats: [
		{value: 87, prefix: '', unit: '억 달러', label: 'AI 반도체 수출액'},
		{value: 21, prefix: '+', unit: '%', label: '전년 대비 증감'},
		{value: 20, prefix: '', unit: '일간', label: '집계 기간 (12월 1~20일)'},
	],
	points: [
		'AI 반도체 수출, 역대 최대 기록',
		'12월 1~20일 수출액 87억 달러',
		'전년 대비 21% 증가',
	],
	source: '산업통상자원부 · 관세청',
};

const useEnter = (delay = 0) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping: 200}, durationInFrames: 24});
};

const Rise: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	delay = 0,
	children,
	style,
}) => {
	const p = useEnter(delay);
	return <div style={{opacity: p, translate: `0 ${(1 - p) * 48}px`, ...style}}>{children}</div>;
};

const Scene: React.FC<{duration: number; children: React.ReactNode}> = ({duration, children}) => {
	const frame = useCurrentFrame();
	const opacity = interpolate(frame, [duration - 10, duration], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill style={{opacity, padding: '96px 140px 180px', justifyContent: 'center'}}>
			{children}
		</AbsoluteFill>
	);
};

const Kicker: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 20, fontSize: 36, fontWeight: 700, color: SUB}}>
		<div style={{width: 12, height: 40, background: RED}} />
		{children}
	</div>
);

const Opening: React.FC<NewsBriefProps> = ({dateLabel}) => {
	const bar = useEnter(0);
	const title = useEnter(8);
	return (
		<Scene duration={75}>
			<div style={{alignSelf: 'flex-start', background: RED, padding: '8px 32px', fontSize: 40, fontWeight: 900, letterSpacing: 6, translate: `${(bar - 1) * 600}px 0`, opacity: bar}}>
				BREAKING
			</div>
			<div style={{fontSize: 180, fontWeight: 900, marginTop: 36, translate: `${(title - 1) * 200}px 0`, opacity: title}}>
				뉴스 브리핑
			</div>
			<Rise delay={18} style={{fontSize: 40, color: SUB, fontWeight: 500}}>{dateLabel}</Rise>
			<div style={{height: 8, width: `${title * 100}%`, background: RED, marginTop: 40}} />
		</Scene>
	);
};

const Headline: React.FC<NewsBriefProps> = ({headline, subline}) => (
	<Scene duration={165}>
		<Kicker>경제 · 수출</Kicker>
		<Rise delay={6} style={{fontSize: 128, fontWeight: 900, lineHeight: 1.2, marginTop: 40, wordBreak: 'keep-all'}}>
			{headline}
		</Rise>
		<Rise delay={36} style={{fontSize: 56, fontWeight: 700, color: SUB, marginTop: 36, paddingTop: 36, borderTop: `4px solid ${RED}`}}>
			{subline}
		</Rise>
	</Scene>
);

const Stat: React.FC<NewsBriefProps['stats'][number] & {delay: number}> = ({value, prefix, unit, label, delay}) => {
	const frame = useCurrentFrame();
	const n = Math.round(
		interpolate(frame, [delay, delay + 36], [0, value], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
			easing: Easing.out(Easing.cubic),
		}),
	);
	return (
		<Rise delay={delay} style={{flex: 1, background: '#14233D', borderTop: `10px solid ${RED}`, padding: '64px 40px', textAlign: 'center'}}>
			<div style={{whiteSpace: 'nowrap', fontWeight: 900, fontVariantNumeric: 'tabular-nums'}}>
				<span style={{fontSize: 156}}>{prefix}{n.toLocaleString('ko-KR')}</span>
				<span style={{fontSize: 54, marginLeft: 12}}>{unit}</span>
			</div>
			<div style={{fontSize: 34, fontWeight: 500, color: SUB, marginTop: 16, wordBreak: 'keep-all'}}>{label}</div>
		</Rise>
	);
};

const Stats: React.FC<NewsBriefProps> = ({stats}) => (
	<Scene duration={180}>
		<Kicker>핵심 수치</Kicker>
		<div style={{display: 'flex', gap: 40, marginTop: 64}}>
			{stats.map((s, i) => (
				<Stat key={s.label} {...s} delay={8 + i * 18} />
			))}
		</div>
	</Scene>
);

const Points: React.FC<NewsBriefProps> = ({points}) => {
	const frame = useCurrentFrame();
	const active = Math.min(points.length - 1, Math.floor(frame / 54));
	return (
		<Scene duration={180}>
			<Kicker>브리핑</Kicker>
			{points.map((point, i) => (
				<Rise key={point} delay={i * 54} style={{marginTop: 56}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 36, opacity: i === active ? 1 : 0.4}}>
						<div style={{background: RED, fontSize: 40, fontWeight: 900, padding: '6px 22px'}}>0{i + 1}</div>
						<div style={{fontSize: 68, fontWeight: 700, wordBreak: 'keep-all'}}>{point}</div>
					</div>
				</Rise>
			))}
		</Scene>
	);
};

const Source: React.FC<NewsBriefProps> = ({source, dateLabel, headline}) => (
	<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 88}}>
		<Rise style={{fontSize: 72, fontWeight: 900}}>{headline}</Rise>
		<Rise delay={10} style={{width: 240, height: 8, background: RED, margin: '48px 0'}}>{null}</Rise>
		<Rise delay={16} style={{fontSize: 48, fontWeight: 700}}>출처 · {source}</Rise>
		<Rise delay={24} style={{fontSize: 32, color: SUB, marginTop: 24}}>{dateLabel}</Rise>
	</AbsoluteFill>
);

export const NewsBrief: React.FC<NewsBriefProps> = (props) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const opacity = interpolate(frame, [0, 8, durationInFrames - 12, durationInFrames - 1], [0, 1, 1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<>
			<AbsoluteFill style={{backgroundColor: '#0B1526', color: '#fff', fontFamily}}>
				<AbsoluteFill style={{opacity}}>
					<Sequence durationInFrames={75}><Opening {...props} /></Sequence>
					<Sequence from={75} durationInFrames={165}><Headline {...props} /></Sequence>
					<Sequence from={240} durationInFrames={180}><Stats {...props} /></Sequence>
					<Sequence from={420} durationInFrames={180}><Points {...props} /></Sequence>
					<Sequence from={600} durationInFrames={120}><Source {...props} /></Sequence>
					<Sequence from={75} durationInFrames={645} name="하단 자막 바">
						<div style={{position: 'absolute', left: 0, right: 0, bottom: 54, height: 88, background: 'rgba(14,27,46,0.94)', borderLeft: `8px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 96px', fontSize: 30, fontWeight: 700}}>
							<span>{props.headline}</span>
							<span style={{fontSize: 24, color: SUB}}>출처 · {props.source}</span>
						</div>
					</Sequence>
				</AbsoluteFill>
			</AbsoluteFill>
			<Video
				src={staticFile('promo-v7.mp4')}
				durationInFrames={450.57}
				style={{
					position: 'absolute',
					width: 1920,
					height: 1080,
					rotate: '0.7deg',
					scale: 0.229,
					translate: '0px 367px'
				}}
			/>
			<Interactive.Div
				name="Text"
				style={{
					position: 'absolute',
					translate: '30.4px 28.6px',
					fontFamily: 'sans-serif',
					fontSize: 81,
					color: '#ed4e4e'
				}}
			>***광고가 있는 뉴스브리핑입니다***</Interactive.Div>
		</>
	);
};

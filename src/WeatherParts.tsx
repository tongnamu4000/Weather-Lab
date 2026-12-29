import React from 'react';
import {Interactive, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {WeatherBuddy} from './WeatherBuddy';
import type {Day, Kind, Weather} from './weatherData';

// Building blocks of WeatherVideo. Each one shows live weather data until
// something is typed or picked for it in the Remotion Studio inspector.

type Look = 'auto' | Kind;

// "|| 0" turns -0 into 0
export const round = (n = 0) => Math.round(n) || 0;

const lookField = (description: string) => ({
	type: 'enum' as const,
	default: 'auto',
	description,
	variants: {auto: {}, clear: {}, cloud: {}, rain: {}, snow: {}, thunder: {}, mist: {}},
});

const SKY: Record<Kind, [day: string, night: string]> = {
	clear: ['#1C6FD1, #4FA3EE 50%, #A9DBFF', '#0B1240, #27307A 55%, #6A5BB0'],
	cloud: ['#4A76A8, #7FA6CC 55%, #C3D8EA', '#151C38, #333F66 55%, #5D6B92'],
	rain: ['#34506F, #5B7F9F 55%, #94B2C6', '#0E1730, #25395A 55%, #456080'],
	snow: ['#4F79AE, #86ACD6 55%, #D3E4F5', '#121C44, #34487F 55%, #7E93C4'],
	thunder: ['#2A2C4F, #4B4E7C 55%, #7C7FA8', '#0D0E26, #2A2B52 55%, #4C4D7C'],
	mist: ['#66788C, #93A3B3 55%, #C6CFD8', '#1D2536, #434E63 55%, #6F7A8E'],
};

export const HOOK: Record<Kind, string> = {
	clear: '햇살이 반짝!',
	cloud: '구름이 몽글몽글!',
	rain: '우산 챙기세요!',
	snow: '눈이 와요!',
	thunder: '천둥이 우르르!',
	mist: '앞이 뿌예요!',
};

export const TIP: Record<Kind, string> = {
	clear: '하늘 한번 올려다보세요',
	cloud: '구름 구경하기 좋아요',
	rain: '나갈 때 우산 꼭 챙기세요',
	snow: '길이 미끄러우니 천천히 걸어요',
	thunder: '되도록 실내에 머물러요',
	mist: '운전할 땐 천천히 가요',
};

export const clothesTip = (feels: number) => {
	if (feels < 0) return '장갑이랑 목도리 챙기세요';
	if (feels < 10) return '따뜻한 겉옷 꼭 입으세요';
	if (feels < 20) return '가벼운 겉옷 하나 챙기세요';
	if (feels < 28) return '가볍게 입기 좋은 기온이에요';
	return '물 자주 마시고 쉬어가요';
};

const dayName = (day: Day) => (day.today ? '오늘' : `${day.weekday}요일`);

export const weekTips = (days: Day[]) => {
	const wet = days.find((d) => ['rain', 'snow', 'thunder'].includes(d.kind));
	const news = wet ? `${dayName(wet)}${wet.today ? '' : '에'} ${wet.kind === 'snow' ? '눈' : '비'} 소식이 있어요` : '비나 눈 소식은 없어요';
	const hot = days.reduce((a, b) => (b.max > a.max ? b : a));
	const cold = days.reduce((a, b) => (b.min < a.min ? b : a));
	return [news, hot.max >= 25 ? `${dayName(hot)}이 ${round(hot.max)}°로 가장 더워요` : `${dayName(cold)}이 ${round(cold.min)}°로 가장 추워요`];
};

// ---- text ----

type LiveTextProps = {live: string; text?: string; fitChars?: number; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement>};

// `fitChars`: longer texts (place names) shrink to the width of this many letters
const LiveTextInner: React.FC<LiveTextProps> = ({live, text = '', fitChars, style, ref}) => {
	const shown = text || live;
	return (
		<div ref={ref} style={style}>
			<span style={{fontSize: `${fitChars ? Math.min(1, fitChars / shown.length) : 1}em`}}>{shown}</span>
		</div>
	);
};

export const LiveText = Interactive.create({
	Component: LiveTextInner,
	componentName: '<LiveText>',
	schema: {
		text: {type: 'string', default: '', description: '글자 (비우면 실시간)'},
		...Interactive.textSchema,
	},
});

type CaptionProps = {live: string; text?: string; highlight?: string; highlightText?: string; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement>};

// One word at a time lights up
const CaptionInner: React.FC<CaptionProps> = ({live, text = '', highlight = '#FFD43B', highlightText = '#0E1A2B', style, ref}) => {
	const frame = useCurrentFrame();
	return (
		<div ref={ref} style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 8px', backdropFilter: 'blur(16px) saturate(1.3)', boxShadow: '0 24px 60px rgba(10,25,60,.28)', ...style}}>
			{(text || live).split(' ').map((word, i) => {
				const on = Math.floor((frame - 12) / 18) === i;
				return (
					<span key={i} style={{borderRadius: 16, padding: '2px 12px', color: on ? highlightText : undefined, backgroundColor: on ? highlight : 'transparent', textShadow: on ? 'none' : undefined}}>{word}</span>
				);
			})}
		</div>
	);
};

export const Caption = Interactive.create({
	Component: CaptionInner,
	componentName: '<Caption>',
	schema: {
		text: {type: 'string', default: '', description: '글자 (비우면 실시간)'},
		highlight: {type: 'color', default: '#FFD43B', description: '강조 배경색'},
		highlightText: {type: 'color', default: '#0E1A2B', description: '강조 글자색'},
		...Interactive.textSchema,
		...Interactive.backgroundSchema,
		...Interactive.borderRadiusSchema,
	},
});

// ---- pictures ----

type BuddyProps = {live?: Kind; look?: Look; night?: boolean; moving?: boolean; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement>};

const BuddyInner: React.FC<BuddyProps> = ({live = 'clear', look = 'auto', night = false, moving = false, style, ref}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const angle = (2 * Math.PI * frame) / durationInFrames;
	const blink = interpolate(frame % 100, [60, 63, 66], [1, 0.1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div ref={ref} style={style}>
			<svg viewBox="0 0 300 300" width="100%" height="100%" style={{overflow: 'visible', display: 'block'}}>
				<WeatherBuddy
					kind={look === 'auto' ? live : look}
					night={night}
					blink={moving ? blink : 1}
					look={moving ? Math.cos(2 * angle + 0.9) : 0}
					step={moving ? Math.sin(angle * 24) : 0}
					spin={moving ? (frame / durationInFrames) * 120 : 0}
				/>
			</svg>
		</div>
	);
};

export const Buddy = Interactive.create({
	Component: BuddyInner,
	componentName: '<Buddy>',
	schema: {look: lookField('캐릭터 (auto = 실시간)')},
});

// The walk itself, kept outside the editable character
export const Roam: React.FC<{children: React.ReactNode}> = ({children}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const angle = (2 * Math.PI * frame) / durationInFrames;
	const step = Math.sin(angle * 24);
	const x = 320 * Math.sin(2 * angle + 0.9);
	const y = 130 * Math.sin(3 * angle) - Math.abs(step) * 22;
	return (
		<div style={{position: 'absolute', left: 360, top: 1400, width: 360, height: 360, translate: `${x}px ${y}px`, rotate: `${Math.cos(2 * angle + 0.9) * 7 + step * 2}deg`}}>
			{children}
		</div>
	);
};

type TempBarProps = {day?: Day; days: Day[]; delay: number; coldColor?: string; warmColor?: string; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement>};

const TempBarInner: React.FC<TempBarProps> = ({day, days, delay, coldColor = '#BFE6FF', warmColor = '#FFD43B', style, ref}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (!day) return null;
	const grow = spring({frame: frame - delay, fps, config: {damping: 200}});
	const low = Math.min(...days.map((d) => d.min));
	const span = Math.max(1, Math.max(...days.map((d) => d.max)) - low);
	return (
		<div ref={ref} style={style}>
			<div style={{position: 'absolute', height: '100%', borderRadius: 'inherit', minWidth: 18, left: `${((day.min - low) / span) * 92}%`, width: `${((day.max - day.min) / span) * 92 * grow}%`, background: `linear-gradient(90deg, ${coldColor}, ${warmColor})`}} />
		</div>
	);
};

export const TempBar = Interactive.create({
	Component: TempBarInner,
	componentName: '<TempBar>',
	schema: {
		coldColor: {type: 'color', default: '#BFE6FF', description: '왼쪽 색'},
		warmColor: {type: 'color', default: '#FFD43B', description: '오른쪽 색'},
		...Interactive.backgroundSchema,
		...Interactive.borderRadiusSchema,
	},
});

// Everything here repeats exactly once per video, so the loop has no jump
const SkyInner: React.FC<{weather: Weather; look?: Look; style?: React.CSSProperties; ref?: React.Ref<HTMLDivElement>}> = ({weather, look = 'auto', style, ref}) => {
	const {night} = weather;
	const kind = look === 'auto' ? weather.kind : look;
	const frame = useCurrentFrame();
	const {durationInFrames, width, height} = useVideoConfig();
	const p = frame / durationInFrames;
	const wet = kind === 'rain' || kind === 'thunder';
	const clouds = kind === 'clear' ? 3 : 7;
	const flash = kind === 'thunder' ? interpolate(frame % 200, [100, 104, 120], [0, 0.35, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
	return (
		<div ref={ref} style={{position: 'absolute', inset: 0, background: `linear-gradient(${SKY[kind][night ? 1 : 0]})`, ...style}}>
			<svg viewBox={`0 0 ${width} ${height}`}>
				{night && (kind === 'clear' || kind === 'cloud')
					? Array.from({length: 60}, (_, i) => (
							<circle key={i} cx={random(`sx${i}`) * width} cy={random(`sy${i}`) * 1300} r={2 + random(`sr${i}`) * 4} fill="#fff" opacity={0.55 + 0.4 * Math.sin(2 * Math.PI * (p * (3 + (i % 4)) + random(`sp${i}`)))} />
						))
					: null}
				{Array.from({length: clouds}, (_, i) => {
					const size = 0.8 + random(`cs${i}`) * 1.3;
					const span = width + 900;
					const x = ((random(`cx${i}`) + p) % 1) * span - 600;
					return (
						<path key={i} transform={`translate(${x} ${120 + (i / clouds) * 1500}) scale(${size})`} d="M60 150C0 150-10 80 45 72C50 10 140-5 165 45C215 15 280 55 262 100C310 110 300 150 262 150Z" fill="#fff" opacity={night ? 0.12 : 0.36} />
					);
				})}
				{wet
					? Array.from({length: 90}, (_, i) => {
							const y = ((random(`ry${i}`) + p * (14 + (i % 5))) % 1) * (height + 160) - 80;
							return <line key={i} x1={random(`rx${i}`) * width} x2={random(`rx${i}`) * width - 8} y1={y} y2={y + 54} stroke="#DDF0FF" strokeWidth={4} strokeLinecap="round" opacity={0.45} />;
						})
					: null}
				{kind === 'snow'
					? Array.from({length: 110}, (_, i) => (
							<circle key={i} cx={random(`nx${i}`) * width + 30 * Math.sin(2 * Math.PI * (p * 3 + random(`np${i}`)))} cy={((random(`ny${i}`) + p * (2 + (i % 3))) % 1) * (height + 40) - 20} r={4 + random(`nr${i}`) * 9} fill="#fff" opacity={0.8} />
						))
					: null}
				{kind === 'mist'
					? Array.from({length: 7}, (_, i) => (
							<rect key={i} x={-300 + 120 * Math.sin(2 * Math.PI * (p + i / 7))} y={180 + i * 250} width={1700} height={110} rx={55} fill="#fff" opacity={0.3} style={{filter: 'blur(36px)'}} />
						))
					: null}
			</svg>
			<div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />
		</div>
	);
};

export const Sky = Interactive.create({
	Component: SkyInner,
	componentName: '<Sky>',
	schema: {look: lookField('배경 (auto = 실시간)')},
});

// ---- entrances, kept outside the editable nodes ----

// Not called `from`: Studio reads that name as a start frame and locks everything inside
export const Enter: React.FC<{show?: boolean; delay?: number; side?: 'below' | 'right' | 'small'; fade?: boolean; children: React.ReactNode}> = ({show = true, delay = 0, side = 'below', fade = true, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - delay, fps, config: {damping: 15}});
	if (!show) return null;
	const away = Math.round((1 - p) * (side === 'below' ? 160 : 60));
	return (
		<div style={{position: 'absolute', inset: 0, translate: side === 'below' ? `0px ${away}px` : side === 'right' ? `${away}px 0px` : undefined, scale: side === 'small' ? p : undefined, opacity: fade && p < 1 ? Math.max(0, p) : undefined}}>
			{children}
		</div>
	);
};

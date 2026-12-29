import {loadFont} from '@remotion/google-fonts/NotoSansKR';
import React from 'react';
import {AbsoluteFill, Easing, Interactive, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {MonthMascot} from './MonthMascot';

// Every visible element is its own JSX node with literal values,
// so that it can be selected and edited in Remotion Studio.

const {fontFamily} = loadFont('normal', {
	weights: ['500', '700', '900'],
	ignoreTooManyRequestsWarning: true,
});

const YELLOW = '#FFD43B';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type CountUpProps = {value?: number; startFrame: number; endFrame: number; prefix?: string; suffix?: string; style?: React.CSSProperties};

const CountUpInner: React.FC<CountUpProps> = ({value = 0, startFrame, endFrame, prefix = '', suffix = '', style}) => {
	const frame = useCurrentFrame();
	const n = Math.round(interpolate(frame, [startFrame, endFrame], [0, value], {...clamp, easing: Easing.in(Easing.quad)}));
	return (
		<span style={{display: 'inline-block', whiteSpace: 'pre', fontVariantNumeric: 'tabular-nums', ...style}}>
			{prefix}
			{n}
			{suffix}
		</span>
	);
};

// the value can be typed in the Studio inspector
const CountUp = Interactive.create({
	Component: CountUpInner,
	componentName: '<CountUp>',
	schema: {
		value: {type: 'number', default: 0, step: 1, description: '값'},
		prefix: {type: 'string', default: '', description: '앞 글자'},
		suffix: {type: 'string', default: '', description: '뒤 글자'},
	},
});

// idle wobble of the characters, kept outside the editable node
const Bob: React.FC<{seed: number; children: React.ReactNode}> = ({seed, children}) => {
	const frame = useCurrentFrame();
	return <AbsoluteFill style={{translate: `0 ${Math.sin((frame + seed * 7) / 5) * 6}px`}}>{children}</AbsoluteFill>;
};

// decaying camera shake that starts at `at`
const shake = (frame: number, at: number, power = 18) => {
	const t = frame - at;
	if (t < 0 || t > 14) return '0px 0px';
	const a = power * (1 - t / 14);
	return `${Math.sin(t * 2.7) * a}px ${Math.cos(t * 3.9) * a * 0.6}px`;
};

const Flash: React.FC<{at: number; strength?: number}> = ({at, strength = 0.35}) => {
	const frame = useCurrentFrame();
	const opacity = interpolate(frame, [at - 1, at, at + 12], [0, strength, 0], clamp);
	return <AbsoluteFill style={{background: '#fff', opacity, pointerEvents: 'none'}} />;
};

// expanding shock wave
const Ring: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
	const frame = useCurrentFrame();
	if (frame < at || frame > at + 26) return null;
	const r = interpolate(frame, [at, at + 26], [30, 520], {...clamp, easing: Easing.out(Easing.cubic)});
	const opacity = interpolate(frame, [at, at + 26], [0.9, 0], clamp);
	return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `6px solid ${YELLOW}`, opacity}} />;
};

const TitleScene: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
<AbsoluteFill style={{translate: shake(frame, 18), scale: interpolate(frame, [18, 60], [1, 1.07], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [4, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), scale: interpolate(frame, [4, 18], [3, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)}), transformOrigin: '50% 480px'}}>
<Interactive.Div name="큰 제목" style={{position: 'absolute', left: 0, top: 390, width: 1920, fontSize: 130, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap', textShadow: '0 0 60px rgba(61,107,245,.9)'}}>
	월별 신규 구독자 수
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{scale: interpolate(frame, [18, 34], ['0 1', '1 1'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})}}>
<Interactive.Div name="밑줄" style={{position: 'absolute', left: 385, top: 600, width: 1150, height: 12, backgroundColor: '#FFD43B', borderRadius: '0', boxShadow: '0 0 40px #FFD43B'}} />
</AbsoluteFill>
<AbsoluteFill style={{opacity: interpolate(frame, [26, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="단위" style={{position: 'absolute', left: 0, top: 645, width: 1920, fontSize: 40, fontWeight: 500, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	단위: 명
</Interactive.Div>
</AbsoluteFill>
</AbsoluteFill>
<Flash at={18} />
		</AbsoluteFill>
	);
};

const BarScene: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
<AbsoluteFill style={{scale: interpolate(frame, [48, 84, 120], [1, 1.07, 1.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}), transformOrigin: '84% 45%', translate: shake(frame, 84, 26)}}>
<AbsoluteFill style={{scale: interpolate(frame, [4, 28], ['1 0', '1 1'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), transformOrigin: '50% 840px', opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="1월 막대" style={{position: 'absolute', left: 200, top: 715, width: 224, height: 125, backgroundColor: '#3D6BF5', borderRadius: '14px 14px 0 0'}} />
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [4, 28], ['0px 125px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), opacity: interpolate(frame, [4, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="1월 값" style={{position: 'absolute', left: 200, top: 625, width: 224, fontSize: 48, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	<CountUp name="1월 숫자" value={32} startFrame={4} endFrame={28} />
</Interactive.Div>
</AbsoluteFill>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [4, 28], ['0px 125px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), opacity: interpolate(frame, [4, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Bob seed={0}>
<Interactive.Div name="1월 캐릭터" style={{position: 'absolute', left: 244, top: 479, width: 135, height: 146}}>
	<MonthMascot month="1월" size={135} />
</Interactive.Div>
</Bob>
</AbsoluteFill>
<AbsoluteFill style={{opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="1월 이름" style={{position: 'absolute', left: 200, top: 852, width: 224, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	1월
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{scale: interpolate(frame, [10, 34], ['1 0', '1 1'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), transformOrigin: '50% 840px', opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="2월 막대" style={{position: 'absolute', left: 524, top: 652, width: 224, height: 188, backgroundColor: '#3D6BF5', borderRadius: '14px 14px 0 0'}} />
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [10, 34], ['0px 188px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), opacity: interpolate(frame, [10, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="2월 값" style={{position: 'absolute', left: 524, top: 562, width: 224, fontSize: 48, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	<CountUp name="2월 숫자" value={48} startFrame={10} endFrame={34} />
</Interactive.Div>
</AbsoluteFill>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [10, 34], ['0px 188px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), opacity: interpolate(frame, [10, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Bob seed={1}>
<Interactive.Div name="2월 캐릭터" style={{position: 'absolute', left: 568, top: 416, width: 135, height: 146}}>
	<MonthMascot month="2월" size={135} />
</Interactive.Div>
</Bob>
</AbsoluteFill>
<AbsoluteFill style={{opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="2월 이름" style={{position: 'absolute', left: 524, top: 852, width: 224, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	2월
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{scale: interpolate(frame, [16, 40], ['1 0', '1 1'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), transformOrigin: '50% 840px', opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="3월 막대" style={{position: 'absolute', left: 848, top: 680, width: 224, height: 160, backgroundColor: '#3D6BF5', borderRadius: '14px 14px 0 0'}} />
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [16, 40], ['0px 160px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), opacity: interpolate(frame, [16, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="3월 값" style={{position: 'absolute', left: 848, top: 590, width: 224, fontSize: 48, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	<CountUp name="3월 숫자" value={41} startFrame={16} endFrame={40} />
</Interactive.Div>
</AbsoluteFill>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [16, 40], ['0px 160px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), opacity: interpolate(frame, [16, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Bob seed={2}>
<Interactive.Div name="3월 캐릭터" style={{position: 'absolute', left: 892, top: 444, width: 135, height: 146}}>
	<MonthMascot month="3월" size={135} />
</Interactive.Div>
</Bob>
</AbsoluteFill>
<AbsoluteFill style={{opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="3월 이름" style={{position: 'absolute', left: 848, top: 852, width: 224, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	3월
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{scale: interpolate(frame, [22, 46], ['1 0', '1 1'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), transformOrigin: '50% 840px', opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="4월 막대" style={{position: 'absolute', left: 1172, top: 543, width: 224, height: 297, backgroundColor: '#3D6BF5', borderRadius: '14px 14px 0 0'}} />
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [22, 46], ['0px 297px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), opacity: interpolate(frame, [22, 28], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="4월 값" style={{position: 'absolute', left: 1172, top: 453, width: 224, fontSize: 48, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	<CountUp name="4월 숫자" value={76} startFrame={22} endFrame={46} />
</Interactive.Div>
</AbsoluteFill>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [22, 46], ['0px 297px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}), opacity: interpolate(frame, [22, 28], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Bob seed={3}>
<Interactive.Div name="4월 캐릭터" style={{position: 'absolute', left: 1216, top: 307, width: 135, height: 146}}>
	<MonthMascot month="4월" size={135} />
</Interactive.Div>
</Bob>
</AbsoluteFill>
<AbsoluteFill style={{opacity: interpolate(frame, [42, 54], [1, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="4월 이름" style={{position: 'absolute', left: 1172, top: 852, width: 224, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	4월
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{scale: interpolate(frame, [52, 84], ['1 0', '1 1'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)}), transformOrigin: '50% 840px'}}>
<Interactive.Div name="5월 막대" style={{position: 'absolute', left: 1496, top: 480, width: 224, height: 360, backgroundColor: '#FFD43B', borderRadius: '14px 14px 0 0', boxShadow: '0 0 90px rgba(255,212,59,.75)'}} />
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [52, 84], ['0px 360px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)}), opacity: interpolate(frame, [52, 58], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), scale: interpolate(frame, [84, 89, 98], [1, 1.35, 1.15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), transformOrigin: '1608px 435px'}}>
<AbsoluteFill style={{}}>
<Interactive.Div name="5월 값" style={{position: 'absolute', left: 1496, top: 390, width: 224, fontSize: 64, fontWeight: 900, color: '#FFD43B', textAlign: 'center', whiteSpace: 'nowrap'}}>
	<CountUp name="5월 숫자" value={92} startFrame={52} endFrame={84} />
</Interactive.Div>
</AbsoluteFill>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [52, 84], ['0px 360px', '0px 0px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)}), opacity: interpolate(frame, [52, 58], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Bob seed={4}>
<Interactive.Div name="5월 캐릭터" style={{position: 'absolute', left: 1533, top: 228, width: 150, height: 162}}>
	<MonthMascot month="5월" size={150} />
</Interactive.Div>
</Bob>
</AbsoluteFill>
<AbsoluteFill style={{}}>
<Interactive.Div name="5월 이름" style={{position: 'absolute', left: 1496, top: 852, width: 224, fontSize: 34, fontWeight: 700, color: '#FFD43B', textAlign: 'center', whiteSpace: 'nowrap'}}>
	5월
</Interactive.Div>
</AbsoluteFill>
<Ring at={84} x={1620} y={420} />
</AbsoluteFill>
<Interactive.Div name="제목" style={{position: 'absolute', left: 140, top: 80, width: 1100, fontSize: 56, fontWeight: 900, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	월별 신규 구독자 수
</Interactive.Div>
<Interactive.Div name="단위" style={{position: 'absolute', left: 1380, top: 100, width: 400, fontSize: 30, fontWeight: 500, color: '#B8C8E6', textAlign: 'right', whiteSpace: 'nowrap'}}>
	단위: 명
</Interactive.Div>
<Flash at={84} />
		</AbsoluteFill>
	);
};

const LineScene: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
<AbsoluteFill style={{scale: interpolate(frame, [48, 100], [1, 1.06], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}), transformOrigin: '86% 30%', translate: shake(frame, 78, 20)}}>
<Interactive.Svg name="선 그래프" width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>
<Interactive.Path name="꺾은선" d="M 260 665 L 610 568 L 960 610 L 1310 397 L 1660 300" pathLength={1} fill="none" stroke="#3D6BF5" strokeWidth={14} strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={interpolate(frame, [6, 78], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.8, 1)})} style={{filter: 'drop-shadow(0 0 22px #3D6BF5)'}} />
</Interactive.Svg>
<Interactive.Div name="바닥선" style={{position: 'absolute', left: 200, top: 859, width: 1520, height: 3, backgroundColor: '#2C405F', borderRadius: '0'}} />
<AbsoluteFill style={{opacity: interpolate(frame, [5, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="1월 점" style={{position: 'absolute', left: 244, top: 649, width: 32, height: 32, backgroundColor: '#FFFFFF', borderRadius: '50%'}} />
<Interactive.Div name="1월 값" style={{position: 'absolute', left: 160, top: 577, width: 200, fontSize: 44, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	32
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="1월 이름" style={{position: 'absolute', left: 160, top: 888, width: 200, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	1월
</Interactive.Div>
<AbsoluteFill style={{opacity: interpolate(frame, [39, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="2월 점" style={{position: 'absolute', left: 594, top: 552, width: 32, height: 32, backgroundColor: '#FFFFFF', borderRadius: '50%'}} />
<Interactive.Div name="2월 값" style={{position: 'absolute', left: 510, top: 480, width: 200, fontSize: 44, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	48
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="2월 이름" style={{position: 'absolute', left: 510, top: 888, width: 200, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	2월
</Interactive.Div>
<AbsoluteFill style={{opacity: interpolate(frame, [51, 52], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="3월 점" style={{position: 'absolute', left: 944, top: 594, width: 32, height: 32, backgroundColor: '#FFFFFF', borderRadius: '50%'}} />
<Interactive.Div name="3월 값" style={{position: 'absolute', left: 860, top: 522, width: 200, fontSize: 44, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	41
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="3월 이름" style={{position: 'absolute', left: 860, top: 888, width: 200, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	3월
</Interactive.Div>
<AbsoluteFill style={{opacity: interpolate(frame, [62, 63], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="4월 점" style={{position: 'absolute', left: 1294, top: 381, width: 32, height: 32, backgroundColor: '#FFFFFF', borderRadius: '50%'}} />
<Interactive.Div name="4월 값" style={{position: 'absolute', left: 1210, top: 309, width: 200, fontSize: 44, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	76
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="4월 이름" style={{position: 'absolute', left: 1210, top: 888, width: 200, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	4월
</Interactive.Div>
<AbsoluteFill style={{opacity: interpolate(frame, [76, 77], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="5월 점" style={{position: 'absolute', left: 1638, top: 278, width: 44, height: 44, backgroundColor: '#FFD43B', borderRadius: '50%'}} />
<Interactive.Div name="5월 값" style={{position: 'absolute', left: 1560, top: 212, width: 200, fontSize: 44, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', whiteSpace: 'nowrap'}}>
	92
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="5월 이름" style={{position: 'absolute', left: 1560, top: 888, width: 200, fontSize: 34, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	5월
</Interactive.Div>
<Ring at={78} x={1660} y={300} />
</AbsoluteFill>
<Interactive.Div name="제목" style={{position: 'absolute', left: 140, top: 80, width: 1100, fontSize: 56, fontWeight: 900, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	월별 신규 구독자 수
</Interactive.Div>
<Interactive.Div name="단위" style={{position: 'absolute', left: 1380, top: 100, width: 400, fontSize: 30, fontWeight: 500, color: '#B8C8E6', textAlign: 'right', whiteSpace: 'nowrap'}}>
	단위: 명
</Interactive.Div>
<Flash at={78} />
		</AbsoluteFill>
	);
};

const RankScene: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
<AbsoluteFill style={{translate: shake(frame, 68, 16)}}>
<Interactive.Div name="제목" style={{position: 'absolute', left: 140, top: 80, width: 1100, fontSize: 56, fontWeight: 900, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	많은 달 순위
</Interactive.Div>
<Interactive.Div name="단위" style={{position: 'absolute', left: 1380, top: 100, width: 400, fontSize: 30, fontWeight: 500, color: '#B8C8E6', textAlign: 'right', whiteSpace: 'nowrap'}}>
	단위: 명
</Interactive.Div>
<AbsoluteFill style={{translate: interpolate(frame, [24, 66], ['0px 0px', '0px 560px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}), opacity: interpolate(frame, [68, 82], [1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [24, 66], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="1월 순위" style={{position: 'absolute', left: 140, top: 252, width: 110, fontSize: 36, fontWeight: 900, color: '#FFD43B', textAlign: 'left', whiteSpace: 'nowrap'}}>
	5위
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="1월 이름" style={{position: 'absolute', left: 282, top: 249, width: 110, fontSize: 40, fontWeight: 700, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	1월
</Interactive.Div>
<Interactive.Div name="1월 막대" style={{position: 'absolute', left: 424, top: 240, width: 400, height: 80, backgroundColor: '#3D6BF5', borderRadius: '0 14px 14px 0'}} />
<Interactive.Div name="1월 값" style={{position: 'absolute', left: 856, top: 245, width: 120, fontSize: 46, fontWeight: 900, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	32
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [24, 66], ['0px 0px', '0px 140px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}), opacity: interpolate(frame, [68, 82], [1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [24, 66], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="2월 순위" style={{position: 'absolute', left: 140, top: 392, width: 110, fontSize: 36, fontWeight: 900, color: '#FFD43B', textAlign: 'left', whiteSpace: 'nowrap'}}>
	3위
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="2월 이름" style={{position: 'absolute', left: 282, top: 389, width: 110, fontSize: 40, fontWeight: 700, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	2월
</Interactive.Div>
<Interactive.Div name="2월 막대" style={{position: 'absolute', left: 424, top: 380, width: 600, height: 80, backgroundColor: '#3D6BF5', borderRadius: '0 14px 14px 0'}} />
<Interactive.Div name="2월 값" style={{position: 'absolute', left: 1056, top: 385, width: 120, fontSize: 46, fontWeight: 900, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	48
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [24, 66], ['0px 0px', '0px 140px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}), opacity: interpolate(frame, [68, 82], [1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [24, 66], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="3월 순위" style={{position: 'absolute', left: 140, top: 532, width: 110, fontSize: 36, fontWeight: 900, color: '#FFD43B', textAlign: 'left', whiteSpace: 'nowrap'}}>
	4위
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="3월 이름" style={{position: 'absolute', left: 282, top: 529, width: 110, fontSize: 40, fontWeight: 700, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	3월
</Interactive.Div>
<Interactive.Div name="3월 막대" style={{position: 'absolute', left: 424, top: 520, width: 512, height: 80, backgroundColor: '#3D6BF5', borderRadius: '0 14px 14px 0'}} />
<Interactive.Div name="3월 값" style={{position: 'absolute', left: 968, top: 525, width: 120, fontSize: 46, fontWeight: 900, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	41
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [24, 66], ['0px 0px', '0px -280px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}), opacity: interpolate(frame, [68, 82], [1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<AbsoluteFill style={{opacity: interpolate(frame, [24, 66], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="4월 순위" style={{position: 'absolute', left: 140, top: 672, width: 110, fontSize: 36, fontWeight: 900, color: '#FFD43B', textAlign: 'left', whiteSpace: 'nowrap'}}>
	2위
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="4월 이름" style={{position: 'absolute', left: 282, top: 669, width: 110, fontSize: 40, fontWeight: 700, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	4월
</Interactive.Div>
<Interactive.Div name="4월 막대" style={{position: 'absolute', left: 424, top: 660, width: 950, height: 80, backgroundColor: '#3D6BF5', borderRadius: '0 14px 14px 0'}} />
<Interactive.Div name="4월 값" style={{position: 'absolute', left: 1406, top: 665, width: 120, fontSize: 46, fontWeight: 900, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	76
</Interactive.Div>
</AbsoluteFill>
<AbsoluteFill style={{translate: interpolate(frame, [24, 66], ['0px 0px', '0px -560px'], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}), scale: interpolate(frame, [68, 76, 90], [1, 1.09, 1.04], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), transformOrigin: '140px 840px'}}>
<AbsoluteFill style={{opacity: interpolate(frame, [24, 66], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
<Interactive.Div name="5월 순위" style={{position: 'absolute', left: 140, top: 812, width: 110, fontSize: 36, fontWeight: 900, color: '#FFD43B', textAlign: 'left', whiteSpace: 'nowrap'}}>
	1위
</Interactive.Div>
</AbsoluteFill>
<Interactive.Div name="5월 이름" style={{position: 'absolute', left: 282, top: 809, width: 110, fontSize: 40, fontWeight: 700, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	5월
</Interactive.Div>
<Interactive.Div name="5월 막대" style={{position: 'absolute', left: 424, top: 800, width: 1150, height: 80, backgroundColor: '#FFD43B', borderRadius: '0 14px 14px 0', boxShadow: '0 0 70px #FFD43B'}} />
<Interactive.Div name="5월 값" style={{position: 'absolute', left: 1606, top: 805, width: 120, fontSize: 46, fontWeight: 900, color: '#FFFFFF', textAlign: 'left', whiteSpace: 'nowrap'}}>
	92
</Interactive.Div>
</AbsoluteFill>
</AbsoluteFill>
<Flash at={68} strength={0.25} />
		</AbsoluteFill>
	);
};

const CalloutScene: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
<AbsoluteFill style={{opacity: interpolate(frame, [22, 34], [0, 0.22], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), rotate: `${frame * 0.5}deg`, scale: 1.8, background: 'repeating-conic-gradient(#FFD43B 0deg 6deg, transparent 6deg 20deg)', maskImage: 'radial-gradient(circle, black 0%, transparent 55%)'}}>

</AbsoluteFill>
<AbsoluteFill style={{translate: shake(frame, 22, 30)}}>
<Interactive.Div name="콜아웃 제목" style={{position: 'absolute', left: 0, top: 330, width: 1920, fontSize: 44, fontWeight: 700, color: '#B8C8E6', textAlign: 'center', whiteSpace: 'nowrap'}}>
	월별 신규 구독자 수
</Interactive.Div>
<AbsoluteFill style={{scale: interpolate(frame, [0, 22, 26, 34], [0.7, 1, 1.18, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), transformOrigin: '50% 580px'}}>
<Interactive.Div name="콜아웃 숫자" style={{position: 'absolute', left: 0, top: 400, width: 1920, fontSize: 270, fontWeight: 900, color: '#FFD43B', textAlign: 'center', whiteSpace: 'nowrap', textShadow: '0 0 80px rgba(255,212,59,.8)'}}>
	<CountUp name="콜아웃 값" value={92} startFrame={0} endFrame={22} prefix="5월 " suffix="명" />
</Interactive.Div>
</AbsoluteFill>
</AbsoluteFill>
<Ring at={22} x={960} y={560} />
<Flash at={22} strength={0.45} />
		</AbsoluteFill>
	);
};

// 2 + 4 + 4 + 4 + 2 = 16s
export const DataChart: React.FC = () => (
	<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #16294A, #0E1B2E 45%, #04080F)', color: '#fff', fontFamily}}>
		<Sequence durationInFrames={60} name="1. 제목"><TitleScene /></Sequence>
		<Sequence from={60} durationInFrames={120} name="2. 막대"><BarScene /></Sequence>
		<Sequence from={180} durationInFrames={120} name="3. 선"><LineScene /></Sequence>
		<Sequence from={300} durationInFrames={120} name="4. 순위"><RankScene /></Sequence>
		<Sequence from={420} durationInFrames={60} name="5. 콜아웃"><CalloutScene /></Sequence>
		<Interactive.Div name="출처" style={{position: 'absolute', left: 140, bottom: 48, fontSize: 28, color: '#B8C8E6'}}>
			출처 · 자체 집계
		</Interactive.Div>
	</AbsoluteFill>
);

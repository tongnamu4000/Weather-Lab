// Remocn "GitHub Stars"(지나가는 목록 + 숫자판)를 별 대신 좋아요로 고친 것
// https://remocn.dev/docs/social/github-stars
// 원본의 실제 GitHub 사용자 사진·이름은 쓰지 않음
import React from 'react';
import {AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame} from 'remotion';

type Props = {
	readonly total: number;
	/** 목록에 지나갈 이름. 뒤에서 네 번째 줄에서 멈춤 */
	readonly names: readonly string[];
	readonly label: string;
	readonly note: string;
	readonly accent: string;
	readonly ink: string;
	/** 사람 아이콘 바탕색 */
	readonly tones?: readonly string[];
	/** 목록 이동과 숫자가 끝나는 프레임 */
	readonly settleAt?: number;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ROW = 150;
const HEART = 'M48 84C20 64 8 48 8 31 8 18 18 10 29 10c8 0 15 4 19 12 4-8 11-12 19-12 11 0 21 8 21 21 0 17-12 33-40 53Z';
const TONES = ['#C39A4E', '#A89B8B', '#96560A', '#D8B98A'];

const Heart: React.FC<{size: number; color: string; scale?: number}> = ({size, color, scale = 1}) => (
	<svg width={size} height={size} viewBox="0 0 96 96" style={{flexShrink: 0, scale}}>
		<path d={HEART} fill={color} />
	</svg>
);

// 자리마다 숫자띠가 굴러가는 숫자판
const Odometer: React.FC<{value: number; total: number; size: number}> = ({value, total, size}) => {
	const cell = size * 1.12;
	const text = total.toLocaleString('ko-KR');
	const digits = text.replace(/,/g, '').length;
	let index = 0;
	return (
		<div style={{display: 'flex', fontSize: size, fontWeight: 700, lineHeight: `${cell}px`, fontVariantNumeric: 'tabular-nums'}}>
			{[...text].map((ch, i) => {
				if (ch === ',') return <span key={i} style={{width: '0.27em', textAlign: 'center', opacity: value >= 10 ** (digits - index) ? 1 : 0}}>,</span>;
				const place = digits - 1 - index++;
				const v = value / 10 ** place;
				const frac = v - Math.floor(v);
				const roll = place === 0 ? frac : Math.max(0, (frac - 0.9) / 0.1);
				const position = (Math.floor(v) % 10) + roll;
				return (
					<span key={i} style={{width: '0.6em', height: cell, overflow: 'hidden', textAlign: 'center', opacity: place === 0 || value >= 10 ** place ? 1 : 0}}>
						<span style={{display: 'block', translate: `0 ${-position * cell}px`}}>
							{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, k) => (
								<span key={k} style={{display: 'block', height: cell}}>{d}</span>
							))}
						</span>
					</span>
				);
			})}
		</div>
	);
};

const LikesCounterInner: React.FC<Props> = ({total, names, label, note, accent, ink, tones = TONES, settleAt = 46}) => {
	const frame = useCurrentFrame();
	const count = interpolate(frame, [6, settleAt], [0, total], {...clamp, easing: Easing.bezier(0.3, 0.8, 0.4, 1)});
	// 강조할 줄. 아래로 세 줄을 더 남겨 화면을 채움
	const last = Math.max(0, names.length - 4);
	// 강조할 줄이 화면 가운데에 오도록 이동
	const scroll = interpolate(frame, [0, settleAt], [0, last], {...clamp, easing: Easing.bezier(0.3, 0.9, 0.35, 1.02)});
	const lit = interpolate(frame, [settleAt - 6, settleAt + 2], [0, 1], clamp);
	const beat = interpolate(frame, [settleAt - 2, settleAt + 4, settleAt + 12], [1, 1.28, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
	const fade = 'linear-gradient(180deg, transparent 0, #000 26%, #000 74%, transparent 100%)';
	return (
		<AbsoluteFill style={{color: ink}}>
			<div style={{position: 'absolute', left: 120, top: 0, width: 760, height: 1080, overflow: 'hidden', maskImage: fade, WebkitMaskImage: fade}}>
				{names.map((name, i) => {
					const on = i === last ? lit : 0;
					return (
						<div
							key={name}
							style={{position: 'absolute', left: 10, width: 740, height: ROW - 22, boxSizing: 'border-box', top: 540 - (ROW - 22) / 2 + (i - scroll) * ROW, padding: '0 34px 0 22px', display: 'flex', alignItems: 'center', gap: 26, backgroundColor: '#FFFDFA', borderRadius: 18, boxShadow: `0 0 0 ${4 * on}px ${accent}`}}
						>
							<svg width={88} height={88} viewBox="0 0 88 88" style={{flexShrink: 0}}>
								<circle cx={44} cy={44} r={44} fill={tones[i % tones.length]} />
								<circle cx={44} cy={35} r={14} fill="#FFFDFA" />
								<path d="M18 71c3-14 13-21 26-21s23 7 26 21a44 44 0 0 1-52 0Z" fill="#FFFDFA" />
							</svg>
							<span style={{flex: 1, fontSize: 48, fontWeight: 600, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}>{name}</span>
							<Heart size={56} color={accent} scale={i === last ? beat : 1} />
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 980, top: 0, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 26, fontSize: 104, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.2, whiteSpace: 'nowrap'}}>
					<Heart size={116} color={accent} scale={beat} />
					{label}
				</div>
				<div style={{marginLeft: -10}}>
					<Odometer value={count} total={total} size={256} />
				</div>
				<div style={{marginTop: 14, fontSize: 36, fontWeight: 600, letterSpacing: '-0.02em', whiteSpace: 'nowrap'}}>{note}</div>
			</div>
		</AbsoluteFill>
	);
};

export const LikesCounter = Interactive.create({
	Component: LikesCounterInner,
	componentName: '<LikesCounter>',
	layout: 'absolute-fill',
});

// Remocn "X Follow Card"(카드가 튀어 오르고 커서가 버튼을 누름)를 공식 사이트 카드로 고친 것
// https://remocn.dev/docs/social/x-follow-card
import React from 'react';
import {AbsoluteFill, Easing, Img, Interactive, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

type Props = {
	readonly title: string;
	readonly url: string;
	readonly bio: string;
	/** 주소가 예시일 때 붙이는 표시. 실제 주소를 넣으면 빈칸으로 */
	readonly note: string;
	readonly button: string;
	readonly buttonDone: string;
	readonly image: string;
	readonly accent: string;
	readonly ink: string;
	readonly link: string;
	readonly background: string;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CARD = {x: 180, y: 90, w: 1560, h: 900, cover: 390};
const BUTTON = {x: 1090, y: 440, w: 410, h: 128};
const CLICK = 54;

const SiteCardInner: React.FC<Props> = ({title, url, bio, note, button, buttonDone, image, accent, ink, link, background}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({fps, frame: frame - 4, config: {damping: 12, stiffness: 120, mass: 0.8}});
	// 카드 안의 요소가 위에서부터 차례로 나타남
	const layer = (i: number): React.CSSProperties => {
		const p = interpolate(frame, [10 + i * 3, 18 + i * 3], [0, 1], clamp);
		return {opacity: p, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined, translate: `0 ${(1 - p) * 14}px`};
	};
	const go = interpolate(frame, [30, CLICK - 2], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const press = interpolate(frame, [CLICK - 3, CLICK, CLICK + 7], [1, 0.92, 1], clamp);
	const done = frame >= CLICK ? 1 : 0;
	const face: React.CSSProperties = {position: 'absolute', inset: 0, borderRadius: BUTTON.h / 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 60, fontWeight: 700, letterSpacing: '-0.03em', boxSizing: 'border-box'};
	// 병 라벨이 가운데 오도록 자른 표지
	const coverHeight = (CARD.w * 1572) / 1001;
	return (
		<AbsoluteFill style={{backgroundColor: background}}>
			<div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 36, overflow: 'hidden', backgroundColor: '#FFFDFA', color: ink, translate: `0 ${(1 - s) * 160}px`, scale: 0.88 + 0.12 * s, opacity: interpolate(frame, [4, 9], [0, 1], clamp)}}>
				<div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: CARD.cover, overflow: 'hidden', ...layer(0)}}>
					<Img src={image} style={{position: 'absolute', left: 0, top: -coverHeight * 0.6 + CARD.cover / 2, width: CARD.w, height: coverHeight, objectFit: 'cover'}} />
				</div>
				<div style={{position: 'absolute', left: 70, top: 260, width: 260, height: 260, boxSizing: 'border-box', borderRadius: '50%', border: '10px solid #FFFDFA', overflow: 'hidden', ...layer(1)}}>
					<Img src={image} style={{position: 'absolute', left: 0, top: -18, width: 240, height: 377, objectFit: 'cover'}} />
				</div>
				<div style={{position: 'absolute', left: 78, top: 548, whiteSpace: 'nowrap'}}>
					<div style={{fontSize: 92, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.2, ...layer(2)}}>{title}</div>
					<div style={{fontSize: 50, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.4, marginTop: 4, ...layer(3)}}>{bio}</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 20, fontSize: 66, fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.2, color: link, ...layer(4)}}>
						<svg width={66} height={66} viewBox="0 0 24 24" fill={link}>
							<path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z" />
						</svg>
						{url}
						{note ? <span style={{fontSize: 36, fontWeight: 600, letterSpacing: '-0.02em', color: ink}}>{note}</span> : null}
					</div>
				</div>
				<div style={{position: 'absolute', left: BUTTON.x, top: BUTTON.y, width: BUTTON.w, height: BUTTON.h, ...layer(5)}}>
					<div style={{position: 'absolute', inset: 0, scale: press}}>
						<div style={{...face, backgroundColor: accent, color: '#fff', opacity: 1 - done}}>{button}</div>
						<div style={{...face, backgroundColor: '#FFFDFA', border: `4px solid ${ink}`, color: ink, opacity: done}}>
							<svg width={50} height={50} viewBox="0 0 50 50"><path d="M8 26l12 12 22-25" fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>
							{buttonDone}
						</div>
					</div>
				</div>
			</div>
			<svg
				width={92}
				height={92}
				viewBox="0 0 24 24"
				style={{position: 'absolute', left: interpolate(go, [0, 1], [1800, CARD.x + BUTTON.x + BUTTON.w - 90]), top: interpolate(go, [0, 1], [1020, CARD.y + BUTTON.y + 78]), scale: press, transformOrigin: '20% 10%', opacity: interpolate(frame, [28, 32], [0, 1], clamp)}}
			>
				<path d="M5 2.5v17l4.6-4.3 2.9 6.6 2.9-1.3-2.9-6.4h6.3Z" fill={ink} stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
			</svg>
		</AbsoluteFill>
	);
};

export const SiteCard = Interactive.create({
	Component: SiteCardInner,
	componentName: '<SiteCard>',
	layout: 'absolute-fill',
});

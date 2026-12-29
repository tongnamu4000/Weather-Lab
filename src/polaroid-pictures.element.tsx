// Remotion Elements "Polaroid Pictures"를 광고에 맞게 고친 것
// https://www.remotion.dev/elements/storytelling/polaroid-pictures/
import {loadFont} from '@remotion/google-fonts/NanumPenScript';
import React from 'react';
import {AbsoluteFill, Easing, Img, Interactive, interpolate, useCurrentFrame} from 'remotion';

const {fontFamily} = loadFont('normal', {weights: ['400'], ignoreTooManyRequestsWarning: true});

type Photo = {
	readonly src: string;
	readonly caption: string;
	/** 글자 앞에 놓을 아이콘 */
	readonly icon?: React.ReactNode;
};

type Props = {
	/** 최대 3장 */
	readonly photos: readonly Photo[];
	/** 사진별 등장 프레임 */
	readonly enterAt: readonly number[];
};

const CARD = {width: 570, height: 880, photo: 676};

// 놓이는 자리와 날아오는 방향
const SPOTS = [
	{left: 72, top: 122, from: '-620px 260px', turn: [-20, -4], tape: -5},
	{left: 675, top: 88, from: '340px -900px', turn: [16, 2.5], tape: 4},
	{left: 1278, top: 126, from: '760px 380px', turn: [15, -2.5], tape: -2},
] as const;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const land = {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)};

const PolaroidPicturesInner: React.FC<Props> = ({photos, enterAt}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{isolation: 'isolate'}}>
			{photos.slice(0, 3).map((photo, i) => {
				const at = enterAt[i] ?? 0;
				const spot = SPOTS[i];
				return (
					<Interactive.Div
						key={photo.src}
						name={`폴라로이드 ${i + 1}`}
						style={{
							position: 'absolute',
							left: spot.left,
							top: spot.top,
							width: CARD.width,
							height: CARD.height,
							boxSizing: 'border-box',
							padding: 24,
							backgroundColor: '#fffdfa',
							boxShadow: '0 28px 58px rgba(8, 5, 3, 0.18), 0 5px 14px rgba(8, 5, 3, 0.08), inset 0 0 0 1px rgba(80, 62, 46, 0.05)',
							opacity: interpolate(frame, [at, at + 6], [0, 1], clamp),
							rotate: interpolate(frame, [at, at + 24], [`${spot.turn[0]}deg`, `${spot.turn[1]}deg`], land),
							translate: interpolate(frame, [at, at + 24], [spot.from, '0px 0px'], land),
							zIndex: i + 1,
						}}
					>
						<div style={{position: 'absolute', left: CARD.width / 2 - 85, top: -26, width: 170, height: 52, backgroundColor: '#d9c58f', opacity: 0.75, rotate: `${spot.tape}deg`, boxShadow: '0 2px 8px rgba(67, 47, 29, 0.14)', zIndex: 2}} />
						<div style={{position: 'relative', height: CARD.photo, overflow: 'hidden', backgroundColor: '#d8cbb8'}}>
							<Img src={photo.src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%'}} />
							{/* 사진이 서서히 현상되는 느낌 */}
							<div style={{position: 'absolute', inset: 0, backgroundColor: '#e9dcc6', opacity: interpolate(frame, [at + 4, at + 28], [0.85, 0], clamp)}} />
						</div>
						<div style={{height: CARD.height - CARD.photo - 48, paddingTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontFamily, fontSize: 79, lineHeight: 1, WebkitTextStroke: '1.2px #2d2620', color: '#2d2620', whiteSpace: 'nowrap'}}>
							{photo.icon}
							<span style={{clipPath: `inset(-20% ${interpolate(frame, [at + 14, at + 30], [100, 0], clamp)}% -20% 0)`}}>{photo.caption}</span>
						</div>
					</Interactive.Div>
				);
			})}
		</AbsoluteFill>
	);
};

export const PolaroidPictures = Interactive.create({
	Component: PolaroidPicturesInner,
	componentName: '<PolaroidPictures>',
	layout: 'absolute-fill',
});

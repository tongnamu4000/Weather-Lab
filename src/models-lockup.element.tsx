// Remocn "GitHub Sponsors"(하트가 그려지고 위로 올라가면 얼굴이 하나씩 나타남)를 모델 소개로 고친 것
// https://remocn.dev/docs/social/github-sponsors
import React from 'react';
import {AbsoluteFill, Easing, Img, Interactive, interpolate, useCurrentFrame} from 'remotion';

type Props = {
	readonly photos: readonly string[];
	readonly title: string;
	readonly accent: string;
	readonly ink: string;
	readonly background: string;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const soft = {...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1)};
const HEART =
	'M12.0001 4.52853C14.2745 2.23823 17.9866 2.23823 20.2611 4.52853C22.5784 6.86156 22.5784 10.667 20.2611 13.0001L12.0001 21.3199L3.73907 13.0001C1.42175 10.667 1.42175 6.86156 3.73907 4.52853C6.01353 2.23823 9.72563 2.23823 12.0001 4.52853Z';

const SIZE = 470;
const GAP = 70;

const ModelsLockupInner: React.FC<Props> = ({photos, title, accent, ink, background}) => {
	const frame = useCurrentFrame();
	const draw = interpolate(frame, [2, 18], [0, 1], soft);
	const fill = interpolate(frame, [14, 24], [0, 1], clamp);
	const pulse = interpolate(frame, [17, 20, 25, 29], [1, 0.9, 1.08, 1], {...clamp, easing: Easing.inOut(Easing.ease)});
	const dock = interpolate(frame, [25, 40], [0, 1], soft);
	const titleIn = interpolate(frame, [46, 60], [0, 1], soft);
	const rowWidth = photos.length * SIZE + (photos.length - 1) * GAP;
	return (
		<AbsoluteFill style={{backgroundColor: background, color: ink}}>
			{photos.map((src, i) => {
				const p = interpolate(frame, [32 + i * 6, 48 + i * 6], [0, 1], soft);
				return (
					<div
						key={src}
						style={{position: 'absolute', left: 960 - rowWidth / 2 + i * (SIZE + GAP), top: 245, width: SIZE, height: SIZE, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 0 0 10px #FFFDFA', opacity: p, translate: `0 ${(1 - p) * 40}px`, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined}}
					>
						<Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 14%'}} />
					</div>
				);
			})}
			<svg
				viewBox="0 0 24 24"
				width={420}
				height={420}
				style={{position: 'absolute', left: 750, top: 330, translate: `0 ${-412 * dock}px`, scale: (1 - 0.66 * dock) * pulse}}
			>
				<path d={HEART} pathLength={1} fill={accent} fillOpacity={fill} stroke={accent} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 2" strokeDashoffset={1.001 - draw} opacity={frame < 2 ? 0 : 1} />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', fontSize: 124, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.25, whiteSpace: 'nowrap', opacity: titleIn, translate: `0 ${(1 - titleIn) * 26}px`, filter: titleIn < 1 ? `blur(${(1 - titleIn) * 12}px)` : undefined}}>{title}</div>
		</AbsoluteFill>
	);
};

export const ModelsLockup = Interactive.create({
	Component: ModelsLockupInner,
	componentName: '<ModelsLockup>',
	layout: 'absolute-fill',
});

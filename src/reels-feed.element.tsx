// Remocn "Reels Feed"(휴대폰에서 영상을 넘기고 두 번 눌러 하트)를 홍보 영상용으로 고친 것
// https://remocn.dev/docs/social/reels-feed
import React from 'react';
import {AbsoluteFill, Easing, Img, Interactive, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const REEL = {width: 472, height: 1002};

type Props = {
	/** 세로 영상들. 크기는 REEL */
	readonly reels: readonly React.ReactNode[];
	readonly account: string;
	readonly caption: string;
	readonly avatar: string;
	readonly accent: string;
	readonly left: number;
	/** 다음 영상으로 넘기기 시작하는 프레임들 */
	readonly swipeAt: readonly number[];
	/** 두 번 누르는 프레임 */
	readonly likeAt: number;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const HEART = 'M12 20.3s-7.6-4.6-9.4-9.5C1.3 7.4 3.5 4 7.1 4c2.1 0 3.7 1.1 4.9 2.9C13.2 5.1 14.8 4 16.9 4c3.6 0 5.8 3.4 4.5 6.8-1.8 4.9-9.4 9.5-9.4 9.5z';
const COMMENT = 'M20.6 16.6a9 9 0 1 0-3.7 3.6L21.6 21.6z';
const SEND = 'M21.6 2.6L2.6 9.2l7.6 3.6 3.4 7.8zM21.6 2.6L10.2 12.8';
const SWIPE = 10;
const BEZEL = 14;

const Icon: React.FC<{d: string; fill?: string; stroke?: string; scale?: number}> = ({d, fill = 'none', stroke = '#fff', scale = 1}) => (
	<svg width={58} height={58} viewBox="0 0 24 24" style={{scale}}>
		<path d={d} fill={fill} stroke={stroke} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

const ReelsFeedInner: React.FC<Props> = ({reels, account, caption, avatar, accent, left, swipeAt, likeAt}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({fps, frame: frame - 2, config: {mass: 1, damping: 20, stiffness: 120}});
	const page = swipeAt.reduce((sum, at) => sum + interpolate(frame, [at, at + SWIPE], [0, 1], {...clamp, easing: Easing.bezier(0.32, 0.72, 0, 1)}), 0);
	// 하트를 누른 영상에서만 옆 아이콘이 빨갛게 유지됨
	const likedPage = swipeAt.filter((at) => at < likeAt).length;
	const liked = frame >= likeAt + 5 && Math.round(page) === likedPage;
	const burst = spring({fps, frame: frame - likeAt - 4, config: {mass: 0.5, damping: 10, stiffness: 200}});
	const burstOut = interpolate(frame, [likeAt + 16, likeAt + 23], [1, 0], clamp);
	const finger = (() => {
		const swipe = swipeAt.find((at) => frame >= at - 5 && frame <= at + SWIPE);
		if (swipe !== undefined) {
			const p = interpolate(frame, [swipe, swipe + SWIPE - 2], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
			return {x: 0.6, y: 0.72 - 0.4 * p, opacity: interpolate(frame, [swipe - 5, swipe - 1, swipe + SWIPE - 3, swipe + SWIPE], [0, 1, 1, 0], clamp), scale: 1};
		}
		const f = frame - likeAt;
		if (f >= -5 && f <= 9) return {x: 0.5, y: 0.46, opacity: interpolate(f, [-5, -1, 6, 9], [0, 1, 1, 0], clamp), scale: interpolate(f, [-1, 1, 3, 5, 7], [1, 0.78, 1, 0.78, 1], clamp)};
		return null;
	})();
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left, top: (1080 - REEL.height) / 2 - BEZEL, width: REEL.width + BEZEL * 2, height: REEL.height + BEZEL * 2, borderRadius: 74, backgroundColor: '#15100B', translate: `0 ${(1 - enter) * 900}px`, rotate: `${(1 - enter) * 8}deg`}}>
				<div style={{position: 'absolute', left: BEZEL, top: BEZEL, width: REEL.width, height: REEL.height, borderRadius: 60, overflow: 'hidden', backgroundColor: '#000'}}>
					{reels.map((reel, i) => (
						<div key={i} style={{position: 'absolute', left: 0, top: (i - page) * REEL.height, width: REEL.width, height: REEL.height, overflow: 'hidden'}}>
							{reel}
						</div>
					))}
					<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 330, background: 'linear-gradient(180deg, transparent, rgba(20,12,6,.72))'}} />
					<div style={{position: 'absolute', left: REEL.width / 2 - 62, top: 18, width: 124, height: 34, borderRadius: 17, backgroundColor: '#000'}} />
					<div style={{position: 'absolute', right: 20, bottom: 170, display: 'flex', flexDirection: 'column', gap: 30, filter: 'drop-shadow(0 0 5px rgba(20,12,6,.75))'}}>
						<Icon d={HEART} fill={liked ? accent : 'none'} stroke={liked ? accent : '#fff'} scale={liked ? interpolate(frame, [likeAt + 5, likeAt + 9, likeAt + 14], [0.7, 1.25, 1], clamp) : 1} />
						<Icon d={COMMENT} />
						<Icon d={SEND} />
					</div>
					<div style={{position: 'absolute', left: 26, bottom: 44, display: 'flex', alignItems: 'center', gap: 18, color: '#fff', whiteSpace: 'nowrap'}}>
						<div style={{position: 'relative', width: 84, height: 84, borderRadius: '50%', overflow: 'hidden', border: '4px solid #fff', boxSizing: 'border-box', flexShrink: 0}}>
							<Img src={avatar} style={{position: 'absolute', left: 0, top: -5, width: 76, height: 119, objectFit: 'cover'}} />
						</div>
						<div>
							<div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em'}}>{account}</div>
							<div style={{fontSize: 32, fontWeight: 500, lineHeight: 1.3, letterSpacing: '-0.03em'}}>{caption}</div>
						</div>
					</div>
					{frame >= likeAt + 4 && burstOut > 0 ? (
						<svg width={250} height={250} viewBox="0 0 24 24" style={{position: 'absolute', left: REEL.width / 2 - 125, top: REEL.height * 0.46 - 125, scale: burst, opacity: burstOut, rotate: '-8deg'}}>
							<path d={HEART} fill={accent} stroke="#fff" strokeWidth={0.9} strokeLinejoin="round" />
						</svg>
					) : null}
					{finger ? (
						<div style={{position: 'absolute', left: REEL.width * finger.x - 40, top: REEL.height * finger.y - 40, width: 80, height: 80, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,.55)', border: '4px solid #fff', boxSizing: 'border-box', opacity: finger.opacity, scale: finger.scale}} />
					) : null}
				</div>
			</div>
		</AbsoluteFill>
	);
};

export const ReelsFeed = Interactive.create({
	Component: ReelsFeedInner,
	componentName: '<ReelsFeed>',
	layout: 'absolute-fill',
});

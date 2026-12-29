// Remocn "Orbit Lock"(위성이 돌며 모이다 부딪히면 이름이 튀어나옴)을 제품명용으로 고친 것
// https://remocn.dev/docs/logo-stings/orbit-lock
import React from 'react';
import {AbsoluteFill, Easing, Interactive, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig} from 'remotion';

type Props = {
	readonly children?: React.ReactNode;
	/** 궤도 중심과 가장 바깥 반지름 (px) */
	readonly cx: number;
	readonly cy: number;
	readonly outer: number;
	readonly moons?: number;
	readonly coreColor: string;
	readonly moonColor: string;
	readonly flashColor: string;
	/** 부딪히는 프레임 */
	readonly impactAt?: number;
};

const TILT = (64 * Math.PI) / 180;
const TURNS = 1.9;
const TRAIL = 44;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const OrbitLockInner: React.FC<Props> = ({children, cx, cy, outer, moons = 3, coreColor, moonColor, flashColor, impactAt = 26}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const core = outer * 0.15;
	const moonR = outer * 0.062;
	const progress = (t: number) => Math.min(1, Math.max(0, t / impactAt));
	const radius = (p: number) => core + (outer - core) * (1 - Easing.in(Easing.cubic)(p));

	const moonAt = (t: number, i: number) => {
		const p = progress(t);
		const r = radius(p);
		const theta = (i / moons) * Math.PI * 2 + Math.PI * 2 * TURNS * Easing.in(Easing.quad)(p);
		const plane = (i / moons) * Math.PI + Math.PI / 9;
		const lx = r * Math.cos(theta);
		const ly = r * Math.sin(theta) * Math.cos(TILT);
		return {x: cx + lx * Math.cos(plane) - ly * Math.sin(plane), y: cy + lx * Math.sin(plane) + ly * Math.cos(plane), z: r * Math.sin(theta) * Math.sin(TILT)};
	};

	const appear = interpolate(frame, [0, 4], [0, 1], clamp);
	const p = progress(frame);
	const burst = interpolate(frame, [impactAt, impactAt + 2, impactAt + 6], [1, 1.6, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	const coreScale = (1 + 0.3 * p ** 4) * (frame < impactAt ? 1 : burst);
	const ring = interpolate(frame, [impactAt, impactAt + 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const orbitOpacity = interpolate(frame, [0, 6, impactAt - 4, impactAt], [0, 0.45, 0.3, 0], clamp);
	const pop = spring({frame: frame - impactAt - 2, fps, config: {damping: 11, stiffness: 170, mass: 0.7}});

	const bodies = new Array(moons).fill(true).map((_, i) => ({
		i,
		points: new Array(TRAIL + 1).fill(true).map((__, k) => moonAt(frame - k * 0.09, i)),
	}));
	const drawMoon = ({i, points}: (typeof bodies)[number]) => {
		const [head] = points;
		const size = moonR * (1 + (0.18 * head.z) / outer);
		return (
			<g key={i} opacity={appear}>
				{points.slice(1).map((pt, k) => (
					<circle key={k} cx={pt.x} cy={pt.y} r={size * 0.9 * (1 - (k + 1) / points.length)} fill={moonColor} opacity={0.16 * (1 - (k + 1) / points.length)} />
				))}
				<circle cx={head.x} cy={head.y} r={size} fill={moonColor} />
			</g>
		);
	};

	return (
		<AbsoluteFill>
			<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0}}>
				{bodies.map(({i}) => (
					<ellipse key={i} cx={cx} cy={cy} rx={radius(p)} ry={radius(p) * Math.cos(TILT)} transform={`rotate(${(i / moons) * 180 + 20} ${cx} ${cy})`} fill="none" stroke={moonColor} strokeOpacity={orbitOpacity} strokeWidth={3} />
				))}
				{frame < impactAt ? bodies.filter((b) => b.points[0].z < 0).map(drawMoon) : null}
				<circle cx={cx} cy={cy} r={Math.max(0, core * coreScale * appear)} fill={interpolateColors(frame, [impactAt - 2, impactAt + 1], [coreColor, flashColor])} />
				{frame < impactAt ? bodies.filter((b) => b.points[0].z >= 0).map(drawMoon) : null}
				{frame >= impactAt && ring < 1 ? <circle cx={cx} cy={cy} r={core + ring * outer * 1.7} fill="none" stroke={flashColor} strokeWidth={Math.max(1, 34 * (1 - ring))} opacity={1 - ring} /> : null}
			</svg>
			<div style={{position: 'absolute', left: cx, top: cy, translate: '-50% -50%', scale: 0.55 + 0.45 * pop, opacity: interpolate(frame, [impactAt + 2, impactAt + 5], [0, 1], clamp)}}>{children}</div>
		</AbsoluteFill>
	);
};

export const OrbitLock = Interactive.create({
	Component: OrbitLockInner,
	componentName: '<OrbitLock>',
	layout: 'absolute-fill',
});

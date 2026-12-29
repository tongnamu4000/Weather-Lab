// Remotion Elements "Speed Lines"를 제품 사진에 맞게 고친 것
// https://www.remotion.dev/elements/storytelling/speed-lines/
import React from 'react';
import {Interactive, interpolate, random, useCurrentFrame, type InteractivitySchema} from 'remotion';

type SpeedLinesProps = {
	readonly color?: string;
	/** 그리는 영역 크기 */
	readonly width: number;
	readonly height: number;
	/** 선이 모이는 중심과, 비워 둘 타원의 반지름 */
	readonly cx: number;
	readonly cy: number;
	readonly rx: number;
	readonly ry: number;
	/** 시작 프레임과 길이 */
	readonly at?: number;
	readonly length?: number;
	readonly opacity?: number;
};

const COUNT = 64;

const SpeedLinesInner: React.FC<SpeedLinesProps> = ({color = '#ffffff', width, height, cx, cy, rx, ry, at = 0, length = 45, opacity = 0.85}) => {
	const frame = useCurrentFrame() - at;
	if (frame < 0 || frame >= length) return null;
	// 4프레임마다 모양을 바꿈 (눈이 피로하지 않은 깜빡임)
	const seed = Math.floor(frame / 4);
	const far = Math.hypot(width, height);
	// 바깥에서 병 쪽으로 빠르게 뻗어 들어옴
	const reach = interpolate(frame, [0, 7], [1.9, 1], {extrapolateRight: 'clamp'});
	return (
		<svg
			width={width}
			height={height}
			viewBox={`0 0 ${width} ${height}`}
			style={{
				position: 'absolute',
				left: 0,
				top: 0,
				opacity: interpolate(frame, [0, 3, length - 12, length - 1], [0, opacity, opacity, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
			}}
		>
			{new Array(COUNT).fill(true).map((_, i) => {
				const angle = (i / COUNT) * Math.PI * 2 + random(`angle-${i}-${seed}`) * 0.08;
				const spread = 0.009 + random(`spread-${i}-${seed}`) * 0.02;
				const inner = (1 + random(`inner-${i}-${seed}`) * 0.3) * reach;
				const p = (a: number, x: number, y: number) => `${cx + Math.cos(a) * x} ${cy + Math.sin(a) * y}`;
				return <path key={i} d={`M ${p(angle, inner * rx, inner * ry)} L ${p(angle - spread, far, far)} L ${p(angle + spread, far, far)} Z`} fill={color} />;
			})}
		</svg>
	);
};

const speedLinesSchema = {
	color: {type: 'color', default: '#ffffff', description: 'Color'},
} as const satisfies InteractivitySchema;

export const SpeedLines = Interactive.create({
	Component: SpeedLinesInner,
	schema: speedLinesSchema,
	componentName: '<SpeedLines>',
});

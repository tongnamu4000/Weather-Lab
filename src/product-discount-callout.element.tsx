// Remotion Elements "Wiggling Callout"을 광고에 맞게 고친 것
// https://www.remotion.dev/elements/commerce/product-discount-callout/
import {makeCallout} from '@remotion/shapes';
import React from 'react';
import {Easing, Interactive, interpolate, useCurrentFrame, type InteractiveTransformProps} from 'remotion';

type Props = InteractiveTransformProps & {
	children?: React.ReactNode;
	width?: number;
	height?: number;
	color?: string;
	textColor?: string;
	fontSize?: number;
	/** 흔들림이 시작되는 프레임들 */
	wiggleAt?: number[];
};

const ProductDiscountCalloutInner: React.FC<Props> = ({
	style,
	children,
	width = 600,
	height = 300,
	color = '#2563eb',
	textColor = '#ffffff',
	fontSize = 180,
	wiggleAt = [0],
}) => {
	const frame = useCurrentFrame();
	const pointer = height * 0.24;
	const callout = makeCallout({
		width,
		height,
		pointerLength: pointer,
		pointerBaseWidth: height * 0.44,
		pointerPosition: 0.5,
		pointerDirection: 'down',
		cornerRadius: height * 0.15,
	});
	const start = [...wiggleAt].reverse().find((f) => frame >= f) ?? wiggleAt[0];

	return (
		<Interactive.Div name="할인 말풍선" style={{position: 'relative', width, height: height + pointer, ...style}}>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					transformOrigin: '50% 100%',
					rotate: interpolate(frame - start, [0, 7, 14, 20, 26], ['0deg', '10deg', '-7deg', '3deg', '0deg'], {
						easing: Easing.inOut(Easing.quad),
						extrapolateLeft: 'clamp',
						extrapolateRight: 'clamp',
					}),
				}}
			>
				<svg style={{position: 'absolute', width: callout.width, height: callout.height, overflow: 'visible'}} viewBox={`0 0 ${callout.width} ${callout.height}`} xmlns="http://www.w3.org/2000/svg">
					<path d={callout.path} fill={color} />
				</svg>
				<div style={{position: 'relative', height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: textColor, fontSize, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1, whiteSpace: 'nowrap'}}>
					{children}
				</div>
			</div>
		</Interactive.Div>
	);
};

export const ProductDiscountCallout = Interactive.create({
	Component: ProductDiscountCalloutInner,
	componentName: '<ProductDiscountCallout>',
});

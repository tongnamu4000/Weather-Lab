import {Circle} from '@remotion/rough-notation';
import React from 'react';
import {Easing, Interactive, interpolate, useCurrentFrame} from 'remotion';

// Circle Marker (remotion.dev/elements/text/circle-marker), adapted for a title
export const CircleMarker: React.FC<{text: string}> = ({text}) => {
	const frame = useCurrentFrame();

	return (
		<Circle
			name="Circle annotation"
			progress={interpolate(frame, [0, 43], [0, 1], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
				easing: Easing.bezier(0.42, 0, 0.58, 1),
				posterize: 4,
			})}
			seed={interpolate(frame, [0, 89], [1, 90], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
				posterize: 4,
			})}
			roughness={1.8}
			strokeWidth={10}
			color="#ffec4f"
			padding={{left: 30, right: 30, top: 10, bottom: 10}}
			box="inside"
		>
			<Interactive.Span>{text}</Interactive.Span>
		</Circle>
	);
};

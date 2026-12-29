import {Highlight} from '@remotion/rough-notation';
import React from 'react';
import {Easing, Interactive, interpolate, useCurrentFrame} from 'remotion';

// Text Marker (remotion.dev/elements/text/text-marker), adapted for a title
export const TextMarker: React.FC<{text: string}> = ({text}) => {
	const frame = useCurrentFrame();

	return (
		<Highlight
			name="Highlight annotation"
			progress={interpolate(frame, [0, 25], [0, 1], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
				easing: Easing.out(Easing.cubic),
			})}
			color="rgba(255, 236, 79, 0.95)"
			maxRandomnessOffset={10}
			roughness={2.3}
			padding={{left: 20, right: 20}}
			bowing={0}
		>
			<Interactive.Span style={{color: '#171717'}}>{text}</Interactive.Span>
		</Highlight>
	);
};

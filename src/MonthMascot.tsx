import React from 'react';

// original cute characters, one per month (120 x 130 viewBox)
const INK = '#2A2230';

const Face: React.FC<{y: number; gap?: number}> = ({y, gap = 14}) => (
	<g>
		{[-gap, gap].map((dx) => (
			<g key={dx}>
				<circle cx={60 + dx} cy={y} r={5} fill={INK} />
				<circle cx={61.8 + dx} cy={y - 2} r={1.7} fill="#fff" />
				<ellipse cx={60 + dx * 1.55} cy={y + 9} rx={6} ry={3.6} fill="#FF8FA3" opacity={0.8} />
			</g>
		))}
		<path d={`M54 ${y + 7}q6 7 12 0`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
	</g>
);

const Snowman = () => (
	<g>
		<circle cx="60" cy="94" r="34" fill="#F4F9FF" />
		<circle cx="60" cy="50" r="30" fill="#fff" />
		<path d="M34 72q26 14 52 0l2 11q-28 14-56 0z" fill="#E8505B" />
		<path d="M74 80l10 24-13 3-6-25z" fill="#E8505B" />
		<rect x="40" y="6" width="40" height="22" rx="5" fill="#3D6BF5" />
		<rect x="32" y="24" width="56" height="8" rx="4" fill="#3D6BF5" />
		<Face y={47} gap={11} />
		<path d="M60 52l13 4-13 3z" fill="#FF9F43" />
	</g>
);

const Chocolate = () => (
	<g>
		<rect x="24" y="14" width="72" height="108" rx="10" fill="#8A5234" />
		{[20, 45].map((y) => [30, 62].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="28" height="21" rx="5" fill="#A4673F" />))}
		<path d="M24 74h72v38q0 10-10 10H34q-10 0-10-10z" fill="#FF6F91" />
		<path d="M24 74l12 8 12-8 12 8 12-8 12 8 12-8v-5H24z" fill="#FFE3EA" />
		<Face y={94} />
	</g>
);

const Sprout = () => (
	<g>
		<path d="M60 52V30" stroke="#3FA34D" strokeWidth="7" strokeLinecap="round" />
		<path d="M59 34C40 38 24 28 24 10c20-4 34 6 35 24z" fill="#7BD66B" />
		<path d="M61 34c19 4 35-6 35-24-20-4-34 6-35 24z" fill="#5FC457" />
		<path d="M26 86a34 36 0 1 1 68 0c0 22-15 34-34 34S26 108 26 86z" fill="#C8F0A8" />
		<Face y={82} />
	</g>
);

const Blossom = () => (
	<g>
		{[0, 72, 144, 216, 288].map((a) => (
			<path key={a} transform={`rotate(${a} 60 68)`} d="M60 68C34 50 34 18 50 14l10 10 10-10c16 4 16 36-10 54z" fill="#FFB7C9" />
		))}
		<circle cx="60" cy="68" r="30" fill="#FFE1E8" />
		<Face y={64} gap={12} />
	</g>
);

const Carnation = () => (
	<g>
		<path d="M60 78v44" stroke="#3FA34D" strokeWidth="8" strokeLinecap="round" />
		<path d="M59 112c-16 4-28-6-30-18 16-2 28 4 30 18z" fill="#5FC457" />
		<path d="M20 48l8-22 10 9 8-22 14 14 14-14 8 22 10-9 8 22c4 30-17 46-40 46S16 78 20 48z" fill="#FF5C7A" />
		<path d="M30 46l10-8 8 7 12-10 12 10 8-7 10 8" stroke="#FFB3C1" strokeWidth="4" fill="none" strokeLinecap="round" />
		<path d="M42 90h36l-10 16H52z" fill="#3FA34D" />
		<Face y={60} />
	</g>
);

const BY_MONTH: Record<string, React.FC> = {
	'1월': Snowman,
	'2월': Chocolate,
	'3월': Sprout,
	'4월': Blossom,
	'5월': Carnation,
};

export const MonthMascot: React.FC<{month: string; size?: number}> = ({month, size = 120}) => {
	const Character = BY_MONTH[month];
	return Character ? (
		<svg width={size} height={(size * 130) / 120} viewBox="0 0 120 130" style={{overflow: 'visible'}}>
			<Character />
		</svg>
	) : null;
};

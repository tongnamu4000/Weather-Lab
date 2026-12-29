import React from 'react';
import type {Kind} from './weatherData';

const INK = '#3A3350';

const Face: React.FC<{y: number; blink: number; look: number; gap?: number}> = ({y, blink, look, gap = 34}) => (
	<g transform={`translate(${150 + look * 7} ${y})`}>
		{[-1, 1].map((s) => (
			<g key={s}>
				<ellipse cx={s * gap} cy={0} rx={10} ry={13 * blink} fill={INK} />
				{blink > 0.5 ? <circle cx={s * gap + 3} cy={-5} r={4} fill="#fff" /> : null}
				<ellipse cx={s * (gap + 22)} cy={20} rx={13} ry={8} fill="#FF8FA3" opacity={0.65} />
			</g>
		))}
		<path d="M-13 14Q0 30 13 14" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
	</g>
);

const Feet: React.FC<{y: number; step: number; color: string}> = ({y, step, color}) => (
	<>
		<ellipse cx={122} cy={y + Math.max(0, step) * -9} rx={19} ry={12} fill={color} />
		<ellipse cx={178} cy={y + Math.max(0, -step) * -9} rx={19} ry={12} fill={color} />
	</>
);

const CLOUD = 'M78 226C36 226 22 176 56 156C46 108 100 86 124 112C146 68 218 78 220 128C268 122 284 184 246 210C236 222 224 226 210 226Z';

type BuddyProps = {kind: Kind; night: boolean; blink: number; look: number; step: number; spin: number};

// Drawn in a 300 x 300 box
export const WeatherBuddy: React.FC<BuddyProps> = ({kind, night, blink, look, step, spin}) => {
	const face = {blink, look};
	const arm = step * 14;
	if (kind === 'snow') {
		return (
			<>
				<g stroke="#8A5A3B" strokeWidth={8} strokeLinecap="round" fill="none">
					<path d="M84 196L38 168M52 176L44 154" transform={`rotate(${arm} 84 196)`} />
					<path d="M216 196L262 168M248 176L256 154" transform={`rotate(${-arm} 216 196)`} />
				</g>
				<circle cx={150} cy={212} r={74} fill="#fff" stroke="#CFE0F5" strokeWidth={5} />
				<circle cx={150} cy={112} r={64} fill="#fff" stroke="#CFE0F5" strokeWidth={5} />
				<path d="M96 158Q150 188 204 158L208 178Q150 210 92 178Z" fill="#FF6B6B" />
				<path d="M180 178L198 232L172 236L162 184Z" fill="#F0504F" />
				<circle cx={138} cy={222} r={7} fill={INK} />
				<circle cx={138} cy={250} r={7} fill={INK} />
				<Face y={108} {...face} gap={28} />
				<path d={`M${148 + look * 7} 112l${look < 0 ? -30 : 30} 8l${look < 0 ? 28 : -28} 6Z`} fill="#FF9F43" />
				<path d="M92 72Q150 -8 208 72Z" fill="#4D7CFE" />
				<rect x={84} y={62} width={132} height={22} rx={11} fill="#fff" stroke="#CFE0F5" strokeWidth={4} />
				<circle cx={150} cy={26} r={17} fill="#fff" stroke="#CFE0F5" strokeWidth={4} />
			</>
		);
	}
	if (kind === 'rain') {
		return (
			<>
				<Feet y={276} step={step} color="#FFD43B" />
				<path d="M150 88C190 146 218 172 218 208A68 66 0 0 1 82 208C82 172 110 146 150 88Z" fill="#6EC1FF" stroke="#3E97E0" strokeWidth={5} />
				<path d="M108 196Q110 172 126 154" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.7} />
				<Face y={204} {...face} gap={27} />
				<g transform={`rotate(${8 + step * 3} 222 214)`}>
					<path d="M222 224V60" stroke="#8A5A3B" strokeWidth={8} strokeLinecap="round" />
					<path d="M92 92Q104 -14 206 -18Q312 -10 296 92Q276 72 248 92Q222 70 194 92Q168 72 142 92Q116 74 92 92Z" fill="#FF7A7A" stroke="#E45858" strokeWidth={5} strokeLinejoin="round" />
				</g>
				<circle cx={220} cy={216} r={14} fill="#6EC1FF" stroke="#3E97E0" strokeWidth={5} />
			</>
		);
	}
	if (kind === 'clear' && night) {
		return (
			<>
				<Feet y={262} step={step} color="#F2B93B" />
				<circle cx={150} cy={160} r={92} fill="#FFE99A" stroke="#F2C94C" strokeWidth={5} />
				<g fill="#F7D56B"><circle cx={92} cy={136} r={12} /><circle cx={198} cy={222} r={14} /><circle cx={108} cy={222} r={8} /></g>
				<Face y={166} {...face} />
				<path d="M72 112Q96 24 188 34Q262 44 270 118Q236 76 214 96Z" fill="#7C6CF2" />
				<path d="M68 116Q144 66 224 104" stroke="#fff" strokeWidth={22} strokeLinecap="round" fill="none" />
				<circle cx={270} cy={122} r={17} fill="#fff" />
			</>
		);
	}
	if (kind === 'clear') {
		return (
			<>
				<g transform={`rotate(${spin} 150 150)`}>
					{Array.from({length: 12}, (_, i) => (
						<path key={i} d="M134 54L150 12L166 54Z" fill="#FFA62B" stroke="#FFA62B" strokeWidth={8} strokeLinejoin="round" transform={`rotate(${i * 30} 150 150)`} />
					))}
				</g>
				<circle cx={150} cy={150} r={90} fill="#FFD43B" stroke="#FFB52E" strokeWidth={5} />
				<path d="M88 118Q104 82 142 76" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.7} />
				<Face y={152} {...face} />
			</>
		);
	}
	const thunder = kind === 'thunder';
	const mist = kind === 'mist';
	return (
		<>
			{thunder ? <path d="M160 208L118 262H146L130 300L186 244H158L178 208Z" fill="#FFD43B" stroke="#F2A900" strokeWidth={5} strokeLinejoin="round" /> : <Feet y={234} step={step} color={mist ? '#A9B4C6' : '#8FB4E8'} />}
			<path d={CLOUD} fill={thunder ? '#9AA3C7' : mist ? '#E3E8F0' : '#fff'} stroke={thunder ? '#6F79A6' : mist ? '#B4BFD0' : '#B9D3F5'} strokeWidth={5} />
			<Face y={168} {...face} />
			{mist ? (
				<g stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.9}>
					<path d={`M${40 + step * 8} 214H190`} />
					<path d={`M${120 - step * 8} 240H262`} />
				</g>
			) : null}
		</>
	);
};

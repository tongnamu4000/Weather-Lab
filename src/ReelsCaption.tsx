import {loadFont} from '@remotion/google-fonts/NotoSansKR';
import React from 'react';
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const {fontFamily} = loadFont('normal', {
	weights: ['700', '900'],
	ignoreTooManyRequestsWarning: true,
});

const YELLOW = '#FFD43B';
const INK = '#0E1A2B';

export type Word = {text: string; start: number; end: number}; // seconds

export type ReelsCaptionProps = {
	hook: string[][];
	accent: string;
	words: Word[];
	secondPass: Word[];
	cta: string;
};

export const reelsCaptionDefaults: ReelsCaptionProps = {
	hook: [['왜', '이', '영상,'], ['3초면', '끝?']],
	accent: '3초',
	words: [
		{text: '오늘의', start: 3, end: 4.5},
		{text: '핵심은', start: 4.5, end: 6},
		{text: '자막입니다', start: 6, end: 8},
	],
	secondPass: [
		{text: '오늘의', start: 8.3, end: 9.5},
		{text: '핵심은', start: 9.5, end: 10.7},
		{text: '자막입니다', start: 10.7, end: 13},
	],
	cta: '저장 · 팔로우',
};

const usePop = (delay: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping: 12}, durationInFrames: 18});
};

const HookWord: React.FC<{text: string; accent: string; delay: number}> = ({text, accent, delay}) => {
	// visible from the very first frame, only the size pops
	const pop = usePop(delay);
	const [before, after] = text.includes(accent) ? text.split(accent) : [text, null];
	return (
		<span style={{display: 'inline-block', scale: interpolate(pop, [0, 1], [0.85, 1])}}>
			{before}
			{after === null ? null : (
				<>
					<span style={{color: YELLOW}}>{accent}</span>
					{after}
				</>
			)}
		</span>
	);
};

const Hook: React.FC<ReelsCaptionProps> = ({hook, accent}) => (
	<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
		<div style={{position: 'absolute', top: 380, fontSize: 520, fontWeight: 900, color: 'rgba(255,255,255,0.07)', whiteSpace: 'nowrap'}}>
			{accent}
		</div>
		{hook.map((line, i) => (
			<div key={i} style={{display: 'flex', gap: 28, fontSize: 128, fontWeight: 900, lineHeight: 1.35, textShadow: '0 6px 24px rgba(0,0,0,.6)'}}>
				{line.map((word, j) => (
					<HookWord key={word} text={word} accent={accent} delay={i * 8 + j * 4} />
				))}
			</div>
		))}
	</AbsoluteFill>
);

// one big word at a time
const BigWords: React.FC<{words: Word[]; sceneStart: number}> = ({words, sceneStart}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = sceneStart + frame / fps;
	const word = words.find((w) => t >= w.start && t < w.end) ?? words[words.length - 1];
	const pop = spring({frame: frame - Math.round((word.start - sceneStart) * fps), fps, config: {damping: 12}});
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
			<div style={{background: YELLOW, color: INK, borderRadius: 32, padding: '16px 56px', fontSize: 148, fontWeight: 900, scale: interpolate(pop, [0, 1], [0.7, 1])}}>
				{word.text}
			</div>
		</AbsoluteFill>
	);
};

// full sentence, the highlight moves word by word
const CaptionLine: React.FC<{words: Word[]; sceneStart: number}> = ({words, sceneStart}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = sceneStart + frame / fps;
	return (
		<div style={{position: 'absolute', top: 1080, left: 72, right: 72, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px 20px'}}>
			{words.map((w) => {
				const on = t >= w.start && t < w.end;
				const pop = spring({frame: frame - Math.round((w.start - sceneStart) * fps), fps, config: {damping: 12}});
				return (
					<span key={w.text} style={{fontSize: 96, fontWeight: 900, lineHeight: 1.25, borderRadius: 20, padding: '2px 20px', color: on ? INK : '#fff', backgroundColor: on ? YELLOW : 'transparent', scale: on ? interpolate(pop, [0, 1], [0.9, 1.08], {extrapolateRight: 'clamp'}) : 1, textShadow: on ? 'none' : '0 4px 16px rgba(0,0,0,.65)'}}>
						{w.text}
					</span>
				);
			})}
		</div>
	);
};

const Cta: React.FC<{text: string}> = ({text}) => {
	const frame = useCurrentFrame();
	const enter = usePop(0);
	const pulse = interpolate(frame % 30, [0, 15, 29], [1, 1.07, 1]);
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
			<div style={{background: YELLOW, color: INK, borderRadius: 999, padding: '48px 100px', fontSize: 96, fontWeight: 900, scale: enter * pulse, boxShadow: '0 20px 60px rgba(0,0,0,.45)'}}>
				{text}
			</div>
		</AbsoluteFill>
	);
};

export const ReelsCaption: React.FC<ReelsCaptionProps> = (props) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const at = (s: number) => Math.round(s * fps);
	return (
		<AbsoluteFill style={{background: 'linear-gradient(170deg, #2b1b5e, #171436 55%, #0e1a2b)', color: '#fff', fontFamily}}>
			<Sequence durationInFrames={at(3)} name="후킹"><Hook {...props} /></Sequence>
			<Sequence from={at(3)} durationInFrames={at(5)} name="한 단어씩">
				<BigWords words={props.words} sceneStart={3} />
			</Sequence>
			<Sequence from={at(8)} durationInFrames={at(5)} name="문장 강조">
				<CaptionLine words={props.secondPass} sceneStart={8} />
			</Sequence>
			<Sequence from={at(13)} durationInFrames={at(2)} name="CTA"><Cta text={props.cta} /></Sequence>
			<div style={{position: 'absolute', top: 100, left: 72, right: 72, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.2)'}}>
				<div style={{height: '100%', borderRadius: 5, background: YELLOW, width: `${((frame + 1) / durationInFrames) * 100}%`}} />
			</div>
		</AbsoluteFill>
	);
};

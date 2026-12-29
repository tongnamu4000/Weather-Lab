import {ChangelogScroll} from './changelog-scroll.element';
import {Video} from '@remotion/media';
import {loadFont as loadJua} from '@remotion/google-fonts/Jua';
import {loadFont as loadNoto} from '@remotion/google-fonts/NotoSansKR';
import React from 'react';
import {
	AbsoluteFill,
	Interactive,
	Sequence,
	interpolate,
	useCurrentFrame,
	CanvasImage,
	staticFile,
} from 'remotion';
import {Buddy, Caption, Enter, HOOK, LiveText, Roam, Sky, TIP, TempBar, clothesTip, round, weekTips} from './WeatherParts';
import type {Day, Weather, WeatherVideoProps} from './weatherData';

// Every visible element is its own JSX node with literal style values,
// so that it can be selected and edited in Remotion Studio.

const {fontFamily: noto} = loadNoto('normal', {weights: ['700', '900'], ignoreTooManyRequestsWarning: true});
const {fontFamily: jua} = loadJua('normal', {weights: ['400'], ignoreTooManyRequestsWarning: true});

// Tight shadow on purpose: a wide soft one makes the letters look out of focus
const BASE: React.CSSProperties = {fontFamily: `${noto}, sans-serif`, textShadow: '0 2px 3px rgba(8,20,50,.55)'};

const Rounded: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', inset: 0, fontFamily: `${jua}, ${noto}, sans-serif`, fontWeight: 400}}>{children}</div>
);

const CaptionSpot: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', top: 1085, left: 72, right: 72, height: 124, ...BASE}}>
		<Enter side="small" fade={false}>
			<div style={{display: 'flex', justifyContent: 'center'}}>{children}</div>
		</Enter>
	</div>
);

// A day can be missing near midnight
const dateText = (day?: Day) => (!day ? '' : day.today ? '오늘' : `${day.date}일 ${day.weekday}`);

const HookScene: React.FC<{weather: Weather}> = ({weather}) => {
	const frame = useCurrentFrame();
	const place = `지금 ${weather.place}`;
	const hook = weather.kind === 'clear' && weather.night ? '별이 총총!' : HOOK[weather.kind];
	return (
		<div style={{position: 'absolute', left: 0, top: 85, width: 1080, height: 1080, opacity: interpolate(frame, [82, 90], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
			<ChangelogScroll
				name="첫 문구 스크롤"
				width={1080}
				height={1080}
				durationInFrames={90}
				entries={[{date: '', text: hook}, {date: '', text: place}]}
				focus={0}
				kicker={place}
				scrollLength={30}
				scrollRows={20}
				fontFamily={`${jua}, ${noto}, sans-serif`}
				ink="#FFD43B"
				rowInk="#FFFFFF"
				background="transparent"
				grain={false}
				logo={<></>}
				title=""
				url=""
			/>
		</div>
	);
};

const NowScene: React.FC<{weather: Weather}> = ({weather}) => {
	const frame = useCurrentFrame();
	const counted = weather.temp * interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<Enter fade={false}>
				<Interactive.Div name="날씨 카드 유리" style={{position: 'absolute', left: 72, top: 300, width: 936, height: 734, backgroundColor: 'rgba(18,46,99,0.57)', borderRadius: 64, border: '2px solid rgba(255,255,255,.55)', boxSizing: 'border-box', backdropFilter: 'blur(16px) saturate(1.3)', boxShadow: '0 24px 60px rgba(10,25,60,.28), inset 0 2px 0 rgba(255,255,255,.5)', opacity: interpolate(frame, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
			</Enter>
			<Enter>
				<Rounded>
					<LiveText name="지역 이름" live={weather.place} fitChars={7} style={{position: 'absolute', left: 126, top: 340, width: 500, fontSize: 68, color: '#FFFFFF', lineHeight: 1.3, whiteSpace: 'nowrap'}} />
					<LiveText name="현재 기온" live={`${round(counted)}°`} style={{position: 'absolute', left: 126, top: 415, width: 560, fontSize: 260, color: '#FFFFFF', lineHeight: 1.25, whiteSpace: 'nowrap'}} />
					<LiveText name="날씨 상태" live={weather.label} style={{position: 'absolute', left: 554, top: 533, width: 400, fontSize: 92, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'right', whiteSpace: 'nowrap'}} />
				</Rounded>
				<LiveText name="날짜와 시각" live={weather.time} style={{position: 'absolute', left: 604, top: 373, width: 350, fontSize: 34, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<Interactive.Div name="출처" style={{position: 'absolute', left: 72, top: 955, width: 936, fontSize: 30, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'center', whiteSpace: 'nowrap'}}>
					날씨 정보 · OpenWeather
				</Interactive.Div>
			</Enter>
			<Enter delay={8}>
				<Interactive.Div name="체감 칸" style={{position: 'absolute', left: 126, top: 760, width: 262, height: 168, backgroundColor: 'rgba(255,255,255,0.13)', borderRadius: 36}} />
				<Interactive.Div name="체감 제목" style={{position: 'absolute', left: 126, top: 782, width: 262, fontSize: 34, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'center', whiteSpace: 'nowrap'}}>
					체감
				</Interactive.Div>
				<LiveText name="체감 값" live={`${round(weather.feels)}°`} style={{position: 'absolute', left: 126, top: 834, width: 262, fontSize: 54, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'center', whiteSpace: 'nowrap'}} />
			</Enter>
			<Enter delay={13}>
				<Interactive.Div name="습도 칸" style={{position: 'absolute', left: 409, top: 760, width: 262, height: 168, backgroundColor: 'rgba(255,255,255,0.13)', borderRadius: 36}} />
				<Interactive.Div name="습도 제목" style={{position: 'absolute', left: 409, top: 782, width: 262, fontSize: 34, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'center', whiteSpace: 'nowrap'}}>
					습도
				</Interactive.Div>
				<LiveText name="습도 값" live={`${weather.humidity}%`} style={{position: 'absolute', left: 409, top: 834, width: 262, fontSize: 54, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'center', whiteSpace: 'nowrap'}} />
			</Enter>
			<Enter delay={18}>
				<Interactive.Div name="바람 칸" style={{position: 'absolute', left: 692, top: 760, width: 262, height: 168, backgroundColor: 'rgba(255,255,255,0.13)', borderRadius: 36}} />
				<Interactive.Div name="바람 제목" style={{position: 'absolute', left: 692, top: 782, width: 262, fontSize: 34, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'center', whiteSpace: 'nowrap'}}>
					바람
				</Interactive.Div>
				<LiveText name="바람 값" live={`${weather.wind.toFixed(1)}m/s`} style={{position: 'absolute', left: 692, top: 834, width: 262, fontSize: 54, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'center', whiteSpace: 'nowrap'}} />
			</Enter>
		</div>
	);
};

const WeekScene: React.FC<{days: Day[]}> = ({days}) => {
	const frame = useCurrentFrame();
	const partial = days.filter((d) => d.partial).map((d) => (d.today ? '오늘' : `${d.date}일`));
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<Enter fade={false}>
				<Interactive.Div name="일주일 카드 유리" style={{position: 'absolute', left: 72, top: 236, width: 936, height: 798, backgroundColor: 'rgba(18,46,99,0.57)', borderRadius: 64, border: '2px solid rgba(255,255,255,.55)', boxSizing: 'border-box', backdropFilter: 'blur(16px) saturate(1.3)', boxShadow: '0 24px 60px rgba(10,25,60,.28), inset 0 2px 0 rgba(255,255,255,.5)', opacity: interpolate(frame, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
			</Enter>
			<Enter>
				<Rounded>
					<LiveText name="일주일 제목" live={`앞으로 ${days.length}일 날씨`} style={{position: 'absolute', left: 118, top: 262, width: 480, fontSize: 60, color: '#FFFFFF', lineHeight: 1.3, whiteSpace: 'nowrap'}} />
				</Rounded>
				<Interactive.Div name="항목 이름" style={{position: 'absolute', left: 612, top: 290, width: 350, fontSize: 30, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'right', whiteSpace: 'nowrap'}}>
					강수확률 · 최저 · 최고
				</Interactive.Div>
				<LiveText name="안내와 출처" live={`${partial.length ? `${partial.join('·')}은 일부 시간만 반영 · ` : ''}OpenWeather`} style={{position: 'absolute', left: 72, top: 970, width: 936, fontSize: 30, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.3, textAlign: 'center', whiteSpace: 'nowrap'}} />
			</Enter>
			<Enter show={days[0] !== undefined} side="right" delay={6}>
				<LiveText name="1번째 날 날짜" live={dateText(days[0])} style={{position: 'absolute', left: 118, top: 377, width: 150, fontSize: 42, fontWeight: 900, color: '#FFD43B', lineHeight: 1.2, whiteSpace: 'nowrap'}} />
				<Buddy name="1번째 날 캐릭터" live={days[0]?.kind} style={{position: 'absolute', left: 268, top: 360, width: 86, height: 86}} />
				<LiveText name="1번째 날 강수확률" live={`${days[0]?.pop}%`} style={{position: 'absolute', left: 354, top: 380, width: 116, fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<LiveText name="1번째 날 최저" live={`${round(days[0]?.min)}°`} style={{position: 'absolute', left: 470, top: 377, width: 116, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<TempBar name="1번째 날 막대" day={days[0]} days={days} delay={16} style={{position: 'absolute', left: 608, top: 394, width: 240, height: 18, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 9}} />
				<LiveText name="1번째 날 최고" live={`${round(days[0]?.max)}°`} style={{position: 'absolute', left: 850, top: 377, width: 112, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
			</Enter>
			<Enter show={days[1] !== undefined} side="right" delay={11}>
				<Interactive.Div name="2번째 날 구분선" style={{position: 'absolute', left: 118, top: 453, width: 844, height: 2, backgroundColor: 'rgba(255,255,255,0.22)'}} />
				<LiveText name="2번째 날 날짜" live={dateText(days[1])} style={{position: 'absolute', left: 118, top: 479, width: 150, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, whiteSpace: 'nowrap'}} />
				<Buddy name="2번째 날 캐릭터" live={days[1]?.kind} style={{position: 'absolute', left: 268, top: 462, width: 86, height: 86}} />
				<LiveText name="2번째 날 강수확률" live={`${days[1]?.pop}%`} style={{position: 'absolute', left: 354, top: 482, width: 116, fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<LiveText name="2번째 날 최저" live={`${round(days[1]?.min)}°`} style={{position: 'absolute', left: 470, top: 479, width: 116, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<TempBar name="2번째 날 막대" day={days[1]} days={days} delay={21} style={{position: 'absolute', left: 608, top: 496, width: 240, height: 18, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 9}} />
				<LiveText name="2번째 날 최고" live={`${round(days[1]?.max)}°`} style={{position: 'absolute', left: 850, top: 479, width: 112, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
			</Enter>
			<Enter show={days[2] !== undefined} side="right" delay={16}>
				<Interactive.Div name="3번째 날 구분선" style={{position: 'absolute', left: 118, top: 555, width: 844, height: 2, backgroundColor: 'rgba(255,255,255,0.22)'}} />
				<LiveText name="3번째 날 날짜" live={dateText(days[2])} style={{position: 'absolute', left: 118, top: 581, width: 150, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, whiteSpace: 'nowrap'}} />
				<Buddy name="3번째 날 캐릭터" live={days[2]?.kind} style={{position: 'absolute', left: 268, top: 564, width: 86, height: 86}} />
				<LiveText name="3번째 날 강수확률" live={`${days[2]?.pop}%`} style={{position: 'absolute', left: 354, top: 584, width: 116, fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<LiveText name="3번째 날 최저" live={`${round(days[2]?.min)}°`} style={{position: 'absolute', left: 470, top: 581, width: 116, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<TempBar name="3번째 날 막대" day={days[2]} days={days} delay={26} style={{position: 'absolute', left: 608, top: 598, width: 240, height: 18, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 9}} />
				<LiveText name="3번째 날 최고" live={`${round(days[2]?.max)}°`} style={{position: 'absolute', left: 850, top: 581, width: 112, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
			</Enter>
			<Enter show={days[3] !== undefined} side="right" delay={21}>
				<Interactive.Div name="4번째 날 구분선" style={{position: 'absolute', left: 118, top: 657, width: 844, height: 2, backgroundColor: 'rgba(255,255,255,0.22)'}} />
				<LiveText name="4번째 날 날짜" live={dateText(days[3])} style={{position: 'absolute', left: 118, top: 683, width: 150, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, whiteSpace: 'nowrap'}} />
				<Buddy name="4번째 날 캐릭터" live={days[3]?.kind} style={{position: 'absolute', left: 268, top: 666, width: 86, height: 86}} />
				<LiveText name="4번째 날 강수확률" live={`${days[3]?.pop}%`} style={{position: 'absolute', left: 354, top: 686, width: 116, fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<LiveText name="4번째 날 최저" live={`${round(days[3]?.min)}°`} style={{position: 'absolute', left: 470, top: 683, width: 116, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<TempBar name="4번째 날 막대" day={days[3]} days={days} delay={31} style={{position: 'absolute', left: 608, top: 700, width: 240, height: 18, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 9}} />
				<LiveText name="4번째 날 최고" live={`${round(days[3]?.max)}°`} style={{position: 'absolute', left: 850, top: 683, width: 112, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
			</Enter>
			<Enter show={days[4] !== undefined} side="right" delay={26}>
				<Interactive.Div name="5번째 날 구분선" style={{position: 'absolute', left: 118, top: 759, width: 844, height: 2, backgroundColor: 'rgba(255,255,255,0.22)'}} />
				<LiveText name="5번째 날 날짜" live={dateText(days[4])} style={{position: 'absolute', left: 118, top: 785, width: 150, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, whiteSpace: 'nowrap'}} />
				<Buddy name="5번째 날 캐릭터" live={days[4]?.kind} style={{position: 'absolute', left: 268, top: 768, width: 86, height: 86}} />
				<LiveText name="5번째 날 강수확률" live={`${days[4]?.pop}%`} style={{position: 'absolute', left: 354, top: 788, width: 116, fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<LiveText name="5번째 날 최저" live={`${round(days[4]?.min)}°`} style={{position: 'absolute', left: 470, top: 785, width: 116, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<TempBar name="5번째 날 막대" day={days[4]} days={days} delay={36} style={{position: 'absolute', left: 608, top: 802, width: 240, height: 18, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 9}} />
				<LiveText name="5번째 날 최고" live={`${round(days[4]?.max)}°`} style={{position: 'absolute', left: 850, top: 785, width: 112, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
			</Enter>
			<Enter show={days[5] !== undefined} side="right" delay={31}>
				<Interactive.Div name="6번째 날 구분선" style={{position: 'absolute', left: 118, top: 861, width: 844, height: 2, backgroundColor: 'rgba(255,255,255,0.22)'}} />
				<LiveText name="6번째 날 날짜" live={dateText(days[5])} style={{position: 'absolute', left: 118, top: 887, width: 150, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, whiteSpace: 'nowrap'}} />
				<Buddy name="6번째 날 캐릭터" live={days[5]?.kind} style={{position: 'absolute', left: 268, top: 870, width: 86, height: 86}} />
				<LiveText name="6번째 날 강수확률" live={`${days[5]?.pop}%`} style={{position: 'absolute', left: 354, top: 890, width: 116, fontSize: 36, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<LiveText name="6번째 날 최저" live={`${round(days[5]?.min)}°`} style={{position: 'absolute', left: 470, top: 887, width: 116, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
				<TempBar name="6번째 날 막대" day={days[5]} days={days} delay={41} style={{position: 'absolute', left: 608, top: 904, width: 240, height: 18, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 9}} />
				<LiveText name="6번째 날 최고" live={`${round(days[5]?.max)}°`} style={{position: 'absolute', left: 850, top: 887, width: 112, fontSize: 42, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2, textAlign: 'right', whiteSpace: 'nowrap'}} />
			</Enter>
		</div>
	);
};

export const WeatherVideo: React.FC<WeatherVideoProps> = ({weather}) => {
	if (!weather) return null;
	const [news, extreme] = weekTips(weather.days);
	return (
		<>
			<AbsoluteFill style={BASE}>
				<Sky name="하늘 배경" weather={weather} />
				<Roam>
					<Buddy
						name="돌아다니는 캐릭터"
						live={weather.kind}
						night={weather.night}
						moving
						style={{
							width: 360,
							height: 360,
							filter: 'drop-shadow(0 18px 22px rgba(10,25,60,.3))',
							translate: '64.4px -164.4px'
						}}
					/>
				</Roam>
				<Sequence name="첫 문구" durationInFrames={90}><HookScene weather={weather} /></Sequence>
				<Sequence name="날씨 카드" from={90} durationInFrames={180}><NowScene weather={weather} /></Sequence>
				<Sequence name="자막 1" from={90} durationInFrames={90}>
					<CaptionSpot>
						<Caption
							name="자막 1 글자"
							live={TIP[weather.kind]}
							style={{fontSize: 60, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.25, padding: '24px 32px', backgroundColor: 'rgba(18,46,99,0.57)', borderRadius: 44, border: '2px solid rgba(255,255,255,.55)'}}
							text={''}
						/>
					</CaptionSpot>
				</Sequence>
				<Sequence name="자막 2" from={180} durationInFrames={90}>
					<CaptionSpot>
						<Caption name="자막 2 글자" live={clothesTip(weather.feels)} style={{fontSize: 60, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.25, padding: '24px 32px', backgroundColor: 'rgba(18,46,99,0.57)', borderRadius: 44, border: '2px solid rgba(255,255,255,.55)'}} />
					</CaptionSpot>
				</Sequence>
				<Sequence name="일주일 카드" from={270} durationInFrames={330}><WeekScene days={weather.days} /></Sequence>
				<Sequence name="자막 3" from={270} durationInFrames={165}>
					<CaptionSpot>
						<Caption name="자막 3 글자" live={news} style={{fontSize: 60, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.25, padding: '24px 32px', backgroundColor: 'rgba(18,46,99,0.57)', borderRadius: 44, border: '2px solid rgba(255,255,255,.55)'}} />
					</CaptionSpot>
				</Sequence>
				<Sequence name="자막 4" from={435} durationInFrames={165}>
					<CaptionSpot>
						<Caption name="자막 4 글자" live={extreme} style={{fontSize: 60, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.25, padding: '24px 32px', backgroundColor: 'rgba(18,46,99,0.57)', borderRadius: 44, border: '2px solid rgba(255,255,255,.55)'}} />
					</CaptionSpot>
				</Sequence>
			</AbsoluteFill>
			<CanvasImage
				src={staticFile('news.png')}
				style={{
					position: 'absolute',
					width: 2348,
					height: 1696,
					scale: 0.167,
					translate: '-290.1px -706.4px'
				}}
			/>
			<Video
				src={staticFile('promo-v7.mp4')}
				durationInFrames={450.57}
				style={{
					position: 'absolute',
					width: 1920,
					height: 1080,
					scale: 0.226,
					translate: '-743px 1258px'
				}}
				from={450}
			/>
			<Video
				src={staticFile('promo-v7.mp4')}
				durationInFrames={450.57}
				style={{
					position: 'absolute',
					width: 1920,
					height: 1080,
					scale: 0.226,
					translate: '-743px 1258px'
				}}
			/>
			<Video
				src={staticFile('map_sky.mp4')}
				durationInFrames={540}
				style={{
					position: 'absolute',
					width: 1920,
					height: 1080,
					rotate: '1deg',
					scale: 0.241,
					translate: '-726.4px -405.8px'
				}}
				from={538}
			/>
			<Video
				src={staticFile('map_sky.mp4')}
				durationInFrames={540}
				style={{
					position: 'absolute',
					width: 1920,
					height: 1080,
					rotate: '1deg',
					scale: 0.241,
					translate: '-726.4px -405.8px'
				}}
			/>
		</>
	);
};

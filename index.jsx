import {WeatherVideo} from './src/WeatherVideo';
import {loadWeather} from './src/weatherData';
import {MapSky} from './src/MapSky';
import {MapStory, mapStoryDefaults} from './src/MapStory';
import {MapStoryV2, mapStoryV2Defaults} from './src/MapStoryV2';
import {DataChart} from './src/DataChart';
import {ProductPromo, productPromoDefaults} from './src/ProductPromo';
import {ProductPromoV2, productPromoV2Defaults} from './src/ProductPromoV2';
import {ProductPromoV4, productPromoV4Defaults} from './src/ProductPromoV4';
import {ProductPromoV3, productPromoV3Defaults} from './src/ProductPromoV3';
import {CardNews, cardNewsDefaults} from './src/CardNews';
import {ReelsCaption, reelsCaptionDefaults} from './src/ReelsCaption';
import {NewsBrief, newsBriefDefaults} from './src/NewsBrief';
import {MapFlyover} from './map-flyover.element';
import {CircleMarker} from './circle-marker.element';
import {TextMarker} from './text-marker.element';
import {RoundedCaptions} from './rounded-captions.element';
import {loadFont as loadArchivoBlack} from '@remotion/google-fonts/ArchivoBlack';
import {Audio} from '@remotion/media';
import React from 'react';
import {
 AbsoluteFill,
 Composition,
 registerRoot,
 staticFile,
 useCurrentFrame,
 Sequence,
 Interactive,
} from 'remotion';
loadArchivoBlack('normal', {
 weights: ['400'],
 subsets: ['latin']
});

function Forecast({answer=false}){
 const f=useCurrentFrame(), t=f/30;
 return <AbsoluteFill
  style={{
   background: 'linear-gradient(#122859,#487bc1 61%,#cde6ff)',
   color: '#c8c7dc',
   fontFamily: 'Archivo Black',
   textAlign: 'center'
  }}
 >
 <div style={{marginTop:100,fontSize:27,letterSpacing:4,color:'#bbdbff'}}>서울  /  신림동</div>
 <div style={{marginTop:20,fontSize:76,fontWeight:900,letterSpacing:-4}}>{t<3.55?<CircleMarker text="오늘은 눈"/>:<Sequence from={107} layout="none" name="제목 형광펜"><TextMarker text="빙판길 주의"/></Sequence>}</div>
 <div style={{fontSize:28,color:'#d2edff',marginTop:16}}>{t<3.55?'하얗게 물드는 거리':'천천히 걸어가세요'}</div>
 <svg viewBox="0 0 720 1280" style={{position:'absolute',inset:0}}>
 <circle cx="518" cy="460" r="84" fill="#fff1bd"/>
 <path d="M0 650L165 490L390 710L530 596L720 742V1280H0Z" fill="#628dc9"/>
 <path d="M0 747Q250 600 720 800V1280H0" fill="#e4f1ff"/>
 {Array.from({length:16},(_,i)=><g transform={'translate('+((i*171)%750)+' '+(665+i*14)+') scale('+(0.48+i*.036)+')'} key={i}>
 <path d="M-6 0V-60H6V0" fill="#1a3560"/><path d="M0-180L-69-32H69Z" fill="#183c65"/><path d="M0-186L-42-98L-6-117L20-98L43-98Z" fill="white"/></g>)}
 <path d="M0 880Q300 790 720 920V1280H0" fill="#f8fbff"/>
 {Array.from({length:125},(_,i)=><circle key={i} cx={(i*173)%720+Math.sin(i+f/36)*16} cy={(i*251+f*(1+i%4))%940} r={1+i%5} fill="white" opacity=".76"/>)}</svg>
 <div style={{position:'absolute',bottom:78,width:'100%',fontSize:22,color:'#395789'}}>날씨 릴스 실습용 가상 예보</div>
 <Sequence from={30} name="내레이션">{answer?<CaptionedAudio />:<Audio src={staticFile('voice.mp3')}/>}</Sequence>
 </AbsoluteFill>
}
const Root=()=><>
 {['Practice','Answer'].map(id=><Composition key={id} id={id} component={Forecast} defaultProps={{answer:id==='Answer'}} durationInFrames={240} fps={30} width={720} height={1280}/>)}
 <Composition
  id="CaptionedAudio"
  component={CaptionedAudio}
  durationInFrames={182}
  fps={30}
  width={720}
  height={1280}
 />
 <Composition id="WeatherVideo" component={WeatherVideo} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{lat: null, lon: null, weather: null}} calculateMetadata={loadWeather}/>
 <Composition id="NewsBrief" component={NewsBrief} durationInFrames={720} fps={30} width={1920} height={1080} defaultProps={newsBriefDefaults}/>
 <Composition id="ReelsCaption" component={ReelsCaption} durationInFrames={450} fps={30} width={1080} height={1920} defaultProps={reelsCaptionDefaults}/>
 <Composition id="CardNews" component={CardNews} durationInFrames={450} fps={30} width={1080} height={1080} defaultProps={cardNewsDefaults}/>
 <Composition id="ProductPromo" component={ProductPromo} durationInFrames={450} fps={30} width={1920} height={1080} defaultProps={productPromoDefaults}/>
 <Composition id="ProductPromoV2" component={ProductPromoV2} durationInFrames={450} fps={30} width={1920} height={1080} defaultProps={productPromoV2Defaults}/>
 <Composition id="ProductPromoV3" component={ProductPromoV3} durationInFrames={750} fps={30} width={1920} height={1080} defaultProps={productPromoV3Defaults}/>
 <Composition id="ProductPromoV4" component={ProductPromoV4} durationInFrames={600} fps={30} width={1920} height={1080} defaultProps={productPromoV4Defaults}/>
 <Composition id="MapStory" component={MapStory} durationInFrames={540} fps={30} width={1920} height={1080} defaultProps={mapStoryDefaults}/>
 <Composition id="MapStoryV2" component={MapStoryV2} durationInFrames={540} fps={30} width={1920} height={1080} defaultProps={mapStoryV2Defaults}/>
 <Composition id="MapSky" component={MapSky} durationInFrames={540} fps={30} width={1920} height={1080}/>
 <Composition id="DataChart" component={DataChart} durationInFrames={480} fps={30} width={1920} height={1080}/>
 <Composition id="MapFlyover" component={MapFlyoverScene} durationInFrames={285} fps={30} width={720} height={1280}/>
</>;
registerRoot(Root);

function MapFlyoverScene(){
 return <>
  <AbsoluteFill></AbsoluteFill>
  <MapFlyover
   durationInFrames={285}
   name="A-to-B Map Flyover"
   origin={[126.7906, 37.5583]}
   originLabel="김포"
   destination={[141.6923, 42.7752]}
   destinationLabel="홋카이도"
   lineWidth={12}
   from={0}
   style={{position: 'absolute'}}
  />
 </>;
}

const CaptionedAudioInner = () => {
 return (
  <>
   <Audio src={staticFile('voice.mp3')} />
   <RoundedCaptions
    combineTokensWithinMilliseconds={2000}
    width={900}
    captions={[{
     text: '신림동에',
     startMs: 380,
     endMs: 1000,
     timestampMs: 690,
     confidence: null
    }, {
     text: ' 눈이',
     startMs: 1000,
     endMs: 1280,
     timestampMs: 1140,
     confidence: null
    }, {
     text: ' 내려요.',
     startMs: 1280,
     endMs: 2420,
     timestampMs: 1850,
     confidence: null
    }, {
     text: ' 외출 전',
     startMs: 2780,
     endMs: 3760,
     timestampMs: 3270,
     confidence: null
    }, {
     text: ' 미끄러운',
     startMs: 3760,
     endMs: 4320,
     timestampMs: 4040,
     confidence: null
    }, {
     text: ' 길을',
     startMs: 4320,
     endMs: 4680,
     timestampMs: 4500,
     confidence: null
    }, {
     text: ' 조심하세요.',
     startMs: 4680,
     endMs: 6048,
     timestampMs: 5364,
     confidence: null
    }]}
    style={{
     bottom: 120,
     left: '50%',
     transform: 'translateX(-50%)',
     position: 'absolute'
    }}
   />
   <Sequence
    name="NewsBrief"
    width={1920}
    height={1080}
    durationInFrames={720}
    style={{position: 'absolute'}}
   >
    <NewsBrief
     dateLabel="2026.12.28"
     headline="AI 반도체 수출 역대 최대"
     subline="12월 1~20일 87억 달러 · 전년 대비 +21%"
     stats={[{
      value: 87,
      prefix: '',
      unit: '억 달러',
      label: 'AI 반도체 수출액'
     }, {
      value: 21,
      prefix: '+',
      unit: '%',
      label: '전년 대비 증감'
     }, {
      value: 20,
      prefix: '',
      unit: '일간',
      label: '집계 기간 (12월 1~20일)'
     }]}
     points={['AI 반도체 수출, 역대 최대 기록', '12월 1~20일 수출액 87억 달러', '전년 대비 21% 증가']}
     source="산업통상자원부 · 관세청"
    />
   </Sequence>
   <Sequence
    name="ReelsCaption"
    width={1080}
    height={1920}
    durationInFrames={450}
    style={{position: 'absolute'}}
   >
    <ReelsCaption
     hook={[['왜', '이', '영상,'], ['3초면', '끝?']]}
     accent="3초"
     words={[{
      text: '오늘의',
      start: 3,
      end: 4.5
     }, {
      text: '핵심은',
      start: 4.5,
      end: 6
     }, {
      text: '자막입니다',
      start: 6,
      end: 8
     }]}
     secondPass={[{
      text: '오늘의',
      start: 8.3,
      end: 9.5
     }, {
      text: '핵심은',
      start: 9.5,
      end: 10.7
     }, {
      text: '자막입니다',
      start: 10.7,
      end: 13
     }]}
     cta="저장 · 팔로우"
    />
   </Sequence>
   <Sequence
    name="CardNews"
    width={1080}
    height={1080}
    durationInFrames={450}
    style={{position: 'absolute'}}
   >
    <CardNews
     slides={[{
      type: 'cover',
      title: '하루 20분 공부법',
      subtitle: '꾸준함이 이기는 작은 습관'
     }, {
      type: 'body',
      eyebrow: '습관 1',
      title: '시간보다 장소를 정하세요',
      bullets: ['같은 카페 · 같은 자리', '책상에는 책만 올려두기']
     }, {
      type: 'body',
      eyebrow: '습관 2',
      title: '20분은 짧아도 매일',
      bullets: ['타이머 20분 맞추기', '끝나면 체크 표시']
     }, {
      type: 'body',
      eyebrow: '습관 3',
      title: '어제 배운 것을 한 줄로',
      bullets: ['배운 것 한 줄 요약', '다음 날 첫 3분 복습']
     }, {
      type: 'body',
      eyebrow: '한 달 뒤',
      title: '20분이 쌓이면 10시간',
      bullets: ['20분 × 30일 = 600분', '작게 시작해 끝까지']
     }, {
      type: 'cta',
      title: '오늘부터 20분 시작하기',
      cta: '저장 · 공유'
     }]}
    />
   </Sequence>
   <Sequence
    name="ProductPromo"
    width={1920}
    height={1080}
    durationInFrames={450}
    style={{position: 'absolute'}}
   >
    <ProductPromo
     name="FrenchAde 미니파우치"
     image="제품.png"
     points={['고급소재 사용', '세련된 컬러', '기분좋은 촉감']}
     listPrice={290000}
     discount={90}
     salePrice={29000}
     cta="지금 주문하기"
    />
   </Sequence>
   <Sequence
    name="DataChart"
    width={1920}
    height={1080}
    durationInFrames={480}
    style={{position: 'absolute'}}
   >
    <DataChart />
   </Sequence>
   <Sequence
    name="MapFlyover"
    width={720}
    height={1280}
    durationInFrames={285}
    style={{position: 'absolute'}}
   >
    <MapFlyoverScene />
   </Sequence>
  </>
 );
};

export const CaptionedAudio = Interactive.create({
 Component: CaptionedAudioInner,
 layout: 'absolute-fill',
});

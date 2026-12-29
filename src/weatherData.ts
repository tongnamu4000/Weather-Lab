import {getRemotionEnvironment, type CalculateMetadataFunction} from 'remotion';

export type Kind = 'clear' | 'cloud' | 'rain' | 'snow' | 'thunder' | 'mist';

export type Day = {
	weekday: string;
	date: number;
	today: boolean;
	kind: Kind;
	min: number;
	max: number;
	pop: number; // chance of rain or snow, %
	partial: boolean; // the forecast covers only part of this day
};

export type Weather = {
	place: string;
	located: boolean; // false = Seoul City Hall fallback
	kind: Kind;
	label: string;
	night: boolean;
	temp: number;
	feels: number;
	humidity: number;
	wind: number;
	time: string;
	days: Day[];
};

export type WeatherVideoProps = {
	lat: number | null; // fill both in to pin a location (e.g. for rendering)
	lon: number | null;
	weather: Weather | null; // filled in automatically
};

const CITY_HALL = {lat: 37.5663, lon: 126.9779};
const API = 'https://api.openweathermap.org';

type Point = {lat: number; lon: number};

const askBrowser = () =>
	new Promise<Point | null>((resolve) => {
		// The render browser has no user to ask
		if (!getRemotionEnvironment().isStudio || !navigator.geolocation) {
			resolve(null);
			return;
		}
		const timer = setTimeout(() => resolve(null), 15000);
		const done = (p: Point | null) => {
			clearTimeout(timer);
			resolve(p);
		};
		navigator.geolocation.getCurrentPosition(
			(pos) => done({lat: pos.coords.latitude, lon: pos.coords.longitude}),
			() => done(null),
			{timeout: 10000, maximumAge: 600000},
		);
	});

const describe = (id: number): {kind: Kind; label: string} => {
	if (id < 300) return {kind: 'thunder', label: '천둥번개'};
	if (id < 400) return {kind: 'rain', label: '이슬비'};
	if (id < 600) return {kind: 'rain', label: id === 500 ? '약한 비' : id >= 520 ? '소나기' : '비'};
	if (id >= 611 && id <= 616) return {kind: 'snow', label: '진눈깨비'};
	if (id < 700) return {kind: 'snow', label: id === 600 ? '약한 눈' : id === 602 || id === 622 ? '함박눈' : '눈'};
	if (id === 731 || id === 751 || id === 761) return {kind: 'mist', label: '먼지'};
	if (id < 800) return {kind: 'mist', label: '안개'};
	if (id === 800) return {kind: 'clear', label: '맑음'};
	if (id === 801) return {kind: 'clear', label: '구름 조금'};
	return {kind: 'cloud', label: id === 804 ? '흐림' : '구름 많음'};
};

type Slot = {dt: number; pop?: number; main: {temp: number}; weather: {id: number}[]};

const WET: Kind[] = ['thunder', 'snow', 'rain'];

// The free forecast is a list of 3-hour slots, so fold it into calendar days
const toDays = (slots: Slot[], now: Slot, timezone: number): Day[] => {
	const local = (s: Slot) => new Date((s.dt + timezone) * 1000);
	const groups = new Map<string, Slot[]>();
	for (const slot of [now, ...slots]) {
		const id = local(slot).toISOString().slice(0, 10);
		groups.set(id, [...(groups.get(id) ?? []), slot]);
	}
	return [...groups.values()].map((group, i) => {
		const kinds = group.map((s) => describe(s.weather[0].id).kind);
		const daytime = kinds.filter((_, j) => local(group[j]).getUTCHours() >= 9 && local(group[j]).getUTCHours() <= 18);
		const pool = daytime.length ? daytime : kinds;
		const count = (k: Kind) => pool.filter((x) => x === k).length;
		const temps = group.map((s) => s.main.temp);
		const date = local(group[0]);
		return {
			weekday: '일월화수목금토'[date.getUTCDay()],
			date: date.getUTCDate(),
			today: i === 0,
			kind: WET.find((k) => kinds.includes(k)) ?? pool.reduce((a, b) => (count(b) > count(a) ? b : a)),
			min: Math.min(...temps),
			max: Math.max(...temps),
			pop: Math.round(Math.max(...group.map((s) => s.pop ?? 0)) * 100),
			partial: group.length < 8,
		};
	});
};

export const loadWeather: CalculateMetadataFunction<WeatherVideoProps> = async ({props, abortSignal}) => {
	if (props.weather) return {props};

	const key = process.env.OPENWEATHER_API_KEY;
	if (!key) throw new Error('.env 파일에 OPENWEATHER_API_KEY가 없습니다.');

	const pinned = props.lat !== null && props.lon !== null ? {lat: props.lat, lon: props.lon} : null;
	const found = pinned ?? (await askBrowser());
	const {lat, lon} = found ?? CITY_HALL;
	const query = `lat=${lat}&lon=${lon}&appid=${key}`;

	const [now, forecast] = await Promise.all(
		['weather', 'forecast'].map(async (type) => {
			const res = await fetch(`${API}/data/2.5/${type}?${query}&units=metric`, {signal: abortSignal});
			if (!res.ok) throw new Error(`날씨 정보를 받지 못했습니다. (OpenWeather 응답 ${res.status})`);
			return res.json();
		}),
	);

	let place = '서울시청';
	if (found) {
		place = now.name || '현재 위치';
		const geo = await fetch(`${API}/geo/1.0/reverse?${query}&limit=1`, {signal: abortSignal}).catch(() => null);
		if (geo?.ok) {
			const [spot] = await geo.json();
			place = spot?.local_names?.ko ?? spot?.name ?? place;
		}
	}

	const local = new Date((now.dt + now.timezone) * 1000);
	const minute = String(local.getUTCMinutes()).padStart(2, '0');
	return {
		props: {
			...props,
			weather: {
				place,
				located: found !== null,
				...describe(now.weather[0].id),
				night: now.dt < now.sys.sunrise || now.dt >= now.sys.sunset,
				temp: now.main.temp,
				feels: now.main.feels_like,
				humidity: now.main.humidity,
				wind: now.wind.speed,
				time: `${local.getUTCMonth() + 1}월 ${local.getUTCDate()}일 ${local.getUTCHours()}:${minute}`,
				days: toDays(forecast.list, now, now.timezone),
			},
		},
	};
};

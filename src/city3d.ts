import * as THREE from 'three';

// 좌표: 1 = 1m, 원점 = map.png 중심, x 동쪽, z 남쪽, y 위
export const M_PER_PX = 1.339894398350123; // map.png 원본 1px
const GROUND = {minX: -8620.32, minZ: -8430.88, size: 17463.37};
export const pxToWorld = (x: number, y: number, map: {width: number; height: number}) =>
  new THREE.Vector3((x - map.width / 2) * M_PER_PX, 0, (y - map.height / 2) * M_PER_PX);

export type CameraPose = {target: THREE.Vector3; dist: number; pitch: number; heading: number};
export type City = {
  render: (o: {pose: CameraPose; progress: number; time: number; clear: number}) => void;
  project: (p: THREE.Vector3) => {x: number; y: number; visible: boolean};
  dispose: () => void;
};

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

const buildBuildings = (data: Int16Array) => {
  const count = data[0] + data[1] * 32768;
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  let o = 2;
  for (let b = 0; b < count; b++) {
    const h = data[o++] / 10;
    const base = data[o++] / 10;
    const n = data[o++];
    let pts: THREE.Vector2[] = [];
    for (let i = 0; i < n; i++) pts.push(new THREE.Vector2(data[o++] / 4, data[o++] / 4));
    if (THREE.ShapeUtils.area(pts) < 0) pts = pts.reverse();
    const tone = 0.8 + hash(b + 0.5) * 0.18;
    const warm = hash(b + 0.25) * 0.07;
    const c = [tone, tone - warm * 0.5, tone - warm];
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % n];
      const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const nx = (q.y - p.y) / len;
      const nz = -(q.x - p.x) / len;
      const v = pos.length / 3;
      pos.push(p.x, base, p.y, q.x, base, q.y, q.x, h, q.y, p.x, h, p.y);
      for (let k = 0; k < 4; k++) {
        nor.push(nx, 0, nz);
        const ao = k < 2 ? 0.62 : 1;
        col.push(c[0] * ao, c[1] * ao, c[2] * ao);
      }
      idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
    }
    const v = pos.length / 3;
    for (const p of pts) {
      pos.push(p.x, h, p.y);
      nor.push(0, 1, 0);
      col.push(c[0], c[1], c[2]);
    }
    for (const [a, d, e] of THREE.ShapeUtils.triangulateShape(pts, [])) idx.push(v + a, v + e, v + d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
};

// 매 프레임 같은 결과가 나오는 구름 모양(반복 가능한 3D 노이즈)
const buildNoise = () => {
  const N = 64;
  const out = new Uint8Array(N * N * N);
  const lattice = (x: number, y: number, z: number, p: number, s: number) =>
    hash(((x % p) + p) % p + (((y % p) + p) % p) * 57 + (((z % p) + p) % p) * 3249 + s);
  const sm = (t: number) => t * t * (3 - 2 * t);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const value = (x: number, y: number, z: number, p: number, s: number) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const u = sm(x - X), v = sm(y - Y), w = sm(z - Z);
    const l = (i: number, j: number, k: number) => lattice(X + i, Y + j, Z + k, p, s);
    return mix(
      mix(mix(l(0, 0, 0), l(1, 0, 0), u), mix(l(0, 1, 0), l(1, 1, 0), u), v),
      mix(mix(l(0, 0, 1), l(1, 0, 1), u), mix(l(0, 1, 1), l(1, 1, 1), u), v), w);
  };
  let i = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0, a = 0.5;
    for (let f = 4, k = 0; k < 4; k++, f *= 2, a *= 0.5) s += a * value((x / N) * f, (y / N) * f, (z / N) * f, f, k * 17.3);
    out[i++] = Math.min(255, (s / 0.9375) * 255);
  }
  const t = new THREE.Data3DTexture(out, N, N, N);
  t.format = THREE.RedFormat;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
};

const COMPOSITE = /* glsl */ `
precision highp float;
precision highp sampler3D;
uniform sampler2D tColor, tDepth;
uniform sampler3D tNoise;
uniform mat4 invProj, camWorld;
uniform vec3 camPos, sun;
uniform float time, clear;
varying vec2 vUv;
const float LO = 760.0, HI = 1330.0;
const vec3 HAZE = vec3(0.40, 0.60, 0.90);

float density(vec3 p, bool fine) {
  float h = (p.y - LO) / (HI - LO);
  if (h < 0.0 || h > 1.0) return 0.0;
  vec3 q = p + vec3(time * 14.0, 0.0, time * 5.0);
  float shape = texture(tNoise, vec3(q.x, 0.0, q.z) / 9000.0 + 0.13).r;
  float body = texture(tNoise, q * vec3(1.0, 1.5, 1.0) / 2600.0).r;
  float d = shape * 0.55 + body * 0.6;
  if (fine) d -= (1.0 - texture(tNoise, q / 620.0).r) * 0.16 - 0.06;
  // 경로 주변은 하늘을 열어 지도가 보이게 함
  float open = 1.0 - smoothstep(0.75, 1.5, length((p.xz - vec2(-100.0, -350.0)) / vec2(2500.0, 1900.0)));
  float cover = 0.615 + open * clear * 0.6;
  float round_ = smoothstep(0.0, 0.18, h) * (1.0 - smoothstep(0.45, 1.0, h));
  return clamp((d - cover) * 5.0, 0.0, 1.0) * round_;
}
vec3 sky(vec3 d) {
  float y = max(d.y, 0.0);
  vec3 c = mix(HAZE, vec3(0.05, 0.17, 0.50), pow(clamp(y * 1.7, 0.0, 1.0), 0.6));
  float s = max(dot(d, sun), 0.0);
  return c + vec3(1.0, 0.8, 0.5) * (pow(s, 12.0) * 0.18 + pow(s, 900.0) * 6.0);
}
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec4 v = invProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 vd = normalize(v.xyz / v.w);
  vec3 dir = normalize((camWorld * vec4(vd, 0.0)).xyz);
  float z = texture2D(tDepth, vUv).r;
  vec3 col; float dist = 60000.0;
  if (z < 1.0) {
    vec4 q = invProj * vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
    dist = length(q.xyz / q.w);
    vec3 wp = camPos + dir * dist;
    col = texture2D(tColor, vUv).rgb;
    vec3 sp = wp + sun * ((950.0 - wp.y) / sun.y);
    col *= 1.0 - 0.42 * density(sp, false);
    float edge = smoothstep(6000.0, 8200.0, max(abs(wp.x), abs(wp.z)));
    float fog = 1.0 - exp(-pow(dist / 12500.0, 2.0));
    col = mix(col, HAZE, max(fog, edge));
  } else col = sky(dir);

  float t0 = 0.0, t1 = -1.0;
  if (abs(dir.y) > 1e-4) {
    float a = (LO - camPos.y) / dir.y, b = (HI - camPos.y) / dir.y;
    t0 = max(min(a, b), 0.0); t1 = min(max(a, b), min(dist, 22000.0));
  }
  if (t1 > t0) {
    const int N = 72;
    float dt = min((t1 - t0) / float(N), 130.0);
    float t = t0 + dt * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float T = 1.0; vec3 L = vec3(0.0); float md = 0.0, mw = 0.0;
    float mu = dot(dir, sun);
    float phase = 0.75 + 0.7 * pow(max(mu, 0.0), 6.0);
    for (int i = 0; i < N; i++) {
      if (t > t1 || T < 0.02) break;
      vec3 p = camPos + dir * t;
      float d = density(p, true);
      if (d > 0.003) {
        float od = 0.0;
        for (int j = 1; j <= 4; j++) od += density(p + sun * float(j) * 65.0, false) * 65.0;
        float li = exp(-od * 0.010) * 0.8 + 0.2 * exp(-od * 0.002);
        float h = (p.y - LO) / (HI - LO);
        vec3 c = vec3(2.1, 1.92, 1.66) * li * phase + mix(vec3(0.34, 0.42, 0.54), vec3(0.50, 0.60, 0.74), h) * 0.75;
        float a = 1.0 - exp(-d * dt * 0.014);
        L += T * a * c; md += t * T * a; mw += T * a; T *= 1.0 - a;
      }
      t += dt;
    }
    if (mw > 0.001) {
      float f = 1.0 - exp(-pow(md / mw / 14000.0, 2.0));
      col = col * T + mix(L, HAZE * (1.0 - T), f);
    }
  }
  col = aces(col * 0.7);
  col = mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, 1.22);
  col = clamp(mix(col, col * col * (3.0 - 2.0 * col), 0.35), 0.0, 1.0);
  col = mix(col * 12.92, 1.055 * pow(max(col, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col));
  gl_FragColor = vec4(col, 1.0);
}`;

const ribbon = (path: THREE.Vector3[], color: string, halfPx: number, order: number, lift: number, hidden: number) => {
  const pos: number[] = [], side: number[] = [], len: number[] = [], idx: number[] = [];
  const cum = [0];
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + path[i].distanceTo(path[i - 1]));
  path.forEach((p, i) => {
    const d = path[Math.min(i + 1, path.length - 1)].clone().sub(path[Math.max(i - 1, 0)]).normalize();
    for (const s of [-1, 1]) {
      pos.push(p.x, lift, p.z);
      side.push(-d.z * s, 0, d.x * s);
      len.push(cum[i] / cum[cum.length - 1]);
    }
    if (i) { const v = i * 2; idx.push(v - 2, v - 1, v, v - 1, v + 1, v); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('side', new THREE.Float32BufferAttribute(side, 3));
  g.setAttribute('len', new THREE.Float32BufferAttribute(len, 1));
  g.setIndex(idx);
  // 건물 뒤에서는 옅게 비쳐 보이고, 앞에서는 선명하게
  return [hidden, 1].map((opacity, i) => {
    const m = new THREE.ShaderMaterial({
      uniforms: {progress: {value: 0}, half_: {value: halfPx}, color: {value: new THREE.Color(color)}, opacity: {value: opacity}},
      vertexShader: `attribute vec3 side; attribute float len; uniform float half_; varying float vL;
        void main(){ vL = len; vec4 c = modelViewMatrix * vec4(position,1.); float w = half_ * -c.z / projectionMatrix[1][1] / 540.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + side * w, 1.); }`,
      fragmentShader: `uniform float progress, opacity; uniform vec3 color; varying float vL;
        void main(){ if (vL > progress) discard; gl_FragColor = vec4(color, opacity); }`,
      transparent: true, depthWrite: false, depthTest: i === 1, side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = order + i * 10;
    return mesh;
  });
};

export const createCity = async (o: {canvas: HTMLCanvasElement; width: number; height: number; mapUrl: string; groundUrl: string; buildingsUrl: string; path: THREE.Vector3[]}): Promise<City> => {
  const {width, height} = o;
  const renderer = new THREE.WebGLRenderer({canvas: o.canvas, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const loader = new THREE.TextureLoader();
  const [mapTex, groundTex, data] = await Promise.all([
    loader.loadAsync(o.mapUrl), loader.loadAsync(o.groundUrl),
    fetch(o.buildingsUrl).then((r) => {
      if (!r.ok) throw new Error(`건물 자료 불러오기 실패: ${r.status}`);
      return r.arrayBuffer();
    }),
  ]);
  for (const t of [mapTex, groundTex]) {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 20, 45000);
  const sun = new THREE.Vector3(0.62, 0.62, 0.48).normalize();
  const light = new THREE.DirectionalLight('#fff0dc', 3.2);
  light.position.copy(sun).multiplyScalar(6000);
  light.castShadow = true;
  light.shadow.mapSize.set(8192, 8192);
  Object.assign(light.shadow.camera, {left: -3300, right: 3300, top: 3300, bottom: -3300, near: 1000, far: 11000});
  light.shadow.normalBias = 1.2;
  light.shadow.bias = -0.0004;
  scene.add(light, light.target, new THREE.HemisphereLight('#c4d8ff', '#c2b8ab', 1.35));

  const groundMat = new THREE.MeshLambertMaterial({map: groundTex});
  groundMat.onBeforeCompile = (s) => {
    s.uniforms.tMap = {value: mapTex};
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D tMap;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 mapHalf = vec2(${(1920 * M_PER_PX).toFixed(2)}, ${(1080 * M_PER_PX).toFixed(2)});
        vec2 mUv = vec2(vW.x, -vW.z) / mapHalf * .5 + .5;
        vec4 detail = texture2D(tMap, mUv);
        vec2 inside = smoothstep(vec2(0.), vec2(90.), mapHalf - abs(vW.xz));
        diffuseColor.rgb = mix(diffuseColor.rgb, detail.rgb, inside.x * inside.y) * .82;`);
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(GROUND.size, GROUND.size), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(GROUND.minX + GROUND.size / 2, 0, GROUND.minZ + GROUND.size / 2);
  ground.receiveShadow = true;
  scene.add(ground);

  const cityMat = new THREE.MeshLambertMaterial({vertexColors: true});
  cityMat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vN.y < .5) {
          vec2 w = vec2(dot(vW.xz, vec2(-vN.z, vN.x)) / 3.4, vW.y / 3.3);
          vec2 f = fract(w), a = max(fwidth(w), vec2(1e-4));
          vec2 m = smoothstep(vec2(.18) - a, vec2(.18) + a, f) * (1. - smoothstep(vec2(.82) - a, vec2(.82) + a, f));
          float k = mix(m.x * m.y, .41, clamp(max(a.x, a.y) * 1.6 - .3, 0., 1.));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .33, .43), k * .62);
        }`);
  };
  const city = new THREE.Mesh(buildBuildings(new Int16Array(data)), cityMat);
  city.castShadow = city.receiveShadow = true;
  scene.add(city);

  const lines = [...ribbon(o.path, '#ffffff', 13, 1, 3, 0.25), ...ribbon(o.path, '#1a5cff', 8.5, 2, 3, 0.75)];
  scene.add(...lines);

  const target = new THREE.WebGLRenderTarget(width, height, {type: THREE.HalfFloatType, samples: 4});
  target.depthTexture = new THREE.DepthTexture(width, height, THREE.UnsignedIntType);
  const noise = buildNoise();
  const post = new THREE.ShaderMaterial({
    uniforms: {
      tColor: {value: target.texture}, tDepth: {value: target.depthTexture}, tNoise: {value: noise},
      invProj: {value: camera.projectionMatrixInverse}, camWorld: {value: camera.matrixWorld},
      camPos: {value: camera.position}, sun: {value: sun}, time: {value: 0}, clear: {value: 1},
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: COMPOSITE, depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post);
  quad.frustumCulled = false;
  const postScene = new THREE.Scene();
  postScene.add(quad);

  let shadowReady = false;
  return {
    render: ({pose, progress, time, clear}) => {
      const cp = Math.cos(pose.pitch);
      camera.position.set(
        pose.target.x - Math.sin(pose.heading) * cp * pose.dist,
        pose.target.y + Math.sin(pose.pitch) * pose.dist,
        pose.target.z + Math.cos(pose.heading) * cp * pose.dist);
      camera.lookAt(pose.target);
      camera.updateMatrixWorld();
      for (const l of lines) (l.material as THREE.ShaderMaterial).uniforms.progress.value = progress > 0 ? progress : -1;
      post.uniforms.time.value = time;
      post.uniforms.clear.value = clear;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      if (!shadowReady) {
        // 해와 건물이 고정이라 그림자는 한 번만 계산
        shadowReady = true;
        renderer.shadowMap.autoUpdate = false;
      }
      renderer.setRenderTarget(null);
      renderer.render(postScene, camera);
    },
    project: (p) => {
      const v = p.clone().project(camera);
      return {x: (v.x * 0.5 + 0.5) * width, y: (0.5 - v.y * 0.5) * height, visible: v.z < 1};
    },
    dispose: () => {
      for (const d of [city.geometry, ground.geometry, quad.geometry, cityMat, groundMat, post, mapTex, groundTex, noise, target]) d.dispose();
      for (const l of lines) { l.geometry.dispose(); (l.material as THREE.Material).dispose(); }
      renderer.dispose();
    },
  };
};

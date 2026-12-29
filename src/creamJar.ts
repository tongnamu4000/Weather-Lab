import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export type JarState = {
  drop: number; // 물 위 높이
  lid: number; // 0 닫힘 → 1 열림
  spin: number; // 용기 회전 (라디안)
  shiftX: number; // 화면 가로 이동 (px, 오른쪽 +)
  shiftY: number; // 화면 세로 이동 (px, 아래 +)
  zoom: number;
  pitch: number; // 카메라 높이 (라디안)
  night: number; // 0 밝은 배경 → 1 어두운 배경
  ripples: number[]; // 각 물결이 시작된 뒤 지난 초 (음수 = 시작 전)
};
export type Jar = {render: (s: JarState) => void; dispose: () => void};
export const MAX_RIPPLES = 6;

const v2 = (pts: [number, number][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));

// 모서리가 둥근 원통 윤곽
const roundProfile = (r: number, y0: number, y1: number, c0: number, c1: number) => {
  const p: [number, number][] = [[0, y0]];
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 0.5; p.push([r - c0 + Math.sin(a) * c0, y0 + c0 - Math.cos(a) * c0]); }
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI * 0.5; p.push([r - c1 + Math.cos(a) * c1, y1 - c1 + Math.sin(a) * c1]); }
  p.push([0, y1]);
  return v2(p);
};

const creamSurface = (radius: number) => {
  const R = 90, A = 200;
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) {
    const r = i / R, a = (j / A) * Math.PI * 2;
    const swirl = Math.sin(a * 2 + r * 15) * 0.055 * Math.sin(Math.PI * Math.min(1, r * 1.05));
    const peak = 0.34 * Math.pow(1 - r, 1.7);
    pos.push(Math.cos(a) * r * radius, peak + swirl, Math.sin(a) * r * radius);
    if (i < R && j < A) { const v = i * (A + 1) + j; idx.push(v, v + 1, v + A + 1, v + 1, v + A + 2, v + A + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const labelTexture = (name: string, font: string) => {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 512;
  const x = c.getContext('2d')!;
  x.fillStyle = '#0F3A40';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  let size = 190;
  x.font = `600 ${size}px ${font}`;
  size = Math.min(size, (size * 1500) / x.measureText(name).width);
  x.font = `600 ${size}px ${font}`;
  x.fillText(name, 1024, 270);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};

export const createJar = (canvas: HTMLCanvasElement, width: number, height: number, name: string, font: string): Jar => {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pm.fromScene(room, 0.03);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight('#fff4e6', 2.1);
  key.position.set(-4, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -3, right: 3, top: 4, bottom: -3, near: 1, far: 18});
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight('#9fe3e6', 1.6);
  rim.position.set(5, 3, -4);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(26, width / height, 0.1, 60);

  const jar = new THREE.Group();
  const lathe = (p: THREE.Vector2[], m: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(p, 128), m);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };
  const glass = new THREE.MeshPhysicalMaterial({color: '#8fd0d2', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.42, depthWrite: false});
  const cup = new THREE.MeshPhysicalMaterial({color: '#f4faf9', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3});
  const lidMat = new THREE.MeshPhysicalMaterial({color: '#1f6e75', roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.25});
  const creamMat = new THREE.MeshPhysicalMaterial({color: '#fffaf1', roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.35, side: THREE.DoubleSide});
  const inner = lathe(v2([[0, 0.16], [1.12, 0.16], [1.22, 0.22], [1.26, 0.34], [1.26, 1.5], [1.24, 1.54], [1.18, 1.54], [1.16, 1.5], [1.16, 1.2], [0, 1.2]]), cup);
  const shell = lathe([...roundProfile(1.42, 0, 1.42, 0.2, 0.08).slice(0, -1), new THREE.Vector2(1.27, 1.42)], glass);
  shell.castShadow = false;
  shell.renderOrder = 2;
  const cream = new THREE.Mesh(creamSurface(1.165), creamMat);
  cream.position.y = 1.36;
  cream.receiveShadow = true;
  const label = labelTexture(name, font);
  const labelMat = new THREE.MeshBasicMaterial({map: label, transparent: true, depthWrite: false});
  const arc = 1.95;
  const labelMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.428, 1.428, (arc * 1.428) / 4, 64, 1, true, -arc / 2, arc), labelMat);
  labelMesh.position.y = 0.72;
  labelMesh.renderOrder = 3;
  const lid = new THREE.Group();
  const cap = lathe(roundProfile(1.44, 0, 0.56, 0.04, 0.12), lidMat);
  lid.add(cap);
  jar.add(inner, shell, cream, labelMesh, lid);
  scene.add(jar);

  const target = new THREE.WebGLRenderTarget(width, height, {type: THREE.HalfFloatType, samples: 4});
  const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({
    uniforms: {
      tRef: {value: target.texture}, res: {value: new THREE.Vector2(width, height)},
      rip: {value: new Array(MAX_RIPPLES).fill(-1)}, night: {value: 0}, lift: {value: 0},
    },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      uniform sampler2D tRef; uniform vec2 res; uniform float rip[${MAX_RIPPLES}]; uniform float night, lift; varying vec3 vW;
      float wave(float r) {
        float h = 0.;
        for (int i = 0; i < ${MAX_RIPPLES}; i++) {
          float t = rip[i]; if (t < 0.) continue;
          float front = 1.3 + t * 2.3, w = 0.55 + t * 0.35;
          h += exp(-pow((r - front) / w, 2.)) * sin((r - front) * 8.5) * exp(-t * 0.75) * smoothstep(0., .12, t);
        }
        return h;
      }
      void main() {
        float r = length(vW.xz);
        float s = (wave(r + .02) - wave(r - .02)) / .04;
        vec2 n = vW.xz / max(r, .001) * s;
        vec2 uv = gl_FragCoord.xy / res;
        vec4 ref = vec4(0.);
        for (int i = -2; i <= 2; i++) ref += texture2D(tRef, uv + vec2(n.x, n.y * .6) * .0032 + vec2(float(i) * .0009, float(i) * .0004)) / 5.;
        float fade = exp(-r * .13);
        float light = clamp(dot(n, normalize(vec2(-.6, .75))) * .13, -1., 1.) * fade;
        float contact = (1. - smoothstep(1.15, 2.3, r)) * (1. - smoothstep(0., .8, lift)) * .34;
        vec3 deep = mix(vec3(.10, .34, .37), vec3(.0, .04, .05), night);
        float hi = max(light, 0.) * mix(.95, .5, night), lo = max(-light, 0.) * .55 + contact;
        // 어두운 부분 → 반사 → 밝은 물결 순서로 겹침 (알파 곱한 값)
        vec4 c = vec4(deep * lo, lo);
        float a = ref.a * .5;
        c = vec4(ref.rgb / max(ref.a, .001) * a, a) + c * (1. - a);
        c = vec4(vec3(1.) * hi, hi) + c * (1. - hi);
        gl_FragColor = vec4(c.rgb / max(c.a, .0001), c.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  }));
  water.rotation.x = -Math.PI / 2;
  water.renderOrder = -1;
  scene.add(water);

  return {
    render: (s) => {
      const dist = 10.4 / s.zoom;
      camera.position.set(0, 1.0 + Math.sin(s.pitch) * dist, Math.cos(s.pitch) * dist);
      camera.lookAt(0, 1.0, 0);
      camera.setViewOffset(width, height, -s.shiftX, -s.shiftY, width, height);
      camera.updateMatrixWorld();
      jar.position.y = s.drop;
      jar.rotation.y = s.spin;
      lid.position.set(-s.lid * 0.1, 1.47 + Math.sin(Math.min(1, s.lid) * Math.PI * 0.5) * 1.3, -s.lid * 1.1);
      lid.rotation.set(-s.lid * 0.12, 0, s.lid * 0.2);
      const u = (water.material as THREE.ShaderMaterial).uniforms;
      u.rip.value = Array.from({length: MAX_RIPPLES}, (_, i) => s.ripples[i] ?? -1);
      u.night.value = s.night;
      u.lift.value = s.drop;
      // 물에 비친 모습: 뒤집은 용기를 먼저 그림
      water.visible = false;
      jar.scale.y = -1;
      jar.position.y = -s.drop;
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, camera);
      jar.scale.y = 1;
      jar.position.y = s.drop;
      water.visible = true;
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    },
    dispose: () => {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
      });
      label.dispose(); target.dispose(); env.dispose(); room.dispose(); pm.dispose(); renderer.dispose();
    },
  };
};

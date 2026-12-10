import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EVENT_DATA, SPONSORS, STAGE_CAMS } from '../config/eventData';
import { useCountdown } from '../hooks/useCountdown';
import outroLogo from '../assets/logos/outro.svg';
import recorcholisLogo from '../assets/logos/recorcholis.png';
import panoramaLogo from '../assets/logos/panorama.svg';
import noxLogo from '../assets/logos/nox.svg';
import desordenLogo from '../assets/logos/desorden.png';

const SPONSOR_LOGOS = {
  recorcholis: { src: recorcholisLogo, heightClass: 'h-4 sm:h-5' },
  panorama: { src: panoramaLogo, heightClass: 'h-3 sm:h-3.5' },
  nox: { src: noxLogo, heightClass: 'h-3.5 sm:h-4' },
  desorden: { src: desordenLogo, heightClass: 'h-3.5 sm:h-4' },
};

const BPM = 126;
const BEAT_SEC = 60 / BPM;

const CAMERA_VIEWS = {
  show: {
    pos: new THREE.Vector3(0, 5.8, 20.6),
    lookAt: new THREE.Vector3(0, 4.4, -3.8),
    fov: 48,
    yawLimit: 0.56,
    pitchLimit: 0.22,
  },
  living: {
    pos: new THREE.Vector3(-10.8, 4.1, 7.6),
    lookAt: new THREE.Vector3(1.4, 3.8, -3.0),
    fov: 45,
    yawLimit: 0.62,
    pitchLimit: 0.22,
  },
  cabina: {
    pos: new THREE.Vector3(0, 4.65, -5.8),
    lookAt: new THREE.Vector3(0, 2.8, 13.5),
    fov: 55,
    yawLimit: 0.65,
    pitchLimit: 0.22,
  },
};

function createSparkTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.28, 'rgba(255, 244, 214, 0.82)');
  g.addColorStop(0.62, 'rgba(243, 216, 153, 0.24)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGrassTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#07100a';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 160; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 16 + Math.random() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(4,9,6,0.45)' : 'rgba(15,32,20,0.28)');
    g.addColorStop(1, 'rgba(7,16,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const shades = ['#0a170f', '#0d1f14', '#050c07', '#102417', '#08130c'];
  for (let i = 0; i < 5600; i++) {
    ctx.fillStyle = shades[i % shades.length];
    ctx.fillRect(Math.random() * size, Math.random() * size, 1.3, 3 + Math.random() * 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodDeckTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#101218';
  ctx.fillRect(0, 0, size, size);
  const planks = 8;
  const ph = size / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    const shade = 14 + (i % 3) * 3;
    ctx.fillStyle = `rgb(${shade}, ${shade + 1}, ${shade + 4})`;
    ctx.fillRect(0, y + 1, size, ph - 2);
    ctx.fillStyle = '#07080c';
    ctx.fillRect(0, y, size, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLedCanvasTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const draw = (t, beatPulse) => {
    ctx.fillStyle = '#05060b';
    ctx.fillRect(0, 0, 512, 256);

    const grad = ctx.createRadialGradient(256, 128, 10, 256, 128, 255);
    grad.addColorStop(0, `rgba(212, 161, 67, ${0.26 + beatPulse * 0.12})`);
    grad.addColorStop(0.58, 'rgba(18, 28, 46, 0.16)');
    grad.addColorStop(1, 'rgba(5, 6, 11, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    for (let w = 0; w < 3; w++) {
      ctx.beginPath();
      ctx.strokeStyle =
        w === 0
          ? 'rgba(243, 216, 153, 0.54)'
          : w === 1
            ? 'rgba(212, 161, 67, 0.32)'
            : 'rgba(243, 216, 153, 0.16)';
      ctx.lineWidth = w === 0 ? 2.2 : 1.3;
      for (let x = 0; x <= 512; x += 16) {
        const y =
          130 +
          Math.sin(x * 0.014 + t * (1.4 + w * 0.45) + w * 1.4) * (20 + w * 6 + beatPulse * 9) +
          Math.cos(x * 0.008 - t * 0.9) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(243, 216, 153, 0.25)';
    ctx.fillRect(30, 22, 452, 1.5);
    ctx.fillRect(30, 232, 452, 1.5);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F5F3';
    ctx.font = '900 44px Montserrat, Inter, sans-serif';
    ctx.fillText('OUTRO', 256, 124);

    ctx.fillStyle = '#F3D899';
    ctx.font = '700 18px Montserrat, Inter, sans-serif';
    ctx.fillText("NEW YEAR'S EVE · 31.12", 256, 160);

    texture.needsUpdate = true;
  };

  draw(0, 0);
  return { texture, draw };
}

export function Stage3DHero({ onNavigate }) {
  const [activeCamId, setActiveCamId] = useState(STAGE_CAMS[0].id);
  const [audioOn, setAudioOn] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const topHudRef = useRef(null);
  const bottomHudRef = useRef(null);
  const activeCamRef = useRef(STAGE_CAMS[0].id);
  const scrollProgressRef = useRef(0);
  const burstTriggerRef = useRef(null);

  const audioCtxRef = useRef(null);
  const audioTimerRef = useRef(null);
  const audioMasterRef = useRef(null);
  const padOscsRef = useRef([]);

  const countdown = useCountdown(EVENT_DATA.countdownTarget);
  const activeCamIndex = Math.max(
    0,
    STAGE_CAMS.findIndex((c) => c.id === activeCamId)
  );

  useEffect(() => {
    activeCamRef.current = activeCamId;
  }, [activeCamId]);

  const scrollToContent = (targetId = 'contenido') => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Scroll-linked HUD fade + 3D camera dolly progress (zero React re-renders)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => {
      const h = Math.max(window.innerHeight || 1, 1);
      const p = Math.min(Math.max(window.scrollY / h, 0), 1.15);
      scrollProgressRef.current = prefersReduced ? 0 : p;

      const fade = Math.max(0, 1 - p * 1.55);
      if (topHudRef.current) {
        topHudRef.current.style.opacity = fade.toFixed(3);
        if (!prefersReduced) {
          topHudRef.current.style.transform = `translate3d(0, ${(-p * 18).toFixed(1)}px, 0)`;
        }
      }
      if (bottomHudRef.current) {
        bottomHudRef.current.style.opacity = fade.toFixed(3);
        if (!prefersReduced) {
          bottomHudRef.current.style.transform = `translate3d(0, ${(p * 14).toFixed(1)}px, 0)`;
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const container = sectionRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const geos = [];
    const mats = [];
    const texs = [];
    const tGeo = (g) => (geos.push(g), g);
    const tMat = (m) => (mats.push(m), m);
    const tTex = (t) => (texs.push(t), t);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060912);
    scene.fog = new THREE.FogExp2(0x060912, 0.0165);

    const initW = Math.max(320, container.clientWidth);
    const initH = Math.max(420, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(CAMERA_VIEWS.show.fov, initW / initH, 0.1, 140);
    camera.position.copy(CAMERA_VIEWS.show.pos);
    const currentLookAt = CAMERA_VIEWS.show.lookAt.clone();
    camera.lookAt(currentLookAt);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const sparkTex = tTex(createSparkTexture());

    // Warm golden festival lighting (keeps white outfits warm & natural, never flat cyan)
    scene.add(new THREE.AmbientLight(0x7c7468, 0.42));
    scene.add(new THREE.HemisphereLight(0xc8bfa8, 0x09120c, 0.44));

    const stageKeyLight = new THREE.DirectionalLight(0xf3d899, 0.92);
    stageKeyLight.position.set(4, 15, -3);
    scene.add(stageKeyLight);

    const warmCrowdBounce = new THREE.DirectionalLight(0xead2a4, 0.46);
    warmCrowdBounce.position.set(-7, 11, 14);
    scene.add(warmCrowdBounce);

    const ringPointLight = new THREE.PointLight(0xf3d899, 38, 34, 1.4);
    ringPointLight.position.set(0, 6.2, -3.6);
    scene.add(ringPointLight);

    const leftVipLight = new THREE.PointLight(0x22d3ee, 10, 14, 1.75);
    leftVipLight.position.set(-11.6, 3.2, 6.2);
    scene.add(leftVipLight);

    const rightVipLight = new THREE.PointLight(0x22d3ee, 10, 14, 1.75);
    rightVipLight.position.set(11.6, 3.2, 6.2);
    scene.add(rightVipLight);

    const backstageLight = new THREE.PointLight(0xd4a143, 18, 19, 1.55);
    backstageLight.position.set(0, 4.4, -9.2);
    scene.add(backstageLight);

    const boxMagentaLight = new THREE.PointLight(0xec4899, 9, 10, 1.8);
    boxMagentaLight.position.set(0, 2.4, -3.3);
    scene.add(boxMagentaLight);

    // Textured dark grass floor
    const grassTex = tTex(createGrassTexture());
    const floor = new THREE.Mesh(
      tGeo(new THREE.CircleGeometry(56, 64)),
      tMat(new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95, metalness: 0.03 }))
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Yungas perimeter trees
    const treeCount = 74;
    const trunkInst = new THREE.InstancedMesh(
      tGeo(new THREE.CylinderGeometry(0.18, 0.34, 3.8, 6)),
      tMat(new THREE.MeshStandardMaterial({ color: 0x0a0a08, roughness: 0.98 })),
      treeCount
    );
    const foliageMat = tMat(
      new THREE.MeshStandardMaterial({ color: 0x06120a, roughness: 0.96, metalness: 0.02 })
    );
    const crownLowInst = new THREE.InstancedMesh(
      tGeo(new THREE.DodecahedronGeometry(2.4, 1)),
      foliageMat,
      treeCount
    );
    const crownTopInst = new THREE.InstancedMesh(
      tGeo(new THREE.ConeGeometry(2.3, 5.4, 7)),
      foliageMat,
      treeCount
    );
    const treeDummy = new THREE.Object3D();
    for (let i = 0; i < treeCount; i++) {
      const angle = (Math.PI * 2 * i) / treeCount + (Math.random() - 0.5) * 0.08;
      const dist = 23 + Math.random() * 14;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist + 2;
      const s = 0.8 + Math.random() * 1.15;
      treeDummy.position.set(x, 1.8 * s, z);
      treeDummy.scale.set(s, s, s);
      treeDummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      treeDummy.updateMatrix();
      trunkInst.setMatrixAt(i, treeDummy.matrix);

      treeDummy.position.set(x, 4.3 * s, z);
      treeDummy.scale.set(s * 1.15, s * 0.95, s * 1.15);
      treeDummy.updateMatrix();
      crownLowInst.setMatrixAt(i, treeDummy.matrix);

      treeDummy.position.set(x, 6.4 * s, z);
      treeDummy.scale.set(s * 0.95, s * 1.1, s * 0.95);
      treeDummy.updateMatrix();
      crownTopInst.setMatrixAt(i, treeDummy.matrix);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    crownLowInst.instanceMatrix.needsUpdate = true;
    crownTopInst.instanceMatrix.needsUpdate = true;
    scene.add(trunkInst, crownLowInst, crownTopInst);

    // Starfield (depthWrite: false)
    const starCount = 280;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 28 + Math.random() * 62;
      starPos[i * 3] = Math.cos(a) * r;
      starPos[i * 3 + 1] = 11 + Math.random() * 36;
      starPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const starGeo = tGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starPoints = new THREE.Points(
      starGeo,
      tMat(
        new THREE.PointsMaterial({
          color: 0xf4ead2,
          map: sparkTex,
          size: 0.42,
          alphaTest: 0.01,
          transparent: true,
          opacity: 0.74,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    starPoints.renderOrder = 1;
    scene.add(starPoints);

    // Shared architectural materials
    const woodTex = tTex(createWoodDeckTexture());
    const darkWoodMat = tMat(
      new THREE.MeshStandardMaterial({ map: woodTex, color: 0x181b24, roughness: 0.84, metalness: 0.12 })
    );
    const trussMat = tMat(
      new THREE.MeshStandardMaterial({ color: 0x141822, metalness: 0.84, roughness: 0.34 })
    );
    const goldLedMat = tMat(
      new THREE.MeshStandardMaterial({ color: 0xf3d899, emissive: 0xd4a143, emissiveIntensity: 1.15, roughness: 0.22 })
    );
    const glassMat = tMat(
      new THREE.MeshStandardMaterial({
        color: 0xdbeafe,
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
        metalness: 0.25,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const darkTableMat = tMat(
      new THREE.MeshStandardMaterial({ color: 0x0e1118, roughness: 0.42, metalness: 0.48 })
    );

    // Trusses + El Anillo + Twin LED Screens
    const topTrussBar = new THREE.Mesh(tGeo(new THREE.BoxGeometry(25.4, 0.44, 0.5)), trussMat);
    topTrussBar.position.set(0, 8.9, -4.7);
    scene.add(topTrussBar);

    const trussColGeo = tGeo(new THREE.BoxGeometry(0.42, 9.0, 0.42));
    [-12.4, -5.6, 5.6, 12.4].forEach((tx) => {
      const col = new THREE.Mesh(trussColGeo, trussMat);
      col.position.set(tx, 4.5, -4.7);
      scene.add(col);
    });

    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 5.55, -4.4);
    scene.add(ringGroup);

    const mainRing = new THREE.Mesh(
      tGeo(new THREE.TorusGeometry(3.9, 0.24, 24, 96)),
      tMat(new THREE.MeshStandardMaterial({ color: 0xf5dc9e, metalness: 0.96, roughness: 0.13, emissive: 0xd4a143, emissiveIntensity: 0.62 }))
    );
    ringGroup.add(mainRing);

    const crystalRing = new THREE.Mesh(
      tGeo(new THREE.TorusGeometry(3.48, 0.065, 14, 84)),
      tMat(new THREE.MeshStandardMaterial({ color: 0xfff6dc, metalness: 0.25, roughness: 0.08, transparent: true, opacity: 0.85, emissive: 0xf3d899, emissiveIntensity: 0.95, depthWrite: false }))
    );
    ringGroup.add(crystalRing);

    const ringGlow = new THREE.Sprite(
      tMat(new THREE.SpriteMaterial({ map: sparkTex, color: 0xf3d899, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }))
    );
    ringGlow.scale.set(14.0, 14.0, 1);
    ringGlow.renderOrder = 4;
    ringGroup.add(ringGlow);

    const orbCount = 110;
    const orbPos = new Float32Array(orbCount * 3);
    const orbData = [];
    for (let i = 0; i < orbCount; i++) {
      const a = (Math.PI * 2 * i) / orbCount + Math.random() * 0.25;
      const r = 3.7 + (Math.random() - 0.5) * 1.3;
      const zOff = (Math.random() - 0.5) * 1.5;
      orbData.push({ a, r, zOff, spd: 0.2 + Math.random() * 0.3 });
      orbPos[i * 3] = Math.cos(a) * r;
      orbPos[i * 3 + 1] = Math.sin(a) * r;
      orbPos[i * 3 + 2] = zOff;
    }
    const orbGeo = tGeo(new THREE.BufferGeometry());
    orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPos, 3));
    const orbPts = new THREE.Points(
      orbGeo,
      tMat(new THREE.PointsMaterial({ color: 0xffe29a, map: sparkTex, size: 0.36, alphaTest: 0.01, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false }))
    );
    orbPts.renderOrder = 5;
    ringGroup.add(orbPts);

    const ledAnim = createLedCanvasTexture();
    tTex(ledAnim.texture);
    const ledFrameGeo = tGeo(new THREE.BoxGeometry(6.8, 3.85, 0.32));
    const ledFaceGeo = tGeo(new THREE.PlaneGeometry(6.45, 3.5));
    const ledFaceMat = tMat(new THREE.MeshBasicMaterial({ map: ledAnim.texture }));

    [-1, 1].forEach((side) => {
      const sg = new THREE.Group();
      sg.position.set(side * 9.1, 4.95, -4.5);
      sg.rotation.y = -side * 0.22;
      sg.add(new THREE.Mesh(ledFrameGeo, trussMat));
      const face = new THREE.Mesh(ledFaceGeo, ledFaceMat);
      face.position.z = 0.185;
      sg.add(face);
      scene.add(sg);
    });

    // DJ Booth + 3 DJs (with +0.02 anti-z-fighting offsets)
    const stageDeck = new THREE.Mesh(tGeo(new THREE.BoxGeometry(6.8, 1.35, 3.6)), darkWoodMat);
    stageDeck.position.set(0, 0.675, -3.45);
    scene.add(stageDeck);

    const stageLedFront = new THREE.Mesh(tGeo(new THREE.BoxGeometry(6.84, 0.06, 0.06)), goldLedMat);
    stageLedFront.position.set(0, 1.37, -1.62);
    scene.add(stageLedFront);

    const boothMesh = new THREE.Mesh(
      tGeo(new THREE.BoxGeometry(3.8, 1.05, 1.05)),
      tMat(new THREE.MeshStandardMaterial({ color: 0x0b0e15, metalness: 0.62, roughness: 0.32 }))
    );
    boothMesh.position.set(0, 1.895, -2.75);
    scene.add(boothMesh);

    const boothGoldStrip = new THREE.Mesh(tGeo(new THREE.BoxGeometry(3.84, 0.05, 0.05)), goldLedMat);
    boothGoldStrip.position.set(0, 2.36, -2.2);
    scene.add(boothGoldStrip);

    const jogGeo = tGeo(new THREE.TorusGeometry(0.14, 0.018, 8, 20));
    const jogMat = tMat(new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
    [-1.15, -0.58, 0.58, 1.15].forEach((cx) => {
      const deckBase = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.42, 0.06, 0.48)), trussMat);
      deckBase.position.set(cx, 2.46, -2.72);
      scene.add(deckBase);

      const jog = new THREE.Mesh(jogGeo, jogMat);
      jog.rotation.x = Math.PI / 2;
      jog.position.set(cx, 2.51, -2.72);
      scene.add(jog);
    });

    const mixerGlow = new THREE.Mesh(
      tGeo(new THREE.PlaneGeometry(0.56, 0.44)),
      tMat(new THREE.MeshBasicMaterial({ color: 0xf3d899, transparent: true, opacity: 0.45, depthWrite: false }))
    );
    mixerGlow.rotation.x = -Math.PI / 2;
    mixerGlow.position.set(0, 2.45, -2.72);
    scene.add(mixerGlow);

    const laptopScreenMat = tMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 }));
    [-1.62, 1.62].forEach((lx) => {
      const lap = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.42, 0.28, 0.03)), trussMat);
      lap.position.set(lx, 2.6, -2.78);
      lap.rotation.y = lx < 0 ? 0.35 : -0.35;
      lap.rotation.x = -0.22;
      scene.add(lap);

      const scr = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(0.36, 0.22)), laptopScreenMat);
      scr.position.set(lx, 2.6, -2.81);
      scr.rotation.y = (lx < 0 ? 0.35 : -0.35) + Math.PI;
      scr.rotation.x = 0.22;
      scene.add(scr);

      const mon = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.68, 0.42, 0.52)), trussMat);
      mon.position.set(lx * 1.48, 1.58, -2.55);
      mon.rotation.y = lx < 0 ? 0.45 : -0.45;
      mon.rotation.x = 0.3;
      scene.add(mon);
    });

    const djMat = tMat(new THREE.MeshStandardMaterial({ color: 0x11151f, roughness: 0.65, metalness: 0.15 }));
    const djBodyGeo = tGeo(new THREE.CapsuleGeometry(0.24, 0.64, 6, 10));
    const djHeadGeo = tGeo(new THREE.SphereGeometry(0.175, 12, 12));
    const djArmGeo = tGeo(new THREE.CapsuleGeometry(0.072, 0.42, 4, 8));

    const djGroups = [
      { x: -1.05, z: -3.6, scale: 0.98, center: false, phase: 0.0 },
      { x: 0.0, z: -3.55, scale: 1.04, center: true, phase: 1.8 },
      { x: 1.05, z: -3.6, scale: 0.98, center: false, phase: 3.4 },
    ].map((spec) => {
      const g = new THREE.Group();
      g.position.set(spec.x, 1.37, spec.z);
      g.scale.setScalar(spec.scale);
      const body = new THREE.Mesh(djBodyGeo, djMat);
      body.position.y = 0.64;
      g.add(body);
      const head = new THREE.Mesh(djHeadGeo, djMat);
      head.position.y = 1.24;
      g.add(head);
      const armL = new THREE.Mesh(djArmGeo, djMat);
      armL.position.set(-0.29, spec.center ? 1.28 : 0.98, 0.1);
      armL.rotation.z = spec.center ? 0.35 : 0.6;
      g.add(armL);
      const armR = new THREE.Mesh(djArmGeo, djMat);
      armR.position.set(0.29, spec.center ? 1.28 : 0.98, 0.1);
      armR.rotation.z = spec.center ? -0.35 : -0.6;
      g.add(armR);
      g.userData = { armL, armR, phase: spec.phase };
      scene.add(g);
      return g;
    });

    // Realistic VIP Terraces (anti-z-fighting +0.02 offsets & safe guest placement)
    const cyanLanternMat = tMat(new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x22d3ee, emissiveIntensity: 1.3, roughness: 0.18 }));
    const goldLanternMat = tMat(new THREE.MeshStandardMaterial({ color: 0xfff0c2, emissive: 0xd4a143, emissiveIntensity: 1.3, roughness: 0.2 }));
    const magentaAccentMat = tMat(new THREE.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0xec4899, emissiveIntensity: 1.45, roughness: 0.18 }));

    const terraceGeo = tGeo(new THREE.BoxGeometry(5.4, 1.48, 14.4));
    const railLongGeo = tGeo(new THREE.BoxGeometry(0.05, 0.05, 14.45));
    const glassLongGeo = tGeo(new THREE.PlaneGeometry(14.3, 0.88));
    const postGeo = tGeo(new THREE.BoxGeometry(0.06, 0.9, 0.06));
    const vipTableGeo = tGeo(new THREE.CylinderGeometry(0.36, 0.26, 0.56, 14));
    const lanternGeo = tGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.19, 10));
    const vipHaloGeo = tGeo(new THREE.TorusGeometry(0.38, 0.024, 8, 20));

    const vipGuestPositions = [];

    [-1, 1].forEach((side) => {
      const tx = side * 11.6;
      const tz = 6.2;
      const innerX = tx - side * 2.66;

      const deck = new THREE.Mesh(terraceGeo, darkWoodMat);
      deck.position.set(tx, 0.74, tz);
      scene.add(deck);

      const ledEdge = new THREE.Mesh(railLongGeo, goldLedMat);
      ledEdge.position.set(innerX, 1.505, tz);
      scene.add(ledEdge);

      const glass = new THREE.Mesh(glassLongGeo, glassMat);
      glass.rotation.y = Math.PI / 2;
      glass.position.set(innerX, 1.96, tz);
      scene.add(glass);

      const topRail = new THREE.Mesh(railLongGeo, goldLedMat);
      topRail.position.set(innerX, 2.41, tz);
      scene.add(topRail);

      for (let p = 0; p < 7; p++) {
        const post = new THREE.Mesh(postGeo, trussMat);
        post.position.set(innerX, 1.96, tz - 6.8 + p * 2.26);
        scene.add(post);
      }

      // Tables centered on terrace; VIP guests safely inset away from railing & table center
      for (let r = 0; r < 6; r++) {
        const zt = tz - 5.2 + r * 2.08;
        const xt = tx + side * 0.2;
        const tbl = new THREE.Mesh(vipTableGeo, darkTableMat);
        tbl.position.set(xt, 1.78, zt);
        scene.add(tbl);

        const lantern = new THREE.Mesh(lanternGeo, cyanLanternMat);
        lantern.position.set(xt, 2.16, zt);
        scene.add(lantern);

        const halo = new THREE.Mesh(vipHaloGeo, cyanLanternMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(xt, 2.08, zt);
        scene.add(halo);

        // Safe inset spots (never intersecting glass rail or table)
        vipGuestPositions.push(
          { x: xt + side * 0.92, y: 1.5, z: zt - 0.45 },
          { x: xt + side * 0.92, y: 1.5, z: zt + 0.45 },
          { x: xt - side * 0.88, y: 1.5, z: zt + 0.55 }
        );
      }
    });

    const absolutDeck = new THREE.Mesh(tGeo(new THREE.BoxGeometry(13.2, 1.8, 4.4)), darkWoodMat);
    absolutDeck.position.set(0, 0.9, -9.2);
    scene.add(absolutDeck);

    const absolutLed = new THREE.Mesh(tGeo(new THREE.BoxGeometry(13.25, 0.06, 0.06)), goldLedMat);
    absolutLed.position.set(0, 1.83, -6.98);
    scene.add(absolutLed);

    for (let i = 0; i < 6; i++) {
      const ax = -5.0 + i * 2.0;
      const tbl = new THREE.Mesh(vipTableGeo, darkTableMat);
      tbl.position.set(ax, 2.1, -8.9);
      scene.add(tbl);
      const lantern = new THREE.Mesh(lanternGeo, goldLanternMat);
      lantern.position.set(ax, 2.48, -8.9);
      scene.add(lantern);
    }

    const outroBoxGeo = tGeo(new THREE.BoxGeometry(2.6, 1.35, 3.0));
    const neonXGeo = tGeo(new THREE.BoxGeometry(1.1, 0.065, 0.065));
    [-1, 1].forEach((side) => {
      const bx = side * 4.85;
      const bz = -3.45;
      const box = new THREE.Mesh(outroBoxGeo, darkWoodMat);
      box.position.set(bx, 0.675, bz);
      scene.add(box);
      const led = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.62, 0.05, 0.05)), goldLedMat);
      led.position.set(bx, 1.38, bz + 1.52);
      scene.add(led);
      const x1 = new THREE.Mesh(neonXGeo, magentaAccentMat);
      x1.position.set(bx, 1.8, bz + 1.54);
      x1.rotation.z = Math.PI / 4;
      scene.add(x1);
      const x2 = new THREE.Mesh(neonXGeo, magentaAccentMat);
      x2.position.set(bx, 1.8, bz + 1.54);
      x2.rotation.z = -Math.PI / 4;
      scene.add(x2);
    });

    // =========================================================================
    // 4-POSE ORGANIC CROWD (Warm nocturnal white palette, zero flat cyan tint)
    // =========================================================================
    const people = [];
    const makePerson = (x, y, z, isVip) => {
      const baseYaw = Math.atan2(-x, -3.5 - z) + (Math.random() - 0.5) * 0.72;
      const rPose = Math.random();
      // 4 distinct poses: 0 = arms relaxed, 1 = left arm up, 2 = right arm up, 3 = both arms up
      const pose = rPose < 0.44 ? 0 : rPose < 0.64 ? 1 : rPose < 0.82 ? 2 : 3;
      return {
        x,
        y,
        z,
        hScale: (isVip ? 0.92 : 0.82) + Math.random() * 0.32,
        wScale: 0.84 + Math.random() * 0.34,
        facingYaw: baseYaw,
        phase: Math.random() * Math.PI * 2,
        swayFreq: 0.36 + Math.random() * 0.36,
        swayAmp: 0.05 + Math.random() * 0.07,
        headNodAmp: 0.06 + Math.random() * 0.08,
        bounceAmp: pose === 3 ? 0.05 + Math.random() * 0.055 : 0.015 + Math.random() * 0.035,
        pose,
        armLift: 0.28 + Math.random() * 0.32,
      };
    };

    // Field crowd strictly inside safe dancefloor bounds (-8.1..8.1, 0.4..17.8)
    for (let i = 0; i < 380; i++) {
      people.push(
        makePerson((Math.random() - 0.5) * 16.0, 0.01, 0.45 + Math.random() * 17.2, false)
      );
    }
    vipGuestPositions.forEach((v) => {
      people.push(makePerson(v.x, v.y, v.z, true));
    });

    const totalPeople = people.length;
    const outfitMat = tMat(
      new THREE.MeshStandardMaterial({ color: 0xe2dfd8, roughness: 0.88, metalness: 0.02 })
    );
    const bodyInst = new THREE.InstancedMesh(
      tGeo(new THREE.CapsuleGeometry(0.175, 0.54, 4, 7)),
      outfitMat,
      totalPeople
    );
    const headInst = new THREE.InstancedMesh(
      tGeo(new THREE.SphereGeometry(0.135, 7, 7)),
      outfitMat,
      totalPeople
    );
    const armGeo = tGeo(new THREE.CapsuleGeometry(0.048, 0.35, 3, 6));
    const armLInst = new THREE.InstancedMesh(armGeo, outfitMat, totalPeople);
    const armRInst = new THREE.InstancedMesh(armGeo, outfitMat, totalPeople);

    const warmWhitePalette = [0xe8e4dc, 0xd6d2c8, 0xc7ccd4, 0xf2efe9];
    const tmpCol = new THREE.Color();
    for (let i = 0; i < totalPeople; i++) {
      tmpCol.setHex(warmWhitePalette[i % warmWhitePalette.length]);
      bodyInst.setColorAt(i, tmpCol);
      headInst.setColorAt(i, tmpCol);
      armLInst.setColorAt(i, tmpCol);
      armRInst.setColorAt(i, tmpCol);
    }
    bodyInst.instanceColor.needsUpdate = true;
    headInst.instanceColor.needsUpdate = true;
    armLInst.instanceColor.needsUpdate = true;
    armRInst.instanceColor.needsUpdate = true;
    scene.add(bodyInst, headInst, armLInst, armRInst);

    const dummy = new THREE.Object3D();

    // Volumetric sky beams (depthWrite: false, renderOrder: 6)
    const beamGeo = tGeo(new THREE.ConeGeometry(2.0, 22, 20, 1, true));
    beamGeo.translate(0, 11, 0);
    const beamMeshes = [
      { x: -11.8, y: 8.6, z: -4.7, color: 0x67e8f9, rz: 0.55, rx: 0.22, ph: 0.0 },
      { x: -6.2, y: 8.6, z: -4.7, color: 0xf3d899, rz: 0.25, rx: 0.26, ph: 1.4 },
      { x: 6.2, y: 8.6, z: -4.7, color: 0xf3d899, rz: -0.25, rx: 0.26, ph: 2.8 },
      { x: 11.8, y: 8.6, z: -4.7, color: 0x67e8f9, rz: -0.55, rx: 0.22, ph: 4.2 },
      { x: -11.6, y: 2.45, z: 12.2, color: 0xe6d4a8, rz: 0.42, rx: -0.18, ph: 1.9 },
      { x: 11.6, y: 2.45, z: 12.2, color: 0xe6d4a8, rz: -0.42, rx: -0.18, ph: 4.8 },
    ].map((spec) => {
      const m = new THREE.Mesh(
        beamGeo,
        tMat(new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.062, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      m.position.set(spec.x, spec.y, spec.z);
      m.renderOrder = 6;
      m.userData = spec;
      scene.add(m);
      return m;
    });

    // Sparkular fountains (depthWrite: false, renderOrder: 7)
    const sparkSources = [
      [-3.3, 1.42, -1.66],
      [3.3, 1.42, -1.66],
      [-8.75, 1.54, 0.8],
      [8.75, 1.54, 0.8],
      [-8.75, 1.54, 6.2],
      [8.75, 1.54, 6.2],
    ];
    const sparkCount = 340;
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkData = [];
    const resetSpark = (idx, boost = 1) => {
      const src = sparkSources[idx % sparkSources.length];
      sparkData[idx] = {
        x: src[0] + (Math.random() - 0.5) * 0.2,
        y: src[1],
        z: src[2] + (Math.random() - 0.5) * 0.2,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (3.4 + Math.random() * 3.5) * boost,
        vz: (Math.random() - 0.5) * 0.8,
        life: 0.35 + Math.random() * 0.78,
      };
    };
    for (let i = 0; i < sparkCount; i++) {
      resetSpark(i, 1);
      sparkData[i].y += Math.random() * 3.2;
    }
    const sparkGeo = tGeo(new THREE.BufferGeometry());
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    const sparkPts = new THREE.Points(
      sparkGeo,
      tMat(new THREE.PointsMaterial({ color: 0xffe29a, map: sparkTex, size: 0.44, alphaTest: 0.01, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }))
    );
    sparkPts.renderOrder = 7;
    scene.add(sparkPts);

    // 3D Fireworks (depthWrite: false, renderOrder: 8)
    const fwPoolSize = 540;
    const fwPos = new Float32Array(fwPoolSize * 3);
    const fwCol = new Float32Array(fwPoolSize * 3);
    const fwParticles = Array.from({ length: fwPoolSize }, () => ({
      active: false, x: 0, y: -200, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, r: 1, g: 0.85, b: 0.5,
    }));
    let fwCursor = 0;
    const fwPalette = [
      new THREE.Color(0xf3d899),
      new THREE.Color(0xfff6dc),
      new THREE.Color(0x67e8f9),
      new THREE.Color(0xd4a143),
    ];

    const spawnFirework3D = (cx, cy, cz, count = 64) => {
      const baseCol = fwPalette[Math.floor(Math.random() * fwPalette.length)];
      for (let i = 0; i < count; i++) {
        const p = fwParticles[fwCursor];
        fwCursor = (fwCursor + 1) % fwPoolSize;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 3.2 + Math.random() * 5.6;
        p.active = true;
        p.x = cx; p.y = cy; p.z = cz;
        p.vx = Math.sin(phi) * Math.cos(theta) * spd;
        p.vy = Math.cos(phi) * spd + 1.5;
        p.vz = Math.sin(phi) * Math.sin(theta) * spd;
        p.maxLife = 1.2 + Math.random() * 0.9;
        p.life = p.maxLife;
        p.r = baseCol.r; p.g = baseCol.g; p.b = baseCol.b;
      }
    };

    const fwGeo = tGeo(new THREE.BufferGeometry());
    fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3));
    fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));
    const fwPts = new THREE.Points(
      fwGeo,
      tMat(new THREE.PointsMaterial({ map: sparkTex, size: 0.72, vertexColors: true, alphaTest: 0.01, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }))
    );
    fwPts.renderOrder = 8;
    scene.add(fwPts);

    let midnightBoostTime = 0;
    let ambientFwTimer = 1.4;

    burstTriggerRef.current = () => {
      midnightBoostTime = 4.6;
      const isCabina = activeCamRef.current === 'cabina';
      const zCenter = isCabina ? 20 : -11;
      [
        { delay: 0, x: -7.5, y: 14.5, z: zCenter },
        { delay: 180, x: 7.5, y: 15.5, z: zCenter - 2 },
        { delay: 380, x: 0, y: 17.0, z: zCenter - 1 },
        { delay: 640, x: -10.5, y: 13.8, z: zCenter + 3 },
        { delay: 900, x: 10.5, y: 14.8, z: zCenter + 2 },
        { delay: 1180, x: 0, y: 16.5, z: zCenter - 3 },
      ].forEach((b) => {
        setTimeout(() => spawnFirework3D(b.x, b.y, b.z, 76), b.delay);
      });
    };

    // Free-look drag (horizontal + slight vertical tilt, touch-action: pan-y safe)
    let isDragging = false;
    let pointerType = 'mouse';
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let dragActive = false;
    let targetYaw = 0;
    let targetPitch = 0;
    let curYaw = 0;
    let curPitch = 0;
    let smoothScroll = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      pointerType = e.pointerType || 'mouse';
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragActive = pointerType !== 'touch';
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      if (!dragActive) {
        const adx = Math.abs(e.clientX - startX);
        const ady = Math.abs(e.clientY - startY);
        if (adx < 6 && ady < 6) return;
        if (ady > adx * 1.15) {
          isDragging = false;
          return;
        }
        dragActive = true;
      }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const view = CAMERA_VIEWS[activeCamRef.current] || CAMERA_VIEWS.show;
      targetYaw = THREE.MathUtils.clamp(targetYaw - dx * 0.0032, -view.yawLimit, view.yawLimit);
      targetPitch = THREE.MathUtils.clamp(
        targetPitch + dy * 0.0018,
        -view.pitchLimit,
        view.pitchLimit
      );
    };

    const onPointerUp = () => {
      isDragging = false;
      dragActive = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    const onResize = () => {
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(360, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let rafId = null;
    let inViewport = true;
    let docVisible = !document.hidden;
    let lastNow = performance.now();
    let elapsed = 0;
    let ledClock = 0;

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const offsetVec = new THREE.Vector3();

    const animate = (now) => {
      if (!inViewport || !docVisible) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      elapsed += dt;
      if (midnightBoostTime > 0) midnightBoostTime = Math.max(0, midnightBoostTime - dt);

      const beatFrac = (elapsed % BEAT_SEC) / BEAT_SEC;
      const beatPulse = Math.pow(1 - beatFrac, 3.2);
      const beatRad = (elapsed / BEAT_SEC) * Math.PI * 2;

      mainRing.rotation.z = elapsed * 0.22;
      mainRing.rotation.y = Math.sin(elapsed * 0.4) * 0.13;
      crystalRing.rotation.z = -elapsed * 0.34;
      const glowScale = 13.6 + beatPulse * 1.1 + (midnightBoostTime > 0 ? 1.5 : 0);
      ringGlow.scale.set(glowScale, glowScale, 1);
      ringPointLight.intensity = 36 + beatPulse * 10 + (midnightBoostTime > 0 ? 12 : 0);

      const oArr = orbGeo.attributes.position.array;
      for (let i = 0; i < orbCount; i++) {
        const d = orbData[i];
        const ang = d.a + elapsed * d.spd;
        oArr[i * 3] = Math.cos(ang) * d.r;
        oArr[i * 3 + 1] = Math.sin(ang) * d.r;
        oArr[i * 3 + 2] = d.zOff + Math.sin(ang * 2) * 0.2;
      }
      orbGeo.attributes.position.needsUpdate = true;

      ledClock += dt;
      if (ledClock >= 0.05) {
        ledAnim.draw(elapsed, beatPulse);
        ledClock = 0;
      }

      djGroups.forEach((dj) => {
        dj.position.y = 1.37 + beatPulse * 0.06;
        const w = Math.sin(elapsed * 4.2 + dj.userData.phase) * 0.28;
        dj.userData.armL.rotation.x = w;
        dj.userData.armR.rotation.x = -w;
      });

      // 4-pose organic crowd animation (sway + head nod + varied arm poses)
      for (let i = 0; i < totalPeople; i++) {
        const p = people[i];
        const sway = Math.sin(elapsed * p.swayFreq * Math.PI * 2 + p.phase) * p.swayAmp;
        const headNod = Math.sin(beatRad * 0.5 + p.phase * 1.3) * p.headNodAmp;
        const bounce =
          Math.max(0, Math.sin(beatRad + p.phase)) *
          p.bounceAmp *
          (midnightBoostTime > 0 ? 1.45 : 1);
        const hs = p.hScale;
        const ws = p.wScale;
        const baseY = p.y + bounce;

        dummy.position.set(p.x + sway * 0.55, baseY + 0.54 * hs, p.z);
        dummy.scale.set(ws, hs, ws * 0.9);
        dummy.rotation.set(0, p.facingYaw, -sway * 0.85);
        dummy.updateMatrix();
        bodyInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(p.x + sway * 0.85, baseY + 1.03 * hs, p.z);
        dummy.scale.setScalar(hs * 0.96);
        dummy.rotation.set(headNod, p.facingYaw + sway * 0.6, -sway * 0.5);
        dummy.updateMatrix();
        headInst.setMatrixAt(i, dummy.matrix);

        const armWave = Math.sin(beatRad * 0.5 + p.phase) * 0.22;
        const cosY = Math.cos(p.facingYaw);
        const sinY = Math.sin(p.facingYaw);
        const shoulderX = 0.22 * ws;

        const lUp = p.pose === 1 || p.pose === 3;
        dummy.position.set(
          p.x + sway * 0.7 - cosY * shoulderX,
          baseY + (lUp ? 0.97 : 0.64) * hs,
          p.z + sinY * shoulderX
        );
        dummy.scale.set(ws * 0.88, hs * 0.95, ws * 0.88);
        dummy.rotation.set(lUp ? -0.18 : 0.05, p.facingYaw, lUp ? p.armLift + armWave : 0.14);
        dummy.updateMatrix();
        armLInst.setMatrixAt(i, dummy.matrix);

        const rUp = p.pose === 2 || p.pose === 3;
        dummy.position.set(
          p.x + sway * 0.7 + cosY * shoulderX,
          baseY + (rUp ? 0.97 : 0.64) * hs,
          p.z - sinY * shoulderX
        );
        dummy.rotation.set(rUp ? -0.18 : 0.05, p.facingYaw, rUp ? -p.armLift - armWave : -0.14);
        dummy.updateMatrix();
        armRInst.setMatrixAt(i, dummy.matrix);
      }
      bodyInst.instanceMatrix.needsUpdate = true;
      headInst.instanceMatrix.needsUpdate = true;
      armLInst.instanceMatrix.needsUpdate = true;
      armRInst.instanceMatrix.needsUpdate = true;

      beamMeshes.forEach((cone) => {
        const s = cone.userData;
        cone.rotation.z = s.rz + Math.sin(elapsed * 0.78 + s.ph) * 0.22;
        cone.rotation.x = s.rx + Math.cos(elapsed * 0.52 + s.ph) * 0.12;
        cone.material.opacity = 0.058 + beatPulse * 0.03 + (midnightBoostTime > 0 ? 0.03 : 0);
      });

      const spArr = sparkGeo.attributes.position.array;
      const spBoost = midnightBoostTime > 0 ? 1.55 : 1.0;
      for (let i = 0; i < sparkCount; i++) {
        const sp = sparkData[i];
        sp.life -= dt;
        sp.vy -= 5.4 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.z += sp.vz * dt;
        if (sp.life <= 0 || sp.y < 0.2) resetSpark(i, spBoost);
        spArr[i * 3] = sp.x;
        spArr[i * 3 + 1] = sp.y;
        spArr[i * 3 + 2] = sp.z;
      }
      sparkGeo.attributes.position.needsUpdate = true;

      ambientFwTimer -= dt;
      if (ambientFwTimer <= 0) {
        const isCabina = activeCamRef.current === 'cabina';
        const rx = (Math.random() - 0.5) * 22;
        const ry = 13.5 + Math.random() * 5.2;
        const rz = isCabina ? 18 + Math.random() * 8 : -10 - Math.random() * 6;
        spawnFirework3D(rx, ry, rz, 54);
        ambientFwTimer = midnightBoostTime > 0 ? 0.55 : 3.4 + Math.random() * 2.2;
      }

      const fPos = fwGeo.attributes.position.array;
      const fCol = fwGeo.attributes.color.array;
      for (let i = 0; i < fwPoolSize; i++) {
        const p = fwParticles[i];
        if (!p.active) { fPos[i * 3 + 1] = -200; continue; }
        p.life -= dt;
        if (p.life <= 0) { p.active = false; fPos[i * 3 + 1] = -200; continue; }
        p.vx *= 0.985;
        p.vz *= 0.985;
        p.vy = p.vy * 0.985 - 3.0 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const fade = Math.max(0, p.life / p.maxLife);
        fPos[i * 3] = p.x; fPos[i * 3 + 1] = p.y; fPos[i * 3 + 2] = p.z;
        fCol[i * 3] = p.r * fade; fCol[i * 3 + 1] = p.g * fade; fCol[i * 3 + 2] = p.b * fade;
      }
      fwGeo.attributes.position.needsUpdate = true;
      fwGeo.attributes.color.needsUpdate = true;

      // Damped free-look + cinematic scroll dolly/tilt upward
      if (!isDragging) {
        targetPitch += (0 - targetPitch) * (1 - Math.exp(-0.9 * dt));
      }
      const damp = 1 - Math.exp(-6.5 * dt);
      curYaw += (targetYaw - curYaw) * damp;
      curPitch += (targetPitch - curPitch) * damp;
      smoothScroll += (scrollProgressRef.current - smoothScroll) * (1 - Math.exp(-7.0 * dt));

      const view = CAMERA_VIEWS[activeCamRef.current] || CAMERA_VIEWS.show;
      offsetVec.copy(view.pos).sub(view.lookAt);
      const radius = offsetVec.length();
      const baseTheta = Math.atan2(offsetVec.x, offsetVec.z);
      const basePhi = Math.acos(THREE.MathUtils.clamp(offsetVec.y / radius, -0.95, 0.95));
      const theta = baseTheta + curYaw;
      const phi = THREE.MathUtils.clamp(basePhi + curPitch, 0.42, Math.PI / 2 - 0.04);

      desiredPos.set(
        view.lookAt.x + radius * Math.sin(phi) * Math.sin(theta),
        view.lookAt.y + radius * Math.cos(phi) + Math.sin(elapsed * 0.8) * 0.06 + smoothScroll * 3.4,
        view.lookAt.z + radius * Math.sin(phi) * Math.cos(theta) + smoothScroll * 1.8
      );
      desiredLook.set(view.lookAt.x, view.lookAt.y + smoothScroll * 4.2, view.lookAt.z);

      const flightAlpha = 1 - Math.exp(-3.8 * dt);
      camera.position.lerp(desiredPos, flightAlpha);
      currentLookAt.lerp(desiredLook, flightAlpha);
      if (Math.abs(camera.fov - view.fov) > 0.04) {
        camera.fov += (view.fov - camera.fov) * flightAlpha;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
    };

    const start = () => {
      if (!rafId && inViewport && docVisible) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };
    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = Boolean(entries[0]?.isIntersecting);
        if (inViewport) start();
        else stop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVis = () => {
      docVisible = !document.hidden;
      if (docVisible) start();
      else stop();
    };
    document.addEventListener('visibilitychange', onVis);

    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  // Web Audio 126 BPM Synth
  const stopAudio = useCallback(() => {
    if (audioTimerRef.current) {
      clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    const ctx = audioCtxRef.current;
    if (audioMasterRef.current && ctx) {
      try {
        audioMasterRef.current.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
      } catch {
        // ignore
      }
    }
    padOscsRef.current.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // ignore
      }
    });
    padOscsRef.current = [];
  }, []);

  const toggleAudio = () => {
    if (audioOn) {
      stopAudio();
      setAudioOn(false);
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.5);
    master.connect(ctx.destination);
    audioMasterRef.current = master;

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(520, ctx.currentTime);
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.14, ctx.currentTime);
    padFilter.connect(padGain);
    padGain.connect(master);

    padOscsRef.current = [146.83, 220.0, 261.63, 329.63].map((freq, idx) => {
      const o = ctx.createOscillator();
      o.type = idx === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(freq, ctx.currentTime);
      o.connect(padFilter);
      o.start();
      return o;
    });

    const noiseLen = Math.floor(ctx.sampleRate * 0.05);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) data[i] = Math.random() * 2 - 1;

    const triggerBeat = () => {
      if (!audioCtxRef.current || !audioMasterRef.current) return;
      const t = ctx.currentTime;
      const kOsc = ctx.createOscillator();
      const kGain = ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(118, t);
      kOsc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      kGain.gain.setValueAtTime(0.55, t);
      kGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      kOsc.connect(kGain);
      kGain.connect(master);
      kOsc.start(t);
      kOsc.stop(t + 0.25);

      const hatTime = t + BEAT_SEC / 2;
      const hatSrc = ctx.createBufferSource();
      hatSrc.buffer = noiseBuf;
      const hatFilter = ctx.createBiquadFilter();
      hatFilter.type = 'highpass';
      hatFilter.frequency.setValueAtTime(7200, hatTime);
      const hatGain = ctx.createGain();
      hatGain.gain.setValueAtTime(0.085, hatTime);
      hatGain.gain.exponentialRampToValueAtTime(0.001, hatTime + 0.045);
      hatSrc.connect(hatFilter);
      hatFilter.connect(hatGain);
      hatGain.connect(master);
      hatSrc.start(hatTime);
    };

    triggerBeat();
    audioTimerRef.current = setInterval(triggerBeat, BEAT_SEC * 1000);
    setAudioOn(true);
  };

  useEffect(() => () => stopAudio(), [stopAudio]);

  const handleMidnightShow = () => {
    setCelebrating(true);
    setTimeout(() => setCelebrating(false), 2600);
    burstTriggerRef.current?.();
  };

  const units = [
    { value: String(countdown.days).padStart(2, '0'), label: 'Días' },
    { value: countdown.hours, label: 'Horas' },
    { value: countdown.minutes, label: 'Min' },
    { value: countdown.seconds, label: 'Seg' },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#060912]"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}
        aria-label="Escenario 3D interactivo de OUTRO New Year's Eve en La Cañada"
      />

      {/* Editorial top & bottom gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-52 sm:h-60"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,9,18,0.88) 0%, rgba(5,6,8,0.42) 55%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 sm:h-64"
        style={{
          background:
            'linear-gradient(0deg, rgba(5,6,8,0.95) 0%, rgba(5,6,8,0.56) 58%, transparent 100%)',
        }}
      />

      {/* TOP EDITORIAL NAV + COUNTDOWN (360px-safe, fades smoothly on scroll) */}
      <header
        ref={topHudRef}
        className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1160px] flex-col px-4 pt-[max(0.75rem,env(safe-area-inset-top))] will-change-transform sm:px-8 sm:pt-5"
      >
        <div className="flex w-full items-center justify-between gap-2 border-b border-white/10 pb-2.5 sm:pb-3.5">
          <a href="#top" aria-label="OUTRO inicio" className="pointer-events-auto shrink-0">
            <img
              src={outroLogo}
              alt="OUTRO New Year's Eve"
              className="h-6 w-auto select-none object-contain sm:h-8"
              draggable={false}
            />
          </a>

          <nav
            aria-label="Navegación principal"
            className="pointer-events-auto flex items-center gap-3 text-[12px] font-medium text-ink-secondary sm:gap-7 sm:text-[14px]"
          >
            <button
              type="button"
              onClick={() => scrollToContent('sectores-vip')}
              className="editorial-link hover:text-ink-primary"
            >
              VIP
              <span className="hidden sm:inline">&nbsp;3D</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToContent('lineup')}
              className="editorial-link hidden hover:text-ink-primary md:inline-flex"
            >
              Line Up
            </button>
            <button
              type="button"
              onClick={() => scrollToContent('entradas')}
              className="editorial-link hover:text-ink-primary"
            >
              Entradas
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('/ruleta')}
              className="editorial-link text-gold-light"
            >
              Ruleta
            </button>
          </nav>
        </div>

        <div className="mt-2.5 flex flex-col items-center text-center sm:mt-4">
          <p className="text-[10px] font-normal tracking-[0.12em] text-ink-secondary/90 sm:text-[12px]">
            Re Corcholis &amp; Panorama Group · 31.12.2026 · La Cañada
          </p>

          <div
            className="mt-2 flex items-center divide-x divide-white/15"
            aria-label="Cuenta regresiva al Año Nuevo 2027"
          >
            {units.map((u) => (
              <div key={u.label} className="px-2.5 sm:px-5">
                <span className="tabular-nums block font-display text-[19px] font-bold leading-none tracking-tight text-ink-primary sm:text-[28px]">
                  {u.value}
                </span>
                <span className="mt-1 block text-[9px] font-normal text-ink-secondary sm:text-[10px]">
                  {u.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* BOTTOM EDITORIAL CONTROLS (360px-safe, fades smoothly on scroll) */}
      <div
        ref={bottomHudRef}
        className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1160px] flex-col gap-2.5 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] will-change-transform sm:gap-4 sm:px-8 sm:pb-6"
      >
        <div className="pointer-events-auto flex flex-col items-center justify-between gap-2.5 border-t border-white/10 pt-3 sm:flex-row sm:gap-4 sm:pt-4">
          <div className="relative grid w-full max-w-[280px] grid-cols-3 border-b border-white/15 sm:w-[270px]">
            {STAGE_CAMS.map((cam) => {
              const selected = cam.id === activeCamId;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setActiveCamId(cam.id)}
                  className={`pb-2 text-center text-[12px] font-medium transition-colors duration-200 active:scale-[0.985] sm:pb-2.5 sm:text-[13px] ${selected ? 'text-gold-light' : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                >
                  {cam.label}
                </button>
              );
            })}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-1/3 bg-gold-light transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(${activeCamIndex * 100}%)` }}
            />
          </div>

          <div className="flex w-full items-center justify-center gap-3.5 sm:w-auto sm:justify-end sm:gap-4">
            <button
              type="button"
              onClick={toggleAudio}
              aria-pressed={audioOn}
              aria-label={audioOn ? 'Silenciar audio' : 'Activar audio'}
              className={`min-h-[38px] px-2 text-[17px] transition-colors active:scale-[0.985] ${audioOn ? 'text-gold-light' : 'text-ink-secondary hover:text-ink-primary'
                }`}
            >
              ♪
            </button>

            <button
              type="button"
              onClick={handleMidnightShow}
              aria-label="Fuegos artificiales de las 00:00"
              className={`tabular-nums editorial-link text-[12px] font-medium sm:text-[13px] ${celebrating ? 'text-gold-light' : 'text-ink-secondary hover:text-gold-light'
                }`}
            >
              00:00
            </button>

            <a
              href={EVENT_DATA.ticketsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-editorial-gold inline-flex min-h-[40px] items-center justify-center rounded-md px-4 text-[13px] font-semibold tracking-tight sm:min-h-[44px] sm:px-5 sm:text-[14px]"
            >
              Comprar entradas
            </a>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col items-center justify-between gap-2 sm:flex-row sm:gap-3">
          <button
            type="button"
            onClick={() => scrollToContent('contenido')}
            className="editorial-link text-[12px] font-normal text-ink-secondary hover:text-ink-primary sm:text-[13px]"
          >
            Deslizá para ver más ↓
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:gap-x-6">
            {SPONSORS.map((sp) => {
              const asset = SPONSOR_LOGOS[sp.id];
              return (
                <a
                  key={sp.id}
                  href={sp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram de ${sp.name}`}
                  className="inline-flex min-h-[24px] items-center opacity-65 transition-opacity duration-200 hover:opacity-100"
                >
                  {asset ? (
                    <img
                      src={asset.src}
                      alt={sp.name}
                      draggable={false}
                      className={`${asset.heightClass} w-auto select-none object-contain`}
                    />
                  ) : (
                    <span className="text-[11px] text-ink-secondary">{sp.name}</span>
                  )}
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

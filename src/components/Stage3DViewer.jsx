import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  EVENT_DATA,
  RESERVATION_STEPS,
  TICKETS,
  VIP_SECTORS,
} from '../config/eventData';
import { useScrollReveal } from '../hooks/useScrollReveal';

const BPM = 126;
const BEAT_SEC = 60 / BPM;

const CAMERA_PRESETS = {
  overview: {
    id: 'overview',
    label: 'Vista General',
    pos: [0, 11.8, 20.5],
    target: [0, 2.5, -1.6],
    yawLimit: 1.45,
    pitchLimit: 0.34,
  },
  sernova: {
    id: 'sernova',
    label: 'Sernova',
    pos: [-14.8, 7.6, 12.6],
    target: [-7.2, 1.5, 2.2],
    yawLimit: 0.95,
    pitchLimit: 0.28,
  },
  absolut: {
    id: 'absolut',
    label: 'Absolut',
    pos: [7.8, 9.2, -15.6],
    target: [0, 2.2, -6.4],
    yawLimit: 1.05,
    pitchLimit: 0.28,
  },
  outro: {
    id: 'outro',
    label: 'OUTRO',
    pos: [0, 4.9, 5.8],
    target: [0, 1.85, -3.2],
    yawLimit: 0.85,
    pitchLimit: 0.26,
  },
};

const CAMERA_TABS = [
  CAMERA_PRESETS.overview,
  CAMERA_PRESETS.sernova,
  CAMERA_PRESETS.absolut,
  CAMERA_PRESETS.outro,
];

function createGrassTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#08110b';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 14 + Math.random() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(4,9,6,0.42)' : 'rgba(16,34,21,0.3)');
    g.addColorStop(1, 'rgba(8,17,11,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const shades = ['#0b1910', '#0e2115', '#060e09', '#122819', '#09140d'];
  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle = shades[i % shades.length];
    ctx.fillRect(Math.random() * size, Math.random() * size, 1.4, 3 + Math.random() * 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodDeckTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#111318';
  ctx.fillRect(0, 0, size, size);

  const planks = 8;
  const ph = size / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    const shade = 15 + (i % 3) * 3;
    ctx.fillStyle = `rgb(${shade}, ${shade + 1}, ${shade + 5})`;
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

function createGlowTexture(innerRgba, midRgba) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.34, midRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBadgeSprite(title, subtitle, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 124;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(5, 6, 8, 0.78)';
  ctx.fillRect(24, 16, 464, 92);
  ctx.fillStyle = accentHex;
  ctx.fillRect(24, 106, 464, 3);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5F5F3';
  ctx.font = '700 30px Montserrat, Inter, sans-serif';
  ctx.fillText(title, 256, 58);

  ctx.fillStyle = accentHex;
  ctx.font = '500 21px Inter, sans-serif';
  ctx.fillText(subtitle, 256, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.7, 0.9, 1);
  return { sprite, texture: tex, material: mat };
}

function createElegantLedCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const draw = (t, beatPulse) => {
    ctx.fillStyle = '#05060b';
    ctx.fillRect(0, 0, 512, 256);

    const g = ctx.createRadialGradient(256, 128, 12, 256, 128, 250);
    g.addColorStop(0, `rgba(212, 161, 67, ${0.22 + beatPulse * 0.1})`);
    g.addColorStop(0.55, 'rgba(18, 28, 48, 0.16)');
    g.addColorStop(1, 'rgba(5, 6, 11, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    for (let w = 0; w < 3; w++) {
      ctx.beginPath();
      ctx.strokeStyle =
        w === 0
          ? 'rgba(243, 216, 153, 0.56)'
          : w === 1
            ? 'rgba(212, 161, 67, 0.34)'
            : 'rgba(243, 216, 153, 0.18)';
      ctx.lineWidth = w === 0 ? 2.2 : 1.3;
      for (let x = 0; x <= 512; x += 16) {
        const y =
          132 +
          Math.sin(x * 0.014 + t * (1.4 + w * 0.45) + w * 1.3) * (20 + w * 7 + beatPulse * 8) +
          Math.cos(x * 0.008 - t * 0.9) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(243, 216, 153, 0.28)';
    ctx.fillRect(32, 24, 448, 1.5);
    ctx.fillRect(32, 232, 448, 1.5);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F5F3';
    ctx.font = '900 40px Montserrat, Inter, sans-serif';
    ctx.fillText('OUTRO', 256, 122);

    ctx.fillStyle = '#F3D899';
    ctx.font = '700 18px Montserrat, Inter, sans-serif';
    ctx.fillText("OUTRO · NEW YEAR'S EVE", 256, 160);

    texture.needsUpdate = true;
  };

  draw(0, 0);
  return { texture, draw };
}

function buildTrussTower(height, width, mat, trackGeo) {
  const group = new THREE.Group();
  const chordGeo = trackGeo(new THREE.BoxGeometry(0.08, height, 0.08));
  const half = width / 2;

  [
    [-half, -half],
    [half, -half],
    [-half, half],
    [half, half],
  ].forEach(([x, z]) => {
    const chord = new THREE.Mesh(chordGeo, mat);
    chord.position.set(x, height / 2, z);
    group.add(chord);
  });

  const rungGeo = trackGeo(new THREE.BoxGeometry(width, 0.05, 0.05));
  const diagLen = Math.hypot(width, 0.95);
  const diagGeo = trackGeo(new THREE.BoxGeometry(diagLen, 0.04, 0.04));
  const steps = Math.max(2, Math.floor(height / 0.95));

  for (let i = 0; i < steps; i++) {
    const y = 0.45 + i * 0.95;
    if (y > height - 0.1) break;
    const rFront = new THREE.Mesh(rungGeo, mat);
    rFront.position.set(0, y, half);
    group.add(rFront);
    const rBack = new THREE.Mesh(rungGeo, mat);
    rBack.position.set(0, y, -half);
    group.add(rBack);
    const diag = new THREE.Mesh(diagGeo, mat);
    diag.position.set(0, y + 0.45, half);
    diag.rotation.z = i % 2 === 0 ? 0.85 : -0.85;
    group.add(diag);
  }
  return group;
}

export function Stage3DViewer() {
  const [activeCamView, setActiveCamView] = useState('overview');
  const [optionId, setOptionId] = useState('A');
  const { ref: revealRef, visible } = useScrollReveal({ threshold: 0.06 });

  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const activeViewRef = useRef('overview');
  const hoveredSectorRef = useRef(null);
  const dragOffsetRef = useRef({ targetYaw: 0, targetPitch: 0, curYaw: 0, curPitch: 0 });

  const flyToPreset = useCallback((presetKey) => {
    const preset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.overview;
    setActiveCamView(preset.id);
    activeViewRef.current = preset.id;
    dragOffsetRef.current.targetYaw = 0;
    dragOffsetRef.current.targetPitch = 0;
    if (preset.id !== 'overview') {
      setOptionId('A');
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const disposableGeos = [];
    const disposableMats = [];
    const disposableTexs = [];
    const trackGeo = (g) => (disposableGeos.push(g), g);
    const trackMat = (m) => (disposableMats.push(m), m);
    const trackTex = (t) => (disposableTexs.push(t), t);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050608);
    scene.fog = new THREE.FogExp2(0x050608, 0.018);

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 140);
    camera.position.set(...CAMERA_PRESETS.overview.pos);
    const currentLookAt = new THREE.Vector3(...CAMERA_PRESETS.overview.target);
    camera.lookAt(currentLookAt);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    // Nocturnal La Cañada Lighting (warm golden bounce so white clothes never tint flat blue)
    scene.add(new THREE.AmbientLight(0x7c7468, 0.44));
    scene.add(new THREE.HemisphereLight(0xc8bfa8, 0x09120c, 0.42));

    const keyDir = new THREE.DirectionalLight(0xf3d899, 0.85);
    keyDir.position.set(5, 14, -3);
    scene.add(keyDir);

    const warmFill = new THREE.DirectionalLight(0xead2a4, 0.42);
    warmFill.position.set(-7, 10, 14);
    scene.add(warmFill);

    const ringPointLight = new THREE.PointLight(0xf3d899, 40, 32, 1.45);
    ringPointLight.position.set(0, 5.6, -2.0);
    scene.add(ringPointLight);

    const sernovaLightL = new THREE.PointLight(0x22d3ee, 10, 14, 1.75);
    sernovaLightL.position.set(-8.8, 3.0, 2.6);
    const sernovaLightR = new THREE.PointLight(0x22d3ee, 10, 14, 1.75);
    sernovaLightR.position.set(8.8, 3.0, 2.6);
    const absolutLight = new THREE.PointLight(0xe5b869, 18, 17, 1.5);
    absolutLight.position.set(0, 3.8, -7.4);
    const outroLight = new THREE.PointLight(0xec4899, 9, 10, 1.8);
    outroLight.position.set(0, 2.5, -3.1);
    scene.add(sernovaLightL, sernovaLightR, absolutLight, outroLight);

    const sparkTex = trackTex(
      createGlowTexture('rgba(255, 255, 255, 1)', 'rgba(255, 232, 165, 0.55)')
    );

    // Textured Dark Grass Field (clickable -> Vista General / Campo General)
    const clickableMeshes = [];
    const registerClickable = (mesh, sectorId) => {
      mesh.userData.sectorId = sectorId;
      clickableMeshes.push(mesh);
    };

    const grassTex = trackTex(createGrassTexture());
    const grassFloor = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(48, 64)),
      trackMat(new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95, metalness: 0.03 }))
    );
    grassFloor.rotation.x = -Math.PI / 2;
    registerClickable(grassFloor, 'overview');
    scene.add(grassFloor);

    // Yungas Tree Perimeter Silhouettes
    const treeCount = 72;
    const trunkInst = new THREE.InstancedMesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.34, 3.6, 6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: 0.98 })),
      treeCount
    );
    const foliageMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x07130c, roughness: 0.96, metalness: 0.02 })
    );
    const crownLowInst = new THREE.InstancedMesh(
      trackGeo(new THREE.DodecahedronGeometry(2.3, 1)),
      foliageMat,
      treeCount
    );
    const crownTopInst = new THREE.InstancedMesh(
      trackGeo(new THREE.ConeGeometry(2.2, 5.2, 7)),
      foliageMat,
      treeCount
    );
    const treeDummy = new THREE.Object3D();

    for (let i = 0; i < treeCount; i++) {
      const angle = (Math.PI * 2 * i) / treeCount + (Math.random() - 0.5) * 0.08;
      const dist = 21.5 + Math.random() * 14.0;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist - 1.5;
      const s = 0.78 + Math.random() * 1.15;

      treeDummy.position.set(x, 1.8 * s, z);
      treeDummy.scale.set(s, s, s);
      treeDummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      treeDummy.updateMatrix();
      trunkInst.setMatrixAt(i, treeDummy.matrix);

      treeDummy.position.set(x, 4.1 * s, z);
      treeDummy.scale.set(s * 1.15, s * 0.95, s * 1.15);
      treeDummy.updateMatrix();
      crownLowInst.setMatrixAt(i, treeDummy.matrix);

      treeDummy.position.set(x, 6.2 * s, z);
      treeDummy.scale.set(s * 0.95, s * 1.1, s * 0.95);
      treeDummy.updateMatrix();
      crownTopInst.setMatrixAt(i, treeDummy.matrix);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    crownLowInst.instanceMatrix.needsUpdate = true;
    crownTopInst.instanceMatrix.needsUpdate = true;
    scene.add(trunkInst, crownLowInst, crownTopInst);

    // Starry Night Sky
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 24 + Math.random() * 58;
      starPos[i * 3] = Math.cos(a) * r;
      starPos[i * 3 + 1] = 10 + Math.random() * 34;
      starPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        trackMat(new THREE.PointsMaterial({ color: 0xf4ead2, map: sparkTex, size: 0.42, alphaTest: 0.01, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }))
      )
    );

    // Shared Realistic Materials
    const woodTex = trackTex(createWoodDeckTexture());
    const darkWoodMat = trackMat(
      new THREE.MeshStandardMaterial({ map: woodTex, color: 0x1a1d26, roughness: 0.82, metalness: 0.12 })
    );
    const trussMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x151922, metalness: 0.82, roughness: 0.34 })
    );
    const goldLedMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf3d899, emissive: 0xd4a143, emissiveIntensity: 1.2, roughness: 0.22 })
    );
    const glassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0.18, roughness: 0.08, metalness: 0.25, side: THREE.DoubleSide, depthWrite: false })
    );
    const darkTableMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x10131b, roughness: 0.42, metalness: 0.45 })
    );

    // Trusses + El Anillo + Giant LED Screens + DJ Booth
    [
      [-10.4, -4.4, 8.0],
      [-5.1, -4.4, 8.4],
      [5.1, -4.4, 8.4],
      [10.4, -4.4, 8.0],
    ].forEach(([tx, tz, h]) => {
      const tower = buildTrussTower(h, 0.52, trussMat, trackGeo);
      tower.position.set(tx, 0, tz);
      scene.add(tower);
    });

    const topRigBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(21.2, 0.38, 0.48)), trussMat);
    topRigBeam.position.set(0, 8.15, -4.4);
    scene.add(topRigBeam);

    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 4.9, -2.5);
    scene.add(ringGroup);

    const mainRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.35, 0.2, 24, 96)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf3d899, metalness: 0.94, roughness: 0.15, emissive: 0xd4a143, emissiveIntensity: 0.55 }))
    );
    ringGroup.add(mainRing);

    const innerHalo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.96, 0.05, 14, 84)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfff5d6, transparent: true, opacity: 0.88, depthWrite: false }))
    );
    ringGroup.add(innerHalo);

    const ringGlowSprite = new THREE.Sprite(
      trackMat(new THREE.SpriteMaterial({ map: sparkTex, color: 0xf3d899, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }))
    );
    ringGlowSprite.scale.set(11.8, 11.8, 1);
    ringGlowSprite.renderOrder = 4;
    ringGroup.add(ringGlowSprite);

    const ledAnim = createElegantLedCanvas();
    trackTex(ledAnim.texture);
    const ledFrameGeo = trackGeo(new THREE.BoxGeometry(5.6, 3.25, 0.3));
    const ledFaceGeo = trackGeo(new THREE.PlaneGeometry(5.3, 2.95));
    const ledFaceMat = trackMat(new THREE.MeshBasicMaterial({ map: ledAnim.texture }));

    [-1, 1].forEach((side) => {
      const sg = new THREE.Group();
      sg.position.set(side * 7.8, 4.65, -4.1);
      sg.rotation.y = -side * 0.24;
      sg.add(new THREE.Mesh(ledFrameGeo, trussMat));
      const face = new THREE.Mesh(ledFaceGeo, ledFaceMat);
      face.position.z = 0.165;
      sg.add(face);
      scene.add(sg);
    });

    const stageDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 1.05, 2.9)), darkWoodMat);
    stageDeck.position.set(0, 0.525, -3.2);
    scene.add(stageDeck);

    const stageEdgeLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.64, 0.05, 0.05)), goldLedMat);
    stageEdgeLed.position.set(0, 1.07, -1.73);
    scene.add(stageEdgeLed);

    const djBooth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.8, 1.08, 0.92)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0e1118, metalness: 0.68, roughness: 0.28 }))
    );
    djBooth.position.set(0, 1.61, -2.75);
    scene.add(djBooth);

    const djConsoleLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.72, 0.06, 0.06)), goldLedMat);
    djConsoleLed.position.set(0, 2.1, -2.26);
    scene.add(djConsoleLed);

    const djMixerGlow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.2, 0.52)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.32, depthWrite: false }))
    );
    djMixerGlow.rotation.x = -Math.PI / 2;
    djMixerGlow.position.set(0, 2.17, -2.75);
    scene.add(djMixerGlow);

    // 3 DJ Silhouettes
    const djSilMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.55 }));
    const djBodyGeo = trackGeo(new THREE.CapsuleGeometry(0.2, 0.56, 5, 10));
    const djHeadGeo = trackGeo(new THREE.SphereGeometry(0.15, 10, 10));
    const djArmGeo = trackGeo(new THREE.CapsuleGeometry(0.06, 0.36, 4, 8));

    const djGroups = [-0.78, 0, 0.78].map((dx, idx) => {
      const g = new THREE.Group();
      g.position.set(dx, 1.05, -3.38);
      const body = new THREE.Mesh(djBodyGeo, djSilMat);
      body.position.y = 0.6;
      g.add(body);
      const head = new THREE.Mesh(djHeadGeo, djSilMat);
      head.position.y = 1.15;
      g.add(head);
      const arm = new THREE.Mesh(djArmGeo, djSilMat);
      arm.position.set(idx === 0 ? -0.25 : 0.25, 0.96, 0.12);
      arm.rotation.z = idx === 0 ? 0.5 : -0.5;
      g.add(arm);
      g.userData = { arm, phase: idx * 2.1 };
      scene.add(g);
      return g;
    });

    // Clickable VIP Sectors (Realistic matte wood decks + subtle sector lanterns/neon)
    const sectorAccentMats = { sernova: [], absolut: [], outro: [] };

    const sernovaLanternMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x22d3ee, emissiveIntensity: 1.5, roughness: 0.15 })
    );
    sectorAccentMats.sernova.push(sernovaLanternMat);

    const absolutLanternMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfff0c2, emissive: 0xd4a143, emissiveIntensity: 1.45, roughness: 0.18 })
    );
    sectorAccentMats.absolut.push(absolutLanternMat);

    const outroNeonMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0xec4899, emissiveIntensity: 1.65, roughness: 0.16 })
    );
    sectorAccentMats.outro.push(outroNeonMat);

    const tableBaseGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.24, 0.48, 14));
    const lanternGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 10));
    const tableRingGeo = trackGeo(new THREE.TorusGeometry(0.33, 0.022, 8, 20));
    const postGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.88, 0.055));

    const vipCrowdSpots = [];

    // Sector Sernova
    const sernovaDeckGeo = trackGeo(new THREE.BoxGeometry(4.6, 0.78, 10.2));
    const sernovaLedLongGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.045, 10.26));
    const sernovaLedShortGeo = trackGeo(new THREE.BoxGeometry(4.66, 0.045, 0.045));
    const sernovaGlassGeo = trackGeo(new THREE.PlaneGeometry(10.1, 0.82));

    [-1, 1].forEach((side) => {
      const xPos = side * 8.6;
      const zPos = 2.6;
      const innerX = xPos - side * 2.28;

      const deck = new THREE.Mesh(sernovaDeckGeo, darkWoodMat);
      deck.position.set(xPos, 0.39, zPos);
      registerClickable(deck, 'sernova');
      scene.add(deck);

      const ledInner = new THREE.Mesh(sernovaLedLongGeo, goldLedMat);
      ledInner.position.set(innerX, 0.805, zPos);
      scene.add(ledInner);
      const ledFront = new THREE.Mesh(sernovaLedShortGeo, goldLedMat);
      ledFront.position.set(xPos, 0.805, zPos + 5.14);
      scene.add(ledFront);
      const ledBack = new THREE.Mesh(sernovaLedShortGeo, goldLedMat);
      ledBack.position.set(xPos, 0.805, zPos - 5.14);
      scene.add(ledBack);

      for (let st = 0; st < 3; st++) {
        const stepMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.24, 0.36)), darkWoodMat);
        stepMesh.position.set(xPos, 0.12 + st * 0.24, zPos + 5.95 - st * 0.36);
        registerClickable(stepMesh, 'sernova');
        scene.add(stepMesh);
        const stepLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.82, 0.03, 0.03)), goldLedMat);
        stepLed.position.set(xPos, 0.24 + st * 0.24, zPos + 6.13 - st * 0.36);
        scene.add(stepLed);
      }

      const glassPanel = new THREE.Mesh(sernovaGlassGeo, glassMat);
      glassPanel.rotation.y = Math.PI / 2;
      glassPanel.position.set(innerX, 1.2, zPos);
      scene.add(glassPanel);

      const topHandrail = new THREE.Mesh(sernovaLedLongGeo, goldLedMat);
      topHandrail.position.set(innerX, 1.63, zPos);
      scene.add(topHandrail);

      for (let p = 0; p < 6; p++) {
        const post = new THREE.Mesh(postGeo, trussMat);
        post.position.set(innerX, 1.22, zPos - 4.9 + p * 1.96);
        scene.add(post);
      }

      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 2; col++) {
          const tx = xPos + (col === 0 ? -1.05 : 1.05);
          const tz = zPos - 4.0 + row * 1.6;
          const tbl = new THREE.Mesh(tableBaseGeo, darkTableMat);
          tbl.position.set(tx, 1.04, tz);
          registerClickable(tbl, 'sernova');
          scene.add(tbl);

          const lantern = new THREE.Mesh(lanternGeo, sernovaLanternMat);
          lantern.position.set(tx, 1.38, tz);
          registerClickable(lantern, 'sernova');
          scene.add(lantern);

          const halo = new THREE.Mesh(tableRingGeo, sernovaLanternMat);
          halo.rotation.x = Math.PI / 2;
          halo.position.set(tx, 1.3, tz);
          scene.add(halo);

          // Safe VIP terrace margins: inset away from glass rail & outside table radius
          const awayFromRail = col === 0 ? (side === -1 ? 0.56 : 0.62) : (side === -1 ? -0.56 : -0.62);
          vipCrowdSpots.push(
            { x: tx + awayFromRail * 0.45, y: 0.8, z: tz + 0.62 },
            { x: tx - awayFromRail * 0.35, y: 0.8, z: tz - 0.62 }
          );
        }
      }

      const badge = createBadgeSprite(
        'SECTOR SERNOVA',
        side === -1 ? 'Mesas 13 a 24' : 'Mesas 25 a 36',
        '#22D3EE'
      );
      trackTex(badge.texture);
      trackMat(badge.material);
      badge.sprite.position.set(xPos, 2.85, zPos);
      registerClickable(badge.sprite, 'sernova');
      scene.add(badge.sprite);
    });

    // Sector Absolut
    const absolutDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.8, 1.48, 4.3)), darkWoodMat);
    absolutDeck.position.set(0, 0.74, -7.45);
    registerClickable(absolutDeck, 'absolut');
    scene.add(absolutDeck);

    const absolutLedFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.88, 0.05, 0.05)), goldLedMat);
    absolutLedFront.position.set(0, 1.48, -5.29);
    scene.add(absolutLedFront);

    const absolutGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(11.6, 0.85)), glassMat);
    absolutGlass.position.set(0, 1.92, -5.32);
    scene.add(absolutGlass);

    const absolutRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.7, 0.05, 0.05)), goldLedMat);
    absolutRail.position.set(0, 2.36, -5.32);
    scene.add(absolutRail);

    [-1, 1].forEach((side) => {
      for (let st = 0; st < 4; st++) {
        const sMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.34, 1.7)), darkWoodMat);
        sMesh.position.set(side * (6.1 + st * 0.38), 1.32 - st * 0.34, -7.45);
        registerClickable(sMesh, 'absolut');
        scene.add(sMesh);
        const sLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.03, 1.72)), goldLedMat);
        sLed.position.set(side * (6.29 + st * 0.38), 1.49 - st * 0.34, -7.45);
        scene.add(sLed);
      }
    });

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        const tx = -4.4 + col * 2.2;
        const tz = -6.55 - row * 1.75;
        const tbl = new THREE.Mesh(tableBaseGeo, darkTableMat);
        tbl.position.set(tx, 1.74, tz);
        registerClickable(tbl, 'absolut');
        scene.add(tbl);
        const lantern = new THREE.Mesh(lanternGeo, absolutLanternMat);
        lantern.position.set(tx, 2.08, tz);
        registerClickable(lantern, 'absolut');
        scene.add(lantern);
        const halo = new THREE.Mesh(tableRingGeo, absolutLanternMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(tx, 2.0, tz);
        scene.add(halo);
        vipCrowdSpots.push(
          { x: tx - 0.66, y: 1.5, z: tz - 0.22 },
          { x: tx + 0.66, y: 1.5, z: tz - 0.22 }
        );
      }
    }

    const absolutBadge = createBadgeSprite('SECTOR ABSOLUT', 'Backstage · Mesas 3 a 12', '#F3D899');
    trackTex(absolutBadge.texture);
    trackMat(absolutBadge.material);
    absolutBadge.sprite.position.set(0, 3.65, -7.45);
    registerClickable(absolutBadge.sprite, 'absolut');
    scene.add(absolutBadge.sprite);

    // Sector OUTRO
    const outroBoxGeo = trackGeo(new THREE.BoxGeometry(2.55, 1.05, 2.7));
    const outroLedGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.045, 0.045));
    const outroGlassFrontGeo = trackGeo(new THREE.PlaneGeometry(2.45, 0.78));
    const neonXBarGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.075, 0.075));

    [-1, 1].forEach((side) => {
      const bx = side * 4.18;
      const bz = -3.2;

      const box = new THREE.Mesh(outroBoxGeo, darkWoodMat);
      box.position.set(bx, 0.525, bz);
      registerClickable(box, 'outro');
      scene.add(box);

      const frontLed = new THREE.Mesh(outroLedGeo, goldLedMat);
      frontLed.position.set(bx, 1.06, bz + 1.35);
      scene.add(frontLed);

      const glassFront = new THREE.Mesh(outroGlassFrontGeo, glassMat);
      glassFront.position.set(bx, 1.45, bz + 1.32);
      scene.add(glassFront);

      const xBar1 = new THREE.Mesh(neonXBarGeo, outroNeonMat);
      xBar1.position.set(bx, 1.56, bz + 1.38);
      xBar1.rotation.z = Math.PI / 4;
      registerClickable(xBar1, 'outro');
      scene.add(xBar1);

      const xBar2 = new THREE.Mesh(neonXBarGeo, outroNeonMat);
      xBar2.position.set(bx, 1.56, bz + 1.38);
      xBar2.rotation.z = -Math.PI / 4;
      registerClickable(xBar2, 'outro');
      scene.add(xBar2);

      const tbl = new THREE.Mesh(tableBaseGeo, darkTableMat);
      tbl.position.set(bx, 1.29, bz);
      registerClickable(tbl, 'outro');
      scene.add(tbl);

      const lantern = new THREE.Mesh(lanternGeo, outroNeonMat);
      lantern.position.set(bx, 1.62, bz);
      scene.add(lantern);

      const badge = createBadgeSprite('BOX OUTRO', 'Agotado', '#EC4899');
      trackTex(badge.texture);
      trackMat(badge.material);
      badge.sprite.scale.set(2.9, 0.75, 1);
      badge.sprite.position.set(bx, 2.72, bz);
      registerClickable(badge.sprite, 'outro');
      scene.add(badge.sprite);
    });

    // 4-Pose Organic Crowd (~400 people, warm white nocturnal palette)
    const people = [];
    const makePerson = (x, y, z, isVip) => {
      const baseYaw = Math.atan2(-x, -3.2 - z) + (Math.random() - 0.5) * 0.75;
      const rPose = Math.random();
      const pose = rPose < 0.44 ? 0 : rPose < 0.64 ? 1 : rPose < 0.82 ? 2 : 3;
      return {
        x,
        y,
        z,
        hScale: (isVip ? 0.9 : 0.82) + Math.random() * 0.3,
        wScale: 0.84 + Math.random() * 0.32,
        facingYaw: baseYaw,
        phase: Math.random() * Math.PI * 2,
        swayFreq: 0.36 + Math.random() * 0.36,
        swayAmp: 0.05 + Math.random() * 0.065,
        headNodAmp: 0.06 + Math.random() * 0.08,
        bounceAmp: pose === 3 ? 0.045 + Math.random() * 0.055 : 0.015 + Math.random() * 0.03,
        pose,
        armTilt: 0.28 + Math.random() * 0.3,
      };
    };

    for (let i = 0; i < 330; i++) {
      people.push(makePerson((Math.random() - 0.5) * 11.2, 0.01, -0.5 + Math.random() * 14.2, false));
    }
    vipCrowdSpots.forEach((s) => people.push(makePerson(s.x, s.y, s.z, true)));

    const totalPeople = people.length;
    const outfitMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2dfd8, roughness: 0.88, metalness: 0.02 })
    );
    const bodyInst = new THREE.InstancedMesh(
      trackGeo(new THREE.CapsuleGeometry(0.16, 0.5, 4, 7)),
      outfitMat,
      totalPeople
    );
    const headInst = new THREE.InstancedMesh(
      trackGeo(new THREE.SphereGeometry(0.13, 7, 7)),
      outfitMat,
      totalPeople
    );
    const armGeo = trackGeo(new THREE.CapsuleGeometry(0.045, 0.34, 3, 6));
    const armLInst = new THREE.InstancedMesh(armGeo, outfitMat, totalPeople);
    const armRInst = new THREE.InstancedMesh(armGeo, outfitMat, totalPeople);

    const nocturnalTones = [0xe8e4dc, 0xd6d2c8, 0xc7ccd4, 0xf2efe9];
    const colTmp = new THREE.Color();
    for (let i = 0; i < totalPeople; i++) {
      colTmp.setHex(nocturnalTones[i % nocturnalTones.length]);
      bodyInst.setColorAt(i, colTmp);
      headInst.setColorAt(i, colTmp);
      armLInst.setColorAt(i, colTmp);
      armRInst.setColorAt(i, colTmp);
    }
    bodyInst.instanceColor.needsUpdate = true;
    headInst.instanceColor.needsUpdate = true;
    armLInst.instanceColor.needsUpdate = true;
    armRInst.instanceColor.needsUpdate = true;
    scene.add(bodyInst, headInst, armLInst, armRInst);

    const pDummy = new THREE.Object3D();

    // Volumetric Beams + Sparkulars + Background Fireworks
    const beamGeo = trackGeo(new THREE.ConeGeometry(2.1, 17.5, 20, 1, true));
    beamGeo.translate(0, 8.75, 0);
    const beamMeshes = [
      { x: -6.4, z: -4.2, color: 0x67e8f9, rz: 0.34, rx: 0.16, ph: 0.0 },
      { x: -2.4, z: -3.9, color: 0xf3d899, rz: 0.14, rx: 0.24, ph: 1.5 },
      { x: 0.0, z: -4.1, color: 0xffffff, rz: 0.0, rx: 0.26, ph: 2.9 },
      { x: 2.4, z: -3.9, color: 0xf3d899, rz: -0.14, rx: 0.24, ph: 4.1 },
      { x: 6.4, z: -4.2, color: 0x67e8f9, rz: -0.34, rx: 0.16, ph: 5.3 },
    ].map((spec) => {
      const cone = new THREE.Mesh(
        beamGeo,
        trackMat(new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.072, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      cone.position.set(spec.x, 1.05, spec.z);
      cone.userData = spec;
      scene.add(cone);
      return cone;
    });

    const sparkSources = [
      [-2.75, 1.06, -1.78],
      [2.75, 1.06, -1.78],
      [-6.2, 0.8, -1.8],
      [6.2, 0.8, -1.8],
      [-6.35, 0.82, 5.2],
      [6.35, 0.82, 5.2],
    ];
    const sparkCount = 260;
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkData = [];
    const resetSpark = (idx) => {
      const src = sparkSources[idx % sparkSources.length];
      sparkData[idx] = {
        x: src[0] + (Math.random() - 0.5) * 0.18,
        y: src[1],
        z: src[2] + (Math.random() - 0.5) * 0.18,
        vx: (Math.random() - 0.5) * 0.85,
        vy: 3.1 + Math.random() * 3.1,
        vz: (Math.random() - 0.5) * 0.85,
        life: 0.4 + Math.random() * 0.75,
      };
    };
    for (let i = 0; i < sparkCount; i++) {
      resetSpark(i);
      sparkData[i].y += Math.random() * 2.8;
    }
    const sparkGeo = trackGeo(new THREE.BufferGeometry());
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    scene.add(
      new THREE.Points(
        sparkGeo,
        trackMat(new THREE.PointsMaterial({ color: 0xffe29a, map: sparkTex, size: 0.42, alphaTest: 0.01, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }))
      )
    );

    const fwPoolSize = 300;
    const fwPos = new Float32Array(fwPoolSize * 3);
    const fwCol = new Float32Array(fwPoolSize * 3);
    const fwParticles = Array.from({ length: fwPoolSize }, () => ({
      active: false, x: 0, y: -150, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, r: 1, g: 0.85, b: 0.5,
    }));
    let fwCursor = 0;
    const fwColors = [new THREE.Color(0xf3d899), new THREE.Color(0xfff4d6), new THREE.Color(0x67e8f9)];

    const spawnFirework = (cx, cy, cz, count = 56) => {
      const col = fwColors[Math.floor(Math.random() * fwColors.length)];
      for (let i = 0; i < count; i++) {
        const p = fwParticles[fwCursor];
        fwCursor = (fwCursor + 1) % fwPoolSize;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 2.8 + Math.random() * 4.8;
        p.active = true;
        p.x = cx; p.y = cy; p.z = cz;
        p.vx = Math.sin(phi) * Math.cos(theta) * spd;
        p.vy = Math.cos(phi) * spd + 1.2;
        p.vz = Math.sin(phi) * Math.sin(theta) * spd;
        p.maxLife = 1.15 + Math.random() * 0.85;
        p.life = p.maxLife;
        p.r = col.r; p.g = col.g; p.b = col.b;
      }
    };

    const fwGeo = trackGeo(new THREE.BufferGeometry());
    fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3));
    fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));
    scene.add(
      new THREE.Points(
        fwGeo,
        trackMat(new THREE.PointsMaterial({ map: sparkTex, size: 0.68, vertexColors: true, alphaTest: 0.01, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false }))
      )
    );

    // =========================================================================
    // SMOOTH FREE-LOOK DRAG (ALL 4 VIEWS, touch-action: pan-y SAFE) + RAYCASTER
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragActive = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;

    const getHitSector = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      return hits.length > 0 ? hits[0].object.userData.sectorId || null : null;
    };

    const onPointerDown = (e) => {
      isDragging = true;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragActive = e.pointerType !== 'touch';
    };

    const onPointerMove = (e) => {
      if (isDragging) {
        if (!dragActive) {
          const adx = Math.abs(e.clientX - downX);
          const ady = Math.abs(e.clientY - downY);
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

        const preset = CAMERA_PRESETS[activeViewRef.current] || CAMERA_PRESETS.overview;
        dragOffsetRef.current.targetYaw = THREE.MathUtils.clamp(
          dragOffsetRef.current.targetYaw - dx * 0.0042,
          -preset.yawLimit,
          preset.yawLimit
        );
        dragOffsetRef.current.targetPitch = THREE.MathUtils.clamp(
          dragOffsetRef.current.targetPitch + dy * 0.0022,
          -preset.pitchLimit,
          preset.pitchLimit
        );
        return;
      }

      if (e.pointerType !== 'touch') {
        const hit = getHitSector(e.clientX, e.clientY);
        hoveredSectorRef.current = hit;
        canvas.style.cursor = hit ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e) => {
      const wasClick = isDragging && Math.hypot(e.clientX - downX, e.clientY - downY) <= 9;
      isDragging = false;
      dragActive = false;
      if (wasClick) {
        const hit = getHitSector(e.clientX, e.clientY);
        if (hit) flyToPreset(hit);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    const handleResize = () => {
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(300, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = null;
    let isVisible = true;
    let isDocVisible = !document.hidden;
    let lastTime = performance.now();
    let elapsed = 0;
    let ledTimer = 0;
    let fwTimer = 2.2;

    const presetPosVec = new THREE.Vector3();
    const presetTargetVec = new THREE.Vector3();
    const relVec = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();

    const animate = (now) => {
      if (!isVisible || !isDocVisible) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const beatFrac = (elapsed % BEAT_SEC) / BEAT_SEC;
      const beatPulse = Math.pow(1 - beatFrac, 3.0);
      const beatRad = (elapsed / BEAT_SEC) * Math.PI * 2;

      mainRing.rotation.z = elapsed * 0.2;
      mainRing.rotation.y = Math.sin(elapsed * 0.4) * 0.12;
      innerHalo.rotation.z = -elapsed * 0.32;
      const gScale = 11.4 + beatPulse * 0.9;
      ringGlowSprite.scale.set(gScale, gScale, 1);
      ringPointLight.intensity = 38 + beatPulse * 10;

      ledTimer += dt;
      if (ledTimer >= 0.05) {
        ledAnim.draw(elapsed, beatPulse);
        ledTimer = 0;
      }

      djGroups.forEach((dj) => {
        dj.position.y = 1.05 + beatPulse * 0.06;
        dj.userData.arm.rotation.x = Math.sin(elapsed * 4.2 + dj.userData.phase) * 0.3;
      });

      // 4-pose organic crowd animation
      for (let i = 0; i < totalPeople; i++) {
        const p = people[i];
        const sway = Math.sin(elapsed * p.swayFreq * Math.PI * 2 + p.phase) * p.swayAmp;
        const headNod = Math.sin(beatRad * 0.5 + p.phase * 1.3) * p.headNodAmp;
        const bounce = Math.max(0, Math.sin(beatRad + p.phase)) * p.bounceAmp;
        const hs = p.hScale;
        const ws = p.wScale;
        const baseY = p.y + bounce;

        pDummy.position.set(p.x + sway * 0.55, baseY + 0.5 * hs, p.z);
        pDummy.scale.set(ws, hs, ws * 0.9);
        pDummy.rotation.set(0, p.facingYaw, -sway * 0.85);
        pDummy.updateMatrix();
        bodyInst.setMatrixAt(i, pDummy.matrix);

        pDummy.position.set(p.x + sway * 0.85, baseY + 0.96 * hs, p.z);
        pDummy.scale.setScalar(hs * 0.96);
        pDummy.rotation.set(headNod, p.facingYaw + sway * 0.6, -sway * 0.5);
        pDummy.updateMatrix();
        headInst.setMatrixAt(i, pDummy.matrix);

        const wave = Math.sin(beatRad * 0.5 + p.phase) * 0.22;
        const cosY = Math.cos(p.facingYaw);
        const sinY = Math.sin(p.facingYaw);
        const sx = 0.2 * ws;

        const lUp = p.pose === 1 || p.pose === 3;
        pDummy.position.set(p.x + sway * 0.7 - cosY * sx, baseY + (lUp ? 0.92 : 0.62) * hs, p.z + sinY * sx);
        pDummy.scale.set(ws * 0.88, hs * 0.95, ws * 0.88);
        pDummy.rotation.set(lUp ? -0.18 : 0.05, p.facingYaw, lUp ? p.armTilt + wave : 0.14);
        pDummy.updateMatrix();
        armLInst.setMatrixAt(i, pDummy.matrix);

        const rUp = p.pose === 2 || p.pose === 3;
        pDummy.position.set(p.x + sway * 0.7 + cosY * sx, baseY + (rUp ? 0.92 : 0.62) * hs, p.z - sinY * sx);
        pDummy.rotation.set(rUp ? -0.18 : 0.05, p.facingYaw, rUp ? -p.armTilt - wave : -0.14);
        pDummy.updateMatrix();
        armRInst.setMatrixAt(i, pDummy.matrix);
      }
      bodyInst.instanceMatrix.needsUpdate = true;
      headInst.instanceMatrix.needsUpdate = true;
      armLInst.instanceMatrix.needsUpdate = true;
      armRInst.instanceMatrix.needsUpdate = true;

      beamMeshes.forEach((cone) => {
        const spec = cone.userData;
        cone.rotation.z = spec.rz + Math.sin(elapsed * 0.78 + spec.ph) * 0.24;
        cone.rotation.x = spec.rx + Math.cos(elapsed * 0.52 + spec.ph) * 0.12;
        cone.material.opacity = 0.066 + beatPulse * 0.032;
      });

      const spArr = sparkGeo.attributes.position.array;
      for (let i = 0; i < sparkCount; i++) {
        const sp = sparkData[i];
        sp.life -= dt;
        sp.vy -= 5.2 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.z += sp.vz * dt;
        if (sp.life <= 0 || sp.y < 0.2) resetSpark(i);
        spArr[i * 3] = sp.x;
        spArr[i * 3 + 1] = sp.y;
        spArr[i * 3 + 2] = sp.z;
      }
      sparkGeo.attributes.position.needsUpdate = true;

      fwTimer -= dt;
      if (fwTimer <= 0) {
        spawnFirework((Math.random() - 0.5) * 20, 12.5 + Math.random() * 5.0, -12 - Math.random() * 8);
        fwTimer = 3.2 + Math.random() * 2.5;
      }
      const fPos = fwGeo.attributes.position.array;
      const fCol = fwGeo.attributes.color.array;
      for (let i = 0; i < fwPoolSize; i++) {
        const p = fwParticles[i];
        if (!p.active) { fPos[i * 3 + 1] = -150; continue; }
        p.life -= dt;
        if (p.life <= 0) { p.active = false; fPos[i * 3 + 1] = -150; continue; }
        p.vx *= 0.985;
        p.vz *= 0.985;
        p.vy = p.vy * 0.985 - 2.9 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const fade = Math.max(0, p.life / p.maxLife);
        fPos[i * 3] = p.x; fPos[i * 3 + 1] = p.y; fPos[i * 3 + 2] = p.z;
        fCol[i * 3] = p.r * fade; fCol[i * 3 + 1] = p.g * fade; fCol[i * 3 + 2] = p.b * fade;
      }
      fwGeo.attributes.position.needsUpdate = true;
      fwGeo.attributes.color.needsUpdate = true;

      // Subtle sector ambient boost synced 100% with activeViewRef
      const activeId = activeViewRef.current;
      const hoverId = hoveredSectorRef.current;
      Object.entries(sectorAccentMats).forEach(([id, matsList]) => {
        const targetInt =
          activeId === 'overview'
            ? id === hoverId
              ? 1.95
              : 1.35
            : id === activeId
              ? 2.4
              : id === hoverId
                ? 1.85
                : 1.05;
        matsList.forEach((m) => {
          m.emissiveIntensity += (targetInt - m.emissiveIntensity) * 0.12;
        });
      });

      // Smooth damped free-look orbit around active preset
      const d = dragOffsetRef.current;
      const damp = 1 - Math.exp(-6.8 * dt);
      d.curYaw += (d.targetYaw - d.curYaw) * damp;
      d.curPitch += (d.targetPitch - d.curPitch) * damp;

      const preset = CAMERA_PRESETS[activeViewRef.current] || CAMERA_PRESETS.overview;
      presetPosVec.set(...preset.pos);
      presetTargetVec.set(...preset.target);
      relVec.copy(presetPosVec).sub(presetTargetVec);
      const radius = relVec.length();
      const baseTheta = Math.atan2(relVec.x, relVec.z);
      const basePhi = Math.acos(THREE.MathUtils.clamp(relVec.y / radius, -0.95, 0.95));

      const theta = baseTheta + d.curYaw;
      const phi = THREE.MathUtils.clamp(basePhi + d.curPitch, 0.34, Math.PI / 2 - 0.05);

      desiredCamPos.set(
        presetTargetVec.x + radius * Math.sin(phi) * Math.sin(theta),
        presetTargetVec.y + radius * Math.cos(phi),
        presetTargetVec.z + radius * Math.sin(phi) * Math.cos(theta)
      );

      const flightAlpha = 1 - Math.exp(-4.6 * dt);
      camera.position.lerp(desiredCamPos, flightAlpha);
      currentLookAt.lerp(presetTargetVec, flightAlpha);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isDocVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };
    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVis = () => {
      isDocVisible = !document.hidden;
      if (isDocVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVis);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [flyToPreset]);

  const isOverview = activeCamView === 'overview';
  const sector = isOverview
    ? null
    : VIP_SECTORS.find((s) => s.id === activeCamView) || VIP_SECTORS[0];
  const currentOption = sector
    ? sector.options.find((o) => o.id === optionId) || sector.options[0] || null
    : null;
  const activeTabIdx = Math.max(
    0,
    CAMERA_TABS.findIndex((t) => t.id === activeCamView)
  );
  const activeOptIdx = sector
    ? sector.options.findIndex((o) => o.id === currentOption?.id)
    : 0;

  const whatsappText =
    sector && currentOption
      ? encodeURIComponent(
        `Hola! Quiero consultar tarifa vigente y reservar en OUTRO 31.12 — ${sector.name} (${currentOption.label} · ${currentOption.capacity}).`
      )
      : '';
  const whatsappUrl = `https://wa.me/${EVENT_DATA.whatsappProduccion}?text=${whatsappText}`;

  return (
    <section
      id="escenario-3d"
      ref={revealRef}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} border-t border-white/10 bg-transparent`}
    >
      <div id="sectores-vip" className="sr-only" aria-hidden="true" />

      <div className="mx-auto w-full max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
        {/* Editorial Section Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[580px]">
            <p className="text-[12px] font-medium tracking-[0.12em] text-gold-light/90">
              Mesas privadas · La Cañada
            </p>
            <h2 className="mt-3 font-display text-[32px] font-bold leading-[1.04] tracking-tight text-ink-primary sm:text-[46px]">
              El Anillo y sus sectores VIP
            </h2>
          </div>

          <p className="max-w-[380px] text-[15px] leading-relaxed text-ink-secondary">
            Arrastrá la vista para recorrer el predio nocturno o tocá directamente una
            terraza para ver qué incluye cada opción.
          </p>
        </div>

        {/* Minimalist Sliding-Underline Sector Tabs (Zero boxes, zero dots) */}
        <div
          className="relative mt-10 grid max-w-[520px] grid-cols-4 border-b border-white/15"
          role="tablist"
          aria-label="Vistas y sectores VIP"
        >
          {CAMERA_TABS.map((tab) => {
            const active = activeCamView === tab.id;
            const isSoldOutTab = tab.id === 'outro';
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => flyToPreset(tab.id)}
                className={`pb-3 text-left text-[13px] font-medium transition-colors duration-200 active:scale-[0.985] sm:text-[14px] ${active
                    ? 'text-gold-light'
                    : isSoldOutTab
                      ? 'text-ink-secondary/55 hover:text-ink-secondary'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
              >
                <span className={isSoldOutTab ? 'line-through decoration-white/30' : ''}>
                  {tab.label}
                </span>
              </button>
            );
          })}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-1/4 bg-gold-light transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(${activeTabIdx * 100}%)` }}
          />
        </div>

        {/* Frameless 3D Viewport + Clean Editorial Detail Column */}
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-start lg:gap-12">
          <div
            ref={containerRef}
            className="relative h-[380px] w-full overflow-hidden border-y border-white/10 bg-[#050608] sm:h-[470px] sm:border lg:h-[540px]"
          >
            <canvas
              ref={canvasRef}
              className="block h-full w-full cursor-grab outline-none active:cursor-grabbing"
              style={{ touchAction: 'pan-y' }}
              aria-label="Escenario 3D nocturno de OUTRO en La Cañada"
            />
          </div>

          {/* Editorial Sector Details (100% synced with activeCamView, 220ms ease-out swap) */}
          <div
            key={`${activeCamView}-${currentOption?.id || 'base'}`}
            className="animate-detail-swap flex flex-col"
          >
            {isOverview ? (
              <>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <h3 className="font-display text-[26px] font-bold tracking-tight text-ink-primary sm:text-[30px]">
                      Campo General
                    </h3>
                    <p className="mt-1.5 text-[14px] text-ink-secondary">
                      Entradas generales · {EVENT_DATA.hours} · {EVENT_DATA.venue}
                    </p>
                  </div>

                  <span className="shrink-0 text-[13px] font-medium text-gold-light">
                    Disponible
                  </span>
                </div>

                <p className="mt-5 text-[15px] leading-relaxed text-ink-secondary">
                  Acceso al predio principal frente a El Anillo y las pantallas gigantes.
                  Venta oficial online por CentralTicket.
                </p>

                <ul className="mt-6 border-t border-white/10">
                  {TICKETS.map((t) => {
                    const isSoldOut = t.status === 'soldout';
                    const isPack = t.status === 'featured';
                    return (
                      <li
                        key={t.id}
                        className={`flex items-baseline justify-between gap-4 border-b border-white/10 py-3.5 ${isSoldOut ? 'opacity-45' : ''
                          }`}
                      >
                        <div>
                          <span
                            className={`text-[15px] font-medium text-ink-primary ${isSoldOut ? 'line-through decoration-white/40' : ''
                              }`}
                          >
                            {t.name}
                          </span>
                          <p className="mt-0.5 text-[12px] text-ink-secondary">
                            {isPack ? '3 al precio de 2' : isSoldOut ? 'Agotada' : t.subtitle}
                          </p>
                        </div>

                        <span className="tabular-nums shrink-0 text-[16px] font-semibold text-ink-primary">
                          {isSoldOut ? 'Agotada' : t.price}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-6">
                  <a
                    href={EVENT_DATA.ticketsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-editorial-gold inline-flex min-h-[48px] items-center justify-center rounded-md px-6 text-[14px] font-semibold tracking-tight"
                  >
                    Comprar entradas
                  </a>

                  <button
                    type="button"
                    onClick={() => flyToPreset('sernova')}
                    className="editorial-link text-[14px] font-medium text-ink-secondary hover:text-gold-light"
                  >
                    Explorar mesas VIP →
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <h3 className="font-display text-[26px] font-bold tracking-tight text-ink-primary sm:text-[30px]">
                      {sector.name}
                    </h3>
                    <p className="mt-1.5 text-[14px] text-ink-secondary">{sector.location}</p>
                  </div>

                  <span
                    className={`shrink-0 text-[13px] font-medium ${sector.status === 'soldout'
                        ? 'italic text-ink-secondary/60 line-through'
                        : 'text-gold-light'
                      }`}
                  >
                    {sector.status === 'soldout' ? 'Agotado' : 'Disponible'}
                  </span>
                </div>

                {sector.status === 'soldout' ? (
                  <div className="pt-6">
                    <p className="text-[17px] font-medium leading-relaxed text-ink-primary">
                      Agotado — Solo existían dos y se vendieron en menos de 24 hs.
                    </p>
                    <p className="mt-3 text-[14px] leading-relaxed text-ink-secondary">
                      Los dos boxes privados pegados a la cabina ya fueron reservados.
                      Podés consultar disponibilidad en Sector Absolut o Sector Sernova.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-7">
                      <button
                        type="button"
                        onClick={() => flyToPreset('absolut')}
                        className="editorial-link text-[14px] font-medium text-gold-light"
                      >
                        Ver Sector Absolut →
                      </button>
                      <button
                        type="button"
                        onClick={() => flyToPreset('sernova')}
                        className="editorial-link text-[14px] font-medium text-ink-primary"
                      >
                        Ver Sector Sernova →
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-5 text-[15px] leading-relaxed text-ink-secondary">
                      {sector.summary}
                    </p>

                    {/* Sliding-underline Option A / Option B tabs */}
                    <div className="relative mt-7 grid w-[220px] grid-cols-2 border-b border-white/15">
                      {sector.options.map((opt) => {
                        const selected = opt.id === currentOption?.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setOptionId(opt.id)}
                            className={`pb-2.5 text-left text-[14px] font-medium transition-colors duration-200 active:scale-[0.985] ${selected
                                ? 'text-gold-light'
                                : 'text-ink-secondary hover:text-ink-primary'
                              }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-1/2 bg-gold-light transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ transform: `translateX(${Math.max(0, activeOptIdx) * 100}%)` }}
                      />
                    </div>

                    {currentOption && (
                      <div className="mt-6">
                        <p className="text-[13px] text-ink-secondary">
                          Capacidad:{' '}
                          <span className="font-medium text-ink-primary">
                            {currentOption.capacity}
                          </span>
                        </p>

                        <ul className="mt-4 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                          {currentOption.perks.map((perk) => (
                            <li
                              key={perk}
                              className="border-b border-white/10 py-2.5 text-[14px] text-ink-primary/90"
                            >
                              {perk}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-6">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-editorial-gold inline-flex min-h-[48px] items-center justify-center rounded-md px-6 text-[14px] font-semibold tracking-tight"
                      >
                        Reservar mesa
                      </a>

                      <span className="text-[13px] text-ink-secondary">
                        Atención directa por WhatsApp
                      </span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* 4 Editorial Reservation Steps (Hairline strip, zero cards) */}
        <div className="mt-16 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/10 pt-8 lg:grid-cols-4">
          {RESERVATION_STEPS.map((item) => (
            <div key={item.step}>
              <span className="tabular-nums text-[12px] font-medium text-gold-light/85">
                {item.step}
              </span>
              <p className="mt-1.5 text-[15px] font-semibold text-ink-primary">
                {item.title}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-secondary">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

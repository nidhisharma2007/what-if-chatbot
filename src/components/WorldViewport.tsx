import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Maximize2, MessageCircle, Minimize2, Sparkles, Volume2 } from 'lucide-react';
import type { WorldEnvironment, WorldHotspot } from '../types/reality';

interface WorldViewportProps {
  environment: WorldEnvironment;
  hotspots: WorldHotspot[];
  isImmersed: boolean;
  onToggleImmersed: () => void;
  selectedHotspotId: string | null;
  onSelectHotspot: (hotspot: WorldHotspot | null) => void;
  characterReactions: Record<string, string>;
  activePhaseIndex: number;
}

interface CitizenObj {
  mesh: THREE.Group;
  axis: 'x' | 'z';
  lane: number;
  dir: number;
  speedFactor: number;
  phase: number;
}

interface DroneObj {
  mesh: THREE.Group;
  radius: number;
  angle: number;
  speed: number;
  height: number;
}

interface VehicleObj {
  mesh: THREE.Group;
  axis: 'x' | 'z';
  lane: number;
  dir: number;
  speed: number;
}

interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

function createWindowTexture(litRatio: number, accentHex: string, theme: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const bg =
    theme === 'blackout'
      ? '#0d111a'
      : theme === 'culinary'
      ? '#4a3525'
      : theme === 'nature'
      ? '#1d362c'
      : theme === 'cyber_ai'
      ? '#0d1f33'
      : '#101528';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cols = theme === 'culinary' ? 4 : 8;
  const rows = theme === 'culinary' ? 10 : 22;
  const padX = 5;
  const padY = 4;
  const w = (canvas.width - padX * (cols + 1)) / cols;
  const h = (canvas.height - padY * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = Math.sin(r * 19.3 + c * 7.7) * 0.5 + 0.5;
      const isLit = seed < litRatio;
      if (isLit) {
        if (theme === 'culinary') {
          ctx.fillStyle = '#fde68a';
        } else if (theme === 'cyber_ai') {
          ctx.fillStyle = seed < 0.35 ? '#38bdf8' : '#bae6fd';
        } else if (theme === 'blackout') {
          ctx.fillStyle = '#f59e0b';
        } else {
          ctx.fillStyle = seed < 0.25 ? accentHex : '#fde68a';
        }
      } else {
        ctx.fillStyle = theme === 'culinary' ? '#2c1f16' : '#070a12';
      }
      ctx.fillRect(padX + c * (w + padX), padY + r * (h + padY), w, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createHologramTexture(text: string, accentHex: string, secondaryHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, 'rgba(8, 15, 32, 0.88)');
  grad.addColorStop(1, 'rgba(15, 25, 50, 0.78)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;

  ctx.beginPath();
  ctx.roundRect(16, 16, canvas.width - 32, canvas.height - 32, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = secondaryHex;
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LIVE REALITY STATE', canvas.width / 2, 72);

  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 16;
  ctx.font = '700 46px "Space Grotesk", sans-serif';
  ctx.fillText(text.slice(0, 30), canvas.width / 2, 154);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const WorldViewport: React.FC<WorldViewportProps> = ({
  environment,
  hotspots,
  isImmersed,
  onToggleImmersed,
  selectedHotspotId,
  onSelectHotspot,
  characterReactions,
  activePhaseIndex
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const envRef = useRef<WorldEnvironment>(environment);
  const immersedRef = useRef<boolean>(isImmersed);
  const hotspotsRef = useRef<WorldHotspot[]>(hotspots);
  const onSelectHotspotRef = useRef(onSelectHotspot);

  const [nearbyHotspot, setNearbyHotspot] = useState<WorldHotspot | null>(null);
  const nearbyRef = useRef<WorldHotspot | null>(null);
  const [showControlsHint, setShowControlsHint] = useState(true);
  const [bubbleTick, setBubbleTick] = useState(0);
  const [projectedLabels, setProjectedLabels] = useState<Record<string, ProjectedLabel>>({});

  const rebuildWorldRef = useRef<(() => void) | null>(null);

  const playerRef = useRef({
    pos: new THREE.Vector3(0, 1.75, 18),
    velY: 0,
    yaw: 0,
    pitch: -0.04,
    grounded: true
  });

  const keysRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    envRef.current = environment;
    immersedRef.current = isImmersed;
    hotspotsRef.current = hotspots;
    onSelectHotspotRef.current = onSelectHotspot;
  }, [environment, isImmersed, hotspots, onSelectHotspot]);

  // Cycle ambient character speech bubbles every 5.5 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setBubbleTick((t) => t + 1);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      420
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const skyGroup = new THREE.Group();
    const worldGroup = new THREE.Group();
    const hotspotGroup = new THREE.Group();
    const entitiesGroup = new THREE.Group();
    const particleGroup = new THREE.Group();

    scene.add(skyGroup, worldGroup, hotspotGroup, entitiesGroup, particleGroup);

    const hemiLight = new THREE.HemisphereLight('#ffffff', '#1e293b', 0.95);
    const dirLight = new THREE.DirectionalLight('#ffffff', 1.4);
    const plazaLight = new THREE.PointLight('#38bdf8', 2.2, 65);
    plazaLight.position.set(0, 10, 0);
    scene.add(hemiLight, dirLight, plazaLight);

    let citizens: CitizenObj[] = [];
    let drones: DroneObj[] = [];
    let vehicles: VehicleObj[] = [];
    let hotspotMeshes: { group: THREE.Group; ring: THREE.Mesh; hotspot: WorldHotspot }[] = [];
    let holoSign: THREE.Mesh | null = null;
    let particlePoints: THREE.Points | null = null;

    const clearGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        const child = group.children[0];
        group.remove(child);
        child.traverse((obj) => {
          if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
          const mat = (obj as THREE.Mesh).material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else if (mat) mat.dispose();
        });
      }
    };

    const buildWorld = () => {
      const env = envRef.current;

      clearGroup(skyGroup);
      clearGroup(worldGroup);
      clearGroup(hotspotGroup);
      clearGroup(entitiesGroup);
      clearGroup(particleGroup);

      citizens = [];
      drones = [];
      vehicles = [];
      hotspotMeshes = [];
      holoSign = null;
      particlePoints = null;

      scene.fog = new THREE.FogExp2(env.fogColor, env.fogDensity);
      scene.background = new THREE.Color(env.skyBottom);

      hemiLight.color.set(env.ambientColor);
      hemiLight.groundColor.set(env.groundColor);
      hemiLight.intensity = env.timeOfDay === 'night' ? 0.65 : 1.1;

      dirLight.color.set(env.sunColor);
      const elevRad = THREE.MathUtils.degToRad(env.sunElevation);
      dirLight.position.set(45, Math.sin(elevRad) * 90 + 18, -50);
      dirLight.intensity = env.timeOfDay === 'night' ? 0.55 : 1.5;

      plazaLight.color.set(env.accentColor);
      plazaLight.intensity = env.powerGridStatus === 'blackout' ? 1.1 : 2.5;

      // Sky gradient dome
      const skyGeo = new THREE.SphereGeometry(220, 32, 20);
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color(env.skyTop) },
          bottomColor: { value: new THREE.Color(env.skyBottom) }
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 bottomColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            float t = clamp(h * 1.15 + 0.15, 0.0, 1.0);
            gl_FragColor = vec4(mix(bottomColor, topColor, pow(t, 0.85)), 1.0);
          }
        `
      });
      skyGroup.add(new THREE.Mesh(skyGeo, skyMat));

      if (env.showSunOrb !== false) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(9, 24, 24),
          new THREE.MeshBasicMaterial({ color: env.sunColor })
        );
        orb.position.set(60, Math.sin(elevRad) * 95 + 15, -135);
        skyGroup.add(orb);
      }

      if (env.theme !== 'void_cosmos') {
        const ground = new THREE.Mesh(
          new THREE.PlaneGeometry(260, 260),
          new THREE.MeshStandardMaterial({ color: env.groundColor, roughness: 0.88, metalness: 0.1 })
        );
        ground.rotation.x = -Math.PI / 2;
        worldGroup.add(ground);
      }

      const gridHelper = new THREE.GridHelper(200, 50, env.accentColor, env.gridColor);
      gridHelper.position.y = 0.03;
      (gridHelper.material as THREE.Material).transparent = true;
      (gridHelper.material as THREE.Material).opacity =
        env.theme === 'void_cosmos' ? 0.14 : env.theme === 'culinary' || env.theme === 'nature' ? 0.16 : 0.36;
      worldGroup.add(gridHelper);

      if (env.theme !== 'void_cosmos') {
        const plazaDisc = new THREE.Mesh(
          new THREE.CircleGeometry(18.5, 64),
          new THREE.MeshStandardMaterial({
            color: env.theme === 'culinary' ? '#3b2f26' : env.theme === 'nature' ? '#1c3b2c' : '#131d33',
            roughness: 0.9
          })
        );
        plazaDisc.rotation.x = -Math.PI / 2;
        plazaDisc.position.y = 0.04;
        worldGroup.add(plazaDisc);
      }

      const plazaRing = new THREE.Mesh(
        new THREE.RingGeometry(18.2, 19.0, 64),
        new THREE.MeshBasicMaterial({
          color: env.accentColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: env.theme === 'void_cosmos' ? 0.45 : 0.72
        })
      );
      plazaRing.rotation.x = -Math.PI / 2;
      plazaRing.position.y = 0.06;
      worldGroup.add(plazaRing);

      // Central Landmark based on theme!
      if (env.theme === 'culinary') {
        // Cozy Central Brick Oven / Matcha Pavilion Fountain
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(3.2, 3.6, 1.2, 16),
          new THREE.MeshStandardMaterial({ color: '#9a3412', roughness: 0.75 })
        );
        base.position.set(0, 0.6, 0);
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(2.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.6 })
        );
        dome.position.set(0, 1.2, 0);
        const hearth = new THREE.Mesh(
          new THREE.SphereGeometry(0.9, 12, 12),
          new THREE.MeshBasicMaterial({ color: '#fde047' })
        );
        hearth.position.set(0, 1.6, 1.5);
        worldGroup.add(base, dome, hearth);
      } else {
        const pedestal = new THREE.Mesh(
          new THREE.CylinderGeometry(2.2, 3.2, 1.3, 8),
          new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.35 })
        );
        pedestal.position.set(0, 0.65, 0);
        const coreCrystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.35, 0),
          new THREE.MeshStandardMaterial({
            color: env.accentColor,
            emissive: env.accentColor,
            emissiveIntensity: env.powerGridStatus === 'blackout' ? 0.35 : 1.0
          })
        );
        coreCrystal.position.set(0, 3.2, 0);
        coreCrystal.userData.spin = true;
        worldGroup.add(pedestal, coreCrystal);
      }

      // Central Floating Hologram Sign
      const holoTex = createHologramTexture(env.hologramText, env.accentColor, env.secondaryColor);
      const holoMat = new THREE.MeshBasicMaterial({
        map: holoTex,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      holoSign = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.3), holoMat);
      holoSign.position.set(0, 7.2, 0);
      worldGroup.add(holoSign);

      // Theme-specific Plaza Props: Culinary Cafes, Bistro Tables, Market Stalls, or Campfires
      if (env.theme === 'culinary' || env.theme === 'civic_market' || env.stallCount > 6) {
        const count = Math.max(4, env.stallCount);
        for (let s = 0; s < count; s++) {
          const angle = (s / count) * Math.PI * 2;
          const dist = s % 2 === 0 ? 15.5 : 22;
          const sx = Math.cos(angle) * dist;
          const sz = Math.sin(angle) * dist;
          if (Math.abs(sx) < 4 && Math.abs(sz) < 4) continue;

          const stall = new THREE.Group();
          const counter = new THREE.Mesh(
            new THREE.BoxGeometry(3.0, 1.1, 1.6),
            new THREE.MeshStandardMaterial({
              color: s % 2 === 0 ? '#7c2d12' : '#14532d',
              roughness: 0.8
            })
          );
          counter.position.y = 0.55;

          const awningColor = s % 3 === 0 ? env.secondaryColor : s % 3 === 1 ? env.accentColor : '#facc15';
          const awning = new THREE.Mesh(
            new THREE.BoxGeometry(3.4, 0.28, 2.2),
            new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.6 })
          );
          awning.position.y = 2.6;

          // Posts
          const postMat = new THREE.MeshStandardMaterial({ color: '#d6d3d1' });
          [-1.4, 1.4].forEach((px) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 6), postMat);
            post.position.set(px, 1.25, 0.7);
            stall.add(post);
          });

          stall.add(counter, awning);
          stall.position.set(sx, 0, sz);
          stall.lookAt(0, 0, 0);
          worldGroup.add(stall);
        }

        // Outdoor Cafe Tables with Umbrellas inside the Culinary plaza
        if (env.theme === 'culinary') {
          const tableCoords: [number, number][] = [
            [-7, 5], [7, 5], [-7, -3], [7, -3], [0, 8], [-5, 11], [5, 11]
          ];
          tableCoords.forEach(([tx, tz], idx) => {
            const tg = new THREE.Group();
            const pole = new THREE.Mesh(
              new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8),
              new THREE.MeshStandardMaterial({ color: '#e7e5e4' })
            );
            pole.position.y = 1.2;
            const tabletop = new THREE.Mesh(
              new THREE.CylinderGeometry(1.15, 1.15, 0.12, 16),
              new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.6 })
            );
            tabletop.position.y = 0.9;
            const umbrella = new THREE.Mesh(
              new THREE.ConeGeometry(1.7, 0.7, 12),
              new THREE.MeshStandardMaterial({
                color: idx % 2 === 0 ? '#22c55e' : '#f97316',
                roughness: 0.7
              })
            );
            umbrella.position.y = 2.45;
            // Mini pizza plate & green matcha cup on table
            const plate = new THREE.Mesh(
              new THREE.CylinderGeometry(0.32, 0.32, 0.05, 12),
              new THREE.MeshStandardMaterial({ color: '#f59e0b' })
            );
            plate.position.set(-0.25, 0.98, 0.1);
            const cup = new THREE.Mesh(
              new THREE.CylinderGeometry(0.14, 0.11, 0.22, 10),
              new THREE.MeshStandardMaterial({ color: '#16a34a' })
            );
            cup.position.set(0.32, 1.05, -0.1);

            tg.add(pole, tabletop, umbrella, plate, cup);
            tg.position.set(tx, 0, tz);
            worldGroup.add(tg);
          });
        }
      }

      // Blackout Street Braziers / Warm Lanterns
      if (env.theme === 'blackout') {
        const fireCoords: [number, number][] = [[-8, 6], [8, 6], [-8, -6], [8, -6]];
        fireCoords.forEach(([fx, fz]) => {
          const bowl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.7, 0.4, 0.7, 10),
            new THREE.MeshStandardMaterial({ color: '#334155' })
          );
          bowl.position.set(fx, 0.35, fz);
          const flame = new THREE.Mesh(
            new THREE.ConeGeometry(0.45, 0.9, 8),
            new THREE.MeshBasicMaterial({ color: '#f97316' })
          );
          flame.position.set(fx, 0.95, fz);
          worldGroup.add(bowl, flame);
        });
      }

      // Surrounding Buildings adapted by Theme
      if (env.theme !== 'void_cosmos' && env.buildingDensity > 0 && (env.theme !== 'nature' || env.buildingDensity > 0.5)) {
        const winTex = createWindowTexture(env.windowLitRatio, env.accentColor, env.theme);
        const buildingMat = new THREE.MeshStandardMaterial({
          map: winTex,
          emissiveMap: winTex,
          emissive: new THREE.Color('#ffffff'),
          emissiveIntensity: env.powerGridStatus === 'blackout' ? 0.2 : env.theme === 'culinary' ? 0.42 : 0.78,
          roughness: env.theme === 'cyber_ai' ? 0.18 : 0.65,
          metalness: env.theme === 'cyber_ai' ? 0.7 : 0.2
        });

        const cityCoords: [number, number][] = [];
        for (let gx = -68; gx <= 68; gx += 18) {
          for (let gz = -68; gz <= 68; gz += 18) {
            if (Math.abs(gx) < 25 && Math.abs(gz) < 25) continue;
            if (Math.abs(gx) < 8 || Math.abs(gz) < 8) continue;
            cityCoords.push([gx, gz]);
          }
        }

        cityCoords.forEach(([bx, bz], idx) => {
          const prob = ((idx * 37) % 100) / 100;
          if (prob > env.buildingDensity) return;

          const w = 6.5 + ((idx * 13) % 5);
          const d = 6.5 + ((idx * 29) % 5);
          const baseH = env.theme === 'culinary' ? 7 + ((idx * 17) % 9) : 12 + ((idx * 43) % 26);
          const h = baseH * env.buildingHeightScale;

          const bGeo =
            env.theme === 'cosmic_physics'
              ? new THREE.CylinderGeometry(w * 0.35, w * 0.58, h, 8)
              : new THREE.BoxGeometry(w, h, d);

          const building = new THREE.Mesh(bGeo, buildingMat);
          building.position.set(bx, h / 2, bz);
          worldGroup.add(building);

          if (env.theme === 'culinary') {
            // Sloped terracotta cafe roof
            const roof = new THREE.Mesh(
              new THREE.ConeGeometry(w * 0.78, 2.4, 4),
              new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? '#b45309' : '#15803d', roughness: 0.8 })
            );
            roof.rotation.y = Math.PI / 4;
            roof.position.set(bx, h + 1.2, bz);
            worldGroup.add(roof);
          }
        });
      }

      // Trees & greenery
      const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.9 });
      const leafMat = new THREE.MeshStandardMaterial({
        color: env.theme === 'nature' || env.theme === 'culinary' ? '#22c55e' : '#15803d',
        roughness: 0.8
      });
      for (let t = 0; t < env.treeCount; t++) {
        const angle = (t / Math.max(1, env.treeCount)) * Math.PI * 2 + (t % 3) * 0.25;
        const dist = 20 + ((t * 17) % 34);
        const tx = Math.cos(angle) * dist;
        const tz = Math.sin(angle) * dist;
        if (Math.abs(tx) < 6 || Math.abs(tz) < 6) continue;

        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 2.2, 6), trunkMat);
        trunk.position.y = 1.1;
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 0), leafMat);
        crown.position.y = 3.2;
        tree.add(trunk, crown);
        tree.position.set(tx, 0, tz);
        worldGroup.add(tree);
      }

      // Overhead Data Beams
      if (env.dataBeams) {
        for (let b = 0; b < 8; b++) {
          const beam = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 130, 6),
            new THREE.MeshBasicMaterial({
              color: b % 2 === 0 ? env.accentColor : env.secondaryColor,
              transparent: true,
              opacity: 0.42
            })
          );
          beam.rotation.z = Math.PI / 2;
          beam.rotation.y = (b / 8) * Math.PI;
          beam.position.set(0, 26 + (b % 3) * 7, (b - 4) * 8);
          worldGroup.add(beam);
        }
      }

      // Interactive Characters (Hotspots)
      hotspotsRef.current.forEach((hs) => {
        const group = new THREE.Group();
        group.position.set(hs.position[0], 0, hs.position[2]);

        const pad = new THREE.Mesh(
          new THREE.CylinderGeometry(1.7, 1.9, 0.16, 24),
          new THREE.MeshBasicMaterial({ color: hs.color, transparent: true, opacity: 0.58 })
        );
        pad.position.y = 0.08;
        group.add(pad);

        const body = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.45, 1.15, 6, 12),
          new THREE.MeshStandardMaterial({
            color: hs.color,
            emissive: hs.color,
            emissiveIntensity: 0.4
          })
        );
        body.position.y = 1.35;
        body.userData = { hotspotId: hs.id };
        group.add(body);

        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.35, 12, 12),
          new THREE.MeshStandardMaterial({ color: '#f8fafc', emissive: hs.color, emissiveIntensity: 0.2 })
        );
        head.position.y = 2.45;
        head.userData = { hotspotId: hs.id };
        group.add(head);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.25, 0.06, 8, 32),
          new THREE.MeshBasicMaterial({ color: hs.color })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 3.0;
        group.add(ring);

        hotspotGroup.add(group);
        hotspotMeshes.push({ group, ring, hotspot: hs });
      });

      // Walking Citizens
      const personMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 });
      const accentClothMat = new THREE.MeshStandardMaterial({
        color: env.accentColor,
        emissive: env.accentColor,
        emissiveIntensity: 0.22
      });
      for (let i = 0; i < env.crowdCount; i++) {
        const g = new THREE.Group();
        const torso = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.28, 1.15, 6),
          i % 3 === 0 ? accentClothMat : personMat
        );
        torso.position.y = 0.7;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), personMat);
        head.position.y = 1.5;
        g.add(torso, head);

        const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
        const lane = (i % 5) * 2.2 - 4.4;
        const posAlong = ((i * 19) % 90) - 45;
        g.position.set(axis === 'x' ? posAlong : lane, 0, axis === 'z' ? posAlong : lane);
        entitiesGroup.add(g);

        citizens.push({
          mesh: g,
          axis,
          lane,
          dir: i % 3 === 0 ? -1 : 1,
          speedFactor: 0.8 + ((i * 11) % 10) * 0.06,
          phase: i * 0.7
        });
      }

      // Drones
      const droneMat = new THREE.MeshStandardMaterial({
        color: env.secondaryColor,
        emissive: env.secondaryColor,
        emissiveIntensity: 0.8
      });
      for (let d = 0; d < env.droneCount; d++) {
        const dg = new THREE.Group();
        dg.add(
          new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), droneMat),
          new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.3), new THREE.MeshBasicMaterial({ color: '#e2e8f0' }))
        );
        entitiesGroup.add(dg);
        drones.push({
          mesh: dg,
          radius: 10 + (d % 6) * 6,
          angle: (d / Math.max(1, env.droneCount)) * Math.PI * 2,
          speed: 0.25 + (d % 4) * 0.12,
          height: 8 + (d % 5) * 3.5
        });
      }

      // Vehicles
      for (let v = 0; v < env.vehicleCount; v++) {
        const vg = new THREE.Group();
        const chassis = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 0.7, 3.6),
          new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.3 })
        );
        chassis.position.y = 0.55;
        vg.add(chassis);

        const axis: 'x' | 'z' = v % 2 === 0 ? 'x' : 'z';
        const dir = v % 4 < 2 ? 1 : -1;
        const lane = dir * 3.4;
        const posAlong = ((v * 23) % 120) - 60;
        vg.position.set(axis === 'x' ? posAlong : lane, 0, axis === 'z' ? posAlong : lane);
        if (axis === 'x') vg.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        else vg.rotation.y = dir > 0 ? 0 : Math.PI;

        entitiesGroup.add(vg);
        vehicles.push({ mesh: vg, axis, lane, dir, speed: 9 + (v % 4) * 2.5 });
      }

      // Particles
      if (env.particleType !== 'none') {
        const count = 420;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 110;
          positions[i * 3 + 1] = Math.random() * 42 + 0.5;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 110;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const pColor =
          env.particleType === 'embers'
            ? '#fb7185'
            : env.particleType === 'pollen'
            ? '#a3e635'
            : env.particleType === 'steam'
            ? '#f8fafc'
            : env.particleType === 'stars'
            ? '#ffffff'
            : env.particleType === 'quantum'
            ? '#818cf8'
            : env.accentColor;

        particlePoints = new THREE.Points(
          pGeo,
          new THREE.PointsMaterial({
            color: pColor,
            size: env.particleType === 'steam' ? 0.65 : env.particleType === 'quantum' ? 0.34 : 0.42,
            transparent: true,
            opacity: env.particleType === 'steam' ? 0.45 : env.particleType === 'quantum' ? 0.65 : 0.78
          })
        );
        particleGroup.add(particlePoints);
      }
    };

    rebuildWorldRef.current = buildWorld;
    buildWorld();

    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;
    let prevY = 0;
    let orbitAngle = 0.65;
    let orbitPitch = 0.36;
    let orbitRadius = 36;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      dragDistance += Math.abs(dx) + Math.abs(dy);
      prevX = e.clientX;
      prevY = e.clientY;

      if (immersedRef.current) {
        playerRef.current.yaw -= dx * 0.0045;
        playerRef.current.pitch = THREE.MathUtils.clamp(playerRef.current.pitch - dy * 0.0035, -1.1, 1.1);
      } else {
        orbitAngle -= dx * 0.006;
        orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy * 0.005, 0.12, 1.25);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      if (dragDistance < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const hits = raycaster.intersectObjects(hotspotGroup.children, true);
        if (hits.length > 0) {
          let obj: THREE.Object3D | null = hits[0].object;
          while (obj && !obj.userData?.hotspotId) obj = obj.parent;
          const hId = obj?.userData?.hotspotId;
          const found = hotspotsRef.current.find((h) => h.id === hId);
          if (found) onSelectHotspotRef.current(found);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (immersedRef.current) return;
      e.preventDefault();
      orbitRadius = THREE.MathUtils.clamp(orbitRadius + e.deltaY * 0.03, 18, 68);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      keysRef.current[key] = true;

      if (key === ' ' && immersedRef.current && playerRef.current.grounded) {
        e.preventDefault();
        const grav = envRef.current.gravityScale;
        playerRef.current.velY = 8.5 / Math.sqrt(Math.max(0.25, grav));
        playerRef.current.grounded = false;
      }

      if (key === 'e' && immersedRef.current && nearbyRef.current) {
        onSelectHotspotRef.current(nearbyRef.current);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let animId = 0;
    let frameCount = 0;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const env = envRef.current;
      frameCount++;

      worldGroup.children.forEach((child) => {
        if (child.userData.spin) {
          child.rotation.y += dt * 0.9;
          child.position.y = 3.2 + Math.sin(elapsed * 2) * 0.25;
        }
      });
      if (holoSign) {
        holoSign.lookAt(camera.position.x, holoSign.position.y, camera.position.z);
      }

      hotspotMeshes.forEach(({ ring, group }, idx) => {
        ring.rotation.z += dt * 1.4;
        ring.position.y = 3.0 + Math.sin(elapsed * 2.4 + idx) * 0.16;
        group.children[1].position.y = 1.35 + Math.sin(elapsed * 2 + idx) * 0.05;
      });

      const bounceAmp = env.gravityScale < 0.7 ? 0.35 : 0.06;
      citizens.forEach((c) => {
        const move = c.dir * c.speedFactor * env.crowdSpeed * 2.8 * dt;
        if (c.axis === 'x') {
          c.mesh.position.x += move;
          if (c.mesh.position.x > 46) c.mesh.position.x = -46;
          if (c.mesh.position.x < -46) c.mesh.position.x = 46;
        } else {
          c.mesh.position.z += move;
          if (c.mesh.position.z > 46) c.mesh.position.z = -46;
          if (c.mesh.position.z < -46) c.mesh.position.z = 46;
        }
        c.mesh.position.y = Math.abs(Math.sin(elapsed * 5 * env.crowdSpeed + c.phase)) * bounceAmp;
      });

      drones.forEach((d, idx) => {
        d.angle += d.speed * dt;
        d.mesh.position.set(
          Math.cos(d.angle) * d.radius,
          d.height + Math.sin(elapsed * 2 + idx) * 0.8,
          Math.sin(d.angle) * d.radius
        );
        d.mesh.rotation.y = -d.angle;
      });

      vehicles.forEach((v) => {
        const step = v.dir * v.speed * dt;
        if (v.axis === 'x') {
          v.mesh.position.x += step;
          if (v.mesh.position.x > 65) v.mesh.position.x = -65;
          if (v.mesh.position.x < -65) v.mesh.position.x = 65;
        } else {
          v.mesh.position.z += step;
          if (v.mesh.position.z > 65) v.mesh.position.z = -65;
          if (v.mesh.position.z < -65) v.mesh.position.z = 65;
        }
      });

      if (particlePoints) {
        const posAttr = particlePoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const dirY = env.particleType === 'snow' ? -2.2 : env.particleType === 'steam' || env.particleType === 'embers' ? 1.8 : 0.7;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] += dirY * dt * (1 / Math.max(0.4, env.gravityScale));
          if (arr[i + 1] > 45) arr[i + 1] = 1;
          if (arr[i + 1] < 0.5) arr[i + 1] = 43;
        }
        posAttr.needsUpdate = true;
      }

      if (immersedRef.current) {
        const p = playerRef.current;
        const keys = keysRef.current;
        const moveSpeed = 11.5 * dt;

        const forwardX = -Math.sin(p.yaw);
        const forwardZ = -Math.cos(p.yaw);
        const rightX = Math.cos(p.yaw);
        const rightZ = -Math.sin(p.yaw);

        if (keys['w'] || keys['arrowup']) {
          p.pos.x += forwardX * moveSpeed;
          p.pos.z += forwardZ * moveSpeed;
        }
        if (keys['s'] || keys['arrowdown']) {
          p.pos.x -= forwardX * moveSpeed;
          p.pos.z -= forwardZ * moveSpeed;
        }
        if (keys['a'] || keys['arrowleft']) {
          p.pos.x -= rightX * moveSpeed;
          p.pos.z -= rightZ * moveSpeed;
        }
        if (keys['d'] || keys['arrowright']) {
          p.pos.x += rightX * moveSpeed;
          p.pos.z += rightZ * moveSpeed;
        }

        p.pos.x = THREE.MathUtils.clamp(p.pos.x, -42, 42);
        p.pos.z = THREE.MathUtils.clamp(p.pos.z, -42, 42);

        if (!p.grounded) {
          p.velY -= 22 * env.gravityScale * dt;
          p.pos.y += p.velY * dt;
          if (p.pos.y <= 1.75) {
            p.pos.y = 1.75;
            p.velY = 0;
            p.grounded = true;
          }
        }

        camera.position.copy(p.pos);
        camera.lookAt(
          p.pos.x + Math.sin(p.yaw) * -10 * Math.cos(p.pitch),
          p.pos.y + Math.sin(p.pitch) * 10,
          p.pos.z + Math.cos(p.yaw) * -10 * Math.cos(p.pitch)
        );

        let closest: WorldHotspot | null = null;
        let closestDist = 7.5;
        for (const hs of hotspotsRef.current) {
          const dist = Math.hypot(p.pos.x - hs.position[0], p.pos.z - hs.position[2]);
          if (dist < closestDist) {
            closestDist = dist;
            closest = hs;
          }
        }
        if (closest?.id !== nearbyRef.current?.id) {
          nearbyRef.current = closest;
          setNearbyHotspot(closest);
        }
      } else {
        if (!isDragging) orbitAngle += dt * 0.08;
        const cx = Math.sin(orbitAngle) * Math.cos(orbitPitch) * orbitRadius;
        const cy = Math.sin(orbitPitch) * orbitRadius + 4;
        const cz = Math.cos(orbitAngle) * Math.cos(orbitPitch) * orbitRadius;
        camera.position.set(cx, cy, cz);
        camera.lookAt(0, 3.2, 0);

        if (nearbyRef.current) {
          nearbyRef.current = null;
          setNearbyHotspot(null);
        }
      }

      renderer.render(scene, camera);

      // Update floating 3D speech bubble screen positions every 3 frames
      if (frameCount % 3 === 0 && container) {
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        const nextMap: Record<string, ProjectedLabel> = {};
        hotspotMeshes.forEach(({ hotspot }) => {
          projVec.set(hotspot.position[0], 3.7, hotspot.position[2]);
          projVec.project(camera);
          const inFront = projVec.z < 1 && projVec.z > -1;
          const sx = (projVec.x * 0.5 + 0.5) * cw;
          const sy = (-projVec.y * 0.5 + 0.5) * ch;
          const visible = inFront && sx > 60 && sx < cw - 60 && sy > 55 && sy < ch - 65;
          nextMap[hotspot.id] = { id: hotspot.id, x: sx, y: sy, visible };
        });
        setProjectedLabels(nextMap);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      clearGroup(skyGroup);
      clearGroup(worldGroup);
      clearGroup(hotspotGroup);
      clearGroup(entitiesGroup);
      clearGroup(particleGroup);
      renderer.dispose();
      if (container.contains(domEl)) container.removeChild(domEl);
    };
  }, []);

  useEffect(() => {
    envRef.current = environment;
    hotspotsRef.current = hotspots;
    rebuildWorldRef.current?.();
  }, [environment, hotspots]);

  useEffect(() => {
    if (isImmersed) {
      playerRef.current.pos.set(0, 1.75, 19);
      playerRef.current.yaw = 0;
      playerRef.current.pitch = -0.02;
    }
  }, [isImmersed]);

  const handleToggleImmersed = () => {
    if (!isImmersed) setShowControlsHint(true);
    onToggleImmersed();
  };

  const nudgeMove = (key: string, active: boolean) => {
    keysRef.current[key] = active;
  };

  return (
    <div className="world-viewport">
      <div ref={mountRef} className="world-canvas-mount" />

      {/* Live Floating Character Speech Bubbles in 3D Space */}
      <div className="floating-bubbles-layer">
        {hotspots.map((hs, idx) => {
          const proj = projectedLabels[hs.id];
          if (!proj?.visible) return null;

          // De-overlap horizontally/vertically if another bubble projected very close
          let adjustedY = proj.y;
          for (let prev = 0; prev < idx; prev++) {
            const prevProj = projectedLabels[hotspots[prev].id];
            if (prevProj?.visible && Math.abs(prevProj.x - proj.x) < 190 && Math.abs(prevProj.y - adjustedY) < 82) {
              adjustedY = Math.max(120, adjustedY - 92);
            }
          }

          const reaction = characterReactions[hs.id];
          const phasePerspective = hs.phasePerspectives?.[activePhaseIndex];
          const pool = [
            ...(reaction ? [reaction] : []),
            ...(phasePerspective ? [phasePerspective] : []),
            ...hs.ambientLines
          ];
          const line = pool[(bubbleTick + idx) % Math.max(1, pool.length)] ?? hs.openingLine;
          const isSelected = selectedHotspotId === hs.id;

          return (
            <button
              key={hs.id}
              type="button"
              className={`npc-floating-bubble ${isSelected ? 'selected' : ''}`}
              style={{
                left: `${proj.x}px`,
                top: `${adjustedY}px`,
                borderColor: hs.color
              }}
              onClick={() => onSelectHotspot(hs)}
            >
              <div className="npc-bubble-head">
                <span className="npc-dot" style={{ backgroundColor: hs.color }} />
                <strong>{hs.title}</strong>
                <span className="npc-role-tag">{hs.role}</span>
              </div>
              <p className="npc-bubble-text">
                <MessageCircle size={11} />
                {line}
              </p>
            </button>
          );
        })}
      </div>

      {/* Clean Top HUD Overlay */}
      <div className="world-hud-top">
        <div className="world-impact-pill">
          <Sparkles size={14} style={{ color: environment.accentColor, flexShrink: 0 }} />
          <span>{environment.worldImpactBanner}</span>
        </div>

        <button
          type="button"
          className={`enter-world-btn ${isImmersed ? 'immersed' : ''}`}
          onClick={handleToggleImmersed}
        >
          {isImmersed ? (
            <>
              <Minimize2 size={15} />
              Exit World
            </>
          ) : (
            <>
              <Maximize2 size={15} />
              Enter This World
            </>
          )}
        </button>
      </div>

      {/* Proximity Prompt inside Immersed Mode */}
      {isImmersed && nearbyHotspot && selectedHotspotId !== nearbyHotspot.id && (
        <div className="proximity-prompt">
          <Volume2 size={16} />
          <span>
            Near <strong>{nearbyHotspot.title}</strong> — Press <kbd>E</kbd> or Click to Talk
          </span>
          <button type="button" onClick={() => onSelectHotspot(nearbyHotspot)}>
            Interact
          </button>
        </div>
      )}

      {/* Navigation Controls Help & Touch/Click D-pad in Immersed Mode */}
      {isImmersed && showControlsHint && (
        <div className="world-controls-hud">
          <div className="controls-text">
            <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Walk</span>
            <span><kbd>Space</kbd> Jump ({environment.gravityScale}g)</span>
            <span>Drag Mouse to Look • Click Characters</span>
          </div>
          <div className="dpad-mini">
            <button
              type="button"
              onPointerDown={() => nudgeMove('w', true)}
              onPointerUp={() => nudgeMove('w', false)}
              onPointerLeave={() => nudgeMove('w', false)}
            >
              ↑
            </button>
            <div className="dpad-row">
              <button
                type="button"
                onPointerDown={() => nudgeMove('a', true)}
                onPointerUp={() => nudgeMove('a', false)}
                onPointerLeave={() => nudgeMove('a', false)}
              >
                ←
              </button>
              <button
                type="button"
                onPointerDown={() => nudgeMove('s', true)}
                onPointerUp={() => nudgeMove('s', false)}
                onPointerLeave={() => nudgeMove('s', false)}
              >
                ↓
              </button>
              <button
                type="button"
                onPointerDown={() => nudgeMove('d', true)}
                onPointerUp={() => nudgeMove('d', false)}
                onPointerLeave={() => nudgeMove('d', false)}
              >
                →
              </button>
            </div>
          </div>
          <button
            type="button"
            className="hide-hint-btn"
            onClick={() => setShowControlsHint(false)}
            title="Hide controls"
          >
            ×
          </button>
        </div>
      )}

      {!isImmersed && (
        <div className="world-overview-hint">
          Drag to orbit • Click any character speech bubble to interact • Click <strong>Enter This World</strong> to walk inside
        </div>
      )}
    </div>
  );
};

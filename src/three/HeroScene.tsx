import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { clamp, createDragState, lerp, seededRandom, type DragState } from './shared';

const U_SEG = 132;
const V_SEG = 16;

interface RibbonConfig {
  color: string;
  sheenColor: string;
  length: number;
  width: number;
  position: [number, number, number];
  rotation: [number, number, number];
  phase: number;
  ampY: number;
  freq: number;
  baseZ: number;
  twistBase: number;
  metalness: number;
  roughness: number;
  speed: number;
}

const RIBBONS: RibbonConfig[] = [
  {
    color: '#e8dcc6',
    sheenColor: '#fff3da',
    length: 7.6,
    width: 1.05,
    position: [0.15, 0.2, 0.45],
    rotation: [0.12, 0.08, 0.16],
    phase: 0.2,
    ampY: 0.52,
    freq: 1.65,
    baseZ: 0.35,
    twistBase: 0.5,
    metalness: 0.38,
    roughness: 0.28,
    speed: 1,
  },
  {
    color: '#742334',
    sheenColor: '#e79aa5',
    length: 6.6,
    width: 1.0,
    position: [0.55, -0.55, -0.5],
    rotation: [-0.16, 0.14, -0.34],
    phase: 2.3,
    ampY: 0.46,
    freq: 1.5,
    baseZ: -0.4,
    twistBase: -0.42,
    metalness: 0.3,
    roughness: 0.34,
    speed: 0.85,
  },
  {
    color: '#c9a260',
    sheenColor: '#ffe2a8',
    length: 5.8,
    width: 0.7,
    position: [0.7, 0.55, 0.95],
    rotation: [0.22, -0.1, 0.42],
    phase: 4.4,
    ampY: 0.38,
    freq: 1.9,
    baseZ: 0.85,
    twistBase: 0.75,
    metalness: 0.68,
    roughness: 0.22,
    speed: 1.12,
  },
  {
    color: '#1b4d40',
    sheenColor: '#8fc9b5',
    length: 5.4,
    width: 0.72,
    position: [-0.35, 0.05, -1.15],
    rotation: [0.02, 0.18, -0.12],
    phase: 5.3,
    ampY: 0.36,
    freq: 1.8,
    baseZ: -1.0,
    twistBase: 0.2,
    metalness: 0.26,
    roughness: 0.4,
    speed: 0.78,
  },
];

function buildRibbonGeometry() {
  const vertices = (U_SEG + 1) * (V_SEG + 1);
  const positions = new Float32Array(vertices * 3);
  const uvs = new Float32Array(vertices * 2);
  const indices: number[] = [];

  let uvIndex = 0;
  for (let i = 0; i <= U_SEG; i += 1) {
    for (let j = 0; j <= V_SEG; j += 1) {
      uvs[uvIndex] = i / U_SEG;
      uvs[uvIndex + 1] = j / V_SEG;
      uvIndex += 2;
    }
  }
  for (let i = 0; i < U_SEG; i += 1) {
    for (let j = 0; j < V_SEG; j += 1) {
      const a = i * (V_SEG + 1) + j;
      const b = a + V_SEG + 1;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

function updateRibbonGeometry(geometry: THREE.BufferGeometry, cfg: RibbonConfig, time: number) {
  const attribute = geometry.getAttribute('position') as THREE.BufferAttribute;
  const array = attribute.array as Float32Array;
  const t = time * cfg.speed;
  let k = 0;

  for (let i = 0; i <= U_SEG; i += 1) {
    const u = i / U_SEG;
    const envelope = Math.pow(Math.sin(Math.PI * u), 0.42);
    const halfWidth = cfg.width * (0.12 + 0.88 * envelope);
    const cx = (u - 0.5) * cfg.length;
    const cy =
      cfg.ampY * Math.sin(u * Math.PI * cfg.freq * 2 + t * 0.55 + cfg.phase) +
      0.22 * Math.sin(u * Math.PI * 3.3 - t * 0.36 + cfg.phase * 1.7);
    const cz =
      cfg.baseZ +
      0.55 * Math.cos(u * Math.PI * cfg.freq * 1.45 + t * 0.44 + cfg.phase * 0.8) +
      0.16 * Math.sin(u * Math.PI * 5 + t * 0.3);
    const twist =
      0.82 * Math.sin(u * Math.PI * 1.85 + t * 0.3 + cfg.phase) +
      0.3 * Math.sin(u * Math.PI * 3.6 - t * 0.22 + cfg.phase * 0.6);
    const angle = cfg.twistBase + twist;
    const acrossY = Math.cos(angle);
    const acrossZ = Math.sin(angle);
    const slack = 0.25 + 0.75 * envelope;

    for (let j = 0; j <= V_SEG; j += 1) {
      const v = (j / V_SEG) * 2 - 1;
      const edgeCurl =
        0.15 * Math.sin(v * Math.PI * 0.5 + u * 4.2 + t * 0.6 + cfg.phase) * slack;
      const pleat = 0.075 * Math.sin(v * Math.PI * 3 + u * 7 + t * 0.45 + cfg.phase) * slack;
      const x =
        cx +
        0.22 * v * halfWidth * Math.sin(u * Math.PI * 2.1 + t * 0.34 + cfg.phase) +
        0.07 * Math.sin(v * Math.PI + u * 9 + t * 0.25);
      const y = cy + v * halfWidth * acrossY + edgeCurl * 0.45;
      const z =
        cz +
        v * halfWidth * acrossZ +
        edgeCurl +
        pleat +
        0.12 * (1 - v * v) * Math.sin(u * Math.PI * 3 + t * 0.4 + cfg.phase);

      array[k] = x;
      array[k + 1] = y;
      array[k + 2] = z;
      k += 3;
    }
  }

  attribute.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

function SilkRibbons({ reduced }: { reduced: boolean }) {
  const ribbonRefs = useRef<Array<THREE.Mesh | null>>([]);
  const temporal = useRef(0.6);
  const geometries = useMemo(
    () => RIBBONS.map(() => buildRibbonGeometry()),
    [],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!reduced) temporal.current += delta;
    const t = temporal.current;
    geometries.forEach((geometry, index) => {
      const cfg = RIBBONS[index];
      if (cfg) updateRibbonGeometry(geometry, cfg, t);
    });
  });

  return (
    <>
      {RIBBONS.map((cfg, index) => (
        <mesh
          key={index}
          ref={(node) => {
            ribbonRefs.current[index] = node;
          }}
          geometry={geometries[index]}
          position={cfg.position}
          rotation={cfg.rotation}
          frustumCulled={false}
        >
          <meshPhysicalMaterial
            color={cfg.color}
            metalness={cfg.metalness}
            roughness={cfg.roughness}
            sheen={1}
            sheenColor={cfg.sheenColor}
            sheenRoughness={0.32}
            clearcoat={0.55}
            clearcoatRoughness={0.26}
            iridescence={0.28}
            iridescenceIOR={1.35}
            envMapIntensity={1.35}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  );
}

function GoldRings() {
  const groupA = useRef<THREE.Group>(null);
  const groupB = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupA.current) groupA.current.rotation.z += delta * 0.055;
    if (groupB.current) groupB.current.rotation.x -= delta * 0.04;
  });

  return (
    <>
      <group ref={groupA} position={[1.05, 0.05, -0.35]} rotation={[0.98, 0.18, -0.28]}>
        <mesh>
          <torusGeometry args={[2.42, 0.02, 18, 240]} />
          <meshStandardMaterial color="#c7a56a" metalness={1} roughness={0.22} envMapIntensity={1.8} />
        </mesh>
        <mesh rotation={[0.22, 0.1, 0.06]}>
          <torusGeometry args={[2.78, 0.008, 12, 240]} />
          <meshStandardMaterial color="#e2c690" metalness={1} roughness={0.3} envMapIntensity={1.6} />
        </mesh>
      </group>
      <group ref={groupB} position={[0.85, 0.1, 0.15]} rotation={[0.35, 1.05, 0.5]}>
        <mesh>
          <torusGeometry args={[1.92, 0.011, 12, 220]} />
          <meshStandardMaterial color="#dcb97b" metalness={1} roughness={0.26} envMapIntensity={1.5} />
        </mesh>
      </group>
    </>
  );
}

function GoldDust() {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.PointsMaterial>(null);

  const { positions, count } = useMemo(() => {
    const rng = seededRandom(707);
    const total = 170;
    const array = new Float32Array(total * 3);
    for (let i = 0; i < total; i += 1) {
      const radius = 1.2 + rng() * 4.4;
      const theta = rng() * Math.PI * 2;
      const y = (rng() - 0.5) * 4.6;
      array[i * 3] = 1.0 + Math.cos(theta) * radius;
      array[i * 3 + 1] = y;
      array[i * 3 + 2] = Math.sin(theta) * radius * 0.7 - 0.4;
    }
    return { positions: array, count: total };
  }, []);

  useFrame((state, delta) => {
    if (points.current) {
      points.current.rotation.y += delta * 0.028;
      points.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.08;
    }
    if (material.current) {
      material.current.opacity = 0.55 + Math.sin(state.clock.elapsedTime * 0.8) * 0.14;
    }
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        color="#e2c690"
        size={0.034}
        sizeAttenuation
        transparent
        opacity={0.65}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

function GlassOrb({
  position,
  radius,
}: {
  position: [number, number, number];
  radius: number;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!mesh.current) return;
    mesh.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + position[0]) * 0.08;
  });
  return (
    <mesh ref={mesh} position={position}>
      <sphereGeometry args={[radius, 40, 40]} />
      <meshPhysicalMaterial
        color="#f6e8cf"
        roughness={0.04}
        metalness={0}
        transmission={0.96}
        thickness={radius * 2.4}
        ior={1.46}
        clearcoat={1}
        clearcoatRoughness={0.04}
        envMapIntensity={2.2}
        attenuationColor="#e9c88f"
        attenuationDistance={2.2}
      />
    </mesh>
  );
}

function SceneContent({ drag, reduced }: { drag: DragState; reduced: boolean }) {
  const world = useRef<THREE.Group>(null);
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!drag.active) {
      drag.rotY = clamp(drag.rotY + drag.velX, -0.85, 0.85);
      drag.rotX = clamp(drag.rotX + drag.velY, -0.34, 0.34);
      drag.velX *= 0.93;
      drag.velY *= 0.93;
    } else {
      drag.rotY = clamp(drag.rotY, -0.85, 0.85);
      drag.rotX = clamp(drag.rotX, -0.34, 0.34);
    }

    const node = world.current;
    if (!node) return;
    const isPhone = aspect < 0.72;
    const isTablet = aspect < 1.15;
    const targetScale = isPhone ? 0.58 : isTablet ? 0.78 : 1.04;
    const targetX = isPhone ? 0.1 : isTablet ? 0.45 : 1.08;
    const targetY = isPhone ? 1.02 : isTablet ? 0.55 : 0.02;

    node.scale.setScalar(lerp(node.scale.x || 1, targetScale, 0.08));
    node.position.x = lerp(node.position.x, targetX, 0.08);
    node.position.y = lerp(node.position.y, targetY, 0.08);

    const time = reduced ? 0 : state.clock.elapsedTime;
    const sway = reduced ? 0 : Math.sin(time * 0.16) * 0.06;
    node.rotation.y = lerp(node.rotation.y, drag.rotY + state.pointer.x * 0.14 + sway, 0.08);
    node.rotation.x = lerp(node.rotation.x, drag.rotX - state.pointer.y * 0.08, 0.08);
    node.rotation.z = Math.sin(time * 0.11) * 0.025;
    void delta;
  });

  return (
    <>
      <ambientLight intensity={0.32} color="#ffe8cf" />
      <directionalLight position={[4.5, 5, 4]} intensity={2.4} color="#ffe2ba" />
      <directionalLight position={[-5, -1.5, -3]} intensity={1.4} color="#a84552" />
      <directionalLight position={[1, 4, -5]} intensity={1.2} color="#7fb8a4" />

      <group ref={world} position={[1.08, 0.02, 0]} scale={1.04}>
        <SilkRibbons reduced={reduced} />
        <GoldRings />
        <GoldDust />
        <GlassOrb position={[2.55, 1.35, 1.15]} radius={0.26} />
        <GlassOrb position={[0.1, -1.32, 1.35]} radius={0.19} />
        <GlassOrb position={[3.35, -0.55, 0.2]} radius={0.13} />
      </group>

      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#060504']} />
        <Lightformer
          form="rect"
          intensity={7}
          color="#ffe6bd"
          position={[0, 4.5, 3]}
          rotation={[0.3, 0, 0]}
          scale={[9, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={5}
          color="#f0b16a"
          position={[-6, 1, 1.5]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[3, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#d4636f"
          position={[6, 0.2, -1]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[3, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={6}
          color="#fff5e4"
          position={[3, 1.2, 6]}
          scale={[2.5, 6, 1]}
        />
        <Lightformer
          form="ring"
          intensity={4}
          color="#c7a56a"
          position={[0, -4.5, -1]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="circle"
          intensity={4.5}
          color="#9fd0bd"
          position={[-2, 2.5, -6]}
          scale={[4, 4, 1]}
        />
      </Environment>

      {!reduced && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            intensity={0.62}
            luminanceThreshold={0.72}
            luminanceSmoothing={0.28}
            radius={0.72}
          />
          <Vignette eskil={false} offset={0.24} darkness={0.68} />
        </EffectComposer>
      )}
    </>
  );
}

interface HeroSceneProps {
  dragRef: React.MutableRefObject<DragState>;
  paused: boolean;
  reduced: boolean;
}

export default function HeroScene({ dragRef, paused, reduced }: HeroSceneProps) {
  return (
    <Canvas
      className="hero__canvas"
      dpr={[1, 1.75]}
      frameloop={paused ? 'never' : 'always'}
      camera={{ position: [0, 0.05, 6.6], fov: 42, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <SceneContent drag={dragRef.current} reduced={reduced} />
    </Canvas>
  );
}

export { createDragState };

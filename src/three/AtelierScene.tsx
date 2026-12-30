import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import {
  getColor,
  getSilhouette,
  type AtelierConfig,
  type ColorId,
  type FabricId,
} from '../data/atelier';
import {
  CORE_PROFILE,
  PEDESTAL_RADIUS,
  WAIST_Y,
  buildBodiceGeometry,
  buildSkirtGeometry,
  buildTrainGeometry,
  updateSkirtGeometry,
  updateTrainGeometry,
} from './gownGeometry';
import { clamp, lerp, seededRandom, type DragState } from './shared';

interface FabricTarget {
  color: THREE.Color;
  sheenColor: THREE.Color;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  sheen: number;
  sheenRoughness: number;
  envMapIntensity: number;
}

const GOLD = '#e0b873';

function computeFabricTarget(fabric: FabricId, colorId: ColorId): FabricTarget {
  const swatch = getColor(colorId);
  const base = new THREE.Color(swatch.hex);
  const sheen = new THREE.Color(swatch.sheen);
  const gold = new THREE.Color(GOLD);

  if (fabric === 'velours') {
    return {
      color: base.clone().multiplyScalar(0.72),
      sheenColor: sheen.clone().lerp(base, 0.25).offsetHSL(0, 0, 0.04),
      metalness: 0,
      roughness: 0.9,
      clearcoat: 0.05,
      clearcoatRoughness: 0.55,
      sheen: 1,
      sheenRoughness: 0.42,
      envMapIntensity: 0.95,
    };
  }
  if (fabric === 'lame') {
    return {
      color: base.clone().lerp(gold, 0.46),
      sheenColor: sheen.clone().lerp(gold, 0.35),
      metalness: 0.8,
      roughness: 0.27,
      clearcoat: 0.3,
      clearcoatRoughness: 0.18,
      sheen: 0.75,
      sheenRoughness: 0.28,
      envMapIntensity: 1.85,
    };
  }
  return {
    color: base,
    sheenColor: sheen.clone().lerp(new THREE.Color('#fff6e7'), 0.32),
    metalness: 0.06,
    roughness: 0.27,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    sheen: 1,
    sheenRoughness: 0.3,
    envMapIntensity: 1.35,
  };
}

function CameraRig() {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  useLayoutEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const halfFov = THREE.MathUtils.degToRad(30 / 2);
    const halfTan = Math.tan(halfFov);
    const distance = Math.max(2.62 / halfTan, 2.72 / (halfTan * Math.max(0.4, aspect)));
    camera.position.set(0.34, 2.36, distance);
    camera.lookAt(0, 2.06, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

function SparkleDust({ reduced }: { reduced: boolean }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const elapsed = useRef(0);

  const { positions } = useMemo(() => {
    const rng = seededRandom(1987);
    const total = 80;
    const array = new Float32Array(total * 3);
    for (let i = 0; i < total; i += 1) {
      const radius = 2.1 + rng() * 1.35;
      const theta = rng() * Math.PI * 2;
      array[i * 3] = Math.cos(theta) * radius;
      array[i * 3 + 1] = 0.25 + rng() * 4.3;
      array[i * 3 + 2] = Math.sin(theta) * radius * 0.85 - 0.35;
    }
    return { positions: array };
  }, []);

  useFrame((_, delta) => {
    if (!reduced) elapsed.current += Math.min(delta, 0.05);
    if (points.current) {
      points.current.rotation.y = elapsed.current * 0.035;
      points.current.position.y = Math.sin(elapsed.current * 0.35) * 0.06;
    }
    if (material.current) {
      material.current.opacity = 0.42 + Math.sin(elapsed.current * 0.9) * 0.12;
    }
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        color="#e2c690"
        size={0.03}
        sizeAttenuation
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

interface SceneProps {
  config: AtelierConfig;
  drag: DragState;
  reduced: boolean;
}

function SceneContent({ config, drag, reduced }: SceneProps) {
  const turntable = useRef<THREE.Group>(null);
  const trainMesh = useRef<THREE.Mesh>(null);
  const morph = useRef(getSilhouette(config.silhouette).morph);
  const trainProgress = useRef(config.train ? 1 : 0);
  const elapsed = useRef(0.8);

  const targetMorph = getSilhouette(config.silhouette).morph;

  const bodiceGeometry = useMemo(() => buildBodiceGeometry(), []);
  const skirt = useMemo(() => buildSkirtGeometry(), []);
  const train = useMemo(() => buildTrainGeometry(), []);

  const coreGeometry = useMemo(() => {
    const points = CORE_PROFILE.map(([radius, y]) => new THREE.Vector2(radius, y));
    const geometry = new THREE.LatheGeometry(points, 80);
    geometry.computeVertexNormals();
    return geometry;
  }, []);

  const shadowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
      gradient.addColorStop(0, 'rgba(0,0,0,0.82)');
      gradient.addColorStop(0.5, 'rgba(0,0,0,0.5)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  const initialFabric = useMemo(() => computeFabricTarget(config.fabric, config.color), []);
  const fabricTarget = useMemo(
    () => computeFabricTarget(config.fabric, config.color),
    [config.fabric, config.color],
  );

  const fabric = useMemo(() => {
    const material = new THREE.MeshPhysicalMaterial({
      color: initialFabric.color,
      sheenColor: initialFabric.sheenColor,
      metalness: initialFabric.metalness,
      roughness: initialFabric.roughness,
      clearcoat: initialFabric.clearcoat,
      clearcoatRoughness: initialFabric.clearcoatRoughness,
      sheen: initialFabric.sheen,
      sheenRoughness: initialFabric.sheenRoughness,
      envMapIntensity: initialFabric.envMapIntensity,
      side: THREE.DoubleSide,
    });
    return material;
  }, []);

  useEffect(() => {
    // First fill so the scene is correct even on the very first frame.
    updateSkirtGeometry(skirt, morph.current, elapsed.current);
    updateTrainGeometry(train, trainProgress.current, morph.current, elapsed.current);
    return () => {
      bodiceGeometry.dispose();
      skirt.geometry.dispose();
      train.geometry.dispose();
      coreGeometry.dispose();
      shadowTexture.dispose();
      fabric.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    // Silhouette morph + optional train unfurl.
    morph.current = lerp(morph.current, targetMorph, 1 - Math.exp(-delta * 4.2));
    trainProgress.current = lerp(
      trainProgress.current,
      config.train ? 1 : 0,
      1 - Math.exp(-delta * 4.6),
    );
    if (Math.abs(morph.current - targetMorph) < 0.0005) morph.current = targetMorph;

    if (!reduced) elapsed.current += delta;
    updateSkirtGeometry(skirt, morph.current, elapsed.current);
    updateTrainGeometry(train, trainProgress.current, morph.current, elapsed.current);
    if (trainMesh.current) trainMesh.current.visible = trainProgress.current > 0.012;

    // Material interpolation (fabric / colour).
    const k = 1 - Math.exp(-delta * 5.5);
    fabric.color.lerp(fabricTarget.color, k);
    fabric.sheenColor.lerp(fabricTarget.sheenColor, k);
    fabric.metalness = lerp(fabric.metalness, fabricTarget.metalness, k);
    fabric.roughness = lerp(fabric.roughness, fabricTarget.roughness, k);
    fabric.clearcoat = lerp(fabric.clearcoat, fabricTarget.clearcoat, k);
    fabric.clearcoatRoughness = lerp(
      fabric.clearcoatRoughness,
      fabricTarget.clearcoatRoughness,
      k,
    );
    fabric.sheen = lerp(fabric.sheen, fabricTarget.sheen, k);
    fabric.sheenRoughness = lerp(fabric.sheenRoughness, fabricTarget.sheenRoughness, k);
    fabric.envMapIntensity = lerp(fabric.envMapIntensity, fabricTarget.envMapIntensity, k);

    // Turntable: drag + gentle auto-rotation + inertia.
    if (!drag.active) {
      drag.rotY += drag.velX + (reduced ? 0 : delta * 0.11);
      drag.rotX = clamp(drag.rotX + drag.velY, -0.24, 0.24);
      drag.velX *= 0.9;
      drag.velY *= 0.9;
    } else {
      drag.rotX = clamp(drag.rotX, -0.24, 0.24);
    }
    const node = turntable.current;
    if (node) {
      node.rotation.y = lerp(node.rotation.y, drag.rotY, 1 - Math.exp(-delta * 9));
      node.rotation.x = lerp(node.rotation.x, drag.rotX, 1 - Math.exp(-delta * 9));
    }
  });

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c7a56a',
        metalness: 1,
        roughness: 0.24,
        envMapIntensity: 1.7,
      }),
    [],
  );
  useEffect(() => () => goldMaterial.dispose(), [goldMaterial]);

  return (
    <>
      <CameraRig />

      <ambientLight intensity={0.28} color="#ffe9d4" />
      <directionalLight position={[5, 7, 6]} intensity={2.5} color="#ffe3bf" />
      <directionalLight position={[-6, 3.5, 3]} intensity={1.2} color="#e6a06c" />
      <directionalLight position={[0, 4, -7]} intensity={2.3} color="#ffedd2" />
      <directionalLight position={[-3, 1, -4]} intensity={0.9} color="#6f8fc4" />
      <pointLight position={[0, 1.2, 3.2]} intensity={14} color="#ffd7a3" distance={8} decay={2} />

      <group ref={turntable} rotation={[0, -0.42, 0]} position={[0, 0, 0]}>
        {/* Pedestal */}
        <mesh position={[0, -0.09, 0]}>
          <cylinderGeometry args={[PEDESTAL_RADIUS, PEDESTAL_RADIUS + 0.1, 0.18, 96]} />
          <meshStandardMaterial color="#15110f" metalness={0.55} roughness={0.32} envMapIntensity={0.95} />
        </mesh>
        <mesh position={[0, 0.004, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMaterial}>
          <torusGeometry args={[PEDESTAL_RADIUS, 0.018, 14, 160]} />
        </mesh>
        <mesh position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[PEDESTAL_RADIUS - 0.26, 0.006, 10, 160]} />
          <meshStandardMaterial color="#8f7952" metalness={1} roughness={0.35} envMapIntensity={1.2} />
        </mesh>

        {/* Soft contact shadow */}
        <mesh position={[-0.35, 0.012, -0.2]} rotation={[-Math.PI / 2, 0, 0.25]} scale={[3.7, 2.7, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={shadowTexture}
            transparent
            opacity={0.8}
            depthWrite={false}
            color="#000000"
          />
        </mesh>

        {/* Dress-form core: linen covered, cropped at the neck */}
        <mesh geometry={coreGeometry} scale={[1, 1, 0.68]}>
          <meshStandardMaterial color="#c8b6a0" roughness={0.92} metalness={0} envMapIntensity={0.6} />
        </mesh>
        <mesh position={[0, 4.213, 0]} material={goldMaterial}>
          <cylinderGeometry args={[0.168, 0.18, 0.06, 40]} />
        </mesh>
        <mesh position={[0, 4.275, 0]} material={goldMaterial}>
          <sphereGeometry args={[0.062, 24, 24]} />
        </mesh>

        {/* Gown */}
        <mesh geometry={bodiceGeometry} material={fabric} frustumCulled={false} />
        <mesh geometry={skirt.geometry} material={fabric} frustumCulled={false} />
        <mesh
          ref={trainMesh}
          geometry={train.geometry}
          material={fabric}
          frustumCulled={false}
          visible={config.train}
        />

        {/* Jewelled belt */}
        <mesh
          position={[0, WAIST_Y, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[0.512, 0.388, 1]}
          material={goldMaterial}
        >
          <torusGeometry args={[1, 0.03, 16, 140]} />
        </mesh>
        <mesh position={[0, WAIST_Y - 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.512, 0.388, 1]}>
          <torusGeometry args={[1, 0.008, 10, 140]} />
          <meshStandardMaterial color="#e2c690" metalness={1} roughness={0.3} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[0, WAIST_Y, 0.398]} scale={[0.062, 0.082, 0.032]} material={goldMaterial}>
          <octahedronGeometry args={[1, 0]} />
        </mesh>
        <mesh position={[0, WAIST_Y, 0.402]} scale={[0.026, 0.036, 0.022]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#b3253f"
            roughness={0.15}
            metalness={0.4}
            emissive="#4a0c16"
            emissiveIntensity={0.8}
          />
        </mesh>
      </group>

      <SparkleDust reduced={reduced} />

      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#070605']} />
        <Lightformer
          form="rect"
          intensity={8}
          color="#ffe7c6"
          position={[-4, 3.6, 5]}
          rotation={[0, -0.55, 0]}
          scale={[3.2, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={5}
          color="#f2b77c"
          position={[5, 2.8, 2.5]}
          rotation={[0, 1.05, 0]}
          scale={[2.2, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={7}
          color="#fff4e2"
          position={[0.5, 6.5, -1.5]}
          rotation={[-Math.PI / 2.6, 0, 0]}
          scale={[6, 2.2, 1]}
        />
        <Lightformer
          form="ring"
          intensity={4}
          color="#d9b678"
          position={[0, 2.4, -6]}
          scale={[5, 5, 1]}
        />
        <Lightformer
          form="circle"
          intensity={3.2}
          color="#7da7d8"
          position={[-5, 1.6, -3]}
          scale={[4, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#9c3b4e"
          position={[2, 0.6, -5]}
          scale={[5, 2.4, 1]}
        />
      </Environment>

      {!reduced && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            intensity={0.42}
            luminanceThreshold={0.82}
            luminanceSmoothing={0.26}
            radius={0.68}
          />
        </EffectComposer>
      )}
    </>
  );
}

interface AtelierSceneProps {
  config: AtelierConfig;
  dragRef: MutableRefObject<DragState>;
  paused: boolean;
  reduced: boolean;
}

export default function AtelierScene({ config, dragRef, paused, reduced }: AtelierSceneProps) {
  return (
    <Canvas
      className="atelier__canvas"
      dpr={[1, 1.7]}
      frameloop={paused ? 'never' : 'always'}
      camera={{ fov: 30, near: 0.1, far: 60, position: [0.34, 2.36, 9.8] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
    >
      <SceneContent config={config} drag={dragRef.current} reduced={reduced} />
    </Canvas>
  );
}

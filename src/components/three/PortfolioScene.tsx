import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Line, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { sharedAudioEnergy } from '../../hooks/useAudioEngine';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

// Normalized 3D coordinates of Sakito's signature "S" constellation
const S_CONSTELLATION: [number, number, number][] = [
  [1.1, 1.5, 0.25],
  [0.1, 1.75, -0.1],
  [-0.95, 1.0, 0.3],
  [-0.15, 0.15, 0.5],
  [0.7, -0.15, 0.15],
  [1.15, -1.0, -0.2],
  [0.25, -1.65, 0.25],
  [-1.0, -1.3, -0.15],
];

function ConstellationPoints({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const count = isMobile ? 90 : 170;

  const { positions, linePositions } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4.5 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = (Math.random() - 0.5) * 18;
      const z = r * Math.sin(phi) * Math.sin(theta) - 4;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      pts.push(new THREE.Vector3(x, y, z));
    }

    const lines: number[] = [];
    const maxDist = isMobile ? 2.6 : 2.9;
    for (let i = 0; i < pts.length; i++) {
      let linked = 0;
      for (let j = i + 1; j < pts.length && linked < 2; j++) {
        if (pts[i].distanceTo(pts[j]) < maxDist) {
          lines.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
          linked++;
        }
      }
    }

    return {
      positions: pos,
      linePositions: new Float32Array(lines),
    };
  }, [count, isMobile]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const bass = sharedAudioEnergy.bass;
    groupRef.current.rotation.y += delta * (0.025 + bass * 0.12);
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      state.pointer.y * 0.08,
      2.5,
      delta
    );
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.075}
          color="#c7dbff"
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#6b8cff"
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}

function SakitoSculpture({ isMobile }: { isMobile: boolean }) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const sGroupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { bass, mid, treble } = sharedAudioEnergy;

    // Scroll choreography (0..1)
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    if (rootRef.current) {
      // Glide gracefully across sections
      const targetX = isMobile
        ? Math.sin(scrollProgress * Math.PI * 2) * 0.35
        : Math.cos(scrollProgress * Math.PI * 2.2) * Math.min(2.6, viewport.width * 0.22);
      const targetY = isMobile
        ? 0.55 - scrollProgress * 1.1
        : 0.25 - scrollProgress * 0.9;
      const targetZ = -1.6 - Math.sin(scrollProgress * Math.PI) * 1.1;

      rootRef.current.position.x = THREE.MathUtils.damp(
        rootRef.current.position.x,
        targetX + state.pointer.x * 0.55,
        3.2,
        delta
      );
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        targetY + state.pointer.y * 0.38,
        3.2,
        delta
      );
      rootRef.current.position.z = THREE.MathUtils.damp(
        rootRef.current.position.z,
        targetZ,
        3.2,
        delta
      );

      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        scrollProgress * Math.PI * 2.5 + state.pointer.x * 0.45,
        3.5,
        delta
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        -state.pointer.y * 0.32 + scrollProgress * 0.5,
        3.5,
        delta
      );
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * (0.28 + mid * 0.9);
      coreRef.current.rotation.x += delta * (0.15 + treble * 0.5);
      const s = 1 + bass * 0.22 + Math.sin(t * 1.8) * 0.025;
      coreRef.current.scale.setScalar(s);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * (0.22 + bass * 0.8);
      ring1Ref.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.6) * 0.12;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * (0.3 + mid * 0.7);
      ring2Ref.current.rotation.z = Math.PI * 0.2 + Math.cos(t * 0.5) * 0.14;
    }

    if (pulseRingRef.current) {
      const pulseScale = 1.45 + bass * 0.9 + Math.sin(t * 2.2) * 0.04;
      pulseRingRef.current.scale.setScalar(pulseScale);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.08 + bass * 0.45;
    }

    if (sGroupRef.current) {
      sGroupRef.current.rotation.y = Math.sin(t * 0.55) * 0.28;
    }
  });

  const scale = isMobile ? 0.72 : 1.0;

  return (
    <group ref={rootRef} scale={scale}>
      <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.55}>
        {/* Crystalline Iridescent Core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshPhysicalMaterial
            color="#a9c7ff"
            emissive="#1e2f6e"
            emissiveIntensity={0.45}
            metalness={0.22}
            roughness={0.08}
            transmission={0.72}
            thickness={1.6}
            ior={1.42}
            iridescence={0.95}
            iridescenceIOR={1.35}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>

        {/* Precision Wireframe Aura */}
        <mesh scale={1.16}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshBasicMaterial
            color="#8bb3ff"
            wireframe
            transparent
            opacity={0.14}
          />
        </mesh>

        {/* Orbital Ring 1 */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[1.85, 0.018, 24, 128]} />
          <meshStandardMaterial
            color="#d8e6ff"
            emissive="#4f7cff"
            emissiveIntensity={0.85}
            metalness={0.9}
            roughness={0.12}
          />
        </mesh>

        {/* Orbital Ring 2 */}
        <mesh ref={ring2Ref}>
          <torusGeometry args={[2.32, 0.012, 20, 128]} />
          <meshStandardMaterial
            color="#c4b5fd"
            emissive="#7c3aed"
            emissiveIntensity={0.7}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>

        {/* Audio-Reactive Pulse Halo */}
        <mesh ref={pulseRingRef} rotation={[Math.PI / 2.2, 0, 0]}>
          <ringGeometry args={[1.6, 1.66, 96]} />
          <meshBasicMaterial
            color="#93c5fd"
            transparent
            opacity={0.12}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Floating 3D S-Constellation Nodes */}
        <group ref={sGroupRef} scale={1.15}>
          <Line
            points={S_CONSTELLATION}
            color="#dbeafe"
            lineWidth={1.1}
            transparent
            opacity={0.42}
          />
          {S_CONSTELLATION.map((pt, idx) => (
            <mesh key={idx} position={pt}>
              <sphereGeometry args={[idx === 3 ? 0.075 : 0.052, 16, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      </Float>
    </group>
  );
}

function CameraRig() {
  useFrame((state, delta) => {
    const targetX = state.pointer.x * 0.4;
    const targetY = state.pointer.y * 0.25;
    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      targetX,
      2.5,
      delta
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      targetY,
      2.5,
      delta
    );
    state.camera.lookAt(0, 0, -1.5);
  });
  return null;
}

interface PortfolioSceneProps {
  paused: boolean;
}

export const PortfolioScene: React.FC<PortfolioSceneProps> = ({ paused }) => {
  const isMobile =
    typeof window !== 'undefined' ? window.innerWidth < 768 : false;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle deep cosmic radial gradients */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 15%, rgba(56, 88, 198, 0.18), transparent 65%), radial-gradient(ellipse 60% 50% at 80% 80%, rgba(124, 58, 237, 0.12), transparent 65%), #04050a',
        }}
      />

      <WebGLErrorBoundary fallback={null}>
        <Canvas
          frameloop={paused ? 'demand' : 'always'}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0, 6.8], fov: 44 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[6, 8, 6]} intensity={1.8} color="#dbeafe" />
          <pointLight position={[-6, -4, 4]} intensity={1.6} color="#818cf8" />
          <pointLight position={[5, -3, -2]} intensity={1.2} color="#c084fc" />
          <Environment preset="city" environmentIntensity={0.55} />

          <ConstellationPoints isMobile={isMobile} />
          <SakitoSculpture isMobile={isMobile} />
          <Sparkles
            count={isMobile ? 28 : 55}
            scale={[14, 12, 10]}
            size={1.6}
            speed={0.28}
            opacity={0.45}
            color="#a5c4ff"
          />
          <CameraRig />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};

"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, PerspectiveCamera, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { useIsMobile } from "@/hooks/useIsMobile";

/* ── Easing ─────────────────────────────────────────────── */
const easeOutCubic = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
};

const easeOutQuart = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 4);
};

const easeInOutSine = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return -(Math.cos(Math.PI * t) - 1) / 2;
};

const easeOutQuint = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 5);
};

/* ── Floor ──────────────────────────────────────────────── */
function Floor({ index, totalFloors, floorHeight, scrollProgress, sharedMaterials }: any) {
  const groupRef = useRef<THREE.Group>(null);
  const slabRef = useRef<THREE.Mesh>(null);
  const slabTrimRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const glazingRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const louversGroupRef = useRef<THREE.Group>(null);

  // First 6 floors are pre-built for strong immediate presence
  const preBuiltFloors = 6;
  const revealSpan = 0.28;
  const start = index < preBuiltFloors
    ? -0.5 // Already built before scroll begins
    : ((index - preBuiltFloors) / (totalFloors - preBuiltFloors)) * revealSpan;
  const duration = 0.22; // Tighter for compact reveal
  const end = start + duration;

  // Clone materials locally for each floor
  const materials = useMemo(() => {
    const baseSlabMat = index % 3 === 0
      ? sharedMaterials.stoneWarm
      : index % 3 === 1
        ? sharedMaterials.stoneCool
        : sharedMaterials.stoneMid;

    return {
      slab: baseSlabMat.clone(),
      glazing: sharedMaterials.glassVoid.clone(),
      fin: sharedMaterials.fin.clone(),
      core: sharedMaterials.core.clone(),
      glow: sharedMaterials.interiorGlow.clone()
    };
  }, [index, sharedMaterials]);

  useFrame((state) => {
    if (!groupRef.current || !slabRef.current || !glazingRef.current || !louversGroupRef.current) return;

    let p = Math.max(0, Math.min(1, (scrollProgress - start) / (end - start)));
    // Use quintic easing for heavier, more monumental reveal
    p = easeOutQuint(p);

    // Phase 1 — Structural Mass (more immediate, less mechanical)
    const massP = Math.min(1, p / 0.35);
    const scaleY = 0.05 + massP * 0.95;
    const rise = (1 - massP) * -0.3; // Less vertical travel for heavier feel

    slabRef.current.scale.set(1, scaleY, 1);
    slabRef.current.position.y = rise;
    slabRef.current.visible = massP > 0;
    (slabRef.current.material as THREE.MeshPhysicalMaterial).opacity = Math.min(1, massP * 2.5);

    if (slabTrimRef.current) {
      slabTrimRef.current.scale.set(1, scaleY, 1);
      slabTrimRef.current.position.y = rise - floorHeight * 0.16;
      slabTrimRef.current.visible = massP > 0;
      (slabTrimRef.current.material as THREE.MeshPhysicalMaterial).opacity = Math.min(1, massP * 2.5);
    }

    if (coreRef.current) {
      coreRef.current.scale.set(1, scaleY, 1);
      coreRef.current.position.y = rise;
      coreRef.current.visible = massP > 0;
      (coreRef.current.material as THREE.MeshPhysicalMaterial).opacity = Math.min(1, massP * 2.5);
    }

    // Phase 2 — Glass Void & Window Glow (overlaps more for smoother feel)
    const glazeP = Math.max(0, Math.min(1, (p - 0.25) / 0.4));
    glazingRef.current.visible = glazeP > 0;
    (glazingRef.current.material as THREE.MeshPhysicalMaterial).opacity = glazeP * 0.85;

    if (glowRef.current) {
      const glowP = Math.max(0, Math.min(1, (p - 0.35) / 0.4));
      const baseGlow = glowP * 0.5;
      const flicker = 0.93 + Math.sin(state.clock.getElapsedTime() * 1.8 + index * 0.5) * 0.07;
      glowRef.current.visible = glowP > 0;
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = baseGlow * flicker;
    }

    // Phase 3 — Louvers (smoother overlap)
    const finP = Math.max(0, Math.min(1, (p - 0.5) / 0.5));
    const finEased = easeOutCubic(finP);

    louversGroupRef.current.visible = finP > 0;
    louversGroupRef.current.children.forEach((child) => {
      const mesh = child as THREE.Mesh;
      mesh.scale.set(1, 1, 0.05 + finEased * 0.95);
      if (mesh.material) {
        (mesh.material as THREE.MeshPhysicalMaterial).opacity = finEased;
      }
    });

    groupRef.current.position.y = index * floorHeight;
  });

  const louversData = useMemo(() => [
    { pos: [-1.6, floorHeight * 0.36, 2.59], size: [0.04, floorHeight * 0.72, 0.18], rot: 0 },
    { pos: [1.6, floorHeight * 0.36, 2.59], size: [0.04, floorHeight * 0.72, 0.18], rot: 0 },
    { pos: [-1.6, floorHeight * 0.36, -2.59], size: [0.04, floorHeight * 0.72, 0.18], rot: Math.PI },
    { pos: [1.6, floorHeight * 0.36, -2.59], size: [0.04, floorHeight * 0.72, 0.18], rot: Math.PI },
    { pos: [-2.59, floorHeight * 0.36, -1.6], size: [0.04, floorHeight * 0.72, 0.18], rot: Math.PI / 2 },
    { pos: [-2.59, floorHeight * 0.36, 1.6], size: [0.04, floorHeight * 0.72, 0.18], rot: Math.PI / 2 },
    { pos: [2.59, floorHeight * 0.36, -1.6], size: [0.04, floorHeight * 0.72, 0.18], rot: -Math.PI / 2 },
    { pos: [2.59, floorHeight * 0.36, 1.6], size: [0.04, floorHeight * 0.72, 0.18], rot: -Math.PI / 2 },
  ], [floorHeight]);

  return (
    <group ref={groupRef}>
      <mesh ref={slabRef} castShadow receiveShadow material={materials.slab}>
        <boxGeometry args={[5.8, floorHeight * 0.38, 5.8]} />
      </mesh>
      <mesh ref={slabTrimRef} castShadow receiveShadow material={materials.fin}>
        <boxGeometry args={[5.92, 0.05, 5.92]} />
      </mesh>
      <mesh ref={coreRef} castShadow receiveShadow material={materials.core}>
        <boxGeometry args={[2.2, floorHeight * 0.72, 2.2]} />
      </mesh>
      <mesh ref={glazingRef} position={[0, floorHeight * 0.36, 0]} material={materials.glazing}>
        <boxGeometry args={[5.2, floorHeight * 0.72, 5.2]} />
      </mesh>
      <mesh ref={glowRef} position={[0, floorHeight * 0.36, 0]} material={materials.glow}>
        <boxGeometry args={[4.8, floorHeight * 0.65, 4.8]} />
      </mesh>
      <group ref={louversGroupRef}>
        {louversData.map((louver, idx) => (
          <mesh
            key={idx}
            position={louver.pos as [number, number, number]}
            rotation={[0, louver.rot, 0]}
            material={materials.fin}
          >
            <boxGeometry args={louver.size as [number, number, number]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ── Ground Plane ───────────────────────────────────────── */
function GroundPlane({ y }: { y: number }) {
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshPhysicalMaterial
          color="#030303"
          roughness={0.12}
          metalness={0.5}
          clearcoat={0.8}
          clearcoatRoughness={0.08}
          envMapIntensity={1.2}
          reflectivity={0.8}
        />
      </mesh>
      <ContactShadows opacity={0.85} scale={60} blur={2.0} far={20} resolution={1024} color="#000000" />
    </group>
  );
}

/* ── Building Model ─────────────────────────────────────── */
function BuildingModel({ scrollProgress, isMobile }: { scrollProgress: number; isMobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Mesh>(null);
  const totalFloors = isMobile ? 7 : 11;
  const floorHeight = 1.35;

  const sharedMaterials = useMemo(() => ({
    /* ── DARK STONE PALETTE ── rich charcoal, stronger clearcoat & sheen for edge definition */
    stoneWarm: new THREE.MeshPhysicalMaterial({
      color: "#3a322a",           // Deep warm charcoal
      roughness: 0.40,            // Slightly smoother for better light response
      metalness: 0.18,
      transparent: true,
      envMapIntensity: 2.2,       // Stronger environment reflections
      clearcoat: 0.45,            // Stronger clearcoat for edge catch
      clearcoatRoughness: 0.20,   // Tighter clearcoat for crisper highlights
      sheen: 0.18,                // More visible sheen
      sheenColor: new THREE.Color("#9a7a68"),
    }),
    stoneCool: new THREE.MeshPhysicalMaterial({
      color: "#2e2a26",           // Deep cool charcoal
      roughness: 0.44,
      metalness: 0.18,
      transparent: true,
      envMapIntensity: 2.2,
      clearcoat: 0.45,
      clearcoatRoughness: 0.20,
      sheen: 0.18,
      sheenColor: new THREE.Color("#806860"),
    }),
    stoneMid: new THREE.MeshPhysicalMaterial({
      color: "#342e28",           // Rich mid charcoal
      roughness: 0.42,
      metalness: 0.18,
      transparent: true,
      envMapIntensity: 2.2,
      clearcoat: 0.45,
      clearcoatRoughness: 0.20,
      sheen: 0.18,
      sheenColor: new THREE.Color("#8a7264"),
    }),
    /* ── DEEP GLASS VOID ── even deeper recesses for dramatic contrast */
    glassVoid: new THREE.MeshPhysicalMaterial({
      color: "#020610",           // Deeper near-black blue
      roughness: 0.01,
      metalness: 0.30,            // Slightly more metallic for richer reflections
      transparent: true,
      opacity: 0,
      transmission: 0.25,         // Less transmission = darker, more opaque depth
      thickness: 2.5,             // Thicker for deeper recess appearance
      ior: 1.58,
      envMapIntensity: 7.0,       // Stronger reflections on glass edges
      clearcoat: 1.0,
      clearcoatRoughness: 0.003,
    }),
    /* ── LUXURIOUS BRONZE FINS ── richer edge definition, more light-reactive */
    fin: new THREE.MeshPhysicalMaterial({
      color: "#dcae5b",           // Slightly brighter gold for edge readability
      roughness: 0.07,            // Smoother for sharper specular highlights
      metalness: 0.99,            // Maximum metallic response
      transparent: true,
      opacity: 0,
      envMapIntensity: 8.5,       // Stronger env reflections for definition
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,   // Crisper clearcoat highlights
      sheen: 0.35,                // Stronger sheen for edge catch in shadows
      sheenColor: new THREE.Color("#ffeaaa"),
      reflectivity: 1.0,          // Maximum reflectivity
    }),
    /* ── CROWN ── activates at ~45% for earlier drama with 11 floors */
    crown: new THREE.MeshPhysicalMaterial({
      color: "#1a1208",
      roughness: 0.1,
      metalness: 0.98,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0,
      emissive: "#ff5500",
      emissiveIntensity: 0,
    }),
    /* ── PLINTH ── darker, more monolithic */
    plinth: new THREE.MeshPhysicalMaterial({
      color: "#020304",
      roughness: 0.03,
      metalness: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.005,
      envMapIntensity: 5.0,
    }),
    /* ── CORE ── dark concrete interior */
    core: new THREE.MeshPhysicalMaterial({
      color: "#252018",           // Dark warm concrete
      roughness: 0.55,            // Slightly smoother for better edge read
      metalness: 0.14,
      transparent: true,
      envMapIntensity: 1.6,
    }),
    /* ── INTERIOR GLOW ── warmer, amber tone */
    interiorGlow: new THREE.MeshBasicMaterial({
      color: "#ff8822",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    }),
  }), []);

  useFrame(() => {
    if (!group.current || !crownRef.current) return;

    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      Math.PI * 0.06 + scrollProgress * Math.PI * 0.04,
      0.025
    );

    // Crown activates at 35% scroll to match earlier finish
    if (scrollProgress > 0.35) {
      const p = Math.max(0, Math.min(1, (scrollProgress - 0.35) / 0.20));
      const ep = easeOutQuart(p);
      const pulse = Math.sin(Date.now() * 0.0015) * 0.15 + 0.85;
      (crownRef.current.material as THREE.MeshPhysicalMaterial).emissiveIntensity = ep * 60 * pulse;
      (crownRef.current.material as THREE.MeshPhysicalMaterial).opacity = Math.min(1, ep * 3.5);
    } else {
      (crownRef.current.material as THREE.MeshPhysicalMaterial).opacity = 0;
      (crownRef.current.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 0;
    }
  });

  const buildingBaseY = -(totalFloors * floorHeight) / 2 + 0.5;

  return (
    <group ref={group} position={[0, buildingBaseY, 0]}>
      <mesh position={[0, -0.9, 0]} castShadow receiveShadow material={sharedMaterials.plinth}>
        <boxGeometry args={[8.0, 1.8, 8.0]} />
      </mesh>
      {Array.from({ length: totalFloors }).map((_, i) => (
        <Floor
          key={i}
          index={i}
          totalFloors={totalFloors}
          floorHeight={floorHeight}
          scrollProgress={scrollProgress}
          sharedMaterials={sharedMaterials}
        />
      ))}
      <mesh ref={crownRef} position={[0, totalFloors * floorHeight - 0.1, 0]} material={sharedMaterials.crown} castShadow>
        <boxGeometry args={[5.8, 0.4, 5.8]} />
      </mesh>
    </group>
  );
}

/* ── Camera ─────────────────────────────────────────────── */
function CameraRig({ scrollProgress, isMobile }: { scrollProgress: number; isMobile: boolean }) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useFrame((state) => {
    if (!cameraRef.current) return;

    const baseZ = isMobile ? 38 : 30;
    const easedP = easeInOutSine(scrollProgress);

    const targetZ = baseZ - easedP * 5;
    // Start low for dramatic upward hero angle
    const targetY = -3.0 + easedP * 8.0;

    cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, targetZ, 0.03);
    cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, targetY, 0.03);

    const t = state.clock.getElapsedTime();
    cameraRef.current.position.x = Math.sin(t * 0.035) * 0.15;
    cameraRef.current.position.y += Math.cos(t * 0.05) * 0.04;

    const targetLookAtY = THREE.MathUtils.lerp(-2.0, 4.0, easedP);
    cameraRef.current.lookAt(0, targetLookAtY, 0);
  });

  return <PerspectiveCamera ref={cameraRef} makeDefault fov={isMobile ? 30 : 20} />;
}

/* ── Lighting ───────────────────────────────────────────── */
function SceneLighting({ scrollProgress }: { scrollProgress: number }) {
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const rimLight = useRef<THREE.DirectionalLight>(null);
  const topSpot = useRef<THREE.SpotLight>(null);
  const arrivalWash = useRef<THREE.PointLight>(null);
  const edgeAccent = useRef<THREE.PointLight>(null);
  const backRim = useRef<THREE.SpotLight>(null);

  useFrame(() => {
    if (!keyLight.current || !rimLight.current || !topSpot.current || !arrivalWash.current || !edgeAccent.current || !backRim.current) return;

    // Adjusted timing for shorter building — arrival peaks earlier to match completion
    const arrival = easeOutCubic(Math.max(0, Math.min(1, (scrollProgress - 0.30) / 0.25)));
    const revealFactor = Math.max(0, Math.min(1, scrollProgress / 0.40));

    // Key light — bold and dramatic, carves deep shadows
    keyLight.current.intensity = 7.0 + arrival * 5.0;

    // Rim — strong cool blue separation, slightly boosted for bronze edge read
    rimLight.current.intensity = 5.0 + arrival * 6.5;

    // Top spot — dramatic cone of warm light from above
    topSpot.current.intensity = 18.0 + arrival * 25.0;

    // Back rim — adds dramatic silhouette edge, stronger for bronze definition
    backRim.current.intensity = 7.0 + arrival * 9.0;

    // Arrival wash sweeps up the building (shorter range for 11 floors)
    arrivalWash.current.intensity = 3.0 + revealFactor * 8.0 + arrival * 18.0;
    const revealHeight = -8 + revealFactor * 28;
    arrivalWash.current.position.y = THREE.MathUtils.lerp(arrivalWash.current.position.y, revealHeight, 0.06);

    // Edge accent — warm orange opposing key, slightly boosted
    edgeAccent.current.intensity = 4.5 + arrival * 5.5;
  });

  return (
    <>
      {/* Minimal ambient — keeps shadows dark and dramatic */}
      <ambientLight intensity={0.06} color="#0a0806" />

      {/* Key Light — bold warm directional, strong shadows */}
      <directionalLight
        ref={keyLight}
        castShadow
        position={[30, 45, 20]}
        intensity={7.0}
        color="#FFE8C8"
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0001}
        shadow-camera-far={120}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />

      {/* Top Spot — focused warm pool from directly above */}
      <spotLight
        ref={topSpot}
        position={[0, 40, 0]}
        angle={0.4}
        penumbra={0.5}
        intensity={18.0}
        castShadow
        color="#FFECC0"
      />

      {/* Back Rim Spot — dramatic silhouette edge from behind */}
      <spotLight
        ref={backRim}
        position={[-5, 20, -30]}
        angle={0.55}
        penumbra={0.65}
        intensity={7.0}
        color="#6090cc"
      />

      {/* Rim Light — strong cool blue edge for separation */}
      <directionalLight
        ref={rimLight}
        position={[-30, 20, -35]}
        intensity={4.5}
        color="#7aaae0"
      />

      {/* Low warm fill — subtle uplighting */}
      <pointLight position={[12, -6, 18]} intensity={3.5} color="#7a4418" distance={40} />

      {/* Bronze Edge Accent — warm light positioned to graze bronze fins */}
      <pointLight position={[18, 8, 12]} intensity={6.0} color="#ffcc80" distance={35} />

      {/* Edge Accent — warm amber opposite key */}
      <pointLight
        ref={edgeAccent}
        position={[-15, 3, 18]}
        intensity={4.5}
        color="#ff8833"
        distance={45}
      />

      {/* Arrival golden wash — sweeps up building */}
      <pointLight
        ref={arrivalWash}
        position={[0, -10, 16]}
        intensity={3.0}
        color="#ff7722"
        distance={60}
        decay={1.4}
      />

      {/* Subtle under-light for plinth drama */}
      <pointLight position={[0, -12, 5]} intensity={2.0} color="#442200" distance={30} />

      {/* Environment for reflections */}
      <Environment preset="night" environmentIntensity={1.1} />
    </>
  );
}

/* ── Atmospheric Particles ─────────────────────────────── */
function AtmosphericDust({ scrollProgress }: { scrollProgress: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, sizes } = useMemo(() => {
    const count = 200;
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 50;
      sz[i] = Math.random() * 0.05 + 0.02;
    }
    return { positions: pos, sizes: sz };
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.005;
    // Particles visible from the start for atmosphere
    (pointsRef.current.material as THREE.PointsMaterial).opacity =
      0.12 + Math.min(0.4, scrollProgress * 0.5);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        color="#C8B8A0"
        size={0.06}
        transparent
        opacity={0.12}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/* ── Main Component ─────────────────────────────────────── */
export function BuildingScene({ scrollProgress }: { scrollProgress: number }) {
  const isMobile = useIsMobile();

  return (
    <div className="w-full h-screen absolute top-0 left-0 z-0 overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.6,
        }}
      >
        <color attach="background" args={["#030303"]} />
        <fog attach="fog" args={["#030303", 50, 110]} />
        <CameraRig scrollProgress={scrollProgress} isMobile={isMobile} />
        <SceneLighting scrollProgress={scrollProgress} />
        <BuildingModel scrollProgress={scrollProgress} isMobile={isMobile} />
        <GroundPlane y={-(isMobile ? 7 * 1.35 : 11 * 1.35) / 2 + 0.5 - 0.9} />
        <AtmosphericDust scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  );
}

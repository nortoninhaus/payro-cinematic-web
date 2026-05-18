"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, MeshDistortMaterial, Sphere } from "@react-three/drei";
import * as THREE from "three";
import { useIsMobile } from "@/hooks/useIsMobile";

function AbstractForm({ isMobile }: { isMobile: boolean }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = state.clock.elapsedTime * 0.15;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
  });

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
      <group ref={group}>
        {/* Main Vertical Monolith */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.5, 4, 0.5]} />
          <meshStandardMaterial color="#C5B8A8" roughness={0.7} metalness={0.2} />
        </mesh>
        
        {/* Intersecting Glass Plane */}
        <mesh position={[0.5, 0, 0]} castShadow>
          <boxGeometry args={[3, 2, 0.1]} />
          <meshStandardMaterial color="#151515" roughness={0.1} metalness={0.9} transparent opacity={0.6} />
        </mesh>

        {/* Small Stone Accent */}
        <mesh position={[-0.8, 1.2, 0.3]} castShadow>
          <boxGeometry args={[0.6, 0.6, 0.6]} />
          <meshStandardMaterial color="#8C7B6B" roughness={0.9} />
        </mesh>
      </group>
    </Float>
  );
}

export function LightStudyScene() {
  const isMobile = useIsMobile();

  return (
    <div className="w-full h-full absolute inset-0 -z-10 overflow-hidden pointer-events-none">
      <Canvas shadows dpr={isMobile ? [1, 1.5] : [1, 2]}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 15, 10]} intensity={1.5} color="#FDF4E3" castShadow shadow-bias={-0.001} />
        <pointLight position={[-10, 5, -10]} intensity={1} color="#E8F0F8" />
        
        <AbstractForm isMobile={isMobile} />
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { createFilmStripBaseTexture } from './proceduralTextures';

/**
 * 35mm film strip unrolling from a spinning canister, displaying the 4 gallery sample photos.
 */
export default function FilmRollSequence({
  canisterNode,
  photoUrls,
  unrollProgressRef,
  isLiteMode,
}) {
  const groupRef = useRef(null);
  const stripGroupRef = useRef(null);
  const canisterHolderRef = useRef(null);
  const frameRefs = useRef([]);

  const photoTextures = useTexture(photoUrls);
  const stripBaseTex = useMemo(() => createFilmStripBaseTexture(), []);

  useEffect(() => {
    photoTextures.forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = isLiteMode ? 1 : 4;
    });
  }, [photoTextures, isLiteMode]);

  useEffect(() => {
    return () => {
      stripBaseTex.dispose();
    };
  }, [stripBaseTex]);

  // Clone the canister mesh hierarchy once so it animates independently in the foreground
  const canisterClone = useMemo(() => {
    if (!canisterNode) return null;
    const cloned = canisterNode.clone(true);
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = !isLiteMode;
        obj.receiveShadow = !isLiteMode;
      }
    });
    return cloned;
  }, [canisterNode, isLiteMode]);

  useFrame(() => {
    const progress = unrollProgressRef.current; // 0..1 active during Step 4
    if (!groupRef.current || !stripGroupRef.current || !canisterHolderRef.current) return;

    if (progress <= 0.001 || progress >= 0.999) {
      groupRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;

    // Smooth entry & exit envelope across Step 4
    const enter = THREE.MathUtils.smoothstep(progress, 0.0, 0.16);
    const exit = 1 - THREE.MathUtils.smoothstep(progress, 0.82, 1.0);
    const visibility = enter * exit;
    const unroll = THREE.MathUtils.smoothstep(progress, 0.08, 0.68);

    // Position the canister cleanly on the left so all 4 gallery frames sweep across center screen
    groupRef.current.position.set(
      THREE.MathUtils.lerp(-2.45, -1.95, enter) + THREE.MathUtils.smoothstep(progress, 0.82, 1.0) * 0.9,
      THREE.MathUtils.lerp(-0.35, -0.18, enter) - (1 - visibility) * 0.25,
      1.85
    );
    groupRef.current.rotation.set(-0.04, 0.04, -0.02);

    // Spin the film canister while unrolling
    canisterHolderRef.current.rotation.y = progress * Math.PI * 5.2;
    canisterHolderRef.current.scale.setScalar(0.84 * visibility);

    // Slide the 35mm strip smoothly rightward out of the canister without squashing photos
    stripGroupRef.current.position.x = THREE.MathUtils.lerp(-1.45, 0.18, unroll);
    stripGroupRef.current.scale.setScalar(0.9 * visibility);

    // Gentle wave along the 4 gallery photo cells
    frameRefs.current.forEach((cell, idx) => {
      if (!cell) return;
      const cellReveal = THREE.MathUtils.smoothstep(unroll, idx * 0.14, idx * 0.14 + 0.32);
      cell.position.z = 0.032 + Math.sin(progress * Math.PI * 2 + idx * 0.8) * 0.015;
      cell.scale.setScalar(0.85 + 0.15 * cellReveal);
    });
  });

  const stripWidth = 4.15;
  const stripHeight = 0.88;

  return (
    <group ref={groupRef} visible={false}>
      <group ref={canisterHolderRef} position={[-0.08, 0, 0.08]}>
        {canisterClone && <primitive object={canisterClone} />}
      </group>

      {/* Strip pivots from canister mouth (x = 0) and stretches rightward */}
      <group ref={stripGroupRef}>
        {/* Celluloid perforated film backing */}
        <mesh position={[stripWidth / 2, 0, 0]}>
          <planeGeometry args={[stripWidth, stripHeight, 12, 1]} />
          <meshStandardMaterial
            map={stripBaseTex}
            transparent
            alphaTest={0.2}
            roughness={0.32}
            metalness={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 4 Gallery Sample Photos inset inside the 35mm film cells */}
        {photoTextures.slice(0, 4).map((tex, idx) => {
          const xPos = 0.54 + idx * 1.01;
          return (
            <group
              key={photoUrls[idx]}
              ref={(el) => {
                frameRefs.current[idx] = el;
              }}
              position={[xPos, 0, 0.032]}
            >
              <mesh>
                <planeGeometry args={[0.88, 0.58]} />
                <meshStandardMaterial
                  map={tex}
                  roughness={0.24}
                  metalness={0.05}
                  emissive="#1a1209"
                  emissiveIntensity={0.28}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

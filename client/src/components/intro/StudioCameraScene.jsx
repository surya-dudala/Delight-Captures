import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import { EffectComposer, DepthOfField } from '@react-three/postprocessing';
import * as THREE from 'three';
import FilmRollSequence from './FilmRollSequence';
import { createBrushedMetalTexture, createGripBumpTexture } from './proceduralTextures';
import {
  playFilmUnrollSound,
  playFocusTickSound,
  playShutterClickSound,
} from '../../utils/introAudio';

export const INTRO_DURATION_SEC = 5.85;

export default function StudioCameraScene({
  photoUrls,
  isLiteMode,
  soundEnabled,
  isReady,
  onPhaseChange,
  onFlashUpdate,
  onComplete,
}) {
  const { scene: gltfScene } = useGLTF('/models/delight-dslr.glb');
  const { camera } = useThree();

  const cameraRootRef = useRef(null);
  const spotLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const ambientLightRef = useRef(null);
  const dofRef = useRef(null);

  const elapsedRef = useRef(0);
  const unrollProgressRef = useRef(0);
  const lastPhaseRef = useRef('');
  const soundFiredRef = useRef({ focus: false, film: false, shutter: false });
  const finishedRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const gripBumpTex = useMemo(() => createGripBumpTexture(isLiteMode ? 128 : 256), [isLiteMode]);
  const metalRoughTex = useMemo(
    () => createBrushedMetalTexture(isLiteMode ? 128 : 256),
    [isLiteMode]
  );

  useEffect(() => {
    return () => {
      gripBumpTex.dispose();
      metalRoughTex.dispose();
    };
  }, [gripBumpTex, metalRoughTex]);

  // Clone and extract named sub-parts from the original GLB
  const { dslrModel, canisterNode, focusRingNode, shutterBtnNode, apertureBlades } = useMemo(() => {
    const cloned = gltfScene.clone(true);
    let canister = null;
    let focusRing = null;
    let shutterBtn = null;
    const blades = [];

    const glassMaterial = isLiteMode
      ? new THREE.MeshStandardMaterial({
          color: 0x0d1520,
          metalness: 0.2,
          roughness: 0.04,
          transparent: true,
          opacity: 0.1,
          depthWrite: false,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0x101c2c,
          metalness: 0.04,
          roughness: 0.02,
          reflectivity: 1.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          iridescence: 0.85,
          iridescenceIOR: 1.38,
          envMapIntensity: 1.35,
          transparent: true,
          opacity: 0.08,
          depthWrite: false,
        });

    cloned.traverse((obj) => {
      if (obj.name === 'FilmCanister') {
        canister = obj;
        obj.visible = false; // Handled cleanly by FilmRollSequence
        return;
      }
      if (obj.name === 'FocusRing') {
        focusRing = obj;
      }
      if (obj.name === 'ShutterButton') {
        shutterBtn = obj;
      }
      if (obj.name.startsWith('ApertureBlade_')) {
        blades.push(obj);
      }

      if (obj.isMesh && obj.material) {
        obj.castShadow = !isLiteMode;
        obj.receiveShadow = !isLiteMode;

        const matName = obj.material.name;
        if (matName === 'OpticalGlass') {
          obj.material = glassMaterial;
          obj.castShadow = false;
        } else if (matName === 'TexturedGrip') {
          obj.material = obj.material.clone();
          obj.material.bumpMap = gripBumpTex;
          obj.material.bumpScale = 0.022;
          obj.material.roughnessMap = gripBumpTex;
          obj.material.roughness = 0.88;
        } else if (matName === 'AnodizedMetal') {
          obj.material = obj.material.clone();
          obj.material.roughnessMap = metalRoughTex;
          obj.material.metalness = 0.78;
          obj.material.roughness = 0.34;
          obj.material.envMapIntensity = 1.45;
        } else if (matName === 'BrushedChrome' || matName === 'GoldTrim') {
          obj.material = obj.material.clone();
          obj.material.envMapIntensity = 1.85;
        } else if (matName === 'ApertureSteel') {
          obj.material = obj.material.clone();
          obj.material.color.setHex(0x6c7280);
          obj.material.metalness = 0.86;
          obj.material.roughness = 0.24;
          obj.material.emissive.setHex(0x161920);
          obj.material.emissiveIntensity = 0.35;
          obj.material.envMapIntensity = 1.8;
          obj.castShadow = false;
          obj.receiveShadow = false;
        }
      }
    });

    return {
      dslrModel: cloned,
      canisterNode: canister,
      focusRingNode: focusRing,
      shutterBtnNode: shutterBtn,
      apertureBlades: blades,
    };
  }, [gltfScene, gripBumpTex, metalRoughTex, isLiteMode]);

  useFrame((_state, delta) => {
    if (!isReady || finishedRef.current) return;

    // Clamp delta so tab-switch spikes never jump past multiple steps
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    // Determine high-level story beat for subtle UI accessibility/status
    let phase = 'reveal';
    if (t >= 4.9) phase = 'brand';
    else if (t >= 4.25) phase = 'shutter';
    else if (t >= 2.95) phase = 'film';
    else if (t >= 2.0) phase = 'lens';
    else if (t >= 0.95) phase = 'rotate';

    if (phase !== lastPhaseRef.current) {
      lastPhaseRef.current = phase;
      onPhaseChange?.(phase);
    }

    // 1. Dark studio spotlight reveal (0.0s -> 1.25s)
    const lightReveal = THREE.MathUtils.smoothstep(t, 0.05, 1.25);
    if (spotLightRef.current) {
      spotLightRef.current.intensity = lightReveal * (isLiteMode ? 48 : 68);
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.smoothstep(t, 0.35, 1.4) * 22;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = lightReveal * (isLiteMode ? 0.42 : 0.22);
    }

    // 2. Camera rotation from side profile to facing viewer (0.95s -> 2.45s)
    if (cameraRootRef.current) {
      const rotProgress = THREE.MathUtils.smoothstep(t, 0.85, 2.45);
      // Slight gentle studio hover breath
      const idleBreathY = Math.sin(t * 1.4) * 0.02;
      cameraRootRef.current.rotation.y = THREE.MathUtils.lerp(-1.58, 0.0, rotProgress);
      cameraRootRef.current.rotation.x = THREE.MathUtils.lerp(0.08, 0.02, rotProgress);
      cameraRootRef.current.position.y = idleBreathY;
    }

    // 3. Lens focus ring turns & aperture blades open/close (2.0s -> 3.45s)
    if (focusRingNode) {
      const focusTurn =
        THREE.MathUtils.smoothstep(t, 1.95, 2.75) * 1.15 -
        THREE.MathUtils.smoothstep(t, 2.75, 3.45) * 0.52;
      focusRingNode.rotation.z = focusTurn;
    }

    if (t >= 2.05 && !soundFiredRef.current.focus) {
      soundFiredRef.current.focus = true;
      if (soundEnabledRef.current) playFocusTickSound();
    }

    // Aperture blades: open -> close -> open -> quick shutter snap at t=4.88
    const irisClose = THREE.MathUtils.smoothstep(t, 2.15, 2.85);
    const irisReopen = THREE.MathUtils.smoothstep(t, 2.85, 3.5);
    const shutterSnap =
      THREE.MathUtils.smoothstep(t, 4.78, 4.86) * (1 - THREE.MathUtils.smoothstep(t, 4.88, 4.98));
    const bladeCloseAmount = Math.max(irisClose * (1 - irisReopen), shutterSnap);
    const bladeAngle = THREE.MathUtils.lerp(0.06, 0.72, bladeCloseAmount);

    for (let i = 0; i < apertureBlades.length; i += 1) {
      apertureBlades[i].rotation.z = bladeAngle;
    }

    if (shutterBtnNode) {
      shutterBtnNode.position.y = 0.755 - shutterSnap * 0.032;
    }

    // 4. Film roll spins and unrolls across screen (2.95s -> 4.45s)
    if (t >= 2.95 && t <= 4.45) {
      unrollProgressRef.current = (t - 2.95) / 1.5;
    } else {
      unrollProgressRef.current = t > 4.45 ? 1 : 0;
    }

    if (t >= 3.0 && !soundFiredRef.current.film) {
      soundFiredRef.current.film = true;
      if (soundEnabledRef.current) playFilmUnrollSound();
    }

    // 5. Camera zooms smoothly into the lens (4.15s -> 4.95s)
    const approach = THREE.MathUtils.smoothstep(t, 0.9, 2.5);
    const lensZoom = THREE.MathUtils.smoothstep(t, 4.15, 4.95);

    const targetX = THREE.MathUtils.lerp(0.18, 0.08, lensZoom);
    const targetY = THREE.MathUtils.lerp(0.18, -0.04, lensZoom);
    const targetZ =
      THREE.MathUtils.lerp(5.35, 4.15, approach) - lensZoom * 2.55;

    camera.position.set(targetX, targetY, targetZ);
    const nextFov = THREE.MathUtils.lerp(36, 28, lensZoom);
    if (Math.abs(camera.fov - nextFov) > 0.001) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(0.08 * lensZoom, -0.04 * lensZoom, 0.75);

    if (dofRef.current) {
      dofRef.current.bokehScale = 1.8 + lensZoom * 2.6;
    }

    // Shutter click + White Flash at t = 4.86s
    if (t >= 4.84 && !soundFiredRef.current.shutter) {
      soundFiredRef.current.shutter = true;
      if (soundEnabledRef.current) playShutterClickSound();
    }

    if (t >= 4.82 && t <= 5.32) {
      const flashIn = THREE.MathUtils.smoothstep(t, 4.82, 4.92);
      const flashOut = 1 - THREE.MathUtils.smoothstep(t, 4.95, 5.32);
      onFlashUpdate?.(flashIn * flashOut);
    } else {
      onFlashUpdate?.(0);
    }

    // Complete sequence cleanly at 5.85s
    if (t >= INTRO_DURATION_SEC) {
      finishedRef.current = true;
      onComplete?.();
    }
  });

  return (
    <>
      <color attach="background" args={['#060505']} />
      <fog attach="fog" args={['#060505', 6.5, 16]} />

      <ambientLight ref={ambientLightRef} intensity={0} color="#f5e9d7" />

      {/* Hero Overhead Key Spotlight */}
      <spotLight
        ref={spotLightRef}
        position={[2.4, 3.8, 4.2]}
        angle={0.44}
        penumbra={0.85}
        intensity={0}
        distance={18}
        decay={1.5}
        color="#fff4e0"
        castShadow={!isLiteMode}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      {/* Warm Rim Light separating camera edges from dark velvet background */}
      <spotLight
        ref={rimLightRef}
        position={[-3.6, 2.2, -2.5]}
        angle={0.65}
        penumbra={1}
        intensity={0}
        color="#d9aa6c"
      />

      {/* Soft lens fill light so aperture blades glisten cleanly */}
      <pointLight position={[0.35, 0.3, 2.3]} intensity={3.2} distance={6} color="#ffe9c8" />

      {/* Studio Softbox Reflections (angled off-center so center glass remains crystal clear) */}
      <Environment resolution={isLiteMode ? 64 : 256} frames={1}>
        <group rotation={[0, Math.PI / 4, 0]}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#fff6e8"
            position={[2.5, 4.8, 3.2]}
            scale={[5, 1.8, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#d8ebff"
            position={[-4.5, 2.2, 2.4]}
            scale={[2.2, 3.5, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.4}
            color="#d8a867"
            position={[4.2, 1.0, 2.2]}
            scale={[2.2, 2.2, 1]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      {/* Main 3D DSLR Camera */}
      <group ref={cameraRootRef} rotation={[0.08, -1.58, 0]}>
        <primitive object={dslrModel} />
      </group>

      {/* Unrolling 35mm Film Strip with Gallery Photos */}
      <FilmRollSequence
        canisterNode={canisterNode}
        photoUrls={photoUrls}
        unrollProgressRef={unrollProgressRef}
        isLiteMode={isLiteMode}
      />

      {/* Studio Floor Reflection & Soft Shadows (desktop / capable devices) */}
      {!isLiteMode && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.92, 0]} receiveShadow>
            <planeGeometry args={[18, 18]} />
            <meshStandardMaterial color="#090808" roughness={0.62} metalness={0.35} />
          </mesh>
          <ContactShadows
            position={[0, -0.9, 0]}
            opacity={0.65}
            scale={8}
            blur={2.4}
            far={3.5}
          />
          <EffectComposer multisampling={0}>
            <DepthOfField
              ref={dofRef}
              target={[0.08, -0.04, 0.75]}
              focusRange={2.6}
              bokehScale={1.8}
            />
          </EffectComposer>
        </>
      )}
    </>
  );
}

useGLTF.preload('/models/delight-dslr.glb');

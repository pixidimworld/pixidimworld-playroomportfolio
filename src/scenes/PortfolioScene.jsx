import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { useLoader, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { EquirectangularReflectionMapping, LinearSRGBColorSpace } from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import CameraRig from '../components/CameraRig';
import SceneReadiness from '../components/SceneReadiness';

const SUNSET_ENVIRONMENT = '/hdr/sunset.exr';
const AnimatedPlane = lazy(() => import('../components/AnimatedPlane'));
const EyeMarker = lazy(() => import('../components/EyeMarker'));
const VendingMachineInteraction = lazy(() =>
  import('../components/VendingMachineInteraction')
);

function SunsetEnvironment() {
  const scene = useThree((state) => state.scene);
  const texture = useLoader(EXRLoader, SUNSET_ENVIRONMENT);

  texture.mapping = EquirectangularReflectionMapping;
  texture.colorSpace = LinearSRGBColorSpace;

  useLayoutEffect(() => {
    const previousBackground = scene.background;
    const previousEnvironment = scene.environment;

    scene.background = texture;
    scene.environment = texture;

    return () => {
      scene.background = previousBackground;
      scene.environment = previousEnvironment;
    };
  }, [scene, texture]);

  useEffect(() => () => texture.dispose(), [texture]);

  return null;
}

function PortfolioModel() {
  const { scene } = useGLTF('/models/portfolio-optimized.glb', true);

  useLayoutEffect(() => {
    scene.updateMatrixWorld(true);

    scene.traverse((child) => {
      child.matrixAutoUpdate = false;

      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [scene]);

  return <primitive object={scene} />;
}

function StaticShadowMap() {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const previousAutoUpdate = gl.shadowMap.autoUpdate;

    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();

    return () => {
      gl.shadowMap.autoUpdate = previousAutoUpdate;
      gl.shadowMap.needsUpdate = true;
    };
  }, [gl, invalidate]);

  return null;
}

export default function PortfolioScene({
  experienceActive,
  onReady,
  onProjectsOpen,
  onFortuneOpen,
}) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight
        castShadow
        intensity={0.9}
        position={[4, 6, 3]}
        shadow-mapSize-width={100}
        shadow-mapSize-height={100}
      />
      <pointLight
        color="#d36206"
        power={25}
        position={[-1.142, 1.38, 5.952]}
        distance={3}
        decay={2}
      />
      <Suspense fallback={null}>
        <SunsetEnvironment />
        <PortfolioModel />
        <StaticShadowMap />
        <SceneReadiness onReady={onReady} />
      </Suspense>
      {experienceActive ? (
        <Suspense fallback={null}>
          <AnimatedPlane active />
          <EyeMarker onActivate={onProjectsOpen} />
          <VendingMachineInteraction onActivate={onFortuneOpen} />
        </Suspense>
      ) : null}
      <CameraRig />
    </>
  );
}

useGLTF.preload('/models/portfolio-optimized.glb', true);
useLoader.preload(EXRLoader, SUNSET_ENVIRONMENT);

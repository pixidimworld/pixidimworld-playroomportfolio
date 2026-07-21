import { Suspense, useEffect, useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import CameraRig from '../components/CameraRig';
import AnimatedPlane from '../components/AnimatedPlane';
import EyeMarker from '../components/EyeMarker';
import SceneReadiness from '../components/SceneReadiness';

function PortfolioModel() {
  const { scene } = useGLTF('/models/portfolio-optimized.glb', true);

  useLayoutEffect(() => {
    scene.traverse((child) => {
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
        <Environment files="/hdr/sunset.exr" background />
        <PortfolioModel />
        <AnimatedPlane active={experienceActive} />
        <EyeMarker onActivate={onProjectsOpen} />
        <StaticShadowMap />
        <SceneReadiness onReady={onReady} />
      </Suspense>
      <CameraRig />
    </>
  );
}

useGLTF.preload('/models/portfolio-optimized.glb', true);
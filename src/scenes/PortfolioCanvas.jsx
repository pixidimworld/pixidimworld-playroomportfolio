import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  CAMERA_DEFAULT_STATE,
  CAMERA_MOBILE_BREAKPOINT,
} from '../constants/camera';
import PortfolioScene from './PortfolioScene';

export default function PortfolioCanvas({
  experienceActive,
  onReady,
  onProjectsOpen,
  onFortuneOpen,
}) {
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    window.innerWidth < CAMERA_MOBILE_BREAKPOINT
  );

  useEffect(() => {
    const query = window.matchMedia(
      '(max-width: ' + (CAMERA_MOBILE_BREAKPOINT - 1) + 'px)'
    );
    const handleChange = (event) => setIsMobileViewport(event.matches);

    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return (
    <Canvas
      camera={{
        position: CAMERA_DEFAULT_STATE.initialPosition,
        fov: CAMERA_DEFAULT_STATE.fov,
        near: CAMERA_DEFAULT_STATE.near,
        far: CAMERA_DEFAULT_STATE.far,
      }}
      dpr={isMobileViewport ? 1 : [1, 1.25]}
      frameloop="demand"
      gl={{ powerPreference: 'high-performance' }}
      shadows
    >
      <PortfolioScene
        experienceActive={experienceActive}
        onReady={onReady}
        onProjectsOpen={onProjectsOpen}
        onFortuneOpen={onFortuneOpen}
      />
    </Canvas>
  );
}

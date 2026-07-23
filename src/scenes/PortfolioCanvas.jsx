import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  CAMERA_DEFAULT_STATE,
  CAMERA_MOBILE_BREAKPOINT,
} from '../constants/camera';
import PortfolioScene from './PortfolioScene';

const MOBILE_HIGH_DPR = 1.15;
const MOBILE_FALLBACK_DPR = 1;
const MOBILE_DPR_WARMUP_SECONDS = 2;
const MOBILE_DPR_SAMPLE_SECONDS = 1;
const MOBILE_DPR_MIN_FPS = 54;

function MobileDprGuard({ active }) {
  const setDpr = useThree((state) => state.setDpr);
  const qualityRef = useRef('high');
  const sampleRef = useRef({ warmup: 0, elapsed: 0, frames: 0 });

  useEffect(() => {
    qualityRef.current = 'high';
    sampleRef.current.warmup = 0;
    sampleRef.current.elapsed = 0;
    sampleRef.current.frames = 0;

    if (active) setDpr(MOBILE_HIGH_DPR);
  }, [active, setDpr]);

  useFrame((_, delta) => {
    if (!active || qualityRef.current === 'fallback') return;

    const sample = sampleRef.current;
    const frameDelta = Math.min(delta, 0.1);
    if (sample.warmup < MOBILE_DPR_WARMUP_SECONDS) {
      sample.warmup += frameDelta;
      return;
    }

    sample.elapsed += frameDelta;
    sample.frames += 1;

    if (sample.elapsed < MOBILE_DPR_SAMPLE_SECONDS) return;

    const fps = sample.frames / sample.elapsed;
    if (fps < MOBILE_DPR_MIN_FPS) {
      qualityRef.current = 'fallback';
      setDpr(MOBILE_FALLBACK_DPR);
      return;
    }

    sample.elapsed = 0;
    sample.frames = 0;
  });

  return null;
}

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

  const mobileDpr = Math.min(window.devicePixelRatio, MOBILE_HIGH_DPR);

  return (
    <Canvas
      camera={{
        position: CAMERA_DEFAULT_STATE.initialPosition,
        fov: CAMERA_DEFAULT_STATE.fov,
        near: CAMERA_DEFAULT_STATE.near,
        far: CAMERA_DEFAULT_STATE.far,
      }}
      dpr={isMobileViewport ? mobileDpr : [1, 1.25]}
      frameloop="demand"
      gl={{ powerPreference: 'high-performance' }}
      shadows
    >
      <MobileDprGuard active={isMobileViewport && experienceActive} />
      <PortfolioScene
        experienceActive={experienceActive}
        onReady={onReady}
        onProjectsOpen={onProjectsOpen}
        onFortuneOpen={onFortuneOpen}
      />
    </Canvas>
  );
}

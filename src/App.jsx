import { lazy, Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import AudioController from './audio/AudioController';
import BrandHeader from './components/BrandHeader';
import BottomNavigation from './components/BottomNavigation';
import LoadingScreen from './components/LoadingScreen';
import WelcomeScreen from './components/WelcomeScreen';
import { CAMERA_DEFAULT_STATE } from './constants/camera';
import PortfolioScene from './scenes/PortfolioScene';

const loadProjectsTransition = () => import('./projects/ProjectsTransition');
const ProjectsTransition = lazy(loadProjectsTransition);

export default function App() {
  const [sceneReady, setSceneReady] = useState(false);
  const [loaderComplete, setLoaderComplete] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [projectsStage, setProjectsStage] = useState('closed');

  useEffect(() => {
    if (!hasEntered) return undefined;

    const preloadProjects = () => loadProjectsTransition();
    if ('requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(preloadProjects, {
        timeout: 3000,
      });
      return () => window.cancelIdleCallback(idleId);
    }

    const timer = window.setTimeout(preloadProjects, 1500);
    return () => window.clearTimeout(timer);
  }, [hasEntered]);

  return (
    <main className="app-shell">
      <AudioController />
      <div
        className={'scene-stage' + (hasEntered ? ' scene-stage--entered' : '')}
        aria-hidden={!hasEntered}
      >
        <Canvas
          camera={{
            position: CAMERA_DEFAULT_STATE.initialPosition,
            fov: CAMERA_DEFAULT_STATE.fov,
            near: CAMERA_DEFAULT_STATE.near,
            far: CAMERA_DEFAULT_STATE.far
          }}
          dpr={[1, 1.25]}
          frameloop="demand"
          gl={{ powerPreference: 'high-performance' }}
          shadows
        >
          <PortfolioScene
            experienceActive={hasEntered}
            onReady={setSceneReady}
            onProjectsOpen={() => setProjectsStage('intro')}
          />
        </Canvas>
      </div>
      <LoadingScreen
        sceneReady={sceneReady}
        onComplete={setLoaderComplete}
      />
      {loaderComplete && !hasEntered ? (
        <WelcomeScreen onEnter={() => setHasEntered(true)} />
      ) : null}
      {hasEntered ? <BrandHeader /> : null}
      {hasEntered ? <BottomNavigation /> : null}
      {hasEntered && projectsStage === 'intro' ? (
        <Suspense fallback={null}>
          <ProjectsTransition
            stage={projectsStage}
            onBack={() => setProjectsStage('closed')}
          />
        </Suspense>
      ) : null}
    </main>
  );
}

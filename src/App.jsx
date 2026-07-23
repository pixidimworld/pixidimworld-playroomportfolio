import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import AudioController from './audio/AudioController';
import BrandHeader from './components/BrandHeader';
import LoadingScreen from './components/LoadingScreen';
import WelcomeScreen from './components/WelcomeScreen';

const loadProjectsTransition = () => import('./projects/ProjectsTransition');
const BottomNavigation = lazy(() => import('./components/BottomNavigation'));
const ProjectsTransition = lazy(loadProjectsTransition);
const FortuneModal = lazy(() => import('./components/FortuneModal'));
const PortfolioCanvas = lazy(() => import('./scenes/PortfolioCanvas'));

const FORTUNES = [
  "I'm a creative developer who loves art and design.",
  "I'm passionate about 2D art, 3D art, animation, and creative development.",
  "I'm passionate, goal-driven, and always creating something new.",
];

function shuffleFortunes(previousFortune) {
  const fortunes = [...FORTUNES];
  for (let index = fortunes.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [fortunes[index], fortunes[randomIndex]] = [fortunes[randomIndex], fortunes[index]];
  }

  if (fortunes.length > 1 && fortunes.at(-1) === previousFortune) {
    [fortunes[0], fortunes[fortunes.length - 1]] = [
      fortunes[fortunes.length - 1],
      fortunes[0],
    ];
  }

  return fortunes;
}

export default function App() {
  const [sceneReady, setSceneReady] = useState(false);
  const [loaderComplete, setLoaderComplete] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [projectsStage, setProjectsStage] = useState('closed');
  const [activeFortune, setActiveFortune] = useState(null);
  const remainingFortunesRef = useRef([]);
  const previousFortuneRef = useRef(null);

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

  const openFortune = useCallback(() => {
    if (remainingFortunesRef.current.length === 0) {
      remainingFortunesRef.current = shuffleFortunes(previousFortuneRef.current);
    }

    const fortune = remainingFortunesRef.current.pop();
    previousFortuneRef.current = fortune;
    setActiveFortune(fortune);
  }, []);

  return (
    <main className="app-shell">
      <AudioController />
      <div
        className={'scene-stage' + (hasEntered ? ' scene-stage--entered' : '')}
        aria-hidden={!hasEntered}
      >
        <Suspense fallback={null}>
          <PortfolioCanvas
            experienceActive={hasEntered && projectsStage === 'closed'}
            onReady={setSceneReady}
            onProjectsOpen={() => setProjectsStage('intro')}
            onFortuneOpen={openFortune}
          />
        </Suspense>
      </div>
      <LoadingScreen
        sceneReady={sceneReady}
        onComplete={setLoaderComplete}
      />
      {loaderComplete && !hasEntered ? (
        <WelcomeScreen onEnter={() => setHasEntered(true)} />
      ) : null}
      {hasEntered ? <BrandHeader /> : null}
      {hasEntered ? (
        <Suspense fallback={null}>
          <BottomNavigation />
        </Suspense>
      ) : null}
      {hasEntered && projectsStage === 'intro' ? (
        <Suspense fallback={null}>
          <ProjectsTransition
            stage={projectsStage}
            onBack={() => setProjectsStage('closed')}
          />
        </Suspense>
      ) : null}
      {activeFortune ? (
        <Suspense fallback={null}>
          <FortuneModal
            fortune={activeFortune}
            onClosed={() => setActiveFortune(null)}
          />
        </Suspense>
      ) : null}
    </main>
  );
}

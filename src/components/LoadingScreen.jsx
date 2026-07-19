import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';

const MINIMUM_LOAD_TIME = 15000;
const LONG_WAIT_TIME = 30000;
const EXIT_DURATION = 900;

export default function LoadingScreen({ sceneReady, onComplete }) {
  const active = useProgress((state) => state.active);
  const assetProgress = useProgress((state) => state.progress);
  const startedAt = useRef(performance.now());
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isLongWait, setIsLongWait] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!isVisible) {
      return undefined;
    }

    let animationFrame;

    const updateProgress = (now) => {
      const elapsed = now - startedAt.current;
      const timedProgress = Math.min(99, (elapsed / MINIMUM_LOAD_TIME) * 99);
      let readinessCeiling = Math.max(4, assetProgress * 0.9);

      if (!active && assetProgress >= 100) {
        readinessCeiling = sceneReady ? 99 : 96;
      }

      const nextProgress =
        sceneReady && !active && elapsed >= MINIMUM_LOAD_TIME
          ? 100
          : Math.floor(Math.min(timedProgress, readinessCeiling));

      setDisplayProgress((current) =>
        current === nextProgress ? current : nextProgress
      );
      setIsLongWait(elapsed >= LONG_WAIT_TIME && nextProgress < 100);

      if (nextProgress < 100) {
        animationFrame = requestAnimationFrame(updateProgress);
      }
    };

    animationFrame = requestAnimationFrame(updateProgress);

    return () => cancelAnimationFrame(animationFrame);
  }, [active, assetProgress, isVisible, sceneReady]);

  useEffect(() => {
    if (displayProgress !== 100) {
      return undefined;
    }

    setIsLeaving(true);
    const timeout = window.setTimeout(() => {
      setIsVisible(false);
      onComplete(true);
    }, EXIT_DURATION);

    return () => window.clearTimeout(timeout);
  }, [displayProgress, onComplete]);

  useEffect(() => {
    if (!isVisible) {
      return undefined;
    }

    const blockPointerNavigation = (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const blockArrowNavigation = (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    window.addEventListener('wheel', blockPointerNavigation, {
      capture: true,
      passive: false
    });
    window.addEventListener('touchmove', blockPointerNavigation, {
      capture: true,
      passive: false
    });
    window.addEventListener('keydown', blockArrowNavigation, true);

    return () => {
      window.removeEventListener('wheel', blockPointerNavigation, true);
      window.removeEventListener('touchmove', blockPointerNavigation, true);
      window.removeEventListener('keydown', blockArrowNavigation, true);
    };
  }, [isVisible]);

  if (!isVisible) {
    return null;
  }

  return (
    <section
      className={`loading-screen${isLeaving ? ' loading-screen--leaving' : ''}`}
      aria-label="Preparing 3D portfolio"
      aria-live="polite"
    >
      <div className="loading-screen__content">
        <p className="loading-screen__label">Loading....</p>
        <div
          className="loading-screen__progress"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={displayProgress}
        >
          <span>{String(displayProgress).padStart(2, '0')}</span>
          <small>%</small>
        </div>
        <div className="loading-screen__track" aria-hidden="true">
          <span style={{ '--loading-progress': displayProgress / 100 }} />
        </div>
        <p className="loading-screen__status">
          {isLongWait
            ? 'Hold on tight, the scene is still loading \u{1F60A}'
            : 'Preparing the scene for a smooth experience'}
        </p>
      </div>
    </section>
  );
}

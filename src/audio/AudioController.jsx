import { useEffect } from 'react';
import { getAudioManager } from './AudioManager';

export default function AudioController() {
  useEffect(() => {
    const manager = getAudioManager();

    const handleClick = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      if (target.closest('.welcome-card button')) {
        manager.startExperience();
        return;
      }

      const control = target.closest(
        'button, a[href], input, select, textarea, summary, [role="button"], [role="link"]'
      );
      if (!control) return;

      const shouldRetryMusic = manager.pendingPlayback;
      if (shouldRetryMusic && manager.started && manager.enabled) manager.play();
      manager.playClick();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) manager.handleHidden();
      else manager.handleVisible();
    };

    const handlePageExit = () => manager.handlePageExit();

    document.addEventListener('click', handleClick, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageExit);
    window.addEventListener('beforeunload', handlePageExit);

    return () => {
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageExit);
      window.removeEventListener('beforeunload', handlePageExit);
    };
  }, []);

  return null;
}
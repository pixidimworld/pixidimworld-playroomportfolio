import { useEffect, useRef, useState } from 'react';

const EXIT_DURATION = 650;

export default function WelcomeScreen({ onEnter }) {
  const buttonRef = useRef(null);
  const exitTimeout = useRef(null);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });

    const blockNavigation = (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const blockArrowNavigation = (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        blockNavigation(event);
      }
    };

    window.addEventListener('wheel', blockNavigation, {
      capture: true,
      passive: false
    });
    window.addEventListener('touchmove', blockNavigation, {
      capture: true,
      passive: false
    });
    window.addEventListener('keydown', blockArrowNavigation, true);

    return () => {
      window.removeEventListener('wheel', blockNavigation, true);
      window.removeEventListener('touchmove', blockNavigation, true);
      window.removeEventListener('keydown', blockArrowNavigation, true);
      window.clearTimeout(exitTimeout.current);
    };
  }, []);

  const handleEnter = () => {
    if (isLeaving) {
      return;
    }

    setIsLeaving(true);
    exitTimeout.current = window.setTimeout(onEnter, EXIT_DURATION);
  };

  return (
    <section
      className={`welcome-screen${isLeaving ? ' welcome-screen--leaving' : ''}`}
      aria-label="Portfolio introduction"
    >
      <div className="welcome-card" role="dialog" aria-modal="true">
        <span className="welcome-card__eyebrow">Player one, ready?</span>
        <h1>Welcome to my portfolio</h1>
        <p className="welcome-card__instruction welcome-card__instruction--desktop">
          Use your mouse wheel or the Up and Down Arrow keys to move through the playhouse.
        </p>
        <p className="welcome-card__instruction welcome-card__instruction--touch">
          Swipe left to move forward and swipe right to move back.
        </p>
        <button ref={buttonRef} type="button" onClick={handleEnter}>
          Enter now
        </button>
      </div>
    </section>
  );
}
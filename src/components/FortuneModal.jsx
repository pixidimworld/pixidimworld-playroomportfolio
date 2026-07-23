import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function FortuneModal({ fortune, onClosed }) {
  const modalRef = useRef(null);
  const cardRef = useRef(null);
  const leftCookieRef = useRef(null);
  const rightCookieRef = useRef(null);
  const cookieRef = useRef(null);
  const paperSlipRef = useRef(null);
  const messageRef = useRef(null);
  const messageTextRef = useRef(null);
  const closeButtonRef = useRef(null);
  const isClosingRef = useRef(false);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(modalRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25 })
        .fromTo(
          cardRef.current,
          { opacity: 0, scale: 0.88, y: 24 },
          { opacity: 1, scale: 1, y: 0, duration: 0.45 },
          0.05,
        )
        .fromTo(
          leftCookieRef.current,
          { x: 0, rotation: 0 },
          { x: -18, rotation: -9, duration: 0.58 },
          0.38,
        )
        .fromTo(
          rightCookieRef.current,
          { x: 0, rotation: 0 },
          { x: 18, rotation: 9, duration: 0.58 },
          0.38,
        )
        .fromTo(
          paperSlipRef.current,
          { opacity: 0, y: 0, scaleY: 0.68 },
          { opacity: 1, y: -38, scaleY: 1, duration: 0.62 },
          0.58,
        )
        .fromTo(
          messageRef.current,
          { opacity: 0, y: -74, scaleX: 0.28, scaleY: 0.2 },
          {
            opacity: 1,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            duration: 0.68,
            ease: 'back.out(1.15)',
          },
          0.98,
        )
        .to(
          cookieRef.current,
          {
            opacity: 0,
            scale: 0.84,
            height: 0,
            marginTop: 0,
            marginBottom: 0,
            duration: 0.5,
            ease: 'power2.inOut',
          },
          1.02,
        )
        .fromTo(
          messageTextRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.34 },
          1.42,
        );
    }, modalRef);

    closeButtonRef.current?.focus({ preventScroll: true });
    return () => context.revert();
  }, []);

  const close = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    gsap.timeline({ onComplete: onClosed })
      .to(cardRef.current, {
        opacity: 0,
        scale: 0.94,
        y: 12,
        duration: 0.25,
        ease: 'power2.in',
      })
      .to(modalRef.current, { opacity: 0, duration: 0.2 }, '<0.05');
  }, [onClosed]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [close]);

  return (
    <div
      ref={modalRef}
      className="fortune-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section
        ref={cardRef}
        className="fortune-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fortune-title"
        aria-describedby="fortune-message"
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="fortune-card__close"
          aria-label="Close fortune"
          onClick={close}
        >
          &times;
        </button>
        <p className="fortune-card__eyebrow">A little fact about me</p>
        <h2 id="fortune-title">Your fortune</h2>
        <div ref={cookieRef} className="fortune-cookie" aria-hidden="true">
          <svg viewBox="0 0 240 140" focusable="false">
            <g ref={paperSlipRef} className="fortune-cookie__paper">
              <rect x="84" y="58" width="72" height="54" rx="6" />
              <path d="M96 75h48M96 88h38" />
            </g>
            <g ref={leftCookieRef} className="fortune-cookie__half fortune-cookie__half--left">
              <path d="M120 68C110 29 87 12 58 17 29 22 13 45 21 72c8 25 31 40 62 40l23-24c7-8 11-15 14-20Z" />
              <path d="M39 59C50 36 76 27 99 42" />
            </g>
            <g ref={rightCookieRef} className="fortune-cookie__half fortune-cookie__half--right">
              <path d="M120 68c12-40 36-57 65-49 29 8 43 35 32 64-10 27-36 44-67 39l-16-31c-5-10-10-18-14-23Z" />
              <path d="M141 42c24-15 51-3 61 20" />
            </g>
          </svg>
        </div>
        <p ref={messageRef} id="fortune-message" className="fortune-card__message">
          <span ref={messageTextRef}>{fortune}</span>
        </p>
      </section>
    </div>
  );
}

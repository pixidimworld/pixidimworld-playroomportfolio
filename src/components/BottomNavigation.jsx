import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { gsap } from 'gsap';
import { getAudioManager } from '../audio/AudioManager';
import AccordionList from './AccordionList';

const ABOUT_SECTIONS = [
  { title: 'About This Website', content: 'This portfolio is a cinematic interactive 3D experience created to showcase my creative work and technical skills.' },
  { title: 'How It Was Built', content: 'The environment was created in Blender, exported as a GLB, and integrated into React with Three.js through React Three Fiber. GSAP animations, custom camera movement, shaders, optimized lighting, and responsive UI complete the experience.' },
  { title: 'Creative Vision', content: 'The goal is to combine storytelling, interactive 3D experiences, and modern web development into immersive portfolio websites.' }
];

const SERVICES_SECTIONS = [
  { title: 'Creative Development', content: 'Building immersive interactive web experiences that combine design, animation, storytelling, and performance.' },
  { title: 'Front-End Development', content: 'Developing responsive, modern websites using React, JavaScript, HTML, CSS, GSAP, and Three.js.' },
  { title: '3D Web Design', content: 'Creating cinematic websites with Blender, WebGL, custom camera systems, lighting, shaders, optimized assets, and interactive environments.' }
];

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
  { id: 'sound', label: 'Sound' }
];

const SOCIAL_LINKS = [
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/pixidimworld/' },
  { id: 'threads', label: 'Threads', href: 'https://www.threads.net/@pixidimworld' },
  { id: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@pixidimworld' },
  { id: 'reddit', label: 'Reddit', href: 'https://www.reddit.com/user/pixidimworld/' }
];

function SocialIcon({ id }) {
  if (id === 'instagram') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>;
  if (id === 'threads') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 9.6c-.5-3.1-2.5-5-5.6-5-4 0-6.4 2.8-6.4 7.4 0 4.7 2.4 7.4 6.5 7.4 3.5 0 5.8-1.8 5.8-4.6 0-2.5-1.9-4-4.8-4-2.5 0-4.1 1.2-4.1 3 0 1.5 1.2 2.5 2.9 2.5 2.9 0 4.9-2.2 4.9-5.5" /></svg>;
  if (id === 'youtube') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="4" /><path d="m10 9 5 3-5 3V9Z" /></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7" /><circle cx="9.5" cy="12.5" r="1" /><circle cx="14.5" cy="12.5" r="1" /><path d="M9 15.5c1.8 1.2 4.2 1.2 6 0M16 7l1-3 3 1" /></svg>;
}

function NavigationIcon({ id, muted = false }) {
  if (id === 'about') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20c.6-4 2.8-6 6.5-6s5.9 2 6.5 6" /></svg>;
  }
  if (id === 'services') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.8 5.2 4 4-9.6 9.6-4.8.8.8-4.8 9.6-9.6Z" /><path d="m12.8 7.2 4 4M6.8 13.2l4 4" /></svg>;
  }
  if (id === 'contact') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4.5 7 7.5 6 7.5-6" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10v4h4l5 4V6L9 10H5Z" />{muted ? <path d="M4 4l16 16" /> : <path d="M17 9c1.6 1.7 1.6 4.3 0 6" />}</svg>;
}

export default function BottomNavigation() {
  const audioManager = getAudioManager();
  const audioState = useSyncExternalStore(
    audioManager.subscribe,
    audioManager.getSnapshot,
    audioManager.getSnapshot
  );
  const popupRef = useRef(null);
  const popupContentRef = useRef(null);
  const [activePanel, setActivePanel] = useState(null);
  const isMuted = !audioState.enabled;

  useLayoutEffect(() => {
    if (!popupRef.current) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tween = gsap.fromTo(
      popupRef.current,
      { autoAlpha: 0, y: 28, scale: 0.96 },
      { autoAlpha: 1, y: 0, scale: 1, duration: reduceMotion ? 0 : 0.38, ease: 'power3.out' }
    );
    return () => tween.kill();
  }, [activePanel]);

  useEffect(() => {
    const element = popupContentRef.current;
    if (!element) return undefined;

    const handleWheel = (event) => {
      event.stopPropagation();
      const atTop = element.scrollTop <= 0 && event.deltaY < 0;
      const atBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 1 && event.deltaY > 0;
      if (atTop || atBottom) event.preventDefault();
    };
    const handleTouchMove = (event) => event.stopPropagation();

    element.addEventListener('wheel', handleWheel, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      element.removeEventListener('wheel', handleWheel);
      element.removeEventListener('touchmove', handleTouchMove);
    };
  }, [activePanel]);

  const closePanel = (nextPanel = null) => {
    if (!activePanel || !popupRef.current) {
      setActivePanel(nextPanel);
      return;
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(popupRef.current, {
      autoAlpha: 0,
      y: 24,
      scale: 0.96,
      duration: reduceMotion ? 0 : 0.24,
      ease: 'power2.in',
      onComplete: () => setActivePanel(nextPanel)
    });
  };

  const handleNavigation = (id) => {
    if (id === 'sound') {
      audioManager.toggle();
      return;
    }
    closePanel(activePanel === id ? null : id);
  };

  const handlePopupKeyDown = (event) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
      event.stopPropagation();
    }
  };

  return (
    <div className="global-ui-bottom">
      {activePanel ? (
        <section ref={popupRef} className="navigation-popup" role="dialog" aria-labelledby="navigation-popup-title">
          <header className="navigation-popup__header">
            <h2 id="navigation-popup-title">{NAV_ITEMS.find((item) => item.id === activePanel)?.label}</h2>
            <button type="button" aria-label="Close panel" onClick={() => closePanel()}>&times;</button>
          </header>
          <div
            ref={popupContentRef}
            className="navigation-popup__content"
            tabIndex="0"
            onKeyDown={handlePopupKeyDown}
          >
            {activePanel === 'about' ? <AccordionList sections={ABOUT_SECTIONS} /> : null}
            {activePanel === 'services' ? <AccordionList sections={SERVICES_SECTIONS} /> : null}
            {activePanel === 'contact' ? (
              <div className="contact-panel">
                <p className="contact-panel__brand">PIXIDIMWORLD</p>
                <p className="contact-panel__handle">@pixidimworld</p>
                <div className="contact-panel__links">
                  {SOCIAL_LINKS.map((social) => (
                    <a key={social.id} href={social.href} target="_blank" rel="noreferrer">
                      <SocialIcon id={social.id} />
                      <span>{social.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
      <nav className="bottom-navigation" aria-label="Portfolio navigation">
        {NAV_ITEMS.map((item) => (
          <button key={item.id} type="button" className={`navigation-button${activePanel === item.id ? ' navigation-button--active' : ''}${item.id === 'sound' && isMuted ? ' navigation-button--muted' : ''}`} aria-label={item.label} aria-pressed={item.id === 'sound' ? isMuted : activePanel === item.id} title={item.id === 'sound' ? (isMuted ? 'Sound muted' : 'Sound ready') : item.label} onClick={() => handleNavigation(item.id)}>
            <NavigationIcon id={item.id} muted={item.id === 'sound' && isMuted} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
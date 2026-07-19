import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const PROJECTS_COPY = [
  'PROJECTS IN MOTION',
  'A CURATED PLAYGROUND OF DIGITAL STORIES',
  'IMMERSIVE WORLDS AND CREATIVE CODE',
  'SCROLL TO EXPLORE THE WORK',
];

const GEOMETRY_VARIANTS = ['ring', 'diamond', 'orbit', 'cross'];

const PROJECTS = [
  {
    number: '01',
    title: 'Explore Maze Gallery',
    description:
      'An immersive maze experience that turns exploration into a playful digital journey.',
    image: '/projects/project1.png',
    url: 'https://pixidimworldmazegall.netlify.app',
    theme: 'white',
  },
  {
    number: '02',
    title: 'Discover Pixi Donuts',
    description:
      'A colorful product experience serving playful interactions with a polished storefront feel.',
    image: '/projects/project2.png',
    url: 'https://pixidonuts.netlify.app',
    theme: 'lavender',
  },
  {
    number: '03',
    title: 'Meet Pixi Pixby',
    description:
      'A character-led creative experience blending personality, motion, and responsive web design.',
    image: '/projects/project3.png',
    url: 'https://pixi-pixby.vercel.app',
    theme: 'white',
  },
  {
    number: '04',
    title: 'Visit Jamini Systems',
    description:
      'A focused business platform presenting technology services with clarity and confidence.',
    image: '/projects/project4.png',
    url: 'https://jaminisystems.com.ng',
    theme: 'lavender',
  },
  {
    number: '05',
    title: 'Open Pixi 3D Menu',
    description:
      'An interactive 3D menu concept that makes browsing feel tactile, spatial, and memorable.',
    image: '/projects/project5.png',
    url: 'https://pixi3dmenu.netlify.app',
    theme: 'white',
  },
];

function RocketIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.5 4.5c2.2-1.4 4.2-1.5 5-1.4.1.8 0 2.8-1.4 5l-4.2 6.4-4.7-4.7 6.4-4.3Z" />
      <path d="m9.7 8.7-3.8.7-2.4 2.4 5.1.7M15.3 14.3l-.7 3.8-2.4 2.4-.7-5.1M8.2 15.8l-2.7 2.7M5.8 14.2l-2.3 2.3" />
      <circle cx="15.3" cy="8.7" r="1.6" />
    </svg>
  );
}

export default function ProjectsTransition({ onBack, stage = 'intro' }) {
  const rootRef = useRef(null);
  const scrollerRef = useRef(null);
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const textRef = useRef(null);
  const helperRef = useRef(null);
  const showcaseRef = useRef(null);
  const lastHorizontalScrollRef = useRef(0);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const scroller = scrollerRef.current;
    const section = sectionRef.current;
    const track = trackRef.current;
    const text = textRef.current;
    const helper = helperRef.current;
    const panels = gsap.utils.toArray('.project-panel', root);
    let split;

    const context = gsap.context(() => {
      const shutterTimeline = gsap.timeline({
        onComplete: () => {
          scroller.focus({ preventScroll: true });
          ScrollTrigger.refresh();
        },
      });

      shutterTimeline
        .fromTo(
          '.projects-shutter--top',
          { yPercent: -100 },
          { yPercent: 0, duration: 0.52, ease: 'power3.inOut' },
          0,
        )
        .fromTo(
          '.projects-shutter--bottom',
          { yPercent: 100 },
          { yPercent: 0, duration: 0.52, ease: 'power3.inOut' },
          0,
        )
        .set(scroller, { autoAlpha: 1 })
        .to(
          '.projects-shutter--top',
          { yPercent: -100, duration: 0.46, ease: 'power3.inOut' },
          0.58,
        )
        .to(
          '.projects-shutter--bottom',
          { yPercent: 100, duration: 0.46, ease: 'power3.inOut' },
          0.58,
        );

      const scrollTween = gsap.to(track, {
        x: () => -Math.max(0, track.scrollWidth - window.innerWidth * 0.9),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          scroller,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      const phrases = text.querySelectorAll('.projects-horizontal__phrase');
      const shapes = text.querySelectorAll('.projects-geometry');

      split = SplitText.create(phrases, { type: 'chars,words' });
      split.words.forEach((word) => gsap.set(word, { marginRight: '0.22em' }));
      split.chars.forEach((char) => {
        gsap.from(char, {
          yPercent: gsap.utils.random(-180, 180),
          rotation: gsap.utils.random(-18, 18),
          ease: 'back.out(1.2)',
          scrollTrigger: {
            trigger: char,
            containerAnimation: scrollTween,
            start: 'left 100%',
            end: 'left 42%',
            scrub: 1,
          },
        });
      });

      shapes.forEach((shape, index) => {
        gsap.fromTo(
          shape,
          {
            yPercent: index % 2 === 0 ? -55 : 55,
            rotation: index % 2 === 0 ? -90 : 90,
          },
          {
            yPercent: index % 2 === 0 ? 55 : -55,
            rotation: index % 2 === 0 ? 180 : -180,
            ease: 'none',
            scrollTrigger: {
              trigger: shape,
              containerAnimation: scrollTween,
              start: 'left 100%',
              end: 'right 0%',
              scrub: 1,
            },
          },
        );
      });

      gsap.to(helper, {
        autoAlpha: 0,
        y: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          scroller,
          start: 'top top',
          end: '+=320',
          scrub: true,
        },
      });

      panels.forEach((panel, index) => {
        const content = panel.querySelector('.project-panel__inner');

        gsap.set(panel, { zIndex: index + 1 });
        gsap.fromTo(
          content,
          { y: 54, autoAlpha: 0.35 },
          {
            y: 0,
            autoAlpha: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              scroller,
              start: 'top 88%',
              end: 'top 28%',
              scrub: 1,
            },
          },
        );

        ScrollTrigger.create({
          trigger: panel,
          scroller,
          start: 'top top',
          end: () => '+=' + Math.max(panel.offsetHeight, window.innerHeight),
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
        });
      });
    }, root);

    return () => {
      split?.revert();
      context.revert();
    };
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const section = sectionRef.current;
    const stopPropagation = (event) => event.stopPropagation();
    const getHorizontalEnd = () =>
      section.offsetTop + section.offsetHeight - scroller.clientHeight;

    const rememberHorizontalPosition = () => {
      const horizontalEnd = getHorizontalEnd();
      if (scroller.scrollTop <= horizontalEnd + 2) {
        lastHorizontalScrollRef.current = Math.min(
          scroller.scrollTop,
          horizontalEnd,
        );
      }
    };

    const handleKeyDown = (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

      event.preventDefault();
      event.stopPropagation();
      scroller.scrollBy({
        top: event.key === 'ArrowDown' ? 240 : -240,
        behavior: 'smooth',
      });
    };

    scroller.addEventListener('scroll', rememberHorizontalPosition, {
      passive: true,
    });
    scroller.addEventListener('wheel', stopPropagation, { passive: true });
    scroller.addEventListener('touchmove', stopPropagation, { passive: true });
    scroller.addEventListener('keydown', handleKeyDown);

    return () => {
      scroller.removeEventListener('scroll', rememberHorizontalPosition);
      scroller.removeEventListener('wheel', stopPropagation);
      scroller.removeEventListener('touchmove', stopPropagation);
      scroller.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleBackClick = () => {
    const scroller = scrollerRef.current;
    const section = sectionRef.current;
    const showcase = showcaseRef.current;
    const horizontalEnd =
      section.offsetTop + section.offsetHeight - scroller.clientHeight;

    if (scroller.scrollTop >= showcase.offsetTop - 2) {
      scroller.scrollTo({
        top: lastHorizontalScrollRef.current || horizontalEnd,
        behavior: 'smooth',
      });
      return;
    }

    onBack();
  };

  return (
    <section
      ref={rootRef}
      className="projects-experience"
      data-stage={stage}
      aria-label="Projects experience"
    >
      <button
        type="button"
        className="projects-back"
        aria-label="Back"
        onClick={handleBackClick}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m14.5 5-7 7 7 7" />
          <path d="M8 12h11" />
        </svg>
        <span>Back</span>
      </button>
      <div className="projects-shutter projects-shutter--top" aria-hidden="true" />
      <div className="projects-shutter projects-shutter--bottom" aria-hidden="true" />
      <div ref={scrollerRef} className="projects-scroll" tabIndex="-1">
        <section ref={sectionRef} className="projects-horizontal">
          <div className="projects-horizontal__viewport">
            <p ref={helperRef} className="projects-scroll-helper">
              Scroll to explore &rarr;
            </p>
            <div ref={trackRef} className="projects-horizontal__track">
              <div ref={textRef} className="projects-horizontal__message">
                {PROJECTS_COPY.map((phrase, index) => (
                  <div key={phrase} className="projects-horizontal__segment">
                    <h2 className="projects-horizontal__phrase heading-xl">
                      {phrase}
                    </h2>
                    <span
                      className={
                        'projects-geometry projects-geometry--' +
                        GEOMETRY_VARIANTS[index]
                      }
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div ref={showcaseRef} className="projects-showcase">
          {PROJECTS.map((project, index) => (
            <section
              key={project.number}
              className={
                'project-panel project-panel--' + project.theme
              }
              aria-labelledby={'project-title-' + project.number}
            >
              <div className="project-panel__inner">
                <div className="project-panel__copy">
                  <span className="project-panel__number">
                    Project {project.number}
                  </span>
                  <h2 id={'project-title-' + project.number}>
                    {project.title}
                  </h2>
                  <p>{project.description}</p>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>Open Project</span>
                    <RocketIcon />
                  </a>
                </div>
                <figure className="project-panel__media">
                  <img
                    src={project.image}
                    alt={project.title + ' website preview'}
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </figure>
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

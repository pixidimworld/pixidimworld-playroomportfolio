import { useCallback, useEffect, useRef } from 'react';
import { Html } from '@react-three/drei';
import { gsap } from 'gsap';
import { getAudioManager } from '../audio/AudioManager';

const VENDING_CENTER = [-1.1439, 0.7038, -0.4569];
const VENDING_SIZE = [0.7392, 1.5083, 1.0153];
const HINT_POSITION = [-1.1439, 1.72, -0.4569];

export default function VendingMachineInteraction({ onActivate }) {
  const arrowAnimationRef = useRef(null);
  const setArrowRef = useCallback((element) => {
    arrowAnimationRef.current?.kill();
    arrowAnimationRef.current = null;

    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    arrowAnimationRef.current = gsap.to(element, {
      y: 4,
      duration: 0.75,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  }, []);

  useEffect(() => () => {
    document.body.style.cursor = '';
  }, []);

  const activateFromScene = (event) => {
    event.stopPropagation();
    getAudioManager().playClick();
    onActivate?.();
  };

  return (
    <>
      <mesh
        position={VENDING_CENTER}
        onClick={activateFromScene}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        <boxGeometry args={VENDING_SIZE} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      <Html
        position={HINT_POSITION}
        center
        distanceFactor={8}
        zIndexRange={[42, 0]}
        wrapperClass="vending-hint-anchor"
      >
        <button
          type="button"
          className="vending-hint"
          aria-label="Open a fortune from the vending machine"
          onClick={onActivate}
        >
          <span>Click Me</span>
          <svg ref={setArrowRef} viewBox="0 0 24 24" focusable="false" aria-hidden="true">
            <path d="M12 3v15M6.5 12.5 12 18l5.5-5.5" />
          </svg>
        </button>
      </Html>
    </>
  );
}

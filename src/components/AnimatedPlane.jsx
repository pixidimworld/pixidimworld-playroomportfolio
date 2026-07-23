import { useEffect, useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { DoubleSide, MathUtils, SRGBColorSpace } from 'three';
import { CAMERA_MOBILE_BREAKPOINT, CAMERA_PRESETS } from '../constants/camera';
import { useCameraStore } from '../contexts/cameraStore';

const PLANE_TEXTURE = '/images/planes.png';
const SPEED_LINES_TEXTURE = '/images/plane-speed-lines.svg';
const GROUND_HEIGHT = 0.85;
const DIRECTION_EPSILON = 0.0002;
const TRANSFORM_DAMPING = 10;
const EFFECT_DAMPING = 7;
const PLANE_SCALE = 0.63;
const MAX_ANIMATION_DELTA = 1 / 30;

export default function AnimatedPlane({ active }) {
  const flightRef = useRef();
  const airflowRef = useRef();
  const planeRef = useRef();
  const speedLinesRef = useRef();
  const speedLinesMaterialRef = useRef();
  const facingRef = useRef(-1);
  const movementBlendRef = useRef(0);
  const pathRef = useRef({
    progress: Number.NaN,
    startZ: Number.NaN,
    x: 0,
    y: GROUND_HEIGHT,
    z: 0,
    roll: 0,
  });
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);
  const [planeTexture, speedLinesTexture] = useTexture([
    PLANE_TEXTURE,
    SPEED_LINES_TEXTURE,
  ]);
  const isMobile = width < CAMERA_MOBILE_BREAKPOINT;
  const preset = isMobile ? CAMERA_PRESETS.mobile : CAMERA_PRESETS.desktop;
  const cameraOffset = isMobile ? 2.05 : 2.2;
  const planeWidth = (isMobile ? 0.64 : 1.25) * PLANE_SCALE;
  const planeHeight = planeWidth * (337 / 600);
  const speedLinesWidth = isMobile ? 0.28 : 0.42;
  const speedLinesHeight = speedLinesWidth * (180 / 512);
  const speedLinesOffset = isMobile ? 0.19 : 0.29;

  useLayoutEffect(() => {
    planeTexture.colorSpace = SRGBColorSpace;
    planeTexture.needsUpdate = true;
    speedLinesTexture.colorSpace = SRGBColorSpace;
    speedLinesTexture.needsUpdate = true;
    invalidate();
  }, [invalidate, planeTexture, speedLinesTexture]);

  useEffect(() => {
    if (!active) return undefined;

    let animationFrame;
    const renderFrame = () => {
      if (document.visibilityState === 'visible') {
        invalidate();
      }
      animationFrame = window.requestAnimationFrame(renderFrame);
    };

    animationFrame = window.requestAnimationFrame(renderFrame);

    return () => window.cancelAnimationFrame(animationFrame);
  }, [active, invalidate]);

  useFrame((state, frameDelta) => {
    const flight = flightRef.current;
    const airflow = airflowRef.current;
    const plane = planeRef.current;
    const speedLines = speedLinesRef.current;
    const speedLinesMaterial = speedLinesMaterialRef.current;

    if (!flight || !airflow || !plane || !speedLines || !speedLinesMaterial) {
      return;
    }

    if (!active) return;

    const delta = Math.min(frameDelta, MAX_ANIMATION_DELTA);
    const effectDelta = Math.min(frameDelta, 0.1);
    const elapsed = state.clock.getElapsedTime();
    const { progress, targetProgress } = useCameraStore.getState();
    const requestedDirection = targetProgress - progress;
    if (Math.abs(requestedDirection) > DIRECTION_EPSILON) {
      facingRef.current = requestedDirection > 0 ? -1 : 1;
    }

    const movementTarget = MathUtils.smoothstep(
      Math.abs(requestedDirection),
      DIRECTION_EPSILON,
      0.02,
    );
    movementBlendRef.current = MathUtils.damp(
      movementBlendRef.current,
      movementTarget,
      EFFECT_DAMPING,
      effectDelta,
    );

    const path = pathRef.current;
    if (path.progress !== progress || path.startZ !== preset.startZ) {
      const pathEnvelope = Math.sin(progress * Math.PI);
      const baseZ = MathUtils.lerp(preset.startZ, preset.endZ, progress);
      const climb = pathEnvelope * 0.78;
      const flutter = Math.sin(progress * Math.PI * 5) * 0.11 * pathEnvelope;
      const zigZag = Math.sin(progress * Math.PI * 4) * 0.34 * pathEnvelope;

      path.progress = progress;
      path.startZ = preset.startZ;
      path.x =
        preset.positionX -
        cameraOffset +
        Math.sin(progress * Math.PI * 2) * 0.14;
      path.y = GROUND_HEIGHT + climb + flutter;
      path.z = baseZ + zigZag;
      path.roll =
        Math.sin(progress * Math.PI * 4) * 0.07 * pathEnvelope;
    }

    flight.position.x = MathUtils.damp(
      flight.position.x,
      path.x,
      TRANSFORM_DAMPING,
      delta,
    );
    flight.position.y = MathUtils.damp(
      flight.position.y,
      path.y,
      TRANSFORM_DAMPING,
      delta,
    );
    flight.position.z = MathUtils.damp(
      flight.position.z,
      path.z,
      TRANSFORM_DAMPING,
      delta,
    );
    flight.rotation.x = MathUtils.damp(
      flight.rotation.x,
      path.roll,
      TRANSFORM_DAMPING,
      delta,
    );

    airflow.position.y = Math.sin(elapsed * 0.9) * 0.025;
    airflow.rotation.x = Math.sin(elapsed * 0.62) * 0.016;
    airflow.rotation.z = Math.sin(elapsed * 0.48 + 0.8) * 0.01;

    plane.scale.x = MathUtils.damp(
      plane.scale.x,
      facingRef.current,
      12,
      delta,
    );
    speedLines.position.z = MathUtils.damp(
      speedLines.position.z,
      -facingRef.current * speedLinesOffset,
      12,
      delta,
    );

    const speedLineWave = movementBlendRef.current;
    speedLines.position.y = MathUtils.damp(
      speedLines.position.y,
      Math.sin(elapsed * 6.2) * 0.012 * speedLineWave,
      10,
      effectDelta,
    );
    speedLinesMaterial.rotation = MathUtils.damp(
      speedLinesMaterial.rotation,
      Math.sin(elapsed * 5.1 + 0.6) * 0.018 * speedLineWave,
      10,
      effectDelta,
    );
    speedLines.scale.y = MathUtils.damp(
      speedLines.scale.y,
      1 + Math.sin(elapsed * 4.4) * 0.035 * speedLineWave,
      10,
      effectDelta,
    );

    speedLinesMaterial.opacity = movementBlendRef.current * 0.96;
    speedLines.visible = speedLinesMaterial.opacity > 0.01;
  });

  return (
    <group
      ref={flightRef}
      position={[
        preset.positionX - cameraOffset,
        GROUND_HEIGHT,
        preset.startZ,
      ]}
    >
      <group ref={airflowRef}>
        <mesh
          ref={planeRef}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[-1, 1, 1]}
          frustumCulled={false}
          renderOrder={20}
        >
          <planeGeometry args={[planeWidth, planeHeight]} />
          <meshBasicMaterial
            map={planeTexture}
            side={DoubleSide}
            transparent
            alphaTest={0.04}
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <sprite
          ref={speedLinesRef}
          position={[0.01, 0, speedLinesOffset]}
          scale={[speedLinesWidth, speedLinesHeight, 1]}
          frustumCulled={false}
          renderOrder={19}
          visible
        >
          <spriteMaterial
            ref={speedLinesMaterialRef}
            map={speedLinesTexture}
            transparent
            opacity={0}
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      </group>
    </group>
  );
}
useTexture.preload([PLANE_TEXTURE, SPEED_LINES_TEXTURE]);

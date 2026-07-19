import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { easing } from 'maath';
import { Vector3 } from 'three';
import { useCameraStore } from '../contexts/cameraStore';
import {
  CAMERA_KEY_DELTA,
  CAMERA_LERP,
  CAMERA_MOBILE_BREAKPOINT,
  CAMERA_PRESETS,
  CAMERA_SCROLL_DAMPING,
  CAMERA_SCROLL_MIN_DISTANCE,
  CAMERA_SCROLL_VIEWPORT_FACTOR,
  CAMERA_TOUCH_MULTIPLIER,
  getCameraKeyframes
} from '../constants/camera';
import { sampleCameraKeyframes } from '../utils/camera';

const MOTION_EPSILON = 0.0001;
const POSITION_EPSILON_SQ = 0.000001;
const MAX_ANIMATION_DELTA = 1 / 30;

export function useCameraRig() {
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);
  const isMobile = width < CAMERA_MOBILE_BREAKPOINT;
  const preset = isMobile ? CAMERA_PRESETS.mobile : CAMERA_PRESETS.desktop;
  const cameraKeyframes = getCameraKeyframes(isMobile);
  const lookTarget = useRef(new Vector3());
  const hasInitializedTarget = useRef(false);
  const touchX = useRef(null);
  const progress = useRef(useCameraStore.getState().progress);
  const animationFrame = useRef(null);

  useEffect(() => {
    camera.fov = preset.fov;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, preset.fov]);

  useEffect(
    () => () => window.cancelAnimationFrame(animationFrame.current),
    []
  );

  useEffect(() => {
    const moveByVirtualDelta = (delta) => {
      const scrollDistance = Math.max(
        CAMERA_SCROLL_MIN_DISTANCE,
        window.innerHeight * CAMERA_SCROLL_VIEWPORT_FACTOR
      );
      const { targetProgress, setTargetProgress } =
        useCameraStore.getState();

      setTargetProgress(targetProgress + delta / scrollDistance);
      invalidate();
    };

    const handleWheel = (event) => {
      if (event.ctrlKey) {
        return;
      }

      event.preventDefault();
      const deltaModeMultipliers = [1, 28, 500];
      const modeMultiplier = deltaModeMultipliers[event.deltaMode] ?? 1;

      moveByVirtualDelta(event.deltaY * modeMultiplier);
    };

    const handleKeyDown = (event) => {
      const target = event.target;
      const isEditing =
        target instanceof HTMLElement &&
        (target.matches('input, textarea, select') || target.isContentEditable);

      if (
        isEditing ||
        (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
      ) {
        return;
      }

      event.preventDefault();
      moveByVirtualDelta(
        event.key === 'ArrowDown' ? CAMERA_KEY_DELTA : -CAMERA_KEY_DELTA
      );
    };

    const handleTouchStart = (event) => {
      if (event.touches.length === 1) {
        touchX.current = event.touches[0].clientX;
      }
    };

    const handleTouchMove = (event) => {
      if (event.touches.length !== 1 || touchX.current === null) {
        return;
      }

      event.preventDefault();
      const currentX = event.touches[0].clientX;
      const delta = (touchX.current - currentX) * CAMERA_TOUCH_MULTIPLIER;

      touchX.current = currentX;
      moveByVirtualDelta(delta);
    };

    const handleTouchEnd = () => {
      touchX.current = null;
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [invalidate]);

  useFrame((_, delta) => {
    const animationDelta = Math.min(delta, MAX_ANIMATION_DELTA);
    const {
      progress: storedProgress,
      targetProgress,
      setProgress
    } = useCameraStore.getState();
    const smoothingAlpha =
      1 - Math.exp(-CAMERA_SCROLL_DAMPING * animationDelta);
    let smoothedProgress =
      progress.current +
      (targetProgress - progress.current) * smoothingAlpha;

    if (Math.abs(targetProgress - smoothedProgress) < MOTION_EPSILON) {
      smoothedProgress = targetProgress;
    }

    progress.current = smoothedProgress;
    if (storedProgress !== smoothedProgress) {
      setProgress(smoothedProgress);
    }

    const cameraState = sampleCameraKeyframes(
      smoothedProgress,
      cameraKeyframes
    );

    easing.damp3(
      camera.position,
      cameraState.position,
      CAMERA_LERP,
      animationDelta
    );

    if (!hasInitializedTarget.current) {
      lookTarget.current.set(...cameraState.target);
      hasInitializedTarget.current = true;
    }

    easing.damp3(
      lookTarget.current,
      cameraState.target,
      CAMERA_LERP,
      animationDelta
    );
    camera.lookAt(lookTarget.current);

    const positionError =
      (camera.position.x - cameraState.position[0]) ** 2 +
      (camera.position.y - cameraState.position[1]) ** 2 +
      (camera.position.z - cameraState.position[2]) ** 2;
    const targetError =
      (lookTarget.current.x - cameraState.target[0]) ** 2 +
      (lookTarget.current.y - cameraState.target[1]) ** 2 +
      (lookTarget.current.z - cameraState.target[2]) ** 2;

    if (
      Math.abs(targetProgress - smoothedProgress) >= MOTION_EPSILON ||
      positionError >= POSITION_EPSILON_SQ ||
      targetError >= POSITION_EPSILON_SQ
    ) {
      if (animationFrame.current === null) {
        animationFrame.current = window.requestAnimationFrame(() => {
          animationFrame.current = null;
          invalidate();
        });
      }
    }
  });
}
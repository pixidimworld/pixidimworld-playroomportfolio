export const CAMERA_LERP = 0.11;
export const CAMERA_MOBILE_BREAKPOINT = 768;
export const CAMERA_SCROLL_DAMPING = 6;
export const CAMERA_SCROLL_MIN_DISTANCE = 1200;
export const CAMERA_SCROLL_VIEWPORT_FACTOR = 2;
export const CAMERA_KEY_DELTA = 80;
export const CAMERA_TOUCH_MULTIPLIER = 2;

export const CAMERA_PRESETS = {
  desktop: {
    startZ: 4.5,
    endZ: -5,
    positionX: 3.036,
    positionY: 1.5,
    lookTargetX: -1.464,
    lookTargetY: 1.5,
    fov: 48
  },
  mobile: {
    startZ: 5.1,
    endZ: -5.88,
    positionX: 3.036,
    positionY: 1.5,
    lookTargetX: -1.464,
    lookTargetY: 1.5,
    fov: 60
  }
};

export function getCameraKeyframes(isMobile = false) {
  const preset = isMobile ? CAMERA_PRESETS.mobile : CAMERA_PRESETS.desktop;

  return [
    {
      progress: 0,
      position: [preset.positionX, preset.positionY, preset.startZ],
      target: [preset.lookTargetX, preset.lookTargetY, preset.startZ]
    },
    {
      progress: 1,
      position: [preset.positionX, preset.positionY, preset.endZ],
      target: [preset.lookTargetX, preset.lookTargetY, preset.endZ]
    }
  ];
}

export const CAMERA_KEYFRAMES = getCameraKeyframes(false);

export const CAMERA_DEFAULT_STATE = {
  fov: CAMERA_PRESETS.desktop.fov,
  near: 0.05,
  far: 120,
  initialPosition: CAMERA_KEYFRAMES[0].position,
  initialTarget: CAMERA_KEYFRAMES[0].target
};
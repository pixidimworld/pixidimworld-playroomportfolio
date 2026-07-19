export function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function lerp(start, end, alpha) {
  return start + (end - start) * alpha;
}

function lerpVector(start, end, alpha) {
  return start.map((value, index) => lerp(value, end[index], alpha));
}

export function sampleCameraKeyframes(progress, keyframes) {
  const clampedProgress = clamp01(progress);

  if (keyframes.length === 0) {
    return {
      position: [0, 0, 5],
      target: [0, 0, 0]
    };
  }

  if (clampedProgress <= keyframes[0].progress) {
    return keyframes[0];
  }

  const lastKeyframe = keyframes[keyframes.length - 1];

  if (clampedProgress >= lastKeyframe.progress) {
    return lastKeyframe;
  }

  for (let index = 0; index < keyframes.length - 1; index += 1) {
    const current = keyframes[index];
    const next = keyframes[index + 1];

    if (
      clampedProgress >= current.progress &&
      clampedProgress <= next.progress
    ) {
      const span = next.progress - current.progress || 1;
      const alpha = (clampedProgress - current.progress) / span;

      return {
        position: lerpVector(current.position, next.position, alpha),
        target: lerpVector(current.target, next.target, alpha)
      };
    }
  }

  return lastKeyframe;
}

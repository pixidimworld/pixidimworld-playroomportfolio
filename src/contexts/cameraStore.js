import { create } from 'zustand';

function clampProgress(value) {
  return Math.min(1, Math.max(0, value));
}

export const useCameraStore = create((set) => ({
  progress: 0,
  targetProgress: 0,
  setProgress: (progress) => set({ progress: clampProgress(progress) }),
  setTargetProgress: (targetProgress) =>
    set({ targetProgress: clampProgress(targetProgress) }),
  resetCameraProgress: () =>
    set({
      progress: 0,
      targetProgress: 0
    })
}));

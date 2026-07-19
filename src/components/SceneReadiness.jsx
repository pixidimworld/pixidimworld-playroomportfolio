import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

export default function SceneReadiness({ onReady }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    let cancelled = false;

    const prepareScene = async () => {
      await nextFrame();
      await nextFrame();

      if (cancelled) {
        return;
      }

      if (typeof gl.compileAsync === 'function') {
        await gl.compileAsync(scene, camera);
      } else {
        gl.compile(scene, camera);
      }

      if (!cancelled) {
        onReady(true);
      }
    };

    prepareScene();

    return () => {
      cancelled = true;
    };
  }, [camera, gl, onReady, scene]);

  return null;
}
import React, { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import * as THREE from 'three';
import { useExperienceStore } from '../../store/experienceStore';
import { Lighting } from './Lighting';
import { SceneManager } from './SceneManager';
import { PostEffects } from './PostEffects';

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unable to initialize 3D WebGL scene.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <div className="fallback-card">
            <h2>Sentient Digital 3D Experience</h2>
            <p>{this.state.message}</p>
            <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
              Reload Experience
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProgressWatcher() {
  const { progress, active } = useProgress();
  const isLoaded = useExperienceStore((s) => s.isLoaded);
  const setLoadProgress = useExperienceStore((s) => s.setLoadProgress);
  const setIsLoaded = useExperienceStore((s) => s.setIsLoaded);

  useEffect(() => {
    if (isLoaded) return undefined;
    const raf = requestAnimationFrame(() => {
      setLoadProgress(Math.round(progress));
    });
    if (!active && progress >= 100) {
      const timer = setTimeout(() => setIsLoaded(true), 240);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }
    return () => cancelAnimationFrame(raf);
  }, [progress, active, isLoaded, setLoadProgress, setIsLoaded]);

  return null;
}

export function Experience() {
  const isMobile = useExperienceStore((s) => s.isMobile);
  const webglError = useExperienceStore((s) => s.webglError);
  const setWebglError = useExperienceStore((s) => s.setWebglError);

  if (webglError) {
    return (
      <div className="webgl-fallback">
        <div className="fallback-card">
          <h2>3D Graphics Context Unavailable</h2>
          <p>{webglError}</p>
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
            Restore 3D View
          </button>
        </div>
      </div>
    );
  }

  return (
    <WebGLErrorBoundary>
      <div className="canvas-container">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ fov: 50, near: 0.1, far: 160, position: [0, 3.6, 25] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e) => {
              e.preventDefault();
              setWebglError('WebGL rendering context was interrupted. Click below to restore.');
            };
            const handleRestored = () => {
              setWebglError(null);
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener('webglcontextrestored', handleRestored, false);
          }}
        >
          <ProgressWatcher />
          <Suspense fallback={null}>
            <Lighting />
            <SceneManager />
            <PostEffects />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}

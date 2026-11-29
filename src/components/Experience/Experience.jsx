import React, { Suspense, useEffect, useRef } from 'react';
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
  const { progress, active, loaded } = useProgress();
  const isLoaded = useExperienceStore((s) => s.isLoaded);
  const setLoadProgress = useExperienceStore((s) => s.setLoadProgress);
  const setIsLoaded = useExperienceStore((s) => s.setIsLoaded);
  const maxShownRef = useRef(6);
  const realPctRef = useRef(6);

  useEffect(() => {
    if (isLoaded) return undefined;
    const ratioPct = loaded > 0 ? Math.min(96, Math.round((loaded / 16) * 100)) : 6;
    const rawPct = Math.round(progress);
    realPctRef.current = Math.max(realPctRef.current, ratioPct, rawPct);

    if (!active && progress >= 100) {
      maxShownRef.current = 100;
      const raf = requestAnimationFrame(() => setLoadProgress(100));
      const timer = setTimeout(() => setIsLoaded(true), 240);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }
    return undefined;
  }, [progress, active, loaded, isLoaded, setLoadProgress, setIsLoaded]);

  useEffect(() => {
    if (isLoaded) return undefined;
    const startRaf = requestAnimationFrame(() => setLoadProgress(maxShownRef.current));
    const interval = setInterval(() => {
      const cap = realPctRef.current >= 98 ? 100 : Math.max(realPctRef.current, Math.min(92, maxShownRef.current + 4));
      if (cap > maxShownRef.current) {
        maxShownRef.current = cap;
        setLoadProgress(cap);
      }
    }, 180);
    return () => {
      cancelAnimationFrame(startRaf);
      clearInterval(interval);
    };
  }, [isLoaded, setLoadProgress]);

  return null;
}

export function Experience() {
  const isMobile = useExperienceStore((s) => s.isMobile);
  const webglError = useExperienceStore((s) => s.webglError);
  const setWebglError = useExperienceStore((s) => s.setWebglError);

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
      {webglError && (
        <div className="webgl-fallback">
          <div className="fallback-card">
            <h2>3D Graphics Context Unavailable</h2>
            <p>{webglError}</p>
            <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
              Restore 3D View
            </button>
          </div>
        </div>
      )}
    </WebGLErrorBoundary>
  );
}

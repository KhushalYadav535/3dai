import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useExperienceStore } from '../../store/experienceStore';

export function PostEffects() {
  const isMobile = useExperienceStore((s) => s.isMobile);
  const bloomEnabled = useExperienceStore((s) => s.bloomEnabled);

  if (isMobile || !bloomEnabled) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.96}
        luminanceSmoothing={0.25}
        intensity={0.40}
      />
      <Vignette eskil={false} offset={0.20} darkness={0.34} />
    </EffectComposer>
  );
}

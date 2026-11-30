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
        luminanceThreshold={1.25}
        luminanceSmoothing={0.22}
        intensity={0.22}
      />
      <Vignette eskil={false} offset={0.22} darkness={0.30} />
    </EffectComposer>
  );
}

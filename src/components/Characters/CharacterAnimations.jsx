import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperienceStore } from '../../store/experienceStore';

const ONE_SHOT_CLIPS = new Set(['Greeting', 'Salute', 'HandGestures', 'Turning', 'TurnRight']);

export function useCharacterAnimationController(rootRef, animations, activeClipName, onOneShotFinished) {
  const mixerRef = useRef(null);
  const actionsRef = useRef({});
  const currentClipRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !animations || animations.length === 0) return undefined;

    const mixer = new THREE.AnimationMixer(root);
    mixerRef.current = mixer;
    const map = {};

    for (const clip of animations) {
      const action = mixer.clipAction(clip);
      if (ONE_SHOT_CLIPS.has(clip.name)) {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
      } else {
        action.setLoop(THREE.LoopRepeat, Infinity);
      }
      map[clip.name] = action;
    }
    actionsRef.current = map;

    const handleFinished = (e) => {
      const finishedName = e.action?.getClip()?.name;
      if (finishedName && ONE_SHOT_CLIPS.has(finishedName)) {
        onOneShotFinished?.(finishedName);
      }
    };
    mixer.addEventListener('finished', handleFinished);

    // Start immediately in Idle or active clip
    const initial = map[activeClipName] || map.Idle || Object.values(map)[0];
    if (initial) {
      initial.reset().play();
      currentClipRef.current = initial.getClip().name;
    }

    return () => {
      mixer.removeEventListener('finished', handleFinished);
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      mixerRef.current = null;
      actionsRef.current = {};
    };
  }, [rootRef, animations]);

  useEffect(() => {
    const map = actionsRef.current;
    const targetName = map[activeClipName] ? activeClipName : 'Idle';
    const nextAction = map[targetName];
    const prevAction = map[currentClipRef.current];

    if (!nextAction || currentClipRef.current === targetName) return;

    nextAction.enabled = true;
    nextAction.reset();
    nextAction.setEffectiveTimeScale(1);
    nextAction.setEffectiveWeight(1);
    nextAction.play();

    if (prevAction && prevAction !== nextAction) {
      prevAction.crossFadeTo(nextAction, 0.24, true);
    }

    currentClipRef.current = targetName;
  }, [activeClipName]);

  useFrame((_, delta) => {
    const isPaused = useExperienceStore.getState().isPaused;
    if (!isPaused && mixerRef.current) {
      mixerRef.current.update(Math.min(delta, 0.05));
    }
  });

  return { mixerRef, actionsRef };
}

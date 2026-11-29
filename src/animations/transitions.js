import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCENES, SCENE_ORDER } from '../config/scenes';
import { useExperienceStore } from '../store/experienceStore';

gsap.registerPlugin(ScrollTrigger);

export function animateDoorLeaves(leftNode, rightNode, open) {
  if (!leftNode || !rightNode) return;
  gsap.killTweensOf([leftNode.position, rightNode.position]);
  gsap.to(leftNode.position, {
    x: open ? -1.55 : -0.58,
    duration: 0.9,
    ease: 'power3.inOut',
  });
  gsap.to(rightNode.position, {
    x: open ? 1.55 : 0.58,
    duration: 0.9,
    ease: 'power3.inOut',
  });
}

export function animateSecurityGateLeaves(leftNode, rightNode, open) {
  if (!leftNode || !rightNode) return;
  gsap.killTweensOf([leftNode.position, rightNode.position]);
  gsap.to(leftNode.position, {
    x: open ? -1.48 : -0.55,
    duration: 1.05,
    ease: 'power3.inOut',
  });
  gsap.to(rightNode.position, {
    x: open ? 1.48 : 0.55,
    duration: 1.05,
    ease: 'power3.inOut',
  });
}

export function transitionToSceneCinematic(sceneId, onApply) {
  const cfg = SCENES[sceneId];
  if (!cfg) return null;
  const store = useExperienceStore.getState();
  store.setIsTransitioning(true);

  const tl = gsap.timeline({
    onComplete: () => {
      useExperienceStore.getState().setIsTransitioning(false);
    },
  });

  tl.call(() => {
    onApply?.(cfg);
  });

  return tl;
}

export function setupScrollSceneTriggers(scrollTrackElement) {
  if (!scrollTrackElement) return () => {};

  let ready = false;
  const rafId = requestAnimationFrame(() => {
    ready = true;
  });

  const ctx = gsap.context(() => {
    SCENE_ORDER.forEach((sceneId) => {
      const section = scrollTrackElement.querySelector(`[data-scene="${sceneId}"]`);
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        scroller: scrollTrackElement,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          if (ready) syncSceneFromScroll(sceneId);
        },
        onEnterBack: () => {
          if (ready) syncSceneFromScroll(sceneId);
        },
      });
    });
  }, scrollTrackElement);

  return () => {
    cancelAnimationFrame(rafId);
    ctx.revert();
  };
}

function syncSceneFromScroll(sceneId) {
  const state = useExperienceStore.getState();
  if (state.screenMode !== 'experience' || state.isPaused || state.currentDialogue) return;
  if (state.currentScene === sceneId) return;
  state.jumpToScene(sceneId);
}

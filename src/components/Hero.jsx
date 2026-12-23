import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scenes } from "../data/scenes";
import { preloadAssets } from "../utils/preloadAssets";
import StoryScene from "./StoryScene";
import { getLenisInstance } from "../utils/smoothScroll";
import { addProductTransition } from "../utils/serviceTransitions";

gsap.registerPlugin(ScrollTrigger);

let navigateToScene = null;
export const goToSlide = (index) => navigateToScene?.(index);

const lastScene = scenes.length - 1;
const transitionHalf = .22;
// A gentler midpoint keeps the slide tween from rushing the individual fades.
const sceneEase = gsap.parseEase("sine.inOut");
const motionQuery = "(prefers-reduced-motion: reduce)";
const storyAssets = scenes.flatMap(({ model, storyModel, showProducts, objects = [] }) => [
  storyModel ?? model,
  ...(showProducts === false ? [] : objects.map((product) => typeof product === "string" ? product : product.src)),
].filter(Boolean));

function listenForGestures(pinned, step, atStart, motionPreference, syncMotion) {
  const controller = new AbortController();
  const { signal } = controller;
  const capture = { capture: true, passive: false, signal };
  const canHandle = (direction) => pinned() && !(direction < 0 && atStart());
  let lastWheel = -Infinity;
  let wheelOwner;
  let distance = 0;

  // Capture before Lenis. Keep the rest of a wheel burst together even if
  // momentum outlasts the tween or crosses the edge of the pin.
  window.addEventListener("wheel", (event) => {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        event.target.closest?.(".nav-menu.open")) return;
    if (event.timeStamp - lastWheel > 180) {
      wheelOwner = null;
      distance = 0;
    }
    lastWheel = event.timeStamp;
    if (wheelOwner !== "hero" && !canHandle(event.deltaY)) {
      wheelOwner = "page";
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (wheelOwner) return;
    distance += event.deltaY * (event.deltaMode ? 16 : 1);
    if (Math.abs(distance) < 4) return;
    wheelOwner = "hero";
    step(Math.sign(distance));
  }, capture);

  let touch;
  let swiped;
  window.addEventListener("touchstart", (event) => {
    swiped = false;
    touch = pinned() && event.touches.length === 1 && !event.target.closest(".obj, .nav-menu.open")
      ? event.touches[0] : null;
  }, { passive: true, signal });
  window.addEventListener("touchmove", (event) => {
    if (!touch || event.touches.length !== 1) return;
    const point = event.touches[0];
    const dy = touch.clientY - point.clientY;
    if (!swiped && (Math.abs(dy) <= Math.abs(point.clientX - touch.clientX) || !canHandle(dy))) return;
    if (event.cancelable) event.preventDefault();
    if (swiped || Math.abs(dy) < 30) return;
    swiped = true;
    step(Math.sign(dy));
  }, capture);

  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest?.("input, textarea, select, [contenteditable], .nav-menu.open")) return;
    let direction;
    if (["ArrowDown", "ArrowRight", "PageDown"].includes(event.key)) direction = 1;
    else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key)) direction = -1;
    else if (event.key === " " && !event.target.closest?.("button")) direction = event.shiftKey ? -1 : 1;
    if (!direction || !canHandle(direction)) return;
    event.preventDefault();
    if (!event.repeat) step(direction);
  }, { signal });
  motionPreference.addEventListener("change", syncMotion, { signal });
  return () => controller.abort();
}

export default function Hero({ onBook }) {
  const stage = useRef(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    void preloadAssets(storyAssets);
  }, []);

  useLayoutEffect(() => {
    const root = stage.current;
    const motionPreference = matchMedia(motionQuery);
    const panels = gsap.utils.toArray(".story-slide", root).map((slide) => ({
      slide,
      artwork: slide.querySelectorAll(".model-wrap, .bignum"),
      copy: slide.querySelector(".scene-copy"),
      tools: [...slide.querySelectorAll(".obj")],
      tracks: [...slide.querySelectorAll(".product-orbit-track")],
    }));
    let removeInputs;
    let navigate;
    let transition;

    const context = gsap.context(() => {
      const slides = panels.map(({ slide }) => slide);
      gsap.set(slides, { autoAlpha: 0 });
      gsap.set(slides[0], { autoAlpha: 1 });

      const story = gsap.timeline({ paused: true, defaults: { ease: "none", lazy: false } });
      // Each scene occupies one unit, with navigation stops at the fully visible poses.
      story.to({}, { duration: panels.length });
      scenes.forEach((scene, sceneIndex) => {
        story.addLabel(scene.id, sceneIndex + .5);
      });

      panels.slice(1).forEach((incoming, offset) => {
        const outgoing = panels[offset];
        const boundary = offset + 1;
        const exit = boundary - transitionHalf;
        const end = boundary + transitionHalf;
        // Keep the old backdrop underneath the new one, with only one portrait
        // and product set visible at a time. Later slides paint above earlier ones.
        story.to(outgoing.artwork, { autoAlpha: 0, duration: transitionHalf, ease: "power1.in" }, exit)
          .to(outgoing.copy, { autoAlpha: 0, y: -18, duration: transitionHalf }, exit)
          .to(incoming.slide, { autoAlpha: 1, duration: transitionHalf }, boundary)
          .fromTo(incoming.copy, { autoAlpha: 0, y: 22 },
            { autoAlpha: 1, y: 0, duration: transitionHalf, ease: "power2.out", immediateRender: false }, boundary)
          .set(outgoing.slide, { autoAlpha: 0 }, end);

        addProductTransition(story, outgoing, exit, transitionHalf, false);
        addProductTransition(story, incoming, boundary, transitionHalf, true);
      });

      let current = 0;
      function settle(target) {
        transition?.kill();
        transition = null;
        current = target;
        story.seek(scenes[target].id);
        setIndex(target);
      }

      // Input holds the page here. A short pin avoids an empty scroll runway
      // when following a link or returning from the rest of the page.
      const trigger = ScrollTrigger.create({
        id: "aura-six-scene-hero",
        trigger: root,
        start: "top top",
        end: "+=1",
        pin: true,
        onEnterBack: () => settle(getLenisInstance()?.userData?.heroScene ?? lastScene),
        onLeaveBack: () => settle(0),
      });
      const pinned = () => window.scrollY >= trigger.start && window.scrollY < trigger.end;

      navigate = (target) => {
        if (target < 0 || target > lastScene) return;
        if (!pinned()) {
          const lenis = getLenisInstance();
          if (lenis) {
            settle(target);
            lenis.scrollTo(trigger.start, {
              immediate: motionPreference.matches, duration: .9,
              userData: { heroScene: target },
            });
          } else {
            window.scrollTo({ top: trigger.start, behavior: "instant" });
            ScrollTrigger.update();
            settle(target);
          }
          return;
        }
        if (transition || target === current) return;
        const direction = target - current;
        if (motionPreference.matches || Math.abs(direction) !== 1) {
          settle(target);
          return;
        }

        // Skip only the static holds on either side of the original animation.
        const boundary = Math.max(current, target);
        let crossed = false;
        current = target;
        transition = story.tweenFromTo(
          boundary - direction * transitionHalf,
          boundary + direction * transitionHalf,
          {
            duration: 1.2,
            ease: sceneEase,
            onUpdate: () => {
              if (!crossed && (story.time() - boundary) * direction >= 0) {
                crossed = true;
                setIndex(target);
              }
            },
            onComplete: () => settle(target),
          },
        );
      };
      navigateToScene = navigate;

      function step(direction) {
        if (transition) return;
        if (direction > 0 && current === lastScene) exploreServices();
        else navigate(current + direction);
      }
      removeInputs = listenForGestures(pinned, step, () => !transition && current === 0,
        motionPreference, () => settle(current));
      trigger.refresh();
      settle(window.scrollY > trigger.end ? lastScene : 0);
    }, root);

    return () => {
      if (navigateToScene === navigate) navigateToScene = null;
      removeInputs();
      transition?.kill();
      context.revert();
    };
  }, []);

  function exploreServices() {
    const services = document.getElementById("services");
    if (!services) return;
    const lenis = getLenisInstance();
    const reduceMotion = matchMedia(motionQuery).matches;
    if (lenis) lenis.scrollTo(services, { duration: .95, easing: sceneEase, immediate: reduceMotion });
    else services.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <section id="experience" className="stage story-stage dynamic-hero" ref={stage}
      aria-label="AURA beauty journey" tabIndex={-1}>
      {scenes.map((scene, sceneIndex) => (
        <StoryScene key={scene.id} scene={scene} index={sceneIndex} active={sceneIndex === index} onBook={onBook}
          onExplore={exploreServices} />
      ))}
      <div className="arrows story-arrows">
        <button type="button" onClick={() => goToSlide(index - 1)} disabled={index === 0} aria-label="Previous slide">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
        </button>
        <button type="button" onClick={() => goToSlide(index + 1)} disabled={index === lastScene} aria-label="Next slide">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
        </button>
      </div>
    </section>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scenes } from "../data/scenes";
import { preloadAssets } from "../utils/preloadAssets";
import StoryScene from "./StoryScene";
import { getLenisInstance } from "../utils/smoothScroll";
import { addProductSpinExit } from "../utils/serviceTransitions";

gsap.registerPlugin(ScrollTrigger);

let navigateToScene = null;
export const goToSlide = (index) => navigateToScene?.(index);

export default function Hero({ onBook }) {
  const stage = useRef(null);
  const progressBar = useRef(null);
  const tabs = useRef([]);
  const activeIndex = useRef(0);
  const indicatorTween = useRef(null);
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    void preloadAssets([scenes[0].model, scenes[1].model]);
  }, []);

  useLayoutEffect(() => {
    const root = stage.current;
    if (!root) return undefined;
    activeIndex.current = -1;
    const slides = gsap.utils.toArray(".story-slide", root);
    const copies = gsap.utils.toArray(".scene-copy", root);
    const products = slides.map((slide) => slide.querySelector(".scene-products"));
    const context = gsap.context(() => {
      gsap.set(slides, { autoAlpha: 0 });
      gsap.set(slides[0], { autoAlpha: 1, zIndex: 2 });
      if (!reduceMotion) {
        gsap.set(copies, { autoAlpha: 0, y: 22 });
        gsap.set(copies[0], { autoAlpha: 1, y: 0 });
      }

      const story = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "aura-six-scene-hero",
          trigger: root,
          start: "top top",
          end: () => `+=${window.innerHeight * (scenes.length - 1)}`,
          pin: true,
          pinSpacing: true,
          scrub: reduceMotion ? true : 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      scenes.forEach((scene, sceneIndex) => story.addLabel(scene.id, sceneIndex));
      if (reduceMotion) story.to({}, { duration: scenes.length - 1 }, 0);
      else scenes.slice(0, -1).forEach((scene, sceneIndex) => {
        const nextIndex = sceneIndex + 1;
        const transitionAt = sceneIndex + 0.35;
        const spin = ["hair", "nails"].includes(scene.id) || ["hair", "nails"].includes(scenes[nextIndex].id);
        const model = slides[nextIndex].querySelector(".model-wrap");
        const tools = products[nextIndex]?.querySelectorAll(".obj") ?? [];

        story.set(slides[nextIndex], { zIndex: nextIndex + 2 }, transitionAt)
          .to(slides[nextIndex], { autoAlpha: 1, duration: .65 }, transitionAt)
          .set(slides[sceneIndex], { autoAlpha: 0 }, nextIndex)
          .to(copies[sceneIndex], { autoAlpha: 0, y: -18, duration: .3 }, transitionAt)
          .fromTo(copies[nextIndex], { autoAlpha: 0, y: 22 },
            { autoAlpha: 1, y: 0, duration: .35 }, transitionAt + .3);

        gsap.set([model, ...tools], { opacity: 0 });
        story.fromTo(model, { yPercent: 2, scale: 1.025, opacity: 0 }, {
          yPercent: 0, scale: 1, opacity: 1, duration: .38, ease: "power2.out", immediateRender: false,
        }, sceneIndex + .62);
        story.fromTo(tools, {
          x: (_, tool) => root.clientWidth * (root.clientWidth <= 600 ? .51 : .67)
            - Number(gsap.getProperty(tool.parentElement, "x")),
          y: (_, tool) => root.clientHeight * .45 - Number(gsap.getProperty(tool.parentElement, "y")),
          ...(spin && {
            rotation: (toolIndex) => toolIndex % 2 ? 18 : -18,
            rotationY: (toolIndex) => toolIndex % 2 ? 145 : -145,
            transformPerspective: 900,
          }),
          scale: .42,
          opacity: 0,
        }, {
          ...(spin && { rotation: 0, rotationY: 0 }),
          x: 0, y: 0, opacity: 1, scale: 1,
          duration: spin ? .35 : .23,
          stagger: { amount: spin ? .09 : .12 },
          ease: "power2.out", immediateRender: false,
        }, sceneIndex + (spin ? .54 : .65));

        if (["hair", "nails"].includes(scene.id)) {
          addProductSpinExit(story, products[sceneIndex]?.querySelectorAll(".obj") ?? [], sceneIndex);
        }
      });


      function updateActive(sceneIndex) {
        if (activeIndex.current === sceneIndex) return;
        activeIndex.current = sceneIndex;
        setIndex(sceneIndex);
        const tab = tabs.current[sceneIndex];
        const track = tab?.parentElement;
        if (tab && track && track.scrollWidth > track.clientWidth) {
          const left = tab.offsetLeft;
          const right = left + tab.offsetWidth;
          if (left < track.scrollLeft) track.scrollLeft = left;
          else if (right > track.scrollLeft + track.clientWidth) track.scrollLeft = right - track.clientWidth;
        }
        if (tab && progressBar.current) {
          indicatorTween.current?.kill();
          indicatorTween.current = gsap.to(progressBar.current, {
            x: tab.offsetLeft, width: tab.offsetWidth, duration: reduceMotion ? 0 : .2, overwrite: true,
          });
        }
      }

      navigateToScene = (target) => {
        const targetIndex = Math.max(0, Math.min(scenes.length - 1, target));
        const trigger = story.scrollTrigger;
        const progress = story.labels[scenes[targetIndex].id] / story.duration();
        const y = trigger.start + (trigger.end - trigger.start) * progress;
        const lenis = getLenisInstance();
        if (lenis) lenis.scrollTo(y, {
          immediate: reduceMotion,
          duration: reduceMotion ? 0 : .9,
          easing: (value) => value < .5 ? 4 * value ** 3 : 1 - Math.pow(-2 * value + 2, 3) / 2,
        });
        else window.scrollTo({ top: y, behavior: reduceMotion ? "instant" : "smooth" });
      };

      story.eventCallback("onUpdate", () => {
        if (ScrollTrigger.isRefreshing) return;
        updateActive(Math.min(scenes.length - 1, Math.round(story.time())));
      });
      updateActive(0);
      ScrollTrigger.refresh();

    }, root);

    return () => {
      indicatorTween.current?.kill();
      context.revert();
      navigateToScene = null;
    };
  }, [reduceMotion]);

  useEffect(() => {
    const tab = tabs.current[index];
    if (!tab) return;
    const track = tab.parentElement;
    if (track && track.scrollWidth > track.clientWidth) {
      const left = tab.offsetLeft;
      const right = left + tab.offsetWidth;
      if (left < track.scrollLeft) track.scrollLeft = left;
      else if (right > track.scrollLeft + track.clientWidth) track.scrollLeft = right - track.clientWidth;
    }
  }, [index]);

  function handleKeys(event) {
    if (event.target.closest("button")) return;
    if (event.key === "ArrowLeft") { event.preventDefault(); navigateToScene?.(Math.max(0, index - 1)); }
    if (event.key === "ArrowRight") { event.preventDefault(); navigateToScene?.(Math.min(scenes.length - 1, index + 1)); }
  }

  return (
    <section id="experience" className="stage story-stage dynamic-hero" ref={stage}
      aria-label="AURA beauty journey" tabIndex={-1}
      onKeyDown={handleKeys}>
      <div className="story-overline">THE AURA TOUCH&nbsp; / &nbsp;NATURAL BEAUTY, THOUGHTFULLY CRAFTED</div>
      {scenes.map((scene, sceneIndex) => (
        <StoryScene key={scene.id} scene={scene} index={sceneIndex} active={sceneIndex === index} onBook={onBook}
          onExplore={() => {
            const services = document.getElementById("services");
            const lenis = getLenisInstance();
            if (services && lenis) lenis.scrollTo(services, { offset: -80, duration: 0.8 });
            else services?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
          }} />
      ))}
      <div className="arrows story-arrows">
        <button type="button" onClick={() => navigateToScene?.(Math.max(0, index - 1))} disabled={index === 0} aria-label="Previous slide">‹</button>
        <button type="button" onClick={() => navigateToScene?.(Math.min(scenes.length - 1, index + 1))} disabled={index === scenes.length - 1} aria-label="Next slide">›</button>
      </div>
      <div className="pager story-pager" role="group" aria-label="Beauty journey slides">
        {scenes.map((scene, sceneIndex) => (
          <button key={scene.id} type="button" aria-current={sceneIndex === index ? "true" : undefined}
            aria-label={`Show ${scene.title}`} className={sceneIndex === index ? "on" : ""}
            ref={(element) => { tabs.current[sceneIndex] = element; }}
            onClick={() => navigateToScene?.(sceneIndex)}>
            <span>0{sceneIndex + 1}</span>{scene.title}
          </button>
        ))}
        <i className="bar" ref={progressBar} />
      </div>
    </section>
  );
}

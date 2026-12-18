import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenisInstance, setLenisInstance } from "../utils/smoothScroll";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrollManager() {
  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis;
    let frame;

    const start = () => {
      if (motionPreference.matches || lenis) return;
      lenis = new Lenis({
        autoRaf: false,
        anchors: true,
        smoothWheel: true,
        syncTouch: false,
        lerp: 0.22,

      });
      setLenisInstance(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      frame = (time) => lenis?.raf(time * 1000);
      gsap.ticker.add(frame, false, true);
      gsap.ticker.lagSmoothing(0);
    };

    const stop = () => {
      if (!lenis) return;
      gsap.ticker.remove(frame);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      if (getLenisInstance() === lenis) setLenisInstance(null);
      gsap.ticker.lagSmoothing(500, 33);
      lenis = null;
      frame = null;
    };

    const syncMotionPreference = () => {
      if (motionPreference.matches) stop();
      else start();
    };

    syncMotionPreference();
    motionPreference.addEventListener("change", syncMotionPreference);
    return () => {
      motionPreference.removeEventListener("change", syncMotionPreference);
      stop();
    };
  }, []);

  return null;
}

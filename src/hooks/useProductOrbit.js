import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const fullTurn = 2 * Math.PI;
const orbitTilt = 24;
const orbitPerspective = 900;
const tiltCos = Math.cos(orbitTilt * Math.PI / 180);
const tiltSin = Math.sin(orbitTilt * Math.PI / 180);
const layouts = {
  hair: { center: [0.64, 0.48], radius: [0.27, 0.34], period: 48, mobile: [0, 1, 2, 4] },
  skin: { center: [0.67, 0.46], radius: [0.25, 0.32], period: 54, mobile: [0, 1, 2, 3, 4, 5] },
  body: { center: [0.67, 0.48], radius: [0.25, 0.34], period: 58, mobile: [0, 1, 2, 3, 4, 5] },
  nails: { center: [0.66, 0.46], radius: [0.25, 0.32], period: 51, mobile: [0, 1, 2, 3, 4, 5] },
  bridal: { center: [0.67, 0.47], radius: [0.25, 0.33], period: 54, mobile: [0, 1, 2, 3, 4, 5, 6] },
};

export function useProductOrbit(scene, active, container) {
  const layout = layouts[scene];
  const playback = useRef(null);
  const isActive = useRef(active);

  useLayoutEffect(() => {
    isActive.current = active;
    playback.current?.();
  }, [active]);

  useLayoutEffect(() => {
    if (!layout || !container.current) return;

    const area = container.current;
    const media = gsap.matchMedia(area);
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      mobile: "(max-width: 600px)",
    }, ({ conditions }) => {
      if (!conditions.motion) return;

      const mobile = conditions.mobile;
      const slots = [...area.querySelectorAll(".product-orbit-slot")].flatMap((slot, index) => {
        if (mobile && !layout.mobile.includes(index)) return [];
        const button = slot.firstElementChild;
        const image = button.firstElementChild;
        return [{
          button, image,
          x: gsap.quickSetter(slot, "x", "px"),
          y: gsap.quickSetter(slot, "y", "px"),
          scale: gsap.quickSetter(slot, "scale"),
          turn: gsap.quickSetter(image, "rotationY", "deg"),
          slot,
        }];
      });

      const phase = { turn: 0 };
      let geometry;
      const measure = () => {
        const width = area.clientWidth;
        const height = area.clientHeight;
        const header = document.querySelector(".nav");
        const top = Math.max(64, header?.offsetHeight || 0);
        const bottom = height * (mobile ? 0.57 : 0.85);
        const gutter = mobile ? 64 : 110;
        const centerX = width * (mobile ? 0.51 : layout.center[0]);
        const centerY = mobile ? (top + bottom) * 0.5 : height * layout.center[1];
        geometry = {
          centerX, centerY,
          radiusX: Math.max(0, Math.min(width * (mobile ? 0.41 : layout.radius[0]), centerX - gutter, width - centerX - gutter)),
          radiusY: Math.max(0, Math.min(height * layout.radius[1], centerY - top - gutter, bottom - centerY - gutter)),
        };
        area.style.setProperty("--orbit-center-x", `${centerX}px`);
        area.style.setProperty("--orbit-center-y", `${centerY}px`);
        area.style.setProperty("--orbit-diameter-x", `${geometry.radiusX * 2}px`);
        area.style.setProperty("--orbit-diameter-y", `${geometry.radiusY * 2}px`);
      };

      function render() {
        const { centerX, centerY, radiusX, radiusY } = geometry;
        slots.forEach(({ button, x, y, scale, turn, slot }, index) => {
          if (button.hasAttribute("data-dragging")) return;
          const offset = index * fullTurn / slots.length;
          // Small periodic changes in speed preserve each product's place in the orbit.
          const angle = phase.turn + offset + 0.09 * Math.sin(phase.turn * 2 + offset);
          const depth = Math.sin(angle);
          const side = Math.cos(angle);
          // Project each product through the same tilt and perspective as the CSS ring.
          const orbitY = radiusY * depth;
          const perspectiveScale = orbitPerspective / (orbitPerspective - orbitY * tiltSin);
          x(centerX + radiusX * side * perspectiveScale);
          y(centerY + orbitY * tiltCos * perspectiveScale + (mobile ? 2 : 4) * Math.sin(phase.turn * 3 + offset));
          scale(1 + depth * 0.1);
          turn(36 * Math.sin(phase.turn * 2 + offset));
          slot.style.zIndex = depth > 0.18 ? "3" : "1";
        });
      }

      area.setAttribute("data-orbit", "");
      area.style.setProperty("--orbit-tilt", `${orbitTilt}deg`);
      area.style.setProperty("--orbit-perspective", `${orbitPerspective}px`);
      measure();
      render();
      const tween = gsap.to(phase, { turn: fullTurn, duration: layout.period, repeat: -1,
        ease: "none", paused: true, onUpdate: render });
      let visible = false;
      const sync = () => tween.paused(!isActive.current || !visible ||
        Boolean(area.querySelector(".obj[data-dragging], .obj:focus-visible")));
      const syncAfterEvent = () => queueMicrotask(sync);
      const interactionEvents = ["gotpointercapture", "lostpointercapture", "focusin", "focusout", "keydown"];
      interactionEvents.forEach((type) => area.addEventListener(type, syncAfterEvent));
      playback.current = sync;
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      const resize = new ResizeObserver(() => { measure(); render(); });
      observer.observe(area);
      resize.observe(area);
      return () => {
        playback.current = null;
        interactionEvents.forEach((type) => area.removeEventListener(type, syncAfterEvent));
        observer.disconnect();
        resize.disconnect();
        tween.kill();
        area.removeAttribute("data-orbit");
        ["--orbit-center-x", "--orbit-center-y", "--orbit-diameter-x", "--orbit-diameter-y",
          "--orbit-tilt", "--orbit-perspective"].forEach((property) => area.style.removeProperty(property));
        slots.forEach(({ slot, image }) => {
          slot.style.transform = "";
          slot.style.zIndex = "";
          image.style.transform = "";
        });
      };
    });
    return () => media.revert();
  }, [container, layout, scene]);

  return layout;
}

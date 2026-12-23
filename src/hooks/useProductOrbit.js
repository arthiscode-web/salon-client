import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const fullTurn = 2 * Math.PI;
const orbitTilt = 24;
const orbitPerspective = 900;
const tiltCos = Math.cos(orbitTilt * Math.PI / 180);
const tiltSin = Math.sin(orbitTilt * Math.PI / 180);
const ringSegments = 128;
const gradientSteps = 32;
const svgNamespace = "http://www.w3.org/2000/svg";

function projectOrbit(geometry, angle) {
  const depth = Math.sin(angle);
  const orbitY = geometry.radiusY * depth;
  const scale = orbitPerspective / (orbitPerspective - orbitY * tiltSin);
  return {
    depth,
    x: geometry.centerX + geometry.radiusX * Math.cos(angle) * scale,
    y: geometry.centerY + orbitY * tiltCos * scale,
  };
}

function orbitOpacity(depth) {
  const blend = Math.min(1, Math.max(0, (depth + .27) / .54));
  const front = blend * blend * (3 - 2 * blend);
  return { front, back: .84 * (1 - front * front) };
}

function drawRing(tracks, geometry) {
  const path = Array.from({ length: ringSegments }, (_, index) => {
    const { x, y } = projectOrbit(geometry, index * fullTurn / ringSegments);
    return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(" ") + " Z";

  const top = projectOrbit(geometry, -Math.PI / 2).y;
  const bottom = projectOrbit(geometry, Math.PI / 2).y;
  tracks.forEach(({ pathElement, gradient, layer, stops }) => {
    pathElement.setAttribute("d", geometry.radiusX > 0 && bottom > top ? path : "");
    gradient.setAttribute("y1", top);
    gradient.setAttribute("y2", bottom);
    stops.forEach((stop, index) => {
      const depth = -1 + 2 * index / gradientSteps;
      const y = projectOrbit(geometry, Math.asin(depth)).y;
      const offset = bottom > top ? (y - top) / (bottom - top) : 0;
      stop.setAttribute("offset", offset);
      stop.setAttribute("stop-opacity", orbitOpacity(depth)[layer]);
    });
  });
}

const layouts = {
  // Shoulder-center coordinates are relative to the original PNGs, before CSS cropping.
  hair: { anchor: [605 / 1199, 795 / 1312], radius: .27, period: 48, mobile: [0, 1, 2, 4] },
  skin: { anchor: [640 / 1312, 754 / 1199], radius: .25, period: 54, mobile: [0, 1, 2, 3, 4, 5] },
  body: { anchor: [690 / 1378, 677 / 1142], radius: .25, period: 58, mobile: [0, 1, 2, 3, 4, 5] },
  nails: { anchor: [568 / 1133, 600 / 1388], radius: .25, period: 51, mobile: [0, 1, 2, 3, 4, 5] },
  bridal: { anchor: [630 / 1278, 726 / 1230], radius: .25, period: 54, mobile: [0, 1, 2, 3, 4, 5, 6] },
};

function portraitAnchor(mask, [x, y]) {
  const frame = mask.getBoundingClientRect();
  const image = mask.querySelector("img");
  const box = image?.getBoundingClientRect();
  if (!box?.width || !box.height) {
    return { x: frame.left + frame.width / 2, y: frame.top + frame.height * .6, height: frame.height };
  }

  // Hair uses object-fit: contain. Other portraits are positioned directly.
  if (!image.matches(".model")) {
    return { x: box.left + box.width * x, y: box.top + box.height * y, height: frame.height };
  }
  const aspect = image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : 1199 / 1312;
  const width = Math.min(box.width, box.height * aspect);
  const height = width / aspect;
  const top = getComputedStyle(image).objectPosition.endsWith("100%") ? box.bottom - height : box.top;
  return { x: box.left + (box.width - width) / 2 + width * x, y: top + height * y, height };
}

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
    const mask = area.closest(".story-slide")?.querySelector(".model-mask");
    if (!mask) return;
    const motionPreference = matchMedia("(prefers-reduced-motion: no-preference)");
    const mobileLayout = matchMedia("(max-width: 600px)");
    let stopOrbit;
    function startOrbit(mobile) {
      const tracks = [...area.querySelectorAll(".product-orbit-track")].map((track) => {
        const gradient = track.querySelector("linearGradient");
        const stops = Array.from({ length: gradientSteps + 1 }, () => document.createElementNS(svgNamespace, "stop"));
        gradient.replaceChildren(...stops);
        return {
          gradient, stops,
          pathElement: track.querySelector("path"),
          layer: track.classList.contains("product-orbit-track--front") ? "front" : "back",
        };
      });
      const slots = [...area.querySelectorAll(".product-orbit-slot")].flatMap((slot, index) => {
        if (mobile && !layout.mobile.includes(index)) return [];
        const layers = [...slot.querySelectorAll(".product-orbit-layer")];
        return [{
          button: layers[0].firstElementChild,
          slot,
          layers,
          x: gsap.quickSetter(layers, "x", "px"),
          y: gsap.quickSetter(layers, "y", "px"),
        }];
      });

      const phase = { turn: 0 };
      let geometry;
      const measure = () => {
        const width = area.clientWidth;
        const height = area.clientHeight;
        const bounds = area.getBoundingClientRect();
        const anchor = portraitAnchor(mask, layout.anchor);
        const centerX = anchor.x - bounds.left;
        const centerY = anchor.y - bounds.top;
        const top = document.querySelector(".nav")?.offsetHeight ?? 0;
        const compact = width <= 1024 && width > height && height <= 540;
        const gutter = mobile || compact ? 36 : 84;
        const bottom = mobile && !compact ? mask.getBoundingClientRect().bottom - bounds.top : height;
        geometry = {
          centerX, centerY,
          radiusX: Math.max(0, Math.min(width * (compact ? .18 : mobile ? .41 : layout.radius), centerX - gutter, width - centerX - gutter)),
          radiusY: Math.max(0, Math.min(anchor.height * .26, centerY - top - gutter, bottom - centerY - gutter)),
        };
        drawRing(tracks, geometry);
      };

      function render() {
        slots.forEach(({ button, x, y, slot }, index) => {
          if (button.hasAttribute("data-dragging")) return;
          const offset = index * fullTurn / slots.length;
          // Small periodic changes in speed preserve each product's place in the orbit.
          const angle = phase.turn + offset + 0.09 * Math.sin(phase.turn * 2 + offset);
          const point = projectOrbit(geometry, angle);
          const { depth } = point;
          // Project position only. The artwork keeps its screen-space orientation.
          x(point.x);
          y(point.y);
          // Ease across both layers near the sides of the orbit. The model
          // naturally occludes the rear copy as the foreground copy fades.
          const { front, back } = orbitOpacity(depth);
          slot.style.setProperty("--orbit-front", front);
          slot.style.setProperty("--orbit-back", back);
        });
      }

      area.setAttribute("data-orbit", "");
      measure();
      render();
      const tween = gsap.to(phase, { turn: fullTurn, duration: layout.period, repeat: -1,
        ease: "none", paused: true, onUpdate: render });
      let visible = false;
      const sync = () => tween.paused(!motionPreference.matches || !isActive.current || !visible ||
        Boolean(area.querySelector(".obj[data-dragging], .obj:focus-visible")));
      const syncAfterEvent = () => queueMicrotask(sync);
      const interactionEvents = ["gotpointercapture", "lostpointercapture", "focusin", "focusout", "keydown"];
      interactionEvents.forEach((type) => area.addEventListener(type, syncAfterEvent));
      playback.current = sync;
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      const refreshGeometry = () => { measure(); render(); };
      const resize = new ResizeObserver(refreshGeometry);
      observer.observe(area);
      resize.observe(area);
      resize.observe(mask);
      mask.addEventListener("load", refreshGeometry, true);
      mask.addEventListener("error", refreshGeometry, true);
      return () => {
        playback.current = null;
        interactionEvents.forEach((type) => area.removeEventListener(type, syncAfterEvent));
        observer.disconnect();
        resize.disconnect();
        mask.removeEventListener("load", refreshGeometry, true);
        mask.removeEventListener("error", refreshGeometry, true);
        tween.kill();
        area.removeAttribute("data-orbit");
        tracks.forEach(({ pathElement, gradient }) => {
          pathElement.removeAttribute("d");
          gradient.replaceChildren();
        });
        slots.forEach(({ slot, layers }) => {
          slot.style.removeProperty("--orbit-front");
          slot.style.removeProperty("--orbit-back");
          layers.forEach((layer) => {
            layer.style.transform = "";
          });
        });
      };
    }

    // Rebuild only the orbit on media changes. The hero's pin owns its refresh.
    function updateOrbit() {
      stopOrbit?.();
      stopOrbit = startOrbit(mobileLayout.matches);
    }
    motionPreference.addEventListener("change", updateOrbit);
    mobileLayout.addEventListener("change", updateOrbit);
    updateOrbit();
    return () => {
      motionPreference.removeEventListener("change", updateOrbit);
      mobileLayout.removeEventListener("change", updateOrbit);
      stopOrbit?.();
    };
  }, [container, layout, scene]);

  return layout;
}

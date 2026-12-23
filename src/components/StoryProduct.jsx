import { useEffect, useRef } from "react";

const areaObservers = new WeakMap();

function observeProductsArea(area, callback) {
  let entry = areaObservers.get(area);
  if (!entry) {
    const callbacks = new Set();
    const observer = new ResizeObserver(() => callbacks.forEach((notify) => notify()));
    observer.observe(area);
    entry = { callbacks, observer };
    areaObservers.set(area, entry);
  }
  entry.callbacks.add(callback);
  return () => {
    entry.callbacks.delete(callback);
    if (entry.callbacks.size === 0) {
      entry.observer.disconnect();
      areaObservers.delete(area);
    }
  };
}

const nudges = {
  ArrowUp: [0, -8],
  ArrowDown: [0, 8],
  ArrowLeft: [-8, 0],
  ArrowRight: [8, 0],
};

// [Representative dimension in cm, matching span in image-box units].
// Spans account for transparent margins, CSS cutouts, and diagonal props.
const productDimensions = {
  "hair-dryer": [26, 1], scissors: [17, 1], hairbrush: [24, 1],
  spray: [21, 1], "cream-jar": [10, .81],
  "mist-spray": [17, .95], "luxury-cleansing-gel": [18, .69], "jade-roller": [15, .84],
  "green-face-mask-set": [19, .89], "golden-serum": [11, .81], "facial-steamer": [24, .81],
  "body-oil": [18, .54], "herbal-compress": [22, .88], lavender: [23, .69],
  "aromatherapy-candle": [22, .86], "rose-scrub": [11, .86], "gold-water-bowl": [24, .82],
  "rose-gold-brush-set": [18, .94], "rose-gold-manicure-kit": [18, .76], "cuticle-oil": [10, .85],
  "luxury-nail-art-kit": [18, .97], "rose-gold-uv-lamp": [22, .80],
  // The image has two bottles. Calibrate against the height of one bottle.
  "nail-polish": [7.5, .51],
  "amber-perfume": [12, .65], "ruby-jhumkas": [8, .70], "kumkum-box": [8, .73],
  "bridal-brush-set": [19, .98], "highlighter-compact": [9, 1],
  "eyeshadow-palette": [18, .98], "champagne-lipstick": [8, .90],
};

function constrain(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default function StoryProduct({ product, index, active, orbit = false }) {
  const control = useRef(null);
  const position = useRef({ x: 0, y: 0 });
  const drag = useRef(null);
  const returnTimer = useRef(null);
  const label = product.alt || product.src.split("/").pop().replace(/\.[^.]+$/, "").replace(/-/g, " ");
  const [lengthCm, visibleFraction] = productDimensions[product.productId] ?? [15, 1];
  const imageBoxCm = lengthCm / visibleFraction;

  function setOffset(element, offset) {
    if (orbit) element.closest(".product-orbit-slot").style.setProperty("--drag-offset", offset || "0px 0px");
    else element.style.translate = offset;
  }

  function moveTo(element, x, y) {
    const area = element.closest(".scene-products").getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const current = position.current;
    const next = {
      x: constrain(x, current.x + area.left - box.left, current.x + area.right - box.right),
      y: constrain(y, current.y + area.top - box.top, current.y + area.bottom - box.bottom),
    };
    position.current = next;
    setOffset(element, next.x || next.y ? `${next.x}px ${next.y}px` : "");
  }

  useEffect(() => {
    const element = control.current;
    const area = element.closest(".scene-products");
    const unobserve = observeProductsArea(area, () => {
      const { x, y } = position.current;
      if (x || y) moveTo(element, x, y);
    });
    return () => {
      unobserve();
      clearTimeout(returnTimer.current);
    };
  }, []);

  function interruptReturn(element) {
    clearTimeout(returnTimer.current);
    if (!element.hasAttribute("data-returning")) return;

    const [x = 0, y = 0] = getComputedStyle(element).translate.split(" ")
      .map((value) => Number.parseFloat(value) || 0);
    position.current = { x, y };
    element.removeAttribute("data-returning");
    setOffset(element, `${x}px ${y}px`);
  }

  function returnHome(element) {
    clearTimeout(returnTimer.current);
    if (drag.current) return;

    position.current = { x: 0, y: 0 };
    element.setAttribute("data-returning", "");
    setOffset(element, "");
  }

  function startDrag(event) {
    if (!active || drag.current || !event.isPrimary || event.button !== 0) return;
    const element = event.currentTarget;
    interruptReturn(element);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: position.current };
    element.setPointerCapture(event.pointerId);
    element.setAttribute("data-dragging", "");
  }

  function continueDrag(event) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    moveTo(event.currentTarget, start.origin.x + event.clientX - start.x, start.origin.y + event.clientY - start.y);
  }

  function stopDrag(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.removeAttribute("data-dragging");
    returnHome(event.currentTarget);
  }

  function handleKey(event) {
    const nudge = nudges[event.key];
    if (!nudge || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation();
    if (drag.current) return;

    const element = event.currentTarget;
    interruptReturn(element);
    const { x, y } = position.current;
    moveTo(element, x + nudge[0], y + nudge[1]);
    returnTimer.current = setTimeout(() => returnHome(element), 650);
  }

  const className = `obj product-${product.productId || index}`;
  const style = { "--product-x-value": `${product.x ?? 50}%`, "--product-y-value": `${product.y ?? 50}%`,
    "--product-size-value": `${product.size ?? 120}px`, "--product-layer": product.layer ?? 4,
    "--product-image-box-cm": imageBoxCm };
  const artwork = <img src={product.src} alt="" draggable="false"
    decoding="async" style={orbit ? undefined : { rotate: `${product.rotation ?? 0}deg` }} />;
  const button = (
    <button ref={control} type="button" className={className}
      tabIndex={active ? 0 : -1} aria-label={`Move ${label}. Use arrow keys to move or Enter to reset.`}
      data-parallax-y={product.parallaxY}
      style={style}
      onPointerDown={startDrag} onPointerMove={continueDrag} onPointerUp={stopDrag}
      onPointerCancel={stopDrag} onLostPointerCapture={stopDrag}
      onKeyDown={handleKey} onClick={(event) => {
        if (event.detail === 0) returnHome(event.currentTarget);
      }}>
      {artwork}
    </button>
  );

  if (!orbit) return button;
  return (
    <>
      <div className="product-orbit-layer product-orbit-layer--front">{button}</div>
      <div className="product-orbit-layer product-orbit-layer--back" aria-hidden="true">
        <div className={className} style={style}>{artwork}</div>
      </div>
    </>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { serviceScenes as scenes } from "../data/scenes";
import "./Services.css";

const positions = ["center", "right", "back-right", "back-left", "left"];
const wrap = (index) => (index + scenes.length) % scenes.length;

function alignToCard(panel, frame, card) {
  const origin = card.getBoundingClientRect();
  const destination = frame.getBoundingClientRect();
  panel.style.setProperty("--card-x", `${origin.left - destination.left}px`);
  panel.style.setProperty("--card-y", `${origin.top - destination.top}px`);
  panel.style.setProperty("--card-scale-x", origin.width / destination.width);
  panel.style.setProperty("--card-scale-y", origin.height / destination.height);
}

function ServiceImage({ src, eager }) {
  const [state, setState] = useState("loading");
  return (
    <>
      {state === "error" && <span className="service-image-fallback">Image unavailable</span>}
      {state !== "error" && <img src={src} alt="" loading={eager ? "eager" : "lazy"} decoding="async"
        data-image-state={state} onLoad={() => setState("ready")} onError={() => setState("error")} />}
    </>
  );
}

export default function Services({ onBook }) {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(null);
  const [paused, setPaused] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const waveRef = useRef(null);
  const cardRefs = useRef([]);
  const pendingFocus = useRef(false);
  const dialogRef = useRef(null);
  const frameRef = useRef(null);
  const panelRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    const wave = waveRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    }, { threshold: .15 });
    observer.observe(wave);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!visible || keyboardFocus || paused || reduceMotion || selected) return;
    const timer = window.setInterval(() => {
      if (matchMedia("(hover: hover)").matches && waveRef.current?.parentElement.matches(":hover")) return;
      setActive((index) => wrap(index - 1));
    }, 3500);
    return () => window.clearInterval(timer);
  }, [active, keyboardFocus, paused, reduceMotion, selected, visible]);

  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    cardRefs.current[active]?.focus({ preventScroll: true });
  }, [active]);

  function handleCarouselKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    pendingFocus.current = event.target.classList.contains("services-card");
    setActive((index) => wrap(index + (event.key === "ArrowLeft" ? -1 : 1)));
  }

  useLayoutEffect(() => {
    if (!selected) return;
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    if (dialog.open) return;
    dialog.dataset.phase = "start";
    dialog.showModal();
    dialog.querySelector(".services-dialog-close").focus({ preventScroll: true });
    alignToCard(panel, frameRef.current, openerRef.current);
    // Commit the source geometry before the transition to the centered layout.
    panel.getBoundingClientRect();
    dialog.dataset.phase = "open";
  }, [selected]);

  async function closeCard(bookingId) {
    const dialog = dialogRef.current;
    if (!dialog.open || dialog.dataset.phase === "closing") return;
    const panel = panelRef.current;
    alignToCard(panel, frameRef.current, openerRef.current);
    dialog.dataset.phase = "closing";
    panel.getBoundingClientRect();
    await Promise.allSettled(panel.getAnimations().map((animation) => animation.finished));
    dialog.close();
    setSelected(null);
    if (bookingId) onBook(bookingId);
    else openerRef.current?.focus({ preventScroll: true });
  }

  return (
    <section id="services" className="section" tabIndex={-1} aria-labelledby="services-heading">
      <p className="eyebrow">The AURA touch</p>
      <h2 id="services-heading" className="title">Our services</h2>
      <div className="services-carousel" role="region" aria-roledescription="carousel" aria-label="Salon services"
        onFocus={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false); }}
        onKeyDown={handleCarouselKey}>
        <div className="services-wave" ref={waveRef}>
        {scenes.map((service, index) => {
          const position = positions[wrap(index - active)];
          const hidden = position.startsWith("back");
          return (
          <div className="services-wave-slot" key={service.id} data-position={position} aria-hidden={hidden || undefined} ref={(slot) => { if (slot) slot.inert = hidden; }}>
            <button
              ref={(element) => { cardRefs.current[index] = element; }}
              className={`services-card services-art services-art--${service.id}`}
              type="button"
              aria-haspopup="dialog"
              data-selected={selected?.id === service.id || undefined}
              onClick={(event) => {
                openerRef.current = event.currentTarget;
                setSelected(service);
              }}
            >
              {service.model && <ServiceImage src={service.model} />}
              <span className="services-card-label">
                <span>{service.title}</span><span className="services-card-arrow" aria-hidden="true">↗</span>
              </span>
            </button>
          </div>
          );
        })}
        </div>
        <div className="services-wave-controls">
          <button className="services-wave-arrow" type="button" aria-label="Previous service" onClick={() => setActive((index) => wrap(index - 1))}>‹</button>
          <div className="services-wave-dots" role="group" aria-label="Select a service">
            {scenes.map((service, index) => (
              <button key={service.id} type="button" aria-label={`Show ${service.title}`}
                aria-current={active === index ? "true" : undefined} onClick={() => setActive(index)} />
            ))}
          </div>
          <button className="services-wave-arrow" type="button" aria-label="Next service" onClick={() => setActive((index) => wrap(index + 1))}>›</button>
        </div>
        {!reduceMotion && <button className="services-wave-toggle" type="button" onClick={() => setPaused((previous) => !previous)}>
          {paused ? "Play carousel" : "Pause carousel"}
        </button>}
      </div>
      <dialog
        ref={dialogRef}
        className="services-dialog"
        aria-labelledby="service-detail-title"
        aria-describedby="service-detail-description"
        data-lenis-prevent
        onCancel={(event) => { event.preventDefault(); void closeCard(); }}
        onClick={(event) => { if (event.target === event.currentTarget) void closeCard(); }}
      >
        {selected && (
          <div className="services-dialog-frame" ref={frameRef}>
            <div className="services-detail" ref={panelRef}>
              <button className="services-dialog-close" type="button" aria-label="Close service details" onClick={() => void closeCard()}>
                <span aria-hidden="true">×</span>
              </button>
              <div className={`services-detail-art services-art services-art--${selected.id}`}>
                {selected.model && <ServiceImage key={selected.model} src={selected.model} eager />}
              </div>
              <div className="services-detail-copy">
                <h3 id="service-detail-title">{selected.title}</h3>
                <p id="service-detail-description">{selected.desc}</p>
                {selected.price && <p>{selected.price}</p>}
                <button className="btn" type="button" onClick={() => void closeCard(selected.id)}>
                  Book this service
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

import { useId, useRef, useState } from "react";
import { useProductOrbit } from "../hooks/useProductOrbit";
import StoryProduct from "./StoryProduct";

export default function StoryScene({ scene, index, active, onBook, onExplore }) {
  const model = scene.storyModel ?? scene.model;
  const Heading = scene.id === "natural-look" ? "h1" : "h2";
  const [imageFailed, setImageFailed] = useState(false);
  const products = useRef(null);
  const orbit = useProductOrbit(scene.id, active, products);
  const trackId = useId();

  return (
    <article className={`slide story-slide slide-${index} scene-${scene.id}`} aria-label={scene.title}
      aria-hidden={!active} ref={(slide) => { if (slide) slide.inert = !active; }} data-scene-active={active ? "" : undefined}>
      <div className="bg" style={{ "--c1": scene.bg[0], "--c2": scene.bg[1] }} />
      {scene.id !== "nails" && <span className="bignum" aria-hidden="true">0{index + 1}</span>}
      <div className="model-wrap">
        <div className="model-mask">
          {model && !imageFailed ? (
            scene.id === "natural-look" ? (
              <div className="model natural-portrait">
                <img src={model} alt="" decoding="async" fetchpriority="high" onError={() => setImageFailed(true)} />
              </div>
            ) : scene.id === "hair" ? (
              <img className="model" src={model} alt="" loading="eager" decoding="async"
                onError={() => setImageFailed(true)} />
            ) : (
              <div className="model aligned-portrait">
                <img src={model} alt="" decoding="async" onError={() => setImageFailed(true)} />
              </div>
            )
          ) : <div className={`model-fallback fallback-${scene.id}`} aria-hidden="true" />}
        </div>
      </div>

      {scene.showProducts !== false && !!scene.objects?.length && <div className="scene-products" ref={products}>
        {orbit && ["back", "front"].map((layer) => (
          <svg key={layer} className={`product-orbit-track product-orbit-track--${layer}`} aria-hidden="true">
            <defs>
              <linearGradient id={`${trackId}-${layer}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" />
            </defs>
            <path fill="none" stroke={`url(#${trackId}-${layer})`} />
          </svg>
        ))}
        {scene.objects.map((entry, objectIndex) => {
          const product = typeof entry === "string" ? { src: entry } : entry;
          const key = product.productId ?? product.src;
          const button = <StoryProduct product={product} index={objectIndex} active={active} orbit={Boolean(orbit)} />;
          return orbit ? (
            <div className="product-orbit-slot" key={key}
              data-orbit-mobile={orbit.mobile.includes(objectIndex) ? "" : undefined}>
              {button}
            </div>
          ) : <StoryProduct key={key} product={product} index={objectIndex} active={active} orbit={Boolean(orbit)} />;
        })}
      </div>}

      <div className="copy scene-copy" data-scene={index}>
        <Heading>{scene.id === "nails" ? <>Hands &amp; <br />Nail Care</> : scene.id === "hair" ? <>Hair <br />Styling</> : scene.title}</Heading>
        <p className="tag">{scene.tag}</p>
        <p>{scene.desc}</p>
        <div className="hero-ctas">
          <button className="btn" onClick={() => onBook(scene.id === "natural-look" ? "hair" : scene.id)}>
            {scene.id === "bridal" ? "Book an appointment" : "Book now"}
          </button>
          <button className="btn ghost" onClick={onExplore}>Explore services</button>
        </div>
      </div>
    </article>
  );
}


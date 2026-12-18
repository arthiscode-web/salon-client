import { useRef, useState } from "react";
import { useProductOrbit } from "../hooks/useProductOrbit";
import StoryProduct from "./StoryProduct";

export default function StoryScene({ scene, index, active, onBook, onExplore }) {
  const model = scene.storyModel ?? scene.model;
  const Heading = scene.id === "natural-look" ? "h1" : "h2";
  const [imageFailed, setImageFailed] = useState(false);
  const products = useRef(null);
  const orbit = useProductOrbit(scene.id, active, products);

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
                <img src={model} alt="" decoding="async" fetchPriority="high" onError={() => setImageFailed(true)} />
              </div>
            ) : (
              <img className="model" src={model} alt="" loading={active || index === 1 ? "eager" : "lazy"}
                decoding="async" onError={() => setImageFailed(true)} />
            )
          ) : <div className={`model-fallback fallback-${scene.id}`} aria-hidden="true" />}
        </div>
      </div>

      {scene.showProducts !== false && !!scene.objects?.length && <div className="scene-products" ref={products}>
        {orbit && <>
          <span className="product-orbit-track product-orbit-track--back" aria-hidden="true" />
          <span className="product-orbit-track product-orbit-track--front" aria-hidden="true" />
        </>}
        {scene.objects.map((entry, objectIndex) => {
          const product = typeof entry === "string" ? { src: entry } : entry;
          const key = product.productId ?? product.src;
          const button = <StoryProduct product={product} index={objectIndex} active={active} />;
          return orbit ? (
            <div className="product-orbit-slot" key={key}
              data-orbit-mobile={orbit.mobile.includes(objectIndex) ? "" : undefined}>
              {button}
            </div>
          ) : <StoryProduct key={key} product={product} index={objectIndex} active={active} />;
        })}
      </div>}

      <div className="copy scene-copy" data-scene={index}>
        <Heading>{scene.id === "nails" ? <>Hands &amp;<br />Nail Care</> : scene.id === "hair" ? <>Hair<br />Styling</> : scene.title}</Heading>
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


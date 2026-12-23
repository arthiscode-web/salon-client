// Transform the artwork buttons, independently of the orbit layers and drag offsets.
export function addProductTransition(story, { tools, tracks }, start, duration, entering) {
  if (!tools.length) return;

  // Front and back copies of a product animate together as they move around the model.
  const staggerWindow = duration * .24;
  const productCount = Math.ceil(tools.length / 2);
  const timing = {
    duration: duration - staggerWindow,
    stagger: (index) => staggerWindow * Math.floor(index / 2) / Math.max(1, productCount - 1),
  };
  const hidden = { autoAlpha: 0, scale: .5 };
  if (entering) {
    story.fromTo(tools, hidden, {
      ...timing, autoAlpha: 1, scale: 1, ease: "power2.out", immediateRender: false,
    }, start);
    story.fromTo(tracks, { opacity: 0 }, { opacity: 1, duration, immediateRender: false }, start);
  } else {
    story.to(tools, { ...timing, ...hidden, ease: "power2.in" }, start);
    story.to(tracks, { opacity: 0, duration }, start);
  }
}

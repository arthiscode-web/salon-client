// Animate the buttons so the orbit slots and drag offsets keep their own transforms.
export function addProductSpinExit(story, tools, start) {
  story.to(tools, {
    rotation: index => index % 2 ? -150 : 150,
    rotationY: index => index % 2 ? 130 : -130,
    scale: .5,
    opacity: 0,
    duration: .32,
    stagger: { amount: .08 },
    ease: "power2.in",
  }, start + .16);
}

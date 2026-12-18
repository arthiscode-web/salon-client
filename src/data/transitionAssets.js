export const skinCareAssets = {
  model: "/assets/models/skin.png",
  products: [
    "/assets/products/skincare/cleansing-gel.webp",
    "/assets/products/skincare/exfoliating-scrub.webp",
    "/assets/products/skincare/face-mask.webp",
    "/assets/products/skincare/face-serum.webp",
    "/assets/products/skincare/moisturizer.webp",
  ],
};

const transitionRoot = "/assets/transitions/hair-to-skin";

export const creamAssets = {
  jar: "/assets/objects/hair/cream-jar-flat.webp",
  splash: `${transitionRoot}/cream-splash.webp`,
  // Versioned URLs prevent a previously cached missing/stale transition image
  // from being reused after the revised artwork was added.
  wave: `${transitionRoot}/cream-wave.webp?v=phase24-20261214`,
  texture: `${transitionRoot}/cream-texture.webp?v=phase24-20261214`,
  droplets: `${transitionRoot}/cream-droplets.webp?v=phase24-20261214`,
  lid: "/assets/products/hair/cream-lid.webp",
};

export const hairToSkinAssets = {
  essential: [
    creamAssets.jar,
    skinCareAssets.model,
    ...skinCareAssets.products,
    creamAssets.splash,
    creamAssets.wave,
    creamAssets.texture,
  ],
  optional: [creamAssets.droplets, creamAssets.lid],
};

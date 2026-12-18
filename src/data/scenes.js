import { creamAssets, skinCareAssets } from "./transitionAssets";

const EXT = "png"; // switch to "webp" once the optimized files are ready
const m = (id) => `/assets/models/${id}.${EXT}`;
const skinProp = (id) => `/assets/products/skincare/${id}.webp`;
const bodyProp = (id) => `/assets/products/bodycare/${id}.webp`;
const nailProp = (id) => `/assets/products/nails/${id}.webp`;
const bridalProp = (id) => `/assets/products/bridal/${id}.webp`;
export const scenes = [
  { id: "natural-look", title: "Natural Look", tag: "Your beauty, in its own light.",
    desc: "A fresh, effortless look shaped around your natural features and personal style.",
    price: "", model: m("natural-base"), bg: ["#4b3022", "#170e0a"], showProducts: false, objects: [] },
  { id: "hair", title: "Hair Styling", tag: "Cuts, colour and blowouts that move.",
    desc: "Precision cuts, glossy colour, keratin smoothing and styling for every occasion.",
    price: "", model: m("hair"), bg: ["#5a3418", "#1c110c"],
    objects: [
      { productId: "hair-dryer", alt: "Hair dryer", src: "/assets/objects/hair/dryer.webp", x: 36, y: 23, size: 152, rotation: 18, layer: 2, parallaxY: 7 },
      { productId: "scissors", alt: "Styling scissors", src: "/assets/objects/hair/scissors.webp", x: 76, y: 20, size: 137, rotation: 30, layer: 5, parallaxY: 10 },
      { productId: "hairbrush", alt: "Round hairbrush", src: "/assets/objects/hair/brush.webp", x: 43, y: 67, size: 169, rotation: -10, layer: 4, parallaxY: -12 },
      { productId: "spray", alt: "Hair spray", src: "/assets/objects/hair/spray.webp", x: 86, y: 43, size: 158, rotation: 18, layer: 3, parallaxY: -8 },
      { productId: "cream-jar", alt: "Hair cream jar", src: creamAssets.jar, x: 80, y: 70, size: 165, rotation: -12, layer: 5, parallaxY: -6 },
    ] },
  { id: "skin", title: "Skin Care", tag: "Radiance, restored.",
    desc: "Facials, glow treatments and clean-ups matched to your skin type.",
    price: "", model: skinCareAssets.model, bg: ["#4a3530", "#1a1210"],
    objects: [
      { productId: "mist-spray", alt: "Facial mist", src: skinProp("mist-spray"), x: 90, y: 59, size: 154, rotation: -5, parallaxY: 8 },
      { productId: "luxury-cleansing-gel", alt: "Cleansing gel pump bottle with a lily and aloe", src: "/assets/products/skincare/luxury-cleansing-gel.png", x: 82, y: 79, size: 125, rotation: 5, parallaxY: -9 },
      { productId: "jade-roller", alt: "Jade facial roller", src: skinProp("jade-roller"), x: 47, y: 64, size: 143, rotation: 12, parallaxY: -11 },
      { productId: "green-face-mask-set", alt: "Green face mask bowl with an applicator brush", src: "/assets/products/skincare/green-face-mask-set.png", x: 86, y: 39, size: 130, rotation: 2, parallaxY: 9 },
      { productId: "golden-serum", alt: "Golden serum dropper", src: skinProp("golden-serum"), x: 53, y: 45, size: 133, rotation: 8, parallaxY: -7 },
      { productId: "facial-steamer", alt: "Rose gold facial steamer with a towel and spa accessories", src: "/assets/products/skincare/facial-steamer.png", x: 80, y: 24, size: 145 },
    ] },
  { id: "body", title: "Body & Feet Care", tag: "Slow down. Unwind.",
    desc: "Massage, body polishing, pedicures and spa rituals.",
    price: "", model: m("body"), bg: ["#4a3320", "#1a110b"],
    objects: [
      { productId: "body-oil", alt: "Amber body oil", src: bodyProp("body-oil"), x: 51, y: 30, size: 212.8, rotation: -8, parallaxY: 9 },
      { productId: "herbal-compress", alt: "Herbal spa compresses on a wooden tray", src: "/assets/products/bodycare/herbal-compress.png", x: 50, y: 67, size: 134, rotation: 7, parallaxY: -8 },
      { productId: "lavender", alt: "Lavender sprig", src: bodyProp("lavender"), x: 89, y: 54, size: 158, rotation: 6, parallaxY: 7 },
      { productId: "aromatherapy-candle", alt: "Lit aromatherapy candle on a spa tray", src: "/assets/products/bodycare/aromatherapy-candle.png", x: 83, y: 76, size: 126, rotation: -6, parallaxY: -9 },
      { productId: "rose-scrub", alt: "Rose sugar scrub", src: bodyProp("rose-scrub"), x: 84, y: 37, size: 149, rotation: -4, parallaxY: 8 },
      { productId: "gold-water-bowl", alt: "Gold water bowl with rose petals", src: "/assets/products/bodycare/gold-water-bowl.png", x: 80, y: 58, size: 141 },
    ] },
  { id: "nails", title: "Hands & Nail Care", tag: "Every detail, crafted.",
    desc: "Manicures, gel colour, nail art and extensions.",
    price: "", model: m("nails"), bg: ["#4a1f1c", "#1a0d0b"],
    objects: [
      { productId: "rose-gold-brush-set", alt: "Rose gold nail art brushes in a crystal holder", src: "/assets/products/nails/rose-gold-brush-set.png", x: 78, y: 23, size: 114, rotation: -5, parallaxY: 7 },
      { productId: "rose-gold-manicure-kit", alt: "Open rose gold manicure kit with grooming tools", src: "/assets/products/nails/rose-gold-manicure-kit.png", x: 86, y: 32, size: 115, rotation: 4, parallaxY: -8 },
      { productId: "cuticle-oil", alt: "Cuticle oil", src: nailProp("cuticle-oil"), x: 47, y: 66, size: 115, rotation: -7, parallaxY: -7 },
      { productId: "luxury-nail-art-kit", alt: "Nail art kit with nail tips and rhinestones", src: "/assets/products/nails/luxury-nail-art-kit.png", x: 85, y: 49, size: 134, rotation: 6, parallaxY: 9 },
      { productId: "nail-polish", alt: "Red nail polish bottles", src: nailProp("nail-polish"), x: 48, y: 29, size: 133, rotation: -5, parallaxY: 8 },
      { productId: "rose-gold-uv-lamp", alt: "Rose gold UV nail lamp with a violet glow", src: "/assets/products/nails/rose-gold-uv-lamp.png", x: 81, y: 67, size: 123, rotation: 5, parallaxY: -8 },
    ] },
  { id: "bridal", title: "Bridal Makeup", tag: "Your most beautiful day.",
    desc: "Complete bridal looks with trials, jewellery styling and hair.",
    price: "", model: m("bridal"), bg: ["#5a2418", "#1a0c09"],
    objects: [
      { productId: "amber-perfume", alt: "Amber perfume bottle", src: bridalProp("amber-perfume"), x: 50, y: 30, size: 126, rotation: -8 },
      { productId: "ruby-jhumkas", alt: "Ruby and pearl gold jhumkas", src: bridalProp("ruby-jhumkas"), x: 86, y: 25, size: 131, rotation: 7 },
      { productId: "kumkum-box", alt: "Gold kumkum box", src: bridalProp("kumkum-box"), x: 88, y: 65, size: 124, rotation: 5 },
      { productId: "bridal-brush-set", alt: "Rose gold makeup brush set", src: "/assets/products/bridal/makeup-brush-set.png", x: 50, y: 69, size: 136 },
      { productId: "highlighter-compact", alt: "Rose gold highlighter compact", src: "/assets/products/bridal/highlighter-compact.png", x: 46, y: 46, size: 120 },
      { productId: "eyeshadow-palette", alt: "Rose gold eyeshadow palette", src: "/assets/products/bridal/eyeshadow-palette.png", x: 90, y: 45, size: 136 },
      { productId: "champagne-lipstick", alt: "Champagne gold red lipstick", src: "/assets/products/bridal/champagne-lipstick.png", x: 80, y: 65, size: 110 },
    ] },
];

export const serviceScenes = scenes.filter((scene) => scene.id !== "natural-look");

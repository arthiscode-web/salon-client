const imageLoads = new Map();

function loadImage(url, retryFailed) {
  const cached = imageLoads.get(url);
  if (cached && !(retryFailed && cached.failed)) return cached.promise;

  const entry = { failed: false };
  entry.promise = new Promise((resolve, reject) => {
    const image = new Image();
    image.fetchPriority = "low";
    image.onload = async () => {
      try {
        if (typeof image.decode === "function") await image.decode();
        resolve(image);
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new Error(`Image failed to load: ${url}`));
    image.src = url;
  }).catch((error) => {
    entry.failed = true;
    throw error;
  });
  imageLoads.set(url, entry);
  return entry.promise;
}

export async function preloadAssets(urls, { retryFailed = false, onSettled } = {}) {
  const assets = [...new Set(urls)];
  const results = await Promise.allSettled(assets.map(async (url) => {
    let loaded = false;
    try {
      await loadImage(url, retryFailed);
      loaded = true;
    } finally {
      onSettled?.(url, loaded);
    }
  }));

  return {
    loadedAssets: assets.filter((_, index) => results[index].status === "fulfilled"),
    failedAssets: assets.filter((_, index) => results[index].status === "rejected"),
  };
}

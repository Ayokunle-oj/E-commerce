const loaded = new Set<string>();

/** Downloads pictures in the background, so they are ready before the buyer scrolls to them. */
export function preloadImages(paths: (string | undefined)[]) {
  for (const path of paths) {
    if (!path || loaded.has(path)) continue;
    loaded.add(path);
    const image = new Image();
    image.fetchPriority = "low";
    image.src = path;
  }
}

/** Load the batch scene and the tag model together, only once a preview is near the screen. */
export async function createTags(canvas: HTMLCanvasElement, count: number, signal: AbortSignal) {
  const [{ createBatchScene }, { tagDesign }] = await Promise.all([import('./batch-scene'), import('./tag-design')]);
  if (!signal.aborted) return createBatchScene(canvas, count, signal, tagDesign);
}

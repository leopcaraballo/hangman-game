export class RandomWordSelector {
  static select(items, randomFn = Math.random) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("No hay elementos disponibles para seleccionar.");
    }

    const safeRandom = typeof randomFn === "function" ? randomFn : Math.random;
    const index = Math.floor(safeRandom() * items.length);
    const boundedIndex = Math.max(0, Math.min(index, items.length - 1));

    return items[boundedIndex];
  }
}

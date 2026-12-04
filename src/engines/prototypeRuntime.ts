export function createInstrumentRuntime(root: HTMLElement) {
  const elements = new Map(Array.from(root.querySelectorAll("[id]"), (node) => [node.id, node]));
  const disposables = new AbortController();
  const timers = new Set<number>();
  const frames = new Set<number>();

  function element<T extends HTMLElement | SVGElement = HTMLElement>(id: string): T {
    const node = elements.get(id);
    if (!node) throw new Error(`Missing instrument element: ${id}`);
    return node as T;
  }

  function all(selector: string) {
    return root.querySelectorAll<HTMLElement>(selector);
  }

  function listenWindow<K extends keyof WindowEventMap>(
    type: K,
    callback: (event: WindowEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ) {
    window.addEventListener(type, callback, { ...options, signal: disposables.signal });
  }

  function animate(callback: FrameRequestCallback) {
    const id = window.requestAnimationFrame((now) => {
      frames.delete(id);
      callback(now);
    });
    frames.add(id);
    return id;
  }

  function later(callback: () => void, delay: number) {
    const id = window.setTimeout(() => {
      timers.delete(id);
      callback();
    }, delay);
    timers.add(id);
    return id;
  }

  function cancelTimer(id: number) {
    window.clearTimeout(id);
    timers.delete(id);
  }

  function dispose() {
    disposables.abort();
    frames.forEach((id) => window.cancelAnimationFrame(id));
    timers.forEach(cancelTimer);
    frames.clear();
  }

  return { element, all, listenWindow, animate, later, cancelTimer, dispose };
}

export function translatedText(dictionary: unknown, path: string): string | undefined {
  let value = dictionary;
  for (const key of path.split(".")) {
    if (typeof value !== "object" || !value || !Object.hasOwn(value, key)) return;
    value = (value as Record<string, unknown>)[key];
  }
  return typeof value === "string" ? value : undefined;
}

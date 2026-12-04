import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { MAP_SIZE } from "./transitData";
import { clamp, clampView, MAX_ZOOM, MIN_ZOOM, zoomAt, type Viewport } from "./viewport";

const HOME = clampView(MAP_SIZE, 0, 0, 1);

interface Drag {
  pointerId: number;
  x: number;
  y: number;
  scale: number;
  start: Viewport;
  moved: boolean;
}

export function useSvgViewport() {
  const svgRef = useRef<SVGSVGElement>(null);
  const viewRef = useRef(HOME);
  const frame = useRef(0);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [view, setView] = useState(HOME);
  const [isPanning, setIsPanning] = useState(false);

  function update(next: Viewport) {
    viewRef.current = next;
    setView(next);
  }

  function stopAnimation() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    function onWheel(event: WheelEvent) {
      if (event.ctrlKey) return;
      const matrix = svg?.getScreenCTM();
      if (!svg || !matrix || event.deltaY === 0) return;
      event.preventDefault();
      stopAnimation();
      const visible = svg.viewBox.baseVal;
      const cursor = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      const current = viewRef.current;
      const x = current.x + current.width * clamp((cursor.x - visible.x) / visible.width, 0, 1);
      const y = current.y + current.height * clamp((cursor.y - visible.y) / visible.height, 0, 1);
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 300 : 1);
      update(zoomAt(MAP_SIZE, current, { x, y }, Math.exp(clamp(-delta * 0.0018, -0.65, 0.65))));
    }
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      svg.removeEventListener("wheel", onWheel);
      stopAnimation();
    };
  }, []);

  function focusOn(x: number, y: number, zoom: number) {
    stopAnimation();
    const from = viewRef.current;
    const to = clampView(MAP_SIZE, x - MAP_SIZE.width / (2 * zoom), y - MAP_SIZE.height / (2 * zoom), zoom);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update(to);
      return;
    }
    const start = performance.now();
    function tick(now: number) {
      const progress = clamp((now - start) / 280, 0, 1);
      const eased = 1 - (1 - progress) ** 4;
      const z = from.zoom + (to.zoom - from.zoom) * eased;
      const centerX = from.x + from.width / 2;
      const centerY = from.y + from.height / 2;
      update(clampView(MAP_SIZE,
        centerX + (to.x + to.width / 2 - centerX) * eased - MAP_SIZE.width / (2 * z),
        centerY + (to.y + to.height / 2 - centerY) * eased - MAP_SIZE.height / (2 * z),
        z,
      ));
      frame.current = progress < 1 ? requestAnimationFrame(tick) : 0;
    }
    frame.current = requestAnimationFrame(tick);
  }

  function zoomBy(factor: number) {
    const current = viewRef.current;
    focusOn(current.x + current.width / 2, current.y + current.height / 2,
      clamp(current.zoom * factor, MIN_ZOOM, MAX_ZOOM));
  }

  function reset() {
    focusOn(MAP_SIZE.width / 2, MAP_SIZE.height / 2, 1);
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    stopAnimation();
    suppressClick.current = false;
    drag.current = {
      pointerId: event.pointerId, x: event.clientX, y: event.clientY,
      scale: Math.hypot(matrix.a, matrix.b), start: viewRef.current, moved: false,
    };
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const pointer = drag.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    const x = event.clientX - pointer.x;
    const y = event.clientY - pointer.y;
    if (!pointer.moved) {
      if (Math.hypot(x, y) <= 4) return;
      pointer.moved = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsPanning(true);
    }
    update(clampView(MAP_SIZE, pointer.start.x - x / pointer.scale,
      pointer.start.y - y / pointer.scale, pointer.start.zoom));
  }

  function endDrag(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setIsPanning(false);
  }

  function onPointerLeave(event: PointerEvent<SVGSVGElement>) {
    if (drag.current && !drag.current.moved) endDrag(event);
  }

  function onLostPointerCapture(event: PointerEvent<SVGSVGElement>) {
    if (event.target === event.currentTarget) endDrag(event);
  }

  function onClickCapture(event: MouseEvent<SVGSVGElement>) {
    if (suppressClick.current && event.detail > 0) {
      suppressClick.current = false;
      event.stopPropagation();
    }
  }

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    if (event.target !== event.currentTarget) return;
    const current = viewRef.current;
    const step = current.width / 12;
    switch (event.key) {
      case "+": case "=": zoomBy(1.35); break;
      case "-": zoomBy(1 / 1.35); break;
      case "Home": reset(); break;
      case "ArrowLeft": stopAnimation(); update(clampView(MAP_SIZE, current.x - step, current.y, current.zoom)); break;
      case "ArrowRight": stopAnimation(); update(clampView(MAP_SIZE, current.x + step, current.y, current.zoom)); break;
      case "ArrowUp": stopAnimation(); update(clampView(MAP_SIZE, current.x, current.y - step, current.zoom)); break;
      case "ArrowDown": stopAnimation(); update(clampView(MAP_SIZE, current.x, current.y + step, current.zoom)); break;
      default: return;
    }
    event.preventDefault();
  }

  return {
    svgRef,
    viewBox: `${view.x} ${view.y} ${view.width} ${view.height}`,
    zoom: view.zoom,
    isPanning,
    focusOn, zoomBy, reset,
    bind: {
      onPointerDown, onPointerMove, onPointerLeave, onPointerUp: endDrag,
      onPointerCancel: endDrag, onLostPointerCapture, onClickCapture, onKeyDown,
    },
  };
}

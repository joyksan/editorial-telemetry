export interface MapSize {
  width: number;
  height: number;
}

export interface MapPoint {
  x: number;
  y: number;
}

export interface Viewport extends MapSize, MapPoint {
  zoom: number;
}

export const MIN_ZOOM = 0.85;
export const MAX_ZOOM = 4.5;

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function clampView(size: MapSize, x: number, y: number, zoom: number): Viewport {
  const z = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
  const width = size.width / z;
  const height = size.height / z;
  const padX = size.width * 0.15;
  const padY = size.height * 0.15;
  return {
    x: clamp(x, -padX, size.width - width + padX),
    y: clamp(y, -padY, size.height - height + padY),
    width, height, zoom: z,
  };
}

export function zoomAt(size: MapSize, view: Viewport, point: MapPoint, factor: number) {
  const zoom = clamp(view.zoom * factor, MIN_ZOOM, MAX_ZOOM);
  const ratio = view.zoom / zoom;
  return clampView(size,
    point.x - (point.x - view.x) * ratio,
    point.y - (point.y - view.y) * ratio,
    zoom,
  );
}

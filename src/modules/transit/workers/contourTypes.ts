export interface ContourLevelSpec {
  value: number;
  isMajor: boolean;
  kind: "land" | "sea";
  label?: string;
}

export interface ContourWorkerRequest {
  requestId: number;
  cols: number;
  rows: number;
  viewWidth: number;
  viewHeight: number;
  // Row-major samples. The sender gives up ownership when posting this buffer.
  field: Float32Array;
  levels: readonly ContourLevelSpec[];
}

export interface ContourLabelAnchor {
  x: number;
  y: number;
  angleDeg: number;
  text: string;
}

export interface ContourLayerResult extends Omit<ContourLevelSpec, "label"> {
  pathD: string;
  labels: ContourLabelAnchor[];
}

export type ContourWorkerResponse =
  | { requestId: number; elapsedMs: number; layers: ContourLayerResult[] }
  | { requestId: number; error: string };

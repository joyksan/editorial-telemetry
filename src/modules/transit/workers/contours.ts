import type { ContourLabelAnchor, ContourLayerResult, ContourWorkerRequest } from "./contourTypes";

interface Point {
  x: number;
  y: number;
  edge: number;
}

type Segment = [Point, Point];
type Edge = 0 | 1 | 2 | 3;

const CASES: readonly (readonly Edge[])[] = [
  [], [3, 2], [1, 2], [3, 1], [0, 1], [0, 3, 1, 2], [0, 2], [0, 3],
  [0, 3], [0, 2], [0, 1, 3, 2], [0, 1], [3, 1], [1, 2], [3, 2], [],
];

function findSegments(
  { field, cols, rows, viewWidth, viewHeight }: ContourWorkerRequest,
  level: number,
): Segment[] {
  const segments: Segment[] = [];
  const dx = viewWidth / (cols - 1);
  const dy = viewHeight / (rows - 1);

  for (let row = 0; row < rows - 1; row++) {
    for (let col = 0; col < cols - 1; col++) {
      const tl = row * cols + col;
      const tr = tl + 1;
      const bl = tl + cols;
      const br = bl + 1;
      const a = field[tl], b = field[tr], c = field[br], d = field[bl];
      const cell = (a >= level ? 8 : 0) | (b >= level ? 4 : 0) |
        (c >= level ? 2 : 0) | (d >= level ? 1 : 0);
      if (cell === 0 || cell === 15) continue;

      let edges = CASES[cell];
      if ((cell === 5 || cell === 10) && (a + b + c + d) / 4 < level) {
        edges = CASES[cell === 5 ? 10 : 5];
      }

      const point = (edge: Edge): Point => {
        // Neighboring cells use the same grid-edge ID, even at exact vertex hits.
        switch (edge) {
          case 0: return { x: (col + (level - a) / (b - a)) * dx, y: row * dy, edge: tl * 2 };
          case 1: return { x: (col + 1) * dx, y: (row + (level - b) / (c - b)) * dy, edge: tr * 2 + 1 };
          case 2: return { x: (col + (level - d) / (c - d)) * dx, y: (row + 1) * dy, edge: bl * 2 };
          case 3: return { x: col * dx, y: (row + (level - a) / (d - a)) * dy, edge: tl * 2 + 1 };
        }
      };

      for (let i = 0; i < edges.length; i += 2) {
        segments.push([point(edges[i]), point(edges[i + 1])]);
      }
    }
  }
  return segments;
}

function stitchSegments(segments: Segment[]): Point[][] {
  const adjacency = new Map<number, number[]>();
  segments.forEach((pair, index) => {
    for (const { edge } of pair) {
      const attached = adjacency.get(edge);
      if (attached) attached.push(index);
      else adjacency.set(edge, [index]);
    }
  });

  const visited = new Uint8Array(segments.length);
  const lines: Point[][] = [];
  const extend = (line: Point[]) => {
    let tip = line[line.length - 1];
    for (;;) {
      const next = adjacency.get(tip.edge)?.find((index) => !visited[index]);
      if (next === undefined) return;
      visited[next] = 1;
      const [a, b] = segments[next];
      tip = a.edge === tip.edge ? b : a;
      line.push(tip);
    }
  };

  segments.forEach(([a, b], index) => {
    if (visited[index]) return;
    visited[index] = 1;
    const line = [a, b];
    extend(line);
    if (line[0].edge !== line[line.length - 1].edge) {
      line.reverse();
      extend(line);
    }
    lines.push(line);
  });
  return lines;
}

function formatLines(lines: Point[][], label?: string) {
  const paths: string[] = [];
  const labels: ContourLabelAnchor[] = [];
  for (const line of lines) {
    const first = line[0];
    const closed = first.edge === line[line.length - 1].edge;
    const points = (closed ? line.slice(0, -1) : line)
      .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .filter((point, index, all) => index === 0 || point !== all[index - 1]);
    if (points.length < 2) continue;
    paths.push(`M${points.join("L")}${closed ? "Z" : ""}`);
    if (label && line.length >= 16) {
      const mid = Math.floor(line.length / 2);
      const prev = line[mid - 2];
      const next = line[mid + 2];
      const angle = Math.atan2(next.y - prev.y, next.x - prev.x) * 180 / Math.PI;
      const angleDeg = angle > 90 ? angle - 180 : angle < -90 ? angle + 180 : angle;
      labels.push({ x: line[mid].x, y: line[mid].y, angleDeg, text: label });
    }
  }
  return { pathD: paths.join(""), labels };
}

export function extractContours(request: ContourWorkerRequest): ContourLayerResult[] {
  const { cols, rows, field, viewWidth, viewHeight, levels } = request;
  if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 2 || rows < 2 ||
      field.length !== cols * rows || !Number.isFinite(viewWidth) || viewWidth <= 0 ||
      !Number.isFinite(viewHeight) || viewHeight <= 0 || !field.every(Number.isFinite)) {
    throw new Error("Invalid terrain grid");
  }

  return levels.map(({ value, kind, isMajor, label }) => ({
    value, kind, isMajor,
    ...formatLines(stitchSegments(findSegments(request, value)), isMajor ? label : undefined),
  }));
}

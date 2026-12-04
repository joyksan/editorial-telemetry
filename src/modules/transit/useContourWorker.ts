import { useEffect, useRef, useState } from "react";
import { makeContourRequest } from "./terrain";
import type { RouteId } from "./transitData";
import type { ContourLayerResult, ContourWorkerResponse } from "./workers/contourTypes";

type TerrainRoute = Exclude<RouteId, "yurikamome">;
type Result = { layers: ContourLayerResult[]; elapsedMs: number } | { error: string };

export function useContourWorker(id: RouteId) {
  const worker = useRef<Worker | null>(null);
  const request = useRef(0);
  const [results, setResults] = useState<Partial<Record<TerrainRoute, Result>>>({});
  const result = id === "yurikamome" ? undefined : results[id];

  useEffect(() => () => {
    worker.current?.terminate();
    worker.current = null;
  }, []);

  useEffect(() => {
    if (id === "yurikamome" || result) return;
    let active = true;
    const requestId = ++request.current;
    const complete = (value: Result) => {
      if (active) setResults((previous) => ({ ...previous, [id]: value }));
    };

    let instance: Worker | undefined;
    const onResponse = ({ data }: MessageEvent<ContourWorkerResponse>) => {
      if (data.requestId === requestId) complete(data);
    };
    const onError = () => {
      instance?.terminate();
      if (worker.current === instance) worker.current = null;
      complete({ error: "Worker unavailable" });
    };

    try {
      worker.current ??= new Worker(new URL("./workers/contour.worker.ts", import.meta.url), { type: "module" });
      instance = worker.current;
      instance.addEventListener("message", onResponse);
      instance.addEventListener("error", onError);
      instance.addEventListener("messageerror", onError);
      const payload = makeContourRequest(id, requestId);
      instance.postMessage(payload, [payload.field.buffer]);
    } catch {
      queueMicrotask(() => {
        if (active) onError();
      });
    }

    return () => {
      active = false;
      instance?.removeEventListener("message", onResponse);
      instance?.removeEventListener("error", onError);
      instance?.removeEventListener("messageerror", onError);
    };
  }, [id, result]);

  return result;
}

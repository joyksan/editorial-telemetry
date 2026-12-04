import type { ContourWorkerRequest, ContourWorkerResponse } from "./contourTypes";
import { extractContours } from "./contours";

const worker: DedicatedWorkerGlobalScope = self as DedicatedWorkerGlobalScope;

worker.onmessage = ({ data }: MessageEvent<ContourWorkerRequest>) => {
  const start = performance.now();
  let response: ContourWorkerResponse;
  try {
    const layers = extractContours(data);
    response = { requestId: data.requestId, elapsedMs: performance.now() - start, layers };
  } catch (error) {
    response = { requestId: data.requestId, error: String(error) };
  }
  worker.postMessage(response);
};

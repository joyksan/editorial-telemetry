import { useState } from "react";
import { GridCell } from "../../../components/layout/GridCell";
import type { SpecDictionary } from "../specData";

const CURVES = [
  { key: "precision", timing: "var(--ease-precision)", code: "cubic-bezier(.16, 1, .3, 1)" },
  { key: "step", timing: "steps(7, end)", code: "steps(7, end)" },
  { key: "bounce", timing: "cubic-bezier(.34, 1.56, .64, 1)", code: "cubic-bezier(.34, 1.56, .64, 1)" },
] as const;

export function MotionLab({ text }: { text: SpecDictionary }) {
  const [run, setRun] = useState(0);
  return (
    <GridCell className="col-span-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-medium">{text.motion}</h2>
        <button type="button" className="instrument-control" onClick={() => setRun((value) => value + 1)}>{text.play}</button>
      </div>
      <div className="mt-3 grid gap-3">
        {CURVES.map(({ key, timing, code }) => (
          <div key={key} className="grid items-center gap-1.5 border-t border-hairline pt-2 sm:grid-cols-[14rem_minmax(0,1fr)]">
            <div>
              <p className="text-xs">{text[key]}</p>
              <code className="telemetry-num text-[10px] text-ink-secondary">{code}</code>
            </div>
            <div className="spec-motion-track" aria-hidden="true">
              <div key={run} className={`spec-motion-runner ${run > 0 ? "spec-motion-running" : ""}`}
                style={{ animationTimingFunction: timing }}>
                <span className={`block size-2 ${key === "precision" ? "bg-signal" : "bg-ink-secondary"}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-ink-secondary">{text.description}</p>
    </GridCell>
  );
}

import { useEffect, useRef, type ReactNode } from "react";

interface InstrumentSurfaceProps {
  className: string;
  start: (root: HTMLDivElement) => () => void;
  children: ReactNode;
}

export function InstrumentSurface({ className, start, children }: InstrumentSurfaceProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    // Strict Mode replays effects before this microtask runs.
    queueMicrotask(() => {
      if (!disposed) cleanup = start(node);
    });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [start]);

  return (
    <div ref={root} className={`col-span-12 grid min-w-0 grid-cols-12 gap-px bg-hairline ${className}`}>
      {children}
    </div>
  );
}

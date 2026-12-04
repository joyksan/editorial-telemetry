import type { ReactNode } from "react";

interface GridCellProps {
  children: ReactNode;
  className?: string;
  flush?: boolean;
}

export function GridCell({ children, className = "", flush = false }: GridCellProps) {
  return (
    <section
      className={[
        "bg-canvas min-w-0",
        flush ? "p-0" : "p-4 md:p-6",
        className,
      ].join(" ")}
    >
      {children}
    </section>
  );
}
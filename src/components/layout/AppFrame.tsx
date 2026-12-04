import type { ComponentProps } from "react";
import "./appFrame.css";

export function AppFrame({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={`app-frame ${className}`}
    />
  );
}

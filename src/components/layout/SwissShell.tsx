import { useEffect, type ReactNode } from "react";
import type { ModuleId } from "../../moduleNavigation";
import { useTelemetryStore } from "../../stores/useTelemetryStore";
import "../../styles/tokens.css";
import { TelemetryBar } from "../telemetry/TelemetryBar";

interface SwissShellProps {
  activeModule: ModuleId;
  children: ReactNode;
}

export function SwissShell({ activeModule, children }: SwissShellProps) {
  const xRay = useTelemetryStore((s) => s.xRay);
  const setCursor = useTelemetryStore((s) => s.setCursor);

  // 뷰포트 커서 좌표를 rAF 단위로 쓰로틀링하여 전역 텔레메트리에 공급
  useEffect(() => {
    let rafId = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        setCursor(Math.round(e.clientX), Math.round(e.clientY));
        rafId = 0;
      });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [setCursor]);

  return (
    <div className="min-h-screen w-full bg-canvas text-ink-primary">
      {/* 1px 헤어라인을 gap-px로 생성하는 12컬럼 스위스 셸 */}
      <div
        data-module={activeModule}
        className="relative mx-auto grid min-h-screen max-w-[1440px] grid-cols-12 grid-rows-[auto_minmax(0,1fr)_auto] gap-px border-x border-hairline bg-hairline min-[1025px]:data-[module=transit]:h-dvh min-[1025px]:data-[module=transit]:min-h-[720px]"
      >
        {/* 상단 고정 뷰파인더 바 */}
        <header className="sticky top-0 z-30 col-span-12 bg-canvas">
          <TelemetryBar />
        </header>

        {/* 모듈 슬롯: 각 모듈은 내부적으로 12컬럼 서브그리드 구성 */}
        <main className="col-span-12 grid min-h-0 grid-cols-12 gap-px bg-hairline">
          {children}
        </main>

        {/* 하단 공통 시스템 푸터 */}
        <footer className="col-span-12 flex flex-wrap items-center justify-between gap-x-4 bg-canvas px-4 py-2.5 text-[11px] text-ink-secondary">
          <span className="telemetry-num">37.5665 N, 126.9780 E</span>
          <span className="spec-label">EDITORIAL TECHNICAL MINIMALISM // 1PX GRID</span>
          <span className="telemetry-num">SYS.V1.0</span>
        </footer>

        {/* [X-RAY] 12컬럼 정렬 실측 오버레이 */}
        {xRay && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-y-0 left-1/2 z-40 grid w-full max-w-[1440px] -translate-x-1/2 grid-cols-12 gap-px"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="flex items-end justify-center border-x border-signal/20 bg-signal/[0.03] pb-2"
              >
                <span className="telemetry-num text-[9px] text-signal/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { memo, useId } from "react";
import type { SceneMode } from "../signalData";
import { duskArt, lunarArt, opticalArt } from "./viewfinderGeometry";

function OpticalAssembly() {
  return (
    <>
      <g fill="none" stroke="var(--vf-rule)" strokeWidth="0.7">
        <path d="M32 301H563M52 307v-12M94 305v-8M136 305v-8M178 307v-12M220 305v-8M262 305v-8M304 307v-12M346 305v-8M388 305v-8M430 307v-12M472 305v-8M514 305v-8M556 307v-12" />
        <path d="M50 102v151m0-143h12m-12 42h7m-7 42h7m-7 42h12M510 83h59v52m0 97v31h-30" />
        <path d="M52 198H190m283 0h89" strokeDasharray="3 5" />
        <path d={opticalArt.axis} strokeDasharray="10 4 2 4" />
      </g>
      <g fill="none">
        <path d={opticalArt.rays} stroke="var(--vf-rule)" strokeWidth="0.7" strokeDasharray="2 4" />
        <path d={opticalArt.ribs} stroke="var(--vf-secondary)" opacity=".55" strokeWidth=".8" />
        {opticalArt.sections.map((outline, index) => (
          <path key={outline} d={outline}
            stroke={index % 3 === 0 ? "var(--vf-ink)" : "var(--vf-secondary)"}
            opacity={index % 3 === 0 ? ".64" : ".41"}
            strokeWidth={index % 3 === 0 ? ".9" : ".64"} />
        ))}
        <path d={opticalArt.lens[0]} fill="var(--vf-field)" fillOpacity=".87" stroke="var(--vf-ink)" strokeWidth="1" />
        <path d={opticalArt.lens[1]} fill="var(--vf-plane)" stroke="var(--vf-rule)" strokeWidth=".75" />
        <path d={opticalArt.engraving} stroke="var(--vf-ink)" strokeWidth=".66" opacity=".61" />
        {opticalArt.lens.slice(2).map((outline, index) => (
          <path key={outline} d={outline} stroke={index === 0 ? "var(--vf-ink)" : "var(--vf-secondary)"}
            strokeWidth={index === 0 ? ".95" : ".67"} opacity={index === 0 ? ".83" : ".68"} />
        ))}
      </g>
      <g transform={`translate(${opticalArt.focalPoint.join(" ")})`} fill="none">
        <circle r="13" stroke="var(--vf-rule)" strokeDasharray="1 4" strokeWidth=".7" />
        <path d="M-7 0h4m6 0h4M0-7v4m0 6v4" stroke="var(--signal-accent)" strokeWidth=".85" />
        <rect x="-1" y="-1" width="2" height="2" fill="var(--signal-accent)" />
      </g>
    </>
  );
}

function DuskCorridor() {
  const fadeId = useId();
  const maskId = useId();

  return (
    <>
      <defs>
        <linearGradient id={fadeId}>
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset=".17" stopColor="white" />
          <stop offset=".91" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="400">
          <rect width="600" height="400" fill={`url(#${fadeId})`} />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <g fill="none" stroke="var(--vf-sky-rule)" strokeWidth=".7">
          <path d="M58 104h42m-21-7v14m20 9h92m-40 10h28M326 91h89m-78 8h58M430 146h105m-91 8h68" />
          <path d="M59 144H197m8 0h43M428 195h131" opacity=".58" />
        </g>
        {duskArt.landscape.map(({ silhouette, rim }, index) => (
          <g key={silhouette}>
            <path d={silhouette} fill={`var(--vf-ridge-${index + 1})`} />
            <path d={rim} fill="none" stroke="var(--vf-rule)" strokeWidth=".65" />
          </g>
        ))}
        <g fill="none" stroke="var(--vf-secondary)">
          <path d={duskArt.field} strokeWidth=".56" opacity=".34" />
          <path d={duskArt.corridor} strokeWidth=".7" opacity=".65" />
        </g>
        <path d={duskArt.conductors} fill="none" stroke="var(--vf-secondary)" strokeWidth=".77" />
        {duskArt.poles.map(({ shaft, hardware }, index) => (
          <g key={shaft} opacity={0.56 + index * 0.14}>
            <path d={shaft} fill="var(--vf-ink)" />
            <path d={hardware} fill="none" stroke="var(--vf-ink)" strokeWidth={0.65 + index * 0.13} />
          </g>
        ))}
        <path d="M20 211h64m4 0h12m406 0h66m-17-5v10" fill="none" stroke="var(--vf-secondary)" strokeWidth=".7" strokeDasharray="5 5" opacity=".52" />
      </g>
    </>
  );
}

function LunarPlate() {
  const shadeId = useId();
  const [cx, cy] = lunarArt.center;
  const r = lunarArt.radius;
  const tilt = `rotate(${lunarArt.tilt} ${cx} ${cy})`;

  return (
    <>
      <g fill="none" stroke="var(--vf-rule)" strokeWidth=".7">
        <ellipse cx={cx} cy={cy} rx="204" ry="75" transform={tilt} strokeDasharray="4 5" />
        <ellipse cx={cx} cy={cy} rx="225" ry="91" transform={tilt} strokeDasharray="1 5" />
        <path d="M57 190H565M331 35v310M58 128v125m0-125h10m-10 31h6m-6 62h6m-6 32h10M95 319h458" strokeDasharray="3 5" />
        <path d="M105 314v10m45-8v6m45-6v6m45-8v10m45-8v6m45-6v6m45-8v10m45-8v6m45-6v6m45-8v10" />
        <path d="M490 87h57v40m0 115v36h-38M136 80H91v41m0 129v35h45" />
      </g>
      <g transform={tilt}>
        <defs>
          <clipPath id={shadeId}><path d={lunarArt.shade} /></clipPath>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="var(--vf-paper)" />
        <path d={lunarArt.grid} fill="none" stroke="var(--vf-rule)" strokeWidth=".65" />
        <path d={lunarArt.contours} fill="none" stroke="var(--vf-secondary)" strokeWidth=".7" opacity=".55" />
        <path d={lunarArt.hatching} clipPath={`url(#${shadeId})`} fill="none"
          stroke="var(--vf-secondary)" strokeWidth=".55" opacity=".46" />
        <path d={lunarArt.terminator} fill="none" stroke="var(--signal-accent)" strokeWidth="1.1" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--vf-ink)" strokeWidth="1.05" />
        <path d={lunarArt.ticks} fill="none" stroke="var(--vf-secondary)" strokeWidth=".65" opacity=".7" />
        <path d="M331 52v16m-4-8h8m-4 258v9m-4-4h8" fill="none" stroke="var(--vf-secondary)" strokeWidth=".85" />
      </g>
      <g transform={tilt}>
        <circle cx={cx + 204} cy={cy} r="7" fill="none" stroke="var(--vf-rule)" strokeWidth=".7" />
        <rect x={cx + 202.5} y={cy - 1.5} width="3" height="3" fill="var(--signal-accent)" />
      </g>
    </>
  );
}

const plates = {
  paper: OpticalAssembly,
  dusk: DuskCorridor,
  lunar: LunarPlate,
};

export const ViewfinderArtwork = memo(function ViewfinderArtwork({ scene }: { scene: SceneMode }) {
  const Plate = plates[scene];
  return (
    <svg className="viewfinder-artwork" viewBox="0 0 600 400" aria-hidden="true" focusable="false">
      <Plate />
    </svg>
  );
});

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
  const clipId = useId();
  const [cx, cy] = lunarArt.center;

  return (
    <>
      <defs>
        <clipPath id={clipId}><circle cx={cx} cy={cy} r={lunarArt.radius} /></clipPath>
      </defs>
      <g fill="none" stroke="var(--vf-rule)" strokeWidth=".75">
        <ellipse cx={cx} cy={cy} rx="202" ry="83" transform={`rotate(-16 ${cx} ${cy})`} />
        <ellipse cx={cx} cy={cy} rx="220" ry="98" transform={`rotate(-16 ${cx} ${cy})`} strokeDasharray="1 5" />
        <path d="M65 184H570m-239-153v309" strokeDasharray="3 6" />
        <path d="M68 178v12m482-12v12m-225-150h12m-12 288h12M448 90l40-40h47M221 282l-38 38h-35" />
      </g>
      <g fill="var(--vf-ink)">
        {lunarArt.stars.map(({ x, y, intensity }) => (
          <circle key={x} cx={x} cy={y} r={intensity > .95 ? 1.06 : .49} opacity={.14 + intensity * .3} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={lunarArt.radius} fill="var(--vf-plane)" />
      <g clipPath={`url(#${clipId})`}>
        <path d={lunarArt.illuminated} fill="#c4c6bd" />
        {lunarArt.maria.map((outline) => <path key={outline} d={outline} fill="#777d78" opacity=".22" />)}
        <path d={lunarArt.terminator} fill="none" stroke="#8e938c" strokeWidth="3" opacity=".45" />
        {lunarArt.stipple.map((dots, index) => (
          <path key={dots} d={dots} fill="none" stroke={index === 2 ? "#f4f3e8" : "#525956"}
            strokeLinecap="round" strokeWidth=".61" opacity={index === 0 ? ".67" : ".48"} />
        ))}
        {lunarArt.craters.map(({ cx: x, cy: y, depth, radius, slope, light }) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${slope})`} opacity={light > 0 ? ".35" : ".2"}>
            <ellipse rx={radius} ry={depth} fill={light > 0 ? "#8d948e" : "#23282d"}
              stroke={light > 0 ? "#707771" : "#777f85"} strokeWidth=".55" />
            <path d={`M${-radius} 0A${radius} ${depth} 0 0 1 ${radius} 0`}
              fill="none" stroke={light > 0 ? "#f3f2e2" : "#929a9b"} strokeWidth=".7" />
          </g>
        ))}
      </g>
      <circle cx={cx} cy={cy} r={lunarArt.radius} fill="none" stroke="var(--vf-secondary)" strokeWidth=".83" />
      <path d="M321 62h20m-10-4v8m-117 118h-8m246 0h-8m-123 122h20m-10-4v8" fill="none" stroke="var(--vf-secondary)" strokeWidth=".72" />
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

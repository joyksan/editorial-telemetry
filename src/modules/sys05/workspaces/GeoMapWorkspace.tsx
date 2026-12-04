import { WorkspaceTitle } from "./WorkspaceTitle";

export function GeoMapWorkspace() {
  return (
    <section id="ws-geomap" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Korea and Japan Vector Cartography">
      <WorkspaceTitle id="geoHeading">[ 02 / GEO_MAP ]</WorkspaceTitle>
      <div className="grid-cell span-12 px-4 py-2 flex flex-wrap items-center justify-between gap-2 telemetry text-[10.5px]">
        <div className="flex flex-wrap items-center gap-1" id="geoLayerBar">
          <button type="button" className="sys-btn is-active" data-glayer="contours" data-copy-attrs="" title="CONTOURS" lang="en">[x] CONTOURS</button>
          <button type="button" className="sys-btn is-active" data-glayer="graticule" data-copy-attrs="" title="GRATICULE" lang="en">[x] GRATICULE</button>
          <button type="button" className="sys-btn is-active" data-glayer="cables" data-copy-attrs="" title="CABLES" lang="en">[x] CABLES</button>
          <button type="button" className="sys-btn is-active" data-glayer="radar" data-copy-attrs="" title="RADAR" lang="en">[x] RADAR</button>
          <button type="button" className="sys-btn is-active" data-glayer="labels" data-copy-attrs="" title="LABELS" lang="en">[x] LABELS</button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" id="geoMeasureBtn" className="wire-btn py-0.5 px-2 text-[10.5px]">[ MEASURE: OFF ]</button>
          <button type="button" id="geoClearMeasBtn" className="sys-btn" data-copy="">[CLR]</button>
          <span className="text-[var(--line-hairline)]">|</span>
          <button type="button" id="geoZoomIn" className="sys-btn">[+]</button>
          <button type="button" id="geoZoomOut" className="sys-btn">[-]</button>
          <button type="button" id="geoResetBtn" className="sys-btn" data-copy="">[RESET]</button>
        </div>
      </div>

      {/* Left 9 Cols: Framed Vector Map + Interactive Elevation Profile */}
      <div className="span-9 flex flex-col gap-[1px] bg-[var(--line-hairline)]">
        <div className="geo-frame">
          <div className="geo-corner telemetry">N/E</div>
          <div className="geo-ruler" id="geoRulerTop"></div>
          <div className="geo-corner telemetry">DEG</div>

          <div className="geo-ruler" id="geoRulerLeft"></div>
          <div className="geo-stage" id="geoStage">
            <div className="geo-hud top-2 left-2 flex items-center gap-3 telemetry text-[10px]">
              <div className="flex items-center gap-1"><span className="text-[var(--signal-accent)]">▲</span><span>N</span></div>
              <div className="border-l border-[var(--line-hairline)] pl-3">
                <div className="flex justify-between gap-3 text-[var(--ink-secondary)]"><span>0</span><span id="geoScaleMid">100</span><span id="geoScaleMax">200 KM</span></div>
                <div className="w-[90px] h-[4px] border-l border-r border-b border-[var(--ink-primary)] mt-0.5 flex"><span className="w-1/2 border-r border-[var(--ink-primary)]"></span></div>
              </div>
              <span id="geoZoomVal" className="text-[var(--ink-muted)]">1.00×</span>
            </div>
            <div className="geo-hud bottom-2 left-2 telemetry text-[10px] text-[var(--ink-secondary)]" id="geoHoverCoord">
              LAT 37.567°N // LON 126.978°E // ALT +0038M
            </div>

            <svg id="geoMainSvg" viewBox="0 0 960 600" className="w-full h-full block" role="img" data-copy-attrs="" aria-label="Korea and Japan Topographic Map">
              <defs>
                <pattern id="seaHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="9" stroke="var(--line-faint)" strokeWidth="0.7" />
                </pattern>
              </defs>
              <g id="geoViewport">
                <rect x="-400" y="-400" width="1760" height="1400" fill="url(#seaHatch)" opacity="0.55" />
                <g id="gLayerGraticule"></g>
                <g id="gLayerCoast"></g>
                <g id="gLayerContours"></g>
                <g id="gLayerCables"></g>
                <g id="gLayerRadar"></g>
                <g id="gLayerNodes"></g>
                <g id="gLayerLabels"></g>
                <g id="gLayerMeasure"></g>
                <g id="gLayerScrubDot"></g>
              </g>
              <g id="gLayerCrosshair" pointerEvents="none"></g>
            </svg>
          </div>
          <div className="geo-ruler" id="geoRulerRight"></div>

          <div className="geo-corner telemetry">WGS</div>
          <div className="geo-ruler" id="geoRulerBottom"></div>
          <div className="geo-corner telemetry">84</div>
        </div>

        <section className="grid-cell p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="spec-label" lang="en">ELEVATION &amp; BATHYMETRY CROSS-SECTION</span>
              <span id="geoProfileRoute" className="telemetry text-[11px] text-[var(--signal-accent)]">ICN → TYO</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 telemetry text-[10.5px] text-[var(--ink-secondary)]">
              <span id="geoStatDist">1154.0 KM (623.1 NM)</span>
              <span id="geoStatBear">BRG: 099.4° ESE</span>
              <span id="geoStatRtt">FIBER RTT (n=1.468): 11.3 MS</span>
              <span id="geoStatFlt">FLT: 1H 22M</span>
            </div>
          </div>
          <div className="border border-[var(--line-hairline)] bg-[var(--bg-canvas)]">
            <svg id="geoElevSvg" viewBox="0 0 1000 120" className="w-full h-auto block cursor-crosshair"></svg>
          </div>
        </section>
      </div>

      {/* Right 3 Cols: Waypoint Inspector */}
      <aside className="grid-cell span-3 p-4 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
            <span className="spec-label" lang="en">WAYPOINT INSPECTOR</span>
            <span id="geoInspStatus" lang="en" className="telemetry text-[10px] text-[var(--signal-accent)]">PRIMARY</span>
          </div>
          <div>
            <div id="geoInspCode" className="telemetry text-[11px] text-[var(--ink-muted)]">ICN // 52S CG</div>
            <h2 id="geoInspName" className="editorial-title text-[20px] mt-0.5 m-0">SEOUL</h2>
          </div>
          <div className="grid grid-cols-2 gap-[1px] bg-[var(--line-hairline)] border border-[var(--line-hairline)]">
            <div className="bg-[var(--bg-canvas)] p-2"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">COORDS</div><div id="geoInspCoords" className="telemetry text-[10px] mt-0.5">37.567°N</div></div>
            <div className="bg-[var(--bg-canvas)] p-2"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">ELEVATION</div><div id="geoInspElev" className="telemetry text-[10.5px] mt-0.5">+0038 M</div></div>
          </div>
          <p id="geoInspNote" className="text-[12px] text-[var(--ink-secondary)] leading-[1.6] m-0"></p>
          <button type="button" id="geoMeasFromHereBtn" className="wire-btn is-signal w-full telemetry text-[10.5px]" data-copy="">[ MEASURE FROM HERE ]</button>
          <div className="telemetry text-[10px] text-[var(--ink-muted)]" data-copy="">Click up to 4 points on map in MEASURE mode.</div>
        </div>
        <div className="space-y-1.5 pt-3 border-t border-[var(--line-faint)]">
          <div className="spec-label text-[9.5px] text-[var(--ink-muted)]" lang="en">WAYPOINTS (08)</div>
          <div id="geoQuickList" className="grid grid-cols-2 gap-1"></div>
        </div>
      </aside>
    </section>
  );
}

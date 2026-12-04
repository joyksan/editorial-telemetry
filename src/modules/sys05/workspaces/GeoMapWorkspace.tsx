import { GEO_H, GEO_MAP_SOURCE, GEO_W } from "../sys05Data";
import { WorkspaceTitle } from "./WorkspaceTitle";

export function GeoMapWorkspace() {
  return (
    <section id="ws-geomap" className="swiss-grid workspace-view" data-copy-attrs="" aria-label="Korea and Japan Vector Cartography">
      <WorkspaceTitle id="geoHeading">[ 02 / GEO_MAP ]</WorkspaceTitle>
      <div className="grid-cell span-12 geo-toolbar telemetry">
        <div className="geo-layer-controls" id="geoLayerBar" role="group" aria-label="Map layers" data-copy-attrs="">
          <button type="button" className="sys-btn is-active" aria-pressed="true" data-glayer="contours" data-copy-attrs="" title="CONTOURS" lang="en">[x] CONTOURS</button>
          <button type="button" className="sys-btn is-active" aria-pressed="true" data-glayer="graticule" data-copy-attrs="" title="GRATICULE" lang="en">[x] GRATICULE</button>
          <button type="button" className="sys-btn is-active" aria-pressed="true" data-glayer="cables" data-copy-attrs="" title="CABLES" lang="en">[x] CABLES</button>
          <button type="button" className="sys-btn is-active" aria-pressed="true" data-glayer="radar" data-copy-attrs="" title="RADAR" lang="en">[x] RADAR</button>
          <button type="button" className="sys-btn is-active" aria-pressed="true" data-glayer="labels" data-copy-attrs="" title="LABELS" lang="en">[x] LABELS</button>
        </div>
        <div className="geo-map-controls">
          <button type="button" id="geoMeasureBtn" aria-pressed="false" className="wire-btn py-0.5 px-2 text-[10.5px]">[ MEASURE: OFF ]</button>
          <button type="button" id="geoClearMeasBtn" className="sys-btn" data-copy="">[CLR]</button>
          <span className="text-[var(--line-hairline)]">|</span>
          <button type="button" id="geoZoomIn" title="Zoom in" data-copy-attrs="" className="sys-btn">[+]</button>
          <button type="button" id="geoZoomOut" title="Zoom out" data-copy-attrs="" className="sys-btn">[-]</button>
          <button type="button" id="geoResetBtn" className="sys-btn" data-copy="">[RESET]</button>
        </div>
      </div>

      {/* Left 9 Cols: Framed Vector Map + Interactive Elevation Profile */}
      <div className="span-9 geo-map-column">
        <div className="geo-frame">
          <div className="geo-corner telemetry">N/E</div>
          <div className="geo-ruler" id="geoRulerTop"></div>
          <div className="geo-corner telemetry">DEG</div>

          <div className="geo-ruler" id="geoRulerLeft"></div>
          <div className="geo-stage" id="geoStage">
            <div className="geo-north telemetry" lang="en" aria-hidden="true"><span>N</span><span>↑</span></div>
            <svg id="geoMainSvg" viewBox={`0 0 ${GEO_W} ${GEO_H}`} className="w-full h-full block" role="img" data-copy-attrs="" aria-label="Korea and Japan Topographic Map">
              <defs>
                <pattern id="seaHatch" width="7" height="7" patternUnits="userSpaceOnUse">
                  <path d="M2 4.5h.8" stroke="var(--map-contour)" strokeWidth=".65" opacity=".6" />
                </pattern>
                <clipPath id="geoLandClip"><path id="geoLandClipShape" clipRule="evenodd" /></clipPath>
              </defs>
              <g id="geoViewport">
                <rect x="-400" y="-400" width="1760" height="1400" fill="url(#seaHatch)" opacity="0.55" />
                <g id="gLayerGraticule"></g>
                <path id="geoCoastShape" className="geo-coast" fillRule="evenodd" />
                <g id="gLayerContours" pointerEvents="none"></g>
                <g id="gLayerCables"></g>
                <g id="gLayerRadar"></g>
                <g id="gLayerNodes"></g>
                <g id="gLayerLabels" pointerEvents="none"></g>
                <g id="gLayerMeasure" pointerEvents="none"></g>
                <g id="gLayerScrubDot" pointerEvents="none"></g>
              </g>
              <g id="gLayerCrosshair" visibility="hidden" pointerEvents="none" className="geo-crosshair">
                <path id="geoCrossHorizontal" />
                <path id="geoCrossVertical" />
              </g>
            </svg>
          </div>
          <div className="geo-ruler" id="geoRulerRight"></div>

          <div className="geo-corner telemetry">WGS</div>
          <div className="geo-ruler" id="geoRulerBottom"></div>
          <div className="geo-corner telemetry">84</div>
        </div>

        <div className="grid-cell geo-map-readout telemetry">
          <div className="geo-map-coordinates" lang="en">
            <span id="geoHoverCoord">LAT 37.567°N // LON 126.978°E</span>
            <span id="geoHoverAltitude">EST. +38 M</span>
          </div>
          <div className="geo-map-scale" lang="en" title="Nominal scale at 37.5°N" data-copy-attrs="">
            <span id="geoZoomVal">1.00×</span>
            <span className="geo-scale-rule" aria-hidden="true" />
            <span id="geoScaleMax">— KM</span>
          </div>
          <a href={GEO_MAP_SOURCE} lang="en" target="_blank" rel="noopener noreferrer">NATURAL EARTH ↗</a>
        </div>

      </div>

      {/* Right 3 Cols: Waypoint Inspector */}
      <aside className="grid-cell span-3 geo-inspector">
        <div className="geo-inspector__detail">
          <div className="flex items-center justify-between border-b border-[var(--line-faint)] pb-2">
            <span className="spec-label" lang="en">WAYPOINT INSPECTOR</span>
            <span id="geoInspStatus" lang="en" className="telemetry text-[10px] text-[var(--signal-accent)]">PRIMARY</span>
          </div>
          <div>
            <div id="geoInspCode" className="telemetry text-[11px] text-[var(--ink-muted)]">ICN // 52S CG</div>
            <h2 id="geoInspName" className="editorial-title geo-inspector__name m-0">SEOUL</h2>
          </div>
          <div className="grid grid-cols-2 gap-[1px] bg-[var(--line-hairline)] border border-[var(--line-hairline)]">
            <div className="bg-[var(--bg-canvas)] p-2"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">COORDS</div><div id="geoInspCoords" className="telemetry text-[10px] mt-0.5">37.567°N</div></div>
            <div className="bg-[var(--bg-canvas)] p-2"><div className="spec-label text-[9px] text-[var(--ink-muted)]" lang="en">ELEVATION</div><div id="geoInspElev" className="telemetry text-[10.5px] mt-0.5">+0038 M</div></div>
          </div>
          <p id="geoInspNote" className="text-[12px] text-[var(--ink-secondary)] leading-[1.6] m-0"></p>
          <button type="button" id="geoMeasFromHereBtn" className="wire-btn is-signal w-full telemetry text-[10.5px]" data-copy="">[ MEASURE FROM HERE ]</button>
          <div className="telemetry text-[10px] text-[var(--ink-muted)]" data-copy="">Click up to 4 points on map in MEASURE mode.</div>
        </div>
        <div className="geo-inspector__waypoints">
          <div className="spec-label text-[9.5px] text-[var(--ink-muted)]" lang="en">WAYPOINTS (08)</div>
          <div id="geoQuickList" className="geo-waypoint-list"></div>
        </div>
      </aside>

      <section className="grid-cell span-12 geo-profile" aria-labelledby="geoProfileTitle">
        <div className="geo-panel-heading">
          <h2 id="geoProfileTitle" className="spec-label" lang="en">ELEVATION &amp; BATHYMETRY CROSS-SECTION</h2>
          <span className="telemetry geo-modeled" lang="en">MODELED PROFILE</span>
        </div>
        <dl className="geo-profile-metrics telemetry">
          <div><dt>DISTANCE</dt><dd><span id="geoStatDist">—</span> <small id="geoStatNm"></small></dd></div>
          <div><dt>BEARING</dt><dd id="geoStatBear">—</dd></div>
          <div><dt>FIBER RTT</dt><dd id="geoStatRtt">—</dd></div>
          <div><dt>FLIGHT EST.</dt><dd id="geoStatFlt">—</dd></div>
        </dl>
        <div className="geo-profile-plot">
          <svg id="geoElevSvg" viewBox="0 0 720 148" preserveAspectRatio="none" role="img" aria-labelledby="geoProfileTitle geoProfileRoute" />
          <p id="geoProfileEmpty" className="geo-profile-empty" data-copy="" hidden>Select two or more points to draw a profile.</p>
        </div>
        <div id="geoProfileRoute" className="geo-profile-route telemetry" lang="en">ICN → TYO</div>
      </section>
    </section>
  );
}

import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { translateSys05 } from "../sys05/sys05Copy";
import { InstrumentSurface } from "../../components/layout/InstrumentSurface";
import type { RouteId } from "../../data/routes/railGeometry";
import { startTransitInstruments } from "./transitInstruments";
import { TransitRouteCards } from "./TransitRouteCards";
import "./transitSurface.css";

const routeTabs = [
  { id: "hakone", number: "01", name: "HAKONE", metric: "80‰" },
  { id: "enoden", number: "02", name: "ENODEN", metric: "R28 M" },
  { id: "yurikamome", number: "03", name: "YURIKAMOME", metric: "270°" },
] as const;

const routeSymbols: Record<RouteId, { reference: string; rail: string }> = {
  hakone: { reference: "M2 22H64M8 4V22M31 4V22M56 4V22", rail: "M8 18H47L17 11H52L33 5H58" },
  enoden: { reference: "M2 20q8-3 16 0t16 0t16 0t16 0", rail: "M5 5H20L29 13H50L60 5" },
  yurikamome: { reference: "M2 19H64M19 16v6m21-6v6m16-6v6", rail: "M7 4V14a7 7 0 1 0 7-7H61" },
};

function RouteSymbol({ route }: { route: RouteId }) {
  const { reference, rail } = routeSymbols[route];
  return (
    <svg className="transit-route-symbol" viewBox="0 0 66 24" fill="none" aria-hidden="true">
      <path className="route-symbol-reference" d={reference} />
      <path className="route-symbol-rail" d={rail} />
    </svg>
  );
}

function RailwayToolbar() {
  const lang = useTelemetryStore((state) => state.lang);
  return (
    <div className="transit-toolbar">
      <nav className="transit-lines" aria-label={translateSys05(lang, "Railway line selector")}>
        {routeTabs.map(({ id, number, name, metric }) => (
          <button key={id} type="button" className="inst-btn line-btn" data-line={id} aria-pressed={id === "hakone"} lang="en">
            <span className="route-tab-label"><span>{number}</span> {name}</span>
            <span className="route-tab-key"><RouteSymbol route={id} /><span>{metric}</span></span>
          </button>
        ))}
      </nav>
      <div className="bar-group transit-transport">
        <span className="spec-label" style={{"fontSize":"10px"}}>SIM</span>
        <span id="simClockDisplay" className="telemetry" style={{"fontSize":"12px","fontWeight":"500","color":"var(--ink-primary)","minWidth":"62px"}}>14:14:00</span>
        <span className="bar-divider" />
        <button id="btnPause" type="button" className="inst-btn" aria-pressed="false">[PAUSE]</button>
        <button type="button" className="inst-btn speed-btn" data-speed="1">1X</button>
        <button type="button" className="inst-btn speed-btn is-active" data-speed="10">[10X]</button>
        <button type="button" className="inst-btn speed-btn" data-speed="60">60X</button>
      </div>
    </div>
  );
}

function TopographicAndElevationPanels() {
  const lang = useTelemetryStore((state) => state.lang);
  return (
    <div className="left-stage">
      <section className="module-panel" aria-label={translateSys05(lang, "Topographic Route Map")}>
        <div className="panel-header transit-map-header">
          <div className="bar-group transit-map-layers">
            <span id="mapPanelTitle" className="spec-label">[ 01 / HAKONE TOZAN SURVEY MAP ]</span>
            <div id="dynamicLayerBar" className="bar-group" role="group" aria-label={translateSys05(lang, "Map layers")} />
          </div>
          <div className="bar-group transit-map-tools">
            <button id="btnZoomIn" type="button" className="inst-btn inst-btn--box" title={translateSys05(lang, "Zoom in")}>[+]</button>
            <button id="btnZoomOut" type="button" className="inst-btn inst-btn--box" title={translateSys05(lang, "Zoom out")}>[-]</button>
            <button id="btnZoomReset" type="button" className="inst-btn inst-btn--box" title={translateSys05(lang, "Reset camera")}>[RESET]</button>
            <button id="btnFocusFeature" type="button" className="inst-btn inst-btn--box is-active">[FOCUS: SWITCHBACK]</button>
          </div>
        </div>
        <div id="mapStage" className="map-stage">
          <svg id="mapSvg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid meet" aria-label={translateSys05(lang, "Interactive Topographic Railway Map")}>
            <defs>
              <pattern id="patWaterHatch" width="10" height="6" patternUnits="userSpaceOnUse">
                <path d="M1 3H5" stroke="var(--transit-rule-strong)" opacity=".4" strokeWidth=".65" />
              </pattern>
              <pattern id="patUrbanGrid" width="18" height="18" patternUnits="userSpaceOnUse">
                <path d="M 18 0 L 0 0 0 18" fill="none" stroke="var(--line-faint)" strokeWidth="0.7" />
              </pattern>
              <pattern id="patStreetIdle" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="var(--transit-rule-strong)" strokeWidth="0.9" />
              </pattern>
              <pattern id="patStreetActive" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="var(--signal-accent)" strokeWidth="1" opacity="0.6" />
              </pattern>
              <clipPath id="yuriClipMain">
                <polygon points="0,0 245,0 245,74 228,118 220,164 218,236 226,272 224,332 198,370 198,425 0,425" />
              </clipPath>
              <clipPath id="yuriClipOdaiba">
                <polygon points="444,336 536,336 588,368 638,414 686,436 686,512 536,512 486,464 474,394" />
              </clipPath>
              <clipPath id="yuriClipAriake">
                <polygon points="698,256 802,256 802,386 764,454 698,454 698,368" />
              </clipPath>
              <clipPath id="yuriClipToyosu">
                <polygon points="736,192 818,108 928,108 928,214 840,242 736,242" />
              </clipPath>
            </defs>
            <g id="layerBase" />
            <g id="layerGrid" />
            <g id="layerTerrain" />
            <g id="layerZones" />
            <g id="layerTrack" />
            <g id="layerLockedPath" />
            <g id="layerStations" />
            <g id="layerLabels" />
            <g id="layerProfileSync" style={{"display":"none","pointerEvents":"none"}}>
              <rect id="syncBox" x="-6" y="-6" width="12" height="12" fill="none" stroke="var(--signal-accent)" strokeWidth="1" strokeDasharray="2 2" />
              <rect id="syncDot" x="-2" y="-2" width="4" height="4" fill="var(--signal-accent)" />
            </g>
            <g id="layerTrains" />
            <g id="layerCrosshair" style={{"display":"none","pointerEvents":"none"}}>
              <line id="crossH" x1="0" y1="0" x2="960" y2="0" stroke="var(--ink-muted)" strokeWidth="0.6" strokeDasharray="3 3" />
              <line id="crossV" x1="0" y1="0" x2="0" y2="540" stroke="var(--ink-muted)" strokeWidth="0.6" strokeDasharray="3 3" />
              <rect id="crossBox" x="-3" y="-3" width="6" height="6" fill="none" stroke="var(--ink-secondary)" strokeWidth="0.8" />
            </g>
          </svg>
        </div>
        <div className="panel-footer">
          <div className="bar-group" style={{"gap":"12px"}}>
            <span id="mapCoordReadout" className="telemetry" style={{"fontSize":"10.5px","color":"var(--ink-secondary)"}}>N 35.2392 / E 139.0640</span>
            <span id="mapDatumReadout" className="telemetry hide-sm" style={{"fontSize":"10.5px","color":"var(--ink-primary)"}}>DATUM +337M</span>
          </div>
          <div className="bar-group" style={{"gap":"12px"}}>
            <span id="mapZoomReadout" className="telemetry" style={{"fontSize":"10.5px","color":"var(--ink-secondary)"}}>ZOOM 1.00X</span>
            <span id="mapActiveCount" className="telemetry" style={{"fontSize":"10.5px","color":"var(--signal-accent)"}}>ACTIVE: 05</span>
          </div>
        </div>
      </section>
      <section className="module-panel" aria-label={translateSys05(lang, "Elevation and Alignment Profile")}>
        <div className="panel-header">
          <div className="bar-group" style={{"gap":"8px"}}>
            <span id="elevPanelTitle" className="spec-label" style={{"color":"var(--ink-primary)"}}>{"[ 03 / ELEVATION & ALIGNMENT PROFILE ]"}</span>
            <span id="elevSpecMeta" className="telemetry hide-sm" style={{"fontSize":"10px","color":"var(--ink-muted)"}}>8.9 KM · MAX 80‰</span>
          </div>
          <span id="elevHoverReadout" className="telemetry" style={{"fontSize":"10.5px","color":"var(--ink-secondary)"}}>HOVER PROFILE TO SYNC MAP</span>
        </div>
        <div id="elevationStage" className="elevation-stage">
          <svg id="elevationSvg" viewBox="0 0 960 205" preserveAspectRatio="none" aria-label={translateSys05(lang, "Elevation and Alignment Profile Chart")}>
            <defs>
              <pattern id="patElevHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="var(--line-faint)" strokeWidth="0.9" />
              </pattern>
              <pattern id="patZoneDiag" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="var(--ink-muted)" strokeWidth="0.85" />
              </pattern>
            </defs>
            <g id="elevGrid" />
            <g id="elevExtras" />
            <g id="elevCurve" />
            <g id="elevStations" />
            <g id="elevTrains" />
            <g id="elevCursor" style={{"display":"none","pointerEvents":"none"}}>
              <line id="elevCurLine" x1="0" y1="12" x2="0" y2="178" stroke="var(--signal-accent)" strokeWidth="0.9" strokeDasharray="2 2" />
              <rect id="elevCurDot" x="-2.5" y="-2.5" width="5" height="5" fill="var(--signal-accent)" />
              <rect id="elevCurTagBg" x="6" y="14" width="228" height="17" fill="var(--bg-canvas)" stroke="var(--signal-accent)" strokeWidth="0.8" />
              <text id="elevCurTagTxt" x="11" y="25.5" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink-primary)">KP 0.0 · +96M · 0‰</text>
            </g>
          </svg>
        </div>
      </section>
    </div>
  );
}

function ScheduleAndInstrumentPanels() {
  const lang = useTelemetryStore((state) => state.lang);
  return (
    <aside className="right-rail">
      <section className="module-panel" aria-label={translateSys05(lang, "Schedule and Train Diagram")}>
        <div className="panel-header">
          <span id="schedPanelTitle" className="spec-label" style={{"color":"var(--ink-primary)"}}>{"[ 02 / SCHEDULE & DIAGRAM ]"}</span>
          <div className="bar-group" style={{"gap":"2px"}} role="tablist">
            <button id="tabDiagram" type="button" className="inst-btn is-active" role="tab" aria-selected="true" aria-controls="diagramWrap">[DIAGRAM]</button>
            <span style={{"color":"var(--line-hairline)","fontSize":"10px"}}>|</span>
            <button id="tabTimetable" type="button" className="inst-btn" role="tab" aria-selected="false" aria-controls="timetableWrap" tabIndex={-1}>TIMETABLE</button>
          </div>
        </div>
        <div className="schedule-body">
          <div id="diagramWrap" className="diagram-wrap" role="tabpanel" aria-labelledby="tabDiagram" title={translateSys05(lang, "Drag horizontally to scrub SIM TIME; click any diagonal trajectory to lock unit")}>
            <svg id="diagramSvg" viewBox="0 0 440 430" preserveAspectRatio="none" aria-label={translateSys05(lang, "Train Diagram Stringline Chart")} />
          </div>
          <div id="timetableWrap" className="timetable-wrap" role="tabpanel" aria-labelledby="tabTimetable">
            <div id="ttFilterStrip" className="tt-filter-strip" />
            <div className="tt-head">
              <span className="spec-label" style={{"fontSize":"9.5px"}} data-i18n="tt.time">TIME</span>
              <span className="spec-label" style={{"fontSize":"9.5px"}} data-i18n="tt.unit">UNIT</span>
              <span className="spec-label" style={{"fontSize":"9.5px"}} data-i18n="tt.dir">DIR</span>
              <span className="spec-label" style={{"fontSize":"9.5px"}} data-i18n="tt.status">STATUS</span>
            </div>
            <div id="timetableRows" className="tt-scroll" />
          </div>
        </div>
        <div className="panel-footer">
          <span id="schedFooterLeft" className="telemetry" style={{"fontSize":"10px","color":"var(--ink-secondary)"}}>DRAG DIAGRAM TO SCRUB TIME</span>
          <span id="schedFooterRight" className="telemetry" style={{"fontSize":"10px","color":"var(--ink-muted)"}}>H=15M · SINGLE TRACK</span>
        </div>
      </section>
      <section className="module-panel" aria-label={translateSys05(lang, "Locked Unit Telemetry and Instrument")}>
        <div className="panel-header">
          <div className="bar-group">
            <span className="status-sq" style={{"width":"4px","height":"4px"}} aria-hidden="true" />
            <span id="telPanelTitle" className="spec-label" style={{"color":"var(--ink-primary)"}}>[ 04 / LOCKED UNIT TELEMETRY ]</span>
          </div>
          <div className="bar-group" style={{"gap":"3px"}}>
            <button id="btnPrevUnit" type="button" className="inst-btn inst-btn--box">{"< PREV"}</button>
            <button id="btnNextUnit" type="button" className="inst-btn inst-btn--box">{"NEXT >"}</button>
          </div>
        </div>
        <div className="telemetry-body">
          <div className="unit-banner">
            <div style={{"minWidth":"0"}}>
              <div id="lockUnitId" className="telemetry" style={{"fontSize":"12.5px","fontWeight":"500","color":"var(--signal-accent)","whiteSpace":"nowrap","overflow":"hidden","textOverflow":"ellipsis"}}>TR-402 // SERIES 3000</div>
              <div id="lockUnitDir" className="telemetry" style={{"fontSize":"10.5px","color":"var(--ink-secondary)"}}>UP → GORA</div>
            </div>
            <div style={{"textAlign":"right","flexShrink":"0"}}>
              <div className="spec-label" style={{"fontSize":"9px"}} id="lblNextStop">NEXT STOP</div>
              <div id="lockNextStop" className="telemetry" style={{"fontSize":"11px","fontWeight":"500","color":"var(--signal-accent)"}}>OH53 · T-01:24</div>
            </div>
          </div>
          <div id="statusStrip" className="status-strip is-signal">
            <span id="lockStatusBadge" className="telemetry" style={{"fontSize":"10.5px","fontWeight":"500","color":"var(--signal-accent)"}}>CLIMBING</span>
            <span id="lockKpReadout" className="telemetry" style={{"fontSize":"10px","color":"var(--ink-secondary)"}}>KP 03.80 KM</span>
          </div>
          <div className="kv-grid">
            <div className="kv-cell">
              <div className="spec-label" style={{"fontSize":"9px"}} data-i18n="kv.speed">SPEED</div>
              <div id="kvSpeed" className="telemetry kv-val">24.0 km/h</div>
            </div>
            <div className="kv-cell">
              <div className="spec-label" style={{"fontSize":"9px"}} data-i18n="kv.alt">ALTITUDE</div>
              <div id="kvAlt" className="telemetry kv-val">+337.0 m</div>
            </div>
            <div className="kv-cell">
              <div className="spec-label" style={{"fontSize":"9px"}} data-i18n="kv.grad">GRADIENT</div>
              <div id="kvGrad" className="telemetry kv-val">+80.0 ‰</div>
            </div>
            <div className="kv-cell">
              <div className="spec-label" style={{"fontSize":"9px"}} id="kvFourthLabel">CURVE / ZONE</div>
              <div id="kvFourthVal" className="telemetry kv-val">SB-2</div>
            </div>
          </div>
          <div className="instrument-wrap">
            <div style={{"display":"flex","alignItems":"center","justifyContent":"space-between","gap":"6px"}}>
              <span id="instHeaderLeft" className="spec-label" style={{"fontSize":"9.5px"}}>CLINOMETER // ±80‰ SLOPE</span>
              <span id="instHeaderRight" className="telemetry" style={{"fontSize":"9.5px","color":"var(--signal-accent)"}}>PITCH +4.57°</span>
            </div>
            <div className="instrument-stage">
              <svg id="instrumentSvg" viewBox="0 0 360 88" aria-label={translateSys05(lang, "Line-Specific Precision Telemetry Instrument")} />
            </div>
            <div id="sbProgressWrap" style={{"display":"none"}}>
              <div className="sb-progress-track">
                <div id="sbProgressFill" className="sb-progress-fill" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </aside>
  );
}

function TransitFooter() {
  return (
    <div className="sys-footer">
      <div id="footerLeft" className="telemetry" style={{"color":"var(--ink-secondary)"}}>35.2333° N, 139.1039° E // HAKONE, KANAGAWA</div>
      <div id="footerCenter" className="telemetry hide-sm" style={{"color":"var(--ink-muted)"}}>1435MM GAUGE · DC 750V · MAX 80‰ · 3 Z-SWITCHBACKS</div>
      <div className="telemetry" style={{"color":"var(--ink-primary)"}} lang="en">TRANSIT.SYS // EDITORIAL TECHNICAL MINIMALISM</div>
    </div>
  );
}

export default function TransitModule() {
  return (
    <>
      <InstrumentSurface className="transit-surface" start={startTransitInstruments}>
        <RailwayToolbar />
        <TopographicAndElevationPanels />
        <ScheduleAndInstrumentPanels />
        <TransitFooter />
      </InstrumentSurface>
      <TransitRouteCards />
    </>
  );
}


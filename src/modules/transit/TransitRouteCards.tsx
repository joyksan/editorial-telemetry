import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { translateSys05 } from "../sys05/sys05Copy";
import { ARCHIVE_ENTRIES } from "../index/indexData";

const routes = ARCHIVE_ENTRIES.flatMap((entry) =>
  entry.targetRoute ? [{ ...entry, route: entry.targetRoute }] : [],
);

const labels = {
  ko: { heading: "노선별 스펙", note: "구현 노트" },
  ja: { heading: "路線仕様", note: "実装ノート" },
  en: { heading: "Route specifications", note: "Implementation note" },
};

export function TransitRouteCards() {
  const lang = useTelemetryStore((state) => state.lang);
  const activeRoute = useTelemetryStore((state) => state.transitRoute);
  const selectRoute = useTelemetryStore((state) => state.setTransitRoute);
  const text = labels[lang];

  return (
    <section className="transit-route-specs span-12" aria-labelledby="transitRouteSpecsHeading">
      <h2 className="grid-cell spec-label" id="transitRouteSpecsHeading">{text.heading}</h2>
      <div className="transit-route-specs__grid">
        {routes.map(({ route, serial, lineageTag, title, summary, specs, snippet }) => {
          const selected = route === activeRoute;
          return (
            <article className="grid-cell transit-route-card" data-selected={selected} key={route}>
              <div className="transit-route-card__meta telemetry">
                <span>{serial}</span>
                <span className="spec-label">{translateSys05(lang, lineageTag)}</span>
              </div>
              <h3 className="editorial-title">
                <button type="button" className="transit-route-card__select"
                  data-route-spec={route} aria-controls="mapSvg" aria-pressed={selected} onClick={() => selectRoute(route)}>
                  {title[lang]}
                  <span aria-hidden="true">↗</span>
                </button>
              </h3>
              <p>{summary[lang]}</p>
              <dl className="transit-route-card__metrics">
                {specs.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="spec-label">{translateSys05(lang, label)}</dt>
                    <dd className="telemetry">{translateSys05(lang, value)}</dd>
                  </div>
                ))}
              </dl>
              <details>
                <summary className="spec-label">{text.note}</summary>
                <pre className="telemetry" tabIndex={0}><code>{snippet}</code></pre>
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}

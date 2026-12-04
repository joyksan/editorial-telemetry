import { useTelemetryStore } from "../../stores/useTelemetryStore";
import { ARCHIVE_ENTRIES } from "../index/indexData";

const routes = ARCHIVE_ENTRIES.flatMap((entry) =>
  entry.targetRoute ? [{ ...entry, route: entry.targetRoute }] : [],
);

const labels = {
  ko: "구현 노트",
  ja: "実装ノート",
  en: "Implementation note",
};

export function TransitRouteCards() {
  const lang = useTelemetryStore((state) => state.lang);
  const activeRoute = useTelemetryStore((state) => state.transitRoute);
  const selectRoute = useTelemetryStore((state) => state.setTransitRoute);

  return (
    <section className="transit-route-specs span-12" aria-labelledby="transitRouteSpecsHeading">
      <h2 className="grid-cell spec-label" id="transitRouteSpecsHeading" lang="en">Route specifications</h2>
      <div className="transit-route-specs__grid">
        {routes.map(({ route, serial, lineageTag, title, summary, specs, snippet }) => {
          const selected = route === activeRoute;
          return (
            <article className="grid-cell transit-route-card" data-selected={selected} key={route}>
              <div className="transit-route-card__meta telemetry" lang="en">
                <span>{serial}</span>
                <span className="spec-label">{lineageTag}</span>
              </div>
              <h3 className="editorial-title">
                <button type="button" className="transit-route-card__select"
                  data-route-spec={route} aria-controls="mapSvg" aria-pressed={selected} onClick={() => selectRoute(route)}>
                  {title[lang]}
                  <span aria-hidden="true">↗</span>
                </button>
              </h3>
              <p>{summary[lang]}</p>
              <dl className="transit-route-card__metrics" lang="en">
                {specs.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="spec-label">{label}</dt>
                    <dd className="telemetry">{value}</dd>
                  </div>
                ))}
              </dl>
              <details>
                <summary className="spec-label">{labels[lang]}</summary>
                <pre className="telemetry" tabIndex={0}><code>{snippet}</code></pre>
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}

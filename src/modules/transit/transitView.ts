import type { InstrumentView } from "../../components/layout/InstrumentShell";
import TransitModule, { RailwayToolbar } from "./TransitModule";
import { startTransitInstruments } from "./transitInstruments";
import styles from "./transitSurface.css?raw";

export default {
  styles: [styles],
  start: startTransitInstruments,
  Toolbar: RailwayToolbar,
  Panels: TransitModule,
} satisfies InstrumentView;

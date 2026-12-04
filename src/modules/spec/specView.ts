import type { InstrumentView } from "../../components/layout/InstrumentShell";
import SpecModule, { SpecificationToolbar } from "./SpecModule";
import { startSpecInstruments } from "./specInstruments";
import styles from "./specSurface.css?raw";
import utilities from "./specUtilities.css?raw";

export default {
  styles: [styles, utilities],
  start: startSpecInstruments,
  Toolbar: SpecificationToolbar,
  Panels: SpecModule,
} satisfies InstrumentView;

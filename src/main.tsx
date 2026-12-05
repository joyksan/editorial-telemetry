import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { readSys05Locale } from "./modules/sys05/sys05Copy";
import { useTelemetryStore } from "./stores/useTelemetryStore";
import "./styles/fonts.css";
import "./styles/editorialCore.css";

useTelemetryStore.getState().setLang(readSys05Locale());

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);

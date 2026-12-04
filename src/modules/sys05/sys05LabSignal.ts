import { create } from "zustand";

export const useLabSignal = create(() => ({ isPlaying: false, activeStep: 0, energy: 0 }));

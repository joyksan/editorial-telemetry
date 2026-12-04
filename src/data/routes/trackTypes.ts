export type TrackZone = "normal" | "mountain" | "tunnel" | "bridge" | "street" | "coastal" | "loop270";

export interface TrackPoint {
  x: number;
  y: number;
  distKm: number;
  elevM: number;
}

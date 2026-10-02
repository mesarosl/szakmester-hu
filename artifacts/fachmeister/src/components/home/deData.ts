import regionalMapData from "./regional-map-data.json";

export interface Bundesland {
  id: string;
  name: string;
  label: string;
  cx: number;
  cy: number;
  d: string;
}

export const DE_MAP_SOURCE = regionalMapData.de.source;
export const DE_MAP_VIEWBOX = regionalMapData.de.viewBox;
export const DE_STATE_PATHS: Bundesland[] = regionalMapData.de.regions;
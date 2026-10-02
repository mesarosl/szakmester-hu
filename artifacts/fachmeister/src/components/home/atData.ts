import regionalMapData from "./regional-map-data.json";

export interface Bundesland {
  id: string;
  name: string;
  label: string;
  cx: number;
  cy: number;
  d: string;
}

export const AT_MAP_SOURCE = regionalMapData.at.source;
export const AT_MAP_VIEWBOX = regionalMapData.at.viewBox;
export const AT_STATE_PATHS: Bundesland[] = regionalMapData.at.regions;
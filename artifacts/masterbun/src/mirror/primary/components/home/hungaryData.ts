import countyData from "@/mirror/primary/data/romania-county-paths.json";

export type CountyPath = {
  id: string;
  name: string;
  masters: number;
  d: string;
  cx: number;
  cy: number;
};

export const COUNTY_PATHS: CountyPath[] = countyData.counties.map((county) => ({
  ...county,
  masters: 0,
}));

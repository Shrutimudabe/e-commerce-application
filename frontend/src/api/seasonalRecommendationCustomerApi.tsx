
import api from "./axios";
import type { Product } from "../types/product";

export type Season = "SUMMER" | "MONSOON" | "WINTER" | "YEAR_ROUND";

// Fetch active products matching the selected season
export const getSeasonalRecommendations = async (
  season: Season
): Promise<Product[]> => {
  const response = await api.get<Product[]>(
    `/recommendations/seasonal/current/${season}`
  );

  return response.data;
};

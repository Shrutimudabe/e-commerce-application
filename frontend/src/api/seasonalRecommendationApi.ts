
import api from "./axios";

export type Season = "SUMMER" | "MONSOON" | "WINTER" | "YEAR_ROUND";

export interface SeasonalRecommendationRequest {
  productId: number;
  preparationSeason: Season;
  consumptionSeason: Season;
  preparationReason?: string;
  consumptionReason?: string;
  active: boolean;
}

export interface SeasonalRecommendation {
  id: number;
  productId: number;
  productName: string;
  preparationSeason: Season;
  consumptionSeason: Season;
  preparationReason: string | null;
  consumptionReason: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export const getSeasonalRecommendations = async () => {
  const response = await api.get<SeasonalRecommendation[]>(
    "/admin/seasonal-recommendations"
  );
  return response.data;
};

export const getSeasonalRecommendationById = async (id: number) => {
  const response = await api.get<SeasonalRecommendation>(
    `/admin/seasonal-recommendations/${id}`
  );
  return response.data;
};

export const createSeasonalRecommendation = async (
  data: SeasonalRecommendationRequest
) => {
  const response = await api.post<SeasonalRecommendation>(
    "/admin/seasonal-recommendations",
    data
  );
  return response.data;
};

export const updateSeasonalRecommendation = async (
  id: number,
  data: SeasonalRecommendationRequest
) => {
  const response = await api.put<SeasonalRecommendation>(
    `/admin/seasonal-recommendations/${id}`,
    data
  );
  return response.data;
};

export const deleteSeasonalRecommendation = async (id: number) => {
  await api.delete(`/admin/seasonal-recommendations/${id}`);
};


import api from "../api/axios";

// ==========================================
// TYPES
// ==========================================

// Available seasons
export type Season =
  | "SUMMER"
  | "MONSOON"
  | "WINTER"
  | "YEAR_ROUND";

// Product used in admin dropdown
export interface Product {
  id: number;
  name: string;
}

// Actual product response from seasonal customer APIs
export interface SeasonalProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  categoryName: string;
  image: string;
  stockQuantity: number;
}

// Request body for creating/updating seasonal assignments
export interface SeasonalRecommendationRequest {
  productId: number;
  preparationSeason: Season;
  consumptionSeason: Season;
  preparationReason: string;
  consumptionReason: string;
  active: boolean;
}

// Response for admin seasonal assignment APIs
export interface SeasonalRecommendation {
  id: number;
  productId: number;
  productName: string;
  preparationSeason: Season;
  consumptionSeason: Season;
  preparationReason: string;
  consumptionReason: string;
  active: boolean;
}

// ==========================================
// SEASONAL RECOMMENDATION SERVICE
// ==========================================

export const seasonalRecommendationService = {

  // ------------------------------------------
  // ADMIN APIs
  // ------------------------------------------

  // Get all seasonal assignments
  getAll: async (): Promise<SeasonalRecommendation[]> => {
    const response = await api.get(
      "/admin/seasonal-recommendations"
    );

    return response.data;
  },

  // Get seasonal assignment by ID
  getById: async (
    id: number
  ): Promise<SeasonalRecommendation> => {
    const response = await api.get(
      `/admin/seasonal-recommendations/${id}`
    );

    return response.data;
  },

  // Create seasonal assignment
  create: async (
    data: SeasonalRecommendationRequest
  ): Promise<SeasonalRecommendation> => {
    const response = await api.post(
      "/admin/seasonal-recommendations",
      data
    );

    return response.data;
  },

  // Update seasonal assignment
  update: async (
    id: number,
    data: SeasonalRecommendationRequest
  ): Promise<SeasonalRecommendation> => {
    const response = await api.put(
      `/admin/seasonal-recommendations/${id}`,
      data
    );

    return response.data;
  },

  // Delete seasonal assignment
  delete: async (id: number): Promise<void> => {
    await api.delete(
      `/admin/seasonal-recommendations/${id}`
    );
  },

  // Get products for admin dropdown
  getProducts: async (): Promise<Product[]> => {
    const response = await api.get(
      "/products?page=0&size=100"
    );

    return response.data.content;
  },

  // ------------------------------------------
  // CUSTOMER SEASONAL RECOMMENDATION APIs
  // ------------------------------------------
   // Get popular products based on customer interactions
   getPopular: async (): Promise<SeasonalProduct[]> => {
     const response = await api.get("/recommendations/popular");
     return response.data;
   },


   getPersonalized: async (): Promise<SeasonalProduct[]> => {
     const response = await api.get("/recommendations/personalized");
     return response.data;
   },
  // Get products recommended for preparation
  // Example: /recommendations/seasonal/preparation/WINTER
  getPreparation: async (
    season: Season
  ): Promise<SeasonalProduct[]> => {
    const response = await api.get(
      `/recommendations/seasonal/preparation/${season}`
    );

    return response.data;
  },

  // Get products recommended for consumption
  // Example: /recommendations/seasonal/consumption/WINTER
  getConsumption: async (
    season: Season
  ): Promise<SeasonalProduct[]> => {
    const response = await api.get(
      `/recommendations/seasonal/consumption/${season}`
    );

    return response.data;
  },

  // Get combined seasonal recommendations
  getSeasonalRecommendations: async (
    preparationSeason: Season,
    consumptionSeason: Season
  ): Promise<SeasonalProduct[]> => {
    const response = await api.get(
      "/recommendations/seasonal",
      {
        params: {
          preparationSeason,
          consumptionSeason
        }
      }
    );

    return response.data;
  }

};

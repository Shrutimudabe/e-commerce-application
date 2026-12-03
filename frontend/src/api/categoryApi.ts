import api from "./axios";

export interface Category {
  id: number;
  name: string;
}

export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get<Category[]>("/categories");
  return response.data;
};

export const getCategoryById = async (
  id: number
): Promise<Category> => {
  const response = await api.get<Category>(`/categories/${id}`);
  return response.data;
};

export const createCategory = async (
  category: { name: string }
): Promise<Category> => {
  const response = await api.post<Category>("/categories", category);
  return response.data;
};

export const deleteCategory = async (id: number): Promise<string> => {
  const response = await api.delete<string>(`/categories/${id}`);
  return response.data;
};
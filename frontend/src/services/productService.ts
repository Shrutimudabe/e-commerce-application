
import api from "../api/axios";
import type { Product } from "../types/product";

interface ProductPage {
    content: Product[];
    totalElements: number;
    totalPages: number;
    number: number;
}

export const getAllProducts = async (): Promise<Product[]> => {

    const response = await api.get<ProductPage>("/products", {
        params: {
            page: 0,
            size: 100
        }
    });

    return response.data.content;
};

export const getProductById = async (
    id: number
): Promise<Product> => {

    const response = await api.get<Product>(`/products/${id}`);

    return response.data;
};

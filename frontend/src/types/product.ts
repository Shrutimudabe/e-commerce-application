
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  categoryName: string;
  image: string | null;
   stockQuantity: number;
}

export interface ProductPage {
  content: Product[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

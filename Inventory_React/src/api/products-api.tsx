import type {
  Product,
  PaginatedResponse,
} from "../features/product.types";
import { API_BASE_URL } from "../shared/api-base-url";
import { authService } from "../auth/AuthService";

export type CreateProductRequest = {
  name: string;
  categoryId: number;
  price: number;
  stock: number;
  lowStockThreshold: number;
};

async function request<T>(
  url: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  const token = authService.getToken();

  headers.set("Accept", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if (response.status === 401) {
      authService.logout();
  }

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export class ProductsApi {
  async getAll(): Promise<Product[]> {
    return request<Product[]>(`${API_BASE_URL}/products`);
  }

  async getWithPager(
    pageNumber = 1,
    pageSize = 10,
  ): Promise<PaginatedResponse<Product>> {
    const params = new URLSearchParams({
      askedPage: String(pageNumber),
      pageSize: String(pageSize),
    });

    return request<PaginatedResponse<Product>>(
      `${API_BASE_URL}/products/paged?${params.toString()}`,
    );
  }

  async createProduct(
    product: CreateProductRequest,
  ): Promise<Product> {
    return request<Product>(`${API_BASE_URL}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });
  }
}

export const productsApi = new ProductsApi();

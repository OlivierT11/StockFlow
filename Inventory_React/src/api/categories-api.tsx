import type { Category } from "../features/category.types.tsx";
import { API_BASE_URL } from "../shared/api-base-url";
import { authService } from "../auth/AuthService";

export type CreateCategoryRequest = {
  name: string;
  description: string;
};

export type CategoriesResponse = {
  categories: Category[];
};

export class CategoriesApi {
    private async request(
      path: string,
      init: RequestInit = {},
    ): Promise<Response> {
      const headers = new Headers(init.headers);
      const token = authService.getToken();

      headers.set("Accept", "application/json");

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }

      const response = await fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers,
      });

      if (response.status === 401) {
        authService.logout();
      }

      return response;
    }

  async getAll(): Promise<Category[]> {
    const response = await this.request("/categories");

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }

    const body = (await response.json()) as Category[] | CategoriesResponse;

    return Array.isArray(body) ? body : body.categories ?? [];
  }

  async createCategory(category: CreateCategoryRequest): Promise<Category> {
    const response = await this.request("/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(category),
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }

    return (await response.json()) as Category;
  }
}

export const categoriesApi = new CategoriesApi();

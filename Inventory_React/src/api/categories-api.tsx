import type { Category } from "../features/category.types.tsx";
import { API_BASE_URL } from "../shared/api-base-url";
import { authService } from "../auth/AuthService";

export type CreateCategoryRequest = {
  name: string;
  description: string;
};

export class CategoriesApi {

    // This method is used to make HTTP requests to the API. It automatically adds the headers.
    private async request(
      // The path of the API endpoint, e.g. "/categories"
      path: string,
      // The options for the fetch request, e.g. method, headers, body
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

      // Auto logout if the token is invalid or expired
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

    return (await response.json()) as Category[];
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

    // Update the list without reloading the page, by returning the newly created category
    return (await response.json()) as Category;
  }
}

export const categoriesApi = new CategoriesApi();

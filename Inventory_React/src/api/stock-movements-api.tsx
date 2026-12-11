import type {
  StockMovement,
  StockMovementType,
} from "../features/stock-movement.types";
import { API_BASE_URL } from "../shared/api-base-url";
import { authService } from "../auth/AuthService";

export type CreateStockMovementRequest = {
  productId: number;
  warehouseId: number;
  type: StockMovementType;
  quantity: number;
  reference?: string;
};

export type StockMovementsResponse = {
  movements: StockMovement[];
  totalItems: number;
  totalPages: number;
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

export class StockMovementsApi {
  async getAll(): Promise<StockMovement[]> {
    try {
      const response = await request<StockMovementsResponse>(
        `${API_BASE_URL}/stock/movements`,
      );

      return response.movements ?? [];
    } catch (error) {
      console.error("Erreur lors du chargement des mouvements :", error);
      throw error;
    }
  }

  async createStockMovement(
    movement: CreateStockMovementRequest,
  ): Promise<StockMovement> {
    return request<StockMovement>(`${API_BASE_URL}/stock/movements`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(movement),
    });
  }
}

export const stockMovementsApi = new StockMovementsApi();

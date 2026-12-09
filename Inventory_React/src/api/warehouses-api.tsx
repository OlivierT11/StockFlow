import type { Warehouse } from "../features/warehouse.types";
import { API_BASE_URL } from "../shared/api-base-url";
import { authService } from "../auth/AuthService";

export type CreateWarehouseRequest = {
    name: string;
    address: string;
};

export class WarehousesApi {
    private async request(path: string, init: RequestInit = {}): Promise<Response> {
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

    async getAll(): Promise<Warehouse[]> {
        const response = await this.request("/warehouses");

        if (!response.ok) {
            throw new Error(`Erreur HTTP ${response.status}`);
        }

        return (await response.json()) as Warehouse[];
    }

    async createWarehouse(
        warehouse: CreateWarehouseRequest,
    ): Promise<Warehouse> {
        const response = await this.request("/warehouses", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(warehouse),
        });

        if (!response.ok) {
            throw new Error(`Erreur HTTP ${response.status}`);
        }

        return (await response.json()) as Warehouse;
    }
}

export const warehousesApi = new WarehousesApi();

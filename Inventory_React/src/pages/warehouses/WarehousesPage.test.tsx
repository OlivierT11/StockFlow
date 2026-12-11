import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { warehousesApi } from "../../api/warehouses-api";
import { WarehousesPage } from "./WarehousesPage";

vi.mock("../../api/warehouses-api", () => ({
  warehousesApi: {
    getAll: vi.fn(),
  },
}));

vi.mock("../../components/data-table/data-table", () => ({
  default: ({ rows }: { rows: Array<{ name: string }> }) => (
    <div>
      {rows.map((warehouse) => (
        <p key={warehouse.name}>{warehouse.name}</p>
      ))}
    </div>
  ),
}));

vi.mock("../../pages/warehouses/WarehousesCreatePage", () => ({
  WarehouseCreate: ({
    onClose,
    onEntrepotCree,
  }: {
    onClose: () => void;
    onEntrepotCree: () => void;
  }) => (
    <div>
      <button type="button" onClick={onClose}>
        Fermer le formulaire
      </button>
      <button type="button" onClick={onEntrepotCree}>
        Simuler la création
      </button>
    </div>
  ),
}));

describe("WarehousesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(warehousesApi.getAll).mockResolvedValue([
      {
        id: 1,
        name: "Entrepôt central",
        address: "10 rue Centrale",
        productCount: 3,
        totalUnits: 25,
      },
    ]);
  });

  it("charge et affiche les entrepôts", async () => {
    render(<WarehousesPage />);

    expect(
      await screen.findByText("Entrepôt central"),
    ).toBeInTheDocument();
    expect(warehousesApi.getAll).toHaveBeenCalledOnce();
  });

  it("ouvre le formulaire d’ajout", () => {
    render(<WarehousesPage />);

    fireEvent.click(
      screen.getByRole("button", { name: /ajouter un entrepôt/i }),
    );

    expect(
      screen.getByRole("button", { name: /fermer le formulaire/i }),
    ).toBeInTheDocument();
  });

  it("ferme le formulaire et recharge les entrepôts", async () => {
    render(<WarehousesPage />);

    await screen.findByText("Entrepôt central");

    fireEvent.click(
      screen.getByRole("button", { name: /ajouter un entrepôt/i }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /fermer le formulaire/i }),
    );

    await waitFor(() => {
      expect(warehousesApi.getAll).toHaveBeenCalledTimes(2);
    });
  });

  it("recharge les entrepôts après une création", async () => {
    render(<WarehousesPage />);

    await screen.findByText("Entrepôt central");

    fireEvent.click(
      screen.getByRole("button", { name: /ajouter un entrepôt/i }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /simuler la création/i }),
    );

    await waitFor(() => {
      expect(warehousesApi.getAll).toHaveBeenCalledTimes(2);
    });
  });
});

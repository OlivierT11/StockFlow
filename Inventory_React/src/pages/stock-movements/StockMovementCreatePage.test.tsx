import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { productsApi } from "../../api/products-api";
import { stockMovementsApi } from "../../api/stock-movements-api";
import { warehousesApi } from "../../api/warehouses-api";
import { StockMovementCreate } from "./StockMovementCreatePage";

vi.mock("../../api/products-api", () => ({
  productsApi: {
    getAll: vi.fn(),
  },
}));

vi.mock("../../api/warehouses-api", () => ({
  warehousesApi: {
    getAll: vi.fn(),
  },
}));

vi.mock("../../api/stock-movements-api", () => ({
  stockMovementsApi: {
    createStockMovement: vi.fn(),
  },
}));

describe("StockMovementCreate", () => {
  const onClose = vi.fn();
  const onMovementCreated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(productsApi.getAll).mockResolvedValue([
      {
        id: 1,
        name: "Clavier",
        price: 49.99,
        stock: 12,
        lowStockThreshold: 3,
        categoryId: 1,
        categoryName: "Périphériques",
      },
    ]);

    vi.mocked(warehousesApi.getAll).mockResolvedValue([
      {
        id: 2,
        name: "Entrepôt central",
        address: "1 rue des Stocks",
        productCount: 10,
        totalUnits: 250,
      },
    ]);

    vi.mocked(stockMovementsApi.createStockMovement).mockResolvedValue({
      id: 3,
      productId: 1,
      productName: "Clavier",
      warehouseId: 2,
      warehouseName: "Entrepôt central",
      type: "in", // doit correspondre à une valeur de StockMovementType
      quantity: 5,
      delta: 5,
      date: "2026-01-17T10:00:00.000Z",
      userId: 1,
      notes: "Livraison",
    });

  });

  it("affiche le titre et les champs du formulaire", async () => {
    render(
      <StockMovementCreate
        onClose={onClose}
        onMovementCreated={onMovementCreated}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /nouveau mouvement de stock/i }),
    ).toBeInTheDocument();

    expect(await screen.findByRole("option", { name: "Clavier" })).toBeInTheDocument();
    expect(
      await screen.findByRole("option", { name: "Entrepôt central" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/type de mouvement/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/quantité/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/document de référence/i)).toBeInTheDocument();
  });

  it("affiche les erreurs quand le formulaire est envoyé sans les champs obligatoires", async () => {
    render(
      <StockMovementCreate
        onClose={onClose}
        onMovementCreated={onMovementCreated}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: /enregistrer le mouvement/i }),
    );

    expect(
      await screen.findByText(/veuillez choisir un produit/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/veuillez choisir un entrepôt/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/veuillez choisir un type de mouvement/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/la quantité doit être supérieure ou égale à 1/i),
    ).toBeInTheDocument();

    expect(stockMovementsApi.createStockMovement).not.toHaveBeenCalled();
  });

  it("crée un mouvement et appelle les callbacks après succès", async () => {
    render(
      <StockMovementCreate
        onClose={onClose}
        onMovementCreated={onMovementCreated}
      />,
    );

    await screen.findByRole("option", { name: "Clavier" });
    await screen.findByRole("option", { name: "Entrepôt central" });

    fireEvent.change(screen.getByLabelText(/produit/i), {
      target: { value: "1" },
    });
    fireEvent.change(screen.getByLabelText(/entrepôt/i), {
      target: { value: "2" },
    });
    fireEvent.change(screen.getByLabelText(/type de mouvement/i), {
      target: { value: "in" },
    });
    fireEvent.change(screen.getByLabelText(/quantité/i), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText(/document de référence/i), {
      target: { value: "BON-001" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /enregistrer le mouvement/i }),
    );

    await waitFor(() => {
      expect(stockMovementsApi.createStockMovement).toHaveBeenCalledWith({
        productId: 1,
        warehouseId: 2,
        type: "in",
        quantity: 5,
        reference: "BON-001",
      });
    });

    expect(onClose).toHaveBeenCalledOnce();
    expect(onMovementCreated).toHaveBeenCalledOnce();
  });

  it("appelle onClose lorsque l’utilisateur clique sur Annuler", () => {
    render(
      <StockMovementCreate
        onClose={onClose}
        onMovementCreated={onMovementCreated}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /annuler/i }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(onMovementCreated).not.toHaveBeenCalled();
  });
});

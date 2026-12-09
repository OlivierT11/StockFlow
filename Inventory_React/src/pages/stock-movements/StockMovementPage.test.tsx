import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { stockMovementsApi } from "../../api/stock-movements-api";
import { StockMovementsPage } from "../stock-movements/StockMovementPage";
import type { StockMovement } from "../../features/stock-movement.types"; 

vi.mock("../../api/stock-movements-api", () => ({
  stockMovementsApi: {
    getAll: vi.fn(), 
  },
}));

vi.mock("../../components/data-table/data-table", () => ({
  default: ({ rows }: { rows: Array<{ productName: string }> }) => (
    <div>
      {rows.map((movement, index) => (
        <p key={`${movement.productName}-${index}`}>
          {movement.productName}
        </p>
      ))}
    </div>
  ),
}));

vi.mock("../stock-movements/StockMovementCreatePage", () => ({
  StockMovementCreate: ({
    onClose,
    onMovementCreated,
  }: {
    onClose: () => void;
    onMovementCreated: () => void;
  }) => (
    <div>
      <button type="button" onClick={onClose}>
        Fermer le formulaire
      </button>
      <button type="button" onClick={onMovementCreated}>
        Simuler la création
      </button>
    </div>
  ),
}));


const initialMovements: StockMovement[] = [
  {
    id: 1,
    productId: 101,
    warehouseId: 10,
    userId: 1,
    date: "2026-01-15",
    productName: "Clavier",
    type: "in",
    quantity: 5,
    delta: 5,
    warehouseName: "Entrepôt central",
    notes: "Livraison",
  },
];

const updatedMovements: StockMovement[] = [
  ...initialMovements,
  {
    id: 2,
    productId: 102,
    warehouseId: 10,
    userId: 1,
    date: "2026-01-16",
    productName: "Écran",
    type: "out",
    quantity: 1,
    delta: -1,
    warehouseName: "Entrepôt central",
    notes: "Commande",
  },
];

describe("StockMovementsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(stockMovementsApi.getAll).mockResolvedValue(initialMovements);
  });

  it("affiche le titre et charge les mouvements", async () => {
    render(<StockMovementsPage />);

    expect(
      screen.getByRole("heading", { name: /mouvements de stock/i }),
    ).toBeInTheDocument();

    expect(await screen.findByText("Clavier")).toBeInTheDocument();
    expect(stockMovementsApi.getAll).toHaveBeenCalledOnce();
  });

  it("ouvre puis ferme le formulaire", async () => {
    render(<StockMovementsPage />);

    await screen.findByText("Clavier");

    fireEvent.click(
      screen.getByRole("button", { name: /nouveau mouvement/i }),
    );

    expect(
      screen.getByRole("dialog", { name: /nouveau mouvement/i }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /fermer le formulaire/i }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("recharge les mouvements après une création", async () => {
    vi.mocked(stockMovementsApi.getAll)
      .mockResolvedValueOnce(initialMovements)
      .mockResolvedValueOnce(updatedMovements);

    render(<StockMovementsPage />);

    await screen.findByText("Clavier");

    fireEvent.click(
      screen.getByRole("button", { name: /nouveau mouvement/i }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /simuler la création/i }),
    );

    expect(await screen.findByText("Écran")).toBeInTheDocument();

    await waitFor(() => {
      expect(stockMovementsApi.getAll).toHaveBeenCalledTimes(2);
    });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { productsApi } from "../../api/products-api";
import { ProductsPage } from "./ProductListPage";

vi.mock("../../api/products-api", () => ({
  productsApi: {
    getWithPager: vi.fn(),
  },
}));

vi.mock("../../components/data-table/data-table", () => ({
  default: ({ rows }: { rows: Array<{ id: number; name: string }> }) => (
    <div>
      {rows.map((row) => (
        <p key={row.id}>{row.name}</p>
      ))}
    </div>
  ),
}));

vi.mock("../products/ProductCreatePage", () => ({
  ProductCreate: ({
    onClose,
    onProductCreated,
  }: {
    onClose: () => void;
    onProductCreated: () => void;
  }) => (
    <div>
      <button type="button" onClick={onClose}>
        Fermer le formulaire
      </button>
      <button type="button" onClick={onProductCreated}>
        Simuler la création
      </button>
    </div>
  ),
}));

const firstPageResponse = {
  products: [
    {
      id: 1,
      name: "Clavier",
      price: 49.99,
      stock: 5,
      lowStockThreshold: 2,
      categoryId: 1,
      categoryName: "Électronique",
    },
  ],
  totalPages: 2,
  currentPage: 1,
  pageSize: 10,
};

const secondPageResponse = {
  products: [
    {
      id: 2,
      name: "Écran",
      price: 199.99,
      stock: 3,
      lowStockThreshold: 1,
      categoryId: 1,
      categoryName: "Électronique",
    },
  ],
  totalPages: 2,
  currentPage: 2,
  pageSize: 10,
};

describe("ProductsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(productsApi.getWithPager).mockResolvedValue(firstPageResponse);
  });

  it("affiche le titre et charge la première page", async () => {
    render(<ProductsPage />);

    expect(
      screen.getByRole("heading", { name: "Produits" }),
    ).toBeInTheDocument();

    expect(await screen.findByText("Clavier")).toBeInTheDocument();

    expect(productsApi.getWithPager).toHaveBeenCalledWith(1, 10);
    expect(screen.getByText("Page 1 sur 2")).toBeInTheDocument();
  });

  it("charge la page suivante quand on clique sur Suivant", async () => {
    vi.mocked(productsApi.getWithPager)
      .mockResolvedValueOnce(firstPageResponse)
      .mockResolvedValueOnce(secondPageResponse);

    render(<ProductsPage />);

    await screen.findByText("Clavier");
    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));

    expect(await screen.findByText("Écran")).toBeInTheDocument();
    expect(productsApi.getWithPager).toHaveBeenLastCalledWith(2, 10);
    expect(screen.getByText("Page 2 sur 2")).toBeInTheDocument();
  });

  it("ouvre et ferme le formulaire de création", async () => {
    render(<ProductsPage />);

    await screen.findByText("Clavier");
    fireEvent.click(screen.getByRole("button", { name: /nouveau produit/i }));

    expect(
      screen.getByRole("dialog", { name: /nouveau produit/i }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /fermer le formulaire/i }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("recharge la page courante après une création", async () => {
    render(<ProductsPage />);

    await screen.findByText("Clavier");
    fireEvent.click(screen.getByRole("button", { name: /nouveau produit/i }));
    fireEvent.click(screen.getByRole("button", { name: /simuler la création/i }));

    await waitFor(() => {
      expect(productsApi.getWithPager).toHaveBeenCalledTimes(2);
    });

    expect(productsApi.getWithPager).toHaveBeenLastCalledWith(1, 10);
  });
});

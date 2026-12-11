import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { productsApi } from "../../api/products-api";
import { ProductCreate } from "./ProductCreatePage";

vi.mock("../../api/products-api", () => ({
  productsApi: {
    createProduct: vi.fn(),
  },
}));

describe("ProductCreate", () => {
  const onClose = vi.fn();
  const onProductCreated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          { id: 1, name: "Électronique" },
          { id: 2, name: "Mobilier" },
        ],
      }),
    );
  });

  it("affiche les champs du formulaire", async () => {
    render(
      <ProductCreate onClose={onClose} onProductCreated={onProductCreated} />,
    );

    expect(screen.getByLabelText(/nom/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/catégorie/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/prix unitaire/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/stock initial/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/seuil de stock bas/i)).toBeInTheDocument();

    expect(
      await screen.findByRole("option", { name: "Électronique" }),
    ).toBeInTheDocument();
  });

  it("affiche les erreurs si le formulaire est envoyé vide", async () => {
    render(
      <ProductCreate onClose={onClose} onProductCreated={onProductCreated} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /créer le produit/i }));

    expect(
      await screen.findByText(/le nom est obligatoire/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/la catégorie est obligatoire/i)).toBeInTheDocument();
    expect(
      screen.getByText(/le prix doit être supérieur ou égal à 0/i),
    ).toBeInTheDocument();

    expect(productsApi.createProduct).not.toHaveBeenCalled();
  });

  it("crée le produit et appelle les callbacks en cas de succès", async () => {
    vi.mocked(productsApi.createProduct).mockResolvedValue({
      id: 1,
      name: "Clavier",
      categoryId: 1,
      categoryName: "Électronique",
      price: 49.99,
      stock: 5,
      lowStockThreshold: 2,
    });

    render(
      <ProductCreate onClose={onClose} onProductCreated={onProductCreated} />,
    );

    await screen.findByRole("option", { name: "Électronique" });

    fireEvent.change(screen.getByLabelText(/nom/i), {
      target: { value: "Clavier" },
    });
    fireEvent.change(screen.getByLabelText(/catégorie/i), {
      target: { value: "1" },
    });
    fireEvent.change(screen.getByLabelText(/prix unitaire/i), {
      target: { value: "49.99" },
    });
    fireEvent.change(screen.getByLabelText(/stock initial/i), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText(/seuil de stock bas/i), {
      target: { value: "2" },
    });

    fireEvent.click(screen.getByRole("button", { name: /créer le produit/i }));

    await waitFor(() => {
      expect(productsApi.createProduct).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Clavier",
          categoryId: 1,
          price: 49.99,
          stock: 5,
          lowStockThreshold: 2,
        }),
      );
    });

    expect(onClose).toHaveBeenCalledOnce();
    expect(onProductCreated).toHaveBeenCalledOnce();
  });

  it("appelle onClose lorsque l’utilisateur clique sur Annuler", () => {
    render(
      <ProductCreate onClose={onClose} onProductCreated={onProductCreated} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /annuler/i }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(onProductCreated).not.toHaveBeenCalled();
  });
});

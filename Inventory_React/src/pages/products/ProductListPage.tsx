import { useEffect, useState } from "react";

import DataTable from "../../components/data-table/data-table";
import type { DataTableColumn } from "../../components/data-table/data-table";
import { productsApi } from "../../api/products-api";
import type { Product } from "../../features/product.types";
import { ProductCreate } from "../products/ProductCreatePage";

import "./ProductListPage.css";

const pageSize = 10;

const columns: DataTableColumn[] = [
  { key: "id", label: "Référence" },
  { key: "name", label: "Produit" },
  { key: "categoryName", label: "Catégorie" },
  { key: "stock", label: "Quantité" },
  { key: "lowStockThreshold", label: "Seuil minimum" },
  { key: "price", label: "Prix unitaire" },
  { key: "warehouseName", label: "Entrepôt" },
];

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
      let ignore = false;

      async function fetchInitialPage() {
        try {
          const response = await productsApi.getWithPager(1, pageSize);

          if (ignore) return;

          setProducts(response.products);
          setTotalPages(response.totalPages);
          setCurrentPage(response.currentPage);
        } catch (error) {
          if (!ignore) {
            console.error("Erreur lors du chargement des produits :", error);
          }
        }
      }

      void fetchInitialPage();

      return () => {
        ignore = true;
      };
    }, []);

    async function loadPage(pageNumber: number) {
      try {
        const response = await productsApi.getWithPager(pageNumber, pageSize);
        setProducts(response.products);
        setTotalPages(response.totalPages);
        setCurrentPage(response.currentPage);
      } catch (error) {
        console.error("Erreur lors du chargement des produits :", error);
      }
    }
  function previousPage() {
    if (currentPage > 1) {
      void loadPage(currentPage - 1);
    }
  }

  function nextPage() {
    if (currentPage < totalPages) {
      void loadPage(currentPage + 1);
    }
  }

  function closeCreateModal() {
    setIsCreateModalOpen(false);
  }

  async function handleProductCreated() {
    closeCreateModal();
    await loadPage(currentPage);
  }

  return (
    <>
      <section className="page">
        <header className="page-head">
          <div>
            <p className="eyebrow">GESTION DES STOCKS</p>
            <h1>Produits</h1>
            <p className="lede">
              Consultez les références et les niveaux de stock.
            </p>
          </div>

          <div>
            <button type="button" onClick={() => setIsCreateModalOpen(true)}>
              Nouveau produit
            </button>
          </div>
        </header>
      </section>

      <section className="card card-body flush">
        <DataTable columns={columns} rows={products} />

        <nav className="pagination" aria-label="Navigation des pages">
          <button
            type="button"
            onClick={previousPage}
            disabled={currentPage <= 1}
            aria-label="Page précédente"
          >
            ← Précédent
          </button>

          <span className="pagination-info">
            Page {currentPage} sur {totalPages}
          </span>

          <button
            type="button"
            onClick={nextPage}
            disabled={currentPage >= totalPages}
            aria-label="Page suivante"
          >
            Suivant →
          </button>
        </nav>
      </section>

      {isCreateModalOpen && (
        <>
          <div
            className="overlay is-open"
            onClick={closeCreateModal}
            aria-hidden="true"
          />

          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-product-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="create-product-title">Nouveau produit</h2>

            <ProductCreate
              onClose={closeCreateModal}
              onProductCreated={handleProductCreated}
            />
          </div>
        </>
      )}
    </>
  );
}

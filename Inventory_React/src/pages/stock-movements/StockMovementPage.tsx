import { useEffect, useState } from "react";

import DataTable from "../../components/data-table/data-table";
import type { DataTableColumn } from "../../components/data-table/data-table";
import type { StockMovement } from "../../features/stock-movement.types";
import { StockMovementCreate } from "../stock-movements/StockMovementCreatePage";
import { stockMovementsApi } from "../../api/stock-movements-api";

const columns: DataTableColumn[] = [
    { key: "date", label: "Date" },
    { key: "productName", label: "Produit" },
    { key: "type", label: "Type" },
    { key: "quantity", label: "Quantité" },
    { key: "warehouseName", label: "Entrepôt" },
    { key: "notes", label: "Notes" },
];

export function StockMovementsPage() {
    const [movements, setMovements] = useState<StockMovement[]>([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        let ignore = false;

        async function loadMovements() {
            try {
                const items = await stockMovementsApi.getAll();

                if (!ignore) {
                    setMovements(items);
                }
            } catch (error) {
                if (!ignore) {
                    console.error("Erreur lors du chargement des mouvements :", error);
                }
            }
        }

        void loadMovements();

        return () => {
            ignore = true;
        };
    }, []);

    async function handleMovementCreated() {
        try {
            const items = await stockMovementsApi.getAll();
            setMovements(items);
            setIsCreateModalOpen(false);
        } catch (error) {
            console.error("Erreur lors du rechargement des mouvements :", error);
        }
    }

    return (
        <section className="page">
            <header className="page-head">
                <div>
                    <p className="eyebrow">GESTION DES STOCKS</p>
                    <h1>Mouvements de stock</h1>
                    <p className="lede">
                        Suivez les entrées, sorties et ajustements de stock.
                    </p>
                </div>

                <div>
                    <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                    >
                        Nouveau mouvement
                    </button>
                </div>
            </header>

            <section className="card card-body flush">
                <DataTable columns={columns} rows={movements} />
            </section>

            {isCreateModalOpen && (
                <>
                    <div
                        className="overlay is-open"
                        onClick={() => setIsCreateModalOpen(false)}
                        aria-hidden="true"
                    />

                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-movement-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <h2 id="create-movement-title">Nouveau mouvement</h2>

                        <StockMovementCreate
                            onClose={() => setIsCreateModalOpen(false)}
                            onMovementCreated={handleMovementCreated}
                        />
                    </div>
                </>
            )}
        </section>
    );
}
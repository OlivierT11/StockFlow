import { useEffect, useState } from 'react';

import type { DataTableColumn } from '../../components/data-table/data-table';
import type { Warehouse } from '../../features/warehouse.types';
import { warehousesApi } from '../../api/warehouses-api';

import DataTable from '../../components/data-table/data-table';
import { WarehouseCreate } from '../../pages/warehouses/WarehousesCreatePage';

const columns: DataTableColumn[] = [
    { key: 'name', label: 'Entrepôt' },
    { key: 'address', label: 'Adresse' },
    { key: 'productCount', label: 'Références' },
    { key: 'totalUnits', label: 'Unités en stock' },
];

export function WarehousesPage() {
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;

        warehousesApi
            .getAll()
            .then((result) => {
                if (!cancelled) {
                    setWarehouses(result);
                }
            })
            .catch((error) => {
                if (!cancelled) {
                    console.error('Impossible de récupérer les entrepôts.', error);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    function closeCreateModal() {
        setIsCreateModalOpen(false);
    }

    async function handleWarehouseCreated() {
        try {
            const updatedWarehouses = await warehousesApi.getAll();
            setWarehouses(updatedWarehouses);
            closeCreateModal();
        } catch (error) {
            console.error('Impossible de récupérer les entrepôts.', error);
        }
    }

return (
  <section className="page">
    <header className="page-head">
      <div>
        <p className="eyebrow">CONFIGURATION</p>
        <h1>Entrepôts</h1>
        <p className="lede">Gérez vos entrepôts et leurs stocks.</p>
      </div>

      <div>
        <button type="button" onClick={() => setIsCreateModalOpen(true)}>
          Ajouter un entrepôt
        </button>
      </div>
    </header>

    <section className="card card-body flush">
      <DataTable columns={columns} rows={warehouses} />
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
          onClick={(event) => event.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="Créer un entrepôt"
        >
          <WarehouseCreate
            onClose={closeCreateModal}
            onEntrepotCree={handleWarehouseCreated}
          />
        </div>
      </>
    )}
  </section>
);

}

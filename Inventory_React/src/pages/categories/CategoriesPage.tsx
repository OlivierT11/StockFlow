import { useEffect, useState } from 'react';

import type { DataTableColumn } from '../../components/data-table/data-table';
import type { Category } from '../../features/category.types';
import { categoriesApi } from '../../api/categories-api';

import DataTable from '../../components/data-table/data-table';
import CategoryCreate from './CategoriesCreatePage';

const columns: DataTableColumn[] = [
  { key: 'name', label: 'Catégorie' },
  { key: 'description', label: 'Description' },
  { key: 'productCount', label: 'Nombre de produits' },
];

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

   useEffect(() => {
       let cancelled = false;

       categoriesApi.getAll()
           .then((result) => {
               if (!cancelled) setCategories(result);
           })
           .catch((error) => {
               if (!cancelled) {
                   console.error('Erreur lors du chargement des catégories :', error);
               }
           });

       return () => {
           cancelled = true;
       };
   }, []);

  function closeCreateModal() {
    setIsCreateModalOpen(false);
    }

  async function handleCategoryCreated() {
        const updatedCategories = await categoriesApi.getAll();
        setCategories(updatedCategories);
        closeCreateModal();
  }


  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">CONFIGURATION</p>
          <h1>Catégories</h1>
          <p className="lede">Organisez les produits par catégorie.</p>
        </div>

        <div>
          <button type="button" onClick={() => setIsCreateModalOpen(true)}>
            Nouvelle catégorie
          </button>
        </div>
      </header>

      <section className="card card-body flush">
        <DataTable columns={columns} rows={categories} />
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
            aria-label="Créer une catégorie"
          >
          <CategoryCreate
              close = { closeCreateModal }
              categorieCree = { handleCategoryCreated }
          />
          </div>
        </>
      )}
    </section>
  );
}

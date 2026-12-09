import { useEffect, useState } from "react";
import { API_BASE_URL } from '../../shared/api-base-url';
import { productsApi } from '../../api/products-api';


interface Category {
  id: number;
  name: string;
}

interface ProductPayload {
  name: string;
  categoryId: number;
  unitPrice: number;
  initialStock: number;
  lowStockThreshold: number;
  price: number;
  stock: number;
}

interface ProductCreateProps {
  onClose: () => void;
  onProductCreated: () => void;
}

type FormValues = {
  name: string;
  categoryId: string;
  unitPrice: number;
  initialStock: number;
  lowStockThreshold: number;
};

type FieldName = keyof FormValues;

const initialValues: FormValues = {
  name: "",
  categoryId: "",
  unitPrice: 0,
  initialStock: 0,
  lowStockThreshold: 10,
};

export function ProductCreate({
  onClose,
  onProductCreated,
}: ProductCreateProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch(`${API_BASE_URL}/categories`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Échec du chargement des catégories (${response.status})`);
        }

        setCategories((await response.json()) as Category[]);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Erreur lors du chargement des catégories :", error);
        }
      }
    }

    void loadCategories();
    return () => controller.abort();
  }, []);

    function isInvalid(field: FieldName): boolean {
      switch (field) {
        case 'name': {
          const value = values.name;
          return !value.trim() || value.length > 100;
        }

        case 'categoryId':
          return !values.categoryId ||
            !Number.isFinite(Number(values.categoryId));

        case 'unitPrice':
        case 'initialStock':
        case 'lowStockThreshold': {
          const value = values[field];
          return !Number.isFinite(value) || value < 0;
        }
      }
    }

  function showError(field: FieldName): boolean {
    return isInvalid(field) && submitted;
  }

  function updateField<K extends FieldName>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if ((Object.keys(values) as FieldName[]).some(isInvalid)) {
      return;
    }

    const payload: ProductPayload = {
      ...values,
      categoryId: Number(values.categoryId),
      price: Number(values.unitPrice),
      stock: Number(values.initialStock),
      lowStockThreshold: Number(values.lowStockThreshold),
    };

    setLoading(true);
    try {
      await productsApi.createProduct(payload);
      onClose();
      onProductCreated();
    } catch (error) {
      console.error("Erreur lors de la création du produit :", error);
    } finally {
      setLoading(false);
    }
  }

return (
  <section className="card">
    <header className="card-head">
      <div>
        <h2>Nouveau produit</h2>
        <p>Les champs marqués d'un astérisque sont obligatoires.</p>
      </div>
    </header>

    <form onSubmit={handleSubmit} noValidate>
      <div className="card-body">
        <div className="form-field">
          <label htmlFor="name">
            Nom <span className="required">*</span>
          </label>
          <div className="input-suffix">
            <input
              id="name"
              name="name"
              type="text"
              value={values.name}
              maxLength={100}
              className={showError("name") ? "invalid" : ""}
              aria-invalid={showError("name")}
              aria-describedby="name-error"
              onChange={(event) => updateField("name", event.target.value)}
            />
          </div>
          {showError("name") && (
            <small id="name-error" className="error">
              Le nom est obligatoire et doit contenir au plus 100 caractères.
            </small>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="categoryId">
            Catégorie <span className="required">*</span>
          </label>
          <div className="input-suffix">
            <select
              id="categoryId"
              name="categoryId"
              value={values.categoryId}
              className={showError("categoryId") ? "invalid" : ""}
              aria-invalid={showError("categoryId")}
              aria-describedby="categoryId-error"
              onChange={(event) =>
                updateField("categoryId", event.target.value)
              }
            >
              <option value="">Choisir une catégorie</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          {showError("categoryId") && (
            <small id="categoryId-error" className="error">
              La catégorie est obligatoire.
            </small>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="unitPrice">Prix unitaire</label>
          <div className="input-suffix">
            <input
              id="unitPrice"
              name="unitPrice"
              type="number"
              min={0}
              step="any"
              value={values.unitPrice}
              className={showError("unitPrice") ? "invalid" : ""}
              aria-invalid={showError("unitPrice")}
              aria-describedby="unitPrice-error"
              onChange={(event) =>
                updateField("unitPrice", Number(event.target.value))
              }
            />
          </div>
          {showError("unitPrice") && (
            <small id="unitPrice-error" className="error">
              Le prix doit être supérieur ou égal à 0.
            </small>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="initialStock">Stock initial</label>
          <div className="input-suffix">
            <input
              id="initialStock"
              name="initialStock"
              type="number"
              min={0}
              value={values.initialStock}
              className={showError("initialStock") ? "invalid" : ""}
              aria-invalid={showError("initialStock")}
              aria-describedby="initialStock-error"
              onChange={(event) =>
                updateField("initialStock", Number(event.target.value))
              }
            />
          </div>
          {showError("initialStock") && (
            <small id="initialStock-error" className="error">
              Le stock doit être supérieur ou égal à 0.
            </small>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="lowStockThreshold">Seuil de stock bas</label>
          <div className="input-suffix">
            <input
              id="lowStockThreshold"
              name="lowStockThreshold"
              type="number"
              min={0}
              value={values.lowStockThreshold}
              className={showError("lowStockThreshold") ? "invalid" : ""}
              aria-invalid={showError("lowStockThreshold")}
              aria-describedby="lowStockThreshold-error"
              onChange={(event) =>
                updateField("lowStockThreshold", Number(event.target.value))
              }
            />
          </div>
          {showError("lowStockThreshold") && (
            <small id="lowStockThreshold-error" className="error">
              Le seuil doit être supérieur ou égal à 0.
            </small>
          )}
        </div>
      </div>

      <footer className="card-foot">
        <button type="button" onClick={onClose}>
          Annuler
        </button>
        <button type="submit" disabled={loading}>
          {loading ? "Création…" : "Créer le produit"}
        </button>
      </footer>
    </form>
  </section>
);

}

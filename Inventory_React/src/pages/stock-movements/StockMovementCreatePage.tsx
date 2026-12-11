import { useEffect, useState } from "react";
import type { CreateStockMovementRequest } from "../../api/stock-movements-api";
import { productsApi } from "../../api/products-api";
import { stockMovementsApi } from "../../api/stock-movements-api";
import { warehousesApi } from "../../api/warehouses-api";

interface Product {
  id: number;
  name: string;
}

interface Warehouse {
  id: string | number;
  name: string;
}

type MovementType = "in" | "out" | "adjustment";

interface FormValues {
  productId: string;
  warehouseId: string;
  type: MovementType | "";
  quantity: number | "";
  reference: string;
}

interface StockMovementCreateProps {
  onClose: () => void;
  onMovementCreated: () => void;
}

const initialValues: FormValues = {
  productId: "",
  warehouseId: "",
  type: "",
  quantity: 0,
  reference: "",
};

export function StockMovementCreate({
  onClose,
  onMovementCreated,
}: StockMovementCreateProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const movementTypes: { value: MovementType; label: string }[] = [
    { value: "in", label: "Entrée" },
    { value: "out", label: "Sortie" },
    { value: "adjustment", label: "Ajustement" },
  ];

    useEffect(() => {
    let active = true;

    productsApi.getAll()
      .then((result) => {
        if (active) setProducts(result);
      })
      .catch((error) => {
        console.error("Erreur lors du chargement des produits :", error);
      });

    warehousesApi.getAll()
      .then((result) => {
        if (active) setWarehouses(result);
      })
      .catch((error) => {
        console.error("Erreur lors du chargement des entrepôts :", error);
      });

    return () => {
      active = false;
    };
  }, []);

  function isInvalid(field: keyof FormValues): boolean {
    switch (field) {
      case "productId":
      case "warehouseId":
      case "type":
        return !values[field];
      case "quantity":
        return values.quantity === "" || values.quantity < 1;
      case "reference":
        return values.reference.length > 100;
    }
  }

  function showError(field: keyof FormValues): boolean {
    return submitted && isInvalid(field);
  }

  function setField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if ((Object.keys(values) as (keyof FormValues)[]).some(isInvalid)) {
      return;
    }

    const payload: CreateStockMovementRequest = {
      productId: Number(values.productId),
      warehouseId: Number(values.warehouseId),
      type: values.type as MovementType,
      quantity: Number(values.quantity),
      reference: values.reference || undefined,
    };

    setLoading(true);
    try {
      await stockMovementsApi.createStockMovement(payload);
      onClose();
      onMovementCreated();
    } catch (error) {
      console.error(
        "Erreur lors de la création du mouvement de stock :",
        error,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <header className="card-head">
        <div>
          <h2>Nouveau mouvement de stock</h2>
          <p>Les champs marqués d'un astérisque sont obligatoires.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} noValidate>
        <div className="card-body">
          <div className="form-field">
            <label htmlFor="productId">
              Produit <span className="required">*</span>
            </label>
            <div className="input-suffix">
              <select
                id="productId"
                value={values.productId}
                className={showError("productId") ? "invalid" : ""}
                aria-invalid={showError("productId")}
                onChange={(event) => setField("productId", event.target.value)}
              >
                <option value="" disabled>
                  Choisir un produit
                </option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            {showError("productId") && (
              <small className="error">Veuillez choisir un produit.</small>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="warehouseId">
              Entrepôt <span className="required">*</span>
            </label>
            <div className="input-suffix">
              <select
                id="warehouseId"
                value={values.warehouseId}
                className={showError("warehouseId") ? "invalid" : ""}
                aria-invalid={showError("warehouseId")}
                onChange={(event) =>
                  setField("warehouseId", event.target.value)
                }
              >
                <option value="" disabled>
                  Choisir un entrepôt
                </option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>
            {showError("warehouseId") && (
              <small className="error">Veuillez choisir un entrepôt.</small>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="type">
              Type de mouvement <span className="required">*</span>
            </label>
            <div className="input-suffix">
              <select
                id="type"
                value={values.type}
                className={showError("type") ? "invalid" : ""}
                aria-invalid={showError("type")}
                onChange={(event) =>
                  setField("type", event.target.value as MovementType | "")
                }
              >
                <option value="" disabled>
                  Choisir un type
                </option>
                {movementTypes.map((movementType) => (
                  <option key={movementType.value} value={movementType.value}>
                    {movementType.label}
                  </option>
                ))}
              </select>
            </div>
            {showError("type") && (
              <small className="error">
                Veuillez choisir un type de mouvement.
              </small>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="quantity">
              Quantité <span className="required">*</span>
            </label>
            <div className="input-suffix">
              <input
                id="quantity"
                type="number"
                min={1}
                step={1}
                value={values.quantity}
                className={showError("quantity") ? "invalid" : ""}
                aria-invalid={showError("quantity")}
                aria-describedby="quantity-error"
                onChange={(event) =>
                  setField(
                    "quantity",
                    event.target.value === ""
                      ? ""
                      : Number(event.target.value),
                  )
                }
              />
            </div>
            {showError("quantity") && (
              <small id="quantity-error" className="error">
                {values.quantity === ""
                  ? "La quantité est obligatoire."
                  : "La quantité doit être supérieure ou égale à 1."}
              </small>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="reference">Document de référence</label>
            <div className="input-suffix">
              <input
                id="reference"
                type="text"
                value={values.reference}
                maxLength={100}
                placeholder="Ex. BON-001, CMD-12345"
                className={showError("reference") ? "invalid" : ""}
                aria-invalid={showError("reference")}
                aria-describedby="reference-error"
                onChange={(event) => setField("reference", event.target.value)}
              />
            </div>
            {showError("reference") && (
              <small id="reference-error" className="error">
                La référence ne peut pas dépasser 100 caractères.
              </small>
            )}
          </div>
        </div>

        <footer className="card-foot">
          <button type="button" onClick={onClose}>
            Annuler
          </button>
          <button type="submit" disabled={loading}>
            {loading ? "Enregistrement…" : "Enregistrer le mouvement"}
          </button>
        </footer>
      </form>
    </section>
  );
}

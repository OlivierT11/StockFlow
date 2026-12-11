import { useState, type SubmitEvent } from 'react';
import { warehousesApi } from '../../api/warehouses-api';

type WarehouseCreateProps = {
  onClose: () => void;
  onEntrepotCree: () => void;
};

type FieldName = 'name' | 'address';

export function WarehouseCreate({
  onClose,
  onEntrepotCree,
}: WarehouseCreateProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    name: false,
    address: false,
  });
  const [isSaving, setIsSaving] = useState(false);

  const nameError = !name.trim()
    ? "Le nom de l'entrepôt est obligatoire."
    : name.length > 100
      ? 'Le nom ne peut pas dépasser 100 caractères.'
      : '';

  const addressError = !address.trim()
    ? "L'adresse est obligatoire."
    : address.length > 255
      ? "L'adresse ne peut pas dépasser 255 caractères."
      : '';

  const showError = (field: FieldName) => touched[field] || submitted;

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
      event.preventDefault();
      setSubmitted(true);

      if (nameError || addressError) {
        setTouched({ name: true, address: true });
        return;
      }

      setIsSaving(true);

      try {
        const createdWarehouse = await warehousesApi.createWarehouse({
          name: name.trim(),
          address: address.trim(),
        });

        console.log('Entrepôt créé :', createdWarehouse);
        onClose();
        onEntrepotCree();
      } catch (error) {
        console.error("Erreur lors de la création de l'entrepôt :", error);
      } finally {
        setIsSaving(false);
      }
    }

  return (
    <div>
      <section className="card">
        <header className="card-head">
          <div>
            <h2>Nouvel entrepôt</h2>
            <p>Les champs marqués d'un astérisque sont obligatoires.</p>
          </div>
        </header>

        <form onSubmit={onSubmit} noValidate>
          <div className="card-body">
            <div className="form-field">
              <label htmlFor="name">
                Nom de l'entrepôt <span className="required">*</span>
              </label>
              <div className="input-suffix">
                <input
                  id="name"
                  type="text"
                  value={name}
                  maxLength={100}
                  placeholder="Ex. Entrepôt Nord"
                  className={showError('name') && nameError ? 'invalid' : ''}
                  aria-invalid={showError('name') && Boolean(nameError)}
                  aria-describedby="name-error"
                  onChange={(event) => setName(event.target.value)}
                  onBlur={() =>
                    setTouched((previous) => ({ ...previous, name: true }))
                  }
                />
              </div>
              {showError('name') && nameError && (
                <small id="name-error" className="error">
                  {nameError}
                </small>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="address">
                Adresse <span className="required">*</span>
              </label>
              <div className="input-suffix">
                <input
                  id="address"
                  type="text"
                  value={address}
                  maxLength={255}
                  placeholder="Ex. 123 Rue de la Paix, 75000 Paris"
                  className={
                    showError('address') && addressError ? 'invalid' : ''
                  }
                  aria-invalid={showError('address') && Boolean(addressError)}
                  aria-describedby="address-error"
                  onChange={(event) => setAddress(event.target.value)}
                  onBlur={() =>
                    setTouched((previous) => ({ ...previous, address: true }))
                  }
                />
              </div>
              {showError('address') && addressError && (
                <small id="address-error" className="error">
                  {addressError}
                </small>
              )}
            </div>
          </div>

          <footer className="card-foot">
            <button type="button" onClick={onClose} disabled={isSaving}>
              Annuler
            </button>
            <button type="submit" disabled={isSaving}>
              {isSaving ? 'Création…' : "Créer l'entrepôt"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

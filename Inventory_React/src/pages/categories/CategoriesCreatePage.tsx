import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { categoriesApi } from '../../api/categories-api';

interface CategoryPayload {
  name: string;
  description: string;
}

interface CategoryCreateProps {
  close: () => void;
  categorieCree: () => void;
}

export default function CategoryCreate({
  close,
  categorieCree,
}: CategoryCreateProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState({
    name: false,
    description: false,
  });
  const [requestError, setRequestError] = useState('');

  const nameError =
    name.trim() === ''
      ? 'Le nom de la catégorie est obligatoire.'
      : name.length > 100
        ? 'Le nom ne peut pas dépasser 100 caractères.'
        : '';

  const descriptionError =
    description.length > 500
      ? 'La description ne peut pas dépasser 500 caractères.'
      : '';

  const showNameError = Boolean(nameError) && (touched.name || submitted);
  const showDescriptionError =
    Boolean(descriptionError) && (touched.description || submitted);

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setRequestError('');

    if (nameError || descriptionError) return;

    try {
      const payload: CategoryPayload = {
        name: name.trim(),
        description,
      };

      await categoriesApi.createCategory(payload);
      close();
      categorieCree();
    } catch {
      setRequestError('Erreur lors de la création de la catégorie.');
    }
  }

  return (
    <div>
      <section className="card">
        <header className="card-head">
          <div>
            <h2>Nouvelle catégorie</h2>
            <p>Les champs marqués d'un astérisque sont obligatoires.</p>
          </div>
        </header>

        <form onSubmit={onSubmit} noValidate>
          <div className="card-body">
            <div className="form-field">
              <label htmlFor="name">
                Nom de la catégorie <span className="required">*</span>
              </label>

              <div className="input-suffix">
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  onBlur={() =>
                    setTouched((current) => ({ ...current, name: true }))
                  }
                  maxLength={100}
                  placeholder="Ex. Électronique"
                  className={showNameError ? 'invalid' : ''}
                  aria-invalid={showNameError}
                  aria-describedby={showNameError ? 'name-error' : undefined}
                />
              </div>

              {showNameError && (
                <small id="name-error" className="error">
                  {nameError}
                </small>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="description">Description</label>

              <div className="input-suffix">
                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  onBlur={() =>
                    setTouched((current) => ({
                      ...current,
                      description: true,
                    }))
                  }
                  maxLength={500}
                  placeholder="Ex. Tous les produits électroniques"
                  rows={4}
                  className={showDescriptionError ? 'invalid' : ''}
                  aria-invalid={showDescriptionError}
                  aria-describedby={
                    showDescriptionError ? 'description-error' : undefined
                  }
                />
              </div>

              {showDescriptionError && (
                <small id="description-error" className="error">
                  {descriptionError}
                </small>
              )}
            </div>

            {requestError && (
              <p className="error" role="alert">
                {requestError}
              </p>
            )}
          </div>

          <footer className="card-foot">
            <button type="button" onClick={close}>
              Annuler
            </button>
            <button type="submit">Créer la catégorie</button>
          </footer>
        </form>
      </section>
    </div>
  );
}

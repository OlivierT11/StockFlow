import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import CategoryCreate from './CategoriesCreatePage';

describe('CategoryCreate', () => {
  it('s’affiche correctement', () => {
    render(
      <CategoryCreate
        close={vi.fn()}
        categorieCree={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Nouvelle catégorie' }),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/nom de la catégorie/i),
    ).toBeInTheDocument();
  });
});

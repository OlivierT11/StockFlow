import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import { CategoriesPage } from './CategoriesPage';
import type { Category } from '../../features/category.types';
import type { CategoriesApi } from '../../api/categories-api';

describe('CategoriesPage', () => {
    it('devrait afficher la page', () => {
        const categoriesApi = {
            getAll: vi.fn<() => Promise<Category[]>>().mockResolvedValue([]),
            createCategory: vi.fn(),
        } as unknown as CategoriesApi;

        render(<CategoriesPage />);

        expect(
            screen.getByRole('heading', { name: 'Catégories' }),
        ).toBeInTheDocument();

        expect(
            screen.getByRole('button', { name: 'Nouvelle catégorie' }),
        ).toBeInTheDocument();

        expect(categoriesApi.getAll).toHaveBeenCalledOnce();
    });
});

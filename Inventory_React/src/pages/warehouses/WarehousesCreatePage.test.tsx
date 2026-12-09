import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import { WarehouseCreate } from './WarehousesCreatePage';

describe('WarehouseCreate', () => {
  it('should render', () => {
    render(
      <WarehouseCreate
        onClose={vi.fn()}
        onEntrepotCree={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Nouvel entrepôt' }),
    ).toBeInTheDocument();
  });
});

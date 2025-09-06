import React from 'react';
import { render, screen } from '@testing-library/react';
import CasosPage from '@/app/casos/page';

describe('CasosPage', () => {
  it('should render the page title', () => {
    render(<CasosPage />);
    const title = screen.getByText('Meus Casos');
    expect(title).toBeInTheDocument();
  });
});

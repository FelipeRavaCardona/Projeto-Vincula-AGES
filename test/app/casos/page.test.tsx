import React from 'react';
import { render, screen } from '@testing-library/react';
import Casos from '@/app/casos/page';

describe('Casos', () => {
  it('should render the page title', () => {
    render(<Casos />);
    const title = screen.getByText('Meus Casos');
    expect(title).toBeInTheDocument();
  });
});

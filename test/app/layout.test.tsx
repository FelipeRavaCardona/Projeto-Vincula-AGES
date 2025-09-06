import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import RootLayout from '@/app/layout';

vi.mock('next/font/google', () => ({
  Poppins: () => ({
    className: 'mocked-poppins'
  })
}));

vi.mock('@/app/providers', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div data-testid="providers">{children}</div>,
}));

vi.mock('@/styles/theme.css', () => ({}));
vi.mock('./globals.css', () => ({}));

describe('RootLayout', () => {
  it('renders children within providers wrapper', () => {
    const TestChild = () => <div data-testid="test-child">Test Content</div>;
    
    const { getByTestId } = render(
      <RootLayout>
        <TestChild />
      </RootLayout>
    );

    const providers = getByTestId('providers');
    expect(providers).toBeInTheDocument();
    expect(providers).toContainElement(getByTestId('test-child'));
  });

  it('sets the correct lang attribute on the html tag', () => {
    render(
      <RootLayout>
        <div>Child</div>
      </RootLayout>
    );
    expect(document.documentElement).toHaveAttribute('lang', 'pt-BR');
  });
});

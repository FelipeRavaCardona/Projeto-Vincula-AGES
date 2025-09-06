import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Providers from '@/app/providers';

vi.mock('@tanstack/react-query', () => ({
  QueryClient: vi.fn().mockImplementation(() => ({})),
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="query-client-provider">{children}</div>
  ),
}));

vi.mock('@tanstack/react-query-devtools', () => ({
  ReactQueryDevtools: () => <div data-testid="react-query-devtools" />,
}));

describe('Providers', () => {
  it('renders children within QueryClientProvider', () => {
    const TestChild = () => <div data-testid="test-child">Test Content</div>;
    
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    expect(screen.getByTestId('query-client-provider')).toBeInTheDocument();
    expect(screen.getByTestId('test-child')).toBeInTheDocument();
  });

  it('includes ReactQueryDevtools component', () => {
    const TestChild = () => <div>Test</div>;
    
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    expect(screen.getByTestId('react-query-devtools')).toBeInTheDocument();
  });

  it('wraps children correctly', () => {
    const TestChild = () => <div data-testid="child">Child Component</div>;
    
    render(
      <Providers>
        <TestChild />
      </Providers>
    );

    const provider = screen.getByTestId('query-client-provider');
    const childElement = screen.getByTestId('child');
    
    expect(provider).toContainElement(childElement);
  });
});

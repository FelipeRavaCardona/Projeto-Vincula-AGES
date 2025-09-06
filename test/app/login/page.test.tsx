import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import LoginPage from '@/app/login/page';

vi.mock('@/components/Navbar', () => ({
  __esModule: true,
  default: ({ user, onNavigate, onLogout }: any) => (
    <div data-testid="navbar">
      <span data-testid="user-name">{user.name}</span>
      <span data-testid="user-role">{user.role}</span>
      <button onClick={() => onNavigate('/test')}>Navigate</button>
      <button onClick={onLogout}>Logout</button>
    </div>
  ),
}));

describe('LoginPage', () => {
  it('renders page with navbar and login content', () => {
    render(<LoginPage />);

    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
  });

  it('passes correct user data to navbar', () => {
    render(<LoginPage />);

    expect(screen.getByTestId('user-name')).toHaveTextContent('Usuário Exemplo');
    expect(screen.getByTestId('user-role')).toHaveTextContent('Admin');
  });

  it('navbar has navigation and logout functionality', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    render(<LoginPage />);

    const navigateButton = screen.getByText('Navigate');
    const logoutButton = screen.getByText('Logout');

    navigateButton.click();
    logoutButton.click();

    expect(consoleSpy).toHaveBeenCalledWith('ir para:', '/test');
    expect(consoleSpy).toHaveBeenCalledWith('logout');

    consoleSpy.mockRestore();
  });
});

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Navbar from '@/components/Navbar/index';

vi.mock('@/texts', () => ({
  t: (key: string) => {
    const translations: Record<string, string> = {
      'navbar.logout': 'Sair',
    };
    return translations[key] || key;
  },
}));

vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, onClick, ...props }: any) => (
    <img src={src} alt={alt} onClick={onClick} {...props} />
  ),
}));

vi.mock('@mui/icons-material/ArrowDropDown', () => ({
  __esModule: true,
  default: () => <svg data-testid="arrow-drop-down-icon" />,
}));

describe('Navbar', () => {
  const mockOnNavigate = vi.fn();
  const mockOnLogout = vi.fn();
  const mockUser = { name: 'João Silva', role: 'Administrador' };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders navbar with user information', () => {
    render(
      <Navbar
        onNavigate={mockOnNavigate}
        onLogout={mockOnLogout}
        user={mockUser}
      />
    );

    expect(screen.getByTestId('navbar-component')).toBeInTheDocument();
    expect(screen.getByText('João Silva')).toBeInTheDocument();
    expect(screen.getByText('Administrador')).toBeInTheDocument();
    expect(screen.getByAltText('Vincula Logo')).toBeInTheDocument();
  });

  it('renders navbar with null user', () => {
    render(
      <Navbar
        onNavigate={mockOnNavigate}
        onLogout={mockOnLogout}
        user={null}
      />
    );

    expect(screen.getByTestId('navbar-component')).toBeInTheDocument();
    expect(screen.getByAltText('Vincula Logo')).toBeInTheDocument();
    
    const userNameElement = screen.getByTestId('navbar-component').querySelector('._userName_3c74e6');
    const userRoleElement = screen.getByTestId('navbar-component').querySelector('._userRole_3c74e6');
    
    expect(userNameElement).toBeInTheDocument();
    expect(userRoleElement).toBeInTheDocument();
    expect(userNameElement?.textContent).toBe('');
    expect(userRoleElement?.textContent).toBe('');
  });

  it('navigates to /casos when logo is clicked', () => {
    render(
      <Navbar
        onNavigate={mockOnNavigate}
        onLogout={mockOnLogout}
        user={mockUser}
      />
    );

    const logo = screen.getByAltText('Vincula Logo');
    fireEvent.click(logo);

    expect(mockOnNavigate).toHaveBeenCalledWith('/casos');
  });

  it('toggles dropdown menu when arrow button is clicked', () => {
    render(
      <Navbar
        onNavigate={mockOnNavigate}
        onLogout={mockOnLogout}
        user={mockUser}
      />
    );

    const arrowButton = screen.getByTestId('navbar-arrow-button');
    
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    fireEvent.click(arrowButton);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Sair')).toBeInTheDocument();

    fireEvent.click(arrowButton);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('calls onLogout when logout menu item is clicked', () => {
    render(
      <Navbar
        onNavigate={mockOnNavigate}
        onLogout={mockOnLogout}
        user={mockUser}
      />
    );

    const arrowButton = screen.getByTestId('navbar-arrow-button');
    fireEvent.click(arrowButton);

    const logoutButton = screen.getByRole('menuitem', { name: 'Sair' });
    fireEvent.click(logoutButton);

    expect(mockOnLogout).toHaveBeenCalled();
  });

  it('closes dropdown when clicking outside', async () => {
    render(
      <div>
        <Navbar
          onNavigate={mockOnNavigate}
          onLogout={mockOnLogout}
          user={mockUser}
        />
        <div data-testid="outside-element">Outside</div>
      </div>
    );

    const arrowButton = screen.getByTestId('navbar-arrow-button');
    fireEvent.click(arrowButton);
    expect(screen.getByRole('menu')).toBeInTheDocument();

    const outsideElement = screen.getByTestId('outside-element');
    fireEvent.mouseDown(outsideElement);

    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  it('has correct accessibility attributes', () => {
    render(
      <Navbar
        onNavigate={mockOnNavigate}
        onLogout={mockOnLogout}
        user={mockUser}
      />
    );

    const arrowButton = screen.getByTestId('navbar-arrow-button');
    
    expect(arrowButton).toHaveAttribute('aria-label', 'Abrir menu do usuário');
    expect(arrowButton).toHaveAttribute('aria-haspopup', 'menu');
    expect(arrowButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(arrowButton);
    expect(arrowButton).toHaveAttribute('aria-expanded', 'true');
  });

  it('renders arrow icon', () => {
    render(
      <Navbar
        onNavigate={mockOnNavigate}
        onLogout={mockOnLogout}
        user={mockUser}
      />
    );

    expect(screen.getByTestId('arrow-drop-down-icon')).toBeInTheDocument();
  });
});

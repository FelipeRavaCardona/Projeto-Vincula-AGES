import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CreateCaseModal from '@/components/Modals/CreateCaseModal';

describe('CreateCaseModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSubmit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when isOpen is false', () => {
    render(
      <CreateCaseModal
        isOpen={false}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders modal with form fields when isOpen is true', () => {
    render(
      <CreateCaseModal
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Adicionar caso')).toBeInTheDocument();
    expect(screen.getByText('Nome do caso:')).toBeInTheDocument();
    expect(screen.getByText('Nome do responsável:')).toBeInTheDocument();
    expect(screen.getByText('Data de criação:')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Flavia')).toBeInTheDocument();
    expect(screen.getByText('Adicionar')).toBeInTheDocument();
    expect(screen.getByText('Cancelar')).toBeInTheDocument();
  });

  it('updates case name input value when typing', () => {
    render(
      <CreateCaseModal
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const caseNameInput = screen.getAllByRole('textbox')[0];
    fireEvent.change(caseNameInput, { target: { value: 'Caso Teste' } });

    expect(caseNameInput).toHaveValue('Caso Teste');
  });

  it('calls onClose when cancel button is clicked', () => {
    render(
      <CreateCaseModal
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const cancelButton = screen.getByText('Cancelar');
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('calls onSubmit with correct data when add button is clicked', async () => {
    render(
      <CreateCaseModal
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const caseNameInput = screen.getAllByRole('textbox')[0];
    fireEvent.change(caseNameInput, { target: { value: 'Caso Teste' } });

    const addButton = screen.getByText('Adicionar');
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        caseName: 'Caso Teste',
        caseResponsable: 'Flavia',
        creationDate: expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/),
      });
    });

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('renders add button as enabled even when case name is empty', () => {
    render(
      <CreateCaseModal
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const addButton = screen.getByText('Adicionar');
    expect(addButton).toBeInTheDocument();
    expect(addButton).not.toBeDisabled();
  });

  it('clears form when modal is closed', () => {
    const { rerender } = render(
      <CreateCaseModal
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const caseNameInput = screen.getAllByRole('textbox')[0];
    fireEvent.change(caseNameInput, { target: { value: 'Caso Teste' } });

    const cancelButton = screen.getByText('Cancelar');
    fireEvent.click(cancelButton);

    rerender(
      <CreateCaseModal
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const newCaseNameInput = screen.getAllByRole('textbox')[0];
    expect(newCaseNameInput).toHaveValue('');
  });
});

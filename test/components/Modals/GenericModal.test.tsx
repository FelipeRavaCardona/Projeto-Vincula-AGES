import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, test, expect, vi } from 'vitest';

import Modal from '@/components/Modals/GenericModal';

vi.mock('@/components/Modals/Modal.module.css', () => ({
  default: {
    overlay: 'overlay',
    container: 'container',
    header: 'header',
    title: 'title',
    closeButton: 'closeButton',
    content: 'content',
    footer: 'footer',
    small: 'small',
    medium: 'medium',
    large: 'large',
  },
}));

describe('Componente Modal', () => {
  test('não deve renderizar quando isOpen é false', () => {
    render(
      <Modal isOpen={false} onClose={() => {}}>
        <div>Conteúdo do Modal</div>
      </Modal>
    );
    const modal = screen.queryByRole('dialog');
    expect(modal).not.toBeInTheDocument();
  });

  test('deve renderizar o modal com título, conteúdo e ações quando isOpen é true', () => {
    const handleClose = vi.fn();
    const handleAction = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose} title="Título de Teste" onAction={handleAction} actionButton="Ação">
        <p>Conteúdo do modal</p>
      </Modal>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Título de Teste')).toBeInTheDocument();
    expect(screen.getByText('Conteúdo do modal')).toBeInTheDocument();
    expect(screen.getByText('Ação')).toBeInTheDocument();
  });

  test('deve chamar onClose ao clicar no botão de fechar (X)', () => {
    const handleClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose} title="Teste">
        <p>Conteúdo</p>
      </Modal>
    );

    const closeButton = screen.getByLabelText('Fechar');
    fireEvent.click(closeButton);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  test('deve chamar onClose ao clicar no overlay', () => {
    const handleClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose}>
        <p>Conteúdo</p>
      </Modal>
    );

    const overlay = screen.getByRole('dialog').parentElement;
    if (overlay) {
      fireEvent.click(overlay);
    }

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  test('não deve chamar onClose ao clicar dentro do container do modal', () => {
    const handleClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose}>
        <p>Clique aqui</p>
      </Modal>
    );

    fireEvent.click(screen.getByText('Clique aqui'));

    expect(handleClose).not.toHaveBeenCalled();
  });

  test('deve renderizar sem título e ações se as props não forem fornecidas', () => {
    render(
      <Modal isOpen={true} onClose={() => {}}>
        <p>Apenas conteúdo</p>
      </Modal>
    );

    const title = screen.queryByRole('heading');

    expect(title).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import Filter, { FilterValues, SituationOption } from '../../../src/components/Filter/Filter';

const situations: SituationOption[] = [
  { value: 'open', label: 'Aberto' },
  { value: 'closed', label: 'Fechado' },
];

describe('Filter', () => {
  it('renders search input and filter button', () => {
    render(<Filter onFilter={() => {}} situations={situations} />);
    expect(screen.getByPlaceholderText('Insira o número do caso')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Insira o nome do caso')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Insira o responsável')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('renders all filter fields', () => {
    render(<Filter onFilter={() => {}} situations={situations} />);
    expect(screen.getByPlaceholderText('Insira o número do caso')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Insira o nome do caso')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Insira o responsável')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('calls onFilter with correct values', () => {
    const onFilter = vi.fn();
    render(<Filter onFilter={onFilter} situations={situations} />);
    fireEvent.change(screen.getByPlaceholderText('Insira o número do caso'), { target: { value: '123' } });
    fireEvent.change(screen.getByPlaceholderText('Insira o nome do caso'), { target: { value: 'Caso X' } });
    fireEvent.change(screen.getByPlaceholderText('Insira o responsável'), { target: { value: 'João' } });
    const buttons = screen.getAllByTestId('button');
    const filterButton = buttons.find(btn => btn.querySelector('svg polygon'));
    fireEvent.click(filterButton!);
    expect(onFilter).toHaveBeenCalledWith({
      caseNumber: '123',
      caseName: 'Caso X',
      responsible: 'João',
    });
  });

  it('calls onClear and resets fields', () => {
    const onClear = vi.fn();
    render(<Filter onFilter={() => {}} onClear={onClear} situations={situations} />);
    fireEvent.change(screen.getByPlaceholderText('Insira o número do caso'), { target: { value: '123' } });
    const buttons = screen.getAllByTestId('button');
    const clearButton = buttons.find(btn => btn.querySelector('svg path[d*="19 6.41"]'));
    fireEvent.click(clearButton!);
    expect(onClear).toHaveBeenCalled();
    expect(screen.getByPlaceholderText('Insira o número do caso')).toHaveValue('');
  });

  it('disables all fields and buttons when disabled', () => {
    render(<Filter onFilter={() => {}} situations={situations} disabled />);
    const buttons = screen.getAllByTestId('button');
    expect(buttons[0]).toBeDisabled();
    expect(screen.getByPlaceholderText('Insira o número do caso')).toBeDisabled();
    expect(screen.getByPlaceholderText('Insira o nome do caso')).toBeDisabled();
    expect(screen.getByPlaceholderText('Insira o responsável')).toBeDisabled();
  });

  it('renders with default values', () => {
    const defaultValues: FilterValues = {
      caseNumber: '1',
      caseName: 'bar',
      responsible: 'baz',
      situation: 'closed',
    };
    render(<Filter onFilter={() => {}} situations={situations} defaultValues={defaultValues} />);
    expect(screen.getByPlaceholderText('Insira o número do caso')).toHaveValue('1');
    expect(screen.getByPlaceholderText('Insira o nome do caso')).toHaveValue('bar');
    expect(screen.getByPlaceholderText('Insira o responsável')).toHaveValue('baz');
    expect(screen.getByDisplayValue('closed')).toBeInTheDocument();
  });
});
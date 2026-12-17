import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { resetAllData } from '../db/database';

describe('Moje kartice App', () => {
  beforeEach(async () => {
    await resetAllData();
  });

  it('renders empty state with no fake cards and allows adding & viewing a card', async () => {
    render(<App />);

    expect(await screen.findByText('Vaš novčanik je prazan')).toBeInTheDocument();

    // Open Add Card view
    fireEvent.click(screen.getByText('Dodaj prvu karticu'));
    expect(await screen.findByText('Izaberi prodavnicu')).toBeInTheDocument();

    // Choose Super Kartica
    fireEvent.click(screen.getByText('Super Kartica'));
    expect(await screen.findByText('Nova kartica')).toBeInTheDocument();

    const numberInput = screen.getByPlaceholderText('Unesite tačan broj sa kartice');
    fireEvent.change(numberInput, { target: { value: '0012345678905' } });

    fireEvent.click(screen.getByText('Sačuvaj karticu'));

    // Card appears on home screen
    await waitFor(() => {
      expect(screen.getByText('Ukupno kartica: 1')).toBeInTheDocument();
    });

    // Open card detail
    fireEvent.click(screen.getByText('Super Kartica'));
    expect(await screen.findByText('0012345678905')).toBeInTheDocument();
    expect(screen.getByText('Kopiraj broj')).toBeInTheDocument();
  });
});

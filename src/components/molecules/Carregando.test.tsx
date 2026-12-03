import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Carregando } from './Carregando';

describe('Carregando', () => {
  it('anuncia o carregamento para leitores de tela', () => {
    render(<Carregando />);
    expect(screen.getByRole('status').textContent).toBe('Carregando…');
  });
  it('aceita um rótulo', () => {
    render(<Carregando rotulo="Carregando a área do professor…" />);
    expect(screen.getByRole('status').textContent).toBe('Carregando a área do professor…');
  });
});
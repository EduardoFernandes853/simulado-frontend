import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ProfessorApp } from './ProfessorApp';
import type { SecaoProfessor } from './secoes';

vi.mock('./monitoria/PainelMonitoria', () => ({ PainelMonitoria: () => 'conteúdo da monitoria' }));

const professor = {
  id: '55555555-5555-4555-8555-555555555555', nome: 'Ana Silva', matricula: 'prof-ana',
  email: 'ana@ifpa.edu.br', papel: 'PROFESSOR' as const, avisoVersao: 'v1',
};
const aluno = { ...professor, papel: 'ALUNO' as const };
const secao = (id: string, rotulo: string): SecaoProfessor => ({ id, rotulo, componente: () => `conteúdo ${rotulo}` });

describe('ProfessorApp', () => {
  it('por padrão mostra a monitoria, que é a seção que existe hoje', () => {
    render(<ProfessorApp aluno={professor} />);
    expect(screen.getByText('conteúdo da monitoria')).toBeTruthy();
  });

  it('com uma seção só, não mostra navegação', () => {
    render(<ProfessorApp aluno={professor} secoes={[secao('a', 'A')]} />);
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.getByText('conteúdo A')).toBeTruthy();
  });

  it('com várias seções, mostra a navegação, marca a ativa e troca o conteúdo', () => {
    render(<ProfessorApp aluno={professor} secoes={[secao('a', 'Alfa'), secao('b', 'Beta')]} />);
    expect(screen.getByRole('navigation', { name: 'Área do professor' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Alfa' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: 'Beta' }).getAttribute('aria-current')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Beta' }));

    expect(screen.getByText('conteúdo Beta')).toBeTruthy();
    expect(screen.queryByText('conteúdo Alfa')).toBeNull();
    expect(screen.getByRole('button', { name: 'Beta' }).getAttribute('aria-current')).toBe('page');
  });

  it('aluno não vê o conteúdo, só o aviso (a barreira de verdade é o servidor)', () => {
    render(<ProfessorApp aluno={aluno} secoes={[secao('a', 'A')]} />);
    expect(screen.getByText('Esta área é exclusiva para professores.')).toBeTruthy();
    expect(screen.queryByText('conteúdo A')).toBeNull();
  });

  it('sem seções, não mostra nada', () => {
    const { container } = render(<ProfessorApp aluno={professor} secoes={[]} />);
    expect(container.textContent).toBe('');
  });
});
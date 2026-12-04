import { describe, expect, it } from 'vitest';

const fontes = import.meta.glob('/src/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

// montado por partes para este arquivo não casar consigo mesmo
const PACOTE_COMPLETO = ['@supabase', 'supabase-js'].join('/');
const PERMITIDOS = ['/src/lib/authCliente.compat.test.ts'];
const SO_DADOS = ['postgrest-js', 'realtime-js', 'storage-js', 'functions-js'].map((p) => `@supabase/${p}`);

describe('arquitetura do cliente de autenticação', () => {
  it('a varredura de fontes funciona (senão os testes abaixo passariam à toa)', () => {
    expect(Object.keys(fontes).length).toBeGreaterThan(30);
  });

  it('nenhum arquivo do app importa o pacote completo do Supabase, nem em tipos', () => {
    const infratores = Object.entries(fontes)
      .filter(([caminho, codigo]) => !PERMITIDOS.includes(caminho) && codigo.includes(PACOTE_COMPLETO))
      .map(([caminho]) => caminho);
    expect(infratores).toEqual([]);
  });

  it('nenhum arquivo importa os pacotes de dados, tempo real ou arquivos', () => {
    const infratores = Object.entries(fontes)
      .filter(([, codigo]) => SO_DADOS.some((p) => codigo.includes(p)))
      .map(([caminho]) => caminho);
    expect(infratores).toEqual([]);
  });

  it('o app usa o cliente de autenticação isolado', () => {
    expect(fontes['/src/lib/authCliente.ts']).toContain('@supabase/auth-js');
  });
});
import { createClient } from '@supabase/supabase-js';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { chaveDeArmazenamento, criarClienteAuth } from './authCliente';

const CHAVE_JWT = 'eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiJ9.assinatura-de-teste';
const sem = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
const leitura = (auth: unknown) => auth as { url: string; storageKey: string; headers: Record<string, string> };

beforeAll(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => localStorage.clear());

describe('o cliente novo é compatível com o supabase-js', () => {
  it.each(['https://abcdefghij.supabase.co', 'http://localhost:54321', 'https://meu.dominio.com.br'])(
    'mesma chave de armazenamento, mesmo endereço e mesmos cabeçalhos: %s',
    (url) => {
      const antigo = leitura(createClient(url, CHAVE_JWT, { auth: sem }).auth);
      const novo = leitura(criarClienteAuth(url, CHAVE_JWT, sem));
      expect(novo.storageKey).toBe(antigo.storageKey);
      expect(novo.url).toBe(antigo.url);
      expect(novo.headers.apikey).toBe(antigo.headers.apikey);
      expect(novo.headers.Authorization).toBe(antigo.headers.Authorization);
    },
  );

  it('quem já está logado continua logado: a sessão gravada no formato atual é lida sem pedir senha', async () => {
    const url = 'https://abcdefghij.supabase.co';
    const sessao = {
      access_token: 'token-de-acesso',
      refresh_token: 'token-de-renovacao',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id: '55555555-5555-4555-8555-555555555555', aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' },
    };
    localStorage.setItem(chaveDeArmazenamento(url), JSON.stringify(sessao));

    const auth = criarClienteAuth(url, CHAVE_JWT, { autoRefreshToken: false, detectSessionInUrl: false });
    const { data, error } = await auth.getSession();

    expect(error).toBeNull();
    expect(data.session?.access_token).toBe('token-de-acesso');
    expect(data.session?.user.id).toBe(sessao.user.id);
  });
});
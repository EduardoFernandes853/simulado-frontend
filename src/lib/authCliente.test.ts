import { beforeAll, describe, expect, it, vi } from 'vitest';
import { cabecalhosDeAuth, chaveDeArmazenamento, criarClienteAuth } from './authCliente';

const URL_PROJETO = 'https://abcdefghij.supabase.co';
const CHAVE_JWT = 'eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiJ9.assinatura-de-teste';
const sem = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
const leitura = (auth: unknown) => auth as { url: string; storageKey: string; headers: Record<string, string> };

beforeAll(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}); }); // aviso de várias instâncias

describe('chaveDeArmazenamento', () => {
  it.each([
    ['https://abcdefghij.supabase.co', 'sb-abcdefghij-auth-token'],
    ['https://abcdefghij.supabase.co/', 'sb-abcdefghij-auth-token'],
    ['http://localhost:54321', 'sb-localhost-auth-token'],
    ['https://meu.dominio.com.br', 'sb-meu-auth-token'],
  ])('%s → %s', (url, esperada) => expect(chaveDeArmazenamento(url)).toBe(esperada));
});

describe('cabecalhosDeAuth', () => {
  it('chave JWT (legada) vai em apikey e em Authorization', () => {
    expect(cabecalhosDeAuth(CHAVE_JWT)).toEqual({ apikey: CHAVE_JWT, Authorization: `Bearer ${CHAVE_JWT}` });
  });
  it('chave nova (não é JWT) vai só em apikey', () => {
    expect(cabecalhosDeAuth('sb_publishable_abc123')).toEqual({ apikey: 'sb_publishable_abc123' });
  });
});

describe('criarClienteAuth', () => {
  it.each([[''], ['isto não é url'], ['   ']])('recusa o endereço %p, dizendo qual variável falta', (url) => {
    expect(() => criarClienteAuth(url, CHAVE_JWT, sem)).toThrow(/VITE_SUPABASE_URL/);
  });
  it.each([[''], ['   ']])('recusa a chave %p', (chave) => {
    expect(() => criarClienteAuth(URL_PROJETO, chave, sem)).toThrow(/VITE_SUPABASE_ANON_KEY/);
  });

  it('aponta para /auth/v1 do projeto, mesmo com barra ou caminho sobrando', () => {
    expect(leitura(criarClienteAuth(`${URL_PROJETO}/`, CHAVE_JWT, sem)).url).toBe(`${URL_PROJETO}/auth/v1`);
    expect(leitura(criarClienteAuth(`${URL_PROJETO}/rest/v1`, CHAVE_JWT, sem)).url).toBe(`${URL_PROJETO}/auth/v1`);
  });

  it('usa a chave de armazenamento derivada do endereço e os cabeçalhos da chave', () => {
    const auth = leitura(criarClienteAuth(URL_PROJETO, CHAVE_JWT, sem));
    expect(auth.storageKey).toBe('sb-abcdefghij-auth-token');
    expect(auth.headers).toMatchObject(cabecalhosDeAuth(CHAVE_JWT));
  });

  it('expõe tudo o que o app chama em supabase.auth', () => {
    const auth = criarClienteAuth(URL_PROJETO, CHAVE_JWT, sem) as unknown as Record<string, unknown>;
    for (const metodo of ['getSession', 'onAuthStateChange', 'signInWithPassword', 'signOut', 'resetPasswordForEmail', 'updateUser']) {
      expect([metodo, typeof auth[metodo]]).toEqual([metodo, 'function']);
    }
  });
});
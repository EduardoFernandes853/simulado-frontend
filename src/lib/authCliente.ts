import { GoTrueClient } from '@supabase/auth-js';

type OpcoesAuth = ConstructorParameters<typeof GoTrueClient>[0];

/**
 * Mesma regra do supabase-js: a chave nasce do endereço do projeto.
 * Se mudar, todo mundo que já está logado é deslogado de uma vez.
 */
export function chaveDeArmazenamento(urlDoProjeto: string): string {
  return `sb-${new URL(urlDoProjeto).hostname.split('.')[0]}-auth-token`;
}

const EH_JWT = /^eyJ[\w-]+\.[\w-]+\.[\w-]+$/;

/** Chave legada (JWT) vai também em Authorization, como o supabase-js faz. As chaves novas não são JWT: só em apikey. */
export function cabecalhosDeAuth(chave: string): Record<string, string> {
  return EH_JWT.test(chave) ? { apikey: chave, Authorization: `Bearer ${chave}` } : { apikey: chave };
}

export function criarClienteAuth(urlDoProjeto: string, chave: string, opcoes: Partial<OpcoesAuth> = {}): GoTrueClient {
  let base: URL;
  try {
    base = new URL(urlDoProjeto);
  } catch {
    throw new Error('VITE_SUPABASE_URL ausente ou inválida.');
  }
  if (!chave.trim()) throw new Error('VITE_SUPABASE_ANON_KEY ausente.');

  return new GoTrueClient({
    url: `${base.origin}/auth/v1`,
    headers: cabecalhosDeAuth(chave),
    storageKey: chaveDeArmazenamento(urlDoProjeto),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    ...opcoes,
  });
}
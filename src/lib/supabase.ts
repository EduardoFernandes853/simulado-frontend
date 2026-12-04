import { criarClienteAuth } from './authCliente';

// O app só usa a autenticação. O pacote completo do Supabase traria também acesso a dados, tempo real e
// arquivos: peso que o aluno baixaria sem usar. A forma do objeto continua a mesma (supabase.auth.*).
export const supabase = {
  auth: criarClienteAuth(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY),
};
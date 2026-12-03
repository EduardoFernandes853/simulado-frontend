/** Tenta de novo quando o pacote não carrega (rede instável). A espera dobra a cada falha. */
export async function importarComTentativas<T>(importar: () => Promise<T>, tentativas = 3, esperaMs = 500): Promise<T> {
  let ultimoErro: unknown;
  for (let i = 0; i < tentativas; i++) {
    try {
      return await importar();
    } catch (erro) {
      ultimoErro = erro;
      if (i < tentativas - 1) await new Promise((r) => setTimeout(r, esperaMs * 2 ** i));
    }
  }
  throw ultimoErro;
}

/** Depois de um deploy, uma aba antiga pede pacotes que não existem mais. Recarrega UMA vez; nunca em laço. */
export function deveRecarregarPorChunk(ultimaRecargaEm: number | null, agora: number, janelaMs = 60_000): boolean {
  if (ultimaRecargaEm === null) return true;
  const decorrido = agora - ultimaRecargaEm;
  return decorrido < 0 || decorrido >= janelaMs;
}

const CHAVE = 'recarga-chunk-em';

interface Dependencias {
  alvo: { addEventListener: (tipo: string, ouvinte: (e: Event) => void) => void };
  recarregar: () => void;
  armazenamento: Pick<Storage, 'getItem' | 'setItem'>;
  agora?: () => number;
}

export function instalarRecargaPorChunkAntigo({ alvo, recarregar, armazenamento, agora = Date.now }: Dependencias): void {
  alvo.addEventListener('vite:preloadError', (evento) => {
    try {
      const guardado = armazenamento.getItem(CHAVE);
      const ultima = guardado === null || guardado === '' ? null : Number(guardado);
      if (!deveRecarregarPorChunk(Number.isNaN(ultima) ? null : ultima, agora())) return;
      armazenamento.setItem(CHAVE, String(agora()));
    } catch {
      return; // sem armazenamento não há como evitar o laço: deixa o erro aparecer
    }
    evento.preventDefault();
    recarregar();
  });
}
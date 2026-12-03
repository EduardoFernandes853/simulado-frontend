export async function importarComTentativas<T>(
  _importar: () => Promise<T>,
  _tentativas = 3,
  _esperaMs = 500,
): Promise<T> {
  throw new Error('não implementado');
}

export function deveRecarregarPorChunk(
  _ultimaRecargaEm: number | null,
  _agora: number,
  _janelaMs = 60_000,
): boolean {
  throw new Error('não implementado');
}

export function instalarRecargaPorChunkAntigo(_deps: unknown): void {
  throw new Error('não implementado');
}
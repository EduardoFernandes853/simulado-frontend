import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deveRecarregarPorChunk, importarComTentativas, instalarRecargaPorChunkAntigo } from './carregamento';

describe('importarComTentativas', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('devolve o módulo na primeira tentativa', async () => {
    const importar = vi.fn().mockResolvedValue('modulo');
    await expect(importarComTentativas(importar)).resolves.toBe('modulo');
    expect(importar).toHaveBeenCalledTimes(1);
  });

  it('tenta de novo depois de uma falha de rede, com espera que dobra', async () => {
    const importar = vi.fn().mockRejectedValueOnce(new Error('rede')).mockRejectedValueOnce(new Error('rede')).mockResolvedValue('ok');
    const r = importarComTentativas(importar, 3, 500);
    await vi.advanceTimersByTimeAsync(500);
    expect(importar).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1000);
    await expect(r).resolves.toBe('ok');
    expect(importar).toHaveBeenCalledTimes(3);
  });

  it('desiste depois da última tentativa e propaga o último erro, sem esperar à toa', async () => {
    const importar = vi.fn().mockRejectedValue(new Error('fora do ar'));
    const r = importarComTentativas(importar, 3, 100);
    const esperado = expect(r).rejects.toThrow('fora do ar');
    await vi.advanceTimersByTimeAsync(300); // 100 + 200: nenhuma espera depois da terceira falha
    await esperado;
    expect(importar).toHaveBeenCalledTimes(3);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('deveRecarregarPorChunk', () => {
  it('recarrega quando nunca recarregou', () => expect(deveRecarregarPorChunk(null, 1_000)).toBe(true));
  it('não recarrega de novo dentro da janela (evita laço infinito)', () => expect(deveRecarregarPorChunk(1_000, 30_000)).toBe(false));
  it('a janela termina em 60 s', () => {
    expect(deveRecarregarPorChunk(1_000, 60_999)).toBe(false);
    expect(deveRecarregarPorChunk(1_000, 61_000)).toBe(true);
  });
  it('relógio que andou para trás não trava a recarga', () => expect(deveRecarregarPorChunk(50_000, 10_000)).toBe(true));
});

describe('instalarRecargaPorChunkAntigo', () => {
  function montar(guardado: string | null = null, agora = 100_000, quebrado = false) {
    let ouvinte: ((e: Event) => void) | undefined;
    const alvo = { addEventListener: vi.fn((_tipo: string, f: (e: Event) => void) => { ouvinte = f; }) };
    const armazenamento = {
      getItem: vi.fn(() => { if (quebrado) throw new Error('sem armazenamento'); return guardado; }),
      setItem: vi.fn(),
    };
    const recarregar = vi.fn();
    instalarRecargaPorChunkAntigo({ alvo, recarregar, armazenamento, agora: () => agora });
    const disparar = () => {
      const evento = { preventDefault: vi.fn() };
      ouvinte!(evento as unknown as Event);
      return evento;
    };
    return { alvo, armazenamento, recarregar, disparar };
  }

  it('escuta o evento do Vite para pacote que não carregou', () => {
    expect(montar().alvo.addEventListener).toHaveBeenCalledWith('vite:preloadError', expect.any(Function));
  });

  it('na primeira falha: cancela o erro, anota a hora e recarrega a página uma vez', () => {
    const { armazenamento, recarregar, disparar } = montar();
    const evento = disparar();
    expect(evento.preventDefault).toHaveBeenCalledTimes(1);
    expect(armazenamento.setItem).toHaveBeenCalledWith('recarga-chunk-em', '100000');
    expect(recarregar).toHaveBeenCalledTimes(1);
  });

  it('se acabou de recarregar, deixa o erro aparecer em vez de entrar em laço', () => {
    const { recarregar, disparar } = montar('90000', 100_000);
    const evento = disparar();
    expect(evento.preventDefault).not.toHaveBeenCalled();
    expect(recarregar).not.toHaveBeenCalled();
  });

  it('sem armazenamento (modo privado) não arrisca o laço: não recarrega', () => {
    const { recarregar, disparar } = montar(null, 100_000, true);
    const evento = disparar();
    expect(evento.preventDefault).not.toHaveBeenCalled();
    expect(recarregar).not.toHaveBeenCalled();
  });
});
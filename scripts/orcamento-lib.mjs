/** A única entrada do manifesto do Vite. */
export function chaveDaEntrada(manifesto) {
  const entradas = Object.entries(manifesto).filter(([, v]) => v.isEntry);
  if (entradas.length !== 1) throw new Error(`Esperava 1 entrada no manifesto, achei ${entradas.length}.`);
  return entradas[0][0];
}

/** Tudo o que o navegador baixa antes de a tela aparecer: a entrada e o que ela importa de forma estática. */
export function arquivosIniciais(manifesto, chaveEntrada) {
  const vistos = new Set();
  const css = new Set();
  const visitar = (chave) => {
    if (vistos.has(chave)) return;
    const item = manifesto[chave];
    if (!item) throw new Error(`Chave ausente no manifesto: ${chave}`);
    vistos.add(chave);
    (item.css ?? []).forEach((c) => css.add(c));
    (item.imports ?? []).forEach(visitar); // dynamicImports de propósito NÃO entram
  };
  visitar(chaveEntrada);
  return { js: [...vistos].map((k) => manifesto[k].file), css: [...css] };
}

/** Cada nome precisa existir como pacote e ficar FORA do carregamento inicial. */
export function exigirSoTardios(manifesto, iniciais, nomes) {
  const arquivos = Object.values(manifesto).map((v) => v.file);
  return nomes.flatMap((nome) => {
    const achados = arquivos.filter((f) => new RegExp(`(^|/)${nome}-[^/]*\\.js$`).test(f));
    if (achados.length === 0) return [`Não achei o pacote "${nome}" no manifesto.`];
    if (achados.some((f) => iniciais.js.includes(f))) {
      return [`O pacote "${nome}" está no carregamento inicial: alguém importou a área do professor de forma estática.`];
    }
    return [];
  });
}

export function avaliar(medidas, limites) {
  const linhas = Object.entries(limites).map(([nome, limiteKB]) => {
    const valorKB = medidas[nome];
    return { nome, valorKB, limiteKB, ok: typeof valorKB === 'number' && valorKB <= limiteKB };
  });
  return { ok: linhas.every((l) => l.ok), linhas };
}
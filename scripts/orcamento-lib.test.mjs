import { describe, expect, it } from 'vitest';
import { arquivosIniciais, avaliar, chaveDaEntrada, exigirSoTardios } from './orcamento-lib.mjs';

const manifesto = {
  'index.html': {
    file: 'assets/index-a.js', isEntry: true, css: ['assets/index-a.css'],
    imports: ['_react.js', '_supabase.js'], dynamicImports: ['src/professor/ProfessorApp.tsx'],
  },
  '_react.js': { file: 'assets/react-b.js' },
  '_supabase.js': { file: 'assets/supabase-c.js', imports: ['_react.js'] },
  'src/professor/ProfessorApp.tsx': { file: 'assets/professor-d.js', isDynamicEntry: true, imports: ['_react.js'], css: ['assets/prof-d.css'] },
};

describe('chaveDaEntrada', () => {
  it('acha a única entrada', () => expect(chaveDaEntrada(manifesto)).toBe('index.html'));
  it('recusa zero ou duas entradas', () => {
    expect(() => chaveDaEntrada({ a: { file: 'a.js' } })).toThrow(/1 entrada/);
    expect(() => chaveDaEntrada({ a: { file: 'a.js', isEntry: true }, b: { file: 'b.js', isEntry: true } })).toThrow(/1 entrada/);
  });
});

describe('arquivosIniciais', () => {
  it('é a entrada mais tudo o que ela importa de forma estática, sem repetir', () => {
    const r = arquivosIniciais(manifesto, 'index.html');
    expect(r.js.sort()).toEqual(['assets/index-a.js', 'assets/react-b.js', 'assets/supabase-c.js']);
    expect(r.css).toEqual(['assets/index-a.css']);
  });

  it('importação dinâmica não conta (o pacote do professor fica de fora)', () => {
    expect(arquivosIniciais(manifesto, 'index.html').js).not.toContain('assets/professor-d.js');
  });

  it('não trava com importação circular', () => {
    const ciclo = { e: { file: 'e.js', isEntry: true, imports: ['a'] }, a: { file: 'a.js', imports: ['b'] }, b: { file: 'b.js', imports: ['a'] } };
    expect(arquivosIniciais(ciclo, 'e').js.sort()).toEqual(['a.js', 'b.js', 'e.js']);
  });

  it('chave ausente no manifesto é erro, não silêncio', () => {
    expect(() => arquivosIniciais({ e: { file: 'e.js', imports: ['sumiu'] } }, 'e')).toThrow(/sumiu/);
  });
});

describe('exigirSoTardios', () => {
  const iniciais = arquivosIniciais(manifesto, 'index.html');

  it('passa quando o pacote existe e está fora do inicial', () => {
    expect(exigirSoTardios(manifesto, iniciais, ['professor'])).toEqual([]);
  });

  it('reprova quando o pacote entrou no inicial (import estático)', () => {
    const estatico = { ...manifesto, 'index.html': { ...manifesto['index.html'], imports: ['_react.js', '_supabase.js', 'src/professor/ProfessorApp.tsx'] } };
    expect(exigirSoTardios(estatico, arquivosIniciais(estatico, 'index.html'), ['professor'])).toEqual([
      'O pacote "professor" está no carregamento inicial: alguém importou a área do professor de forma estática.',
    ]);
  });

  it('reprova quando o pacote nem existe (nome mudou ou o agrupamento quebrou)', () => {
    expect(exigirSoTardios(manifesto, iniciais, ['relatorios'])).toEqual(['Não achei o pacote "relatorios" no manifesto.']);
  });
});

describe('avaliar', () => {
  const limites = { inicialGzKB: 100, maiorTardioGzKB: 50 };
  it('dentro do limite, inclusive no valor exato', () => {
    const r = avaliar({ inicialGzKB: 100, maiorTardioGzKB: 49.9 }, limites);
    expect(r.ok).toBe(true);
    expect(r.linhas.map((l) => l.ok)).toEqual([true, true]);
  });
  it('acima do limite reprova só a linha que estourou', () => {
    const r = avaliar({ inicialGzKB: 100.1, maiorTardioGzKB: 10 }, limites);
    expect(r.ok).toBe(false);
    expect(r.linhas.map((l) => l.ok)).toEqual([false, true]);
  });
  it('medida ausente reprova (não passa por engano)', () => {
    expect(avaliar({ inicialGzKB: 10 }, limites).ok).toBe(false);
  });
});
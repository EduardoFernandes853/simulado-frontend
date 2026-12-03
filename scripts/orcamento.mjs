import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { arquivosIniciais, avaliar, chaveDaEntrada, exigirSoTardios } from './orcamento-lib.mjs';

const DIST = 'dist';
const manifesto = JSON.parse(readFileSync(join(DIST, '.vite', 'manifest.json'), 'utf8'));
const gzKB = (arquivo) => gzipSync(readFileSync(join(DIST, arquivo)), { level: 9 }).length / 1024;
const arredondar = (n) => Math.round(n * 10) / 10;

const iniciais = arquivosIniciais(manifesto, chaveDaEntrada(manifesto));
const todosJs = [...new Set(Object.values(manifesto).map((v) => v.file))].filter((f) => f.endsWith('.js'));
const tardios = todosJs.filter((f) => !iniciais.js.includes(f));

const medidas = {
  inicialGzKB: arredondar([...iniciais.js, ...iniciais.css].reduce((s, f) => s + gzKB(f), 0)),
  maiorTardioGzKB: arredondar(Math.max(0, ...tardios.map(gzKB))),
};

console.log('Carregamento inicial (gzip):');
for (const f of [...iniciais.js, ...iniciais.css]) console.log(`  ${arredondar(gzKB(f)).toFixed(1).padStart(7)} kB  ${f}`);
console.log('Sob demanda (gzip):');
for (const f of tardios) console.log(`  ${arredondar(gzKB(f)).toFixed(1).padStart(7)} kB  ${f}`);
console.log(`\nTotal inicial: ${medidas.inicialGzKB} kB · maior pacote sob demanda: ${medidas.maiorTardioGzKB} kB`);

if (process.argv.includes('--medir')) process.exit(0);

const { tardios: nomesTardios = [], ...limites } = JSON.parse(readFileSync('orcamento.json', 'utf8'));
const resultado = avaliar(medidas, limites);
for (const l of resultado.linhas) console.log(`${l.ok ? '✅' : '❌'} ${l.nome}: ${l.valorKB} kB (limite ${l.limiteKB} kB)`);

const problemas = exigirSoTardios(manifesto, iniciais, nomesTardios);
for (const p of problemas) console.log(`❌ ${p}`);
if (nomesTardios.length > 0 && problemas.length === 0) console.log(`✅ sob demanda, fora do inicial: ${nomesTardios.join(', ')}`);

process.exit(resultado.ok && problemas.length === 0 ? 0 : 1);
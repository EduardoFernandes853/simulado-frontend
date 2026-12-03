export function Carregando({ rotulo = 'Carregando…' }: { rotulo?: string }) {
  return <p role="status" className="p-6 text-center text-slate-400">{rotulo}</p>;
}
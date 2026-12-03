import { createElement, useState } from 'react';
import type { Aluno } from '../contracts';
import { Button } from '../components/atoms/Button';
import { Card } from '../components/molecules/Card';
import { SECOES_PROFESSOR } from './secoes';
import type { SecaoProfessor } from './secoes';

interface Props { aluno: Aluno; secoes?: SecaoProfessor[] }

export function ProfessorApp({ aluno, secoes = SECOES_PROFESSOR }: Props) {
  const [ativa, setAtiva] = useState(secoes[0]?.id);

  // A barreira de verdade é o servidor (exigirProfessor); isto só poupa um carregamento inútil.
  if (aluno.papel !== 'PROFESSOR') {
    return <Card titulo="Acesso restrito"><p className="text-sm text-slate-600">Esta área é exclusiva para professores.</p></Card>;
  }
  const secao = secoes.find((s) => s.id === ativa) ?? secoes[0];
  if (!secao) return null;

  return (
    <div className="space-y-6">
      {secoes.length > 1 && (
        <nav aria-label="Área do professor" className="flex flex-wrap gap-2">
          {secoes.map((s) => (
            <Button
              key={s.id}
              variant={s.id === secao.id ? 'primary' : 'secondary'}
              aria-current={s.id === secao.id ? 'page' : undefined}
              onClick={() => setAtiva(s.id)}
            >
              {s.rotulo}
            </Button>
          ))}
        </nav>
      )}
      {createElement(secao.componente)}
    </div>
  );
}
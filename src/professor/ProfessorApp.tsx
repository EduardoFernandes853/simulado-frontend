import type { Aluno } from '../contracts';
import type { SecaoProfessor } from './secoes';

export function ProfessorApp(_p: { aluno: Aluno; secoes?: SecaoProfessor[] }): never {
  throw new Error('não implementado');
}
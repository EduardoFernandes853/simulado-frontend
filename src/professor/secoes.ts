import type { ComponentType } from 'react';

export interface SecaoProfessor {
  id: string;
  rotulo: string;
  componente: ComponentType;
}

export const SECOES_PROFESSOR: SecaoProfessor[] = [];
import type { ComponentType } from 'react';
import { PainelMonitoria } from './monitoria/PainelMonitoria';

export interface SecaoProfessor { id: string; rotulo: string; componente: ComponentType }

// Hoje só existe a monitoria. Banco de questões, taxonomia e simulados entram nos PRs 5 e 6.
// Nenhum botão é mostrado para uma tela que ainda não existe.
export const SECOES_PROFESSOR: SecaoProfessor[] = [{ id: 'monitoria', rotulo: 'Monitoria', componente: PainelMonitoria }];
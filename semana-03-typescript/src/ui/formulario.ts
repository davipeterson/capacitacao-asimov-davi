import { falha, sucesso } from '../modelos/tipos';
import type { NovaTarefa, Resultado } from '../modelos/tipos';
import { ehPrioridade } from '../modelos/validacao';
import { ehDataISO, normalizarEtiquetas } from '../utils/tarefas';

/** Converte o que veio do formulário (sempre texto) em uma NovaTarefa tipada. */
export function lerNovaTarefa(dados: FormData): Resultado<NovaTarefa> {
  const texto = (campo: string): string => {
    const valor = dados.get(campo);
    return typeof valor === 'string' ? valor : '';
  };

  const prioridade = Number(texto('prioridade'));
  if (!ehPrioridade(prioridade)) return falha('Escolha uma prioridade válida.');

  const prazo = texto('prazo');
  if (prazo !== '' && !ehDataISO(prazo)) return falha('Informe um prazo válido.');

  return sucesso({
    titulo: texto('titulo'),
    prioridade,
    prazo: prazo === '' ? null : prazo,
    etiquetas: normalizarEtiquetas(texto('etiquetas')),
  });
}

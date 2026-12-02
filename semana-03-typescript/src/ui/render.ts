import type { Tarefa } from '../modelos/tarefa';
import { Prioridade } from '../modelos/tipos';
import { descreverSituacao, formatarData, situacaoDoPrazo } from '../utils/tarefas';
import type { DataISO } from '../modelos/tipos';
import { buscarElemento } from './dom';

/** Record obriga a ter um texto para cada prioridade: um valor novo no enum quebra a compilação. */
const NOMES_PRIORIDADE: Record<Prioridade, string> = {
  [Prioridade.Alta]: 'Alta',
  [Prioridade.Media]: 'Média',
  [Prioridade.Baixa]: 'Baixa',
};

export interface AcoesTarefa {
  alternar(id: string): void;
  remover(id: string): void;
}

export function criarItem(
  tarefa: Tarefa,
  hoje: DataISO,
  modelo: HTMLTemplateElement,
  acoes: AcoesTarefa,
): HTMLLIElement {
  const fragmento = modelo.content.cloneNode(true);
  if (!(fragmento instanceof DocumentFragment)) throw new Error('Modelo de tarefa inválido.');
  const item = buscarElemento('.tarefa', HTMLLIElement, fragmento);

  const situacao = situacaoDoPrazo(tarefa.prazo, hoje);
  item.classList.toggle('tarefa--concluida', tarefa.concluida);

  const check = buscarElemento('.tarefa__check', HTMLInputElement, item);
  check.checked = tarefa.concluida;
  check.setAttribute('aria-label', `Concluir ${tarefa.titulo}`);
  check.addEventListener('change', () => {
    acoes.alternar(tarefa.id);
  });

  buscarElemento('.tarefa__titulo', HTMLParagraphElement, item).textContent = tarefa.titulo;

  const prioridade = buscarElemento('.tarefa__prioridade', HTMLSpanElement, item);
  prioridade.textContent = `Prioridade ${NOMES_PRIORIDADE[tarefa.prioridade].toLowerCase()}`;
  prioridade.classList.toggle('tarefa__prioridade--alta', tarefa.prioridade === Prioridade.Alta);

  const prazo = buscarElemento('.tarefa__prazo', HTMLSpanElement, item);
  if (tarefa.prazo === null) {
    prazo.remove();
  } else {
    const aviso = tarefa.concluida ? '' : ` · ${descreverSituacao(situacao)}`;
    prazo.textContent = `${formatarData(tarefa.prazo)}${aviso}`;
    if (!tarefa.concluida) prazo.classList.add(`tarefa__prazo--${situacao}`);
  }

  const etiquetas = buscarElemento('.tarefa__etiquetas', HTMLSpanElement, item);
  etiquetas.textContent = tarefa.etiquetas.map((etiqueta) => `#${etiqueta}`).join(' ');

  const remover = buscarElemento('.tarefa__remover', HTMLButtonElement, item);
  remover.setAttribute('aria-label', `Remover ${tarefa.titulo}`);
  remover.addEventListener('click', () => {
    acoes.remover(tarefa.id);
  });

  return item;
}

export function criarBotaoEtiqueta(
  etiqueta: string,
  ativa: boolean,
  aoClicar: (etiqueta: string) => void,
): HTMLButtonElement {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'etiqueta';
  botao.textContent = `#${etiqueta}`;
  botao.setAttribute('aria-pressed', String(ativa));
  botao.addEventListener('click', () => {
    aoClicar(etiqueta);
  });
  return botao;
}
